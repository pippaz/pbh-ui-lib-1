import { Pipe, PipeTransform } from '@angular/core';
import { ValidationErrors } from '@angular/forms';
import { validationMessages } from '../utils/validation-error-handler';

@Pipe({ name: 'pbhErrorsDisplay', standalone: true })
export class ErrorsPipe implements PipeTransform {
  transform(errors: ValidationErrors | null | undefined): string { return validationMessages(errors).join(' '); }
}
