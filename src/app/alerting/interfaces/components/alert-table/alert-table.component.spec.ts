import { readFileSync } from 'node:fs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { AlertTableComponent } from './alert-table.component';
import { Alert } from '../../../domain/services/alert-query-service';
import { alertResponseResourceToDomain } from '../../rest/transform/alert.transform';
import { AlertResponseResource } from '../../rest/resources/alert-response.resource';

const resource = (overrides: Partial<AlertResponseResource> = {}): AlertResponseResource => ({
  id: '11111111-2222-3333-4444-555555555555',
  deviceId: 'device-1',
  spaceId: null,
  spaceName: 'Sala',
  deviceName: 'Sensor sala',
  metric: 'CO2',
  metricLabel: 'CO2',
  metricUnit: 'ppm',
  thresholdValue: 1000,
  actualValue: 1350,
  message: 'CO2 alto',
  status: 'ACTIVE',
  severity: 'WARNING',
  occurredAt: '2026-11-25T14:00:00Z',
  resolvedAt: null,
  createdAt: '2026-11-25T14:00:00Z',
  ...overrides,
});

describe('AlertTableComponent (EXP-01)', () => {
  let fixture: ComponentFixture<AlertTableComponent>;

  const render = (alerts: Alert[]) => {
    fixture.componentRef.setInput('alerts', alerts);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertTableComponent],
      providers: [provideTranslateService({ lang: 'es' })],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('es', JSON.parse(readFileSync('public/alerting/es.json', 'utf8')));
    translate.use('es');
    fixture = TestBed.createComponent(AlertTableComponent);
  });

  it('no muestra recomendación a la variante de control', () => {
    const el = render([alertResponseResourceToDomain(resource())]);

    expect(el.querySelector('[data-testid="alert-recommendation"]')).toBeNull();
  });

  it('muestra la recomendación y el botón "Ya lo hice" a la variante B', () => {
    const alert = alertResponseResourceToDomain(resource({
      recommendation: 'CO₂ elevado: abre ventanas o enciende la ventilación por 10 minutos.',
    }));
    const emitted: Alert[] = [];
    fixture.componentInstance.actionDone.subscribe((a) => emitted.push(a));

    const el = render([alert]);
    const row = el.querySelector('[data-testid="alert-recommendation"]');
    const button = el.querySelector('[data-testid="alert-action-button"]') as HTMLButtonElement;

    expect(row?.textContent).toContain('abre ventanas');
    expect(button.textContent?.trim()).toBe('Ya lo hice');
    button.click();
    expect(emitted).toEqual([alert]);
  });

  it('reemplaza el botón por la hora cuando la acción ya está registrada', () => {
    const el = render([alertResponseResourceToDomain(resource({
      recommendation: 'Ventila 10 minutos.',
      actionRecordedAt: '2026-11-25T14:07:00Z',
    }))]);

    expect(el.querySelector('[data-testid="alert-action-button"]')).toBeNull();
    expect(el.querySelector('[data-testid="alert-action-recorded"]')?.textContent).toContain('Acción registrada');
  });

  it('desactiva el botón mientras la petición está en curso', () => {
    fixture.componentRef.setInput('pendingActionIds', new Set(['11111111-2222-3333-4444-555555555555']));
    const el = render([alertResponseResourceToDomain(resource({ recommendation: 'Ventila 10 minutos.' }))]);

    expect((el.querySelector('[data-testid="alert-action-button"]') as HTMLButtonElement).disabled).toBe(true);
  });
});
