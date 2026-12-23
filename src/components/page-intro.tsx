import type { ReactNode } from "react";

// The velvet band every inner page opens with.
export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="velvet">
      <div className="mx-auto w-full max-w-6xl px-6 pt-10 pb-12 sm:pt-14 sm:pb-16">
        <h1 className="max-w-[16ch] font-display text-5xl leading-[1.02] font-medium tracking-tight sm:text-7xl">{title}</h1>
        <div className="mt-5 max-w-prose space-y-3 text-lg leading-8 text-on-velvet-soft">{children}</div>
      </div>
    </header>
  );
}
