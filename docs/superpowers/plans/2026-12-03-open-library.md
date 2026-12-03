# Open Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build **Open Library**, a public, open-source AI resource library (Prompts, Skills, Design Examples, Ideas) with a standout Apple-grade creative landing page, two-level categorized tabs, and a fast owner-only Supabase admin panel supporting both single-item posting and bulk `.md`/JSON import.

**Architecture:** Next.js App Router (TypeScript) deployed on Vercel, backed by Supabase (Postgres + RLS + GitHub OAuth + Storage). Public visitors get fast Server Component pages, `Ctrl+K` search, one-click copy/download, and shareable `/item/[slug]` URLs; the single owner manages items, sub-categories, GitHub `SKILL.md` auto-imports, WebP-compressed screenshots, and bulk `.md`/JSON imports via `/admin`.

**Tech Stack:** Next.js 15+ (App Router, TypeScript), Tailwind CSS, Framer Motion, Lucide React, `@supabase/supabase-js`, `@supabase/ssr`, `gray-matter`, `react-markdown`, `remark-gfm`, Vitest + Testing Library.

**Spec:** `d:\Stuffs\Code Projects\PROJECTS\Software Engineer\open-library\docs\superpowers\specs\2026-12-03-open-library-design.md`

---

## Global Constraints

- **Folder isolation:** All code lives inside `d:\Stuffs\Code Projects\PROJECTS\Software Engineer\open-library\`.
- **Public-only items:** Every saved item is immediately public; do not add draft/private visibility columns or conditional visibility RLS.
- **Single-owner writes:** Public `SELECT` on `categories` and `items`; all writes (`INSERT`, `UPDATE`, `DELETE`), Storage uploads, and `/admin` routes/APIs strictly require authenticated `OWNER_EMAIL`.
- **Free-tier budget:** Stay within Supabase Free Tier (500 MB Postgres, 1 GB Storage) and Vercel Free Tier; compress uploaded Design Example screenshots client-side to WebP (max 1600px width, ~0.82 quality); include `/api/health` for keep-alive.
- **UI/UX (`ui-ux-pro-max`):** Minimalism & Swiss Style grid, `IBM Plex Sans` + `JetBrains Mono` typography, dark luxury default (`#09090b`) + crisp light mode (`#fafafa`), restrained single accent (`#10b981` emerald), WCAG 4.5:1 contrast, 44×44px minimum touch targets, Lucide SVG icons only (no emoji-as-icons), visible keyboard focus rings.
- **Motion (`apple-design`):** Pointer-down instant feedback (`scale(0.97)`), interruptible critically-damped springs (`type: 'spring', bounce: 0, duration: 0.38`) by default, translucent depth, and full `prefers-reduced-motion` support.
- **Attribution:** Every third-party skill/prompt displays `source_author` and clickable `source_url` when present.

## Review Focus

1. **SSRF via GitHub `SKILL.md` importer:** Pasting `http://127.0.0.1`, `file://`, or non-GitHub URLs into `/api/admin/github-fetch` must be rejected with `400` before any network call. (Pinned in Task 3)
2. **Non-owner GitHub login accessing `/admin`:** Any authenticated Supabase user whose email does not match `OWNER_EMAIL` (case-insensitive) must be blocked with `403`/redirect across middleware, Server Actions, and `/api/admin/*`. (Pinned in Tasks 2 & 7)
3. **Malformed YAML frontmatter or duplicate slugs in bulk import:** Dropping `.md` files with broken frontmatter or colliding titles must fall back cleanly to filename/H1 title and auto-disambiguate slugs instead of aborting the batch. (Pinned in Task 3)
4. **Empty or unseeded database on first boot:** Visiting `/` or `/prompts` with zero rows in Supabase must render clean empty states rather than throwing runtime/division errors. (Pinned in Task 5)
5. **Non-image or oversized file uploaded as Design preview:** Uploading a `.exe`/`.svg` or >10 MB file must be rejected cleanly with an inline error before Canvas compression or Storage upload. (Pinned in Task 3)

