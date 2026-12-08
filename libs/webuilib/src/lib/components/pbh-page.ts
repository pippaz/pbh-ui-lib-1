import { Component } from '@angular/core';

@Component({
  selector: 'pbh-page',
  standalone: true,
  template: `<div class="page"><header><ng-content select="[header]"></ng-content></header><div class="toolbar"><ng-content select="[toolbar]"></ng-content></div><main><ng-content></ng-content></main><footer><ng-content select="[footer]"></ng-content></footer></div>`,
  styles: `:host { display: block; } .page { display: flex; flex-direction: column; min-height: 100%; } main { flex: 1; }`
})
export class PbhPage {}
