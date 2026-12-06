import { testoweDane } from './testowe-dane';
import { kosztyWyjazdu } from './wyjazd';

// Dane testowe: lot 3000, nocleg 200/noc, jedzenie 100/dzień, transport 30/dzień,
// lotnisko 60, ubezpieczenie 100, internet 50.
describe('koszty wyjazdu', () => {
  it('liczy noce jako dni − 1 i sumuje pozycje', () => {
    const k = kosztyWyjazdu(testoweDane(), 7);
    expect(k.noce).toBe(6);
    expect(k.razem).toBe(3000 + 6 * 200 + 7 * 100 + 7 * 30 + 60 + 100 + 50);
    expect(k.pozycje[1].nazwa).toBe('Nocleg (6 nocy)');
  });

  it('koszt dzienny na miejscu nie zawiera lotu', () => {
    const k = kosztyWyjazdu(testoweDane(), 7);
    expect(k.dziennieNaMiejscu).toBeCloseTo((k.razem - 3000) / 7);
  });

  it('odmienia noce', () => {
    expect(kosztyWyjazdu(testoweDane(), 2).pozycje[1].nazwa).toBe('Nocleg (1 noc)');
    expect(kosztyWyjazdu(testoweDane(), 4).pozycje[1].nazwa).toBe('Nocleg (3 noce)');
  });
});
