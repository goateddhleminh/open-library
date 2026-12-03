export function slugify(input: string): string {
  const cleaned = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);

  return cleaned || 'untitled';
}

export function dedupeSlug(base: string, existing: Set<string>): string {
  const cleanBase = slugify(base);
  if (!existing.has(cleanBase)) {
    return cleanBase;
  }
  let counter = 2;
  while (existing.has(`${cleanBase}-${counter}`)) {
    counter += 1;
  }
  return `${cleanBase}-${counter}`;
}
