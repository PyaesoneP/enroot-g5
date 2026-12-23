import Image from "next/image";
import Link from "next/link";
import { event } from "@/lib/content";

// Text links. On phones they move to a second, scrollable row so the top
// row (logo + name + "Make yours") fits at 360 px without overflowing.
const links = [
  { href: "/activity", label: "How it works" },
  { href: "/wall", label: "Wall" },
  { href: "/gallery", label: "Gallery" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 bg-velvet-deep text-on-velvet">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="relative block h-8 w-10 shrink-0">
            <Image src="/charms/n21.webp" alt="" fill sizes="40px" unoptimized className="object-contain" />
          </span>
          <span className="whitespace-nowrap font-display text-xl font-medium sm:text-2xl leading-tight">
            {event.name}
          </span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-3 whitespace-nowrap text-[15px] text-on-velvet-soft sm:gap-5">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hidden hover:text-on-velvet sm:inline">
              {l.label}
            </Link>
          ))}
          <Link
            href="/make"
            className="rounded-full bg-on-velvet px-3.5 py-2 font-semibold sm:px-4 text-velvet transition-colors hover:bg-white"
          >
            Make yours
          </Link>
        </nav>
      </div>
      <nav aria-label="Sections" className="border-t border-white/15 sm:hidden">
        <div className="mx-auto flex max-w-6xl gap-5 overflow-x-auto whitespace-nowrap px-4 py-2 text-[15px] text-on-velvet-soft">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-on-velvet">
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
