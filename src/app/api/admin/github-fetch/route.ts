import { NextResponse } from 'next/server';
import { requireOwnerSession } from '@/lib/auth';
import { resolveGitHubRawCandidates } from '@/lib/github-import';
import { parseMarkdownFiles } from '@/lib/bulk-import';

export async function POST(request: Request) {
  const auth = await requireOwnerSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { url?: string };
  try {
    body = (await request.json()) as { url?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (!body.url || typeof body.url !== 'string') {
    return NextResponse.json({ error: 'GitHub URL is required.' }, { status: 400 });
  }

  let resolved;
  try {
    resolved = resolveGitHubRawCandidates(body.url);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid GitHub URL.' },
      { status: 400 }
    );
  }

  for (const candidate of resolved.urls) {
    try {
      const res = await fetch(candidate, {
        headers: { 'User-Agent': 'Open-Library-Importer/1.0' },
        cache: 'no-store',
      });
      if (!res.ok) continue;

      const content = await res.text();
      if (!content.trim()) continue;

      const [parsed] = parseMarkdownFiles(
        [{ name: `${resolved.suggestedTitle}.md`, content }],
        { tab: 'skills', category_id: null }
      );

      let repoLicense: string | null = parsed?.license ?? null;
      if (!repoLicense) {
        try {
          const repoPath = new URL(resolved.repoUrl).pathname.split('/').filter(Boolean);
          if (repoPath.length >= 2) {
            const metaRes = await fetch(
              `https://api.github.com/repos/${repoPath[0]}/${repoPath[1]}`,
              {
                headers: { 'User-Agent': 'Open-Library-Importer/1.0' },
                cache: 'no-store',
              }
            );
            if (metaRes.ok) {
              const meta = (await metaRes.json()) as {
                license?: { spdx_id?: string; name?: string } | null;
              };
              const spdx = meta.license?.spdx_id;
              if (spdx && spdx !== 'NOASSERTION') {
                repoLicense = spdx;
              } else if (meta.license?.name) {
                repoLicense = meta.license.name;
              }
            }
          }
        } catch {
          // Non-fatal if GitHub metadata lookup fails
        }
      }

      return NextResponse.json({
        title: parsed?.title || resolved.suggestedTitle,
        description: parsed?.description || '',
        content: content.trim(),
        tags: parsed?.tags ?? [],
        source_url: resolved.repoUrl,
        source_author: parsed?.source_author || resolved.author,
        license: repoLicense,
        fetched_from: candidate,
      });
    } catch {
      // Try next candidate URL
    }
  }

  return NextResponse.json(
    { error: 'Could not find a readable SKILL.md or README.md at that GitHub URL.' },
    { status: 404 }
  );
}
