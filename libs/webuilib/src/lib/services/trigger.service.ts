import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable()
export class TriggerService<T = void> implements OnDestroy {
  private readonly subject = new Subject<T>();
  readonly triggered$ = this.subject.asObservable();
  trigger(...args: T extends void ? [value?: T] : [value: T]): void { this.subject.next(args[0] as T); }
  ngOnDestroy(): void { this.subject.complete(); }
}
export { TriggerService as PbhTriggerService };
