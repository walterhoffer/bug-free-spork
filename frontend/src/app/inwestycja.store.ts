import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withProps, withState } from '@ngrx/signals';
import { DANE } from './data/inwestycja.data';
import { Dane, Ocena } from './data/typy';
import { analizuj } from './logika/analiza';
import { podsumujKoszty, pozycjeKosztow, wyliczImport } from './logika/koszty';
import { Oceny, szanseOcen } from './logika/prawdopodobienstwo';
import { przychodReszty, zyskDlaOcen } from './logika/zysk';

export type Ustawienie = 'same-10' | 'po-jednej-9' | 'po-jednej-10' | 'same-9' | 'same-8';

interface StanScenariusza {
  /** Oceny wybrane w Scenariuszach, po id karty. */
  oceny: Oceny;
  spadekCen: number;
}

function poczatkoweOceny(dane: Dane): Oceny {
  return Object.fromEntries(dane.karty.map((k) => [k.id, k.ocena ?? 10]));
}

/** Ocena dla karty w gotowym ustawieniu. `nr` to numer karty danego Pokémona (0, 1, 2). */
function ocenaWUstawieniu(u: Ustawienie, nr: number): Ocena {
  switch (u) {
    case 'same-10':
      return 10;
    case 'same-9':
      return 9;
    case 'same-8':
      return 8;
    case 'po-jednej-9':
      return nr === 2 ? 9 : 10;
    case 'po-jednej-10':
      return nr === 0 ? 10 : 9;
  }
}

export const InwestycjaStore = signalStore(
  { providedIn: 'root' },
  withProps(() => ({ dane: DANE })),
  withState<StanScenariusza>({ oceny: poczatkoweOceny(DANE), spadekCen: DANE.ustawienia.spadekCen }),
  withComputed(({ dane, oceny, spadekCen }) => {
    const pozycje = pozycjeKosztow(dane);
    const koszty = podsumujKoszty(pozycje);
    const reszta = przychodReszty(dane);
    const zwrotZReszty = reszta * (1 - dane.ustawienia.prowizjaSprzedazy / 100);
    return {
      pozycje: computed(() => pozycje),
      koszty: computed(() => koszty),
      import: computed(() => wyliczImport(dane)),
      szanse: computed(() => szanseOcen(dane.populacja)),
      przychodReszty: computed(() => reszta),
      zwrotZReszty: computed(() => zwrotZReszty),
      /** Koszt jednego slaba po odliczeniu tego, co wraca ze sprzedaży reszty boxów. */
      kosztNaSlab: computed(() => (koszty.razem - zwrotZReszty) / dane.karty.length),
      analiza: computed(() => analizuj(dane, spadekCen())),
      analizaBezSpadku: computed(() => analizuj(dane, 0)),
      scenariusz: computed(() => zyskDlaOcen(oceny(), dane, koszty.razem, spadekCen())),
      /** Karty, których ocena jest już znana: w Scenariuszach są zablokowane. */
      zablokowane: computed(() => new Set(dane.karty.filter((k) => k.ocena).map((k) => k.id))),
    };
  }),
  withMethods((store) => ({
    ustawOcene(id: string, ocena: Ocena): void {
      if (store.zablokowane().has(id)) return;
      patchState(store, (s) => ({ oceny: { ...s.oceny, [id]: ocena } }));
    },
    zastosuj(u: Ustawienie): void {
      const licznik = { umbreon: 0, espeon: 0 };
      const oceny: Oceny = {};
      for (const k of store.dane.karty) {
        const nr = licznik[k.pokemon]++;
        oceny[k.id] = k.ocena ?? ocenaWUstawieniu(u, nr);
      }
      patchState(store, { oceny });
    },
    ustawSpadek(spadekCen: number): void {
      patchState(store, { spadekCen: Math.min(90, Math.max(0, spadekCen)) });
    },
    resetuj(): void {
      patchState(store, {
        oceny: poczatkoweOceny(store.dane),
        spadekCen: store.dane.ustawienia.spadekCen,
      });
    },
  })),
);
