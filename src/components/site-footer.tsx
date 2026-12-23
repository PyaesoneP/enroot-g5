import { event } from "@/lib/content";

export function SiteFooter() {
  return (
    <footer className="velvet mt-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-6 py-10 text-sm text-on-velvet-soft sm:flex-row sm:justify-between">
        <p>
          {event.host}, {event.cohort}. Theme: {event.theme}.
        </p>
        <p>
          Built with Next.js + Tailwind, deployed on Vercel.{" "}
          <a
            href="https://github.com/PyaesoneP/enroot-g5"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-on-velvet"
          >
            Source on GitHub
          </a>
        </p>
      </div>
    </footer>
  );
}
