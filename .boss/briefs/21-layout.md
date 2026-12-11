
# Task: rewrite apps/web/app/layout.tsx (root layout)
Output exactly one file: `apps/web/app/layout.tsx`. Server component.

Imports exactly (in this order):
```ts
import type { Metadata } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Reveal } from "@/components/site/Reveal";
import { siteUrl } from "@/lib/seo";
import "./globals.css";
```
metadata (export const metadata: Metadata) — keep exactly this, note there is NO `alternates` key (child pages set their own canonical):
```ts
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "MathPipe — Math PDF to Editable Word Converter",
    template: "%s — MathPipe",
  },
  description:
    "Convert math PDFs into Word documents with native, editable equations. Tables, figures and two-column layouts are kept. Free for 10 pages a month.",
  openGraph: {
    type: "website",
    siteName: "MathPipe",
    title: "MathPipe — Math PDF to Editable Word Converter",
    description:
      "Convert math PDFs into Word documents with native, editable equations. Tables, figures and two-column layouts are kept.",
  },
  twitter: {
    card: "summary_large_image",
    title: "MathPipe — Math PDF to Editable Word Converter",
    description:
      "Convert math PDFs into Word documents with native, editable equations. Tables, figures and two-column layouts are kept.",
  },
};
```
Also export:
```ts
export const viewport = { themeColor: "#F7F5EE" };
```
RootLayout({ children }: { children: React.ReactNode }) returns:
```tsx
<html lang="en">
  <body className="min-h-dvh bg-paper text-ink font-sans antialiased">
    <a href="#main" className="skip-link">Skip to content</a>
    <SiteNav />
    <main id="main">{children}</main>
    <SiteFooter />
    <Reveal />
  </body>
</html>
```
Add `import type * as React from "react";` only if needed for React.ReactNode (it is: include it after the Metadata import). Nothing else: no SmoothScroll, no dock, no footer function inside this file.
