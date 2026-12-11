# MathPipe conversion pipeline, AI credits and pricing (draft, 2026-12-12)

Status: proposal for the owner. Nothing here is built yet beyond what section 2 marks as "exists".
Prices of third-party services come from web searches on 2026-12-12. Confirm them on the official pages before launch.

## 1. What Mathpix does (research summary)

- Mathpix runs in two stages: (1) its own vision OCR model reads every page into "Mathpix Markdown" (Markdown with LaTeX math, tables, image links); (2) a converter turns that Markdown into DOCX, LaTeX, HTML and other formats. Word math comes out as native equations.
- The OCR model reads pixels, so scanned PDFs and handwriting also work. Figures and graphs are cropped as images, not rebuilt as editable charts.
- Mathpix Snip plans (third-party sources, not confirmed on mathpix.com): Free 10 PDF pages a month; Pro about $4.99 a month for about 1,000 PDF pages. Mathpix API: about $0.005 per PDF page.
- Important: Mathpix Pro is much cheaper per page than the current MathPipe Pro ($12 for 500 pages). See section 6.

Sources: mathpix.com/pdf-to-docx, mathpix.com/docs/convert/billing, mathpix.com/pricing.

## 2. What MathPipe has now (read from the repo)

Exists in `apps/processor/src`:
- `ingestion/`: validate the PDF, classify born-digital vs scanned, page geometry.
- `understanding/`: blocks, reading order, two-column layout, tables (pdfplumber text layer).
- `mathengine/`: deterministic math from the PDF text layer: span detection, recognizer, MathIR, promotion gate, confidence.
- `word/omml.py` + `word/builder.py`: MathIR to native Word equations (OMML) and the DOCX package.
- `pipeline/figures.py`: figures cropped from the page as PNG at 150 DPI.
- `verification/`: compare output against the source; `repair.py` has a budget hook for AI repair, not connected.
- `packages/ai-router`: provider-neutral routing with a hard per-job budget; only a stub provider.

Gaps:
- No reader for scanned pages or image-only math. The engine only works where the PDF has a text layer.
- Math recall is limited to what the rules can read (MATH_ENGINE_V2_SPEC.md: G5 target 0.90).
- Figures are raster crops at 150 DPI. Vector graphs lose sharpness.
- No AI step, no credits, no AI ledger.

Baseline 2026-12-12 on the 6 test PDFs (`runs/baseline/`): all scorecard gates G1-G8 pass (recall 0.99-1.00), but a visual check (DOCX rendered with LibreOffice next to the source) shows the output is poor. The gates measure text recall only, not structure or math correctness.
Failures seen (MathSample, ICSE sample):
- Layout: answer options (A)-(D) in a 2x2 grid become one run-on line; questions (vi), (vii), (viii) merge into one paragraph; centered titles, bold, italic, font sizes lost; 15 source pages become 5.
- Math wrong: sin⁻¹x becomes "sin −1 x"; sin(π/3 − sin⁻¹(1/2)) garbled; matrices become "A=|−12|A=|3−6|30−90"; x²e⁻ˣ becomes "x2e -x"; −π/2 ≤ y ≤ π/2 broken; d/dx dropped; π sometimes read as a Cyrillic letter.
- Wrong headings: body text "part is compulsory." styled as a heading.
Conclusion: the rule-based text-layer reader has reached its limit. A page-image reader (step 3b) must become the main math path, with the text layer as a check.
Next gate to add: a visual/structure scorecard (option grid kept, question count kept, equation spot-checks against a hand-made answer key).

## 3. Target pipeline (Mathpix-like, hybrid)

Same two-stage idea as Mathpix: every page becomes one structured document (our `document-contract-v1` + MathIR), then one builder writes DOCX. Difference: a free deterministic path first, a self-hosted open OCR model second, a paid AI model only for hard regions.

