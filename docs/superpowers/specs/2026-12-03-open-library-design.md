# Open Library — Design Specification

**Date:** 2026-12-03  
**Project Name:** Open Library  
**Project Directory:** `d:\Stuffs\Code Projects\PROJECTS\Software Engineer\open-library`  
**Status:** Approved

---

## 1. Intent & Why

The owner currently keeps AI prompts, curated third-party GitHub skills (`SKILL.md` files), design references, and AI project ideas scattered across local folders and GitHub links. Two frustrations drive this build:

1. **Durability & Reuse:** Local skill folders can be accidentally deleted, and GitHub links get lost or go stale. The owner needs a reliable cloud home where they can back up skills and quickly grab prompts from the web when starting a new coding or design project.
2. **Humble Public Sharing:** Beyond personal utility, the owner wants to share their curated collection openly with other developers—hosted as an open-source GitHub repository and deployed publicly on Vercel—giving clear credit back to original skill/prompt authors.

Success looks like a fast, memorable website that makes a visitor pause on the landing page because of its craft, then effortlessly lets them browse cleanly categorized tabs (**Prompts**, **Skills**, **Design Examples**, **Ideas**) and copy or download what they need in one click—while giving the owner a frictionless way to add new items live without touching Git.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Standout Creative Landing Page:** Modern, clean, surprising first impression built with `ui-ux-pro-max` design intelligence and `apple-design` fluid motion principles.
- **Clear Pillar Tabs + Per-Tab Sub-Categories:** Separate top-level tabs for **Prompts**, **Skills**, **Design Examples**, and **Ideas**, each with its own themed sub-categories (e.g., *Prompts* → Animation, Web Design, Vibe Coding; *Skills* → AI Agent & MCP, UI/Design, Coding), filterable via sidebar + quick category pills, tags, sort, and `Ctrl+K` instant search.
- **One-Click Utility & Proper Attribution:** Instant copy for prompts and skills, `.md` file download for skills, and visible source attribution + original GitHub/author links on every third-party item.
- **Fast Owner-Only Management:** Live CRUD via `/admin` backed by Supabase (no waiting for Git pushes or Vercel rebuilds), including GitHub URL auto-import for `SKILL.md` files and automatic client-side WebP image compression for Design Examples.
- **Free-Tier Sustainable:** Stay comfortably within Vercel Free Tier and Supabase Free Tier (500 MB Postgres DB, 1 GB Storage).

### Non-Goals (v1)
- **No public user accounts or community submissions:** Visitors do not sign up, comment, upvote, or submit items through the app. (Local browser bookmarks via `localStorage` are optional/nice-to-have.)
- **No private/draft visibility states:** Every item saved in `/admin` is immediately public—no unpublished/private vault mode, conditional visibility RLS, or draft filtering.
- **No live HTML/CSS iframe sandboxes:** Design Examples store compressed preview screenshots + prompt/style recipes + optional external live URLs, rather than executing live code sandboxes.
- **No browser extension or CLI in v1:** Web-first; clean API/data structure keeps those easy to add later.

### Anti-Goals
- **No generic AI template aesthetic:** No saturated purple-to-pink gradients, cluttered SaaS pricing/testimonial blocks, or emoji-as-icons.
- **No slow file-push publishing flow:** Updating the library must happen directly in the browser via Supabase, not by editing Markdown files and pushing to GitHub.
- **No unattributed third-party content:** Curated skills from GitHub must preserve original author credit and repository links.
- **No storage bloat:** Raw multi-MB PNG screenshots must never be uploaded directly to Supabase Storage.

---

## 3. Constraints

