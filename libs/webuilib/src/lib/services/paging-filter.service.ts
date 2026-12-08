import { Injectable, computed, linkedSignal, signal } from '@angular/core';
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '../constants';
import { FilterService } from './filter.service';

function integer(value: number, fallback: number, maximum = Number.MAX_SAFE_INTEGER): number {
  return Number.isFinite(value) ? Math.min(maximum, Math.max(1, Math.floor(value))) : fallback;
}
@Injectable({ providedIn: 'root' })
export class PagingFilterService extends FilterService {
  private readonly size = signal(DEFAULT_PAGE_SIZE);
  private readonly count = signal(0);
  private readonly requestedPage = linkedSignal(() => { this.filters(); this.size(); return 1; });
  readonly pageSize = this.size.asReadonly();
  readonly total = this.count.asReadonly();
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  readonly page = computed(() => Math.min(this.requestedPage(), this.pageCount()));
  readonly offset = computed(() => (this.page() - 1) * this.pageSize());
  readonly paging = computed(() => ({ page: this.page(), pageSize: this.pageSize(), total: this.total() }));
  setPage(page: number): void { this.requestedPage.set(integer(page, 1, this.pageCount())); }
  setPageSize(size: number): void { this.size.set(integer(size, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE)); }
  setTotal(total: number): void {
    this.count.set(Number.isFinite(total) ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(total))) : 0);
    this.requestedPage.set(this.page());
  }
}
export { PagingFilterService as PbhPagingFilterService };
