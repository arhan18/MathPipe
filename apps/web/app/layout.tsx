import type { Metadata } from "next";
import type * as React from "react";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Reveal } from "@/components/site/Reveal";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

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

export const viewport = { themeColor: "#F7F5EE" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-paper text-ink font-sans antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteNav />
        <main id="main">{children}</main>
        <SiteFooter />
        <Reveal />
      </body>
    </html>
  );
}
