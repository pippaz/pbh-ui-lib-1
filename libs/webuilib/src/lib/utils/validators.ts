import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { EMAIL_REGEX, PHONE_REGEX } from './regex-utils';

const empty = (value: unknown) => value === null || value === undefined || value === '';
function validator(key: string, valid: (value: string) => boolean): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    empty(control.value) || (typeof control.value === 'string' && valid(control.value)) ? null : { [key]: true };
}
export const emailValidator: ValidatorFn = validator('email', value => value.length <= 254 && EMAIL_REGEX.test(value));
export const phoneValidator: ValidatorFn = validator('phone', value => PHONE_REGEX.test(value) && value.replace(/\D/g, '').length >= 7);
export const urlValidator: ValidatorFn = validator('url', value => {
  try { const url = new URL(value); return /^https?:$/.test(url.protocol) && !!url.hostname && !url.username && !url.password; }
  catch { return false; }
});
export interface PasswordPolicy { minLength?: number; requireUppercase?: boolean; requireLowercase?: boolean; requireNumber?: boolean; requireSpecial?: boolean }
export function passwordValidator(policy: PasswordPolicy = {}): ValidatorFn {
  const minLength = Number.isFinite(policy.minLength) ? Math.max(1, Math.floor(policy.minLength as number)) : 8;
  return validator('password', value =>
    value.length >= minLength &&
    (policy.requireUppercase === false || /[A-Z]/.test(value)) &&
    (policy.requireLowercase === false || /[a-z]/.test(value)) &&
    (policy.requireNumber === false || /\d/.test(value)) &&
    (policy.requireSpecial === false || /[^A-Za-z0-9\s]/.test(value)),
  );
}
export const Validators = { email: emailValidator, phone: phoneValidator, url: urlValidator, password: passwordValidator };
