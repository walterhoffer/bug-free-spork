import { Dane } from '../data/typy';
import { naPln } from './pieniadze';
import { PozycjaSymulacji } from './symulacja';

export interface KosztyWyjazdu {
  dni: number;
  noce: number;
  pozycje: PozycjaSymulacji[];
  razem: number;
  /** Wszystko poza lotem, podzielone na dni. */
  dziennieNaMiejscu: number;
}

/** Koszt wyjazdu jednej osoby do Tokio na `dni` dni (noce = dni − 1). */
export function kosztyWyjazdu(dane: Dane, dni: number): KosztyWyjazdu {
  const w = dane.wyjazd;
  const pln = (k: Parameters<typeof naPln>[0]) => naPln(k, dane.kursy);
  const d = Math.max(1, Math.round(dni));
  const noce = d - 1;

  const pozycje: PozycjaSymulacji[] = [
    { nazwa: 'Lot w obie strony', pln: pln(w.lot), opis: w.lot.zrodlo },
    {
      nazwa: `Nocleg (${noce} ${noce === 1 ? 'noc' : noce < 5 && noce > 1 ? 'noce' : 'nocy'})`,
      pln: noce * pln(w.noclegZaNoc),
      opis: w.noclegZaNoc.zrodlo,
    },
    {
      nazwa: `Jedzenie (${d} dni)`,
      pln: d * pln(w.jedzenieDziennie),
      opis: w.jedzenieDziennie.zrodlo,
    },
    {
      nazwa: `Transport po mieście (${d} dni)`,
      pln: d * pln(w.transportDziennie),
      opis: w.transportDziennie.zrodlo,
    },
    {
      nazwa: 'Dojazd z lotniska i na lotnisko',
      pln: pln(w.dojazdLotnisko),
      opis: w.dojazdLotnisko.zrodlo,
    },
    { nazwa: 'Ubezpieczenie', pln: pln(w.ubezpieczenie), opis: w.ubezpieczenie.zrodlo },
    { nazwa: 'Internet', pln: pln(w.internet), opis: w.internet.zrodlo },
  ];
  const razem = pozycje.reduce((s, p) => s + p.pln, 0);
  return { dni: d, noce, pozycje, razem, dziennieNaMiejscu: (razem - pln(w.lot)) / d };
}