```
PDF
 1. Ingest        validate, page count, quota check, classify each page (text layer / scanned)
 2. Layout        blocks, reading order, columns, tables, figure regions, headers/footers
 3. Math read     3a born-digital: deterministic engine (exists)
                  3b scanned page or low-confidence region: open OCR model on our own machine
                     (candidate: GLM-OCR 0.9B, MIT weights, formula mode gives LaTeX; benchmark first)
 4. Normalize     LaTeX -> MathIR (one internal format), validate, promotion gate
 5. Confidence    score every math/table region; mark "hard" regions (score below threshold,
                  disagreement between 3a and 3b, parse failure)
 6. AI check      only paid users, only hard regions, only inside the credit rules (section 4)
 7. Figures       vector drawings: render at 300 DPI PNG + SVG where Word supports it;
                  raster images: copy original pixels; keep position and caption
 8. Build DOCX    OMML equations inline in text, tables as Word tables, figures in place,
                  page size, margins, columns, fonts as close to the PDF as possible
 9. Verify        render DOCX back, compare text, equation count and order with the source;
                  report pages that still need review
```

Rules:
- A wrong editable equation is worse than a missing one. If no step is sure, keep the region as an image of the original and mark it for review.
- Graphs stay images (same as Mathpix). Editable charts are out of scope.
- All model weights pass a license check before production (docs/model-benchmark.md). pix2tex and Nougat weights are non-commercial: do not use.
- Steps 1 to 5 and 7 to 9 cost no API money. They run on our worker.

## 4. AI check and credits

Who gets AI: paid plans and paid top-ups only. Free plan: 0 AI credits.

Unit: 1 AI credit = 1 hard region checked by AI (one equation, table cell group or line).

User setting per job (default "Ask"):
- **Off**: no AI. Hard regions are kept as images and marked.
- **Ask**: after step 5 the app shows "This document has N hard regions. AI check costs N credits. Balance: B." The user selects all, some or none.
- **Auto**: the app spends credits without asking, up to a per-job cap the user sets (default 50 credits).

Model routing (cheapest first):
1. Claude Haiku 5.5 (`claude-haiku-5-5`, $0.10 in / $0.50 out per million tokens): input = region crop + our LaTeX; output = corrected LaTeX through structured output.
2. Claude Sonnet 5.5 (`claude-sonnet-5-5`, $2 / $10): only when Haiku output fails to parse, or disagrees with both 3a and 3b. Expected on about 10-20% of regions.
3. If both fail: keep the region as an image and mark it. Refund the credit.

Cost per credit (estimate, verify with a test batch):
- Haiku call: about 700 input tokens (cached prompt + small crop) + 150 output tokens = about $0.00015.
- Sonnet call: about 1,500 input + 300 output = about $0.006.
- Mixed average with 20% Sonnet: about $0.0013 per credit. Worst case (all Sonnet): $0.006.

Ledger rules (server side, in the database):
- Reserve credits before the call, settle after, refund on failure. Balance never goes below 0.
- Monthly plan credits reset each month; top-up credits do not expire for 12 months.
- Spend plan credits first, then top-up credits.
- Hard caps: per job (user setting), per day per account (abuse guard), and a global daily spend alarm for the owner.
- Credits are granted only from verified payment webhooks, never from the client.
- Never send API keys to the browser. The worker calls the AI API.

## 5. Plans (decided direction 2026-12-12, numbers still draft)

Prices are shown EXCLUDING tax ("+ taxes"). Kelviq is the Merchant of Record: it is the legal seller, it adds GST/VAT at checkout, collects it and pays it to each government. MathPipe does not register for GST and does not collect tax itself. Kelviq checkout must show the full total with tax before the customer pays.

| Plan | India monthly | India yearly | World monthly | World yearly | Pages / month | AI credits / month |
|---|---|---|---|---|---|---|
| Free | ₹0 | - | $0 | - | 10 | 0 |
| Pro | ₹199 | ₹1,990 | $6 | $60 | 1,000 | 100 |
| Power | ₹499 | ₹4,990 | $15 | $150 | 3,000 | 400 |
| Business | ₹1,499 | ₹14,990 | $49 | $490 | 10,000 | 1,500 |
| Top-up (300 credits) | ₹199 | - | $3 | - | - | 300 one time |

Yearly = 10 months of price. Pricing page text: "Yearly: pay for 10 months, get 12." One Kelviq fixed fee per year instead of 12.

