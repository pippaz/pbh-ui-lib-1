import { Injectable, signal } from '@angular/core';
import { FilterService } from './filter.service';

@Injectable({ providedIn: 'root' })
export class FilterBarService extends FilterService {
  readonly visible = signal(true);
  readonly searchText = signal('');
  toggle(): void { this.visible.update(value => !value); }
  override clear(): void { super.clear(); this.searchText.set(''); }
}
export { FilterBarService as PbhFilterBarService };
