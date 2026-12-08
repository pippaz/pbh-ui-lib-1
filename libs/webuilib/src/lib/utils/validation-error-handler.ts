import { ValidationErrors } from '@angular/forms';
import { getErrorMessage } from './http-utils';

const VALIDATION_MESSAGES: Readonly<Record<string, string>> = Object.freeze({
  required: 'This field is required.', email: 'Enter a valid email address.',
  minlength: 'The value is too short.', maxlength: 'The value is too long.',
  min: 'The value is too small.', max: 'The value is too large.',
  pattern: 'The value has an invalid format.', password: 'The password does not meet the requirements.',
  phone: 'Enter a valid phone number.', url: 'Enter a valid HTTP or HTTPS URL.',
});
export function validationMessages(errors: ValidationErrors | null | undefined): string[] {
  return errors ? Object.keys(errors).map(key => VALIDATION_MESSAGES[key] ?? 'The value is invalid.') : [];
}
export function validationErrorHandler(error: unknown): string { return getErrorMessage(error); }