Credit rules for every plan, monthly and yearly:
- Pages and AI credits are granted every month, also on yearly plans. A yearly Pro user gets 100 credits each month, not 1,200 on day one. This caps cost, stops "buy yearly, burn everything, refund" abuse, and keeps usage even.
- Unused monthly credits do not roll over. Top-up credits roll over and expire after 12 months.
- At most 25% of a user's AI checks per month go to the second model (Sonnet). After that, hard regions are marked for review.
- Worst-case AI cost with that rule: about $0.0016 per credit.

India price is decided by the billing country of the card/payment (Kelviq), not by IP address, so a VPN cannot get the India price.

## 6. Profit per Pro user (estimate)

Assumptions: Kelviq 3.5% + $0.40 per payment (third-party reports, confirm in dashboard), fee charged on the total including tax, about 1% currency conversion on payout, $1 = ₹88, AI worst case ₹14 per 100 credits. Not included: income tax, refunds, chargebacks, server costs.

| Case | Customer pays | Reaches bank | AI cost | Profit |
|---|---|---|---|---|
| India Pro monthly | ₹234.82 (₹199 + ₹35.82 GST) | ₹154.02 | ₹14.08 | ₹139.94 / month |
| India Pro yearly | ₹2,348.20 | ₹1,853.88 | ₹168.96 | ₹1,684.92 / year |
| World Pro monthly | $6 + local tax | $5.30-5.34 | $0.16 | $5.14-5.18 (≈ ₹452-456) |
| World Pro yearly | $60 + local tax | about $56.9 | $1.92 | about $55.0 (≈ ₹4,840) |

10 India monthly + 10 world monthly: about ₹5,900-5,960 per month.
The $0.40 fixed fee is 18% of ₹199. Push yearly plans for India.

## 7. Load and edge cases (many users at the same time)

Current state: one Mac worker polls the job table. Thousands of uploads at once only make the queue longer, but the race cases below can over-spend quota or credits. Fix those before launch.

Upload and queue:
1. Browser uploads straight to storage with a short signed URL. The web server never carries the file.
2. Check before charging: file type, size per plan, password-protected, corrupt, page count. Reject early, charge nothing.
3. Reserve pages in one database transaction at job creation (`quota_used + pages <= limit`, row lock). 1,000 parallel uploads cannot pass the limit. Settle to the pages actually converted; refund the rest.
4. Workers claim jobs with `SELECT ... FOR UPDATE SKIP LOCKED`, so two workers never take the same job.
5. Jobs > 10 pages split into 10-page chunks (exists). Big jobs do not block small ones.
6. Priority lanes: Business > Power > Pro > Free. Free waits when paid users are in the queue.
7. Concurrent jobs per account: Free 1, Pro 2, Power 3, Business 5. Extra jobs wait in the queue.
8. Rate limits: uploads per minute per account and per IP; Turnstile on free uploads.
9. Back-pressure: if the free lane wait is more than 15 minutes, show "busy, your file is queued, we email you when done" (email exists).
10. Heartbeat: a worker updates the job every 30 s. A job with no heartbeat for 3 minutes goes back to the queue. Max 3 attempts, then failed + full refund of pages and credits.
11. Same file uploaded again (same hash, same user): offer the old result, no new charge.

Workers and scale:
12. The Mac worker is worker 1. Add cloud CPU workers (container) that start when queue depth or wait time goes above a limit and stop when idle. Measure pages per minute from the baseline first.
13. OCR model (scanned pages) is slower: run it in its own lane so text-layer PDFs stay fast.
14. AI calls: a token bucket under the Anthropic rate limit; on 429 retry with backoff; after 3 failures mark the region for review and refund the credit. Use the Batch API (50% cheaper) for Auto mode jobs that are not urgent.
15. Global daily AI spend cap with an owner alert. When reached, AI check pauses for everyone; conversion continues.

