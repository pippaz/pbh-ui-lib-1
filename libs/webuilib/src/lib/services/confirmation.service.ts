import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, ReplaySubject } from 'rxjs';
import { ConfirmationRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class ConfirmationService implements OnDestroy {
  private readonly queue: { request: ConfirmationRequest; result: ReplaySubject<boolean> }[] = [];
  private readonly subject = new BehaviorSubject<ConfirmationRequest | null>(null);
  private destroyed = false;
  readonly confirmation$ = this.subject.asObservable();
  confirm(request: ConfirmationRequest | string): Observable<boolean> {
    const result = new ReplaySubject<boolean>(1);
    if (this.destroyed) { result.next(false); result.complete(); return result.asObservable(); }
    this.queue.push({ request: typeof request === 'string' ? { message: request } : { ...request }, result });
    if (this.queue.length === 1) this.subject.next(this.queue[0].request);
    return result.asObservable();
  }
  resolve(accepted: boolean): void {
    const current = this.queue.shift();
    if (!current) return;
    this.subject.next(this.queue[0]?.request ?? null);
    current.result.next(accepted);
    current.result.complete();
  }
  ngOnDestroy(): void {
    this.destroyed = true;
    while (this.queue.length) this.resolve(false);
    this.subject.complete();
  }
}
export { ConfirmationService as PbhConfirmationService };
