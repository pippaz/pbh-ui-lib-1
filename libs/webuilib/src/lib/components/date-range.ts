import { Component, forwardRef } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';
import { PbhControl } from './control-base';

export interface PbhDateRangeValue { start: Date | null; end: Date | null; }
@Component({
  selector: 'pbh-date-range', standalone: true,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PbhDateRange), multi: true }, { provide: NG_VALIDATORS, useExisting: forwardRef(() => PbhDateRange), multi: true }],
  template: `<fieldset [disabled]="disabled" [attr.aria-describedby]="id + '-help'"><legend>{{ label }}</legend><label [for]="id + '-start'">Start</label><input type="date" [id]="id + '-start'" [value]="dateString(value.start)" (input)="change('start', $any($event.target).value)" (blur)="onTouched()"><label [for]="id + '-end'">End</label><input type="date" [id]="id + '-end'" [value]="dateString(value.end)" (input)="change('end', $any($event.target).value)" (blur)="onTouched()"></fieldset><div [id]="id + '-help'">{{ hint }} @for (error of errors; track $index) { <span role="alert">{{ error }}</span> }</div>`
})
export class PbhDateRange extends PbhControl<PbhDateRangeValue> implements Validator {
  value: PbhDateRangeValue = { start: null, end: null };
  override writeValue(value: PbhDateRangeValue | null): void { this.value = value ?? { start: null, end: null }; }
  dateString(value: Date | null): string { if (!(value instanceof Date) || isNaN(value.getTime())) return ''; const y = value.getFullYear(); const m = String(value.getMonth() + 1).padStart(2, '0'); const d = String(value.getDate()).padStart(2, '0'); return `${y}-${m}-${d}`; }
  change(part: 'start' | 'end', text: string): void { this.update({ ...this.value, [part]: text ? new Date(`${text}T00:00:00`) : null }); }
  validate(control: AbstractControl): ValidationErrors | null { const value = control.value as PbhDateRangeValue | null; if (!value) return null; if ([value.start, value.end].some(d => d !== null && (!(d instanceof Date) || isNaN(d.getTime())))) return { dateRange: true }; return value.start && value.end && value.start > value.end ? { dateRange: true } : null; }
}
