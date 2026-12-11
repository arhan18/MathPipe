# Boss Mode log

## Runs
| Task | Model | Tries | Result | Seconds | Files | Notes |
|---|---|---|---|---|---|---|
| 01-directions (.boss/DIRECTIONS.md) | opencode/muse-ember-1.1-free | 1 | PASS (4 typo fixes by hand: nav labels, spacing) | 103 | 1 | palettes all WCAG AA, min 5.26:1 |

## Phase 1-2 (2026-12-11)
- Current site reviewed desktop 1440 + mobile 375 -> .boss/REDESIGN.md
- 4 directions drafted -> .boss/DIRECTIONS.md (Ink Journal, Midnight Ledger, Marginalia Press, Proof Bench). Worker recommends Ink Journal.
- Next: mockups -> DESIGN GATE.

## Phase 3 round A (2026-12-11)
- Higgsfield free trial (unlim until 2026-12-13T08:58Z), model nano_banana_pro requested (server ran nano_banana_2). 4 desktop mockups -> .boss/mockups/A1-A4. 0 credits spent.
- Model slips to fix in build: A1 lorem in specimen + "Copyright 2022"; A3 wordmark shows "Marginalia Press" not MathPipe, duplicate Sign in; A4 two upload panels, lorem.
- Waiting: DESIGN GATE (pick direction). Mobile mockups after pick.

## Phase 3 round B (2026-12-11)
- User rejected round A: wants same system as startplate.dev (Sketchbook: DataFast/ShipFast feel, Bricolage 800 + DM Sans + JetBrains Mono + Excalifont hand notes, paper/forest/lime/pen tokens).
- Ref uploaded: startplate-site/.boss/mockups/r1-A-sketchbook.jpg. Generated B1 desktop + mobile (free trial, 0 credits).
- Build fixes vs mockup: nav Sign in must be ghost (one filled forest button per viewport); mobile h1 Bricolage 800; real typeset math via KaTeX/MathML.

## Phase 4 (2026-12-11)
- Design locked by user: Sketchbook (B1). DESIGN.md + .boss/PLAN.md written.
- Neon review: 12 findings, all verified against code and applied (React 19 JSX type, convert multi-file + failed phase + download, convert metadata layout, compat tokens through admin, SiteNav getSession not getUser, open-redirect/jobId validation, FAQ/plan data briefs, canonical inheritance, 44px buttons, BeforeAfter stacking, overflow-x clip, reveal flash).
- Next: W0 setup, W1 foundation briefs.
| 11-button | hydrogen | 1 | ok | 40 | apps/web/components/ui/button.tsx | simple |
| 12-logo | hydrogen | 1 | ok | 25 | apps/web/components/site/Logo.tsx | simple |
| 15-highlight | hydrogen | 1 | ok | 25 | apps/web/components/site/Highlight.tsx | simple |
| 16-handnote | hydrogen | 1 | ok | 37 | apps/web/components/site/HandNote.tsx | simple |
| 17-browserframe | hydrogen | 1 | ok | 39 | apps/web/components/site/BrowserFrame.tsx | simple |
| 18-mathspecimen | hydrogen | 1 | ok | 39 | apps/web/components/site/MathSpecimen.tsx | simple |
| 19-blocks | hydrogen | 1 | ok | 29 | apps/web/components/site/blocks.tsx | simple |
| 20-reveal | hydrogen | 1 | ok | 32 | apps/web/components/site/Reveal.tsx | simple |
| 14-sitefooter | hydrogen | 1 | ok | 29 | apps/web/components/site/SiteFooter.tsx | simple |
| 13-sitenav | hydrogen+neon | 2 | approved | 190 | apps/web/components/site/SiteNav.tsx | loop |
| 24b-useconvert | hydrogen+neon | 2 | approved | 196 | apps/web/hooks/use-convert.ts | loop |
| 21-layout | hydrogen | 1 | ok | 27 | apps/web/app/layout.tsx | simple |
| 27c-faq | hydrogen | 1 | ok | 26 | apps/web/lib/faq.ts | simple |
| 23-uploadcard | hydrogen | 1 | ok | 31 | apps/web/components/site/UploadCard.tsx | simple |
| 24-jobprogress | hydrogen | 1 | ok | 32 | apps/web/components/site/JobProgress.tsx | simple |
| 25-convertpage | hydrogen | 1 | ok | 52 | apps/web/app/convert/page.tsx | simple |
| 25b-convertlayout | hydrogen | 1 | ok | 35 | apps/web/app/convert/layout.tsx | simple |
| 26-pricingcards | hydrogen | 1 | ok | 34 | apps/web/components/ui/pricing-cards.tsx | simple |
| 27-pricingpage | hydrogen | 1 | ok | 27 | apps/web/app/pricing/page.tsx | simple |

## 2026-12-12 — OCR spike + LaTeX parser
- Baseline scorecard on 6 test PDFs: G1-G8 all pass, but visual check shows broken layout and math (see PIPELINE.md §2).
- GLM-OCR (mlx-community/GLM-OCR-8bit, MIT) on 5 pages: math and options correct; figures missing; 96-167 s/page on 8 GB Mac.
- 40 test_latex_in.py: freellmapi/auto:reliable; 40b fix (root key): agy:gemini-4-hydrogen.
- 41 latex_in.py: v1 freellmapi/auto:reliable (stub, 16/20 fail); r1 all models failed; r2 freellmapi/auto:smart (15/20); r3 + r4 agy:gemini-4-hydrogen -> 20/20.
- Full suite: 165 tests OK (1 skipped). OCR equations: 94/95 parse and render to OMML (fail: \{ ... \} set braces).
