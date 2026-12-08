import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PbhButton, PbhCard, PbhInputToggle, PbhPage } from '@pbh/web-ui-lib';

@Component({
  imports: [PbhPage, PbhCard, PbhButton, PbhInputToggle, ReactiveFormsModule, RouterModule],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly notifications = new FormControl(true, { nonNullable: true });
  actions = 0;
}
