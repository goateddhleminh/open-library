# Open Library

A small, open place where I keep the AI prompts, agent skills (`SKILL.md`), UI design references, and project ideas I collect while coding.

I built this mostly because my prompts and skills were scattered across random local folders and GitHub links, and I wanted a backup I wouldn't accidentally delete. Since a lot of the skills and ideas here come from other people sharing their work online, it felt right to make the whole library public so anyone else building with AI can browse, copy, and use them too.

## What's Inside

Everything is split into four tabs, each with its own sub-categories, tags, sort options, and `Ctrl+K` search:

- **Prompts** — Reusable prompt templates with `[placeholder]` highlighting and one-click copy.
- **Skills** — Backed-up `SKILL.md` files from open-source GitHub repos, with one-click copy, `.md` download, and credit back to the original author and repo.
- **Design Examples** — Interface screenshots (auto-compressed to WebP) paired with the prompts, notes, or live links behind them.
- **Ideas** — Rough project sparks and build notes tracked from *Spark* to *Building* to *Shipped*.

## Credits & Attribution

Most of the skills in this library are curated from other developers on GitHub, not written by me. Every third-party item keeps a link back to the original repository and author handle. If you're an author and want attribution updated or an item removed, open an issue and I'll take care of it right away.

## Tech Stack

- **Frontend:** Next.js (App Router, TypeScript), Tailwind CSS, Framer Motion, Lucide Icons
- **Backend & Storage:** Supabase (Postgres + Row Level Security, GitHub OAuth for owner admin, Storage for WebP design screenshots)
- **Hosting:** Vercel

## Run It Yourself

If you want your own copy of Open Library, it runs completely on Supabase and Vercel's free tiers:

1. **Create a Supabase project** and run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) in the SQL Editor (replace `'your-owner-email@example.com'` with your GitHub account email).
2. *(Optional)* Run [`supabase/seed.sql`](supabase/seed.sql) to add starter sub-categories for all four tabs.
3. **Enable GitHub OAuth** in Supabase under *Authentication → Providers → GitHub*, and add your callback URL:
   - Local: `http://localhost:3000/auth/callback`
   - Production: `https://your-app.vercel.app/auth/callback`
4. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `OWNER_EMAIL`, and `NEXT_PUBLIC_SITE_URL`.
5. **Start locally:**
   ```bash
   npm install
   npm run dev
   ```

Once running, sign in at `/admin` with your GitHub account to post single items, paste a GitHub URL to auto-fetch a `SKILL.md`, drag-and-drop multiple `.md` files in bulk, or export a full JSON backup anytime.

*(Tip for Supabase's free tier: hitting `GET /api/health` once every few days keeps the database from pausing after 7 days of inactivity.)*
