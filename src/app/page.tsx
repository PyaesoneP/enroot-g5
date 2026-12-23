import Link from "next/link";
import { Bracelet } from "@/activities/charm-builder/bracelet";
import { placeAtDefaults } from "@/activities/charm-builder/picks";
import { CharmStrip } from "@/components/charm-strip";
import { charms, event } from "@/lib/content";
import { rsvpCount } from "@/lib/db";
import { isEventOver } from "@/lib/event-phase";

// Live sign-up count (#15). Re-validated server-side every 30 s; renders
// nothing when the organiser hides the count or the lookup fails.
export const revalidate = 30;

async function LiveCount() {
  const count = await rsvpCount();
  if (count === null) return null;
  return (
    <p className="mt-3 font-semibold">
      {count} {count === 1 ? "person has" : "people have"} signed up
    </p>
  );
}

export default async function Home() {
  const over = isEventOver();
  return (
    <main>
      {/* Hero */}
      <section className="velvet overflow-hidden">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-x-8 gap-y-4 px-6 pt-8 pb-14 md:grid-cols-[1.05fr_1fr] md:pt-10 md:pb-20">
          <div>
            <h1 className="font-display text-6xl leading-[.95] font-medium tracking-tight sm:text-8xl">{event.name}</h1>
            <p className="mt-6 max-w-[44ch] text-lg leading-8 text-on-velvet-soft">{over ? event.past.summary : event.summary}</p>

            {/* Key facts: above the fold on a 360 px phone (SRS F-01) */}
            <dl className="mt-6 grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
              {[
                { term: "When", value: `${event.dateLabel}, ${event.timeLabel}` },
                { term: "Where", value: event.venue },
              ].map((fact) => (
                <div key={fact.term} className="contents">
                  <dt className="text-on-velvet-soft">{fact.term}</dt>
                  <dd className="font-semibold">{fact.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link
                href="/make"
                className="inline-flex min-h-13 items-center rounded-full bg-on-velvet px-7 font-semibold text-velvet transition-colors hover:bg-white"
              >
                Make your bracelet
              </Link>
              <Link href={over ? "/gallery" : "/activity"} className="py-2 font-semibold underline decoration-on-velvet-soft underline-offset-8 hover:decoration-2">
                {over ? "See the gallery" : "How it works"}
              </Link>
            </div>
            <p className="mt-6 max-w-[52ch] text-on-velvet-soft">{over ? event.past.status : event.status}</p>
            {!over && <LiveCount />}
          </div>

          <div className="mx-auto w-full max-w-md md:max-w-none lg:scale-130">
            <Bracelet picks={placeAtDefaults(charms.heroCharms)} spin label="A sample bracelet" />
          </div>
        </div>
      </section>

      <CharmStrip />

      {/* Timeline */}
      <section className="mx-auto w-full max-w-6xl px-6 pt-16">
        <h2 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">Road to 19 November</h2>
        <ol className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {event.timeline.map((step, i) => (
            <li key={i} className="flex gap-4 border-t border-line py-5">
              {/* A closed link for what has happened, an open one for what has not. */}
              <span
                aria-hidden
                className={`mt-1.5 h-3.5 w-5 shrink-0 rounded-[4px] border-2 border-rose ${step.done ? "bg-rose" : ""}`}
              />
              <div>
                <p className="font-semibold">
                  {step.label}
                  <span className="sr-only">{step.done ? " (done)" : " (still to come)"}</span>
                </p>
                <p className="mt-0.5 text-muted">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
