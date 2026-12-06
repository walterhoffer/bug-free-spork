import { Component, computed, inject, signal } from '@angular/core';
import { InwestycjaStore } from '../../inwestycja.store';
import { porownajZakup } from '../../logika/oszczednosc';
import { FORMAT_PIPES } from '../../ui/format.pipes';

/** Ile oszczędzasz, kupując towar osobiście w Japonii zamiast przez ZenMarket z wysyłką. */
@Component({
  selector: 'app-kalkulator-zakupu',
  imports: [...FORMAT_PIPES],
  templateUrl: './kalkulator-zakupu.html',
  styleUrl: './kalkulator-zakupu.scss',
})
export class KalkulatorZakupu {
  private readonly store = inject(InwestycjaStore);
  protected readonly zal = this.store.dane.symulacja;

  protected readonly wartosc = signal(3000);
  /** null: waga szacowana z wartości towaru. */
  protected readonly waga = signal<number | null>(null);
  protected readonly kosztPodrozy = signal(0);
  protected readonly doliczCloIVat = signal(false);

  protected readonly wynik = computed(() =>
    porownajZakup(this.store.dane, {
      wartosc: this.wartosc(),
      wagaKg: this.waga() ?? undefined,
      doliczCloIVat: this.doliczCloIVat(),
      kosztPodrozy: this.kosztPodrozy(),
    }),
  );

  protected liczba(e: Event): number | null {
    const tekst = (e.target as HTMLInputElement).value.replace(',', '.').trim();
    const n = Number(tekst);
    return tekst === '' || !Number.isFinite(n) || n < 0 ? null : n;
  }

  protected ustawWartosc(e: Event): void {
    this.wartosc.set(this.liczba(e) ?? 0);
  }

  protected ustawWage(e: Event): void {
    const n = this.liczba(e);
    this.waga.set(n && n > 0 ? n : null);
  }

  protected ustawPodroz(e: Event): void {
    this.kosztPodrozy.set(this.liczba(e) ?? 0);
  }

  protected ustawCloIVat(e: Event): void {
    this.doliczCloIVat.set((e.target as HTMLInputElement).checked);
  }
}
