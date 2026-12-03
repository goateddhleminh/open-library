# Open Library

A public, open-source AI resource library for **Prompts**, **Skills (`SKILL.md`)**, **Design Examples**, and **Ideas** — built with Next.js App Router, Tailwind CSS, Framer Motion, and Supabase, ready for one-click deployment on Vercel.

## Features
- **Creative Apple-Grade Landing Page** with an interactive spatial artifact deck and live library stats.
- **Four Categorized Tabs** (`/prompts`, `/skills`, `/designs`, `/ideas`), each with themed sub-categories (desktop sidebar + quick-filter pills), tag filters, sort, and `Ctrl+K` global search.
- **One-Click Utility & Attribution:** `[placeholder]` syntax highlighting for prompts, one-click Copy, `.md` download for skills, and visible source/author credit back to original GitHub repos.
- **Owner-Only Admin (`/admin`):** GitHub OAuth locked to your `OWNER_EMAIL`, single-item CRUD, **GitHub `SKILL.md` auto-fetch**, **client-side WebP screenshot compression**, **multi-file `.md` / JSON bulk import**, sub-category manager, and one-click JSON backup export.

## Quick Setup

### 1. Supabase Setup (Free Tier)
1. Create a new Supabase project.
2. In **SQL Editor**, edit the owner email inside `supabase/migrations/001_initial_schema.sql` (replace `'your-owner-email@example.com'` with your GitHub account email) and run it.
3. Optionally run `supabase/seed.sql` to populate starter sub-categories for all 4 tabs.
4. In **Authentication → Providers → GitHub**, enable GitHub OAuth and add your callback URL:
   - Local: `http://localhost:3000/auth/callback`
   - Production: `https://your-domain.vercel.app/auth/callback`

### 2. Local Development
```bash
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, OWNER_EMAIL
npm install
npm run dev
```

### 3. Deploy to Vercel
Push this repository to GitHub, import it in Vercel, and set the 4 environment variables from `.env.example`.

*(Optional free-tier tip: ping `GET /api/health` once every few days to prevent Supabase free-tier inactivity pausing.)*
