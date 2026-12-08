const SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function group(value: number): string {
  if (value < 20) return SMALL[value];
  if (value < 100) return TENS[Math.floor(value / 10)] + (value % 10 ? `-${SMALL[value % 10]}` : '');
  return `${SMALL[Math.floor(value / 100)]} hundred` + (value % 100 ? ` ${group(value % 100)}` : '');
}
/** Integers from -999,999,999,999 to 999,999,999,999; unsupported values return ''. */
export function toWords(value: number): string {
  if (!Number.isSafeInteger(value) || Math.abs(value) > 999999999999) return '';
  if (value === 0) return 'zero';
  let remaining = Math.abs(value);
  const parts: string[] = [];
  for (const [scale, label] of [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand'], [1, '']] as const) {
    const count = Math.floor(remaining / scale);
    if (count) { parts.push(`${group(count)}${label ? ` ${label}` : ''}`); remaining %= scale; }
  }
  return (value < 0 ? 'minus ' : '') + parts.join(' ');
}
