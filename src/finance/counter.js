// Interpolate the displayed quantity only when the units match.
// Dates, ranges, labels and other compound results must stay exact.
const quantity = /^([+-]?)([A-Z]{0,3}[$£€¥]?)(\d+(?:,\d{3})*)(\.\d+)?(\D.*)?$/;

export function counter(from, to) {
  const a = String(from).match(quantity);
  const b = String(to).match(quantity);
  if (!a || !b || a[2] !== b[2] || a[5] !== b[5]) return null;
  const suffix = b[5] || '';
  if (/^[:/–-]|\d/.test(suffix.replace(/m[²³]/g, 'm'))) return null;
  const number = parts => Number(parts[1] + parts[3].replaceAll(',', '') + (parts[4] || ''));
  const start = number(a), end = number(b);
  if (start === end || Math.max(Math.abs(start), Math.abs(end)) > Number.MAX_SAFE_INTEGER) return null;
  const places = (b[4]?.length || 1) - 1;
  const format = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: places, maximumFractionDigits: places,
    useGrouping: a[3].includes(',') || b[3].includes(',')
  });
  return t => {
    if (t <= 0) return String(from);
    if (t >= 1) return String(to);
    const current = start + (end - start) * (1 - (1 - t) ** 3);
    const sign = current < 0 ? '-' : b[1] === '+' ? '+' : '';
    return sign + b[2] + format.format(Math.abs(current)) + suffix;
  };
}
