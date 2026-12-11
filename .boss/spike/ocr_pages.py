"""Spike: run GLM-OCR (mlx 8-bit) on PDF pages and save Markdown/LaTeX per page.

Usage: python ocr_pages.py <pdf> <out_dir> [first_page] [last_page] [prompt]
Test tooling only. Not part of the product.
"""
import sys, time, pathlib
import pypdfium2 as pdfium
from mlx_vlm import load, generate
from mlx_vlm.prompt_utils import apply_chat_template

MODEL = "mlx-community/GLM-OCR-8bit"

pdf, out = sys.argv[1], pathlib.Path(sys.argv[2])
first = int(sys.argv[3]) if len(sys.argv) > 3 else 1
last = int(sys.argv[4]) if len(sys.argv) > 4 else first
prompt = sys.argv[5] if len(sys.argv) > 5 else "Text Recognition:"
out.mkdir(parents=True, exist_ok=True)

model, processor = load(MODEL)
doc = pdfium.PdfDocument(pdf)
for i in range(first - 1, min(last, len(doc))):
    img_path = out / f"p{i+1}.png"
    doc[i].render(scale=200 / 72).to_pil().save(img_path)
    formatted = apply_chat_template(processor, model.config, prompt, num_images=1)
    t = time.time()
    res = generate(model, processor, formatted, [str(img_path)], max_tokens=4096, temperature=0.0, verbose=False)
    text = res.text if hasattr(res, "text") else str(res)
    (out / f"p{i+1}.md").write_text(text)
    print(f"page {i+1}: {time.time()-t:.1f}s, {len(text)} chars", flush=True)
