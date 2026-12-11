# MathPipe Visual Directions

## 1. Ink Journal

**Idea** — The site feels like a well-set journal page where ink sits calmly on warm paper and every equation is treated as publication matter. That restraint fits a tool whose promise is fidelity: the PDF arrives as typeset pages and leaves as editable Word pages without degradation.

**Palette**
- Background `#FBF7ED` — warm journal paper
- Surface `#FFFFFF` — printed page
- Text `#211A12` — printer ink
- Muted text `#5A5244` — caption grey-brown
- Accent `#9E3B1E` — rust editorial red
- Success `#1E6B45` — proofreader green

Text and muted text meet WCAG AA contrast on the background and surface.

**Type**
- Display: Fraunces
- Body: Newsreader
- Mono: IBM Plex Mono
- Why: Fraunces gives chapter-head authority, Newsreader reads like journal body copy, and IBM Plex Mono labels page counts and file states like production marks.

**Layout**
Home sections: 1. Hero with headline, sub, CTA “Convert a PDF free”, and the upload tool in the first viewport. 2. Before-and-after proof spread of a PDF page and its Word page. 3. Preservation notes on equations, tables, figures, captions, and two-column layouts. 4. Plans: Free ₹0 (10 pages/month), Pro ₹199/month, Power ₹499/month, Business ₹1,499/month. 5. FAQ on editability and layout fidelity. 6. Closing band with the upload tool again and footer links.
Convert page: a single centered journal sheet with chapter-tab steps Upload → Convert → Download. Idle shows an empty sheet with the drop area ruled into the page. Uploading fills a rust progress rule across the sheet. Processing advances equation, table, and figure markers in reading order. Done stamps the sheet with a green proof mark and offers the Word download. Failed keeps the sheet in place with a plain error note and a retry action.

**Signature moment** — A reader clicks the quadratic formula on the Word page and the native Word equation opens in place: fraction bar held, square root held, numerator and denominator editable as separate parts rather than locked as a picture.

**Motion** — Section spreads fade and rise 6px over 220ms ease-out, and equation highlights settle over 300ms. Under `prefers-reduced-motion`, rises and fades are removed and state changes appear instantly with a persistent outline.

**Mobile** — Nav uses visible text labels: MathPipe wordmark plus Convert, Plans, and FAQ text links in a masthead bar. At 375px wide the headline stacks, the upload tool sits full-width directly under the sub with a minimum 48px button height, and the proof specimen follows below the tool instead of beside it.

**Risks** — The literary serif mood could read as publishing rather than utility if the equation specimen is too small in the hero. Small rust details need disciplined spacing or the page can feel decorated instead of typeset.

**Mockup prompts**
```text
Ink Journal — desktop 16:10 website mockup, full page screenshot style, flat UI render (not a photo of a screen).
Brand: MathPipe, math PDF to editable Word converter, India.
Section: hero with upload tool, layout: left-aligned serif masthead headline over a wide ruled upload strip, journal page and Word page side by side underneath.
Headline: "Turn math PDFs into editable Word documents"  Sub: "Equations become native Word equations you can click into and change. Tables, graphs, captions and two-column layouts survive the trip."  CTA: "Convert a PDF free".
Palette: #FBF7ED background, #FFFFFF surface, #211A12 text, #5A5244 muted text, #9E3B1E accent, #1E6B45 success. Type: Fraunces high-contrast serif headings, Newsreader regular serif body.
Imagery: overhead flat spread of printed journal pages on a warm paper desk, soft window daylight, straight-on angle, showing a real typeset quadratic formula with a proper fraction bar and square root.
Mood: Calm scholarly precision. Reference feel: university press journals and specimen books.
Avoid: generic SaaS gradients, glassmorphism, chrome buttons, stock people, fake logos, lorem text, extra UI chrome.
```
```text
Ink Journal — mobile 9:19.5 website mockup, full page screenshot style, flat UI render (not a photo of a screen).
Brand: MathPipe, math PDF to editable Word converter, India.
Section: hero with upload tool, layout: single-column serif masthead, stacked headline and sub, full-width ruled upload strip, one journal page above its matching Word page.
Headline: "Turn math PDFs into editable Word documents"  Sub: "Equations become native Word equations you can click into and change. Tables, graphs, captions and two-column layouts survive the trip."  CTA: "Convert a PDF free".
Palette: #FBF7ED background, #FFFFFF surface, #211A12 text, #5A5244 muted text, #9E3B1E accent, #1E6B45 success. Type: Fraunces high-contrast serif headings, Newsreader regular serif body.
Imagery: straight-on close view of one printed journal page on warm paper, soft window daylight, slight top-down angle, showing a real typeset quadratic formula with a proper fraction bar and square root.
Mood: Calm scholarly precision. Reference feel: university press journals and specimen books.
Avoid: generic SaaS gradients, glassmorphism, chrome buttons, stock people, fake logos, lorem text, extra UI chrome.
```

