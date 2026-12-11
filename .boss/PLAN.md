# MathPipe redesign — build plan (2026-12-11)

Design: `DESIGN.md` (Sketchbook, same system as startplate.dev). Mockups: `.boss/mockups/B1-*`.
App: `apps/web` (Next.js 15 App Router, React 19, Tailwind v4 `@theme` in `app/globals.css`, OpenNext on Cloudflare).
Scope: visual redesign + SEO metadata. Business logic, API routes, Supabase, billing, processor stay unchanged
unless a fix track item below is approved.

## Rules for every brief
- One file per brief, ≤250 lines, full file contents.
- Keep every existing data fetch, server action, auth check, route handler call and prop contract exactly. Paste the current file into the brief and say "restyle only; keep logic byte-identical".
- Tokens only from DESIGN.md via Tailwind theme names below. No raw hex in components.
- Math in demos = MathML (`<math display="block">…`), never ASCII math.
- Unique `metadata` (title ≤ 60 chars, description 120–155 chars, own `alternates.canonical`) on every public page; one h1.
  Client pages ("use client": convert, login, signup, forgot-password, reset-password) get a sibling server `layout.tsx` that exports metadata.
- Signatures use `React.JSX.Element` (React 19 has no global JSX namespace) or no return type.
- Buttons and links that act as buttons: min height 44px. Inputs ≥ 16px.
- Visually hidden inputs (radios, file input) need a visible focus style on their label (`focus-within:ring-2 ring-forest`).

## Frozen Tailwind theme names (globals.css `@theme`)
colors: paper, paper-2, card, ink, ink-2, ink-3, line, forest, forest-700, lime, pen, pill-fg, danger, ok
fonts: font-display (Bricolage Grotesque Variable), font-sans (DM Sans Variable), font-mono (JetBrains Mono), font-hand (Excalifont)
shadows: shadow-card, shadow-lift, shadow-btn
shadcn compat tokens kept, mapped light: background=paper, foreground=ink, primary=forest, primary-foreground=white,
secondary=paper-2, muted=paper-2, muted-foreground=ink-3, border=line, input=line, ring=forest, destructive=danger.
Transitional compat (until a page is rewritten): remap `--color-neutral-100..300` → ink, `400..500` → ink-3, `ink-soft` → card,
keep `--color-accent` (→ forest) and `--color-accent-foreground` (→ white); a `.border-white\/10`-style override maps white/10 borders to line.
Untouched pages stay readable on paper. Remove only in brief 60, after admin briefs land.
Root layout: remove `alternates.canonical` (child pages set their own). `body { overflow-x: clip }` (not hidden: hidden breaks sticky).
Fonts: fontsource CSS with font-display swap; no manual preload link.

## Frozen component interfaces (components/site/*)
```ts
// Logo.tsx (server)
export function Logo({ className }: { className?: string }): React.JSX.Element
// SiteNav.tsx ("use client") — links Convert /convert, Features /features, Pricing /pricing, Guides /guides;
// ghost "Sign in" /login, or "Dashboard" /dashboard when getSupabaseBrowser().auth.getSession() (local storage, no network) has a session.
// Never call auth.getUser() here (it fired 401s on every anonymous visit).
export function SiteNav(): React.JSX.Element
// SiteFooter.tsx (server) — same 4 columns/links as current layout footer
export function SiteFooter(): React.JSX.Element
// Highlight.tsx (server)
export function Highlight({ children }: { children: React.ReactNode }): React.JSX.Element
// HandNote.tsx (server)
export function HandNote(props: { children: React.ReactNode; className?: string; rotate?: number;
  arrow?: "down" | "down-left" | "down-right" | "none"; decorative?: boolean }): React.JSX.Element
// BrowserFrame.tsx (server)
export function BrowserFrame(props: { url: string; children: React.ReactNode; className?: string }): React.JSX.Element
// MathSpecimen.tsx (server)
export function QuadraticFormula(): React.JSX.Element   // MathML
export function Matrix2(): React.JSX.Element            // MathML [[1,0],[0,1]]
export function SampleTable(): React.JSX.Element        // Item/Value: A 10, B 20
export function BeforeAfter(): React.JSX.Element        // PDF | OMML pill | Word (selection box + caret)
// blocks.tsx (server)
export function StatCard(p: { label: string; value: string; sample?: boolean }): React.JSX.Element
export function FeatureCard(p: { title: string; body: string; icon: React.ReactNode }): React.JSX.Element
export function Faq(p: { items: Array<{ q: string; a: string }> }): React.JSX.Element
export function Section(p: { id?: string; band?: boolean; narrow?: boolean; children: React.ReactNode }): React.JSX.Element
// Reveal.tsx ("use client") — adds js-reveal to <html>, IntersectionObserver on [data-reveal]
export function Reveal(): null
// UploadCard.tsx ("use client") — <input type="file" accept="application/pdf,.pdf" multiple> + drop zone
export function UploadCard(p: { onFiles: (files: FileList) => void; selectedNames: string[];
  multiple: boolean; disabled?: boolean }): React.JSX.Element
// JobProgress.tsx ("use client")
export function JobProgress(p: { phase: "uploading" | "working" | "done" | "failed";
  stage: string | null; uploadPercent: number | null; error: string | null;
  onRetry: () => void; onDownload: () => void; downloading: boolean }): React.JSX.Element
// hooks/use-convert.ts ("use client") — ALL logic moved out of convert/page.tsx unchanged except the 3 fixes:
//  (a) setPhase("done") moves from render into useEffect on job state,
//  (b) terminal failed/cancelled/expired -> phase "failed" with the API message,
//  (c) security: jobId from ?job= must match /^[A-Za-z0-9_-]{1,64}$/ and is encodeURIComponent-ed in URLs;
//      download URL from the API is followed only if it starts with "https://" or "/".
export function useConvert(): { files: File[]; pick(list?: FileList): void; mode; setMode; quotas; batchEnabled: boolean;
  phase: "pick" | "uploading" | "working" | "done" | "failed"; stage: string | null; uploadPct: number | null;
  error: string | null; start(): void; retry(): void; download(): Promise<void>; downloading: boolean; /* + any field page.tsx uses today */ }
```
Existing interfaces kept: `components/ui/button.tsx` (Button, buttonVariants, same variant/size names),
`components/ui/pricing-cards.tsx` (PricingTier, PricingCards props), `components/seo-landing.tsx` (SeoLandingCopy, SeoLanding).

