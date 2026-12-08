import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';

@Component({ selector: 'pbh-navbar', standalone: true, template: `<nav aria-label="Main navigation"><div><ng-content select="[branding]"></ng-content></div><div><ng-content></ng-content></div><div><ng-content select="[user]"></ng-content></div></nav>`, styles: `nav { display:flex; align-items:center; gap:1rem; justify-content:space-between; }` })
export class PbhNavbar {}

@Component({ selector: 'pbh-page-toolbar', standalone: true, template: `<div role="toolbar"><ng-content></ng-content></div>`, styles: `[role=toolbar] { display:flex; gap:.5rem; align-items:center; }` })
export class PbhPageToolbar {}

@Component({ selector: 'pbh-card', standalone: true, template: `<section>@if (title) { <h2>{{ title }}</h2> }<ng-content></ng-content></section>`, styles: `section { border:1px solid #ccc; border-radius:.5rem; padding:1rem; }` })
export class PbhCard { @Input() title = ''; }

@Component({ selector: 'pbh-dialog', standalone: true, template: `<dialog #dialog (cancel)="cancel($event)" (close)="closed()" [attr.aria-label]="label || null"><ng-content></ng-content><button type="button" (click)="close()">Close</button></dialog>` })
export class PbhDialog {
  @Input() label = 'Dialog';
  @Output() readonly closeEvent = new EventEmitter<void>();
  @ViewChild('dialog') private dialog?: ElementRef<HTMLDialogElement>;
  open(): void { const el = this.dialog?.nativeElement; if (el && !el.open) el.showModal(); }
  close(): void { this.dialog?.nativeElement.close(); }
  cancel(event: Event): void { event.preventDefault(); this.close(); }
  closed(): void { this.closeEvent.emit(); }
}

@Component({ selector: 'pbh-button', standalone: true, template: `<button [type]="type" [disabled]="disabled" [attr.data-severity]="severity"><ng-content></ng-content></button>` })
export class PbhButton { @Input() type: 'button' | 'submit' | 'reset' = 'button'; @Input() disabled = false; @Input() severity = 'primary'; }

@Component({ selector: 'pbh-tag', standalone: true, template: `<span [attr.data-severity]="severity"><ng-content></ng-content></span>` })
export class PbhTag { @Input() severity = 'info'; }

@Component({ selector: 'pbh-app-loader', standalone: true, template: `<div role="status" aria-live="polite">{{ label }}</div>` })
export class PbhAppLoader { @Input() label = 'Loading…'; }

@Component({ selector: 'pbh-environment-badge', standalone: true, template: `<span>{{ environment }}</span>` })
export class PbhEnvironmentBadge { @Input() environment = ''; }

@Component({ selector: 'pbh-user', standalone: true, template: `<span>{{ name }}</span><ng-content></ng-content>` })
export class PbhUser { @Input() name = ''; }

@Component({ selector: 'pbh-confirmation', standalone: true, template: `<section role="group" [attr.aria-label]="message"><p>{{ message }}</p><button type="button" (click)="confirm.emit()">Confirm</button><button type="button" (click)="cancelled.emit()">Cancel</button></section>` })
export class PbhConfirmation { @Input() message = 'Are you sure?'; @Output() readonly confirm = new EventEmitter<void>(); @Output() readonly cancelled = new EventEmitter<void>(); }