## 2. Midnight Ledger

**Idea** — The site feels like a late-night ledger ruled in matte slate, with amber annotations marking what changed. That serious, record-keeping mood fits researchers who need every equation, table, and caption accounted for after conversion.

**Palette** — Flat matte dark fills with hairline rules; no glass, no gradients, and no chrome buttons.
- Background `#131511` — matte slate black
- Surface `#1F221E` — flat ledger panel
- Text `#F4F0E4` — warm chalk white
- Muted text `#BDBFAF` — ruled margin grey
- Accent `#E8A317` — ledger amber
- Success `#57CC99` — verified mint

Text and muted text meet WCAG AA contrast on the background and surface.

**Type**
- Display: Archivo
- Body: Inter
- Mono: JetBrains Mono
- Why: Archivo carries blunt ledger headings, Inter keeps long instructions neutral at small sizes, and JetBrains Mono gives counts and file states a tabular instrument feel.

**Layout**
Home sections: 1. Hero with headline, sub, CTA “Convert a PDF free”, and the upload tool in the first viewport. 2. Conversion ledger proof listing equations, tables, figures, and captions carried across. 3. Preservation checklist for native Word equations and two-column layouts. 4. Plans: Free ₹0 (10 pages/month), Pro ₹199/month, Power ₹499/month, Business ₹1,499/month. 5. FAQ on editing and layout fidelity. 6. Closing ledger band with the upload tool again and footer links.
Convert page: a ruled ledger sheet with steps Upload → Convert → Download entered as numbered rows. Idle shows empty ruled rows ready for a file. Uploading fills the file row with an amber progress rule. Processing ticks equations, tables, and captions row by row. Done marks each row in mint and offers the Word download. Failed leaves the affected row marked in plain text with a retry action and the reason stated.

**Signature moment** — Each equation appears as a ledger row until clicked, when the row opens into the same quadratic formula as an editable native Word equation with its fraction bar, radical, numerator, and denominator intact.

**Motion** — Row highlights change over 180ms, progress fills move over 240ms linear, and section rules draw in once over 500ms. Under `prefers-reduced-motion`, rules do not draw, fills jump to their final values, and rows change state without sweeping highlights.

**Mobile** — Nav uses visible text labels: MathPipe wordmark plus Convert, Plans, and Sign in text links arranged as a ledger header row. At 375px wide the headline stacks over a full-width amber upload panel, ledger rows become single-column entries, and every tap target is at least 48px tall.

**Risks** — Amber on near-black can feel severe during daytime study and needs generous muted-text sizing to stay calm. Dark proof specimens must keep equation strokes thick enough to remain legible on small screens.

