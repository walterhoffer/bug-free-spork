import { Component, computed, inject, signal } from '@angular/core';
import { InwestycjaStore } from '../../inwestycja.store';
import { symuluj } from '../../logika/symulacja';
import { FORMAT_PIPES } from '../../ui/format.pipes';
import { KalkulatorZakupu } from './kalkulator-zakupu';

/** Liczby boxów w tabeli porównania (wybrana liczba dochodzi, jeśli jej tu nie ma). */
const POROWNANIE = [1, 2, 3, 5, 10, 15, 20];

@Component({
  selector: 'app-symulacja-page',
  imports: [KalkulatorZakupu, ...FORMAT_PIPES],
  templateUrl: './symulacja.page.html',
  styleUrl: './symulacja.page.scss',
})
export class SymulacjaPage {
  protected readonly store = inject(InwestycjaStore);
  protected readonly zal = this.store.dane.symulacja;

  /** Tyle boxów kupiłeś naprawdę. */
  protected readonly twojeBoxy = this.store.dane.resztaBoxow.sztuk;
  protected readonly boxy = signal(this.twojeBoxy);
  /** false: karty sprzedawane raw, bez PSA. */
  protected readonly zGradingiem = signal(true);
  /** true: boxy kupione osobiście w Japonii, bez ZenMarket, wysyłki i odprawy. */
  protected readonly naMiejscu = signal(false);

  private opcje(zGradingiem = this.zGradingiem()) {
    return { zGradingiem, naMiejscu: this.naMiejscu() };
  }

  protected readonly wynik = computed(() =>
    symuluj(this.store.dane, this.boxy(), this.store.spadekCen(), this.opcje()),
  );

  /** Ten sam zakup w drugim wariancie, do porównania w kaflu zysku. */
  protected readonly drugiWariant = computed(() =>
    symuluj(this.store.dane, this.boxy(), this.store.spadekCen(), this.opcje(!this.zGradingiem())),
  );

  protected readonly porownanie = computed(() => {
    const max = this.zal.maxBoxow;
    const liczby = [...new Set([...POROWNANIE, this.boxy()])]
      .filter((n) => n <= max)
      .sort((a, b) => a - b);
    const wiersze = liczby.map((n) =>
      symuluj(this.store.dane, n, this.store.spadekCen(), this.opcje()),
    );
    const najdrozszy = Math.max(...wiersze.map((w) => w.kosztNaKarte));
    return wiersze.map((w) => ({ ...w, pasek: (w.kosztNaKarte / najdrozszy) * 100 }));
  });

  protected readonly opisWariantu = computed(() => {
    const skad = this.naMiejscu()
      ? 'Boxy kupione osobiście w Japonii: bez ZenMarket, wysyłki, odprawy, cła i VAT.'
      : 'Boxy przez ZenMarket, jedna paczka EMS i odprawa.';
    const co = this.zGradingiem()
      ? 'Z każdego boxa 2 karty idą do PSA w jednym zgłoszeniu; zysk to średnia ze wszystkich możliwych ocen.'
      : 'Z każdego boxa 2 karty sprzedajesz od razu, po cenach raw z zakładki „Ceny i karty”.';
    return `${skad} ${co}`;
  });

  protected readonly opisPorownania = computed(() => {
    const stale = [
      ...(this.naMiejscu() ? [] : ['podstawa EMS', 'odprawa']),
      ...(this.zGradingiem() ? ['wysyłka do PSA'] : []),
    ];
    return stale.length
      ? `Część kosztów jest stała (${stale.join(', ')}), więc im więcej boxów, tym taniej wychodzi jedna karta.`
      : 'Wszystkie koszty rosną razem z liczbą boxów, więc koszt jednej karty się nie zmienia.';
  });

  protected ustawBoxy(e: Event): void {
    this.boxy.set(Number((e.target as HTMLInputElement).value));
  }

  protected spadek(e: Event): void {
    this.store.ustawSpadek(Number((e.target as HTMLInputElement).value));
  }

  /** „1 box”, „3 boxy”, „5 boxów”. */
  protected boxow(n: number): string {
    const d = n % 10;
    const s = n % 100;
    if (n === 1) return '1 box';
    if (d >= 2 && d <= 4 && (s < 12 || s > 14)) return `${n} boxy`;
    return `${n} boxów`;
  }
}
