const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function sanitizeHttpUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeRedirectPath(next: string | null | undefined, fallback = '/admin'): string {
  if (!next) return fallback;
  const trimmed = next.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  return trimmed;
}

export function filterValidCategoryId(
  categoryId: string | null | undefined,
  existingCategoryIds: Set<string>
): string | null {
  if (!categoryId || typeof categoryId !== 'string') return null;
  const trimmed = categoryId.trim();
  if (!UUID_REGEX.test(trimmed)) return null;
  return existingCategoryIds.has(trimmed) ? trimmed : null;
}
