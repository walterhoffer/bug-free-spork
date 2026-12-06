import { Dane } from '../data/typy';
import { eur, jpy, zl } from './pieniadze';

/** Proste, okrągłe dane do testów logiki. */
export function testoweDane(zmiany: Partial<Dane> = {}): Dane {
  return {
    kursy: { EUR: 4, USD: 4, JPY: 0.02 },
    koszty: [
      { id: 'boxy', etap: 'zakup', nazwa: 'Boxy', kwota: zl(1000), status: 'zaplacone' },
      { id: 'ems', etap: 'import', nazwa: 'EMS', kwota: jpy(10000), status: 'szacunek' },
      { id: 'psa', etap: 'grading', nazwa: 'PSA', kwota: eur(25), ilosc: 6, status: 'znane' },
    ],
    import: { wartoscCelna: [jpy(50000)], stawkaCla: 10, stawkaVat: 20 },
    ceny: {
      umbreon: { 10: zl(1000), 9: zl(400), 8: zl(200) },
      espeon: { 10: zl(800), 9: zl(300), 8: zl(200) },
    },
    cenyBezGradingu: { umbreon: zl(300), espeon: zl(100) },
    obrazki: { umbreon: 'umbreon.jpg', espeon: 'espeon.jpg' },
    populacja: {
      umbreon: { 10: 1246, 9: 139, 8: 17 },
      espeon: { 10: 621, 9: 105, 8: 11 },
    },
    dataPopulacji: '2026-12-06',
    karty: [
      { id: 'U1', pokemon: 'umbreon', numer: '044/040', status: 'w-drodze' },
      { id: 'U2', pokemon: 'umbreon', numer: '044/040', status: 'w-drodze' },
      { id: 'U3', pokemon: 'umbreon', numer: '044/040', status: 'w-drodze' },
      { id: 'E1', pokemon: 'espeon', numer: '043/040', status: 'w-drodze' },
      { id: 'E2', pokemon: 'espeon', numer: '043/040', status: 'w-drodze' },
      { id: 'E3', pokemon: 'espeon', numer: '043/040', status: 'w-drodze' },
    ],
    resztaBoxow: { sztuk: 3, cenaZaZestaw: zl(100), sprzedane: [] },
    ustawienia: { prowizjaSprzedazy: 5, spadekCen: 20, podatek: 0, dataZakupu: '2026-12-06' },
    symulacja: {
      cenaBoxu: zl(300),
      prowizjaNaBox: zl(20),
      zasilenieProc: 5,
      wagaBoxuKg: 0.75,
      wagaOpakowaniaKg: 0.5,
      emsStala: zl(50),
      emsZaKg: zl(40),
      odprawa: zl(30),
      progCla: eur(150),
      gradingZaKarte: eur(25),
      wysylkaPsa: zl(100),
      maxBoxow: 20,
      limitBagazu: eur(430),
    },
    wyjazd: {
      lot: zl(3000),
      noclegZaNoc: zl(200),
      jedzenieDziennie: zl(100),
      transportDziennie: zl(30),
      dojazdLotnisko: zl(60),
      ubezpieczenie: zl(100),
      internet: zl(50),
      dni: 7,
      osoby: 1,
    },
    ...zmiany,
  };
}
