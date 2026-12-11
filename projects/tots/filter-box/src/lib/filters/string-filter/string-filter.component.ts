import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TotsFilterBaseComponent } from '../tots-filter-base.component';

@Component({
  selector: 'tots-string-filter',
  templateUrl: './string-filter.component.html',
  styleUrls: ['./string-filter.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class StringFilterComponent extends TotsFilterBaseComponent {

}
