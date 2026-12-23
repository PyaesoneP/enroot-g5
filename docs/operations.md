# Running the site

Setup, limits, moderation and the Telegram bot.

## Environment variables

Create `.env.local` (gitignored) in the project root with:

| Variable | Used by | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client reads + `rsvp_live_count()` | anon key, RLS-restricted |
| `SUPABASE_SERVICE_ROLE_KEY` | server only (`/api/rsvp` via `src/lib/db.ts`, export script) | NEVER a `NEXT_PUBLIC_` variable; sign-ups fail without it |

On Vercel the same three are set for production/preview/development.

Telegram bot (server only, production; see below):

| Variable | Notes |
|---|---|
| `TELEGRAM_BOT_TOKEN` | from BotFather |
| `TELEGRAM_CHANNEL_ID` | `@channelhandle` or numeric `-100...` id of the event channel |
| `TELEGRAM_WEBHOOK_SECRET` | random string; passed to `setWebhook` as `secret_token` |
| `CRON_SECRET` | random string; Vercel sends it to the cron routes as `Authorization: Bearer` |

Sign-ups are capped at 35 people (the sum of group sizes), set in
`event_config.capacity` by migration 0015 and enforced in `submit_rsvp()`.
Past the cap the form answers "All spots are taken"; walk-ins are still
welcome. To change it: `update event_config set capacity = <n>`.

Known limitation (accepted for the event): duplicate sign-ups are not
blocked — reloading and submitting again adds another row. The rate
limits below bound it, and walk-ins mean a double row skews planning,
not entry. Editing the bracelet after signing up does not update the
stored row (the panel says the sign-up stands).

## Guest cookie and rate limits

- **Guest cookie (#13):** the first page visit gets a random `g5_guest` cookie (`HttpOnly`, 60 days) from `src/proxy.ts`. It isn't an account. It's only used for rate limits and for "your own posts" on the wall.
- **Sign-up limits (#11):** at most 10 per minute per IP and 5 per hour per guest cookie. The counters are shared across all Vercel instances because they live in Postgres (`rate_limits`, migration 0009). Keys are HMACs, so no IP is stored. If the limiter can't be reached, sign-ups are allowed and the failure is logged.
- **Wall limits (#14):** 20 posts per minute per IP and 5 per 10 minutes per guest cookie. Every action has its own counters; keys look like `signup:ip:<hmac>`, `wall:guest:<hmac>`.
- **Retention:** counters older than a day are purged daily by the `/api/cron/purge-rate-limits` cron (03:00 SGT, `CRON_SECRET`).
- **Checks:**
  - database: `supabase db query --linked -f supabase/tests/rate_limit_acceptance.sql`
  - limiter logic, no database: `node --no-warnings --conditions=react-server --experimental-strip-types --import ./scripts/ts-alias-hooks.mjs scripts/rate-limit-check.mjs`
  - data layer from a script: `node --no-warnings --env-file=.env.local --conditions=react-server --experimental-strip-types scripts/dal-check.mjs` (flood helpers: `... dal-check.mjs seed|clear signup|wall|gallery ip|guest <value>`)

## Gallery

`/gallery` (#16): finished bracelets people chose to share from the builder ("Share to gallery"). No name or caption, just the bracelet and its vibe; you can remove your own from the same device. Copy is in `content/gallery.json`. Limits: 20 shares per minute per IP, 10 per hour per guest. Database check: `supabase db query --linked -f supabase/tests/outputs_acceptance.sql` (rolled back).

## Friendship wall

`/wall` (#14): post a message (280 characters, name optional), read everyone's, delete your own from the same device. Copy is in `content/wall.json`.

- **Filter:** `content/stopwords.txt` (format at the top of the file). A post that matches isn't stored and the poster is asked to rephrase. Check it with `node --no-warnings --conditions=react-server --experimental-strip-types --import ./scripts/ts-alias-hooks.mjs scripts/stopwords-check.mjs`.
- **Moderation:** to remove any post, delete its row in the Supabase Table Editor (`wall_posts`).
- **Kill switch:** set `event_config.wall_open` to `false` to close posting (the wall stays readable).
- **Retention:** posts are public and may carry a name, so the table is emptied by 19 Dec with the sign-ups: `delete from public.wall_posts;`.
- **Database check:** `supabase db query --linked -f supabase/tests/wall_acceptance.sql` (rolled back).

## Poster QR

`assets/poster-qr.png` (410×410) encodes https://enroot-g5.vercel.app/ (decoded and checked 2026-11-03).

## Telegram bot

Features (#18): `/count` (live sign-up count), charm of the day (09:00 SGT,
1 to 18 Nov), and event-day nudges (19 Nov at 09:00 and 16:00 SGT). The copy is
in `content/bot.json`. Its two crons were removed from `vercel.json` after the
event; the routes remain for previews. To run another event, schedule
`/api/telegram/morning` at `0 1 * * *` and `/api/telegram/afternoon` at
`0 8 * * *` again.

One-time setup:

1. In Telegram, ask @BotFather to create a bot with `/newbot`, and keep the token.
2. Create a public channel for the event, then add the bot as an admin that can post messages.
3. Set the four variables above in Vercel (Production), then redeploy.
4. Register the webhook:
   ```bash
   curl "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" \
     -d url=https://enroot-g5.vercel.app/api/telegram/webhook \
     -d secret_token=$TELEGRAM_WEBHOOK_SECRET \
     -d 'allowed_updates=["message"]'
   curl "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setMyCommands" \
     -H 'content-type: application/json' \
     -d '{"commands":[{"command":"count","description":"How many people are coming"}]}'
   ```

To preview a post without sending it, run:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" \
  "https://enroot-g5.vercel.app/api/telegram/morning?date=2026-11-05&dryRun=1"
```

Drop `dryRun=1` to really post (the date override still applies).
After adding or replacing a charm, re-run `node scripts/charms-resize.mjs` (every image must be 240 x 197 for the bracelet links to line up), then `node scripts/charms-to-photo.mjs`.
