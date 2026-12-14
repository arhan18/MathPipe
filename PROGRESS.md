# MathPipe Progress

## Project Objective
Math-first PDF → editable Word (`.docx` with native OMML equations) SaaS (`mathpipe.com`), hardened against quota/billing/security leaks, with Precision SaaS UI.

## Completed
- **Tailwind v4 UI Fix**: Restored `@import "tailwindcss";` and `@theme` Precision SaaS palette in `apps/web/app/globals.css` (212 lines).
- **Auth & Storage & Plan Caps**:
  - `apps/web/hooks/use-convert.ts`: skips `/api/v1/plans/quotas` when signed out (0 anonymous `401`s).
  - `apps/web/app/api/v1/uploads/route.ts`: uses `(await getStorageAsync()).put(...)` for native R2 Worker binding.
  - `apps/web/lib/plans.ts`: synced Pro (`400 pages / month`), Power (`1,500 pages / month`), Free (`Auto-deleted in 24 hours`) with D1 `0003_profit_plan_caps.sql`.
  - `apps/processor/tests/test_hardening.py`: fixed `test_modal_validate_job_urls` callback URL test.
- **Processor & Modal**: `apps/processor/src/ocr/pipeline.py` (`dpi = 150`) and `apps/processor/src/ocr/engine.py` (`VllmBackend` added, `py_compile` clean).

## Last Verification
- `npx tsc --noEmit`: 0 errors.
- `pnpm build`: compiled in 7.5s, 54/54 static pages.
- `bash .boss/check.sh`: `check.sh OK`.
- `apps/processor/.venv/bin/python -m unittest tests/test_latex_in.py tests/test_hardening.py`: 24 tests OK.
- Browser QA (`http://127.0.0.1:3100/` at 1440×900 & 375×812, `/convert`, `/pricing`): all 3 routes HTTP 200, Tailwind v4 CSS loaded, dark green `#14532D` CTAs, hidden skip link, 0 console errors, 0 failed network requests.

## Next Steps
1. Finish Waves 3–5 Precision SaaS restyling on remaining pages.
2. Deploy `mathpipe-web` to Cloudflare Workers and run live end-to-end upload → R2 → Modal L4 → callback → DOCX download test.
3. Run `prelaunch-compliance` + `redteam.py` + Kelviq billing setup before attaching `mathpipe.com`.