---

## File Structure Overview

- `supabase/migrations/001_initial_schema.sql`, `supabase/seed.sql` — Postgres tables, RLS, RPC, Storage bucket, starter categories.
- `src/lib/types.ts`, `src/lib/constants.ts`, `src/lib/slug.ts`, `src/lib/motion.ts` — Shared domain types, tab metadata, slugifier, Apple spring presets.
- `src/lib/supabase/{client,server,middleware}.ts`, `src/lib/auth.ts`, `src/lib/queries.ts` — Supabase SSR helpers, owner guard, typed catalog queries.
- `src/lib/{placeholders,bulk-import,github-import,image-compress}.ts` — Pure testable engines for prompt highlights, bulk `.md`/JSON parsing, GitHub raw URL resolution, and WebP compression.
- `src/app/api/{health,search}/route.ts`, `src/app/api/items/[id]/copy/route.ts`, `src/app/api/admin/{github-fetch,export}/route.ts` — Minimal API endpoints.
- `src/components/{Navbar,ThemeProvider,CommandSearch,Footer}.tsx` — Global shell & `Ctrl+K` search.
- `src/components/landing/{HeroKinetic,PillarGrid,FeaturedStrip}.tsx`, `src/app/page.tsx` — Creative landing page.
- `src/components/catalog/{CatalogShell,CategorySidebar,ItemCard,CopyButton}.tsx`, `src/app/{prompts,skills,designs,ideas}/page.tsx`, `src/app/item/[slug]/page.tsx` — Categorized tabs & shareable item detail page.
- `src/app/admin/{page,actions}.ts`, `src/app/admin/login/page.tsx`, `src/app/auth/callback/route.ts`, `src/components/admin/{AdminDashboard,ItemFormModal,BulkImportModal,CategoryManager}.tsx` — Owner-only management console.

---

### Task 1: Project Scaffold, Design Tokens & Core Domain Types

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`
- Create: `src/lib/types.ts`, `src/lib/constants.ts`, `src/lib/slug.ts`, `src/lib/motion.ts`
- Create: `src/components/ThemeProvider.tsx`
- Test: `tests/lib/slug-and-types.test.ts`

**Interfaces:**
- Consumes: none
- Produces:
  - `TabKey = 'prompts' | 'skills' | 'designs' | 'ideas'`
  - `IdeaStatus = 'spark' | 'building' | 'shipped'`
  - `Category`, `LibraryItem`, `ItemInput`, `LibraryStats` in `src/lib/types.ts`
  - `TABS`, `DEFAULT_SEED_CATEGORIES`, `isTabKey(v: string): v is TabKey` in `src/lib/constants.ts`
  - `slugify(input: string): string`, `dedupeSlug(base: string, existing: Set<string>): string` in `src/lib/slug.ts`
  - `APPLE_SPRING`, `APPLE_SPRING_MOMENTUM`, `PRESS_SCALE` in `src/lib/motion.ts`

- [ ] **Step 1: Scaffold Next.js App Router project in `open-library/`**

Run inside `d:\Stuffs\Code Projects\PROJECTS\Software Engineer\open-library`:
`npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --yes`
Install runtime & test dependencies:
`npm install framer-motion lucide-react @supabase/supabase-js @supabase/ssr gray-matter react-markdown remark-gfm`
`npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom`
Configure `vitest.config.ts` with `jsdom` environment and `@/` path alias, and add `"test": "vitest run"` to `package.json`.

- [ ] **Step 2: Write the failing test in `tests/lib/slug-and-types.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { slugify, dedupeSlug } from '@/lib/slug';
import { isTabKey, TABS } from '@/lib/constants';
import { APPLE_SPRING } from '@/lib/motion';

