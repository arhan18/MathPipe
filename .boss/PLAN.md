# MathPipe Master Execution Plan (2026-12-14)

Status: Locked after 4-pass loophole, security, leak, and billing audit.
Repo: `/Volumes/Arhan/Antigravity/mathpipe`

## 1. 4-Pass Loophole & Cost-Guard Audit (17 Fixes)
1. **Null page-count bypass (`uploads/route.ts`)**: Fail closed (`400 FILE_INVALID`) when `pages === null || pages <= 0`.
2. **Parallel upload race (`uploads/route.ts`, `quotas.ts`)**: Atomic D1 `quota_reservations` + `maxConcurrentJobs` check before R2/Modal dispatch; settle on callback, refund on failure.
3. **Fail-open quota catch (`quotas.ts`)**: Throw/return `503` on D1 error; never default to `usedConversion: 0`.
4. **Unclamped `pageRange` & Modal page cap (`uploads/route.ts`, `dispatch.ts`, `modal_app.py`)**: Clamp `[firstPage, lastPage]` to `[1, min(pages, quotas.maxPagesPerJob)]` and enforce `MAX_PAGES_PER_JOB = 100` in Modal.
5. **Encrypted PDFs (`pdf.ts`)**: Remove `ignoreEncryption: true`; reject encrypted PDFs at upload (`400 FILE_ENCRYPTED`).
6. **Modal GPU idle trap (`modal_app.py`)**: Switch `gpu="L4"` -> `gpu="T4"`, `scaledown_window=120` -> `30`, `timeout=3600` -> `300`.
7. **T4 `bfloat16` crash (`engine.py`)**: Fallback to `torch.float16` when `not torch.cuda.is_bf16_supported()`.
8. **Giant-page OOM & slice bomb (`pipeline.py`)**: Clamp render max dimension to `2500px` (`MAX_RENDER_DIM = 2500`) and cap `MAX_OCR_CALLS_PER_PAGE = 8`.
9. **Worker OOM (`uploads/route.ts`)**: Check `file.size` before `arrayBuffer()` and cap Worker upload at `min(quotas.maxFileMb, 25) MB`.
10. **R2 auto-delete (`r2.ts` / Cloudflare)**: 7-day R2 lifecycle rule + 1-click user delete.
11. **Profit-verified pricing**: Measure real T4 seconds/page first, then lock India/World caps for >=50% gross margin at 100% burn + add One-Time Single PDF pack (₹99 / $2, 50 pages).
12. **SSE D1 read bomb (`events/route.ts`)**: Close stream on terminal state + 3-minute max stream duration.
13. **Multi-account free-tier farming (`api.ts`, `0002_ledger_and_limits.sql`)**: Read `cf-connecting-ip`, enforce D1 `ip_daily_limits` (SHA-256 hashed IP, 5/day on free).
14. **Supabase Auth network call (`api.ts`)**: Plan JWKS local verification.
15. **Billing webhook (`billing/webhook/route.ts`)**: Return `403` on invalid signature, `500` on D1 error (never `200 parked`).
16. **Modal SSRF (`modal_app.py`)**: Pin `pdf_url`/`upload_url` to `*.r2.cloudflarestorage.com` and `callback_url` to `ALLOWED_CALLBACK_HOSTS`; return `400` on invalid URL, `403` on bad token.
17. **CSRF & Security Headers (`middleware.ts`, `next.config.ts`)**: `Origin` check (`403` on cross-origin mutating `/api/v1/*` except webhook), `HSTS`, `CSP`, `nosniff`, `X-Frame-Options: DENY`, `COOP`, `Referrer-Policy`, `Permissions-Policy`.

## 2. Security, Data Leak, Info Leak & Payment Recovery
- **IDOR**: Every D1 query filters `WHERE user_id = ?` from verified auth. Signed R2 download URLs expire in `300s` (5 min).
- **Admin**: `admin/gate.tsx` requires `email_confirmed_at != null` + `ADMIN_EMAILS`.
- **Info Leak**: Never log filenames, extracted LaTeX, SQL, or stack traces. Scan `.next/static/` for secret prefixes.
- **Fake Payment**: `/checkout/success` never grants entitlements; `checkout/route.ts` rejects client `price`/`amount`/`customerId` (`400`); webhook requires `403` on bad HMAC + unique `event_id`.
- **Net-Drop Recovery**: `/checkout/success` polls `/api/v1/plans/quotas` every 2s (up to 30s) with clear fallback message; `uploads/route.ts` deduplicates `idempotencyKey`.

## 3. Phases
- **Phase 1**: Processor & Modal engine hardening (`latex_in.py`, `engine.py`, `pipeline.py`, `modal_app.py`, `ai_check.py`, `test_hardening.py`).
- **Phase 2**: Web financial, quota, security, and billing hardening (`0002_ledger_and_limits.sql`, `pdf.ts`, `quotas.ts`, `api.ts`, `uploads/route.ts`, `dispatch.ts`, `callback/route.ts`, `download/route.ts`, `events/route.ts`, `admin/gate.tsx`, `webhook/route.ts`, `checkout/route.ts`, `checkout/success/page.tsx`, `middleware.ts`, `next.config.ts`, security tests).
- **Phase 3**: Enable R2 + Modal (user), benchmark real T4 cost/page, lock Kelviq pricing.
- **Phase 4**: Precision SaaS redesign (`DESIGN.md` pivot from Sketchbook -> Overleaf/Linear/Stripe light mode, Waves 3–5).
- **Phase 5**: `prelaunch-compliance`, `redteam.py`, Mandatory Security Gate, deploy.
