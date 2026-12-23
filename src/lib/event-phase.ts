// Whether the event has finished. One clock check, so every page, form and
// route switches together without a content edit or a deploy on the night.
import { event } from "@/lib/content";

export function hasEnded(endsAt: string, now: Date): boolean {
  return now.getTime() >= Date.parse(endsAt);
}

export function isEventOver(now: Date = new Date()): boolean {
  return hasEnded(event.endsAt, now);
}
