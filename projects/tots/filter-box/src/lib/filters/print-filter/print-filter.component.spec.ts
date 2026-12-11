import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TotsItemSelectedFilter } from '../../entities/tots-item-filter';
import { TotsFilterBoxModule } from '../../filter-box.module';
import { StringFilterComponent } from '../string-filter/string-filter.component';
import { PrintFilterComponent } from './print-filter.component';

@Component({
  selector: 'tots-test-custom-filter',
  template: '<span>custom</span>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class CustomFilterComponent {
  item?: TotsItemSelectedFilter;

  change(): void {}
}

describe('PrintFilterComponent', () => {
  let component: PrintFilterComponent;
  let fixture: ComponentFixture<PrintFilterComponent>;
  let item: TotsItemSelectedFilter;

  // The component of the filter is rendered next to the print filter, not inside it
  const filterElement = (): HTMLElement => fixture.nativeElement.nextElementSibling;

  const input = (): HTMLInputElement => filterElement().querySelector('input')!;

  const createComponent = (filterComponent: unknown): void => {
    item = {
      filter: { title: 'Status', component: filterComponent },
      conditional: 0,
      value: 'Suspended',
    };
    fixture = TestBed.createComponent(PrintFilterComponent);
    component = fixture.componentInstance;
    component.item = item;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TotsFilterBoxModule],
      declarations: [CustomFilterComponent],
    }).compileComponents();
  });

  // As the root of the fixture, the print filter leaves its sibling in the document when destroyed
  afterEach(() => filterElement()?.remove());

  it('renders the component of the filter with the value of the item', () => {
    createComponent(StringFilterComponent);

    expect(filterElement().tagName.toLowerCase()).toBe('tots-string-filter');
    expect(input().value).toBe('Suspended');
  });

  it('renders a custom filter that does not expose a change output', () => {
    createComponent(CustomFilterComponent);

    expect(filterElement().textContent).toBe('custom');
  });

  it('emits a change when the value of the filter changes', () => {
    createComponent(StringFilterComponent);
    const changes: Array<boolean> = [];
    component.change.subscribe(change => changes.push(change));

    input().value = 'Active';
    input().dispatchEvent(new Event('input'));

    expect(item.value).toBe('Active');
    expect(changes).toEqual([true]);
  });
});
