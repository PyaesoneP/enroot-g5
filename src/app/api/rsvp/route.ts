import { NextResponse } from "next/server";
import { event, type VibeId } from "@/lib/content";
import { isEventOver } from "@/lib/event-phase";
import { hasUnknownIds, parsePicks, vibeOf } from "@/activities/charm-builder/picks";
import { rsvp } from "@/lib/db";
import { release, reserve } from "@/lib/rate-limit";
import { requestIdentity } from "@/lib/identity";
import { cleanText, readJsonObject } from "@/lib/http";

// Issue #15: sign-up rides the bracelet builder. Everything is validated
// server-side; the vibe is recomputed from the picks here and never taken
// from the client. No email, phone or student ID is collected (PDPA).
const MAX_BODY_BYTES = 4 * 1024;

export async function POST(req: Request) {
  // Checked here too: a page left open since before the event still has the form.
  if (isEventOver()) {
    return NextResponse.json({ error: event.past.signupClosed }, { status: 403 });
  }
  const read = await readJsonObject(req, MAX_BODY_BYTES);
  if (!read.ok) return read.res;
  const b = read.body;

  // Nickname optional: 1..40 chars, or empty -> "anonymous" (the DB
  // function re-checks length; strip control characters first).
  const rawName = cleanText(b.nickname);
  if (rawName.length > 40) {
    return NextResponse.json({ error: "Nickname is at most 40 characters." }, { status: 400 });
  }
  const nickname = rawName.length > 0 ? rawName : "anonymous";

  const groupSize = typeof b.groupSize === "number" && Number.isInteger(b.groupSize) ? b.groupSize : 1;
  if (groupSize < 1 || groupSize > 5) {
    return NextResponse.json({ error: "Group size is between 1 and 5." }, { status: 400 });
  }

  // Consent must be ticked; submit_rsvp() stores consent_given = true
  // unconditionally, so a stored row always carries consent.
  if (b.consent !== true) {
    return NextResponse.json({ error: "Consent is required to sign up." }, { status: 400 });
  }

  // Picks arrive in the builder's URL format; parsePicks sanitises (unknown
  // ids, dupes, bad slots dropped, capped at pickCount). Vibe is derived
  // from the parsed picks, exactly as the builder shows it.
  // A tab loaded before a catalogue change sends ids this build does not
  // know. Dropping them would store the sign-up with no vibe and no picks
  // while the page says "You're on the list", so refuse and ask for a reload.
  if (typeof b.picks === "string" && hasUnknownIds(b.picks)) {
    return NextResponse.json(
      { error: "The charms have changed since this page loaded. Reload the page, pick your charms again, then sign up." },
      { status: 409 },
    );
  }
  const picks = typeof b.picks === "string" ? parsePicks(b.picks) : null;
  const vibe = vibeOf(picks ?? []);
  // Only complete bracelets are stored — same rule the consent text
  // promises, enforced server-side too (round-2 finding 2).
  const storedPicks = vibe ? picks : null;

  // The window slot is reserved BEFORE the database call so parallel
  // requests cannot all pass the check, and released when the row is not
  // stored (failed validation, closed, full) — round-2 finding 1.
  // Per IP and per guest cookie (#13); helpers in src/lib/identity.ts.
  const identity = requestIdentity(req);
  const limit = await reserve("signup", identity);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many sign-ups from here. Try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  let result;
  try {
    result = await rsvp({
      nickname,
      groupSize,
      vibe: vibe ? (vibe.id as VibeId) : null,
      picks: storedPicks,
    });
  } catch (e) {
    await release("signup", identity);
    // Missing SUPABASE_SERVICE_ROLE_KEY and transport failures both land
    // here: answer with JSON, never the framework's HTML 500.
    console.error("[rsvp] submit failed:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Could not save your sign-up. Try again." }, { status: 502 });
  }

  if (!result.ok) {
    await release("signup", identity);
    switch (result.reason) {
      case "closed":
        return NextResponse.json({ error: "Sign-ups are closed for now." }, { status: 403 });
      case "full":
        return NextResponse.json({ error: "All spots are taken. See you at the door!" }, { status: 403 });
      case "short":
        return NextResponse.json(
          {
            error: `Only ${result.spotsLeft ?? "a few"} ${result.spotsLeft === 1 ? "spot is" : "spots are"} left — try a smaller group, or come as a walk-in.`,
          },
          { status: 403 },
        );
      case "invalid":
        // Unreachable: the route validates first. Log loudly if it fires.
        console.error("[rsvp] DB rejected a route-validated sign-up as invalid");
        return NextResponse.json({ error: "Could not save your sign-up. Try again." }, { status: 400 });
      case "db_error":
        return NextResponse.json({ error: "Could not save your sign-up. Try again." }, { status: 502 });
    }
  }
  return NextResponse.json({ ok: true, vibe: vibe?.id ?? null });
}
