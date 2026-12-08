import { Component, forwardRef, Input, OnDestroy } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { isObservable, Observable, Subscription } from 'rxjs';
import { PbhControl, PbhOption } from './control-base';

const selectTemplate = `<label [for]="id">{{ label }}</label>
    @if (filterable) { <input type="search" [attr.aria-label]="'Filter ' + label" [disabled]="disabled" [value]="filter" (input)="filter = $any($event.target).value"> }
    <select [id]="id" [multiple]="multiple" [disabled]="disabled" [attr.aria-describedby]="id + '-help'" (change)="select($any($event.target))" (blur)="onTouched()">
      @if (!multiple) { <option value="">Select…</option> }
      @for (option of visibleOptions; track $index) { <option [value]="$index" [selected]="isSelected(option.value)">{{ option.label }}</option> }
    </select>
    <div [id]="id + '-help'">{{ hint }} @for (error of errors; track $index) { <span role="alert">{{ error }}</span> }</div>`;
@Component({
  selector: 'pbh-select', standalone: true,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PbhSelect), multi: true }],
  template: selectTemplate
})
export class PbhSelect extends PbhControl<unknown> implements OnDestroy {
  private optionsValue: PbhOption<unknown>[] = [];
  private optionsSubscription?: Subscription;
  @Input() set options(options: PbhOption<unknown>[] | Observable<PbhOption<unknown>[]> | null) {
    this.optionsSubscription?.unsubscribe();
    this.optionsValue = [];
    if (isObservable(options)) this.optionsSubscription = options.subscribe(value => { this.optionsValue = value ?? []; });
    else this.optionsValue = options ?? [];
  }
  @Input() multiple = false;
  @Input() filterable = false;
  value: unknown = null;
  filter = '';
  get visibleOptions(): PbhOption<unknown>[] {
    const flatten = (options: PbhOption<unknown>[], prefix = ''): PbhOption<unknown>[] => options.flatMap(o => [{ label: prefix + o.label, value: o.value }, ...flatten(o.children ?? [], prefix + '— ')]);
    return flatten(this.optionsValue).filter(o => o.label.toLowerCase().includes(this.filter.toLowerCase()));
  }
  isSelected(value: unknown): boolean { return this.multiple ? Array.isArray(this.value) && this.value.includes(value) : this.value === value; }
  select(element: HTMLSelectElement): void {
    const values = Array.from(element.selectedOptions).filter(o => o.value !== '').map(o => this.visibleOptions[Number(o.value)]?.value);
    this.update(this.multiple ? values : values[0] ?? null);
  }
  ngOnDestroy(): void { this.optionsSubscription?.unsubscribe(); }
}
@Component({ selector: 'pbh-user-list', standalone: true, providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PbhUserList), multi: true }], template: selectTemplate })
export class PbhUserList extends PbhSelect { override multiple = true; }

@Component({ selector: 'pbh-org-input', standalone: true, providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PbhOrgInput), multi: true }], template: selectTemplate })
export class PbhOrgInput extends PbhSelect {}
