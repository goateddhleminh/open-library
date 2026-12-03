export interface PromptToken {
  text: string;
  isPlaceholder: boolean;
}

const PLACEHOLDER_REGEX = /(\[[^\[\]\n]{1,64}\])/g;

export function tokenizePromptPlaceholders(text: string): PromptToken[] {
  if (!text) return [];
  const parts = text.split(PLACEHOLDER_REGEX);
  const tokens: PromptToken[] = [];
  for (const part of parts) {
    if (!part) continue;
    const isPlaceholder = part.startsWith('[') && part.endsWith(']') && part.length >= 3;
    tokens.push({ text: part, isPlaceholder });
  }
  return tokens;
}
