import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FileDownloadService } from '../services/file-download.service';
import { PbhDocumentDialog } from './document-dialog';

describe('document dialog', () => {
  const create = jest.fn(() => 'blob:preview');
  const revoke = jest.fn();
  const download = jest.fn();
  let originalCreate: PropertyDescriptor | undefined;
  let originalRevoke: PropertyDescriptor | undefined;

  beforeEach(() => {
    originalCreate = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
    originalRevoke = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: create });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revoke });
    create.mockClear();
    revoke.mockClear();
    download.mockClear();
    TestBed.configureTestingModule({ providers: [{ provide: FileDownloadService, useValue: { download } }] });
  });
  afterEach(() => {
    if (originalCreate) Object.defineProperty(URL, 'createObjectURL', originalCreate);
    else Reflect.deleteProperty(URL, 'createObjectURL');
    if (originalRevoke) Object.defineProperty(URL, 'revokeObjectURL', originalRevoke);
    else Reflect.deleteProperty(URL, 'revokeObjectURL');
  });
  it('previews supported images and revokes URLs on change and destruction', () => {
    const fixture = TestBed.createComponent(PbhDocumentDialog);
    fixture.componentInstance.document = new Blob(['image'], { type: 'image/png' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img')?.getAttribute('src')).toBe('blob:preview');
    fixture.componentInstance.document = new Blob(['svg'], { type: 'image/svg+xml' });
    fixture.detectChanges();
    expect(revoke).toHaveBeenCalledWith('blob:preview');
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Preview unavailable');
    fixture.componentInstance.document = new Blob(['pdf'], { type: 'application/pdf' });
    expect(create).toHaveBeenCalledTimes(1);
    fixture.componentInstance.document = new Blob(['image'], { type: 'image/jpeg' });
    fixture.destroy();
    expect(revoke).toHaveBeenCalledTimes(2);
  });
  it('renders text as escaped content and ignores stale asynchronous results', async () => {
    const fixture = TestBed.createComponent(PbhDocumentDialog);
    let resolve!: (value: string) => void;
    const text = new Blob(['text'], { type: 'text/plain' });
    Object.defineProperty(text, 'text', { value: () => new Promise<string>(done => { resolve = done; }) });
    fixture.componentInstance.document = text;
    fixture.componentInstance.document = new Blob(['html'], { type: 'text/html' });
    resolve('<script>bad</script>');
    await Promise.resolve();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('pre')).toBeNull();
    const json = new Blob(['json'], { type: 'application/json' });
    Object.defineProperty(json, 'text', { value: () => Promise.resolve('<img src=x onerror=alert(1)>') });
    fixture.componentInstance.document = json;
    await Promise.resolve();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('pre').textContent).toBe('<img src=x onerror=alert(1)>');
    expect(fixture.nativeElement.querySelector('pre img')).toBeNull();
  });
  it('emits selected files, respects disabled state and delegates downloads', () => {
    const fixture = TestBed.createComponent(PbhDocumentDialog);
    const component = fixture.componentInstance;
    const selected = jest.fn();
    component.fileSelected.subscribe(selected);
    component.accept = '.png,image/jpeg';
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type=file]');
    const file = new File(['image'], 'photo.png', { type: 'image/png' });
    Object.defineProperty(input, 'files', { configurable: true, value: { item: () => file } });
    input.dispatchEvent(new Event('change'));
    expect(selected).toHaveBeenCalledWith(file);
    expect(input.accept).toBe('.png,image/jpeg');
    component.uploadDisabled = true;
    fixture.detectChanges();
    input.dispatchEvent(new Event('change'));
    expect(input.disabled).toBe(true);
    expect(selected).toHaveBeenCalledTimes(1);
    component.document = file;
    component.filename = '../photo.png';
    component.download();
    expect(download).toHaveBeenCalledWith(file, '../photo.png');
  });
  it('does not create previews on the server', () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const fixture = TestBed.createComponent(PbhDocumentDialog);
    fixture.componentInstance.document = new Blob(['image'], { type: 'image/png' });
    expect(create).not.toHaveBeenCalled();
    expect(fixture.componentInstance.previewUrl).toBeNull();
  });
});
