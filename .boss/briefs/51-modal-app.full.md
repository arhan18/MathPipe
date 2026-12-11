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
# Task: write `apps/processor/modal_app.py`

Output exactly one file: `apps/processor/modal_app.py`. Max about 170 lines. Modal 1.x Python SDK.

Purpose: run the OCR converter in the cloud on a GPU, scale to zero when idle. The website starts a job by calling a web endpoint; the job downloads the PDF from a signed URL, converts it, uploads the DOCX to a signed URL, and reports the result to the website.

Exact structure:
```python
"""MathPipe converter on Modal: GLM-OCR on a GPU, scale to zero. Deploy: modal deploy modal_app.py"""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import tempfile
import time
import urllib.request

import modal

MODEL_ID = "zai-org/GLM-OCR"
APP_NAME = "mathpipe-converter"


def _download_model() -> None:
    from huggingface_hub import snapshot_download
    snapshot_download(MODEL_ID)


image = (
    modal.Image.debian_slim(python_version="3.12")
    .pip_install(
        "torch==2.6.0", "transformers>=4.57", "accelerate", "huggingface_hub",
        "pillow", "pypdfium2", "pdfplumber", "python-docx", "jsonschema", "fastapi[standard]",
    )
    .env({"MATHPIPE_OCR_BACKEND": "transformers", "HF_HUB_ENABLE_HF_TRANSFER": "0"})
    .run_function(_download_model)
    .add_local_dir("src", remote_path="/root/src")
    .add_local_dir("../../packages/document-model/schemas", remote_path="/root/packages/document-model/schemas")
)

app = modal.App(APP_NAME, image=image)
secret = modal.Secret.from_name("mathpipe-converter")  # keys: CONVERTER_TOKEN, CALLBACK_SECRET
```

Helpers (module level):
- `_sign(body: bytes, key: str) -> str`: hex HMAC-SHA256.
- `_http(method: str, url: str, data: bytes | None = None, headers: dict | None = None, timeout: int = 120) -> bytes`: urllib request; raise RuntimeError with the status on HTTP errors.
- `_callback(url: str, payload: dict) -> None`: body = json.dumps(payload).encode(); POST with headers Content-Type application/json and `X-MathPipe-Signature: <_sign(body, os.environ["CALLBACK_SECRET"])>`; on failure retry 3 times with 2 s, 4 s, 8 s waits, then give up silently (the website times out stuck jobs).

Class:
```python
@app.cls(gpu="L4", secrets=[secret], timeout=3600, scaledown_window=120, max_containers=3)
class Converter:
    @modal.enter()
    def load(self) -> None:
        import sys
        sys.path.insert(0, "/root")
        from src.ocr.engine import TransformersBackend
        self.backend = TransformersBackend(MODEL_ID)
        self.backend.recognize(_tiny_png())  # warm the model; _tiny_png returns a 32x32 white PNG built with PIL

    @modal.method()
    def convert(self, job: dict) -> dict:
        ...
```
`job` keys: job_id (str), pdf_url (signed GET URL), upload_url (signed PUT URL for the DOCX), callback_url (str), first_page (int, default 1), last_page (int or None).
`convert` steps:
1. `_callback(callback_url, {"job_id": id, "state": "processing"})`.
2. Download the PDF with `_http("GET", pdf_url)` into a NamedTemporaryFile(suffix=".pdf", delete=False). Reject files over 100 MB (state "failed", error_code "file_too_large").
3. `from src.ocr.pipeline import convert_pdf_ocr`; run with self.backend, first_page, last_page.
4. `_http("PUT", upload_url, docx_bytes, {"Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"})`.
5. Final callback: {"job_id", "state": "completed" if report["equation_fallbacks"] == 0 else "completed_with_warnings", "pages": report["pages"], "equations": report["equations"], "equation_fallbacks": report["equation_fallbacks"], "figures": report["figures"], "seconds": report["seconds"]}.
6. Any exception: callback {"job_id", "state": "failed", "error_code": "conversion_error"}; never put the exception text or file content in the callback. Always delete the temp file in `finally`. Return the final payload.

Web endpoint:
```python
@app.function(secrets=[secret], image=image)
@modal.fastapi_endpoint(method="POST")
def start(body: dict, authorization: str | None = Header(default=None)) -> dict:
```
Import `from fastapi import Header, HTTPException` at module top inside a `with image.imports():` block is NOT needed; instead import fastapi inside the function and declare the parameter type without Header: use this exact signature instead:
```python
@app.function(secrets=[secret])
@modal.fastapi_endpoint(method="POST")
def start(request_body: dict) -> dict:
```
and read the token from `request_body.get("token")`. Compare with `hmac.compare_digest(token, os.environ["CONVERTER_TOKEN"])`; mismatch -> return {"ok": False, "error": "unauthorized"}. Validate that job_id, pdf_url, upload_url, callback_url are non-empty strings and the three URLs start with "https://"; else {"ok": False, "error": "bad_request"}. Then `call = Converter().convert.spawn(job_dict_without_token)` and return {"ok": True, "call_id": call.object_id}.
