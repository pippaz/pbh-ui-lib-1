import { Pipe, PipeTransform } from '@angular/core';
import { FilterCriterion } from '../models';
import { filterSearch, matchesCriteria } from '../utils/filter-utils';

@Pipe({ name: 'pbhFilterSearch', standalone: true })
export class FilterSearchPipe implements PipeTransform {
  transform<T>(items: readonly T[] | null | undefined, search = '', fields?: readonly string[]): T[] {
    return filterSearch(items ?? [], search, fields);
  }
}
@Pipe({ name: 'pbhTableFilter', standalone: true })
export class TableFilterPipe implements PipeTransform {
  transform<T>(items: readonly T[] | null | undefined, criteria: readonly FilterCriterion[] = []): T[] {
    return (items ?? []).filter(item => matchesCriteria(item, criteria));
  }
}
