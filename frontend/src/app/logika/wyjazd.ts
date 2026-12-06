import { Dane } from '../data/typy';
import { naPln } from './pieniadze';
import { PozycjaSymulacji } from './symulacja';

export interface KosztyWyjazdu {
  dni: number;
  noce: number;
  osoby: number;
  pokoje: number;
  pozycje: PozycjaSymulacji[];
  razem: number;
  naOsobe: number;
  /** Wszystko poza lotami, podzielone na dni (dla wszystkich osób razem). */
  dziennieNaMiejscu: number;
}

function noceSlownie(n: number): string {
  if (n === 1) return '1 noc';
  const d = n % 10;
  const s = n % 100;
  return d >= 2 && d <= 4 && (s < 12 || s > 14) ? `${n} noce` : `${n} nocy`;
}

/**
 * Koszt wyjazdu do Tokio na `dni` dni (noce = dni − 1) dla `osoby` osób.
 * Lot, jedzenie, transport, dojazd, ubezpieczenie i internet liczą się na osobę,
 * nocleg na pokój (jeden pokój na każde dwie osoby).
 */
export function kosztyWyjazdu(dane: Dane, dni: number, osoby = dane.wyjazd.osoby): KosztyWyjazdu {
  const w = dane.wyjazd;
  const pln = (k: Parameters<typeof naPln>[0]) => naPln(k, dane.kursy);
  const d = Math.max(1, Math.round(dni));
  const o = Math.max(1, Math.round(osoby));
  const noce = d - 1;
  const pokoje = Math.ceil(o / 2);
  const naOs = o > 1 ? ` × ${o} os.` : '';

  const pozycje: PozycjaSymulacji[] = [
    { nazwa: `Lot w obie strony${naOs}`, pln: o * pln(w.lot), opis: w.lot.zrodlo },
    {
      nazwa: `Nocleg (${noceSlownie(noce)}, ${pokoje === 1 ? '1 pokój' : `${pokoje} pokoje`})`,
      pln: noce * pokoje * pln(w.noclegZaNoc),
      opis: w.noclegZaNoc.zrodlo,
    },
    {
      nazwa: `Jedzenie (${d} dni${naOs})`,
      pln: o * d * pln(w.jedzenieDziennie),
      opis: w.jedzenieDziennie.zrodlo,
    },
    {
      nazwa: `Transport po mieście (${d} dni${naOs})`,
      pln: o * d * pln(w.transportDziennie),
      opis: w.transportDziennie.zrodlo,
    },
    {
      nazwa: `Dojazd z lotniska i na lotnisko${naOs}`,
      pln: o * pln(w.dojazdLotnisko),
      opis: w.dojazdLotnisko.zrodlo,
    },
    { nazwa: `Ubezpieczenie${naOs}`, pln: o * pln(w.ubezpieczenie), opis: w.ubezpieczenie.zrodlo },
    { nazwa: `Internet${naOs}`, pln: o * pln(w.internet), opis: w.internet.zrodlo },
  ];
  const razem = pozycje.reduce((s, p) => s + p.pln, 0);
  return {
    dni: d,
    noce,
    osoby: o,
    pokoje,
    pozycje,
    razem,
    naOsobe: razem / o,
    dziennieNaMiejscu: (razem - o * pln(w.lot)) / d,
  };
}
