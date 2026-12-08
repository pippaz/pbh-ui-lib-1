import { Pipe, PipeTransform, inject } from '@angular/core';
import { MessageSeverity } from '../models';
import { UserService } from '../services/user.service';
import { toWords } from '../utils/to-words';

@Pipe({ name: 'pbhSeverity', standalone: true })
export class SeverityPipe implements PipeTransform {
  transform(value: string | null | undefined): MessageSeverity {
    switch (value?.toLowerCase()) {
      case 'success': return 'success';
      case 'error': case 'danger': return 'error';
      case 'warn': case 'warning': return 'warn';
      default: return 'info';
    }
  }
}
@Pipe({ name: 'pbhFileIcon', standalone: true })
export class FileIconDisplayPipe implements PipeTransform {
  transform(filename: string | null | undefined): string {
    const extension = filename?.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf': return 'pi pi-file-pdf';
      case 'doc': case 'docx': return 'pi pi-file-word';
      case 'xls': case 'xlsx': case 'csv': return 'pi pi-file-excel';
      case 'png': case 'jpg': case 'jpeg': case 'gif': case 'svg': case 'webp': return 'pi pi-image';
      case 'zip': case 'gz': case '7z': return 'pi pi-folder';
      default: return 'pi pi-file';
    }
  }
}
@Pipe({ name: 'pbhUsernameSync', standalone: true, pure: false })
export class UsernameSyncPipe implements PipeTransform {
  private readonly users = inject(UserService, { optional: true });
  transform(id: string | null | undefined): string { return id ? this.users?.displayName(id) ?? id : ''; }
}
@Pipe({ name: 'pbhToWords', standalone: true })
export class ToWordsPipe implements PipeTransform {
  transform(value: number | null | undefined): string { return value === null || value === undefined ? '' : toWords(value); }
}