## Waves and briefs (worker writes; I verify each with tsc + build + check.sh)
W0 setup (me, mechanical, no source logic)
- pnpm add @fontsource-variable/bricolage-grotesque @fontsource-variable/dm-sans @fontsource/jetbrains-mono
- copy excalifont-latin.woff2 + OFL.txt into public/fonts
- remove deps after W5: @designcodeio/threeui three lenis motion @fontsource/instrument-serif @fontsource/inter @fontsource/fragment-mono
W1 foundation
- 10 app/globals.css (tokens, font-face Excalifont, base, compat remap, reveal, reduced motion)
- 11 components/ui/button.tsx (restyle variants)
- 12 components/site/Logo.tsx · 13 SiteNav.tsx · 14 SiteFooter.tsx · 15 Highlight.tsx · 16 HandNote.tsx
- 17 BrowserFrame.tsx · 18 MathSpecimen.tsx · 19 blocks.tsx · 20 Reveal.tsx
- 21 app/layout.tsx (fonts, SiteNav, SiteFooter, Reveal, skip link; drop dock + SmoothScroll)
W2 key pages
- 22 app/page.tsx (home per DESIGN §5)
- 23 components/site/UploadCard.tsx · 24 components/site/JobProgress.tsx
- 24b hooks/use-convert.ts (logic lifted from convert/page.tsx + fixes a–c above)
- 25 app/convert/page.tsx (UI only: h1 "Convert a PDF to Word", UploadCard, mode radios, batch note, JobProgress) · 25b app/convert/layout.tsx (metadata)
- 26 components/ui/pricing-cards.tsx · 27 app/pricing/page.tsx · 27b lib/plans.ts (drop "(coming soon)" rows only)
- 27c lib/faq.ts (FAQ items moved out of app/faq/page.tsx so home and /faq share one list)
W3 marketing + auth
- 28 components/seo-landing.tsx (7 landings restyle at once)
- 29 features · 30 how-it-works · 31 faq · 32 about · 33 compare · 34 compare/[slug] · 35 guides · 36 guides/[slug]
- 37 blog · 38 blog/[slug] · 39 tools · 40 tools/[slug] · 41 contact · 42 login · 43 signup · 44 forgot-password
- 45 reset-password · 46 checkout/success · 47 app/not-found.tsx (new 404)
W4 app + legal
- 48 dashboard · 49 dashboard/history · 50 dashboard/billing · 51 dashboard/usage · 52 dashboard/settings · 53 dashboard/files
- 54 privacy · 55 terms · 56 security · 57 refund-policy · 58 cookies · 59 data-processing
- 61 admin/gate · 62 admin/page · 63 admin/jobs · 64 admin/billing · 65 admin/feedback · 66 admin/system · 67 admin/usage · 68 components/admin/RequeueButton
W5 cleanup (me: git rm only) — components/threeui/*, components/mathpipe/*, SmoothScroll.tsx, calculator-icon.tsx if unused; remove compat remap via brief 60 globals.css.

## Verify after every run
`cd apps/web && npx tsc --noEmit && pnpm build` (exFAT: build via APFS symlinks as README says) + `bash .boss/check.sh`;
browser check 375 and 1440 for each page in the wave; console 0 errors.

## Fix track (needs user answers before starting)
- Why conversions "don't work good": need the user's examples (bad output, slow, failing jobs).
- Worker hosting: Mac poller (`~/.local/bin/mathpipe-worker.sh`) vs cloud (Modal exists, paid).
- Anonymous visit logs 401 + 404 in console: find which requests; make them not fire for signed-out users.
- docs/FINAL-AUDIT.md open items: expired-file cleanup cron, subscription reconcile cron, convert page refresh/reconnect.
- Uncommitted user change in apps/processor/worker/service.py (curl alert) — leave for user.
- Domain: mathpipe.com parked at Namecheap → Cloudflare (DEPLOY GATE).
- Payments: Dodo live; global rule says Kelviq — ask before any change.