**Mockup prompts**
```text
Midnight Ledger — desktop 16:10 website mockup, full page screenshot style, flat UI render (not a photo of a screen).
Brand: MathPipe, math PDF to editable Word converter, India.
Section: hero with upload tool, layout: dark ledger header row, headline left in a ruled cell, flat amber upload panel right, conversion ledger rows below.
Headline: "Turn math PDFs into editable Word documents"  Sub: "Equations become native Word equations you can click into and change. Tables, graphs, captions and two-column layouts survive the trip."  CTA: "Convert a PDF free".
Palette: #131511 background, #1F221E surface, #F4F0E4 text, #BDBFAF muted text, #E8A317 accent, #57CC99 success. Type: Archivo bold grotesque headings, Inter clean sans body.
Imagery: flat lay of a dark slate desk with ruled paper sheets, single desk-lamp light from the left, straight-on angle, showing a real typeset quadratic formula with a proper fraction bar and square root.
Mood: Serious nocturnal accountability. Reference feel: ruled research ledgers and laboratory notebooks.
Avoid: generic SaaS gradients, glassmorphism, chrome buttons, stock people, fake logos, lorem text, extra UI chrome.
```
```text
Midnight Ledger — mobile 9:19.5 website mockup, full page screenshot style, flat UI render (not a photo of a screen).
Brand: MathPipe, math PDF to editable Word converter, India.
Section: hero with upload tool, layout: stacked ledger header, headline and sub in ruled cells, full-width flat amber upload panel, single-column ledger specimen rows below.
Headline: "Turn math PDFs into editable Word documents"  Sub: "Equations become native Word equations you can click into and change. Tables, graphs, captions and two-column layouts survive the trip."  CTA: "Convert a PDF free".
Palette: #131511 background, #1F221E surface, #F4F0E4 text, #BDBFAF muted text, #E8A317 accent, #57CC99 success. Type: Archivo bold grotesque headings, Inter clean sans body.
Imagery: straight-on close view of ruled dark paper under one desk lamp, moody low side light softened by flat fill, showing a real typeset quadratic formula with a proper fraction bar and square root.
Mood: Serious nocturnal accountability. Reference feel: ruled research ledgers and laboratory notebooks.
Avoid: generic SaaS gradients, glassmorphism, chrome buttons, stock people, fake logos, lorem text, extra UI chrome.
```

## 3. Marginalia Press

**Idea** — The site feels like a university textbook with numbered chapters, margin notes, and footnotes in cool ink blue. That academic familiarity fits students and teachers who already trust print conventions to carry complex layouts intact.

**Palette**
- Background `#EDF0EB` — cool textbook paper
- Surface `#FFFFFF` — clean page
- Text `#14232F` — ink navy charcoal
- Muted text `#4B5A66` — footnote slate
- Accent `#214E7B` — Prussian ink blue
- Success `#17604A` — corrected proof green

Text and muted text meet WCAG AA contrast on the background and surface.

**Type**
- Display: Source Serif 4
- Body: Source Sans 3
- Mono: Space Mono
- Why: Source Serif 4 reads as a textbook chapter face, Source Sans 3 keeps instructions plain beside dense specimens, and Space Mono suits footnote numbers and margin labels.

**Layout**
Home sections: 1. Hero styled as a chapter opening, with headline, sub, CTA “Convert a PDF free”, and the upload tool in the first viewport. 2. Two-column specimen proof with margin notes explaining each preserved element. 3. Notes on native Word equations, tables, figures, captions, and column layouts. 4. Plans: Free ₹0 (10 pages/month), Pro ₹199/month, Power ₹499/month, Business ₹1,499/month. 5. FAQ written as endnotes. 6. Closing chapter band with the upload tool again and footer links.
Convert page: a textbook spread with steps Upload → Convert → Download numbered in the margin. Idle shows a clean page with a bordered upload area in the text column. Uploading numbers the file entry in the margin. Processing moves margin markers from equations to tables to captions. Done adds footnote-style confirmation lines and offers the Word download. Failed places the reason in the margin with the retry action kept in the text column.

**Signature moment** — A blue footnote marker beside a PDF equation points into the margin, where the matching Word equation appears as a real editable equation with fraction bar and square root ready to click and change.

**Motion** — Margin notes settle 8px into place over 260ms ease-out and footnote markers underline over 180ms. Under `prefers-reduced-motion`, notes appear in their final positions, underlines are present from the start, and no sliding occurs.

