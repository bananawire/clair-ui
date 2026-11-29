import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { getAqiColor, getProgressOffset, formatDelta } from '../../rest/transform/analytics-page.transform';
import { AirStatusIndicatorComponent } from '../air-status-indicator/air-status-indicator.component';

@Component({
  selector: 'app-aqi-gauge-card',
  standalone: true,
  imports: [CommonModule, MatIconModule, TranslatePipe, AirStatusIndicatorComponent],
  template: `
    <div class="kpi-card aqi-card" [class.selected]="isSelected" (click)="cardClick.emit()">
      <div class="kpi-header">
        <span class="kpi-title">{{ 'analytics.aqiGauge.title' | translate }}</span>
        <app-air-status-indicator [value]="numericValue" [labeled]="labeled"></app-air-status-indicator>
      </div>

      <div class="aqi-gauge-container">
        <svg class="aqi-gauge" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="transparent" stroke="#222" stroke-width="8"></circle>
          <circle cx="50" cy="50" r="40" fill="transparent" [attr.stroke]="aqiColor" stroke-width="8"
            stroke-dasharray="251.2" [attr.stroke-dashoffset]="progressOffset" stroke-linecap="round"
            transform="rotate(-90 50 50)"></circle>
        </svg>
        <div class="aqi-value-center">
          <span class="aqi-number">{{ value }}</span>
        </div>
      </div>

      <app-air-status-indicator *ngIf="labeled" class="legend-only" [value]="numericValue" [labeled]="true"
        [showLegend]="true" [showStatus]="false"></app-air-status-indicator>

      <div class="kpi-footer">
        <div class="trend-delta" [class.negative]="!isDeltaPositive">
          <ng-container *ngIf="formattedDelta !== null">
            <mat-icon>{{ isDeltaPositive ? 'trending_up' : 'trending_down' }}</mat-icon>
            <span>{{ formattedDelta }}</span>
          </ng-container>
          <span *ngIf="formattedDelta === null" class="delta-null">{{ 'analytics.metricCard.deltaNull' | translate }}</span>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./aqi-gauge-card.component.css'],
})
export class AqiGaugeCardComponent {
  @Input() value: number | string = '--';
  @Input() category = '';
  @Input() delta: number | null = null;
  @Input() isSelected = false;
  @Output() cardClick = new EventEmitter<void>();

  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router, { optional: true });

  get numericValue(): number | null {
    return typeof this.value === 'number' ? this.value : null;
  }

  /**
   * EXP-03 runs as a 5-second test outside production, so the dashboard always shows the labeled
   * indicator. `?exp03=A` renders the color-only control to capture the test stimulus.
   */
  get labeled(): boolean {
    return this.router?.routerState.snapshot.root.queryParamMap.get('exp03') !== 'A';
  }

  get aqiColor(): string {
    return getAqiColor(typeof this.value === 'number' ? this.value : null);
  }

  get progressOffset(): number {
    return getProgressOffset(typeof this.value === 'number' ? this.value : null);
  }

  get isDeltaPositive(): boolean {
    return this.delta !== null && this.delta >= 0;
  }

  get formattedDelta(): string | null {
    return formatDelta(this.delta);
  }
}
