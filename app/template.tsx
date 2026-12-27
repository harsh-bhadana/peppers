"use client";

import { ViewTransition } from "react";
import { usePathname } from "next/navigation";

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <ViewTransition
      key={pathname}
      enter="vt-page"
      exit="vt-page"
      default="none"
    >
      <div className="min-h-screen">{children}</div>
    </ViewTransition>
  );
}
