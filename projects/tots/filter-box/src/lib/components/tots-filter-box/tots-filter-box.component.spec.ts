import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TotsFilterBoxConfig } from '../../entities/tots-filter-box-config';
import { TotsItemFilter, TotsItemSelectedFilter } from '../../entities/tots-item-filter';
import { TotsFilterBoxModule } from '../../filter-box.module';
import { BetweenNumberFilterComponent } from '../../filters/between-number-filter/between-number-filter.component';
import { StringFilterComponent } from '../../filters/string-filter/string-filter.component';
import { TotsFilterBoxComponent } from './tots-filter-box.component';

const ACCOUNT_TYPE = 'Account Type';
const DATE_CREATED = 'Date Created';
const STATUS = 'Status';
const PRICE = 'Price';

describe('TotsFilterBoxComponent', () => {
  let component: TotsFilterBoxComponent;
  let fixture: ComponentFixture<TotsFilterBoxComponent>;
  let emitted: Array<Array<TotsItemSelectedFilter>>;

  const buildConfig = (): TotsFilterBoxConfig => {
    const config = new TotsFilterBoxConfig();
    config.filters = [
      { id: 'account.type', title: ACCOUNT_TYPE, component: StringFilterComponent },
      { id: 'created_at', title: DATE_CREATED, component: StringFilterComponent },
      { id: 'status', title: STATUS, component: StringFilterComponent },
      { id: 'price', title: PRICE, component: BetweenNumberFilterComponent },
    ];
    return config;
  };

  const createComponent = (config: TotsFilterBoxConfig = buildConfig()): void => {
    fixture = TestBed.createComponent(TotsFilterBoxComponent);
    component = fixture.componentInstance;
    component.config = config;
    emitted = [];
    component.apply.subscribe(filters => emitted.push(filters));
    fixture.detectChanges();
  };

  const filterByTitle = (title: string): TotsItemFilter =>
    component.config.filters.find(filter => filter.title === title)!;

  const openMenu = (): void => {
    component.filterMainButton.openMenu();
    fixture.detectChanges();
  };

  const closeMenu = (): void => {
    component.filterMainButton.closeMenu();
    fixture.detectChanges();
  };

  const addFilter = (title: string): void => {
    component.onAddFilter(filterByTitle(title));
    fixture.detectChanges();
  };

  const rows = (): Array<HTMLElement> =>
    Array.from(document.querySelectorAll<HTMLElement>('.filters-menu .filter'));

  const rowTitles = (): Array<string> =>
    rows().map(row => row.querySelector('.filter-selected')!.textContent!.trim());

  const rowInputs = (): Array<HTMLInputElement> =>
    rows().map(row => row.querySelector<HTMLInputElement>('input')!);

  const typeInRow = (index: number, text: string): void => {
    const input = rowInputs()[index];
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  const titlesOf = (filters: Array<TotsItemSelectedFilter>): Array<string> =>
    filters.map(selected => selected.filter.title);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TotsFilterBoxModule],
    }).compileComponents();
  });

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  describe('empty filters', () => {
    it('does not emit a filter without value, wherever it sits in the list', () => {
      createComponent();
      openMenu();
      addFilter(ACCOUNT_TYPE);
      addFilter(DATE_CREATED);
      addFilter(STATUS);
      typeInRow(0, 'Business');
      typeInRow(2, 'Suspended');

      component.onApplyFilters();

      expect(emitted.length).toBe(1);
      expect(titlesOf(emitted[0])).toEqual([ACCOUNT_TYPE, STATUS]);
      expect(emitted[0].map(selected => selected.value)).toEqual(['Business', 'Suspended']);
    });

    it('removes filters without value from the panel once the filters are applied', () => {
      createComponent();
      openMenu();
      addFilter(ACCOUNT_TYPE);
      addFilter(DATE_CREATED);
      addFilter(STATUS);
      typeInRow(0, 'Business');
      typeInRow(2, 'Suspended');

      component.onApplyFilters();
      fixture.detectChanges();
      openMenu();

      expect(titlesOf(component.actives)).toEqual([ACCOUNT_TYPE, STATUS]);
      expect(component.appliedFilters.length).toBe(2);
      expect(rowTitles()).toEqual([ACCOUNT_TYPE, STATUS]);
      expect(rowInputs().map(input => input.value)).toEqual(['Business', 'Suspended']);
    });

    it('treats blank text and an empty range as no value', () => {
      createComponent();
      openMenu();
      addFilter(STATUS);
      addFilter(PRICE);
      typeInRow(0, '   ');

      expect(component.canApplyFilters).toBeFalse();
    });

    it('does not emit an empty range next to a filter with value', () => {
      createComponent();
      openMenu();
      addFilter(PRICE);
      addFilter(STATUS);
      typeInRow(1, 'Suspended');

      component.onApplyFilters();

      expect(titlesOf(emitted[0])).toEqual([STATUS]);
      expect(titlesOf(component.actives)).toEqual([STATUS]);
    });

    it('cannot apply while no filter has a value and nothing is applied', () => {
      createComponent();
      openMenu();
      addFilter(DATE_CREATED);

      expect(component.canApplyFilters).toBeFalse();
    });

    it('does not count a preset without value as applied', () => {
      const config = buildConfig();
      config.filters = config.filters.map(filter =>
        filter.title === STATUS ? { ...filter, value: '' } : filter
      );

      createComponent(config);

      expect(component.appliedFilters.length).toBe(0);
    });
  });

  describe('one filter per type', () => {
    it('does not add the same filter twice', () => {
      createComponent();
      openMenu();

      addFilter(DATE_CREATED);
      addFilter(DATE_CREATED);

      expect(titlesOf(component.actives)).toEqual([DATE_CREATED]);
    });

    it('disables the option of a filter that is already in the list', () => {
      createComponent();
      openMenu();
      addFilter(DATE_CREATED);

      expect(component.filterAlreadyApplied(filterByTitle(DATE_CREATED))).toBeTrue();
      expect(component.filterAlreadyApplied(filterByTitle(STATUS))).toBeFalse();
    });

    it('keeps only the first entry per filter when filters are applied programmatically', () => {
      createComponent();

      component.applyFilters([
        { title: STATUS, value: 'Active' },
        { title: STATUS, value: 'Suspended' },
        { title: ACCOUNT_TYPE, value: 'Business' },
      ]);

      expect(titlesOf(component.actives)).toEqual([STATUS, ACCOUNT_TYPE]);
      expect(emitted[0].map(selected => selected.value)).toEqual(['Active', 'Business']);
    });

    it('skips empty and unknown filters when filters are applied programmatically', () => {
      createComponent();

      component.applyFilters([
        { title: STATUS, value: 'Active' },
        { title: DATE_CREATED, value: undefined },
        { title: 'Unknown', value: 'x' },
      ]);

      expect(titlesOf(emitted[0])).toEqual([STATUS]);
      expect(titlesOf(component.actives)).toEqual([STATUS]);
      expect(component.appliedFilters.length).toBe(1);
    });
  });

  describe('order of the filters', () => {
    it('keeps each value next to its own filter after removing one from the middle', () => {
      createComponent();
      openMenu();
      addFilter(ACCOUNT_TYPE);
      addFilter(DATE_CREATED);
      addFilter(STATUS);
      typeInRow(0, 'Business');
      typeInRow(1, '2025-10-16');
      typeInRow(2, 'Suspended');

      component.onRemoveFilter(1);
      fixture.detectChanges();

      expect(rowTitles()).toEqual([ACCOUNT_TYPE, STATUS]);
      expect(rowInputs().map(input => input.value)).toEqual(['Business', 'Suspended']);
    });

    it('applies the value typed in a filter that was added after another one was removed', () => {
      createComponent();
      openMenu();
      addFilter(ACCOUNT_TYPE);
      addFilter(DATE_CREATED);
      component.onRemoveFilter(0);
      fixture.detectChanges();
      addFilter(STATUS);
      typeInRow(0, '2025-10-16');
      typeInRow(1, 'Suspended');

      component.onApplyFilters();

      expect(titlesOf(emitted[0])).toEqual([DATE_CREATED, STATUS]);
      expect(emitted[0].map(selected => selected.value)).toEqual(['2025-10-16', 'Suspended']);
    });
  });

  describe('removing filters', () => {
    it('lets the user apply after removing the last applied filter', () => {
      createComponent();
      openMenu();
      addFilter(STATUS);
      typeInRow(0, 'Suspended');
      component.onApplyFilters();
      fixture.detectChanges();
      openMenu();

      component.onRemoveFilter(0);
      fixture.detectChanges();

      expect(component.canApplyFilters).toBeTrue();

      component.onApplyFilters();

      expect(emitted[emitted.length - 1]).toEqual([]);
      expect(component.appliedFilters.length).toBe(0);
    });

    it('emits an empty list when the filters are cleared', () => {
      createComponent();
      openMenu();
      addFilter(STATUS);
      typeInRow(0, 'Suspended');
      component.onApplyFilters();
      fixture.detectChanges();
      openMenu();

      component.onClearFilters();

      expect(emitted[emitted.length - 1]).toEqual([]);
      expect(component.actives).toEqual([]);
      expect(component.appliedFilters).toEqual([]);
    });
  });

  describe('closing without applying', () => {
    it('discards a value changed after the last apply', () => {
      createComponent();
      openMenu();
      addFilter(STATUS);
      typeInRow(0, 'Suspended');
      component.onApplyFilters();
      fixture.detectChanges();

      openMenu();
      typeInRow(0, 'Active');
      closeMenu();
      openMenu();

      expect(component.appliedFilters.map(selected => selected.value)).toEqual(['Suspended']);
      expect(rowInputs().map(input => input.value)).toEqual(['Suspended']);
    });

    it('keeps the rows as they are when nothing changed', () => {
      createComponent();
      openMenu();
      addFilter(STATUS);
      typeInRow(0, 'Suspended');
      component.onApplyFilters();
      fixture.detectChanges();
      const applied = component.actives[0];

      openMenu();
      closeMenu();

      expect(component.actives[0]).toBe(applied);
    });

    it('does not let options selected later change the filters that were already emitted', () => {
      createComponent();
      openMenu();
      addFilter(STATUS);
      const selection = [{ id: 1, label: 'Active' }];
      component.actives[0].value = selection;
      component.onApplyFilters();

      selection.push({ id: 2, label: 'Suspended' });

      expect(emitted[0][0].value).toEqual([{ id: 1, label: 'Active' }]);
      expect(component.appliedFilters[0].value).toEqual([{ id: 1, label: 'Active' }]);
    });

    it('discards filters that were added but never applied', () => {
      createComponent();
      openMenu();
      addFilter(STATUS);
      typeInRow(0, 'Suspended');
      component.onApplyFilters();
      fixture.detectChanges();

      openMenu();
      addFilter(DATE_CREATED);
      closeMenu();
      openMenu();

      expect(rowTitles()).toEqual([STATUS]);
    });

    it('does not let later edits change the filters that were already emitted', () => {
      createComponent();
      openMenu();
      addFilter(PRICE);
      const [min, max] = Array.from(rows()[0].querySelectorAll<HTMLInputElement>('input'));
      min.value = '10';
      min.dispatchEvent(new Event('input'));
      max.value = '20';
      max.dispatchEvent(new Event('input'));
      component.onApplyFilters();
      fixture.detectChanges();

      openMenu();
      const [minAgain] = Array.from(rows()[0].querySelectorAll<HTMLInputElement>('input'));
      minAgain.value = '99';
      minAgain.dispatchEvent(new Event('input'));

      expect(emitted[0][0].value).toEqual({ min: '10', max: '20' });
      expect(component.appliedFilters[0].value).toEqual({ min: '10', max: '20' });
    });
  });
});
