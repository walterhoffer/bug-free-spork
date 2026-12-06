import { analizuj, histogram, szansaZyskuPowyzej } from './analiza';
import { zl } from './pieniadze';
import { policzOceny, szanseOcen, wszystkieWarianty } from './prawdopodobienstwo';
import { testoweDane } from './testowe-dane';
import { progOplacalnosci, przychodReszty, zyskBezGradingu, zyskDlaOcen } from './zysk';

const SAME_10 = { U1: 10, U2: 10, U3: 10, E1: 10, E2: 10, E3: 10 } as const;
const KOSZTY = 2000;

describe('prawdopodobieństwo', () => {
  const szanse = szanseOcen(testoweDane().populacja);

  it('szansa na 6 × PSA 10 to 41,99%', () => {
    const warianty = wszystkieWarianty(testoweDane().karty, szanse);
    expect(warianty).toHaveLength(729);
    const same10 = warianty.filter((w) => policzOceny(w.oceny).n10 === 6);
    expect(same10[0].p).toBeCloseTo(0.4199, 4);
  });

  it('dokładnie 5 dziesiątek to 39,31%', () => {
    const p = wszystkieWarianty(testoweDane().karty, szanse)
      .filter((w) => policzOceny(w.oceny).n10 === 5)
      .reduce((s, w) => s + w.p, 0);
    expect(p).toBeCloseTo(0.3931, 4);
  });

  it('prawdopodobieństwa sumują się do 1', () => {
    const suma = wszystkieWarianty(testoweDane().karty, szanse).reduce((s, w) => s + w.p, 0);
    expect(suma).toBeCloseTo(1, 10);
  });

  it('karty z wpisaną oceną są stałe', () => {
    const dane = testoweDane();
    dane.karty[0] = { ...dane.karty[0], status: 'oceniona', ocena: 9 };
    const warianty = wszystkieWarianty(dane.karty, szanse);
    expect(warianty).toHaveLength(243);
    expect(warianty.every((w) => w.oceny['U1'] === 9)).toBe(true);
  });
});

describe('zysk', () => {
  it('liczy przychód, prowizję i zysk dla danego układu ocen', () => {
    const r = zyskDlaOcen(SAME_10, testoweDane(), KOSZTY, 0);
    expect(r.slaby).toBe(5400);
    expect(r.reszta).toBe(300);
    expect(r.prowizja).toBeCloseTo(285);
    expect(r.zysk).toBeCloseTo(5700 - 285 - 2000);
  });

  it('spadek cen obniża tylko slaby, nie resztę boxów', () => {
    const r = zyskDlaOcen(SAME_10, testoweDane(), KOSZTY, 20);
    expect(r.slaby).toBeCloseTo(4320);
    expect(r.reszta).toBe(300);
  });

  it('sprzedana karta liczy się po faktycznej cenie, bez spadku', () => {
    const dane = testoweDane();
    dane.karty[0] = { ...dane.karty[0], status: 'sprzedana', ocena: 10, sprzedanaZa: zl(1234) };
    const r = zyskDlaOcen(SAME_10, dane, KOSZTY, 50);
    expect(r.slaby).toBeCloseTo(1234 + (2000 + 2400) * 0.5);
  });

  it('sprzedane zestawy liczą się po faktycznej cenie', () => {
    const dane = testoweDane();
    dane.resztaBoxow = { ...dane.resztaBoxow, sprzedane: [zl(150)] };
    expect(przychodReszty(dane)).toBe(350);
  });

  it('podatek tylko od dodatniego zysku', () => {
    const dane = testoweDane();
    dane.ustawienia = { ...dane.ustawienia, podatek: 12 };
    expect(zyskDlaOcen(SAME_10, dane, KOSZTY, 0).podatek).toBeCloseTo(3415 * 0.12);
    expect(zyskDlaOcen(SAME_10, dane, 99999, 0).podatek).toBe(0);
  });

  it('próg opłacalności daje zysk 0', () => {
    const dane = testoweDane();
    const prog = progOplacalnosci(dane, KOSZTY);
    const brutto = prog + 300;
    expect(brutto * 0.95 - KOSZTY).toBeCloseTo(0, 6);
  });

  it('wariant bez gradingu sprzedaje karty raw', () => {
    const r = zyskBezGradingu(testoweDane(), 1000);
    expect(r.slaby).toBe(1200);
  });
});

describe('analizuj', () => {
  const a = analizuj(testoweDane(), 0);

  it('grupuje 729 wariantów w 28 wierszy', () => {
    expect(a.warianty).toHaveLength(729);
    expect(a.wiersze).toHaveLength(28);
    expect(a.wiersze[0]).toMatchObject({ n10: 6, n9: 0, n8: 0 });
    expect(a.wiersze.at(-1)).toMatchObject({ n10: 0, n9: 0, n8: 6 });
  });

  it('zysk oczekiwany leży między najgorszym a najlepszym wynikiem', () => {
    expect(a.zyskOczekiwany).toBeGreaterThan(a.warianty[0].zysk);
    expect(a.zyskOczekiwany).toBeLessThan(a.warianty.at(-1)!.zysk);
    expect(a.pesymistyczny).toBeLessThanOrEqual(a.mediana);
    expect(a.mediana).toBeLessThanOrEqual(a.optymistyczny);
  });

  it('szansa na zysk ≥ 0 równa się szansaNaZysk', () => {
    expect(szansaZyskuPowyzej(a.warianty, 0)).toBeCloseTo(a.szansaNaZysk);
    expect(szansaZyskuPowyzej(a.warianty, -1e9)).toBeCloseTo(1);
  });
});

describe('histogram', () => {
  const a = analizuj(testoweDane(), 20);
  const h = histogram(a.warianty, 250);

  it('sumuje się do 1 i ma kubełki o stałej szerokości', () => {
    expect(h.kubelki.reduce((s, k) => s + k.p, 0)).toBeCloseTo(1, 10);
    expect(h.kubelki.every((k) => k.do - k.od === 250)).toBe(true);
  });

  it('ostatni kubełek zawiera najlepszy wynik (same PSA 10, ok. 42%)', () => {
    const ostatni = h.kubelki.at(-1)!;
    const najlepszy = a.warianty.at(-1)!.zysk;
    expect(najlepszy).toBeGreaterThanOrEqual(ostatni.od);
    expect(najlepszy).toBeLessThan(ostatni.do);
    expect(ostatni.p).toBeGreaterThan(0.41);
  });

  it('rzadkie najgorsze wyniki trafiają do pierwszego kubełka', () => {
    expect(h.ogon).toBeGreaterThan(0);
    expect(h.ogon).toBeLessThan(0.01);
    expect(h.kubelki[0].od).toBeGreaterThan(a.warianty[0].zysk);
  });
});
