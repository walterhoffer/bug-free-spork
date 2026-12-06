import { Component, computed, inject } from '@angular/core';
import { OCENY, POKEMONY } from '../../data/typy';
import { InwestycjaStore } from '../../inwestycja.store';
import { naPln } from '../../logika/pieniadze';
import { wolneOdPitOd } from '../../logika/podatek';
import { NAZWA_POKEMONA, STATUS_KARTY } from '../../ui/etykiety';
import { FORMAT_PIPES } from '../../ui/format.pipes';

@Component({
  selector: 'app-ceny-page',
  imports: [...FORMAT_PIPES],
  templateUrl: './ceny.page.html',
  styleUrl: './ceny.page.scss',
})
export class CenyPage {
  protected readonly store = inject(InwestycjaStore);
  protected readonly dane = this.store.dane;
  protected readonly oceny = OCENY;
  protected readonly pokemony = POKEMONY;
  protected readonly nazwa = NAZWA_POKEMONA;
  protected readonly statusKarty = STATUS_KARTY;

  protected readonly kursy = (['EUR', 'USD', 'JPY'] as const).map((w) => ({
    waluta: w,
    ile: w === 'JPY' ? 100 : 1,
    kurs: this.dane.kursy[w] * (w === 'JPY' ? 100 : 1),
  }));

  protected readonly karty = computed(() => {
    const licznik = { umbreon: 0, espeon: 0 };
    return this.dane.karty.map((k) => ({ ...k, nr: ++licznik[k.pokemon] }));
  });

  protected readonly wolneOdPit = new Intl.DateTimeFormat('pl-PL', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(wolneOdPitOd(this.dane.ustawienia.dataZakupu)));

  protected pln = (k: Parameters<typeof naPln>[0]) => naPln(k, this.dane.kursy);
}
