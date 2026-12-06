import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { POKEMONY } from '../../data/typy';
import { InwestycjaStore } from '../../inwestycja.store';
import { naPln } from '../../logika/pieniadze';
import { NAZWA_POKEMONA } from '../../ui/etykiety';
import { wolneOdPitOd } from '../../logika/podatek';
import { FORMAT_PIPES } from '../../ui/format.pipes';

type StanEtapu = 'zrobione' | 'teraz' | 'potem';

@Component({
  selector: 'app-przeglad-page',
  imports: [RouterLink, ...FORMAT_PIPES],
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
        cenaRaw: naPln(dane.cenyBezGradingu[p], dane.kursy),
        szansa10: this.store.szanse()[p][10],
      };
    });
  });

  /** Zysk jako ułamek wkładu (ROI). */
  protected roi(zysk: number): number {
    return zysk / this.store.koszty().razem;
  }

  protected readonly przewagaGradingu = computed(() => this.a().zyskOczekiwany - this.a().bezGradingu.zysk);

  protected readonly wolneOdPit = computed(() =>
    new Intl.DateTimeFormat('pl-PL', { dateStyle: 'long', timeZone: 'UTC' }).format(
      new Date(wolneOdPitOd(this.store.dane.ustawienia.dataZakupu)),
    ),
  );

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
