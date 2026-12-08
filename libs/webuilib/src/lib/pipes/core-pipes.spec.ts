import { TestBed } from '@angular/core/testing';
import { ErrorsPipe } from './errors.pipe';
import { DirectoratePipe, KvpDisplayPipe, KvpLookupPipe, WardPipe } from './lookup.pipe';
import { FilterSearchPipe, TableFilterPipe } from './filter.pipe';
import { FileIconDisplayPipe, SeverityPipe, ToWordsPipe, UsernameSyncPipe } from './display.pipe';
import { UserService } from '../services/user.service';

describe('generic pipes', () => {
  it('looks up generic keys and displays optional lookup values', () => {
    const values = [{ key: 1, value: 'One' }];
    expect(new KvpLookupPipe().transform(1, values)).toBe(values[0]);
    expect(new KvpLookupPipe().transform(2, values)).toBeUndefined();
    expect(new KvpDisplayPipe().transform(1, values)).toBe('One');
    expect(new KvpDisplayPipe().transform(2, values, 'Unknown')).toBe('Unknown');
    expect(new DirectoratePipe().transform('a', [{ id: 'a', name: 'Organization' }])).toBe('Organization');
    expect(new WardPipe().transform('r', [{ id: 'r', name: 'Region' }])).toBe('Region');
  });
  it('searches fields and filters criteria without mutating lists', () => {
    const items = [{ name: 'Alpha', nested: { status: 'active' } }, { name: 'Beta', nested: { status: 'inactive' } }];
    expect(new FilterSearchPipe().transform(items, 'ALP', ['name'])).toEqual([items[0]]);
    expect(new TableFilterPipe().transform(items, [{ field: 'nested.status', value: 'active' }])).toEqual([items[0]]);
    expect(new FilterSearchPipe().transform(null)).toEqual([]);
    expect(items).toHaveLength(2);
  });
  it('displays safe validation messages and finite numbers', () => {
    expect(new ErrorsPipe().transform({ required: true })).toBe('This field is required.');
    expect(new ErrorsPipe().transform(null)).toBe('');
    expect(new ToWordsPipe().transform(42)).toBe('forty-two');
    expect(new ToWordsPipe().transform(NaN)).toBe('');
    expect(new SeverityPipe().transform('WARNING')).toBe('warn');
    expect(new SeverityPipe().transform('unknown')).toBe('info');
    expect(new FileIconDisplayPipe().transform('report.PDF')).toBe('pi pi-file-pdf');
    expect(new FileIconDisplayPipe().transform(null)).toBe('pi pi-file');
  });
  it('maps usernames synchronously from a changing signal without HTTP', () => {
    const pipe = TestBed.runInInjectionContext(() => new UsernameSyncPipe());
    expect(pipe.transform('1')).toBe('1');
    TestBed.inject(UserService).setUsers([{ id: '1', username: 'one', displayName: 'One' }]);
    expect(pipe.transform('1')).toBe('One');
    expect(pipe.transform(null)).toBe('');
  });
});
