import { Component, EventEmitter, Input, OnInit, Output, ViewContainerRef, ChangeDetectionStrategy } from '@angular/core';
import { TotsItemSelectedFilter } from '../../entities/tots-item-filter';
import { TotsFilterBaseComponent } from '../tots-filter-base.component';

@Component({
  selector: 'tots-print-filter',
  templateUrl: './print-filter.component.html',
  styleUrls: ['./print-filter.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class PrintFilterComponent implements OnInit {

  @Input() item!: TotsItemSelectedFilter;
  @Output() change = new EventEmitter<boolean>();

  constructor(
    protected viewContainerRef: ViewContainerRef
  ) { }

  ngOnInit(): void {
    const view = this.viewContainerRef.createComponent<Partial<TotsFilterBaseComponent>>(this.item.filter.component);
    view.instance.item = this.item;
    // Custom filters are not required to extend the base component nor to expose a change output
    if (typeof view.instance.change?.subscribe === 'function') {
      view.instance.change.subscribe(() => this.change.emit(true));
    }
  }
}
