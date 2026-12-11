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
# Task: write `apps/processor/src/ocr/engine.py`

Output exactly one file: `apps/processor/src/ocr/engine.py`. Max about 150 lines. Heavy imports (mlx_vlm, torch, transformers) must be LAZY: import them inside methods only, so this module imports without those packages installed.

Purpose: one interface to run the GLM-OCR model on a PNG image. Two backends: MLX (Apple silicon, local tests) and Transformers (Linux GPU, cloud on Modal). A fake backend for tests.

Exact API:
```python
"""GLM-OCR backends. Lazy heavy imports; module imports with stdlib only."""
from __future__ import annotations

import io
import os
import tempfile
from typing import Protocol

TEXT_PROMPT = "Text Recognition:"
FORMULA_PROMPT = "Formula Recognition:"
TABLE_PROMPT = "Table Recognition:"


class OcrBackend(Protocol):
    name: str
    def recognize(self, png: bytes, prompt: str = TEXT_PROMPT) -> str: ...


class FakeBackend:
    """Returns canned text; for tests. responses: list consumed in order, then ''."""
    name = "fake"
    def __init__(self, responses: list[str] | None = None) -> None: ...
    def recognize(self, png: bytes, prompt: str = TEXT_PROMPT) -> str: ...
    # also records every call: self.calls: list[tuple[int, str]]  (len(png), prompt)


class MlxBackend:
    name = "mlx"
    def __init__(self, model_id: str = "mlx-community/GLM-OCR-8bit", max_tokens: int = 4096) -> None: ...
    def recognize(self, png: bytes, prompt: str = TEXT_PROMPT) -> str: ...


class TransformersBackend:
    name = "transformers"
    def __init__(self, model_id: str = "zai-org/GLM-OCR", max_tokens: int = 4096) -> None: ...
    def recognize(self, png: bytes, prompt: str = TEXT_PROMPT) -> str: ...


def make_backend(kind: str | None = None) -> OcrBackend:
    """kind None -> env MATHPIPE_OCR_BACKEND, default "transformers". Values: mlx, transformers, fake."""
```

MLX backend (load model once, on first recognize; cache on the instance):
```python
from mlx_vlm import load, generate
from mlx_vlm.prompt_utils import apply_chat_template
model, processor = load(model_id)
formatted = apply_chat_template(processor, model.config, prompt, num_images=1)
res = generate(model, processor, formatted, [image_path], max_tokens=max_tokens, temperature=0.0, verbose=False)
text = res.text if hasattr(res, "text") else str(res)
```
mlx_vlm needs an image FILE path: write png to a NamedTemporaryFile(suffix=".png", delete=False), call, then os.remove it in `finally`.

Transformers backend (load once, cache on the instance):
```python
import torch
from PIL import Image
from transformers import AutoProcessor, GlmOcrForConditionalGeneration
processor = AutoProcessor.from_pretrained(model_id)
model = GlmOcrForConditionalGeneration.from_pretrained(model_id, device_map="auto", torch_dtype=torch.bfloat16)
image = Image.open(io.BytesIO(png)).convert("RGB")
messages = [{"role": "user", "content": [{"type": "image", "image": image}, {"type": "text", "text": prompt}]}]
inputs = processor.apply_chat_template(messages, tokenize=True, add_generation_prompt=True, return_dict=True, return_tensors="pt").to(model.device)
with torch.inference_mode():
    out = model.generate(**inputs, max_new_tokens=max_tokens, do_sample=False)
new_tokens = out[0][inputs["input_ids"].shape[1]:]
text = processor.decode(new_tokens, skip_special_tokens=True)
```
Both backends return `text.strip()`. Unknown kind in make_backend -> ValueError.
