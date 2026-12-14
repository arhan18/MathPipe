"""GLM-OCR backends. Lazy heavy imports; module imports with stdlib only."""
from __future__ import annotations

import base64
import io
import os
import tempfile
from typing import Any, Protocol

TEXT_PROMPT = "Text Recognition:"
FORMULA_PROMPT = "Formula Recognition:"
TABLE_PROMPT = "Table Recognition:"


class OcrBackend(Protocol):
    name: str

    def recognize(self, png: bytes, prompt: str = TEXT_PROMPT) -> str: ...


class FakeBackend:
    """Returns canned text; for tests. responses: list consumed in order, then ''."""

    name = "fake"

    def __init__(self, responses: list[str] | None = None) -> None:
        self._responses: list[str] = list(responses) if responses is not None else []
        self._index = 0
        self.calls: list[tuple[int, str]] = []

    def recognize(self, png: bytes, prompt: str = TEXT_PROMPT) -> str:
        self.calls.append((len(png), prompt))
        if self._index < len(self._responses):
            text = self._responses[self._index]
            self._index += 1
            return text
        return ""


class MlxBackend:
    """MLX backend for Apple silicon local inference."""

    name = "mlx"

    def __init__(
        self,
        model_id: str = "mlx-community/GLM-OCR-8bit",
        max_tokens: int = 4096,
    ) -> None:
        self._model_id = model_id
        self._max_tokens = max_tokens
        self._model: Any = None
        self._processor: Any = None

    def recognize(self, png: bytes, prompt: str = TEXT_PROMPT) -> str:
        from mlx_vlm import generate, load
        from mlx_vlm.prompt_utils import apply_chat_template

        if self._model is None or self._processor is None:
            self._model, self._processor = load(self._model_id)

        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
            tmp.write(png)
            image_path = tmp.name

        try:
            formatted = apply_chat_template(
                self._processor, self._model.config, prompt, num_images=1
            )
            res = generate(
                self._model,
                self._processor,
                formatted,
                [image_path],
                max_tokens=self._max_tokens,
                temperature=0.0,
                verbose=False,
            )
            text = res.text if hasattr(res, "text") else str(res)
            return text.strip()
        finally:
            if os.path.exists(image_path):
                os.remove(image_path)


class TransformersBackend:
    """Transformers backend for GPU inference."""

    name = "transformers"

    def __init__(
        self,
        model_id: str = "zai-org/GLM-OCR",
        max_tokens: int = 4096,
    ) -> None:
        self._model_id = model_id
        self._max_tokens = max_tokens
        self._model: Any = None
        self._processor: Any = None

    def recognize(self, png: bytes, prompt: str = TEXT_PROMPT) -> str:
        import torch
        from PIL import Image
        from transformers import AutoProcessor, GlmOcrForConditionalGeneration

        if self._model is None or self._processor is None:
            self._processor = AutoProcessor.from_pretrained(self._model_id)
            dtype = torch.bfloat16 if (torch.cuda.is_available() and torch.cuda.is_bf16_supported()) else torch.float16
            self._model = GlmOcrForConditionalGeneration.from_pretrained(
                self._model_id,
                device_map="auto",
                torch_dtype=dtype,
            )

        image = Image.open(io.BytesIO(png)).convert("RGB")
        messages = [
            {
                "role": "user",
                "content": [
                    {"type": "image", "image": image},
                    {"type": "text", "text": prompt},
                ],
            }
        ]
        inputs = self._processor.apply_chat_template(
            messages,
            tokenize=True,
            add_generation_prompt=True,
            return_dict=True,
            return_tensors="pt",
        ).to(self._model.device)
        with torch.inference_mode():
            out = self._model.generate(
                **inputs, max_new_tokens=self._max_tokens, do_sample=False
            )
        new_tokens = out[0][inputs["input_ids"].shape[1] :]
        text = self._processor.decode(new_tokens, skip_special_tokens=True)
        return text.strip()


class VllmBackend:
    """vLLM backend for optimized model serving and inference."""

    name = "vllm"

    def __init__(
        self,
        model_id: str = "zai-org/GLM-OCR",
        max_tokens: int = 4096,
    ) -> None:
        self._model_id = model_id
        self._max_tokens = max_tokens
        self._llm: Any = None

    def recognize(self, png: bytes, prompt: str = TEXT_PROMPT) -> str:
        from vllm import LLM, SamplingParams

        if self._llm is None:
            try:
                self._llm = LLM(
                    model=self._model_id,
                    speculative_config={"method": "mtp", "num_speculative_tokens": 1},
                    gpu_memory_utilization=0.85,
                    max_model_len=8192,
                    trust_remote_code=True,
                )
            except (TypeError, ValueError):
                self._llm = LLM(
                    model=self._model_id,
                    gpu_memory_utilization=0.85,
                    max_model_len=8192,
                    trust_remote_code=True,
                )

        b64 = base64.b64encode(png).decode("ascii")
        data_uri = f"data:image/png;base64,{b64}"

        outputs = self._llm.chat(
            [[{
                "role": "user",
                "content": [
                    {"type": "image_url", "image_url": {"url": data_uri}},
                    {"type": "text", "text": prompt},
                ],
            }]],
            sampling_params=SamplingParams(temperature=0.0, max_tokens=self._max_tokens),
        )
        return outputs[0].outputs[0].text.strip()


def make_backend(kind: str | None = None) -> OcrBackend:
    """kind None -> env MATHPIPE_OCR_BACKEND, default 'transformers'. Values: mlx, transformers, fake, vllm."""
    if kind is None:
        selected = os.environ.get("MATHPIPE_OCR_BACKEND") or "transformers"
    else:
        selected = kind
    selected = selected.strip().lower()

    if selected == "mlx":
        return MlxBackend()
    if selected == "transformers":
        return TransformersBackend()
    if selected == "vllm":
        return VllmBackend()
    if selected == "fake":
        return FakeBackend()
    raise ValueError(f"Unknown OCR backend: {selected!r}")
