# MathPipe Progress

## Project Objective
Build and launch MathPipe (`mathpipe.com`), a math-first PDF to editable Word (`.docx` with native OMML equations) SaaS with T4 GPU GLM-OCR, bounded AI verification, zero-leak security, and Precision SaaS UI.

## Completed
- Moved repo from `/Volumes/Arhan/MathPipe/math-pdf-to-word` to `/Volumes/Arhan/Antigravity/mathpipe`.
- Synced Boss Mode scripts (`builder.py`, `chain.txt`, `check.sh`, `neon.sh`, `redteam.py`, `freellm.sh`) from `/Volumes/Arhan/Antigravity/.boss/`.
- Completed 4-pass loophole, security, data/info leak, fake-payment, and net-drop audit.
- Locked complete Master Plan in `.boss/PLAN.md`.

## Currently Working On
- Phase 1: Processor & Modal engine hardening via Boss Mode briefs.

## Pending
- Phase 2: Web financial, quota, security, and billing hardening via Boss Mode briefs.
- Phase 3: User enables Cloudflare R2 + Modal CLI; benchmark T4 cost/page; lock Kelviq pricing.
- Phase 4: Pivot `DESIGN.md` from Sketchbook to Precision SaaS; complete Waves 3–5.
- Phase 5: Compliance, Red-Team, Mandatory Security Gate, Deploy.

## Known Issues
- Cloudflare R2 not yet enabled on account (`code 10042`).
- `modal` CLI not yet installed/authenticated on this Mac.
- Uncommitted user edit in `apps/processor/worker/service.py` (preserved, do not touch).

## Architecture Decisions
- Auth on Supabase; app data + reservations + AI credit ledger on Cloudflare D1; files on Cloudflare R2 (7-day auto-delete).
- Modal `T4` GPU (`scaledown_window=30`, `timeout=300`) for GLM-OCR.
- UI direction pivoting from Sketchbook to Precision SaaS (Overleaf/Linear/Stripe light mode).

## Last Verification
- `apps/processor/.venv/bin/python -m unittest discover -s tests -q` (running).

## Next Steps
- Commit `.boss/PLAN.md` and `PROGRESS.md`, then execute Phase 1 Boss Mode briefs.
