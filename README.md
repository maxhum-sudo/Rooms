# Rooms

**Get in the right rooms** — event networking on a node graph.

## Quick start

```bash
npm install
cp .env.example .env.local
# Configure DATABASE_URL and Supabase keys
npm run db:push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Phase 0 (no backend)

- `/` — Landing
- `/demo` — Interactive mock graph
- `/how-it-works` — Product explainer
- `/waitlist` — Organizer waitlist (works in demo mode without DB)

## Phase 1 (requires env)

- `/organizer/sign-in` — Organizer magic link
- `/organizer/rooms/new` — Create room
- `/organizer/rooms/[slug]/setup` — CSV upload (Luma / Partiful / generic)
- `/organizer/rooms/[slug]/graph` — Aggregate connection graph
- `/organizer/rooms/[slug]/stats` — Stats + CSV export
- `/room/[slug]` — Attendee email gate
- `/room/[slug]/graph` — Personal connection graph

## Docs

- [Requirements](docs/requirements.md)
- [Specs index](docs/specs/README.md)
- [CSV import guide](docs/processes/csv-import-guide.md)
- [Contributing](CONTRIBUTING.md)

## Stack

Next.js 16 · React Flow · Drizzle · Neon Postgres · Supabase Auth · Tailwind 4
