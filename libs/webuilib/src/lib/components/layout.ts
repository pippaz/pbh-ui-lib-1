import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';

@Component({ selector: 'pbh-navbar', standalone: true, template: `<nav aria-label="Main navigation"><div><ng-content select="[branding]"></ng-content></div><div><ng-content></ng-content></div><div><ng-content select="[user]"></ng-content></div></nav>`, styles: `nav { display:flex; flex-wrap:wrap; align-items:center; gap:1rem; justify-content:space-between; padding:.75rem 1rem; background:var(--pbh-navbar-background, var(--pbh-surface, #fff)); color:var(--pbh-navbar-text, var(--pbh-text, #1f2937)); } nav > div { min-width:0; }` })
export class PbhNavbar {}

@Component({ selector: 'pbh-page-toolbar', standalone: true, template: `<div role="toolbar"><ng-content></ng-content></div>`, styles: `[role=toolbar] { display:flex; gap:.5rem; align-items:center; }` })
export class PbhPageToolbar {}

@Component({ selector: 'pbh-card', standalone: true, template: `<section>@if (title) { <h2>{{ title }}</h2> }<ng-content></ng-content></section>`, styles: `:host { display:block; min-width:0; } section { border:1px solid var(--pbh-border, #d1d5db); color:var(--pbh-text, #1f2937); background:var(--pbh-card-background, var(--pbh-surface, #fff)); border-radius:.5rem; padding:1rem; overflow-wrap:anywhere; } h2 { margin:0 0 .75rem; }` })
export class PbhCard { @Input() title = ''; }

@Component({
  selector: 'pbh-dialog', standalone: true,
  template: `<dialog #dialog (cancel)="cancel($event)" (close)="closed()" [attr.aria-label]="label || null" [style.resize]="resizable ? 'both' : null" [style.transform]="'translate(' + x + 'px, ' + y + 'px)'">
    @if (draggable) { <button type="button" class="drag-handle" aria-label="Move dialog; use arrow keys" (pointerdown)="startDrag($event)" (pointermove)="moveDrag($event)" (pointerup)="endDrag($event)" (pointercancel)="endDrag($event)" (keydown)="moveKey($event)">Move dialog</button> }
    <ng-content></ng-content><button type="button" (click)="close()">Close</button></dialog>`,
  styles: `dialog { max-width:calc(100vw - 2rem); max-height:calc(100vh - 2rem); overflow:auto; border:1px solid var(--pbh-border, #d1d5db); border-radius:.5rem; padding:1rem; color:var(--pbh-text, #1f2937); background:var(--pbh-card-background, var(--pbh-surface, #fff)); } dialog::backdrop { background:var(--pbh-backdrop, rgb(0 0 0 / .5)); } .drag-handle { display:block; cursor:move; touch-action:none; margin-bottom:.75rem; }`
})
export class PbhDialog {
  @Input() label = 'Dialog';
  @Input() resizable = false;
  @Input() draggable = false;
  @Output() readonly opened = new EventEmitter<void>();
  @Output() readonly closeEvent = new EventEmitter<void>();
  @ViewChild('dialog') private dialog?: ElementRef<HTMLDialogElement>;
  x = 0;
  y = 0;
  private pointer?: { id: number; x: number; y: number };
  open(): void { const el = this.dialog?.nativeElement; if (el && !el.open) { this.x = 0; this.y = 0; el.showModal(); this.opened.emit(); } }
  close(): void { this.dialog?.nativeElement.close(); }
  cancel(event: Event): void { event.preventDefault(); this.close(); }
  closed(): void { this.closeEvent.emit(); }
  startDrag(event: PointerEvent): void { if (event.button !== 0) return; this.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY }; (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId); event.preventDefault(); }
  moveDrag(event: PointerEvent): void { if (this.pointer?.id !== event.pointerId) return; this.moveBy(event.clientX - this.pointer.x, event.clientY - this.pointer.y); this.pointer.x = event.clientX; this.pointer.y = event.clientY; }
  endDrag(event: PointerEvent): void { if (this.pointer?.id === event.pointerId) this.pointer = undefined; }
  moveKey(event: KeyboardEvent): void { const directions: Record<string, [number, number]> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }; const delta = directions[event.key]; if (delta) { event.preventDefault(); this.moveBy(...delta); } }
  private moveBy(dx: number, dy: number): void { const rect = this.dialog?.nativeElement.getBoundingClientRect(); if (!rect) return; this.x += Math.max(-rect.left, Math.min(dx, window.innerWidth - rect.right)); this.y += Math.max(-rect.top, Math.min(dy, window.innerHeight - rect.bottom)); }
}

