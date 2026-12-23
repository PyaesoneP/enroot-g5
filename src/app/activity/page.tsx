import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PageIntro } from "@/components/page-intro";
import { activity, charms, event } from "@/lib/content";

export const metadata: Metadata = {
  title: `How it works - ${event.name}`,
  description: `${activity.tagline} ${event.dateLabel}, ${event.timeLabel}, ${event.venue}.`,
};

const sectionHeading = "font-display text-4xl font-medium tracking-tight";

export default function ActivityPage() {
  return (
    <main>
      <PageIntro title={activity.name}>
        <p>{activity.tagline}</p>
        <p className="text-base text-on-velvet">
          {event.dateLabel}, {event.timeLabel}, {event.venue}
        </p>
      </PageIntro>
      <div className="mx-auto flex w-full max-w-6xl flex-col px-6 pt-10 sm:pt-14">
      {/* How it works */}
      <section>
        <ol className="grid gap-x-12 sm:grid-cols-2">
          {activity.howItWorks.map((step, i) => (
            <li key={i} className="flex gap-6 border-t border-line py-6">
              <span className="w-10 shrink-0 font-display text-5xl leading-none text-rose">{i + 1}</span>
              <p className="text-lg leading-7">{step}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-muted">{activity.pairingRule}</p>
      </section>

      {/* Vibes: the pairing groups */}
      <section className="mt-16">
        <h2 className={sectionHeading}>Four vibes, four tables</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {charms.vibes.map((vibe) => (
            <li key={vibe.id} className="rounded-2xl bg-blush p-6">
              <div className="flex gap-1.5" aria-hidden>
                {charms.charms
                  .filter((c) => vibe.categories.includes(c.category))
                  .slice(0, 3)
                  .map((c) => (
                    <span key={c.id} className="relative block h-9 w-11">
                      <Image src={`/charms/${c.id}.webp`} alt="" fill sizes="44px" unoptimized className="object-contain" />
                    </span>
                  ))}
              </div>
              <p className="mt-3 font-display text-2xl font-semibold">{vibe.label}</p>
              <p className="mt-1 leading-6 text-muted">{vibe.blurb}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Materials + schedule */}
      <div className="mt-16 grid gap-14 md:grid-cols-2">
        <section>
          <h2 className={sectionHeading}>What you get</h2>
          <ul className="mt-5 border-t border-line">
            {activity.materials.map((item, i) => (
              <li key={i} className="border-b border-line py-3">
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className={sectionHeading}>Schedule</h2>
          <dl className="mt-5 border-t border-line">
            {event.schedule.map((item, i) => (
              <div key={i} className="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[9rem_1fr]">
                <dt className="font-semibold">{item.time}</dt>
                <dd>{item.detail}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div className="velvet mt-16 rounded-3xl p-7 sm:flex sm:items-center sm:justify-between sm:p-10">
        <p className="font-display text-3xl font-medium">
          Not sure which charms are you?
        </p>
        <Link
          href="/make"
          className="mt-5 inline-flex min-h-12 shrink-0 items-center rounded-full bg-on-velvet px-6 font-semibold text-velvet transition-colors hover:bg-white sm:mt-0"
        >
          Try them on first
        </Link>
      </div>
      </div>
    </main>
  );
}
