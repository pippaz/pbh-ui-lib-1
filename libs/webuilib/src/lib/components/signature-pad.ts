import { AfterViewInit, Component, ElementRef, forwardRef, OnDestroy, ViewChild } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import SignaturePad from 'signature_pad';
import { PbhControl } from './control-base';

@Component({ selector: 'pbh-signature-pad', standalone: true, providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PbhSignaturePad), multi: true }], template: `<div [id]="id + '-label'">{{ label }}</div><canvas #canvas [id]="id" tabindex="0" role="img" [attr.aria-labelledby]="id + '-label'" [attr.aria-describedby]="id + '-help'" [attr.aria-disabled]="disabled" (blur)="onTouched()"></canvas><button type="button" [disabled]="disabled" (click)="reset()">Clear signature</button><div [id]="id + '-help'">{{ hint }} @for (error of errors; track $index) { <span role="alert">{{ error }}</span> }</div>`, styles: `canvas { border:1px solid currentColor; touch-action:none; max-width:100%; }` })
export class PbhSignaturePad extends PbhControl<string | null> implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvas!: ElementRef<HTMLCanvasElement>;
  value: string | null = null;
  private pad?: SignaturePad;
  private renderVersion = 0;
  private rendering = false;
  private readonly endStroke = () => { if (this.pad && !this.disabled) { this.renderVersion++; this.update(this.pad.isEmpty() ? null : this.pad.toDataURL()); this.onTouched(); } };
  ngAfterViewInit(): void { this.pad = new SignaturePad(this.canvas.nativeElement); this.pad.addEventListener('endStroke', this.endStroke); if (this.disabled) this.pad.off(); this.renderValue(); }
  override writeValue(value: string | null): void { this.value = value; this.renderValue(); }
  override setDisabledState(disabled: boolean): void { super.setDisabledState(disabled); if (disabled) this.pad?.off(); else this.pad?.on(); }
  reset(): void { if (!this.disabled) { this.renderVersion++; this.pad?.clear(); this.update(null); this.onTouched(); } }
  ngOnDestroy(): void { this.renderVersion++; this.pad?.removeEventListener('endStroke', this.endStroke); this.pad?.off(); this.pad = undefined; }
  private renderValue(): void {
    const pad = this.pad;
    if (!pad) return;
    const version = ++this.renderVersion;
    pad.clear();
    if (!this.value || this.rendering) return;
    this.rendering = true;
    void pad.fromDataURL(this.value).then(
      () => this.finishRender(version),
      () => { if (this.pad && version === this.renderVersion) pad.clear(); this.finishRender(version); }
    );
  }
  private finishRender(version: number): void { this.rendering = false; if (this.pad && version !== this.renderVersion) this.renderValue(); }
}
