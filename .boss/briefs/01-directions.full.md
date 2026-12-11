IMPORTANT: Do NOT call any tools, do NOT read files, and do NOT run shell commands. Output ONLY exact === FILE: relative/path.ext === ... === END === blocks as plain text.

# Worker rules
- Output format per file, nothing else outside blocks:
  === FILE: relative/path.ext ===
  <full file contents>
  === END ===
- Write only the files named in the brief. Full file contents, no diffs, no "rest unchanged".
- Use exactly the imports, interfaces, and copy given in the brief. Invent nothing.
- Stack: Next.js App Router + TypeScript (strict) + Tailwind. Server components by default; "use client" only when needed.
- Design: use only the tokens/CSS variables from DESIGN.md (colors, fonts, spacing). No raw hex or arbitrary px in components.
- Accessibility: semantic HTML, one h1 per page, alt text on images, visible focus states, WCAG AA contrast, buttons are <button>, links are <a>/<Link>.
- Real copy only: use the exact text given in the brief. Never invent business names, phone numbers, prices, or testimonials.
- Banned: lorem ipsum, TODO, FIXME, placeholder, "your text here", console.log leftovers.

# Task: write .boss/DIRECTIONS.md (markdown, not code)

Output exactly one file: `.boss/DIRECTIONS.md`.

## Product (facts — do not invent others)
MathPipe: web app that converts math-heavy PDFs into editable Word (.docx) files. Equations become native editable Word equations (OMML), not images. Tables, figures, captions and two-column layouts are kept. Audience: students, teachers, tutors, researchers, publishers in STEM (India first; prices in ₹). Plans: Free ₹0 (10 pages/month), Pro ₹199/month, Power ₹499/month, Business ₹1,499/month.
Headline in use: "Turn math PDFs into editable Word documents". Sub: "Equations become native Word equations you can click into and change. Tables, graphs, captions and two-column layouts survive the trip." CTA: "Convert a PDF free".

## What the user dislikes in the current site
Generic dark glass + chrome pill buttons + gradient haze; template feel. Fake demo shows plain-text math instead of typeset math. Big empty demo panel with placeholder text. Mobile nav is a dock of unlabeled icons. Home page far too long on mobile. Convert page is a bare dashed drop box. "Coming soon" bullets on paid plans.

## Required content of DIRECTIONS.md
Write 4 clearly different visual directions. For each direction, these headings:
1. `## <n>. <Name>` — 2-word evocative name.
2. **Idea** — 2 sentences: the feeling and why it fits a math-to-Word tool.
3. **Palette** — 5-6 colors as hex with a role each (background, surface, text, muted text, accent, success). Text/background must meet WCAG AA contrast.
4. **Type** — display font + body font + mono font, all free on Google Fonts, with one line on why.
5. **Layout** — the home page section order (max 6 sections, upload tool must appear in the first viewport) and how the /convert page looks (steps, states: idle, uploading, processing, done, failed).
6. **Signature moment** — one memorable interaction tied to real typeset equations (e.g. a PDF equation turning into an editable Word equation).
7. **Motion** — what moves, durations, and the prefers-reduced-motion fallback.
8. **Mobile** — nav pattern with visible text labels; how the hero and tool fit at 375px wide.
9. **Risks** — 1-2 lines.
10. **Mockup prompts** — two fenced text blocks (desktop 16:10 hero, mobile 9:19.5 hero) following exactly this template, with real copy from above filled in:
```
[Direction name] — [desktop 16:10 | mobile 9:19.5] website mockup, full page screenshot style, flat UI render (not a photo of a screen).
Brand: MathPipe, math PDF to editable Word converter, India.
Section: hero with upload tool, layout: [exact layout].
Headline: "Turn math PDFs into editable Word documents"  Sub: "[sub]"  CTA: "Convert a PDF free".
Palette: [hex + role each]. Type: [display font feel] headings, [body font feel] body.
Imagery: [subject, lighting, angle — must show real typeset equations such as a quadratic formula with a proper fraction bar and square root].
Mood: [3 words]. Reference feel: [what to take].
Avoid: generic SaaS gradients, glassmorphism, chrome buttons, stock people, fake logos, lorem text, extra UI chrome.
```

Direction variety rules: at least one light (paper/ink) direction, at least one dark direction that is NOT glass/chrome/gradient, one editorial/textbook direction, one tool-first utilitarian direction. No two directions share a display font or an accent color.

End the file with `## Recommendation` — which direction fits best and why, 3 lines max.
No lorem, no TODO, no placeholder words.
