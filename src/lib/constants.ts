import type { IdeaStatus, TabKey } from './types';

export interface TabMeta {
  key: TabKey;
  label: string;
  shortLabel: string;
  href: `/${TabKey}`;
  tagline: string;
  description: string;
  icon: 'Sparkles' | 'Cpu' | 'LayoutGrid' | 'Lightbulb';
}

export const TABS: readonly TabMeta[] = [
  {
    key: 'prompts',
    label: 'Prompts',
    shortLabel: 'Prompts',
    href: '/prompts',
    tagline: 'Reusable instruction templates',
    description: 'Battle-tested AI prompts with highlighted placeholders, ready to copy into any model.',
    icon: 'Sparkles',
  },
  {
    key: 'skills',
    label: 'Skills',
    shortLabel: 'Skills',
    href: '/skills',
    tagline: 'Backed-up agent SKILL.md library',
    description: 'Curated open-source agent skills from GitHub, preserved with full attribution and one-click .md export.',
    icon: 'Cpu',
  },
  {
    key: 'designs',
    label: 'Design Examples',
    shortLabel: 'Designs',
    href: '/designs',
    tagline: 'Visual references & style recipes',
    description: 'Interface references, layout patterns, and the exact prompts or CSS notes that recreate them.',
    icon: 'LayoutGrid',
  },
  {
    key: 'ideas',
    label: 'Ideas',
    shortLabel: 'Ideas',
    href: '/ideas',
    tagline: 'Project sparks & build notes',
    description: 'Open AI project concepts, architecture sketches, and experiments from spark to shipped.',
    icon: 'Lightbulb',
  },
] as const;

export const TAB_MAP: Record<TabKey, TabMeta> = Object.fromEntries(
  TABS.map((t) => [t.key, t])
) as Record<TabKey, TabMeta>;

export function isTabKey(value: string): value is TabKey {
  return value === 'prompts' || value === 'skills' || value === 'designs' || value === 'ideas';
}

export const IDEA_STATUS_LABELS: Record<IdeaStatus, string> = {
  spark: 'Spark',
  building: 'Building',
  shipped: 'Shipped',
};

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') ||
  'https://open-library-goateddhleminh.vercel.app';

export const SITE_NAME = 'Open Library';

export const SITE_DESCRIPTION =
  'Find ready-to-use AI prompts, agent skills, UI designs and project ideas for vibe coding, all in one place.';

export const GITHUB_REPO_URL = 'https://github.com/goateddhleminh/open-library';

export const SUBMIT_ISSUE_URL =
  'https://github.com/goateddhleminh/open-library/issues/new?template=submit-entry.yml';

export function getItemHref(tab: TabKey, slug: string): string {
  return `/${tab}/${slug}`;
}

export const COMMON_TOOLS = [
  'Claude',
  'Cursor',
  'ChatGPT',
  'Gemini',
  'Antigravity',
  'Copilot',
  'Windsurf',
  'v0',
  'Midjourney',
] as const;

export const DEFAULT_SEED_CATEGORIES: Record<TabKey, Array<{ name: string; slug: string; icon: string }>> = {
  prompts: [
    { name: 'Web Design', slug: 'web-design', icon: 'Layout' },
    { name: 'Animation & Motion', slug: 'animation-motion', icon: 'Wand2' },
    { name: 'Vibe Coding', slug: 'vibe-coding', icon: 'Code2' },
    { name: 'Writing & Docs', slug: 'writing-docs', icon: 'FileText' },
    { name: 'Image Generation', slug: 'image-generation', icon: 'Image' },
  ],
  skills: [
    { name: 'AI Agent & MCP', slug: 'ai-agent-mcp', icon: 'Bot' },
    { name: 'UI & Design', slug: 'ui-design', icon: 'Palette' },
    { name: 'Coding Assistants', slug: 'coding-assistants', icon: 'Terminal' },
    { name: 'Workflows & Automation', slug: 'workflows-automation', icon: 'Workflow' },
  ],
  designs: [
    { name: 'Landing Pages', slug: 'landing-pages', icon: 'Globe' },
    { name: 'Dashboards', slug: 'dashboards', icon: 'LayoutDashboard' },
    { name: 'Micro-interactions', slug: 'micro-interactions', icon: 'MousePointerClick' },
    { name: 'Components', slug: 'components', icon: 'Blocks' },
  ],
  ideas: [
    { name: 'Web Apps', slug: 'web-apps', icon: 'AppWindow' },
    { name: 'Dev Tools', slug: 'dev-tools', icon: 'Wrench' },
    { name: 'AI Agents', slug: 'ai-agents', icon: 'Sparkles' },
    { name: 'Experiments', slug: 'experiments', icon: 'FlaskConical' },
  ],
};
