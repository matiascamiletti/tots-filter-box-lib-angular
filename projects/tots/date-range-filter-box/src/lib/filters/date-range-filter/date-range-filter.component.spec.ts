import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TotsItemSelectedFilter } from '@tots/filter-box';
import * as moment from 'moment';

import { TotsDateRangeFilterBoxModule } from '../../date-range-filter-box.module';
import { TotsDateRangeFilterComponent } from './date-range-filter.component';

describe('TotsDateRangeFilterComponent', () => {
  let component: TotsDateRangeFilterComponent;
  let fixture: ComponentFixture<TotsDateRangeFilterComponent>;
  let item: TotsItemSelectedFilter;
  let changes: number;

  const createComponent = (value?: unknown): void => {
    item = {
      filter: { title: 'Date Created', component: TotsDateRangeFilterComponent },
      conditional: 0,
      value,
    };
    fixture = TestBed.createComponent(TotsDateRangeFilterComponent);
    component = fixture.componentInstance;
    component.item = item;
    changes = 0;
    component.change.subscribe(() => changes++);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TotsDateRangeFilterBoxModule],
    }).compileComponents();
  });

  it('starts without value', () => {
    createComponent();

    expect(item.value).toBeUndefined();
    expect(changes).toBe(0);
  });

  it('sets the full days as value when both dates are selected', () => {
    createComponent();

    component.range.setValue({ start: moment('2025-10-01'), end: moment('2025-10-16') });

    expect(item.value.min.isSame(moment('2025-10-01').startOf('day'))).toBeTrue();
    expect(item.value.max.isSame(moment('2025-10-16').endOf('day'))).toBeTrue();
    expect(changes).toBeGreaterThan(0);
  });

  it('has no value while only the start date is selected', () => {
    createComponent();

    component.range.setValue({ start: moment('2025-10-01'), end: null });

    expect(item.value).toBeUndefined();
  });

  it('removes the value when the dates are cleared', () => {
    createComponent({ min: moment('2025-10-01').startOf('day'), max: moment('2025-10-16').endOf('day') });

    component.range.setValue({ start: null, end: null });

    expect(item.value).toBeUndefined();
    expect(changes).toBeGreaterThan(0);
  });

  it('shows the dates of a value that was already applied', () => {
    createComponent({ min: moment('2025-10-01').startOf('day'), max: moment('2025-10-16').endOf('day') });

    expect(moment(component.range.value.start).isSame('2025-10-01', 'day')).toBeTrue();
    expect(moment(component.range.value.end).isSame('2025-10-16', 'day')).toBeTrue();
    expect(changes).toBe(0);
  });
});
