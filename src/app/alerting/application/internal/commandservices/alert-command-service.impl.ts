import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AlertCommandService, RecordedAlertAction } from '../../../domain/services/alert-command-service';
import { AlertId } from '../../../domain/model/valueobjects/alert-id.value-object';
import { AlertHttpGateway } from '../../../infrastructure/api/gateways/alert-http.gateway';

@Injectable({ providedIn: 'root' })
export class AlertCommandServiceImpl implements AlertCommandService {
  constructor(private readonly gateway: AlertHttpGateway) {}

  handleRecordAction(alertId: AlertId): Observable<RecordedAlertAction> {
    return this.gateway.recordAlertAction(alertId.value).pipe(
      map((resource) => Object.freeze({
        alertId: resource.alertId,
        secondsSinceEmitted: resource.secondsSinceEmitted,
        recordedAt: resource.recordedAt,
      })),
    );
  }
}
