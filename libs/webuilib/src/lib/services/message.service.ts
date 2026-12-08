import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { LibraryMessage } from '../models';

@Injectable({ providedIn: 'root' })
export class MessageService implements OnDestroy {
  private readonly subject = new Subject<LibraryMessage>();
  readonly messages$ = this.subject.asObservable();
  success(summary: string, detail?: string): void { this.subject.next({ severity: 'success', summary, detail }); }
  error(summary: string, detail?: string): void { this.subject.next({ severity: 'error', summary, detail }); }
  info(summary: string, detail?: string): void { this.subject.next({ severity: 'info', summary, detail }); }
  warn(summary: string, detail?: string): void { this.subject.next({ severity: 'warn', summary, detail }); }
  ngOnDestroy(): void { this.subject.complete(); }
}
export { MessageService as PbhMessageService };
