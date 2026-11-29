import { Observable } from 'rxjs';
import { AlertPageResource } from '../../../interfaces/rest/resources/alert-page.resource';
import { DailyAlertSummaryResource } from '../../../interfaces/rest/resources/daily-alert-summary.resource';
import { AlertActionResource } from '../../../interfaces/rest/resources/alert-action.resource';

export interface AlertGateway {
  getAlerts(page: number, size: number, status?: string[]): Observable<AlertPageResource>;
  getAlertsByDevice(deviceId: string, page: number, size: number, status?: string[]): Observable<AlertPageResource>;
  getAlertsBySpace(spaceId: string, page: number, size: number, status?: string[]): Observable<AlertPageResource>;
  getCurrentUserDailyAlertSummary(days: number): Observable<DailyAlertSummaryResource[]>;
  getDailyAlertSummary(spaceId: string, days: number): Observable<DailyAlertSummaryResource[]>;
  recordAlertAction(alertId: string): Observable<AlertActionResource>;
}
