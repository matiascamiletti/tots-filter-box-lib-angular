import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TotsItemSelectedFilter } from '../../entities/tots-item-filter';
import { TotsFilterBoxModule } from '../../filter-box.module';
import { MultiSelectFilterComponent } from './multi-select-filter.component';

const OWED = { id: 1, label: 'Owed' };
const SETTLED = { id: 2, label: 'Settled' };

describe('MultiSelectFilterComponent', () => {
  let component: MultiSelectFilterComponent;
  let fixture: ComponentFixture<MultiSelectFilterComponent>;

  const createComponent = (allowMultiple: boolean, value?: unknown): void => {
    const item: TotsItemSelectedFilter = {
      filter: {
        title: 'Free shipping',
        component: MultiSelectFilterComponent,
        extra: { allowMultiple, options: [OWED, SETTLED] },
      },
      conditional: 0,
      value,
    };
    fixture = TestBed.createComponent(MultiSelectFilterComponent);
    component = fixture.componentInstance;
    component.item = item;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TotsFilterBoxModule],
    }).compileComponents();
  });

  it('should create', () => {
    createComponent(true);

    expect(component).toBeTruthy();
    expect(component.printSelected()).toBe('None');
  });

  it('restores a multiple selection from the item value', () => {
    createComponent(true, [OWED, SETTLED]);

    expect(component.configSearchMenu!.selecteds).toEqual([OWED, SETTLED]);
    expect(component.printSelected()).toBe('Owed, Settled');
  });

  it('restores a single selection from the item value', () => {
    createComponent(false, OWED);

    expect(component.configSearchMenu!.selecteds).toEqual([]);
    expect(component.printSelected()).toBe('Owed');
  });
});
