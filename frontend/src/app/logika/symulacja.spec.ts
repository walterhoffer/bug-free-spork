import { DANE } from '../data/inwestycja.data';
import { analizuj } from './analiza';
import { podsumujKoszty, pozycjeKosztow } from './koszty';
import { kosztySymulacji, symuluj } from './symulacja';
import { testoweDane } from './testowe-dane';

describe('symulacja', () => {
  it('przy 3 boxach zgadza się z faktycznymi kosztami i zyskiem (±1%)', () => {
    const s = symuluj(DANE, 3, 20);
    const faktyczne = podsumujKoszty(pozycjeKosztow(DANE)).razem;
    expect(Math.abs(s.razem - faktyczne) / faktyczne).toBeLessThan(0.01);
    const a = analizuj(DANE, 20);
    expect(Math.abs(s.zyskOczekiwany - a.zyskOczekiwany) / a.zyskOczekiwany).toBeLessThan(0.01);
    expect(s.pesymistyczny).toBeCloseTo(a.pesymistyczny, -1);
  });

  it('koszt jednego slaba spada wraz z liczbą boxów', () => {
    const koszt = [1, 3, 10, 20].map((n) => symuluj(DANE, n, 20).kosztNaKarte);
    for (let i = 1; i < koszt.length; i++) expect(koszt[i]).toBeLessThan(koszt[i - 1]);
  });

  it('waga EMS rośnie skokami po 0,5 kg', () => {
    expect(kosztySymulacji(testoweDane(), 1).wagaKg).toBe(1.5);
    expect(kosztySymulacji(testoweDane(), 3).wagaKg).toBe(3);
  });

  it('cło tylko powyżej progu 150 €', () => {
    // 1 box: 300 zł + EMS 110 zł = 410 zł < 600 zł; 2 boxy: 600 + 130 = 730 zł.
    expect(kosztySymulacji(testoweDane(), 1).zClem).toBe(false);
    expect(kosztySymulacji(testoweDane(), 2).zClem).toBe(true);
  });

  it('suma kosztów to suma pozycji', () => {
    const k = kosztySymulacji(testoweDane(), 5);
    expect(k.razem).toBeCloseTo(k.pozycje.reduce((s, p) => s + p.pln, 0));
    expect(k.karty).toBe(10);
  });

  it('bez gradingu odpadają koszty PSA', () => {
    const z = kosztySymulacji(testoweDane(), 3);
    const bez = kosztySymulacji(testoweDane(), 3, { zGradingiem: false });
    // PSA 6 × 25 € × 4 + wysyłka 100 zł
    expect(z.razem - bez.razem).toBeCloseTo(600 + 100);
    expect(bez.pozycje.some((p) => p.nazwa.startsWith('PSA'))).toBe(false);
  });

  it('bez gradingu przy 3 boxach zgadza się z kaflem „Grading vs sprzedaż raw” (±20 zł)', () => {
    const s = symuluj(DANE, 3, 20, { zGradingiem: false });
    const raw = analizuj(DANE, 20).bezGradingu.zysk;
    // Zysk bez gradingu jest mały, więc różnice założeń (np. cena boxa) mierzymy w złotówkach.
    expect(Math.abs(s.zyskOczekiwany - raw)).toBeLessThan(20);
    expect(s.szansaNaStrate === 0 || s.szansaNaStrate === 1).toBe(true);
  });

  it('bez gradingu spadek cen slabów nie zmienia wyniku', () => {
    expect(symuluj(DANE, 5, 0, { zGradingiem: false }).zyskOczekiwany).toBeCloseTo(
      symuluj(DANE, 5, 40, { zGradingiem: false }).zyskOczekiwany,
    );
  });

  it('na miejscu zostają tylko boxy (i PSA, jeśli z gradingiem)', () => {
    const k = kosztySymulacji(testoweDane(), 3, { naMiejscu: true, zGradingiem: false });
    expect(k.pozycje.map((p) => p.nazwa)).toEqual(['Boxy (3 szt.)']);
    expect(k.razem).toBe(900);
    const zPsa = kosztySymulacji(testoweDane(), 3, { naMiejscu: true });
    expect(zPsa.razem).toBeCloseTo(900 + 600 + 100);
    expect(zPsa.wagaKg).toBe(0);
  });
});
