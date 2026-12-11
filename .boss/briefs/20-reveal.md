
# Task: write apps/web/components/site/Reveal.tsx
Output exactly one file: `apps/web/components/site/Reveal.tsx`. Starts with "use client".
Imports exactly: `"use client";` then `import { useEffect } from "react";` and `import { usePathname } from "next/navigation";`
`export function Reveal(): null`
Behaviour in a useEffect that re-runs when pathname changes:
1. If `window.matchMedia("(prefers-reduced-motion: reduce)").matches` or `!("IntersectionObserver" in window)`: do nothing and return.
2. Add class "js-reveal" to document.documentElement.
3. Select all `[data-reveal]:not(.is-in)`. Elements already inside the viewport (getBoundingClientRect().top < window.innerHeight) get "is-in" immediately.
4. Others are observed by an IntersectionObserver (threshold 0.05, rootMargin "0px 0px -10% 0px"); on intersect add "is-in" and unobserve.
5. Safety: a setTimeout of 2500ms adds "is-in" to every remaining [data-reveal] (so content never stays hidden).
6. Cleanup: disconnect the observer and clear the timeout.
Return null. Under 45 lines.
