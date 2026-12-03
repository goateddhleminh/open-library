-- Starter sub-categories for Open Library (editable anytime in /admin)
insert into public.categories (tab, name, slug, icon, sort_order) values
  ('prompts', 'Web Design', 'web-design', 'Layout', 1),
  ('prompts', 'Animation & Motion', 'animation-motion', 'Wand2', 2),
  ('prompts', 'Vibe Coding', 'vibe-coding', 'Code2', 3),
  ('prompts', 'Writing & Docs', 'writing-docs', 'FileText', 4),
  ('prompts', 'Image Generation', 'image-generation', 'Image', 5),
  ('skills', 'AI Agent & MCP', 'ai-agent-mcp', 'Bot', 1),
  ('skills', 'UI & Design', 'ui-design', 'Palette', 2),
  ('skills', 'Coding Assistants', 'coding-assistants', 'Terminal', 3),
  ('skills', 'Workflows & Automation', 'workflows-automation', 'Workflow', 4),
  ('designs', 'Landing Pages', 'landing-pages', 'Globe', 1),
  ('designs', 'Dashboards', 'dashboards', 'LayoutDashboard', 2),
  ('designs', 'Micro-interactions', 'micro-interactions', 'MousePointerClick', 3),
  ('designs', 'Components', 'components', 'Blocks', 4),
  ('ideas', 'Web Apps', 'web-apps', 'AppWindow', 1),
  ('ideas', 'Dev Tools', 'dev-tools', 'Wrench', 2),
  ('ideas', 'AI Agents', 'ai-agents', 'Sparkles', 3),
  ('ideas', 'Experiments', 'experiments', 'FlaskConical', 4)
on conflict (tab, slug) do nothing;
