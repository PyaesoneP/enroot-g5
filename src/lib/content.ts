// Typed access to content/ (ADR-003). Pages import from here, never from the
// JSON files directly, so a content edit that breaks the shape fails the build.
import eventJson from "@content/event.json";
import activityJson from "@content/activity.json";
import charmAndChatterJson from "@content/activities/charm-and-chatter.json";
import charmsJson from "@content/charms.json";
import botJson from "@content/bot.json";
import wallJson from "@content/wall.json";
import galleryJson from "@content/gallery.json";

export type TimelineStep = { label: string; detail: string; done: boolean };
export type ScheduleItem = { time: string; detail: string };

export type EventContent = {
  name: string;
  theme: string;
  host: string;
  cohort: string;
  date: string;
  // ISO time with offset. Copy and forms switch to the past at this moment.
  endsAt: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  summary: string;
  description: string;
  status: string;
  // Replaces summary/status, and answers sign-ups, once endsAt has passed.
  past: { summary: string; status: string; signupClosed: string };
  schedule: ScheduleItem[];
  timeline: TimelineStep[];
};

export type ActivityContent = {
  id: string;
  name: string;
  tagline: string;
  howItWorks: string[];
  pairingRule: string;
  materials: string[];
};

// Vibe ids are DB-checked (rsvps.vibe CHECK in 0006): the migration lists
// them literally, so keep content/charms.json vibes in step with it.
export type VibeId = (typeof charms.vibes)[number]["id"];

export type CharmCategory = { id: string; label: string };
// botSkip: on the table and in the builder, but never the bot's charm of
// the day (the label is posted to the cohort channel).
export type Charm = { id: string; label: string; category: string; botSkip?: boolean };
// A pairing group: a few style families. Each family belongs to one vibe.
export type Vibe = { id: string; label: string; categories: string[]; blurb: string };

// The charm catalogue for the bracelet builder. Images live at
// public/charms/<id>.webp; removing a charm here removes it from the site.
export type CharmsContent = {
  intro: string;
  note: string;
  // Shown in the builder when the link names charms that no longer exist.
  staleLink: string;
  // Under the copy button: what the bracelet link does.
  shareHint: string;
  // The gallery refused a share because the bracelet isn't finished.
  notShareable: string;
  vibes: Vibe[];
  // Shown with the visitor's vibe; {vibe} is replaced with its label.
  vibeTable: string;
  linkCount: number;
  pickCount: number;
  // Sample bracelet on the landing page.
  heroCharms: string[];
  categories: CharmCategory[];
  charms: Charm[];
};

// Telegram bot copy (F-09, #18). {placeholders} are filled in src/lib/bot.ts.
export type BotContent = {
  siteUrl: string;
  // Charm of the day runs on these SGT dates, inclusive (YYYY-MM-DD).
  window: { start: string; end: string };
  startReply: string;
  countReply: string;
  // Answers every command after the event.
  eventOver: string;
  // Shown when the organiser hides the live count (not an outage).
  countHidden: string;
  countUnavailable: string;
  charmOfDay: string;
  friendshipLines: string[];
  eventMorning: string;
  eventAfternoon: string;
};

// Friendship wall copy (F-04, #14). The stop-word list is
// content/stopwords.txt, read server-side by src/lib/stopwords.ts.
export type WallContent = {
  title: string;
  intro: string;
  placeholder: string;
  // Shown under the form: public, no contact details, retention.
  notice: string;
  // Shown instead of a name when the poster left it blank.
  anonymous: string;
  empty: string;
  closed: string;
  // Replaces the form after the event.
  past: string;
  unavailable: string;
  filtered: string;
  deleteConfirm: string;
};

// Gallery copy (F-06, #16).
export type GalleryContent = {
  title: string;
  intro: string;
  // Under the builder's "Share to gallery" button.
  shareNotice: string;
  shared: string;
  empty: string;
  unavailable: string;
  removeConfirm: string;
};

// The active interactive module (ADR-005): one config pointer.
export type ActivityConfig = { active: string };

export const event: EventContent = eventJson;
export const activity: ActivityContent = charmAndChatterJson;
export const activityConfig: ActivityConfig = activityJson;
export const charms: CharmsContent = charmsJson;
export const bot: BotContent = botJson;
export const wall: WallContent = wallJson;
export const gallery: GalleryContent = galleryJson;

// Every style family must belong to exactly one vibe, or pairing breaks;
// checked at build time so a content edit cannot ship a gap.
for (const cat of charms.categories) {
  const owners = charms.vibes.filter((v) => v.categories.includes(cat.id));
  if (owners.length !== 1) {
    throw new Error(`content/charms.json: category "${cat.id}" is in ${owners.length} vibes, expected 1`);
  }
}
