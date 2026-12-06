import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { InwestycjaStore } from '../../inwestycja.store';
import { PrzegladPage } from './przeglad.page';

describe('PrzegladPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PrzegladPage], providers: [provideRouter([])] });
    TestBed.inject(InwestycjaStore).resetuj();
  });

  it('follows the grades chosen in scenarios', async () => {
    const fixture = TestBed.createComponent(PrzegladPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const zysk = () => el.querySelector('.hero__zysk')!.textContent!.trim();

    expect(el.textContent).toContain('6 × PSA 10');
    const przed = zysk();

    TestBed.inject(InwestycjaStore).ustawOcene('U1', 9);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(el.textContent).toContain('5 × PSA 10, 1 × PSA 9');
    expect(zysk()).not.toBe(przed);
    expect(el.querySelectorAll('.rozklad__slot--wybrany')).toHaveLength(1);
  });
});
