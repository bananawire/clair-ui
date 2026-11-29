import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { AlertId } from '../model/valueobjects/alert-id.value-object';

export type RecordedAlertAction = Readonly<{
  alertId: string;
  secondsSinceEmitted: number;
  recordedAt: string;
}>;

/** Write side of alerting: the account confirms it followed a recommendation (EXP-01). */
export interface AlertCommandService {
  handleRecordAction(alertId: AlertId): Observable<RecordedAlertAction>;
}

export const ALERT_COMMAND_SERVICE = new InjectionToken<AlertCommandService>('AlertCommandService');