Billing cases:
16. Upgrade mid-month: new limits now, grant the difference in credits. Downgrade: at the end of the period.
17. Renewal payment fails: keep access during the Kelviq retry window, then move to Free. Keep files for the retention window.
18. Refund: remove unused credits of that period. Chargeback: suspend the account.
19. Credits and plan changes come only from verified Kelviq webhooks, stored by event id so a replayed webhook does nothing.

Monitoring: queue depth, wait time per lane, job failure rate, AI spend per day, pages per minute. Alert the owner by email.

## 8. Free cloud hosting (no Mac needed)

Decision 2026-12-12 (owner): login stays on Supabase Auth (free, 50k monthly users). Everything else moves to Cloudflare: D1 for the 10 tables, R2 for files. Supabase must stay awake always: a Cloudflare Cron Trigger calls a cheap Supabase Auth endpoint once a day, so the 7-day idle pause never happens. Workers verify the Supabase JWT with the project JWKS (cached), and every D1 query filters by the user id from the verified token (no RLS in D1). Supabase sends auth emails through Resend SMTP.

Goal: ₹0 fixed cost until paying users arrive; then pay per use.

| Part | Service | Free limit (verify before launch) | When we start to pay |
|---|---|---|---|
| Website + API | Cloudflare Workers (exists) | 100k requests/day | Workers Paid $5/month at high traffic |
| Login, database | Supabase Free (exists) | 500 MB DB, 50k monthly users; pauses after 7 days with no use | Pro $25/month at about 16+ India Pro users |
| PDF and DOCX files | Cloudflare R2 | 10 GB storage, no download fees | $0.015 per GB-month above 10 GB |
| Converter + OCR model | Modal (serverless Python, GPU) | $30 compute credit every month | per second after $30 |
| Email | Resend (exists) | 3,000 emails/month | $20/month |
| AI check | Anthropic API | none; only paid users trigger it | per use, covered by credit prices |
| Payments | Kelviq | no monthly fee | per sale |

How it works without a 24-hour machine:
1. Browser uploads the PDF to R2 with a signed URL.
2. The website creates the job row in Supabase, then calls a Modal web endpoint with the job id (no poller).
3. Modal starts a container (scale from zero), runs the full Python pipeline (rule engine on CPU, GLM-OCR on a GPU for page images), writes the DOCX to R2, updates the job row, sends the email.
4. Container stops when idle. No cost while nobody converts.

Capacity on the free $30 (estimate, measure on Modal before launch): GLM-OCR on one T4/L4 GPU is expected near 1-3 s per page (on the 8 GB Mac it takes about 170 s per page). At about $0.6-0.8 per GPU hour, $30 gives about 40-50 GPU hours, that is tens of thousands of pages per month. Cold start (model load) adds about 20-60 s per job; acceptable for an upload-and-wait flow. The current rule engine needs about 1.5-3 s per page on CPU.

Mac worker stays as an optional extra worker (free capacity when the Mac is on).
Risks: free tiers change; Supabase free pauses after 7 days idle (a daily cron ping avoids it); Modal free credit may need a card on file. Set a Modal spend limit so a bug cannot create a bill.

## 9. Build order (Boss Mode briefs, one file each)

1. Benchmark: run 20 real teacher PDFs through the current engine; record G1-G8 (scorecard exists).
2. OCR model spike: GLM-OCR on the Mac worker, same 20 PDFs, compare formula accuracy and speed. License review.
3. `mathengine/latex_in.py`: LaTeX -> MathIR (needed for 3b and for AI output).
4. Confidence + hard-region list in the document contract.
5. Figures at 300 DPI + SVG.
6. Database: `ai_credit_ledger`, `ai_settings`, plan credit grants (Supabase migration).
7. `verification/ai_check.py`: Haiku -> Sonnet router with reserve/settle/refund.
8. Web: "Ask" dialog on the convert page, AI setting, balance, top-up page.
9. Billing: Kelviq products (monthly + yearly, India + world, top-ups), webhook grants, idempotent by event id.
11. Load: atomic page reservation, SKIP LOCKED claim, heartbeat requeue, priority lanes, per-account concurrency.
12. Load test: 1,000 simulated uploads against staging; check no quota overrun and no double charge.
10. Red-team the credit ledger (double spend, negative balance, replayed webhooks).
