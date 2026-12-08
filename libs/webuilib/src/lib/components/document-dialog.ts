import { Component, Input, ViewChild } from '@angular/core';
import { PbhDialog } from './layout';

@Component({ selector: 'pbh-document-dialog', standalone: true, imports: [PbhDialog], template: `<pbh-dialog #dialog [label]="title"><h2>{{ title }}</h2><p>{{ filename }}</p><button type="button" [disabled]="!document" (click)="download()">Download</button><ng-content></ng-content></pbh-dialog>` })
export class PbhDocumentDialog {
  @Input() title = 'Document';
  @Input() filename = 'document';
  @Input() document: Blob | null = null;
  @ViewChild('dialog') dialog?: PbhDialog;
  open(): void { this.dialog?.open(); }
  close(): void { this.dialog?.close(); }
  download(): void { if (!this.document) return; const url = URL.createObjectURL(this.document); const anchor = window.document.createElement('a'); anchor.href = url; anchor.download = this.filename; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 0); }
}
