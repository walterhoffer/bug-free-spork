import { DANE } from '../data/inwestycja.data';
import { podsumujKoszty, pozycjeKosztow, wyliczImport } from './koszty';
import { formatKwota, formatPln, naPln, usd, zl } from './pieniadze';
import { testoweDane } from './testowe-dane';

describe('pieniadze', () => {
  it('przelicza waluty na zł', () => {
    const kursy = { EUR: 4, USD: 3.5, JPY: 0.02 };
    expect(naPln(zl(10), kursy)).toBe(10);
    expect(naPln(usd(10), kursy)).toBe(35);
  });

  it('formatuje kwoty po polsku', () => {
    expect(formatPln(12345.6).replace(/\s/g, ' ')).toBe('12 346 zł');
    expect(formatKwota({ kwota: 34.99, waluta: 'EUR' })).toBe('34,99 €');
    expect(formatKwota({ kwota: 121, waluta: 'USD' })).toBe('$121');
    expect(formatKwota({ kwota: 49.8025, waluta: 'PLN' })).toBe('49,80 zł');
  });
});

describe('wyliczImport', () => {
  it('liczy cło od wartości celnej i VAT od wartości z cłem', () => {
    const w = wyliczImport(testoweDane());
    expect(w.podstawaCla).toBe(1000);
    expect(w.clo).toBeCloseTo(100);
    expect(w.podstawaVat).toBeCloseTo(1100);
    expect(w.vat).toBeCloseTo(220);
  });

  it('faktyczne kwoty z odprawy zastępują wyliczenie', () => {
    const dane = testoweDane();
    dane.import = { ...dane.import, faktyczneClo: zl(50), faktycznyVat: zl(300) };
    const w = wyliczImport(dane);
    expect(w.clo).toBe(50);
    expect(w.vat).toBe(300);
    expect(w.cloFaktyczne && w.vatFaktyczny).toBe(true);
  });
});

describe('pozycjeKosztow', () => {
  it('wstawia cło i VAT na końcu etapu import i mnoży przez ilość', () => {
    const pozycje = pozycjeKosztow(testoweDane());
    expect(pozycje.map((p) => p.id)).toEqual(['boxy', 'ems', 'clo', 'vat', 'psa']);
    expect(pozycje.find((p) => p.id === 'psa')!.pln).toBe(600);
  });

  it('sumuje po etapach i statusach', () => {
    const s = podsumujKoszty(pozycjeKosztow(testoweDane()));
    expect(s.razem).toBeCloseTo(1000 + 200 + 100 + 220 + 600);
    expect(s.wgEtapu).toEqual({ zakup: 1000, import: expect.closeTo(520), grading: 600 });
    expect(s.wgStatusu.zaplacone).toBe(1000);
    expect(s.wgStatusu.znane).toBe(600);
  });
});

describe('prawdziwe dane', () => {
  it('łączny wkład mieści się w widełkach z rozmowy (2600–2700 zł)', () => {
    const { razem } = podsumujKoszty(pozycjeKosztow(DANE));
    expect(razem).toBeGreaterThan(2600);
    expect(razem).toBeLessThan(2700);
  });
});

describe('formatProcent', () => {
  it('nie zaokrągla prawie pewnych wyników do 100%', async () => {
    const { formatProcent } = await import('./pieniadze');
    expect(formatProcent(0.9999993)).toBe('> 99,9%');
    expect(formatProcent(1)).toBe('100%');
    expect(formatProcent(0.4199)).toBe('42%');
    expect(formatProcent(0.0353)).toBe('3,53%');
    expect(formatProcent(1.7038)).toBe('170%');
    expect(formatProcent(-0.329)).toBe('-32,9%');
  });
});
