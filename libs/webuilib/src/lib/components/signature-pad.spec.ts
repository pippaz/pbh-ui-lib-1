import { TestBed } from '@angular/core/testing';
import SignaturePad from 'signature_pad';
import { PbhSignaturePad } from './signature-pad';

jest.mock('signature_pad', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    addEventListener: jest.fn(), removeEventListener: jest.fn(),
    on: jest.fn(), off: jest.fn(), clear: jest.fn(),
    isEmpty: jest.fn(() => false), toDataURL: jest.fn(() => 'data:image/png;base64,abc'),
    fromDataURL: jest.fn(() => Promise.resolve())
  }))
}));

describe('signature pad', () => {
  it('initializes, writes, disables, resets and cleans up', () => {
    const fixture = TestBed.createComponent(PbhSignaturePad);
    fixture.detectChanges();
    const pad = (SignaturePad as jest.MockedClass<typeof SignaturePad>).mock.results[0].value;
    const change = jest.fn();
    fixture.componentInstance.registerOnChange(change);
    fixture.componentInstance.writeValue('data:image/png;base64,abc');
    expect(pad.fromDataURL).toHaveBeenCalledWith('data:image/png;base64,abc');
    fixture.componentInstance.setDisabledState(true);
    fixture.componentInstance.reset();
    expect(change).not.toHaveBeenCalled();
    fixture.componentInstance.setDisabledState(false);
    fixture.componentInstance.reset();
    expect(change).toHaveBeenCalledWith(null);
    fixture.destroy();
    expect(pad.removeEventListener).toHaveBeenCalled();
    expect(pad.off).toHaveBeenCalled();
  });
  it('clears a stale image after reset while loading', async () => {
    const fixture = TestBed.createComponent(PbhSignaturePad);
    fixture.detectChanges();
    const pad = (SignaturePad as jest.MockedClass<typeof SignaturePad>).mock.results.slice(-1)[0].value;
    let finish!: () => void;
    pad.fromDataURL.mockReturnValue(new Promise<void>(resolve => { finish = resolve; }));
    fixture.componentInstance.writeValue('data:image/png;base64,abc');
    fixture.componentInstance.reset();
    const calls = pad.clear.mock.calls.length;
    finish();
    await Promise.resolve();
    expect(pad.clear.mock.calls.length).toBeGreaterThan(calls);
    fixture.destroy();
  });
});
