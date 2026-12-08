import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyConfig, FormlyFieldConfig, FormlyForm, FormlyFormBuilder } from '@ngx-formly/core';
import { PBH_FORMLY_TYPES, providePbhFormly } from '../providers/formly.provider';
import { FormlyFieldMapper, FormlyService } from './formly.service';

@Component({ standalone: true, imports: [ReactiveFormsModule, FormlyForm], template: `<form [formGroup]="form"><formly-form [form]="form" [fields]="fields" [model]="model"></formly-form></form>` })
class Host {
  form = new FormGroup({});
  model = {};
  fields: FormlyFieldConfig[] = [
    { key: 'choice', type: 'formly-select', props: { label: 'Choice', required: true, options: [{ label: 'One', value: 'one' }] } },
    { key: 'notes', type: 'formly-textarea', props: { label: 'Notes' } },
    { key: 'state', type: 'formly-tristate-checkbox', props: { label: 'State' } }
  ];
}

describe('PBH Formly', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [providePbhFormly()] }));
  it('registers every field and prefixed alias', () => {
    TestBed.inject(FormlyFormBuilder);
    const config = TestBed.inject(FormlyConfig);
    for (const name of PBH_FORMLY_TYPES) {
      expect(config.getType(name).component).toBeTruthy();
      expect(config.getType(`pbh-${name}`).component).toBeTruthy();
      expect(config.getType(`formly-${name}`).component).toBeTruthy();
    }
  });
  it('maps fields and creates validated form controls', () => {
    const result = TestBed.inject(FormlyService).generateForm([{ key: 'name', type: 'text', props: { required: true } }]);
    expect(result.form.get('name')).toBeTruthy();
    expect(result.form.valid).toBe(false);
    expect(() => TestBed.inject(FormlyFieldMapper).map([{}])).toThrow();
  });
  it('renders registered controls and connects them to the form', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    expect(select).toBeTruthy();
    select.value = '0';
    select.dispatchEvent(new Event('change'));
    expect(fixture.componentInstance.form.get('choice')?.value).toBe('one');
    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    textarea.value = 'hello';
    textarea.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.form.get('notes')?.value).toBe('hello');
    const state: HTMLSelectElement = fixture.nativeElement.querySelector('pbh-tristate-checkbox select');
    state.value = 'false';
    state.dispatchEvent(new Event('change'));
    expect(fixture.componentInstance.form.get('state')?.value).toBe(false);
    state.value = '';
    state.dispatchEvent(new Event('change'));
    expect(fixture.componentInstance.form.get('state')?.value).toBeNull();
  });
});
