// Colour palette for persons. Keys are stored in the API; values are used by charts and tables.
export const PALETTE = [
  { key: 'violet', hex: '#7c3aed' },
  { key: 'pink', hex: '#db2777' },
  { key: 'teal', hex: '#0d9488' },
  { key: 'orange', hex: '#ea580c' },
  { key: 'green', hex: '#16a34a' },
  { key: 'blue', hex: '#2563eb' },
] as const;

const FALLBACK = '#64748b';

export function personColor(key: string | undefined): string {
  return PALETTE.find((c) => c.key === key)?.hex ?? FALLBACK;
}
