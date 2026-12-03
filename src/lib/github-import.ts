const ALLOWED_GITHUB_HOSTS = new Set(['github.com', 'www.github.com', 'raw.githubusercontent.com']);

export interface ResolvedGitHubTarget {
  urls: string[];
  repoUrl: string;
  author: string;
  suggestedTitle: string;
}

export function resolveGitHubRawCandidates(inputUrl: string): ResolvedGitHubTarget {
  let parsed: URL;
  try {
    parsed = new URL(inputUrl.trim());
  } catch {
    throw new Error('Please enter a valid GitHub HTTPS URL.');
  }

  if (parsed.protocol !== 'https:' || !ALLOWED_GITHUB_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error('Only HTTPS URLs from github.com or raw.githubusercontent.com are allowed.');
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length < 2) {
    throw new Error('GitHub URL must include at least owner and repository name.');
  }

  const [owner, repo, ...rest] = segments;
  const cleanRepo = repo.replace(/\.git$/i, '');
  const repoUrl = `https://github.com/${owner}/${cleanRepo}`;

  if (parsed.hostname.toLowerCase() === 'raw.githubusercontent.com') {
    const fileName = segments[segments.length - 1] ?? cleanRepo;
    return {
      urls: [parsed.toString()],
      repoUrl,
      author: owner,
      suggestedTitle: fileName.replace(/\.md$/i, '') === 'SKILL' ? cleanRepo : fileName.replace(/\.md$/i, ''),
    };
  }

  // Direct file URL: github.com/owner/repo/blob/<branch>/path/to/file.md
  if (rest[0] === 'blob' && rest.length >= 3) {
    const branchAndPath = rest.slice(1).join('/');
    const fileName = rest[rest.length - 1] ?? cleanRepo;
    return {
      urls: [`https://raw.githubusercontent.com/${owner}/${cleanRepo}/${branchAndPath}`],
      repoUrl: parsed.toString(),
      author: owner,
      suggestedTitle: fileName.replace(/\.md$/i, '') === 'SKILL' ? cleanRepo : fileName.replace(/\.md$/i, ''),
    };
  }

  // Folder URL: github.com/owner/repo/tree/<branch>/path/to/skill
  if (rest[0] === 'tree' && rest.length >= 2) {
    const branchAndPath = rest.slice(1).join('/');
    const folderName = rest[rest.length - 1] ?? cleanRepo;
    return {
      urls: [
        `https://raw.githubusercontent.com/${owner}/${cleanRepo}/${branchAndPath}/SKILL.md`,
        `https://raw.githubusercontent.com/${owner}/${cleanRepo}/${branchAndPath}/README.md`,
      ],
      repoUrl: parsed.toString(),
      author: owner,
      suggestedTitle: folderName,
    };
  }

  // Repository root: github.com/owner/repo
  return {
    urls: [
      `https://raw.githubusercontent.com/${owner}/${cleanRepo}/main/SKILL.md`,
      `https://raw.githubusercontent.com/${owner}/${cleanRepo}/master/SKILL.md`,
      `https://raw.githubusercontent.com/${owner}/${cleanRepo}/main/README.md`,
      `https://raw.githubusercontent.com/${owner}/${cleanRepo}/master/README.md`,
    ],
    repoUrl,
    author: owner,
    suggestedTitle: cleanRepo,
  };
}
