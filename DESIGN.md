# MathPipe — DESIGN.md (Precision SaaS)

Direction: **Clinical Academic-Precision SaaS** (Overleaf / Linear / Stripe light mode).
Replaces the Sketchbook direction. Zero hand-drawn Excalifont notes, zero tilted lime highlighters, zero indie-notebook gimmicks. Every surface signals a reliable, institutional-grade document engine for teachers, coaching institutes, researchers, and STEM students.

## 1. Colour Tokens (Light Mode)
| Token | Hex | Role |
|---|---|---|
| `--paper` | `#FAFAFA` | Page background |
| `--paper-2` | `#F3F4F6` | Alternate section band, subtle hover fill |
| `--card` | `#FFFFFF` | Cards, upload zone, pricing, inputs |
| `--ink` | `#0F172A` | Headings, body text |
| `--ink-2` | `#475569` | Secondary text |
| `--ink-3` | `#64748B` | Meta text, captions |
| `--line` | `#E2E8F0` | 1px hairline borders, dividers |
| `--forest` | `#14532D` | Primary action buttons, links, focus ring (white on `#14532D` >= 8.5:1) |
| `--forest-700` | `#0F3F22` | Primary hover/active |
| `--badge-bg` | `#DCFCE7` | Verified / OMML status badge background (`--forest` text) |
| `--danger` | `#B42318` | Errors (failed jobs, form errors) |
| `--ok` | `#15803D` | Success (job completed) |

Rules:
- One filled `--forest` CTA per viewport. Secondary actions use 1px `--line` border on `--card`.
- No gradients, no glassmorphism, no WebGL, no hand-drawn arrows or tilted badges.

## 2. Typography
Self-hosted via `@fontsource`:
- Display & Headings: `Bricolage Grotesque Variable` (700/800, tight tracking `-0.025em`)
- Body & UI: `DM Sans Variable` (400/500, 16–17px body, line-height 1.6)
- Mono (filenames, URLs, counts): `JetBrains Mono` (400/600)
- Math: Browser-native MathML (`"STIX Two Math", "Cambria Math", "Latin Modern Math", math`)

## 3. Core Trust & Conversion UX
- **Hero:** Crisp 1-line value prop (`Convert Math PDFs to Editable Word Docs`) + direct upload dropzone or `/convert` CTA + **1-click "Download sample .docx"** button so skeptics can verify native OMML equations in MS Word in 5 seconds.
- **Explicit Trust Bar:** `Native Word OMML · Auto-deleted in 7 days · Zero model training · Free re-run if equations break`
- **Before/After Specimen:** Clean 2-column inspector (`Source PDF` vs `Word (.docx) OMML`) with real MathML equations, 2x2 matrix, and table.
- **Pricing (India INR + World USD):**
  - **Free:** ₹0 / $0 — 10 pages/mo, no card.
  - **Single PDF Pack (One-Time):** ₹99 / $2 — 1 PDF up to 50 pages, no subscription.
  - **Pro:** ₹199/mo (₹1,990/yr) / $5/mo ($50/yr) — 1,000 pages + 100 AI credits/mo.
  - **Power:** ₹499/mo / $12/mo — 3,000 pages + 300 AI credits/mo.
