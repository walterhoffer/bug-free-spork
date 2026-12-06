import { Dane, Ocena, OCENY, Pokemon } from '../data/typy';
import { naPln } from './pieniadze';
import { szanseOcen } from './prawdopodobienstwo';
import { rozbij } from './zysk';

export interface PozycjaSymulacji {
  nazwa: string;
  pln: number;
  opis?: string;
}

/** Warianty symulacji. Domyślnie: zakup przez ZenMarket z wysyłką do Polski i grading w PSA. */
export interface OpcjeSymulacji {
  /** false: karty sprzedawane raw, bez PSA. */
  zGradingiem?: boolean;
  /**
   * true: boxy kupione osobiście w Japonii. Odpadają prowizja i zasilenie konta ZenMarket,
   * EMS, odprawa, cło i VAT. Zostaje cena boxów.
   */
  naMiejscu?: boolean;
}

export interface KosztySymulacji {
  boxy: number;
  zGradingiem: boolean;
  naMiejscu: boolean;
  karty: number;
  /** Waga paczki EMS po zaokrągleniu w górę do 0,5 kg (0 przy zakupie na miejscu). */
  wagaKg: number;
  /** Czy wartość celna przekracza próg zwolnienia z cła. */
  zClem: boolean;
  pozycje: PozycjaSymulacji[];
  razem: number;
}

export interface WynikSymulacji extends KosztySymulacji {
  /** Wkład podzielony na karty (slaby albo karty raw). */
  kosztNaKarte: number;
  zyskOczekiwany: number;
  /** Zysk jako ułamek wkładu. */
  roi: number;
  szansaNaStrate: number;
  /** 5% wyników jest gorszych od tej kwoty. */
  pesymistyczny: number;
}

/** EMS do Polski: stała + stawka za kg, waga zaokrąglana w górę do 0,5 kg. */
export function kosztEms(dane: Dane, wagaKg: number): { wagaKg: number; pln: number } {
  const s = dane.symulacja;
  const zaokraglona = Math.max(0.5, Math.ceil(wagaKg * 2) / 2);
  return {
    wagaKg: zaokraglona,
    pln: naPln(s.emsStala, dane.kursy) + zaokraglona * naPln(s.emsZaKg, dane.kursy),
  };
}

/**
 * Koszty zakupu `n` boxów: ZenMarket → EMS → odprawa → PSA.
 * Bez gradingu odpadają opłaty PSA i wysyłka do PSA; na miejscu odpada wszystko poza boxami.
 */
export function kosztySymulacji(
  dane: Dane,
  n: number,
  { zGradingiem = true, naMiejscu = false }: OpcjeSymulacji = {},
): KosztySymulacji {
  const s = dane.symulacja;
  const pln = (k: Parameters<typeof naPln>[0]) => naPln(k, dane.kursy);
  const karty = 2 * n;

  const boxy = n * pln(s.cenaBoxu);
  const pozycje: PozycjaSymulacji[] = [{ nazwa: `Boxy (${n} szt.)`, pln: boxy }];
  let wagaKg = 0;
  let zClem = false;

  if (!naMiejscu) {
    const prowizja = n * pln(s.prowizjaNaBox);
    const paczka = kosztEms(dane, n * s.wagaBoxuKg + s.wagaOpakowaniaKg);
    wagaKg = paczka.wagaKg;
    const ems = paczka.pln;
    const zasilenie = ((boxy + prowizja + ems) * s.zasilenieProc) / 100;

    const wartoscCelna = boxy + ems;
    zClem = wartoscCelna > pln(s.progCla);
    const clo = zClem ? (wartoscCelna * dane.import.stawkaCla) / 100 : 0;
    const vat = ((wartoscCelna + clo) * dane.import.stawkaVat) / 100;

    pozycje.push(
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
    );
  }
  if (zGradingiem) {
    pozycje.push(
      { nazwa: `PSA (${karty} kart)`, pln: karty * pln(s.gradingZaKarte) },
      { nazwa: 'Wysyłka do PSA i z powrotem', pln: pln(s.wysylkaPsa) },
    );
  }
  return {
    boxy: n,
    zGradingiem,
    naMiejscu,
    karty,
    wagaKg,
    zClem,
    pozycje,
    razem: pozycje.reduce((a, p) => a + p.pln, 0),
  };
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

/** Bez gradingu karty idą po cenach raw: jeden pewny wynik. */
function rozkladRaw(dane: Dane, pokemon: Pokemon, n: number): Wynik[] {
  return [{ slaby: n * naPln(dane.cenyBezGradingu[pokemon], dane.kursy), p: 1 }];
}

/**
 * Koszty i rozkład zysku przy `n` boxach. Z gradingiem ocena każdej karty jest losowana
 * z raportu populacji, a spadek cen dotyczy slabów. Bez gradingu karty idą po cenach raw,
 * bez spadku (tak samo jak w kaflu „Grading vs sprzedaż raw”).
 */
export function symuluj(
  dane: Dane,
  n: number,
  spadekProc: number,
  opcje: OpcjeSymulacji = {},
): WynikSymulacji {
  const koszty = kosztySymulacji(dane, n, opcje);
  const { zGradingiem } = koszty;
  const reszta = n * naPln(dane.resztaBoxow.cenaZaZestaw, dane.kursy);
  const rozklad = (p: Pokemon) =>
    zGradingiem ? rozkladPokemona(dane, p, n, spadekProc) : rozkladRaw(dane, p, n);
  const umbreon = rozklad('umbreon');
  const espeon = rozklad('espeon');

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
    kosztNaKarte: koszty.razem / koszty.karty,
    zyskOczekiwany,
    roi: zyskOczekiwany / koszty.razem,
    szansaNaStrate,
    pesymistyczny,
  };
}
