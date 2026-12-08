import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { sanitizeFilename } from '../utils/string-utils';

@Injectable({ providedIn: 'root' })
export class FileDownloadService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  download(blob: Blob, filename = 'download'): boolean {
    const urlApi = this.document.defaultView?.URL;
    if (!isPlatformBrowser(this.platformId) || !urlApi?.createObjectURL || !urlApi.revokeObjectURL || !this.document.body) return false;
    const anchor = this.document.createElement('a');
    const url = urlApi.createObjectURL(blob);
    try {
      anchor.href = url;
      anchor.download = sanitizeFilename(filename);
      anchor.rel = 'noopener';
      anchor.style.display = 'none';
      this.document.body.appendChild(anchor);
      anchor.click();
      return true;
    } finally {
      anchor.remove();
      setTimeout(() => urlApi.revokeObjectURL(url), 0);
    }
  }
}
export { FileDownloadService as PbhFileDownloadService };
