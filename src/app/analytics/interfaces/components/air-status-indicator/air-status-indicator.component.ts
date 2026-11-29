import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';

export type AirStatusLevel = 'good' | 'moderate' | 'bad' | 'noData';

type LevelStyle = Readonly<{ color: string; icon: string }>;

/** Same levels as the alert severities: LOW = good, WARNING = moderate, CRITICAL = bad. */
export const AIR_STATUS_LEVELS: Readonly<Record<AirStatusLevel, LevelStyle>> = Object.freeze({
  good: { color: '#10b981', icon: 'check_circle' },
  moderate: { color: '#f59e0b', icon: 'error' },
  bad: { color: '#ef4444', icon: 'warning' },
  noData: { color: '#6b7280', icon: 'schedule' },
});

export const airStatusLevelFor = (aqi: number | null | undefined): AirStatusLevel => {
  if (aqi === null || aqi === undefined || Number.isNaN(aqi)) return 'noData';
  if (aqi <= 50) return 'good';
  if (aqi <= 100) return 'moderate';
  return 'bad';
};

/**
 * Air status traffic light (TB-WA-US-02, EXP-03). The labeled version adds an icon, a text label
 * and a legend to the color, so the state does not depend on color alone. The color-only version
 * exists to produce the control stimulus of the 5-second test.
 */
@Component({
  selector: 'app-air-status-indicator',
  standalone: true,
  imports: [CommonModule, MatIconModule, TranslatePipe],
  template: `
    <span class="status-indicator" role="status" data-testid="air-status-indicator" *ngIf="showStatus"
      [attr.data-level]="level"
      [attr.aria-label]="('analytics.statusIndicator.aria' | translate) + ': ' + ('analytics.statusIndicator.' + level | translate)">
      <span class="dot" [style.background-color]="style.color" aria-hidden="true"></span>
      <ng-container *ngIf="labeled">
        <mat-icon class="level-icon" [style.color]="style.color" aria-hidden="true">{{ style.icon }}</mat-icon>
        <span class="level-label" data-testid="air-status-label">{{ 'analytics.statusIndicator.' + level | translate }}</span>
      </ng-container>
    </span>
    <ul class="legend" *ngIf="labeled && showLegend" data-testid="air-status-legend"
      [attr.aria-label]="'analytics.statusIndicator.legendTitle' | translate">
      <li *ngFor="let item of legend">
        <mat-icon [style.color]="levels[item].color" aria-hidden="true">{{ levels[item].icon }}</mat-icon>
        <span>{{ 'analytics.statusIndicator.' + item | translate }}</span>
        <span class="range">{{ 'analytics.statusIndicator.range.' + item | translate }}</span>
      </li>
    </ul>
  `,
  styles: [`
    :host { display: inline-flex; flex-direction: column; gap: 8px; }
    .status-indicator { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 0.8rem; }
    .dot { width: 14px; height: 14px; border-radius: 50%; display: inline-block; }
    .level-icon { font-size: 18px; width: 18px; height: 18px; }
    .level-label { color: var(--clair-text); text-transform: uppercase; letter-spacing: 0.04em; }
    .legend { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 0.7rem; color: var(--clair-text-secondary); }
    .legend li { display: inline-flex; align-items: center; gap: 4px; }
    .legend mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .range { opacity: 0.75; }
  `],
})
export class AirStatusIndicatorComponent {
  @Input() value: number | null = null;
  @Input() labeled = true;
  @Input() showLegend = false;
  /** False renders only the legend, for a second instance placed under the gauge. */
  @Input() showStatus = true;

  readonly levels = AIR_STATUS_LEVELS;
  readonly legend: readonly AirStatusLevel[] = ['good', 'moderate', 'bad'];

  get level(): AirStatusLevel {
    return airStatusLevelFor(this.value);
  }

  get style(): LevelStyle {
    return AIR_STATUS_LEVELS[this.level];
  }
}
