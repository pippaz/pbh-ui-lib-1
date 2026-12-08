import { Injectable, signal } from '@angular/core';
import { FilterCriterion } from '../models';
import { matchesCriteria } from '../utils/filter-utils';

function copyValue(value: unknown): unknown {
  if (Array.isArray(value)) return Object.freeze(value.map(copyValue));
  if (value instanceof Date) return new Date(value.getTime());
  if (value && typeof value === 'object') {
    return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, item]) => [key, copyValue(item)])));
  }
  return value;
}
@Injectable({ providedIn: 'root' })
export class FilterService {
  private readonly state = signal<readonly FilterCriterion[]>([]);
  readonly filters = this.state.asReadonly();
  setFilters(filters: readonly FilterCriterion[]): void {
    this.state.set(Object.freeze(filters.map(filter => Object.freeze({ ...filter, value: copyValue(filter.value) }))));
  }
  setFilter(filter: FilterCriterion): void {
    this.setFilters([...this.filters().filter(item => item.field !== filter.field), filter]);
  }
  removeFilter(field: string): void { this.setFilters(this.filters().filter(item => item.field !== field)); }
  clear(): void { this.setFilters([]); }
  search<T>(items: readonly T[]): T[] { return items.filter(item => matchesCriteria(item, this.filters())); }
}
export { FilterService as PbhFilterService };