- **Platform & Cost:** Next.js deployed on Vercel Free Tier; Supabase Free Tier (500 MB Postgres, 1 GB Storage). Note: Supabase free projects pause after 7 days of inactivity—include a lightweight `/api/health` endpoint so an external ping or Vercel Cron can keep it warm.
- **Security:** Single-owner authentication via Supabase Auth (GitHub OAuth). Row Level Security (RLS) enforces public read-only access and restricts all writes (`INSERT`, `UPDATE`, `DELETE`) and Storage uploads strictly to the configured owner account.
- **Design System & Motion:** Must follow `ui-ux-pro-max` (WCAG 4.5:1 contrast, 44×44px touch targets, semantic tokens, responsive layout, Lucide SVG icons) and `apple-design` (instant pointer-down feedback, interruptible critically-damped springs `bounce: 0` by default, translucent depth, restrained typography, full `prefers-reduced-motion` support).
- **Folder Isolation:** All project files live inside `d:\Stuffs\Code Projects\PROJECTS\Software Engineer\open-library\`.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| --- | --- | --- | --- |
| **1. Next.js App Router + Supabase Direct** | Dedicated creative landing page (`/`) + routed pillar tabs (`/prompts`, `/skills`, `/designs`, `/ideas`) with per-tab sub-category sidebars/pills, shareable item routes, and an owner-only `/admin` panel with GitHub `SKILL.md` auto-import and WebP upload compression. | Best balance of SEO/shareable links, fast Server Component loads, live DB updates, and 100% free hosting. Requires clean server/client & RLS setup upfront. | **Selected** — directly fits the creative landing page, categorized directory, and fast owner workflow without over-engineering. |
| **2. Next.js + Supabase + Live Interactive Sandboxes** | Everything in Approach 1, plus live sandboxed `<iframe>` HTML/CSS previews for Design Examples and inline prompt variable-filler forms. | Maximum showcase wow-factor, but significantly heavier admin editor, iframe security/isolation complexity, and page weight. | Rejected for v1 (lightweight `[placeholder]` highlighting on prompts is kept instead). |
| **3. Pure Client SPA (Vite + React) + Supabase** | Client-only React app loading the catalog into memory for 0ms filtering and Apple-style slide-over sheets. | Simpler mental model, but weaker SEO/social link previews when sharing specific prompts/skills and slower initial load as the catalog grows. | Rejected. |

---

## 5. Decided Architecture & Product Behavior

*Items explicitly decided by the owner are marked **[Owner]**; sensible defaults proposed by the architect are marked **[Call]**.*

### 5.1 Tech Stack
- **[Owner]** Supabase (Postgres + Auth + Storage) + Vercel deployment + public GitHub repo.
- **[Owner]** `ui-ux-pro-max` for UI/UX design system & `apple-design` for motion and web design craft.
- **[Call]** Next.js 15+ (App Router, TypeScript), Tailwind CSS, Framer Motion, Lucide React, `@supabase/ssr` + `@supabase/supabase-js`.

### 5.2 Routes & Information Architecture
- **`/` — Creative Landing Page [Owner]:**
  - Surprising, modern, clean hero with kinetic typography / interactive depth preview (Apple-grade spring motion, zero bloat) and live Supabase counts (e.g., total prompts, backed-up skills, design examples, ideas).
  - Visual entry cards into the 4 pillar tabs + a small "Recently Curated" strip so visitors immediately see real value.
  - Humble open-source footer with GitHub repo link.
- **`/prompts`, `/skills`, `/designs`, `/ideas` — Pillar Tabs [Owner]:**
  - Sticky translucent top nav with `Open Library` wordmark, the 4 top-level tabs (spring-animated active pill), `Ctrl+K` global search trigger, and subtle owner admin link.
  - Section hero bar displaying the tab title, brief subtitle, and live counts (items + sub-categories).
  - **Two-level categorization [Owner]:** Left sidebar on desktop listing themed sub-categories for that specific tab with live item counts (inspired by *Kho Repo*), plus horizontal quick-filter category pills (inspired by *prompts.chat*) and mobile drawer/pill fallback.
  - Search input, tag filter, and sort selector (`Newest`, `Most Copied`, `A–Z`).
  - **Tailored Card Layouts [Call]:**
    - *Prompts:* Title, short description, monospace prompt snippet with subtle `[placeholder]` highlighting, category + tool badges, one-click **Copy** button.
    - *Skills:* Title, description, original GitHub repo + author attribution badge, `SKILL.md` preview snippet, one-click **Copy**, **Download `.md`**, and **GitHub** link.
    - *Design Examples:* Lazy-loaded WebP preview image (fixed aspect ratio to prevent CLS), style/category pills, prompt/recipe excerpt, optional **Live Demo** link.
    - *Ideas:* Editorial card with status badge (`Spark`, `Building`, `Shipped`), markdown summary, tags.
- **`/item/[slug]` — Shareable Item Detail View [Call]:**
  - Full formatted view of any prompt, skill (`SKILL.md` rendered as clean Markdown with raw toggle), design example (full screenshot + copyable prompt/notes), or idea, with dynamic Open Graph metadata for clean link sharing.
- **`/admin` — Owner-Only Management Panel [Owner]:**
  - Protected by Supabase GitHub OAuth locked to the single owner account.
  - **Single-Item Posting & Management [Owner]:** Create, edit, and delete items across all 4 tabs; create/rename/reorder sub-categories per tab. Every saved item is immediately public.
  - **Bulk Import & Restore [Owner]:**
    - *Multi-file `.md` drag-and-drop:* Drop multiple local Markdown / `SKILL.md` files at once, choose a target tab & category, auto-extract title/description/tags from YAML frontmatter (or filename/heading fallback), preview parsed rows, and batch-insert into Supabase.
    - *JSON Backup Import/Restore:* Upload an exported Open Library JSON backup (or structured JSON batch) with schema validation and safe upsert on `slug` collision.
  - **GitHub `SKILL.md` Auto-Import [Call]:** Paste a GitHub repo or file URL → server route fetches raw `SKILL.md` (trying `main`/`master` or direct blob→raw conversion) and pre-fills title, markdown content, source URL, and author handle.
  - **Client-side WebP Compression [Call]:** Uploaded design screenshots are resized (max 1600px width) and encoded to WebP (~80% quality) in the browser before uploading to Supabase Storage, keeping images ~100–200 KB.
  - **One-Click JSON Backup Export [Call]:** Download the entire `categories` + `items` dataset as JSON anytime for extra peace of mind.

### 5.3 Data Model (Supabase Postgres)

#### `categories`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | `gen_random_uuid()` |
| `tab` | `text` NOT NULL | Check constraint: `'prompts' \| 'skills' \| 'designs' \| 'ideas'` |
| `name` | `text` NOT NULL | Display name (e.g., `Animation`, `Web Design`, `AI Agent & MCP`) |
| `slug` | `text` NOT NULL | Unique per `(tab, slug)` |
| `icon` | `text` | Lucide icon name (optional) |
| `sort_order` | `int` | Default `0` |
| `created_at` | `timestamptz` | Default `now()` |

#### `items`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | `gen_random_uuid()` |
| `slug` | `text` UNIQUE NOT NULL | URL-safe slug |
| `tab` | `text` NOT NULL | `'prompts' \| 'skills' \| 'designs' \| 'ideas'` |
| `category_id` | `uuid` FK → `categories(id)` | `ON DELETE SET NULL` |
| `title` | `text` NOT NULL | Item title |
| `description` | `text` NOT NULL | Short 1–2 line summary for cards |
| `content` | `text` NOT NULL | Prompt text, full `SKILL.md`, design recipe/prompt, or idea notes |
| `tags` | `text[]` | Default `'{}'` |
| `tools` | `text[]` | Target AI/tools (e.g., `Claude`, `Cursor`, `Gemini`, `Midjourney`) |
| `source_url` | `text` | Original GitHub repo or reference link |
| `source_author` | `text` | Author handle/name for attribution |
| `preview_image_url` | `text` | Supabase Storage public URL (for Design Examples or visual prompts) |
| `live_url` | `text` | Optional live demo URL (Design Examples / Ideas) |
| `status` | `text` | Optional for Ideas: `'spark' \| 'building' \| 'shipped'` |
| `copy_count` | `int` | Default `0` |
| `is_featured` | `boolean` | Default `false` (shown on Landing Page) |
| `created_at` | `timestamptz` | Default `now()` |
| `updated_at` | `timestamptz` | Auto-updated via trigger |

#### Security & Storage Rules
- **RLS:** Public `SELECT` on `categories` and `items`. `INSERT`, `UPDATE`, `DELETE` allowed only when `auth.jwt() ->> 'email' = '<OWNER_EMAIL>'` (configured via database setting or owner UID check in policy).
- **Copy Counter RPC:** `SECURITY DEFINER` Postgres function `increment_copy_count(item_id uuid)` granted to `anon` so visitors can increment copy counts without write permissions on `items`.
- **Storage Bucket `design-previews`:** Public read; owner-only insert/update/delete; max file size 2 MB.

---

## 6. What's Left to the Builder

The builder has freedom to decide the following during planning and implementation:
1. **Exact visual design tokens:** Run `ui-ux-pro-max --design-system` to finalize exact dark/light palette tokens, font pairing, spacing scale, and card elevation while honoring `apple-design` restraint and motion curves.
2. **Landing page hero choreography:** Design the specific creative/surprising interactive hero centerpiece (e.g., interactive spatial card stack, kinetic glass refraction, or live filterable preview bento) within performance and reduced-motion budgets.
3. **Default seed categories:** Provide a practical starter set of sub-categories per tab (e.g., Prompts: *Animation, Web Design, Vibe Coding, Writing, Image Gen*; Skills: *AI Agent & MCP, UI & Design, Coding Assistants, Workflows*; Designs: *Landing Pages, Dashboards, Micro-interactions, Components*; Ideas: *Web Apps, Dev Tools, AI Agents*) that the owner can edit anytime in `/admin`.
4. **Pagination / load-more strategy:** Standard offset or cursor pagination (e.g., 24 items per page) once a tab grows large.
5. **Local-storage visitor bookmarks:** Optional client-only "Saved" filter without requiring accounts.
