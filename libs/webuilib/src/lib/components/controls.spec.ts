import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PbhEmailList, PbhInputToggle } from './text-controls';
import { PbhDateRange } from './date-range';
import { PbhSelect } from './select';
import { Subject } from 'rxjs';

@Component({ standalone: true, imports: [ReactiveFormsModule, PbhInputToggle], template: `<pbh-input-toggle [formControl]="control" label="Enabled"></pbh-input-toggle>` })
class Host { control = new FormControl(false); }

describe('PBH controls', () => {
  it('propagates changes, touch and disabled state through a CVA', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.checked = true;
    input.dispatchEvent(new Event('change'));
    input.dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.control.value).toBe(true);
    expect(fixture.componentInstance.control.touched).toBe(true);
    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
  });
  it('validates email lists and rejects invalid additions', () => {
    const control = new PbhEmailList();
    control.draft = 'invalid';
    control.add();
    expect(control.invalidDraft).toBe(true);
    expect(control.value).toEqual([]);
    expect(control.validate(new FormControl(['bad']))).toEqual({ emailList: true });
    control.draft = 'user@example.org';
    control.add();
    expect(control.value).toEqual(['user@example.org']);
    expect(control.validate(new FormControl(control.value))).toBeNull();
  });
  it('validates date order', () => {
    const control = new PbhDateRange();
    expect(control.validate(new FormControl({ start: new Date(2025, 1, 2), end: new Date(2025, 1, 1) }))).toEqual({ dateRange: true });
  });
  it('filters nested options and respects disabled state', () => {
    const control = new PbhSelect();
    control.options = [{ label: 'Parent', value: 'p', children: [{ label: 'Child', value: 'c' }] }];
    control.filter = 'child';
    expect(control.visibleOptions.map(o => o.value)).toEqual(['c']);
    control.setDisabledState(true);
    control.update('c');
    expect(control.value).toBeNull();
  });
  it('accepts asynchronously supplied options and unsubscribes', () => {
    const options = new Subject<{ label: string; value: string }[]>();
    const control = new PbhSelect();
    control.options = options;
    options.next([{ label: 'One', value: '1' }]);
    expect(control.visibleOptions[0].value).toBe('1');
    control.ngOnDestroy();
    expect(options.observed).toBe(false);
  });
});
