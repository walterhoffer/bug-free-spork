import { Component, computed, inject, signal } from '@angular/core';
import { InwestycjaStore } from '../../inwestycja.store';
import { symuluj } from '../../logika/symulacja';
import { FORMAT_PIPES } from '../../ui/format.pipes';

/** Liczby boxów w tabeli porównania (wybrana liczba dochodzi, jeśli jej tu nie ma). */
const POROWNANIE = [1, 2, 3, 5, 10, 15, 20];

@Component({
  selector: 'app-symulacja-page',
  imports: [...FORMAT_PIPES],
  templateUrl: './symulacja.page.html',
  styleUrl: './symulacja.page.scss',
})
export class SymulacjaPage {
  protected readonly store = inject(InwestycjaStore);
  protected readonly zal = this.store.dane.symulacja;

  /** Tyle boxów kupiłeś naprawdę. */
  protected readonly twojeBoxy = this.store.dane.resztaBoxow.sztuk;
  protected readonly boxy = signal(this.twojeBoxy);

  protected readonly wynik = computed(() =>
    symuluj(this.store.dane, this.boxy(), this.store.spadekCen()),
  );

  protected readonly porownanie = computed(() => {
    const max = this.zal.maxBoxow;
    const liczby = [...new Set([...POROWNANIE, this.boxy()])]
      .filter((n) => n <= max)
      .sort((a, b) => a - b);
    const wiersze = liczby.map((n) => symuluj(this.store.dane, n, this.store.spadekCen()));
    const najdrozszy = Math.max(...wiersze.map((w) => w.kosztNaSlab));
    return wiersze.map((w) => ({ ...w, pasek: (w.kosztNaSlab / najdrozszy) * 100 }));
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