describe('slug and domain constants', () => {
  it('slugifies titles with unicode and symbols cleanly', () => {
    expect(slugify('React 3D Hero — Glass & Spring!')).toBe('react-3d-hero-glass-spring');
    expect(slugify('   ')).toBe('untitled');
  });

  it('deduplicates colliding slugs sequentially', () => {
    const used = new Set(['my-skill', 'my-skill-2']);
    expect(dedupeSlug('my-skill', used)).toBe('my-skill-3');
  });

  it('exposes exactly the 4 pillar tabs and validates TabKey', () => {
    expect(TABS.map((t) => t.key)).toEqual(['prompts', 'skills', 'designs', 'ideas']);
    expect(isTabKey('skills')).toBe(true);
    expect(isTabKey('other')).toBe(false);
  });

  it('uses critically damped Apple spring defaults', () => {
    expect(APPLE_SPRING).toMatchObject({ type: 'spring', bounce: 0 });
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test -- tests/lib/slug-and-types.test.ts`
Expected: FAIL (missing modules `@/lib/slug`, `@/lib/constants`, `@/lib/motion`).

- [ ] **Step 4: Implement core types, constants, slugifier, motion presets, and root theme layout**

Implement `src/lib/types.ts`, `src/lib/constants.ts`, `src/lib/slug.ts`, `src/lib/motion.ts`, `src/components/ThemeProvider.tsx`, `src/app/globals.css` (dark `#09090b` default + light `#fafafa` CSS variables, `#10b981` emerald accent, focus ring tokens, reduced-motion media query), and `src/app/layout.tsx` loading `IBM_Plex_Sans` and `JetBrains_Mono` via `next/font/google`.

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- tests/lib/slug-and-types.test.ts`
Expected: PASS (4/4 tests).

- [ ] **Step 6: Commit**

```bash
git init && git add -A && git commit -m "feat: scaffold open-library with design tokens and domain types"
```

---

### Task 2: Supabase Schema, RLS Policies, Auth Guard & Typed Queries

**Files:**
- Create: `supabase/migrations/001_initial_schema.sql`, `supabase/seed.sql`
- Create: `src/lib/auth.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/middleware.ts`, `src/middleware.ts`
- Create: `src/lib/queries.ts`, `src/app/api/health/route.ts`
- Test: `tests/lib/auth-and-queries.test.ts`

**Interfaces:**
- Consumes: `TabKey`, `Category`, `LibraryItem`, `LibraryStats` from `src/lib/types.ts`
- Produces:
  - `isOwnerEmail(email: string | null | undefined, ownerEnv?: string): boolean` in `src/lib/auth.ts`
  - `createBrowserSupabase()`, `createServerSupabase()` in `src/lib/supabase/{client,server}.ts`
  - `getLibraryStats(): Promise<LibraryStats>`, `getCategoriesByTab(tab: TabKey): Promise<(Category & { item_count: number })[]>`, `getItemsByTab(params: ItemQueryParams): Promise<{ items: LibraryItem[]; total: number }>`, `getItemBySlug(slug: string): Promise<LibraryItem | null>`, `getFeaturedItems(limit?: number): Promise<LibraryItem[]>`, `searchItems(query: string, limit?: number): Promise<LibraryItem[]>` in `src/lib/queries.ts`

- [ ] **Step 1: Write the failing test in `tests/lib/auth-and-queries.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { isOwnerEmail } from '@/lib/auth';
import { normalizeItemQuery } from '@/lib/queries';

describe('owner authorization & query normalization', () => {
  it('matches owner email case-insensitively and rejects non-owners or blanks', () => {
    expect(isOwnerEmail('Owner@Example.com', 'owner@example.com')).toBe(true);
    expect(isOwnerEmail('hacker@example.com', 'owner@example.com')).toBe(false);
    expect(isOwnerEmail(null, 'owner@example.com')).toBe(false);
    expect(isOwnerEmail('owner@example.com', '')).toBe(false);
  });

  it('normalizes sort, page, and search filters safely', () => {
    expect(normalizeItemQuery({ tab: 'prompts', sort: 'invalid' as never, page: -2 })).toEqual({
      tab: 'prompts',
      categorySlug: undefined,
      tag: undefined,
      search: undefined,
      sort: 'newest',
      page: 1,
      pageSize: 24,
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/lib/auth-and-queries.test.ts`
Expected: FAIL (missing modules).

- [ ] **Step 3: Create SQL migration, seed file, Supabase SSR clients, middleware, auth guard, queries & health endpoint**

- `supabase/migrations/001_initial_schema.sql`: create `categories` and `items` tables matching Section 5.3 of the spec (no visibility column), `updated_at` trigger, indexes on `(tab, category_id, created_at desc)` and `gin(tags)`, RLS allowing public `SELECT` and owner-only writes via `auth.jwt() ->> 'email'`, `increment_copy_count(item_id uuid)` `SECURITY DEFINER` RPC granted to `anon` & `authenticated`, and `design-previews` Storage bucket policies.
- `supabase/seed.sql`: starter sub-categories for `prompts`, `skills`, `designs`, `ideas`.
- `src/lib/auth.ts`: `isOwnerEmail` + `requireOwnerSession()` helper for Server Actions & `/api/admin/*`.
- `src/middleware.ts`: refreshes Supabase session and redirects non-owner `/admin` requests (except `/admin/login`) to `/admin/login`.
- `src/lib/queries.ts`: all read queries gracefully returning empty arrays / zero stats when Supabase env vars are missing (supports local dev & CI builds without live credentials).
- `src/app/api/health/route.ts`: lightweight `GET` performing a `head: true` count ping on `categories` and returning `{ ok: true }`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/lib/auth-and-queries.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add supabase src/lib src/middleware.ts src/app/api/health tests/lib/auth-and-queries.test.ts
git commit -m "feat: add Supabase schema, RLS, owner auth guard, and typed queries"
```

---

### Task 3: Parsing & Utility Engines (Placeholders, Bulk `.md`/JSON Import, GitHub `SKILL.md` Fetcher, WebP Compression)

**Files:**
- Create: `src/lib/placeholders.ts`, `src/lib/bulk-import.ts`, `src/lib/github-import.ts`, `src/lib/image-compress.ts`
- Create: `src/app/api/admin/github-fetch/route.ts`
- Test: `tests/lib/engines.test.ts`

**Interfaces:**
- Consumes: `TabKey`, `ItemInput` from `src/lib/types.ts`; `slugify`, `dedupeSlug` from `src/lib/slug.ts`; `requireOwnerSession` from `src/lib/auth.ts`
- Produces:
  - `tokenizePromptPlaceholders(text: string): Array<{ text: string; isPlaceholder: boolean }>` in `src/lib/placeholders.ts`
  - `parseMarkdownFiles(files: Array<{ name: string; content: string }>, defaults: { tab: TabKey; category_id: string | null }, existingSlugs?: Set<string>): ItemInput[]` and `parseJsonBackup(raw: string): { items: ItemInput[]; errors: string[] }` in `src/lib/bulk-import.ts`
  - `resolveGitHubRawCandidates(inputUrl: string): { urls: string[]; repoUrl: string; author: string }` in `src/lib/github-import.ts`
  - `validateImageFile(file: { type: string; size: number }): { ok: true } | { ok: false; error: string }` and `compressImageToWebP(file: File, maxWidth?: number, quality?: number): Promise<Blob>` in `src/lib/image-compress.ts`

- [ ] **Step 1: Write the failing test in `tests/lib/engines.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { tokenizePromptPlaceholders } from '@/lib/placeholders';
import { parseMarkdownFiles, parseJsonBackup } from '@/lib/bulk-import';
import { resolveGitHubRawCandidates } from '@/lib/github-import';
import { validateImageFile } from '@/lib/image-compress';

describe('utility engines (incl. Review Focus pins)', () => {
  it('highlights [placeholder] tokens in prompts', () => {
    const tokens = tokenizePromptPlaceholders('Build a [framework] app for [topic].');
    expect(tokens.filter((t) => t.isPlaceholder).map((t) => t.text)).toEqual(['[framework]', '[topic]']);
  });

  it('parses bulk .md files with frontmatter, broken frontmatter, and colliding titles', () => {
    const parsed = parseMarkdownFiles(
      [
        { name: 'alpha.md', content: '---\ntitle: Alpha Skill\ndescription: Fast helper\ntags: [ai, dev]\n---\n# Body' },
        { name: 'broken.md', content: '---\ntitle: [unclosed\n---\n# Fallback Heading\nBody text' },
        { name: 'alpha-copy.md', content: '# Alpha Skill\nSecond copy' },
      ],
      { tab: 'skills', category_id: null },
      new Set(['alpha-skill'])
    );
    expect(parsed).toHaveLength(3);
    expect(parsed[0].slug).toBe('alpha-skill-2');
    expect(parsed[1].title).toBe('Fallback Heading');
    expect(parsed[2].slug).toBe('alpha-skill-3');
  });

  it('validates JSON backup arrays and reports malformed items', () => {
    const res = parseJsonBackup(JSON.stringify({ items: [{ title: 'Ok', tab: 'prompts', content: 'Hi', description: 'Desc' }, { title: '' }] }));
    expect(res.items).toHaveLength(1);
    expect(res.errors.length).toBeGreaterThan(0);
  });

  it('resolves valid GitHub URLs and rejects SSRF / non-GitHub hosts', () => {
    const ok = resolveGitHubRawCandidates('https://github.com/vercel/ai');
    expect(ok.author).toBe('vercel');
    expect(ok.urls[0]).toContain('https://raw.githubusercontent.com/vercel/ai/');
    expect(() => resolveGitHubRawCandidates('http://127.0.0.1:3000/SKILL.md')).toThrow();
    expect(() => resolveGitHubRawCandidates('https://evil.example.com/SKILL.md')).toThrow();
  });

  it('rejects non-image or oversized (>10MB) files before compression', () => {
    expect(validateImageFile({ type: 'image/png', size: 1024 })).toEqual({ ok: true });
    expect(validateImageFile({ type: 'image/svg+xml', size: 500 }).ok).toBe(false);
    expect(validateImageFile({ type: 'image/png', size: 12 * 1024 * 1024 }).ok).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/lib/engines.test.ts`
Expected: FAIL (missing modules).

- [ ] **Step 3: Implement all four engines + `/api/admin/github-fetch` route**

Implement `src/lib/placeholders.ts`, `src/lib/bulk-import.ts` (wrapping `gray-matter` in `try/catch` for broken frontmatter fallback), `src/lib/github-import.ts` (strict `https:` + exact `github.com` / `raw.githubusercontent.com` hostname allowlist), `src/lib/image-compress.ts` (rejecting non-raster/SVG/oversized uploads; Canvas resize max 1600px to `image/webp` at `0.82`), and `src/app/api/admin/github-fetch/route.ts` (enforcing `requireOwnerSession()`).

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/lib/engines.test.ts`
Expected: PASS (5/5 tests).

- [ ] **Step 5: Commit**

```bash
git add src/lib/placeholders.ts src/lib/bulk-import.ts src/lib/github-import.ts src/lib/image-compress.ts src/app/api/admin/github-fetch tests/lib/engines.test.ts
git commit -m "feat: add prompt highlighter, bulk .md/JSON parser, GitHub fetcher, and WebP compressor"
```

---

### Task 4: Global Shell, Apple-Style Spring Navigation & `Ctrl+K` Command Search

**Files:**
- Create: `src/components/Navbar.tsx`, `src/components/CommandSearch.tsx`, `src/components/Footer.tsx`
- Create: `src/app/api/search/route.ts`, `src/app/api/items/[id]/copy/route.ts`
- Modify: `src/app/layout.tsx` (mount `Navbar`, `CommandSearch`, `Footer`)
- Test: `tests/components/command-search.test.tsx`

**Interfaces:**
- Consumes: `TABS`, `APPLE_SPRING`, `searchItems`
- Produces:
  - `<Navbar />`, `<CommandSearch />`, `<Footer />`
  - `GET /api/search?q=<string>` returning `{ items: LibraryItem[] }`
  - `POST /api/items/[id]/copy` calling `increment_copy_count` RPC

- [ ] **Step 1: Write the failing test in `tests/components/command-search.test.tsx`**

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CommandSearch } from '@/components/CommandSearch';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

describe('CommandSearch', () => {
  it('opens on Ctrl+K and closes on Escape', () => {
    render(<CommandSearch />);
    expect(screen.queryByPlaceholderText(/search prompts, skills/i)).toBeNull();
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.getByPlaceholderText(/search prompts, skills/i)).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByPlaceholderText(/search prompts, skills/i)).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/components/command-search.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `Navbar`, `CommandSearch`, `Footer`, and API routes**

- `Navbar`: sticky `backdrop-blur-xl` translucent header, `Open Library` wordmark, 4 pillar tab links with Framer Motion `layoutId="active-tab-pill"` using `APPLE_SPRING`, `Ctrl+K` trigger button (`min-h-[44px]`), theme toggle, and subtle `/admin` lock icon.
- `CommandSearch`: accessible dialog (`role="dialog"`, focus trap, `Ctrl+K`/`Cmd+K` shortcut, keyboard up/down/Enter navigation, debounced fetch to `/api/search`).
- `GET /api/search` & `POST /api/items/[id]/copy`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/components/command-search.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/Navbar.tsx src/components/CommandSearch.tsx src/components/Footer.tsx src/app/api/search src/app/api/items src/app/layout.tsx tests/components/command-search.test.tsx
git commit -m "feat: add translucent Apple-style navbar, Ctrl+K command search, and copy RPC route"
```

---

### Task 5: Creative Landing Page (`/`)

**Files:**
- Create: `src/components/landing/HeroKinetic.tsx`, `src/components/landing/PillarGrid.tsx`, `src/components/landing/FeaturedStrip.tsx`
- Modify: `src/app/page.tsx`
- Test: `tests/components/landing.test.tsx`

**Interfaces:**
- Consumes: `LibraryStats`, `LibraryItem`, `TABS`, `APPLE_SPRING`, `getLibraryStats`, `getFeaturedItems`
- Produces: Full `/` landing page with interactive spatial preview showcase, live stats, 4 pillar entry cards, and recently curated strip.

- [ ] **Step 1: Write the failing test in `tests/components/landing.test.tsx`**

```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HeroKinetic } from '@/components/landing/HeroKinetic';
import { PillarGrid } from '@/components/landing/PillarGrid';

describe('Landing page components (incl. empty-DB Review Focus pin)', () => {
  it('renders cleanly with zero stats on a fresh unseeded database', () => {
    const emptyStats = { totalItems: 0, totalCategories: 0, countsByTab: { prompts: 0, skills: 0, designs: 0, ideas: 0 } };
    render(
      <>
        <HeroKinetic stats={emptyStats} />
        <PillarGrid stats={emptyStats} />
      </>
    );
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
    expect(screen.getByText(/prompts/i)).toBeTruthy();
    expect(screen.getByText(/skills/i)).toBeTruthy();
    expect(screen.getByText(/design examples/i)).toBeTruthy();
    expect(screen.getByText(/ideas/i)).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/components/landing.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `HeroKinetic`, `PillarGrid`, `FeaturedStrip`, and `src/app/page.tsx`**

- `HeroKinetic`: Swiss-grid editorial hero with crisp tight-tracked headline, subtle ambient radial glow, interactive pointer-reactive stacked glass cards (one card per pillar that fans/shifts smoothly with critically-damped springs and respects `useReducedMotion()`), live library stats row, and primary "Explore Library" + `Ctrl+K` CTAs.
- `PillarGrid`: 4 asymmetrical Bento cards linking directly to `/prompts`, `/skills`, `/designs`, `/ideas` with live item counts and Lucide icons.
- `FeaturedStrip`: up to 6 featured/recent items (or a clean "Library is ready for its first curation" empty state when `items.length === 0`).

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/components/landing.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/landing src/app/page.tsx tests/components/landing.test.tsx
git commit -m "feat: build creative Apple-grade landing page with live stats and pillar bento"
```

---

### Task 6: Categorized Pillar Tabs (`/prompts`, `/skills`, `/designs`, `/ideas`) & Shareable Detail Page (`/item/[slug]`)

**Files:**
- Create: `src/components/catalog/CopyButton.tsx`, `src/components/catalog/CategorySidebar.tsx`, `src/components/catalog/ItemCard.tsx`, `src/components/catalog/CatalogShell.tsx`
- Create: `src/app/prompts/page.tsx`, `src/app/skills/page.tsx`, `src/app/designs/page.tsx`, `src/app/ideas/page.tsx`
- Create: `src/app/item/[slug]/page.tsx`
- Test: `tests/components/catalog.test.tsx`

**Interfaces:**
- Consumes: `TabKey`, `Category`, `LibraryItem`, `getCategoriesByTab`, `getItemsByTab`, `getItemBySlug`, `tokenizePromptPlaceholders`
- Produces: All 4 categorized directory routes and `/item/[slug]` with dynamic `generateMetadata`.

- [ ] **Step 1: Write the failing test in `tests/components/catalog.test.tsx`**

```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ItemCard } from '@/components/catalog/ItemCard';
import type { LibraryItem } from '@/lib/types';

const skillItem: LibraryItem = {
  id: '1',
  slug: 'apple-design-skill',
  tab: 'skills',
  category_id: 'c1',
  category_name: 'UI & Design',
  title: 'Apple Design Skill',
  description: 'Fluid motion guidelines.',
  content: '# Apple Design\nUse springs.',
  tags: ['motion', 'ui'],
  tools: ['Claude'],
  source_url: 'https://github.com/example/apple-design',
  source_author: 'example',
  preview_image_url: null,
  live_url: null,
  status: null,
  copy_count: 12,
  is_featured: false,
  created_at: '2026-12-03T00:00:00Z',
  updated_at: '2026-12-03T00:00:00Z',
};

describe('ItemCard', () => {
  it('renders source attribution, copy action, and .md download for skills', () => {
    render(<ItemCard item={skillItem} />);
    expect(screen.getByText('Apple Design Skill')).toBeTruthy();
    expect(screen.getByText('@example')).toBeTruthy();
    expect(screen.getByRole('button', { name: /copy/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /download/i })).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/components/catalog.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `CatalogShell`, `CategorySidebar`, `ItemCard`, `CopyButton`, the 4 tab pages, and `/item/[slug]`**

- `CatalogShell`: section banner with live counts, left collapsible sidebar on desktop listing the tab's sub-categories with item counts (`All` + each sub-category), horizontal scrollable quick-filter category pills, search input + tag chips + sort selector (`Newest`, `Most Copied`, `A–Z`), responsive 3-column grid, and clean pagination.
- `ItemCard`: tab-specific presentation (Prompts with monospace `[placeholder]` highlighting; Skills with `@source_author` + GitHub link + Copy + `.md` download; Design Examples with fixed `aspect-[16/10]` WebP image + Live Demo link; Ideas with status pill).
- `/item/[slug]/page.tsx`: full Markdown rendering (`react-markdown` + `remark-gfm`) with Raw toggle, Copy, Download `.md` (for skills), source credit, and dynamic Open Graph `generateMetadata`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/components/catalog.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/catalog src/app/prompts src/app/skills src/app/designs src/app/ideas src/app/item tests/components/catalog.test.tsx
git commit -m "feat: add categorized pillar tabs and shareable item detail pages"
```

---

### Task 7: Owner-Only Admin Panel (`/admin`) — Single CRUD, Bulk Import, Category Manager & JSON Export

**Files:**
- Create: `src/app/admin/login/page.tsx`, `src/app/auth/callback/route.ts`, `src/app/admin/actions.ts`, `src/app/admin/page.tsx`
- Create: `src/app/api/admin/export/route.ts`
- Create: `src/components/admin/AdminDashboard.tsx`, `src/components/admin/ItemFormModal.tsx`, `src/components/admin/BulkImportModal.tsx`, `src/components/admin/CategoryManager.tsx`
- Test: `tests/admin/admin-guards.test.ts`

**Interfaces:**
- Consumes: `requireOwnerSession`, `parseMarkdownFiles`, `parseJsonBackup`, `compressImageToWebP`, `validateImageFile`, `/api/admin/github-fetch`
- Produces: Complete owner-only management console at `/admin` and JSON backup endpoint at `GET /api/admin/export`.

- [ ] **Step 1: Write the failing test in `tests/admin/admin-guards.test.ts`**

```ts
import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/auth', () => ({
  requireOwnerSession: vi.fn().mockResolvedValue({ ok: false, status: 403, error: 'Forbidden' }),
}));

describe('admin API & action authorization (Review Focus pin)', () => {
  it('blocks non-owner requests to /api/admin/export with 403', async () => {
    const { GET } = await import('@/app/api/admin/export/route');
    const res = await GET();
    expect(res.status).toBe(403);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/admin/admin-guards.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement login, OAuth callback, Server Actions, export route, and Admin UI**

- `/admin/login`: clean GitHub OAuth sign-in screen (with clear message if signed in as a non-owner account).
- `src/app/admin/actions.ts`: `upsertItemAction`, `deleteItemAction`, `bulkUpsertItemsAction`, `upsertCategoryAction`, `deleteCategoryAction` — every action calls `requireOwnerSession()` first and calls `revalidatePath` on `/`, `/prompts`, `/skills`, `/designs`, `/ideas`, and `/admin`.
- `ItemFormModal`: single-item create/edit form across all 4 tabs, with **Paste GitHub URL → Auto-Fill `SKILL.md`** button and **WebP Screenshot Upload** (running `validateImageFile` + `compressImageToWebP` before uploading to `design-previews`).
- `BulkImportModal`: two modes — (1) drag-and-drop multiple `.md` files with target tab/category picker + preview table before submit, and (2) upload an exported Open Library `.json` backup with schema validation and safe upsert on `slug`.
- `CategoryManager`: create, rename, reorder, and delete sub-categories per tab.
- `GET /api/admin/export`: owner-protected full JSON download (`Content-Disposition: attachment; filename="open-library-backup-YYYY-MM-DD.json"`).

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/admin/admin-guards.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/admin src/app/auth src/app/api/admin/export src/components/admin tests/admin/admin-guards.test.ts
git commit -m "feat: add owner-only admin console with single CRUD, bulk import, and JSON backup"
```

---

### Task 8: Environment Setup Docs, Full Verification & Build Gate

**Files:**
- Create: `.env.example`, `README.md`

- [ ] **Step 1: Add `.env.example` and concise `README.md`**

Document exact required env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `OWNER_EMAIL`, `NEXT_PUBLIC_SITE_URL`), how to run `supabase/migrations/001_initial_schema.sql` + `supabase/seed.sql`, enabling GitHub OAuth in Supabase, and deploying to Vercel.

- [ ] **Step 2: Run full test suite, linter, and production build**

Run:
1. `npm test` — Expected: all test suites PASS.
2. `npm run lint` — Expected: 0 errors.
3. `npm run build` — Expected: clean Next.js production build with 0 TypeScript or route errors.

- [ ] **Step 3: Commit**

```bash
git add .env.example README.md
git commit -m "docs: add env template and deployment guide"
```
