
# Task: write apps/web/app/convert/layout.tsx (metadata only)
Output exactly one file: `apps/web/app/convert/layout.tsx`. Server component.
```ts
import type * as React from "react";
import type { Metadata } from "next";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Convert a Math PDF to Word",
  description: "Upload a math PDF and download an editable Word file with native equations, tables and figures. Free for 10 pages a month.",
  alternates: { canonical: canonical("/convert") },
};

export default function ConvertLayout({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <>{children}</>;
}
```
Output that file exactly.
