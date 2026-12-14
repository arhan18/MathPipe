"""MathPipe converter on Modal: GLM-OCR on a GPU, scale to zero. Deploy: modal deploy modal_app.py"""
from __future__ import annotations

import hashlib
import hmac
import io
import json
import os
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

import modal
from fastapi.responses import JSONResponse

MODEL_ID = "zai-org/GLM-OCR"
APP_NAME = "mathpipe-converter"
MAX_PDF_BYTES = 100 * 1024 * 1024
MAX_PAGES_PER_JOB = 100
DOCX_CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


def _download_model() -> None:
    from huggingface_hub import snapshot_download

    snapshot_download(MODEL_ID)


image = (
    modal.Image.debian_slim(python_version="3.12")
    .pip_install(
        "torch==2.6.0",
        "torchvision==0.21.0",
        "transformers>=4.57",
        "accelerate",
        "huggingface_hub",
        "pillow",
        "pypdfium2",
        "pdfplumber",
        "python-docx",
        "jsonschema",
        "fastapi[standard]",
    )
    .env({"MATHPIPE_OCR_BACKEND": "transformers", "HF_HUB_ENABLE_HF_TRANSFER": "0"})
    .run_function(_download_model)
    .add_local_dir("src", remote_path="/root/src")
    .add_local_dir("../../packages/document-model/schemas", remote_path="/packages/document-model/schemas")
)

app = modal.App(APP_NAME, image=image)
secret = modal.Secret.from_name("mathpipe-converter")  # keys: CONVERTER_TOKEN, CALLBACK_SECRET


def _sign(body: bytes, key: str) -> str:
    return hmac.new(key.encode("utf-8"), body, hashlib.sha256).hexdigest()


def _http(
    method: str,
    url: str,
    data: bytes | None = None,
    headers: dict[str, str] | None = None,
    timeout: int = 120,
) -> bytes:
    hdrs = {"User-Agent": "MathPipe-Worker/1.0", **(headers or {})}
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.read()
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"HTTP {exc.code}") from exc


def _callback(url: str, payload: dict) -> None:
    body = json.dumps(payload).encode("utf-8")
    headers = {
        "Content-Type": "application/json",
        "X-MathPipe-Signature": _sign(body, os.environ["CALLBACK_SECRET"]),
    }
    for delay in (2, 4, 8, None):
        try:
            _http("POST", url, data=body, headers=headers, timeout=30)
            return
        except Exception:
            if delay is None:
                return
            time.sleep(delay)


def _tiny_png() -> bytes:
    from PIL import Image

    buf = io.BytesIO()
    Image.new("RGB", (32, 32), "white").save(buf, format="PNG")
    return buf.getvalue()


def validate_job_urls(
    pdf_url: str,
    upload_url: str,
    callback_url: str,
    allowed_callback_hosts: set[str] | None = None,
) -> bool:
    if allowed_callback_hosts is None:
        allowed_callback_hosts = set(
            h.strip().lower()
            for h in os.environ.get("ALLOWED_CALLBACK_HOSTS", "mathpipe.com,mathpipe.arhanahmad.com").split(",")
            if h.strip()
        )

    pdf_parsed = urllib.parse.urlparse(pdf_url)
    upload_parsed = urllib.parse.urlparse(upload_url)
    callback_parsed = urllib.parse.urlparse(callback_url)

    if pdf_parsed.scheme != "https":
        return False
    if not pdf_parsed.hostname or (
        not pdf_parsed.hostname.lower().endswith(".r2.cloudflarestorage.com")
        and pdf_parsed.hostname.lower() not in allowed_callback_hosts
    ):
        return False

    if upload_parsed.scheme != "https":
        return False
    if not upload_parsed.hostname or (
        not upload_parsed.hostname.lower().endswith(".r2.cloudflarestorage.com")
        and upload_parsed.hostname.lower() not in allowed_callback_hosts
    ):
        return False

    if callback_parsed.scheme != "https":
        return False
    if not callback_parsed.hostname or callback_parsed.hostname.lower() not in allowed_callback_hosts:
        return False

    return True


