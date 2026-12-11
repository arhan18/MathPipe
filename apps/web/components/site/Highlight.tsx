import type * as React from "react";

export function Highlight({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return <mark className="hl">{children}</mark>;
}
