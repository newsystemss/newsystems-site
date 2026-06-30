export function fmtDate(d?: Date): string {
  if (!d) return '';
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function fmtYear(d?: Date): string {
  return d ? String(d.getUTCFullYear()) : '';
}
