import { porownajZakup, szacowanaWaga } from './oszczednosc';
import { testoweDane } from './testowe-dane';

// Dane testowe: box 300 zł / 0,75 kg, prowizja 20 zł na box, EMS 50 zł + 40 zł/kg,
// odprawa 30 zł, próg cła 150 € = 600 zł, limit bagażu 430 € = 1720 zł, cło 10%, VAT 20%.
describe('porównanie zakupu: ZenMarket vs osobiście', () => {
  it('przez ZenMarket dolicza prowizję, zasilenie, EMS, odprawę, cło i VAT', () => {
    const p = porownajZakup(testoweDane(), { wartosc: 900, wagaKg: 3 });
    const z = p.zenmarket;
    const kwota = (nazwa: string) => z.pozycje.find((x) => x.nazwa.startsWith(nazwa))!.pln;
    expect(kwota('Prowizja')).toBeCloseTo(60); // 900 × 20/300
    expect(kwota('EMS')).toBeCloseTo(170); // 50 + 3 × 40
    expect(kwota('Zasilenie')).toBeCloseTo((900 + 60 + 170) * 0.05);
    expect(kwota('Obsługa')).toBe(30);
    expect(kwota('Cło')).toBeCloseTo(1070 * 0.1);
    expect(kwota('VAT')).toBeCloseTo(1070 * 1.1 * 0.2);
    expect(z.razem).toBeCloseTo(900 + z.dodatkowe);
  });

  it('osobiście w limicie bagażu płacisz tylko za towar', () => {
    const p = porownajZakup(testoweDane(), { wartosc: 900 });
    expect(p.osobiscie.razem).toBe(900);
    expect(p.oszczednosc).toBeCloseTo(p.zenmarket.dodatkowe);
  });

  it('powyżej limitu albo przy zgłoszeniu osobiście płacisz cło i VAT od towaru', () => {
    const ponad = porownajZakup(testoweDane(), { wartosc: 2000 });
    expect(ponad.osobiscie.razem).toBeCloseTo(2000 * 1.1 * 1.2);
    const zgloszone = porownajZakup(testoweDane(), { wartosc: 900, zawszeZglaszaj: true });
    expect(zgloszone.osobiscie.razem).toBeCloseTo(900 * 1.1 * 1.2);
    // Nawet wtedy osobiście jest taniej: odpada prowizja, EMS i VAT od wysyłki.
    expect(ponad.oszczednosc).toBeGreaterThan(0);
  });

  it('waga bez podania jest szacowana z wartości', () => {
    expect(szacowanaWaga(testoweDane(), 900)).toBeCloseTo(3 * 0.75 + 0.5);
    const p = porownajZakup(testoweDane(), { wartosc: 900 });
    expect(p.wagaSzacowana).toBe(true);
    expect(p.wagaKg).toBe(3);
  });

  it('próg podróży: od tej wartości oszczędność zawsze pokrywa koszt wyjazdu', () => {
    const koszt = 1000;
    const p = porownajZakup(testoweDane(), { wartosc: 900, kosztPodrozy: koszt });
    expect(p.netto).toBeCloseTo(p.oszczednosc - koszt);
    const prog = p.progPodrozy!;
    expect(prog).toBeGreaterThan(0);
    for (const w of [prog, prog + 500, prog * 3]) {
      expect(porownajZakup(testoweDane(), { wartosc: w }).oszczednosc).toBeGreaterThanOrEqual(
        koszt,
      );
    }
    expect(porownajZakup(testoweDane(), { wartosc: prog - 50 }).oszczednosc).toBeLessThan(koszt);
  });
});
