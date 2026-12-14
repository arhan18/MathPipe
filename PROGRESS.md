# MathPipe Progress

## Project Objective
Build and launch MathPipe (`mathpipe.com`), a math-first PDF to editable Word (`.docx` with native OMML equations) SaaS with T4 GPU GLM-OCR, bounded AI verification, zero-leak security, and Precision SaaS UI.

## Completed
- **Phase 0**: Moved repo to `/Volumes/Arhan/Antigravity/mathpipe`, synced Boss Mode scripts, started FreeLLMAPI daemon.
- **Phase 1 (`3eb79cd`)**: Hardened `mathir.py`, `latex_in.py` (set-braces), `engine.py` (T4 fp16 fallback), `pipeline.py` (2500px OOM clamp + 8 slices/page cap), `modal_app.py` (T4, 30s scaledown, 300s timeout, 100-page cap, SSRF URL allowlist), `ai_check.py` (Haiku->Sonnet 25% cap + daily spend circuit-breaker), and `test_hardening.py` (24 Python tests passing, `check.sh OK`).
- **Phase 2 (`655328e`)**: Closed 17 quota/security/leak/billing loopholes (`0002_ledger_and_limits.sql`, `pdf.ts` encrypted rejection, `quotas.ts` atomic reservations + fail-closed, `api.ts` `cf-connecting-ip` + D1 daily IP limits, `uploads/route.ts` size/page/concurrency/idempotency guards, `callback/route.ts` `403` + settle/refund, `download/route.ts` 5-min TTL, `events/route.ts` terminal close + 3-min cap, `admin/gate.tsx` confirmed email, `billing/webhook/route.ts` `403` + `500` on DB error, `billing/checkout/route.ts` `400` on tampered fields, `checkout/success/page.tsx` polling + net-drop recovery, `middleware.ts` CSRF `403`, `next.config.ts` security headers, `security-hardening.test.ts`). Verified `tsc --noEmit`, `next build` (54/54 pages), `check.sh OK`, and `0` secrets in `.next/static/`.
- **Phase 4a**: Rewrote `DESIGN.md` from Sketchbook to **Precision SaaS** (Overleaf/Linear/Stripe light mode).

## Pending
- **Phase 3 (Needs User)**: Enable Cloudflare R2 (with 7-day auto-delete lifecycle) + authenticate Modal CLI, deploy `modal_app.py`, benchmark real T4 seconds/page, lock Kelviq pricing.
- **Phase 4b**: Apply Precision SaaS `DESIGN.md` to Waves 3–5 UI.
- **Phase 5**: `prelaunch-compliance`, `redteam.py`, Mandatory Security Gate, deploy to `mathpipe.com`.

## Known Issues
- Cloudflare R2 not yet enabled on account (`code 10042`).
- `modal` CLI not yet installed/authenticated on this Mac.
- Uncommitted user edit in `apps/processor/worker/service.py` (preserved, do not touch).
