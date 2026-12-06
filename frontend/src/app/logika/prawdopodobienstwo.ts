import { Karta, Ocena, OCENY, Pokemon, Populacja } from '../data/typy';

/** Ocena każdej karty, po id. */
export type Oceny = Record<string, Ocena>;

export type SzanseOcen = Record<Pokemon, Record<Ocena, number>>;

export interface Wariant {
  oceny: Oceny;
  p: number;
}

/** Udział ocen 8–10 w raporcie populacji PSA, osobno dla każdego Pokémona. */
export function szanseOcen(pop: Populacja): SzanseOcen {
  const dla = (p: Pokemon): Record<Ocena, number> => {
    const suma = pop[p][10] + pop[p][9] + pop[p][8];
    return { 10: pop[p][10] / suma, 9: pop[p][9] / suma, 8: pop[p][8] / suma };
  };
  return { umbreon: dla('umbreon'), espeon: dla('espeon') };
}

/**
 * Wszystkie możliwe układy ocen (8–10) kart o nieznanej ocenie, z prawdopodobieństwem.
 * Karty z wpisaną oceną są stałe. Zakłada niezależność ocen.
 */
export function wszystkieWarianty(karty: Karta[], szanse: SzanseOcen): Wariant[] {
  let warianty: Wariant[] = [{ oceny: {}, p: 1 }];
  for (const karta of karty) {
    if (karta.ocena) {
      warianty = warianty.map((w) => ({ oceny: { ...w.oceny, [karta.id]: karta.ocena! }, p: w.p }));
      continue;
    }
    warianty = warianty.flatMap((w) =>
      OCENY.map((o) => ({ oceny: { ...w.oceny, [karta.id]: o }, p: w.p * szanse[karta.pokemon][o] })),
    );
  }
  return warianty;
}

export interface Liczebnosc {
  n10: number;
  n9: number;
  n8: number;
}

export function policzOceny(oceny: Oceny): Liczebnosc {
  const w: Liczebnosc = { n10: 0, n9: 0, n8: 0 };
  for (const o of Object.values(oceny)) w[`n${o}`]++;
  return w;
}

/** Np. „6 × PSA 10” albo „4 × PSA 10, 2 × PSA 9”. Pomija oceny, których nie ma. */
export function opisLiczebnosci(l: Liczebnosc): string {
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
}
