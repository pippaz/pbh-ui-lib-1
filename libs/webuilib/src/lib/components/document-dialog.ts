import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, Output, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { FileDownloadService } from '../services/file-download.service';
import { PbhDialog } from './layout';

let nextFileInputId = 0;
@Component({
  selector: 'pbh-document-dialog', standalone: true, imports: [PbhDialog],
  template: `<pbh-dialog #dialog [label]="title"><h2>{{ title }}</h2><p>{{ filename }}</p>
    @if (previewUrl) { <img [src]="previewUrl" [alt]="'Preview of ' + filename"> }
    @if (previewText !== null) { <pre>{{ previewText }}</pre> }
    @if (document && !previewUrl && previewText === null) { <p>Preview unavailable. Download the document to view it.</p> }
    <button type="button" [disabled]="!document" (click)="download()">Download</button>
    <label [for]="fileInputId">Select a file</label><input [id]="fileInputId" type="file" [attr.accept]="accept || null" [disabled]="uploadDisabled" (change)="selectFile($event)">
    <ng-content></ng-content></pbh-dialog>`,
  styles: `img { max-width:100%; height:auto; } pre { white-space:pre-wrap; overflow-wrap:anywhere; }`
})
export class PbhDocumentDialog implements OnDestroy {
  private readonly dom = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly downloads = inject(FileDownloadService);
  private currentDocument: Blob | null = null;
  private version = 0;
  readonly fileInputId = `pbh-document-file-${++nextFileInputId}`;
  @Input() title = 'Document';
  @Input() filename = 'document';
  @Input() accept = '';
  @Input() uploadDisabled = false;
  @Output() readonly fileSelected = new EventEmitter<File>();
  @Input() set document(value: Blob | null) {
    this.currentDocument = value;
    this.updatePreview();
  }
  get document(): Blob | null { return this.currentDocument; }
  previewUrl: string | null = null;
  previewText: string | null = null;
  @ViewChild('dialog') dialog?: PbhDialog;
  open(): void { this.dialog?.open(); }
  close(): void { this.dialog?.close(); }
  download(): void { if (this.document) this.downloads.download(this.document, this.filename); }
  selectFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.item(0);
    if (!this.uploadDisabled && file) this.fileSelected.emit(file);
    input.value = '';
  }
  ngOnDestroy(): void { this.version++; this.clearPreview(); }
  private clearPreview(): void {
    if (this.previewUrl) this.dom.defaultView?.URL?.revokeObjectURL?.(this.previewUrl);
    this.previewUrl = null;
    this.previewText = null;
  }
  private updatePreview(): void {
    const version = ++this.version;
    this.clearPreview();
    const blob = this.currentDocument;
    if (!blob || !this.browser) return;
    const type = blob.type.split(';', 1)[0].trim().toLowerCase();
    if (['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(type)) {
      try { this.previewUrl = this.dom.defaultView?.URL?.createObjectURL?.(blob) ?? null; } catch { this.previewUrl = null; }
    } else if ((type === 'text/plain' || type === 'application/json') && typeof blob.text === 'function') {
      try { void blob.text().then(text => { if (version === this.version) this.previewText = text; }).catch(() => undefined); } catch { /* Leave download available when the browser cannot read the blob. */ }
    }
  }
}
