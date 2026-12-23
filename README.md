# Charm & Chatter

The website for EnROOT Group 5's friendship evening at SUTD, where pairs of guests built Italian charm bracelets. Visitors can design a bracelet, share it to a gallery and leave a note on the friendship wall.

**[Visit the site](https://enroot-g5.vercel.app/)**

![The landing page: "Charm & Chatter" on wine-coloured velvet beside a bracelet with four charms](docs/images/landing.webp)

The event was on Thursday 19 November 2026, 7pm to 9pm, at Root Cove. The site has switched itself to its after-event version: sign-ups and wall posts are closed, and the bracelet builder and gallery stay open.

> [!IMPORTANT]
> The sign-up form and the wall promised that personal data would be deleted by 19 December 2026. This is a manual step. If it has not been done, run it in the Supabase SQL editor:
>
> ```sql
> delete from public.rsvps;
> delete from public.wall_posts;
> ```

## Run it

```bash
npm install
npm run dev                     # http://localhost:3000
```

The landing page and bracelet builder work straight away. The wall, gallery and sign-ups need a Supabase project; see [environment variables](docs/operations.md#environment-variables).

Pushes to `main` deploy to Vercel automatically, and other branches get preview links.

## How it is built

Next.js 16 and Tailwind CSS 4 on Vercel, with Supabase for stored data and a Telegram bot that shares the same data. Text for each page lives in `content/`, so wording can change without touching code.

| | |
| --- | --- |
| [Running the site](docs/operations.md) | Settings, rate limits, wall moderation and the Telegram bot |
| [Requirements](docs/00-software-requirements.md) | What the site had to do |
| [Architecture](docs/README.md) | Qualities, decisions, components and style |

## How it came together

The site was made for the ROOTech part of the EnROOT trial, which marks teams on both the product and the process.

1. A plain, responsive timeline page went live first.
2. On 6 October the group drew its theme, Friendship. The architecture was written down before the real build began.
3. On 20 October the activity changed from stress balls to charm bracelets. The interactive part was already a separate module ([ADR-005](docs/02-architectural-decisions.md)), so no code had to change.
4. The bracelet builder, sign-ups, wall, gallery and Telegram bot followed.