**Mobile** — Nav uses visible text labels: MathPipe wordmark plus Convert, Plans, and Notes text links under a chapter rule. At 375px wide the chapter headline stacks, the upload tool spans the text column directly under the sub, and margin notes move below the specimen as full-width notes.

**Risks** — Dense textbook cues could slow scanning for users who want a plain file tool. The cool academic mood must still signal that publishers and tutors, not only classrooms, are welcome.

**Mockup prompts**
```text
Marginalia Press — desktop 16:10 website mockup, full page screenshot style, flat UI render (not a photo of a screen).
Brand: MathPipe, math PDF to editable Word converter, India.
Section: hero with upload tool, layout: textbook chapter opening, headline in the main text column, margin-note column right with the upload tool pinned there, two-column specimen page below.
Headline: "Turn math PDFs into editable Word documents"  Sub: "Equations become native Word equations you can click into and change. Tables, graphs, captions and two-column layouts survive the trip."  CTA: "Convert a PDF free".
Palette: #EDF0EB background, #FFFFFF surface, #14232F text, #4B5A66 muted text, #214E7B accent, #17604A success. Type: Source Serif 4 classic textbook serif headings, Source Sans 3 plain sans body.
Imagery: open textbook spread on a pale desk, even neutral daylight, straight-on overhead angle, showing a real typeset quadratic formula with a proper fraction bar and square root.
Mood: Studious classic reassurance. Reference feel: university textbook openings with margin-note editions.
Avoid: generic SaaS gradients, glassmorphism, chrome buttons, stock people, fake logos, lorem text, extra UI chrome.
```
```text
Marginalia Press — mobile 9:19.5 website mockup, full page screenshot style, flat UI render (not a photo of a screen).
Brand: MathPipe, math PDF to editable Word converter, India.
Section: hero with upload tool, layout: chapter-style stacked headline, upload tool directly under the sub in one text column, specimen page below with the margin note moved under the equation.
Headline: "Turn math PDFs into editable Word documents"  Sub: "Equations become native Word equations you can click into and change. Tables, graphs, captions and two-column layouts survive the trip."  CTA: "Convert a PDF free".
Palette: #EDF0EB background, #FFFFFF surface, #14232F text, #4B5A66 muted text, #214E7B accent, #17604A success. Type: Source Serif 4 classic textbook serif headings, Source Sans 3 plain sans body.
Imagery: straight-on close view of a single textbook page on a pale desk, even neutral daylight, slight top-down angle, showing a real typeset quadratic formula with a proper fraction bar and square root.
Mood: Studious classic reassurance. Reference feel: university textbook openings with margin-note editions.
Avoid: generic SaaS gradients, glassmorphism, chrome buttons, stock people, fake logos, lorem text, extra UI chrome.
```

## 4. Proof Bench

**Idea** — The site feels like a calibrated instrument bench, flat graphite panels and teal readouts reporting progress without decoration. That utilitarian directness fits repeat users who want a file converted and verified quickly.

**Palette** — Flat matte dark instrument fills with crisp panel borders; no glass, no gradients, and no chrome buttons.
- Background `#0E1517` — graphite bench black
- Surface `#182228` — flat instrument panel
- Text `#EDF5F3` — readout white
- Muted text `#A7BABD` — dim sensor grey
- Accent `#12A594` — teal signal
- Success `#6FD598` — pass lamp green

Text and muted text meet WCAG AA contrast on the background and surface, and accent fills carry near-black text.

**Type**
- Display: Space Grotesk
- Body: IBM Plex Sans
- Mono: Roboto Mono
- Why: Space Grotesk gives measured technical headlines, IBM Plex Sans stays neutral under dense panels, and Roboto Mono makes readouts and percentages align like instruments.

