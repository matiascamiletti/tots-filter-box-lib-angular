import {
  Component,
  EventEmitter,
  Inject,
  Input,
  OnInit,
  Output,
  ViewChild,
  ViewEncapsulation,
  ChangeDetectionStrategy
} from '@angular/core';
import { MatMenuTrigger } from '@angular/material/menu';
import { TotsFilterBoxConfig } from '../../entities/tots-filter-box-config';
import {
  TotsItemFilter,
  TotsItemSelectedFilter,
} from '../../entities/tots-item-filter';
import {
  TOTS_FILTER_BOX_DEFAULT_CONFIG,
  TotsFilterBoxDefaultConfig,
} from '../../entities/tots-filter-box-default-config';
import { ThemePalette } from '@angular/material/core';
import { TotsFilterValueHelper } from '../../helpers/tots-filter-value.helper';

@Component({
  selector: 'tots-filter-box',
  templateUrl: './tots-filter-box.component.html',
  styleUrls: ['./tots-filter-box.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class TotsFilterBoxComponent implements OnInit {
  @ViewChild('addFilterButton') addFilterButton!: MatMenuTrigger;
  @ViewChild('filterMainButton') filterMainButton!: MatMenuTrigger;

  @Input() config!: TotsFilterBoxConfig;

  @Output() apply = new EventEmitter<Array<TotsItemSelectedFilter>>();

  actives: Array<TotsItemSelectedFilter> = [];
  appliedFilters: TotsItemSelectedFilter[] = [];
  hasChange: boolean = false;

  constructor(
    @Inject(TOTS_FILTER_BOX_DEFAULT_CONFIG)
    protected defaultConfig: TotsFilterBoxDefaultConfig
  ) {}

  ngOnInit() {
    this.initializePresetFilters();
  }

  /**
   * Applies a set of filters dynamically
   * @param filters Array of filters with their values
   * @example
   * applyFilters([
   *   { title: 'Status', value: ['1', '2'] },
   *   { title: 'Price', value: { min: 100, max: 1000 } }
   * ]);
   */
  public applyFilters(filters: Array<{ title: string, value: any }>) {
    const selectedFilters = filters.reduce<TotsItemSelectedFilter[]>((selected, filterToApply) => {
      const configFilter = this.config.filters.find(f => f.title === filterToApply.title);
      if (!configFilter || this.isFilterIncluded(selected, configFilter)) {
        return selected;
      }

      // Update value in configuration
      configFilter.value = filterToApply.value;

      return [...selected, this.createSelectedFilter(configFilter, filterToApply.value)];
    }, []);

    this.commitFilters(selectedFilters);
  }

  private initializePresetFilters() {
    const presetsFilters = (this.config?.filters ?? []).filter(filter => filter.value !== undefined);

    this.actives = presetsFilters.reduce<TotsItemSelectedFilter[]>((selected, filter) => {
      return this.isFilterIncluded(selected, filter)
        ? selected
        : [...selected, this.createSelectedFilter(filter, filter.value)];
    }, []);
    this.appliedFilters = this.cloneFilters(this.getValidFilters(this.actives));
  }

  protected get icon(): string | undefined {
    return this.config.buttonIcon || this.defaultConfig.buttonIcon;
  }
  protected get matButtonDirective(): string {
    return (
      this.config.matButtonDirective ||
      this.defaultConfig.matButtonMaterialDirective!
    );
  }
  protected get matButtonColor(): ThemePalette {
    return this.config.matButtonColor || this.defaultConfig.matButtonColor;
  }
  protected get addFilterButtonCaption(): string {
    return this.config.textAddButton || this.defaultConfig.addButtonCaption!;
  }
  protected get applyFiltersButtonCaption(): string {
    return (
      this.config.textApplyFilters ||
      this.defaultConfig.applyFiltersButtonCaption!
    );
  }
  protected get clearButtonCaption(): string {
    return (
      this.config.textClearButton || this.defaultConfig.clearButtonCaption!
    );
  }
  protected get buttonCaption(): string {
    return this.config.textButton || this.defaultConfig.buttonCaption!;
  }
  protected get menuButtonsColor(): ThemePalette {
    return this.config.menuButtonsColor || this.defaultConfig.menuButtonsColor;
  }

  onApplyFilters() {
    this.commitFilters(this.actives);
    this.filterMainButton.closeMenu();
  }

  /**
   * Indicates if there is something to apply: a filter with a valid value,
   * or applied filters that were removed or emptied
   */
  public get canApplyFilters(): boolean {
    return this.getValidFilters(this.actives).length > 0 || this.appliedFilters.length > 0;
  }

  onClearFilters() {
    this.actives = [];
    this.onApplyFilters();
  }

  onAddFilter(filter: TotsItemFilter): void {
    if (this.filterAlreadyApplied(filter)) {
      return;
    }

    this.hasChange = true;
    this.actives = [...this.actives, this.createSelectedFilter(filter, filter.value)];
    this.addFilterButton.closeMenu();
  }

  filterAlreadyApplied(filter: TotsItemFilter): boolean {
    return this.isFilterIncluded(this.actives, filter);
  }

  onRemoveFilter(index: number) {
    this.hasChange = true;
    this.actives = this.actives.filter((_, activeIndex) => activeIndex !== index);
  }

  onChange() {
    this.hasChange = true;
  }

  /**
   * Each row belongs to its selected filter, not to its position in the list.
   * A discarded draft is replaced by a new object, so its row is rebuilt from the applied value.
   */
  protected trackSelectedFilter(selected: TotsItemSelectedFilter): TotsItemSelectedFilter {
    return selected;
  }

  /**
   * Discards the changes that were not applied
   */
  reset(): void {
    if (!this.hasChange) {
      return;
    }

    this.actives = this.cloneFilters(this.appliedFilters);
    this.hasChange = false;
  }

  /**
   * Keeps only the filters with a value as the applied ones and emits them.
   * The applied and emitted filters are copies, so editing a filter in the panel
   * does not change them until the filters are applied again.
   */
  private commitFilters(filters: TotsItemSelectedFilter[]): void {
    this.actives = this.getValidFilters(filters);
    this.appliedFilters = this.cloneFilters(this.actives);
    this.hasChange = false;
    this.apply.emit(this.cloneFilters(this.appliedFilters));
  }

  private getValidFilters(filters: TotsItemSelectedFilter[]): TotsItemSelectedFilter[] {
    return filters.filter(selected => TotsFilterValueHelper.hasValue(selected.value));
  }

  private cloneFilters(filters: TotsItemSelectedFilter[]): TotsItemSelectedFilter[] {
    return filters.map(selected => ({
      ...selected,
      filter: { ...selected.filter },
      value: TotsFilterValueHelper.clone(selected.value),
    }));
  }

  private createSelectedFilter(filter: TotsItemFilter, value: unknown): TotsItemSelectedFilter {
    return {
      filter: { ...filter }, // Clonamos el filtro para evitar referencias
      conditional: 0,
      value: TotsFilterValueHelper.clone(value),
    };
  }

  /** Only one filter per type is allowed, the title identifies the type */
  private isFilterIncluded(filters: TotsItemSelectedFilter[], filter: TotsItemFilter): boolean {
    return filters.some(selected => selected.filter.title === filter.title);
  }
}
