import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PbhPage } from './pbh-page';
import { PbhCard, PbhDialog } from './layout';

@Component({ standalone: true, imports: [PbhPage, PbhCard], template: `<pbh-page><span header>Heading</span><span toolbar>Actions</span><pbh-card title="Title">Content</pbh-card><span footer>Footer</span></pbh-page>` })
class Host {}
describe('PBH layouts', () => {
  it('projects page regions and renders card title', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('header')?.textContent).toContain('Heading');
    expect(el.querySelector('main')?.textContent).toContain('Content');
    expect(el.querySelector('h2')?.textContent).toContain('Title');
    expect(el.querySelector('footer')?.textContent).toContain('Footer');
  });
  it('opens a modal and closes it on Escape', () => {
    const fixture = TestBed.createComponent(PbhDialog);
    fixture.detectChanges();
    const element: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    element.showModal = jest.fn();
    element.close = jest.fn();
    fixture.componentInstance.open();
    expect(element.showModal).toHaveBeenCalled();
    const event = new Event('cancel', { cancelable: true });
    element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(element.close).toHaveBeenCalled();
    const closed = jest.fn();
    fixture.componentInstance.closeEvent.subscribe(closed);
    element.dispatchEvent(new Event('close'));
    expect(closed).toHaveBeenCalled();
  });
});
