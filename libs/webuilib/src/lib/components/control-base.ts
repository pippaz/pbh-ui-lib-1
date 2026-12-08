import { Directive, Input } from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';

let nextId = 0;
export interface PbhOption<T = string> { label: string; value: T; children?: PbhOption<T>[]; }

@Directive()
export abstract class PbhControl<T> implements ControlValueAccessor {
  @Input() id = `pbh-control-${++nextId}`;
  @Input() label = '';
  @Input() hint = '';
  @Input() errors: string[] = [];
  disabled = false;
  abstract value: T;
  protected onChange: (value: T) => void = () => undefined;
  onTouched: () => void = () => undefined;
  writeValue(value: T): void { this.value = value; }
  registerOnChange(fn: (value: T) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; }
  update(value: T): void { if (!this.disabled) { this.value = value; this.onChange(value); } }
}
