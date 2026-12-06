import { testoweDane } from './testowe-dane';
import { kosztyWyjazdu } from './wyjazd';

// Dane testowe: lot 3000, pokój 200/noc, jedzenie 100/dzień, transport 30/dzień,
// lotnisko 60, ubezpieczenie 100, internet 50 (kwoty na osobę poza pokojem); domyślnie 1 osoba.
describe('koszty wyjazdu', () => {
  it('liczy noce jako dni − 1 i sumuje pozycje', () => {
    const k = kosztyWyjazdu(testoweDane(), 7);
    expect(k.noce).toBe(6);
    expect(k.razem).toBe(3000 + 6 * 200 + 7 * 100 + 7 * 30 + 60 + 100 + 50);
    expect(k.pozycje[1].nazwa).toBe('Nocleg (6 nocy, 1 pokój)');
  });

  it('dwie osoby: wszystko razy dwa poza noclegiem (jeden pokój)', () => {
    const jedna = kosztyWyjazdu(testoweDane(), 7, 1);
    const dwie = kosztyWyjazdu(testoweDane(), 7, 2);
    const nocleg = 6 * 200;
    expect(dwie.pokoje).toBe(1);
    expect(dwie.razem).toBe(2 * (jedna.razem - nocleg) + nocleg);
    expect(dwie.naOsobe).toBeCloseTo(dwie.razem / 2);
    expect(dwie.pozycje[0].nazwa).toBe('Lot w obie strony × 2 os.');
  });

  it('trzy osoby to dwa pokoje', () => {
    expect(kosztyWyjazdu(testoweDane(), 7, 3).pokoje).toBe(2);
  });

  it('koszt dzienny na miejscu nie zawiera lotów', () => {
    const k = kosztyWyjazdu(testoweDane(), 7, 2);
    expect(k.dziennieNaMiejscu).toBeCloseTo((k.razem - 2 * 3000) / 7);
  });

  it('odmienia noce', () => {
    expect(kosztyWyjazdu(testoweDane(), 2).pozycje[1].nazwa).toBe('Nocleg (1 noc, 1 pokój)');
    expect(kosztyWyjazdu(testoweDane(), 4).pozycje[1].nazwa).toBe('Nocleg (3 noce, 1 pokój)');
    expect(kosztyWyjazdu(testoweDane(), 13).pozycje[1].nazwa).toBe('Nocleg (12 nocy, 1 pokój)');
  });
});
