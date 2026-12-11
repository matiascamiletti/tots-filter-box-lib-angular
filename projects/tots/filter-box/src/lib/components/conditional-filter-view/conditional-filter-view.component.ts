import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { TotsItemSelectedFilter } from '../../entities/tots-item-filter';

@Component({
  selector: 'tots-conditional-filter-view',
  templateUrl: './conditional-filter-view.component.html',
  styleUrls: ['./conditional-filter-view.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ConditionalFilterViewComponent {
  @Input() item!: TotsItemSelectedFilter;
  @Output() change = new EventEmitter<boolean>();

  onChange() {
    this.change.emit(true);
  }
}
