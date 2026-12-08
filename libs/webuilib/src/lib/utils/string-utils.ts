export function normalizeText(value: unknown): string { return String(value ?? '').trim().toLocaleLowerCase(); }
export function capitalize(value: string): string { return value ? value[0].toUpperCase() + value.slice(1) : ''; }
export function truncate(value: string, length: number, suffix = '…'): string {
  const limit = Number.isFinite(length) ? Math.max(0, Math.floor(length)) : 0;
  return value.length <= limit ? value : value.slice(0, Math.max(0, limit - suffix.length)) + suffix.slice(0, limit);
}
function trimFilenameEdges(value: string): string {
  let start = 0;
  let end = value.length;
  const removable = (character: string) => character === '.' || character.trim() === '';
  while (start < end && removable(value[start])) start++;
  while (end > start && removable(value[end - 1])) end--;
  return value.slice(start, end);
}
export function sanitizeFilename(filename: string): string {
  const cleaned = Array.from(filename).filter(character => {
    const code = character.codePointAt(0) as number;
    return code > 31 && !(code >= 127 && code <= 159) &&
      !(code >= 0x202a && code <= 0x202e) && !(code >= 0x2066 && code <= 0x2069);
  }).join('')
    .replace(/[<>:"/\\|?*]/g, '_');
  const name = trimFilenameEdges(trimFilenameEdges(cleaned).slice(0, 180));
  if (!name) return 'download';
  return /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name) ? `_${name}` : name;
}