@app.cls(gpu="L4", secrets=[secret], timeout=300, scaledown_window=30, max_containers=3)
class Converter:
    @modal.enter()
    def load(self) -> None:
        import sys

        sys.path.insert(0, "/root")
        from src.ocr.engine import TransformersBackend

        self.backend = TransformersBackend(MODEL_ID)
        self.backend.recognize(_tiny_png())

    @modal.method()
    def convert_bytes(self, pdf_bytes: bytes, first_page: int = 1, last_page: int | None = None) -> tuple[bytes, dict]:
        if len(pdf_bytes) > MAX_PDF_BYTES:
            raise ValueError("file_too_large")

        tmp_path: str | None = None
        try:
            with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
                tmp.write(pdf_bytes)
                tmp_path = tmp.name

            from src.ocr.pipeline import convert_pdf_ocr

            first = max(1, int(first_page))
            max_last = first + MAX_PAGES_PER_JOB - 1
            last = min(int(last_page), max_last) if last_page is not None else max_last

            return convert_pdf_ocr(
                tmp_path,
                backend=self.backend,
                first_page=first,
                last_page=last,
            )
        finally:
            if tmp_path is not None and os.path.exists(tmp_path):
                os.unlink(tmp_path)

    @modal.method()
    def convert(self, job: dict) -> dict:
        job_id = job["job_id"]
        callback_url = job["callback_url"]
        tmp_path: str | None = None
        _callback(callback_url, {"job_id": job_id, "state": "processing"})
        try:
            pdf_bytes = _http("GET", job["pdf_url"])
            if len(pdf_bytes) > MAX_PDF_BYTES:
                payload = {"job_id": job_id, "state": "failed", "error_code": "file_too_large"}
                _callback(callback_url, payload)
                return payload

            with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
                tmp.write(pdf_bytes)
                tmp_path = tmp.name

            from src.ocr.pipeline import convert_pdf_ocr

            first_page = max(1, int(job.get("first_page", 1)))
            req_last = job.get("last_page")
            max_last = first_page + MAX_PAGES_PER_JOB - 1
            last_page = min(int(req_last), max_last) if req_last is not None else max_last

            docx_bytes, report = convert_pdf_ocr(
                tmp_path,
                backend=self.backend,
                first_page=first_page,
                last_page=last_page,
            )
            _http("PUT", job["upload_url"], docx_bytes, {"Content-Type": DOCX_CONTENT_TYPE})

            state = "completed" if report["equation_fallbacks"] == 0 else "completed_with_warnings"
            payload = {
                "job_id": job_id,
                "state": state,
                "pages": report["pages"],
                "equations": report["equations"],
                "equation_fallbacks": report["equation_fallbacks"],
                "figures": report["figures"],
                "seconds": report["seconds"],
            }
            _callback(callback_url, payload)
            return payload
        except Exception:
            payload = {"job_id": job_id, "state": "failed", "error_code": "conversion_error"}
            _callback(callback_url, payload)
            return payload
        finally:
            if tmp_path is not None and os.path.exists(tmp_path):
                os.unlink(tmp_path)


@app.function(secrets=[secret])
@modal.fastapi_endpoint(method="POST")
def start(request_body: dict) -> dict:
    token = request_body.get("token")
    if not isinstance(token, str) or not hmac.compare_digest(token, os.environ["CONVERTER_TOKEN"]):
        return JSONResponse({"ok": False, "error": "unauthorized"}, status_code=403)

    job_id = request_body.get("job_id")
    pdf_url = request_body.get("pdf_url")
    upload_url = request_body.get("upload_url")
    callback_url = request_body.get("callback_url")
    if not all(isinstance(v, str) and v for v in (job_id, pdf_url, upload_url, callback_url)):
        return JSONResponse({"ok": False, "error": "bad_request"}, status_code=400)
    if not validate_job_urls(pdf_url, upload_url, callback_url):
        return JSONResponse({"ok": False, "error": "bad_request"}, status_code=400)

    job = {k: v for k, v in request_body.items() if k != "token"}
    call = Converter().convert.spawn(job)
    return {"ok": True, "call_id": call.object_id}
