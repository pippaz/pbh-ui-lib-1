import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FieldType, FieldTypeConfig, FormlyAttributes, FormlyValidationMessage } from '@ngx-formly/core';
import { PbhChipsInput, PbhDateRange, PbhEmailList, PbhFilterControl, PbhInputToggle, PbhSecurityPassword, PbhSelect, PbhSignaturePad, PbhTristateCheckbox } from '../components';

@Component({
  selector: 'pbh-formly-field', standalone: true,
  imports: [ReactiveFormsModule, FormlyAttributes, FormlyValidationMessage, PbhSelect, PbhDateRange, PbhChipsInput, PbhEmailList, PbhFilterControl, PbhInputToggle, PbhSecurityPassword, PbhSignaturePad, PbhTristateCheckbox],
  template: `
    @switch (kind) {
      @case ('select') { <pbh-select [formControl]="formControl" [id]="id" [label]="props.label || ''" [hint]="props.description || ''" [options]="props['options'] || []" [multiple]="!!props['multiple']" [filterable]="!!props['filterable']"></pbh-select> }
      @case ('date-range') { <pbh-date-range [formControl]="formControl" [id]="id" [label]="props.label || ''" [hint]="props.description || ''"></pbh-date-range> }
      @case ('email-list') { <pbh-email-list [formControl]="formControl" [id]="id" [label]="props.label || ''" [hint]="props.description || ''"></pbh-email-list> }
      @case ('chips') { <pbh-chips-input [formControl]="formControl" [id]="id" [label]="props.label || ''" [hint]="props.description || ''"></pbh-chips-input> }
      @case ('toggle') { <pbh-input-toggle [formControl]="formControl" [id]="id" [label]="props.label || ''" [hint]="props.description || ''"></pbh-input-toggle> }
      @case ('tristate-checkbox') { <pbh-tristate-checkbox [formControl]="formControl" [id]="id" [label]="props.label || ''" [hint]="props.description || ''"></pbh-tristate-checkbox> }
      @case ('filter') { <pbh-filter-control [formControl]="formControl" [id]="id" [label]="props.label || ''" [hint]="props.description || ''"></pbh-filter-control> }
      @case ('password') { <pbh-security-password [formControl]="formControl" [id]="id" [label]="props.label || ''" [hint]="props.description || ''"></pbh-security-password> }
      @case ('signature') { <pbh-signature-pad [formControl]="formControl" [id]="id" [label]="props.label || ''" [hint]="props.description || ''"></pbh-signature-pad> }
      @case ('textarea') { <label [for]="id">{{ props.label }}</label><textarea [id]="id" [formControl]="formControl" [formlyAttributes]="field"></textarea><small>{{ props.description }}</small> }
      @default { <label [for]="id">{{ props.label }}</label><input [id]="id" [type]="inputType" [formControl]="formControl" [formlyAttributes]="field"><small>{{ props.description }}</small> }
    }
    @if (showError) { <div role="alert"><formly-validation-message [field]="field"></formly-validation-message></div> }
  `
})
export class PbhFormlyField extends FieldType<FieldTypeConfig> {
  get kind(): string {
    const type = String(this.field.type ?? '').toLowerCase().replace(/^(pbh-|formly-)/, '');
    if (['select', 'user-list', 'org-input', 'org-code', 'multiselect', 'multi-select', 'lookup', 'directorate-list', 'ward-select', 'finyear'].includes(type)) return 'select';
    if (['chips', 'chips-input'].includes(type)) return 'chips';
    if (['toggle', 'input-toggle', 'checkbox'].includes(type)) return 'toggle';
    if (['filter', 'filter-control'].includes(type)) return 'filter';
    if (['password', 'security-password'].includes(type)) return 'password';
    if (['signature', 'signature-pad'].includes(type)) return 'signature';
    return type;
  }
  get inputType(): string { const type = String(this.field.type).replace(/^(pbh-|formly-)/, ''); return ['email', 'number', 'date', 'tel', 'url'].includes(type) ? type : 'text'; }
}
