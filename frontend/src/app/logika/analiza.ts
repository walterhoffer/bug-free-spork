import { Dane } from '../data/typy';
import { podsumujKoszty, pozycjeKosztow } from './koszty';
import { Liczebnosc, policzOceny, szanseOcen, Wariant, wszystkieWarianty } from './prawdopodobienstwo';
import { progOplacalnosci, RozbicieZysku, zyskBezGradingu, zyskDlaOcen } from './zysk';

export interface WariantZZyskiem extends Wariant {
  zysk: number;
}

export interface WierszWynikow extends Liczebnosc {
  p: number;
  zyskMin: number;
  zyskMax: number;
  zyskSredni: number;
}

export interface Analiza {
  /** Posortowane od najgorszego zysku. */
  warianty: WariantZZyskiem[];
  /** Wyniki zgrupowane po liczbie dziesiątek, dziewiątek i ósemek. Od najlepszego. */
  wiersze: WierszWynikow[];
  zyskOczekiwany: number;
  szansaNaZysk: number;
  mediana: number;
  /** 5% wyników jest gorszych od tej kwoty. */
  pesymistyczny: number;
  /** 5% wyników jest lepszych od tej kwoty. */
  optymistyczny: number;
  bezGradingu: RozbicieZysku;
  /** Łączna cena brutto kart potrzebna do wyjścia na zero. */
  prog: number;
}

export function percentyl(posortowane: WariantZZyskiem[], q: number): number {
  let suma = 0;
  for (const w of posortowane) {
    suma += w.p;
    if (suma >= q - 1e-12) return w.zysk;
  }
  return posortowane.at(-1)?.zysk ?? 0;
}

/** Szansa, że zysk wyniesie co najmniej `prog` zł. */
export function szansaZyskuPowyzej(warianty: WariantZZyskiem[], prog: number): number {
  return warianty.filter((w) => w.zysk >= prog).reduce((s, w) => s + w.p, 0);
}

export function analizuj(dane: Dane, spadekProc: number): Analiza {
  const pozycje = pozycjeKosztow(dane);
  const { razem, wgEtapu } = podsumujKoszty(pozycje);
  const szanse = szanseOcen(dane.populacja);

  const warianty = wszystkieWarianty(dane.karty, szanse)
    .map((w) => ({ ...w, zysk: zyskDlaOcen(w.oceny, dane, razem, spadekProc).zysk }))
    .sort((a, b) => a.zysk - b.zysk);

  const grupy = new Map<string, WierszWynikow>();
  for (const w of warianty) {
    const l = policzOceny(w.oceny);
    const klucz = `${l.n10}-${l.n9}-${l.n8}`;
    const g = grupy.get(klucz) ?? { ...l, p: 0, zyskMin: Infinity, zyskMax: -Infinity, zyskSredni: 0 };
    g.p += w.p;
    g.zyskMin = Math.min(g.zyskMin, w.zysk);
    g.zyskMax = Math.max(g.zyskMax, w.zysk);
    g.zyskSredni += w.p * w.zysk;
    grupy.set(klucz, g);
  }
  const wiersze = [...grupy.values()]
    .map((g) => ({ ...g, zyskSredni: g.p > 0 ? g.zyskSredni / g.p : g.zyskMin }))
    .sort((a, b) => b.n10 - a.n10 || b.n9 - a.n9);

  return {
    warianty,
    wiersze,
    zyskOczekiwany: warianty.reduce((s, w) => s + w.p * w.zysk, 0),
    szansaNaZysk: szansaZyskuPowyzej(warianty, 0),
    mediana: percentyl(warianty, 0.5),
    pesymistyczny: percentyl(warianty, 0.05),
    optymistyczny: percentyl(warianty, 0.95),
    bezGradingu: zyskBezGradingu(dane, razem - wgEtapu.grading),
    prog: progOplacalnosci(dane, razem),
  };
}
