import { Component } from '@angular/core';

@Component({
  selector: 'pbh-page',
  standalone: true,
  template: `<div class="page"><header><ng-content select="[header]"></ng-content></header><div class="toolbar"><ng-content select="[toolbar]"></ng-content></div><main><ng-content></ng-content></main><footer><ng-content select="[footer]"></ng-content></footer></div>`,
  styles: `:host { display: block; } .page { display: flex; flex-direction: column; min-height: 100%; color:var(--pbh-text, #1f2937); background:var(--pbh-page-background, var(--pbh-surface, #fff)); } main { flex: 1; min-width:0; padding:var(--pbh-page-padding, 1rem); } header, .toolbar, footer { min-width:0; } @media (min-width: 48rem) { main { padding:var(--pbh-page-padding, 1.5rem); } }`
})
export class PbhPage {}
