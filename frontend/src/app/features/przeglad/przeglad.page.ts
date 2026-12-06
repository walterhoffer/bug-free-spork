import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { POKEMONY } from '../../data/typy';
import { InwestycjaStore } from '../../inwestycja.store';
import { naPln } from '../../logika/pieniadze';
import { policzOceny } from '../../logika/prawdopodobienstwo';
import { NAZWA_POKEMONA } from '../../ui/etykiety';
import { FORMAT_PIPES } from '../../ui/format.pipes';
import { RozkladZysku } from '../../ui/rozklad-zysku';

type StanEtapu = 'zrobione' | 'teraz' | 'potem';

@Component({
  selector: 'app-przeglad-page',
  imports: [RouterLink, RozkladZysku, ...FORMAT_PIPES],
  templateUrl: './przeglad.page.html',
  styleUrl: './przeglad.page.scss',
})
export class PrzegladPage {
  protected readonly store = inject(InwestycjaStore);
  protected readonly a = this.store.analiza;
  protected readonly liczbaKart = this.store.dane.karty.length;

  protected readonly galeria = computed(() => {
    const { dane } = this.store;
    return POKEMONY.map((p) => {
      const karty = dane.karty.filter((k) => k.pokemon === p);
      return {
        pokemon: p,
        nazwa: NAZWA_POKEMONA[p],
        numer: karty[0]?.numer ?? '',
        sztuk: karty.length,
        obrazek: dane.obrazki[p],
        cena10: naPln(dane.ceny[p][10], dane.kursy),
        szansa10: this.store.szanse()[p][10],
        oceny: karty.map((k) => this.store.oceny()[k.id]),
      };
    });
  });

  /** Zysk jako ułamek wkładu (ROI). */
  protected roi(zysk: number): number {
    return zysk / this.store.koszty().razem;
  }

  /** Zysk przy ocenach wybranych w Scenariuszach (domyślnie same PSA 10). */
  protected readonly zysk = computed(() => this.store.scenariusz().zysk);

  /** Np. „6 × PSA 10” albo „4 × PSA 10, 2 × PSA 9”. */
  protected readonly opisOcen = computed(() => {
    const l = policzOceny(this.store.oceny());
    return (
      [
        [l.n10, 10],
        [l.n9, 9],
        [l.n8, 8],
      ] as const
    )
      .filter(([n]) => n > 0)
      .map(([n, o]) => `${n} × PSA ${o}`)
      .join(', ');
  });

  protected readonly przewagaGradingu = computed(() => this.zysk() - this.a().bezGradingu.zysk);

  protected readonly etapy = computed(() => {
    const { karty, koszty } = this.store.dane;
    const zakupZaplacony = koszty.filter((k) => k.etap === 'zakup').every((k) => k.status === 'zaplacone');
    const zrobione = [
      zakupZaplacony,
      karty.every((k) => k.status !== 'w-drodze'),
      karty.every((k) => k.status === 'oceniona' || k.status === 'sprzedana'),
      karty.every((k) => k.status === 'sprzedana'),
    ];
    const nazwy = ['Zakup w ZenMarket', 'Wysyłka z Japonii', 'Grading w PSA', 'Sprzedaż'];
    const teraz = zrobione.indexOf(false);
    return nazwy.map((nazwa, i) => ({
      nazwa,
      stan: (zrobione[i] ? 'zrobione' : i === teraz ? 'teraz' : 'potem') as StanEtapu,
    }));
  });
}
