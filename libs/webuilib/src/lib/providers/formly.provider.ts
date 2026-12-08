import { Provider } from '@angular/core';
import { provideFormlyCore } from '@ngx-formly/core';
import { PbhFormlyField } from '../formly/formly-field';

export const PBH_FORMLY_TYPES = ['text', 'input', 'textarea', 'email', 'number', 'date', 'tel', 'url', 'select', 'multiselect', 'multi-select', 'user-list', 'org-input', 'org-code', 'lookup', 'directorate-list', 'ward-select', 'finyear', 'date-range', 'email-list', 'chips', 'chips-input', 'toggle', 'input-toggle', 'checkbox', 'tristate-checkbox', 'filter', 'filter-control', 'password', 'security-password', 'signature', 'signature-pad'] as const;
export function providePbhFormly(): Provider {
  const names = PBH_FORMLY_TYPES.flatMap(name => [name, `pbh-${name}`, `formly-${name}`]);
  return provideFormlyCore({
    types: names.map(name => ({ name, component: PbhFormlyField, ...(['multiselect', 'multi-select', 'user-list', 'directorate-list'].includes(name.replace(/^(pbh-|formly-)/, '')) ? { defaultOptions: { props: { multiple: true } } } : {}) })),
    validationMessages: [{ name: 'required', message: 'This field is required.' }, { name: 'email', message: 'Enter a valid email address.' }, { name: 'emailList', message: 'Enter valid email addresses.' }, { name: 'dateRange', message: 'Enter a valid date range.' }]
  });
}
