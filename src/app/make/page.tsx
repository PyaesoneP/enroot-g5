import type { Metadata } from "next";
import { Suspense } from "react";
import { activeActivity } from "@/activities";
import { PageIntro } from "@/components/page-intro";
import { charms, event } from "@/lib/content";

const activity = activeActivity();

export const metadata: Metadata = {
  title: `${activity.name} - ${event.name}`,
  description: charms.intro,
};

export default function MakePage() {
  return (
    <main>
      <PageIntro title={activity.name}>
        <p>{charms.intro}</p>
        <p className="text-base">{charms.note}</p>
      </PageIntro>
      <div className="mx-auto flex w-full max-w-6xl flex-col px-6 pt-10 sm:pt-14">
      <div>
        {/* The module reads the URL, so it renders on the client (useSearchParams). */}
        <Suspense fallback={<p className="text-sm text-muted">Loading the charms...</p>}>
          <activity.Component />
        </Suspense>
      </div>
      </div>
    </main>
  );
}
