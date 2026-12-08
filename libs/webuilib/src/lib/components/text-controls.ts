import { Component, Directive, EventEmitter, forwardRef, HostListener, Input, Output } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';
import { PbhControl } from './control-base';

@Directive({ selector: '[pbhCapsLock]', standalone: true })
export class PbhCapsLockDirective {
  @Output() readonly capsLock = new EventEmitter<boolean>();
  @HostListener('keydown', ['$event']) @HostListener('keyup', ['$event'])
  check(event: KeyboardEvent): void { this.capsLock.emit(event.getModifierState('CapsLock')); }
  @HostListener('blur') blur(): void { this.capsLock.emit(false); }
}

const chipsTemplate = `<label [for]="id">{{ label }}</label><ul>@for (item of value; track $index) { <li>{{ item }} <button type="button" [disabled]="disabled" [attr.aria-label]="'Remove ' + item" (click)="remove($index)">×</button></li> }</ul>
  <input [id]="id" [value]="draft" [disabled]="disabled" [attr.aria-describedby]="id + '-help'" (input)="draft = $any($event.target).value" (blur)="onTouched()" (keydown.enter)="$event.preventDefault(); add()">
  <button type="button" [disabled]="disabled" (click)="add()">Add</button><div [id]="id + '-help'">{{ hint }} @if (invalidDraft) { <span role="alert">Enter a valid email address.</span> } @for (error of errors; track $index) { <span role="alert">{{ error }}</span> }</div>`;
@Component({
  selector: 'pbh-chips-input', standalone: true,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PbhChipsInput), multi: true }, { provide: NG_VALIDATORS, useExisting: forwardRef(() => PbhChipsInput), multi: true }],
  template: chipsTemplate
})
export class PbhChipsInput extends PbhControl<string[]> implements Validator {
  @Input() email = false;
  value: string[] = [];
  draft = '';
  invalidDraft = false;
  constructor() { super(); }
  override writeValue(value: string[] | null): void { this.value = value ?? []; }
  add(): void {
    const text = this.draft.trim();
    if (!text || this.disabled) return;
    this.invalidDraft = this.email && !isEmail(text);
    if (!this.invalidDraft) { this.update([...this.value, text]); this.draft = ''; }
  }
  remove(index: number): void { this.update(this.value.filter((_, i) => i !== index)); }
  validate(control: AbstractControl): ValidationErrors | null { return this.email && Array.isArray(control.value) && control.value.some((v: string) => !isEmail(v)) ? { emailList: true } : null; }
}
function isEmail(value: unknown): boolean {
  if (typeof value !== 'string' || /\s/.test(value)) return false;
  const at = value.indexOf('@');
  if (at <= 0 || at !== value.lastIndexOf('@')) return false;
  const dot = value.lastIndexOf('.');
  return dot > at + 1 && dot < value.length - 1;
}

@Component({
  selector: 'pbh-email-list', standalone: true,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PbhEmailList), multi: true }, { provide: NG_VALIDATORS, useExisting: forwardRef(() => PbhEmailList), multi: true }],
  template: chipsTemplate
})
export class PbhEmailList extends PbhChipsInput { override email = true; }

@Component({ selector: 'pbh-input-toggle', standalone: true, providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PbhInputToggle), multi: true }], template: `<label [for]="id"><input [id]="id" type="checkbox" [checked]="value" [disabled]="disabled" [attr.aria-describedby]="id + '-help'" (change)="update($any($event.target).checked)" (blur)="onTouched()">{{ label }}</label><div [id]="id + '-help'">{{ hint }} @for (error of errors; track $index) { <span role="alert">{{ error }}</span> }</div>` })
export class PbhInputToggle extends PbhControl<boolean> { value = false; }

@Component({ selector: 'pbh-tristate-checkbox', standalone: true, providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PbhTristateCheckbox), multi: true }], template: `<label [for]="id">{{ label }}</label><select [id]="id" [disabled]="disabled" [value]="value === null ? '' : value ? 'true' : 'false'" [attr.aria-describedby]="id + '-help'" (change)="change($any($event.target).value)" (blur)="onTouched()"><option value="">Not set</option><option value="true">Yes</option><option value="false">No</option></select><div [id]="id + '-help'">{{ hint }} @for (error of errors; track $index) { <span role="alert">{{ error }}</span> }</div>` })
export class PbhTristateCheckbox extends PbhControl<boolean | null> {
  value: boolean | null = null;
  override writeValue(value: boolean | null): void { this.value = value ?? null; }
  change(value: string): void { this.update(value === '' ? null : value === 'true'); }
}

@Component({ selector: 'pbh-filter-control', standalone: true, providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PbhFilterControl), multi: true }], template: `<label [for]="id">{{ label }}</label><input type="search" [id]="id" [value]="value || ''" [disabled]="disabled" [attr.aria-describedby]="id + '-help'" (input)="update($any($event.target).value)" (blur)="onTouched()"><div [id]="id + '-help'">{{ hint }} @for (error of errors; track $index) { <span role="alert">{{ error }}</span> }</div>` })
export class PbhFilterControl extends PbhControl<string> { value = ''; }

@Component({ selector: 'pbh-security-password', standalone: true, imports: [PbhCapsLockDirective], providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PbhSecurityPassword), multi: true }], template: `<label [for]="id">{{ label }}</label><input type="password" [id]="id" [value]="value || ''" [disabled]="disabled" [attr.aria-describedby]="id + '-help'" pbhCapsLock (capsLock)="caps = $event" (input)="update($any($event.target).value)" (blur)="onTouched()"><div [id]="id + '-help'">{{ hint }} @if (caps) { <span role="status">Caps Lock is on.</span> } <span>Strength: {{ strength }}</span> @for (error of errors; track $index) { <span role="alert">{{ error }}</span> }</div>` })
export class PbhSecurityPassword extends PbhControl<string> {
  @Input() minLength = 8;
  value = '';
  caps = false;
  get strength(): string { const v = this.value || ''; const score = [v.length >= this.minLength, /[a-z]/.test(v), /[A-Z]/.test(v), /\d/.test(v), /[^a-zA-Z0-9]/.test(v)].filter(Boolean).length; return score >= 5 ? 'strong' : score >= 3 ? 'medium' : 'weak'; }
}
