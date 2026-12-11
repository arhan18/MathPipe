# MathPipe redesign — current-site review (2026-12-11)

Live: https://mathpipe.arhanahmad.com (Cloudflare Worker `mathpipe-web`).
mathpipe.com apex = Namecheap parking page; www = empty nginx page. Not connected.

## Keep
- Product promise: math PDF → Word with native editable (OMML) equations, tables/figures kept.
- Routes and SEO equity: /, /convert, /pricing, /features, /how-it-works, /faq, /about, /blog, /blog/[slug],
  /guides, /guides/[slug], /compare, /compare/[slug], /tools, /tools/[slug], 7 SEO landings
  (/math-pdf-to-word, /calculus-, /physics-, /scientific-, /pdf-equations-to-word, /pdf-to-editable-word,
  /editable-equations-word), legal pages, auth pages, /dashboard/*, /admin/*.
- Plans shown: Free ₹0 (10 pages/mo), Pro ₹199, Power ₹499, Business ₹1,499. Prices are the user's; do not change without approval.
- Backend contracts: /api/v1/* routes, Supabase auth, Dodo billing webhook, job SSE events.

## Broken / weak (evidence)
Visual
- Generic "dark glass + chrome pill buttons + gradient haze" look; reads as a template, not a math tool.
- Hero: serif headline + italic orange "editable" + stats row in mixed serif sizes ("OMML / Exact / Auto") looks unaligned.
- Paper demo is a tilted fake page with ASCII-style math ("x = (−b ± √(b² − 4ac)) / 2a", "⌈a b⌉") — the product's whole point is real typeset math, and the demo shows plain text.
- Loupe section: huge beige panel with "[ Fig. 3 — flattened pixels ]" placeholder text, lots of empty space.
- Pricing: 4 equal cards, "AI verification (coming soon)" bullets on paid plans weaken trust.
Mobile (375px)
- Nav is a floating dock of 3 unlabeled icons + arrow: no visible Pricing, Login, Menu. Unclear.
- Home page is 8,477px tall on mobile; 17 tap targets under 44px.
- No horizontal overflow (good).
Convert page
- Bare dashed drop box + "Compare plans" pill. No sample output, no steps, no progress design, no sign-in prompt shown before drop.
- No h1 on /convert and /login.
SEO
- Same meta description on almost every page (only SEO landings differ).
- /features, /how-it-works, /compare, /about use the full long h1 sentence as <title>.
- /convert, /login, /signup use the default site title.
Console / runtime
- Anonymous visit: 401 + 404 resource errors in console.
- Conversions depend on the Mac worker (`~/Desktop/Start MathPipe Worker.command` → apps/processor/worker/run-poller.sh). Mac off = jobs never finish.
Project audit (docs/FINAL-AUDIT.md) still open: expired-file cleanup cron, subscription reconcile cron, client refresh/reconnect on convert page, sub-500px device matrix.

## Redesign aims
1. Show real math. Real typeset equations (KaTeX/MathML or SVG), before/after of an actual PDF page vs Word output.
2. Convert-first: the tool is the hero; upload in the first viewport, clear steps, honest progress states.
3. Plain labeled navigation on mobile (Convert, Pricing, Sign in, Menu).
4. Shorter home: hero+tool, proof (before/after), what survives (equations, tables, figures, two-column), pricing teaser, FAQ, footer.
5. Unique titles/descriptions per page; h1 on every page.
6. Remove "coming soon" features from plan cards unless the user wants them.
