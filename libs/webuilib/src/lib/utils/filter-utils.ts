import { FilterCriterion } from '../models';
import { normalizeText } from './string-utils';

export function fieldValue(item: unknown, field: string): unknown {
  return field.split('.').reduce<unknown>((value, key) =>
    value !== null && typeof value === 'object' && Object.prototype.hasOwnProperty.call(value, key)
      ? (value as Record<string, unknown>)[key] : undefined, item);
}
export function matchesCriteria(item: unknown, criteria: readonly FilterCriterion[]): boolean {
  return criteria.every(criterion => {
    if (criterion.value === null || criterion.value === undefined || criterion.value === '') return true;
    const value = fieldValue(item, criterion.field);
    switch (criterion.operator) {
      case 'contains': return normalizeText(value).includes(normalizeText(criterion.value));
      case 'in': return Array.isArray(criterion.value) && criterion.value.includes(value);
      default: return value === criterion.value;
    }
  });
}
export function filterSearch<T>(items: readonly T[], search: string, fields?: readonly string[]): T[] {
  const term = normalizeText(search);
  if (!term) return [...items];
  return items.filter(item => {
    const values = fields?.length ? fields.map(field => fieldValue(item, field))
      : item !== null && typeof item === 'object' ? Object.values(item) : [item];
    return values.some(value => (typeof value === 'string' || typeof value === 'number') && normalizeText(value).includes(term));
  });
}
