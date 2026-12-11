
# Task: write apps/web/lib/faq.ts (data only)
Output exactly one file: `apps/web/lib/faq.ts`. No imports.
```ts
export interface FaqItem { q: string; a: string }
export const FAQ: FaqItem[] = [ ...5 items below, verbatim... ];
```
Items (copy text exactly, including punctuation):
1. q: "What format is the output?" a: "Editable .docx files: real Word equations (OMML), tables, figures, headings and two-column layout. Open in Microsoft Word or Google Docs — no re-export step."
2. q: "Is the math editable?" a: "Yes. Every equation arrives as a native Word equation, not an image. Click any equation in Word to edit fractions, integrals and matrices."
3. q: "What happens to the original PDF?" a: "We keep the source PDF so you can re-download it later from your History. Output files auto-delete after a retention window."
4. q: "What limits apply?" a: "Free: 10 pages/month, 25 MB/job. Pro: 500/month, 150/job. Business: 5,000+ pages/month, 250 MB/job."
5. q: "Do you ship AI?" a: "Not yet. AI verification modes are marked “coming soon” — everything on the market today is fully usable today."
