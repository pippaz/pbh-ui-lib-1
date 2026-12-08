import { Injectable, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormlyFieldConfig, FormlyFormBuilder } from '@ngx-formly/core';

@Injectable({ providedIn: 'root' })
export class FormlyFieldMapper {
  map(fields: FormlyFieldConfig[]): FormlyFieldConfig[] {
    if (!Array.isArray(fields)) throw new Error('Fields must be an array.');
    return fields.map(field => {
      if (!field || typeof field !== 'object' || (!field.key && field.key !== 0 && !field.fieldGroup && !field.template)) throw new Error('A field requires a key, fieldGroup or template.');
      if (field.fieldGroup && !Array.isArray(field.fieldGroup)) throw new Error('fieldGroup must be an array.');
      return { ...field, props: field.props ? { ...field.props } : undefined, fieldGroup: field.fieldGroup ? this.map(field.fieldGroup) : undefined };
    });
  }
}

@Injectable({ providedIn: 'root' })
export class FormlyService {
  private readonly mapper = inject(FormlyFieldMapper);
  private readonly builder = inject(FormlyFormBuilder);
  generateForm(fields: FormlyFieldConfig[], model: Record<string, unknown> = {}): { form: FormGroup; fields: FormlyFieldConfig[]; model: Record<string, unknown> } {
    const mapped = this.mapper.map(fields);
    const form = new FormGroup({});
    this.builder.buildForm(form, mapped, model, {});
    return { form, fields: mapped, model };
  }
}
