import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { provideLibraryDataConfig } from '../models';
import { LookupService } from './lookup.service';
import { PagingFilterService } from './paging-filter.service';
import { FileDownloadService } from './file-download.service';
import { ConfirmationService } from './confirmation.service';
import { FilterService } from './filter.service';
import { MessageService } from './message.service';
import { TriggerService } from './trigger.service';

describe('PagingFilterService', () => {
  it('clamps pages and resets synchronously on filters and size changes', () => {
    const service = new PagingFilterService();
    service.setTotal(105);
    service.setPage(6);
    expect(service.offset()).toBe(100);
    service.setFilter({ field: 'name', value: 'x' });
    expect(service.page()).toBe(1);
    service.setPage(4);
    service.setPageSize(10);
    expect(service.page()).toBe(1);
    service.setPage(999);
    expect(service.page()).toBe(11);
    service.setTotal(15);
    expect(service.page()).toBe(2);
    service.setTotal(100);
    expect(service.page()).toBe(2);
  });
  it('rejects nonfinite and negative pagination values', () => {
    const service = new PagingFilterService();
    service.setPageSize(Infinity);
    expect(service.pageSize()).toBe(20);
    service.setPageSize(-2);
    expect(service.pageSize()).toBe(1);
    service.setPageSize(1e8);
    expect(service.pageSize()).toBe(1000);
    service.setTotal(NaN);
    service.setPage(-5);
    expect(service.paging()).toEqual({ page: 1, pageSize: 1000, total: 0 });
    service.setTotal(Number.MAX_VALUE);
    expect(service.total()).toBe(Number.MAX_SAFE_INTEGER);
    service.setPage(Number.MAX_VALUE);
    expect(Number.isSafeInteger(service.offset())).toBe(true);
  });
});

describe('LookupService', () => {
  let service: LookupService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(), provideHttpClientTesting(), provideLibraryDataConfig({ lookupsEndpoint: 'custom/lookup' }),
    ] });
    service = TestBed.inject(LookupService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('shares requests and replays successful values', () => {
    const first = jest.fn();
    const second = jest.fn();
    service.getLookup('a/b').subscribe(first);
    service.getLookup('a/b').subscribe(second);
    http.expectOne('custom/lookup/a%2Fb').flush([{ key: 'x', value: 'X' }]);
    expect(first).toHaveBeenCalledWith([{ key: 'x', value: 'X' }]);
    expect(second).toHaveBeenCalledWith([{ key: 'x', value: 'X' }]);
    service.getLookup('a/b').subscribe(second);
    http.expectNone('custom/lookup/a%2Fb');
    expect(second).toHaveBeenCalledTimes(2);
  });
  it('evicts failed requests so a later call retries', () => {
    const error = jest.fn();
    service.getLookup('x').subscribe({ error });
    http.expectOne('custom/lookup/x').flush({}, { status: 500, statusText: 'Error' });
    expect(error).toHaveBeenCalledTimes(1);
    const next = jest.fn();
    service.getLookup('x').subscribe(next);
    http.expectOne('custom/lookup/x').flush([]);
    expect(next).toHaveBeenCalledWith([]);
    service.clear('x');
    service.getLookup('x').subscribe();
    http.expectOne('custom/lookup/x').flush([]);
  });
  it('does not issue a request until subscribed', () => {
    service.getLookup('lazy');
    http.expectNone('custom/lookup/lazy');
  });
});

describe('FileDownloadService', () => {
  afterEach(() => { jest.useRealTimers(); TestBed.resetTestingModule(); });
  it('sanitizes names, removes anchors and revokes URLs after download', () => {
    jest.useFakeTimers();
    const createObjectURL = jest.fn(() => 'blob:test');
    const revokeObjectURL = jest.fn();
    const anchor = document.createElement('a');
    const click = jest.spyOn(anchor, 'click').mockImplementation(() => undefined);
    const createElement = jest.spyOn(document, 'createElement').mockReturnValue(anchor);
    const urlApi = { createObjectURL, revokeObjectURL };
    TestBed.configureTestingModule({ providers: [
      { provide: DOCUMENT, useValue: { defaultView: { URL: urlApi }, body: document.body, createElement: () => anchor } },
      { provide: PLATFORM_ID, useValue: 'browser' },
    ] });
    expect(TestBed.inject(FileDownloadService).download(new Blob(['data']), '../secret\u0000.txt')).toBe(true);
    expect(anchor.download).toBe('_secret.txt');
    expect(click).toHaveBeenCalledTimes(1);
    expect(document.body.contains(anchor)).toBe(false);
    expect(revokeObjectURL).not.toHaveBeenCalled();
    jest.runOnlyPendingTimers();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test');
    createElement.mockRestore();
  });
  it('is a no-op on the server', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    expect(TestBed.inject(FileDownloadService).download(new Blob(), 'file')).toBe(false);
  });
});

describe('ConfirmationService and FilterService', () => {
  it('queues confirmations and resolves pending requests on destruction', () => {
    const service = new ConfirmationService();
    const result = jest.fn();
    const pending = jest.fn();
    const visible = jest.fn();
    service.confirmation$.subscribe(visible);
    service.confirm('first').subscribe(result);
    service.confirm('second').subscribe(pending);
    expect(visible).toHaveBeenLastCalledWith({ message: 'first' });
    service.resolve(true);
    expect(result).toHaveBeenCalledWith(true);
    expect(visible).toHaveBeenLastCalledWith({ message: 'second' });
    service.ngOnDestroy();
    expect(pending).toHaveBeenCalledWith(false);
    service.confirm('later').subscribe(result);
    expect(result).toHaveBeenLastCalledWith(false);
  });

  describe('message and typed trigger lifecycle', () => {
    it('emits severities and completes its observable on destruction', () => {
      const service = new MessageService();
      const next = jest.fn();
      const complete = jest.fn();
      service.messages$.subscribe({ next, complete });
      service.success('Saved');
      service.error('Failed');
      service.info('Loading');
      service.warn('Warning');
      expect(next.mock.calls.map(call => call[0].severity)).toEqual(['success', 'error', 'info', 'warn']);
      service.ngOnDestroy();
      expect(complete).toHaveBeenCalledTimes(1);
      service.success('Ignored');
      expect(next).toHaveBeenCalledTimes(4);
    });
    it('supports typed payloads and void triggers with cleanup', () => {
      const service = new TriggerService<{ id: string }>();
      const next = jest.fn();
      const complete = jest.fn();
      service.triggered$.subscribe({ next, complete });
      service.trigger({ id: 'x' });
      expect(next).toHaveBeenCalledWith({ id: 'x' });
      service.ngOnDestroy();
      expect(complete).toHaveBeenCalledTimes(1);
      const empty = new TriggerService();
      empty.trigger();
      empty.ngOnDestroy();
    });
  });
  it('copies criteria values and searches without changing input', () => {
    const service = new FilterService();
    const values = ['active'];
    service.setFilter({ field: 'status', operator: 'in', value: values });
    values.push('other');
    expect(service.filters()[0].value).toEqual(['active']);
    const items = [{ status: 'active' }, { status: 'other' }];
    expect(service.search(items)).toEqual([{ status: 'active' }]);
    expect(items).toHaveLength(2);
  });
});
