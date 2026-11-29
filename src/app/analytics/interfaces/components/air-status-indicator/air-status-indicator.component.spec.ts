import { readFileSync } from 'node:fs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { AirStatusIndicatorComponent, airStatusLevelFor } from './air-status-indicator.component';

describe('airStatusLevelFor (EXP-03)', () => {
  it('usa los mismos tres niveles que las severidades de alerta y "sin datos"', () => {
    expect(airStatusLevelFor(null)).toBe('noData');
    expect(airStatusLevelFor(undefined)).toBe('noData');
    expect(airStatusLevelFor(0)).toBe('good');
    expect(airStatusLevelFor(50)).toBe('good');
    expect(airStatusLevelFor(51)).toBe('moderate');
    expect(airStatusLevelFor(100)).toBe('moderate');
    expect(airStatusLevelFor(101)).toBe('bad');
  });
});

describe('AirStatusIndicatorComponent (EXP-03)', () => {
  let fixture: ComponentFixture<AirStatusIndicatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AirStatusIndicatorComponent],
      providers: [provideTranslateService({ lang: 'es' })],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('es', JSON.parse(readFileSync('public/analytics/es.json', 'utf8')));
    translate.use('es');
    fixture = TestBed.createComponent(AirStatusIndicatorComponent);
  });

  it('la versión con etiqueta muestra texto, ícono, leyenda y aria-label', () => {
    fixture.componentRef.setInput('value', 72);
    fixture.componentRef.setInput('showLegend', true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="air-status-label"]')?.textContent?.trim()).toBe('Moderado');
    expect(el.querySelector('[data-testid="air-status-indicator"]')?.getAttribute('aria-label')).toBe('Estado del aire: Moderado');
    expect(el.querySelectorAll('[data-testid="air-status-legend"] li').length).toBe(3);
  });

  it('la versión de control solo muestra el color', () => {
    fixture.componentRef.setInput('value', 72);
    fixture.componentRef.setInput('labeled', false);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="air-status-label"]')).toBeNull();
    expect(el.querySelector('[data-testid="air-status-legend"]')).toBeNull();
    expect(el.querySelector('.dot')).not.toBeNull();
  });
});