@Component({ selector: 'pbh-button', standalone: true, template: `<button [type]="type" [disabled]="disabled" [attr.data-severity]="severity"><ng-content></ng-content></button>`, styles: `button { border:1px solid transparent; border-radius:.375rem; padding:.55rem .9rem; cursor:pointer; font:inherit; background:var(--pbh-primary, #1d4ed8); color:var(--pbh-primary-contrast, #fff); } button[data-severity=secondary] { background:var(--pbh-secondary, #e5e7eb); color:var(--pbh-secondary-contrast, #1f2937); } button[data-severity=danger] { background:var(--pbh-danger, #b91c1c); color:var(--pbh-danger-contrast, #fff); } button:focus-visible { outline:3px solid var(--pbh-focus, #60a5fa); outline-offset:2px; } button:disabled { opacity:.55; cursor:not-allowed; }` })
export class PbhButton { @Input() type: 'button' | 'submit' | 'reset' = 'button'; @Input() disabled = false; @Input() severity = 'primary'; }

@Component({ selector: 'pbh-tag', standalone: true, template: `<span [attr.data-severity]="severity"><ng-content></ng-content></span>`, styles: `span { display:inline-block; padding:.2rem .5rem; border-radius:999px; font-size:.875em; background:var(--pbh-tag-info-background, #dbeafe); color:var(--pbh-tag-info-text, #1e40af); } span[data-severity=primary] { background:var(--pbh-primary, #1d4ed8); color:var(--pbh-primary-contrast, #fff); } span[data-severity=secondary] { background:var(--pbh-secondary, #e5e7eb); color:var(--pbh-secondary-contrast, #1f2937); } span[data-severity=danger] { background:var(--pbh-danger, #b91c1c); color:var(--pbh-danger-contrast, #fff); } span[data-severity=success] { background:var(--pbh-tag-success-background, #dcfce7); color:var(--pbh-tag-success-text, #166534); } span[data-severity=warn], span[data-severity=warning] { background:var(--pbh-tag-warning-background, #fef3c7); color:var(--pbh-tag-warning-text, #92400e); }` })
export class PbhTag { @Input() severity = 'info'; }

@Component({ selector: 'pbh-app-loader', standalone: true, template: `<div role="status" aria-live="polite" [class.full-page]="fullPage"><span class="spinner" aria-hidden="true"></span><span>{{ label }}</span></div>`, styles: `[role=status] { display:flex; align-items:center; justify-content:center; gap:.75rem; padding:1rem; color:var(--pbh-text, #1f2937); } .full-page { position:fixed; inset:0; z-index:1000; background:var(--pbh-loader-background, var(--pbh-surface, #fff)); } .spinner { width:1.5rem; height:1.5rem; border:.2rem solid var(--pbh-loader-track, #dbeafe); border-top-color:var(--pbh-primary, #1d4ed8); border-radius:50%; animation:spin .8s linear infinite; } @keyframes spin { to { transform:rotate(360deg); } } @media (prefers-reduced-motion: reduce) { .spinner { animation:none; } }` })
export class PbhAppLoader { @Input() label = 'Loading…'; @Input() fullPage = false; }

@Component({ selector: 'pbh-environment-badge', standalone: true, template: `<span>{{ environment }}</span>` })
export class PbhEnvironmentBadge { @Input() environment = ''; }

@Component({ selector: 'pbh-user', standalone: true, template: `<span>{{ name }}</span><ng-content></ng-content>` })
export class PbhUser { @Input() name = ''; }

@Component({ selector: 'pbh-confirmation', standalone: true, template: `<section role="group" [attr.aria-label]="message"><p>{{ message }}</p><button type="button" (click)="confirm.emit()">Confirm</button><button type="button" (click)="cancelled.emit()">Cancel</button></section>` })
export class PbhConfirmation { @Input() message = 'Are you sure?'; @Output() readonly confirm = new EventEmitter<void>(); @Output() readonly cancelled = new EventEmitter<void>(); }
