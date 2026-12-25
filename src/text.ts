export type Stroke = 'key' | 'space' | 'return' | 'erase';

const WORD = /[\p{L}\p{N}\p{M}]+(?:(?:['’·-]|(?<=\p{N})[.,](?=\p{N}))[\p{L}\p{N}\p{M}]+)*/gu;

export function countWords(text: string): number {
  return text.match(WORD)?.length ?? 0;
}

/** Deduce qué se ha pulsado comparando el texto: los teclados de Android no dicen la tecla. */
export function classify(prev: string, next: string): Stroke | null {
  if (prev === next) return null;
  if (next.length < prev.length) return 'erase';
  let start = 0;
  while (start < prev.length && prev[start] === next[start]) start++;
  let end = 0;
  while (end < prev.length - start && prev[prev.length - 1 - end] === next[next.length - 1 - end]) end++;
  const inserted = next.slice(start, next.length - end);
  if (inserted.endsWith('\n')) return 'return';
  return inserted.endsWith(' ') ? 'space' : 'key';
}

/** Primera línea con contenido, sin las almohadillas de Markdown. */
export function titleOf(text: string): string {
  const line = text.match(/^.*\S.*$/m)?.[0] ?? '';
  const clean = line.replace(/^\s*#+\s+/, '').trim();
  return clean.length > 60 ? `${clean.slice(0, 59).trimEnd()}…` : clean;
}

export function fileName(text: string, ext: 'txt' | 'md'): string {
  const slug = titleOf(text)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return `${slug || 'carriluz'}.${ext}`;
}
