<p align="center">
  <img src="public/uli-logo-1.png" alt="Uli logo" width="96" />
</p>

# Uli — Private QR Return Tags

*Uli* is Bisaya for "go home" or "return". Uli is a privacy-first web app that reunites lost items with their owners through printable QR return tags. A finder scans the tag with any phone camera, with no app or account needed, and messages the owner through Uli. Neither side sees the other's phone number or email.

Built first for Central Mindanao University (CMU), open to anyone, anywhere.

[![Uli demo video](public/uli-demo.jpg)](public/uli-demo.mp4)

## How it works

1. **Owner** signs up, downloads a printable sheet of QR stickers, and claims a tag for an item (laptop bag, ID, umbrella).
2. **Finder** scans the sticker. The finder page (`/t/[code]`) shows the item and a chat box. No sign-up.
3. **Owner** gets an email alert and replies in the private chat (`/dashboard/messages`).
4. The owner marks the item returned. Idle chats expire automatically.

## Features

- Printable QR tag sheets (PDF) and per-tag stickers in several sizes
- Claim tags by scanning the QR or typing the code
- Item details with photos, and a lost-mode switch
- Anonymous finder-to-owner chat with photo attachments and live unread counts
- Email alerts for tag scans and new messages (Resend), with per-user toggles
- Passwordless sign-in (email code) and Google sign-in
- Cloudflare Turnstile spam protection on finder routes
- Account data export (including photos) and full account deletion
- Mobile-first UI: drawers on mobile, dialogs on desktop

## Tech stack

| Layer | Tool |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| UI | Tailwind CSS 4, shadcn/ui (Radix), lucide-react, sonner, vaul |
| Backend | Supabase (Postgres, Auth, Storage, RLS) |
| QR / PDF | `qrcode`, `jsqr`, `pdf-lib` |
| Email | Resend |
| Bot protection | Cloudflare Turnstile |
| Hosting | Vercel (with Vercel Cron) |

## Getting started

### Prerequisites

- Node.js 20+
- pnpm
- A Supabase project

### Setup

```bash
pnpm install
cp .env.example .env.local   # then fill in the values
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Supabase publishable key |
| `SUPABASE_SECRET_KEY` | Yes | Server-only key for finder routes. Never expose it to the client. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Base URL printed in QR codes, e.g. `http://localhost:3000` |
| `RESEND_KEY` | No | Email alerts. Alerts are skipped when unset. |
| `RESEND_FROM_EMAIL` | No | Sender, e.g. `Uli <alerts@yourdomain.com>` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | No | Turnstile. Bypassed in local dev when unset. |
| `CRON_SECRET` | Prod | Protects `/api/cron/*` routes |

### Database

Apply the migrations in `supabase/migrations/` to your Supabase project:

```bash
pnpm supabase link --project-ref <project-ref>
pnpm supabase db push
```

### Run

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` / `pnpm start` | Production build and serve |
| `pnpm lint` | ESLint |
| `pnpm test` | Unit tests for `lib/` (Node test runner) |
| `pnpm test:db` | Apply all migrations to in-memory Postgres (PGlite) and check constraints and RLS |

## Project structure

```
app/           Routes: landing, auth, dashboard, finder page (/t), claim (/claim), API
components/    UI components (ui/ holds shadcn primitives)
lib/           Auth, chat, items, notifications, security helpers and tests
supabase/      Migrations and config
scripts/       Database test runner
docs/          PRD, design system, handoffs
```

## Deployment

Deploy to Vercel and set the environment variables above. `vercel.json` schedules `/api/cron/chat-expiration` daily at 03:00 UTC to expire idle chats.

## Docs

- [Product requirements](docs/PRD.md)
- [Design system](docs/DESIGN.md)

## Credits

- Hands in the Uli logo are based on [this Pinterest asset](https://pin.it/7eRamEED6). All rights belong to its original creator.