**Layout**
Home sections: 1. Hero instrument grid with headline, sub, CTA “Convert a PDF free”, and the upload tool in the first viewport. 2. Specimen conversion readout showing source page beside Word page. 3. Specification table for equations, tables, figures, captions, and two-column layouts. 4. Plans: Free ₹0 (10 pages/month), Pro ₹199/month, Power ₹499/month, Business ₹1,499/month. 5. FAQ as a service panel. 6. Closing bench band with the upload tool again and footer links.
Convert page: a bordered bench panel with steps Upload → Convert → Download as status cells across the top. Idle shows the upload cell armed and the others dim. Uploading fills the first cell with a teal progress bar. Processing lights Convert while page, equation, and table counters advance. Done lights Download in green and offers the Word file. Failed faults the active cell in plain signal text with the cause and a reset action.

**Signature moment** — A teal proof frame scans the quadratic formula on the PDF page, then the identical frame settles on the Word page where the formula is now a native editable Word equation with selectable fraction bar and radical.

**Motion** — The proof frame scans once over 850ms linear during processing, readout values settle over 200ms, and panel borders switch state over 120ms. Under `prefers-reduced-motion`, the scan frame is removed, counters update as static text, and status cells change without animation.

**Mobile** — Nav uses visible text labels: MathPipe wordmark plus Convert, Plans, and Sign in text links fixed in the panel header. At 375px wide the instrument grid collapses to one column, the headline cell stacks over a full-width upload panel, and readout cells stack with minimum 48px tap targets.

**Risks** — Stark bench panels can feel colder than a textbook tool for first-time students. Teal readouts need a large proof specimen on mobile or the central equation promise will shrink out of view.

**Mockup prompts**
```text
Proof Bench — desktop 16:10 website mockup, full page screenshot style, flat UI render (not a photo of a screen).
Brand: MathPipe, math PDF to editable Word converter, India.
Section: hero with upload tool, layout: instrument-panel hero grid, headline top-left in a bordered cell, wide flat upload panel across the first viewport, readout cells for pages equations and tables alongside.
Headline: "Turn math PDFs into editable Word documents"  Sub: "Equations become native Word equations you can click into and change. Tables, graphs, captions and two-column layouts survive the trip."  CTA: "Convert a PDF free".
Palette: #0E1517 background, #182228 surface, #EDF5F3 text, #A7BABD muted text, #12A594 accent, #6FD598 success. Type: Space Grotesk technical sans headings, IBM Plex Sans neutral sans body.
Imagery: matte graphite desk with flat printed proof sheets under bordered panels, hard overhead bench light, straight top-down angle, showing a real typeset quadratic formula with a proper fraction bar and square root.
Mood: Exact workshop efficiency. Reference feel: engineering instrument panels and workshop proof benches.
Avoid: generic SaaS gradients, glassmorphism, chrome buttons, stock people, fake logos, lorem text, extra UI chrome.
```
```text
Proof Bench — mobile 9:19.5 website mockup, full page screenshot style, flat UI render (not a photo of a screen).
Brand: MathPipe, math PDF to editable Word converter, India.
Section: hero with upload tool, layout: single-column instrument stack, headline cell, full-width flat upload panel, readout cells stacked below with one proof sheet.
Headline: "Turn math PDFs into editable Word documents"  Sub: "Equations become native Word equations you can click into and change. Tables, graphs, captions and two-column layouts survive the trip."  CTA: "Convert a PDF free".
Palette: #0E1517 background, #182228 surface, #EDF5F3 text, #A7BABD muted text, #12A594 accent, #6FD598 success. Type: Space Grotesk technical sans headings, IBM Plex Sans neutral sans body.
Imagery: straight top-down close view of one proof sheet on a matte graphite bench, hard overhead bench light, showing a real typeset quadratic formula with a proper fraction bar and square root.
Mood: Exact workshop efficiency. Reference feel: engineering instrument panels and workshop proof benches.
Avoid: generic SaaS gradients, glassmorphism, chrome buttons, stock people, fake logos, lorem text, extra UI chrome.
```

## Recommendation
Choose Ink Journal.
It makes the core promise visible at once: real typeset equations on paper become editable Word equations, with the upload tool in the first viewport.
Its warm paper system is the furthest break from the current generic dark feel while staying credible for students, teachers, and publishers.
