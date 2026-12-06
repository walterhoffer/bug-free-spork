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
    const koszt = [1, 3, 10, 20].map((n) => symuluj(DANE, n, 20).kosztNaSlab);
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
});
