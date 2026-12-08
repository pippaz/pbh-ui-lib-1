import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PbhPage } from './pbh-page';
import { PbhAppLoader, PbhButton, PbhCard, PbhDialog, PbhTag } from './layout';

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
    const opened = jest.fn();
    fixture.componentInstance.opened.subscribe(opened);
    fixture.componentInstance.open();
    expect(element.showModal).toHaveBeenCalled();
    expect(opened).toHaveBeenCalled();
    const event = new Event('cancel', { cancelable: true });
    element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(element.close).toHaveBeenCalled();
    const closed = jest.fn();
    fixture.componentInstance.closeEvent.subscribe(closed);
    element.dispatchEvent(new Event('close'));
    expect(closed).toHaveBeenCalled();
  });
  it('supports optional resize and accessible keyboard dragging', () => {
    const fixture = TestBed.createComponent(PbhDialog);
    fixture.componentInstance.draggable = true;
    fixture.componentInstance.resizable = true;
    fixture.detectChanges();
    const element: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    element.getBoundingClientRect = jest.fn(() => ({ left: 100, right: 300, top: 100, bottom: 300 } as DOMRect));
    const handle: HTMLButtonElement = fixture.nativeElement.querySelector('.drag-handle');
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.x).toBe(10);
    expect(element.style.resize).toBe('both');
    expect(handle.getAttribute('aria-label')).toContain('arrow keys');
  });
  it('exposes severity variants and full-page loader state', () => {
    const button = TestBed.createComponent(PbhButton);
    button.componentInstance.severity = 'danger';
    button.detectChanges();
    expect(button.nativeElement.querySelector('button').dataset.severity).toBe('danger');
    const tag = TestBed.createComponent(PbhTag);
    tag.componentInstance.severity = 'secondary';
    tag.detectChanges();
    expect(tag.nativeElement.querySelector('span').dataset.severity).toBe('secondary');
    const loader = TestBed.createComponent(PbhAppLoader);
    loader.componentInstance.fullPage = true;
    loader.detectChanges();
    expect(loader.nativeElement.querySelector('[role=status].full-page .spinner')).toBeTruthy();
  });
});
