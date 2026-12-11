import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { TotsFilterBaseComponent } from '@tots/filter-box';
import moment from 'moment';

@Component({
  selector: 'tots-date-range-filter',
  templateUrl: './date-range-filter.component.html',
  styleUrls: ['./date-range-filter.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class TotsDateRangeFilterComponent extends TotsFilterBaseComponent implements OnInit {
  range = new UntypedFormGroup({
    start: new UntypedFormControl(),
    end: new UntypedFormControl()
  });

  override ngOnInit(): void {
    this.initializeRange();
    this.loadInput();
  }

  private initializeRange() {
    if (this.item.value) {
      this.range.patchValue({
        start: this.item.value.min?.toDate(),
        end: this.item.value.max?.toDate()
      }, { emitEvent: false });
    }
  }

  /*getItemValue(): any {
      return TotsTableHelper.getItemValueByKey(this.item, this.column.field_key);
  }*/

  override loadInput() {
    this.range.valueChanges.subscribe(val => {
      // An incomplete or cleared range is not a value, the previous one must not stay applied
      this.item.value = val.start && val.end
        ? { min: moment(val.start).startOf('day'), max: moment(val.end).endOf('day') }
        : undefined;
      this.onChange();
    });
  }
}
