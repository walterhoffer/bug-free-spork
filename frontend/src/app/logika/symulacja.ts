import { Dane, Ocena, OCENY, Pokemon } from '../data/typy';
import { naPln } from './pieniadze';
import { szanseOcen } from './prawdopodobienstwo';
import { rozbij } from './zysk';

export interface PozycjaSymulacji {
  nazwa: string;
  pln: number;
  opis?: string;
}

export interface KosztySymulacji {
  boxy: number;
  karty: number;
  /** Waga paczki EMS po zaokrągleniu w górę do 0,5 kg. */
  wagaKg: number;
  /** Czy wartość celna przekracza próg zwolnienia z cła. */
  zClem: boolean;
  pozycje: PozycjaSymulacji[];
  razem: number;
}

export interface WynikSymulacji extends KosztySymulacji {
  kosztNaSlab: number;
  zyskOczekiwany: number;
  /** Zysk jako ułamek wkładu. */
  roi: number;
  szansaNaStrate: number;
  /** 5% wyników jest gorszych od tej kwoty. */
  pesymistyczny: number;
}

/** Koszty zakupu `n` boxów tą samą drogą: ZenMarket → EMS → odprawa → PSA. */
export function kosztySymulacji(dane: Dane, n: number): KosztySymulacji {
  const s = dane.symulacja;
  const pln = (k: Parameters<typeof naPln>[0]) => naPln(k, dane.kursy);
  const karty = 2 * n;

  const boxy = n * pln(s.cenaBoxu);
  const prowizja = n * pln(s.prowizjaNaBox);
  const wagaKg = Math.ceil((n * s.wagaBoxuKg + s.wagaOpakowaniaKg) * 2) / 2;
  const ems = pln(s.emsStala) + wagaKg * pln(s.emsZaKg);
  const zasilenie = ((boxy + prowizja + ems) * s.zasilenieProc) / 100;

  const wartoscCelna = boxy + ems;
  const zClem = wartoscCelna > pln(s.progCla);
  const clo = zClem ? (wartoscCelna * dane.import.stawkaCla) / 100 : 0;
  const vat = ((wartoscCelna + clo) * dane.import.stawkaVat) / 100;

  const pozycje: PozycjaSymulacji[] = [
    { nazwa: `Boxy (${n} szt.)`, pln: boxy },
    { nazwa: 'Prowizja ZenMarket', pln: prowizja },
    { nazwa: `Zasilenie konta ZenMarket (${s.zasilenieProc}%)`, pln: zasilenie },
    {
      nazwa: 'EMS Japonia → Polska',
      pln: ems,
      opis: `paczka ok. ${wagaKg.toLocaleString('pl-PL')} kg`,
    },
    { nazwa: 'Obsługa odprawy celnej', pln: pln(s.odprawa) },
    {
      nazwa: `Cło ${dane.import.stawkaCla.toLocaleString('pl-PL')}%`,
      pln: clo,
      opis: zClem ? undefined : 'wartość poniżej progu zwolnienia z cła',
    },
    { nazwa: `VAT importowy ${dane.import.stawkaVat}%`, pln: vat },
    { nazwa: `PSA (${karty} kart)`, pln: karty * pln(s.gradingZaKarte) },
    { nazwa: 'Wysyłka do PSA i z powrotem', pln: pln(s.wysylkaPsa) },
  ];
  return { boxy: n, karty, wagaKg, zClem, pozycje, razem: pozycje.reduce((a, p) => a + p.pln, 0) };
}

interface Wynik {
  slaby: number;
  p: number;
}

function logSilnia(n: number): number {
  let w = 0;
  for (let i = 2; i <= n; i++) w += Math.log(i);
  return w;
}

/**
 * Rozkład łącznego przychodu z `n` kart jednego Pokémona: dla każdego podziału na
 * dziesiątki, dziewiątki i ósemki prawdopodobieństwo z rozkładu wielomianowego.
 */
function rozkladPokemona(dane: Dane, pokemon: Pokemon, n: number, spadekProc: number): Wynik[] {
  const szanse = szanseOcen(dane.populacja)[pokemon];
  const cena = (o: Ocena) => naPln(dane.ceny[pokemon][o], dane.kursy) * (1 - spadekProc / 100);
  const [o1, o2, o3] = OCENY;
  const ln = (x: number) => (x > 0 ? Math.log(x) : -Infinity);
  const wyniki: Wynik[] = [];
  for (let a = 0; a <= n; a++) {
    for (let b = 0; a + b <= n; b++) {
      const c = n - a - b;
      const logP =
        logSilnia(n) -
        logSilnia(a) -
        logSilnia(b) -
        logSilnia(c) +
        (a ? a * ln(szanse[o1]) : 0) +
        (b ? b * ln(szanse[o2]) : 0) +
        (c ? c * ln(szanse[o3]) : 0);
      wyniki.push({ slaby: a * cena(o1) + b * cena(o2) + c * cena(o3), p: Math.exp(logP) });
    }
  }
  return wyniki;
}

/** Koszty i rozkład zysku przy `n` boxach. Ocena każdej karty losowana z raportu populacji. */
export function symuluj(dane: Dane, n: number, spadekProc: number): WynikSymulacji {
  const koszty = kosztySymulacji(dane, n);
  const reszta = n * naPln(dane.resztaBoxow.cenaZaZestaw, dane.kursy);
  const umbreon = rozkladPokemona(dane, 'umbreon', n, spadekProc);
  const espeon = rozkladPokemona(dane, 'espeon', n, spadekProc);

  const zyski: { zysk: number; p: number }[] = [];
  for (const u of umbreon) {
    for (const e of espeon) {
      const p = u.p * e.p;
      if (p < 1e-15) continue;
      zyski.push({ zysk: rozbij(u.slaby + e.slaby, reszta, koszty.razem, dane).zysk, p });
    }
  }
  zyski.sort((a, b) => a.zysk - b.zysk);

  const suma = zyski.reduce((s, w) => s + w.p, 0);
  const zyskOczekiwany = zyski.reduce((s, w) => s + w.p * w.zysk, 0) / suma;
  const szansaNaStrate = zyski.filter((w) => w.zysk < 0).reduce((s, w) => s + w.p, 0) / suma;
  let narastajaco = 0;
  let pesymistyczny = zyski[0]?.zysk ?? 0;
  for (const w of zyski) {
    narastajaco += w.p / suma;
    pesymistyczny = w.zysk;
    if (narastajaco >= 0.05) break;
  }

  return {
    ...koszty,
    kosztNaSlab: koszty.razem / koszty.karty,
    zyskOczekiwany,
    roi: zyskOczekiwany / koszty.razem,
    szansaNaStrate,
    pesymistyczny,
  };
}
