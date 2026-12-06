import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('renders the header', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('header h1')?.textContent).toContain('Umbreon & Espeon');
  });

  it('renders six tabs', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const tabs = [...(fixture.nativeElement as HTMLElement).querySelectorAll('nav a')].map((a) =>
      (a.querySelector('.pelna') ?? a).textContent?.trim(),
    );
    expect(tabs).toEqual([
      'Przegląd',
      'Koszty',
      'Scenariusze',
      'Symulacja',
      'Wyjazd do Tokio',
      'Ceny i karty',
    ]);
  });
});
