import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const event = json("../content/event.json");

test("endsAt has an explicit offset and falls on the event date in Singapore", () => {
  assert.match(event.endsAt, /[+-]\d\d:\d\d$/);
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Singapore" }).format(new Date(event.endsAt));
  assert.equal(day, event.date);
});

test("no Telegram cron is left running after the event", () => {
  const paths = json("../vercel.json").crons.map((c) => c.path);
  assert.deepEqual(paths, ["/api/cron/purge-rate-limits"]);
});
