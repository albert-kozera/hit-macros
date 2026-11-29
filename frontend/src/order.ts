import type { PersonDto } from './types';

/**
 * Orders persons for a table: the viewer's own person goes left or right,
 * depending on the account setting (OWN_LEFT / OWN_RIGHT).
 */
export function orderForViewer(
  persons: PersonDto[],
  ownPersonId: string,
  columnOrder: 'OWN_LEFT' | 'OWN_RIGHT',
): PersonDto[] {
  const own = persons.filter((p) => p.id === ownPersonId);
  const others = persons.filter((p) => p.id !== ownPersonId);
  return columnOrder === 'OWN_RIGHT' ? [...others, ...own] : [...own, ...others];
}
