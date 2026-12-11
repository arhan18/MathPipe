IMPORTANT: Do NOT call any tools, do NOT read files, and do NOT run shell commands. Output ONLY exact === FILE: relative/path.ext === ... === END === blocks as plain text.

# Worker rules (Python processor)
- Output format per file, nothing else outside blocks:
  === FILE: relative/path.ext ===
  <full file contents>
  === END ===
- Write only the files named in the brief. Full file contents, no diffs, no "rest unchanged".
- Use exactly the imports, function names and signatures given in the brief. Invent no other modules.
- Python 3.12, standard library only unless the brief names a package. Type hints on every function. `from __future__ import annotations` at the top.
- Pure functions, no I/O, no global state, no print.
- Never guess: when input cannot be parsed, follow the brief's failure rule.
- Banned: TODO, FIXME, placeholder, print debugging, bare `except:`.
# Task: one-line fix in `apps/processor/modal_app.py`
Output the full file. mathir.py finds its JSON schema at `<src>/../../packages/document-model/schemas/...` relative to `/root/src/mathengine`, which resolves to `/packages/document-model/schemas`. Change the second add_local_dir remote_path from "/root/packages/document-model/schemas" to "/packages/document-model/schemas". Change nothing else.
Current file:
```python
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
import urllib.request

import modal

MODEL_ID = "zai-org/GLM-OCR"
APP_NAME = "mathpipe-converter"
MAX_PDF_BYTES = 100 * 1024 * 1024
DOCX_CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


def _download_model() -> None:
    from huggingface_hub import snapshot_download

    snapshot_download(MODEL_ID)


image = (
    modal.Image.debian_slim(python_version="3.12")
    .pip_install(
        "torch==2.6.0",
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
    .add_local_dir("../../packages/document-model/schemas", remote_path="/root/packages/document-model/schemas")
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
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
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


@app.cls(gpu="L4", secrets=[secret], timeout=3600, scaledown_window=120, max_containers=3)
class Converter:
    @modal.enter()
    def load(self) -> None:
        import sys

        sys.path.insert(0, "/root")
        from src.ocr.engine import TransformersBackend

        self.backend = TransformersBackend(MODEL_ID)
        self.backend.recognize(_tiny_png())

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

            docx_bytes, report = convert_pdf_ocr(
                tmp_path,
                backend=self.backend,
                first_page=job.get("first_page", 1),
                last_page=job.get("last_page"),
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
        return {"ok": False, "error": "unauthorized"}

    job_id = request_body.get("job_id")
    pdf_url = request_body.get("pdf_url")
    upload_url = request_body.get("upload_url")
    callback_url = request_body.get("callback_url")
    if not all(isinstance(v, str) and v for v in (job_id, pdf_url, upload_url, callback_url)):
        return {"ok": False, "error": "bad_request"}
    if not all(u.startswith("https://") for u in (pdf_url, upload_url, callback_url)):
        return {"ok": False, "error": "bad_request"}

    job = {k: v for k, v in request_body.items() if k != "token"}
    call = Converter().convert.spawn(job)
    return {"ok": True, "call_id": call.object_id}
```
