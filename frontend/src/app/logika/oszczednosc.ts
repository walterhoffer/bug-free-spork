import { Dane } from '../data/typy';
import { naPln } from './pieniadze';
import { kosztEms, PozycjaSymulacji } from './symulacja';

export interface ZakupTowaru {
  /** Wartość towaru w zł (cena w Japonii). */
  wartosc: number;
  /** Waga paczki w kg. Brak: szacunek z wartości, jak dla boxów z symulacji. */
  wagaKg?: number;
  /** Zgłaszasz towar na lotnisku niezależnie od limitu (np. bo jest na sprzedaż). */
  zawszeZglaszaj?: boolean;
  /** Bilet i inne koszty wyjazdu, odejmowane od oszczędności. */
  kosztPodrozy?: number;
}

export interface WariantZakupu {
  pozycje: PozycjaSymulacji[];
  /** Wszystko ponad wartość towaru. */
  dodatkowe: number;
  razem: number;
}

export interface PorownanieZakupu {
  wagaKg: number;
  wagaSzacowana: boolean;
  zenmarket: WariantZakupu;
  osobiscie: WariantZakupu;
  /** Ile mniej płacisz osobiście (przed kosztem podróży). */
  oszczednosc: number;
  /** Oszczędność jako ułamek wartości towaru. */
  procent: number;
  /** Oszczędność po odjęciu kosztu podróży. */
  netto: number;
  /** Od jakiej wartości towaru oszczędność pokrywa koszt podróży (null: brak kosztu albo > 200 000 zł). */
  progPodrozy: number | null;
}

function wariant(wartosc: number, pozycje: PozycjaSymulacji[]): WariantZakupu {
  const dodatkowe = pozycje.reduce((s, p) => s + p.pln, 0);
  return {
    pozycje: [{ nazwa: 'Towar', pln: wartosc }, ...pozycje],
    dodatkowe,
    razem: wartosc + dodatkowe,
  };
}

/** Szacowana waga paczki z wartości towaru: tyle boxów, ile wychodzi z ceny, plus karton. */
export function szacowanaWaga(dane: Dane, wartosc: number): number {
  const s = dane.symulacja;
  return (wartosc / naPln(s.cenaBoxu, dane.kursy)) * s.wagaBoxuKg + s.wagaOpakowaniaKg;
}

/**
 * Ten sam towar kupiony przez ZenMarket (prowizja, zasilenie konta, EMS, odprawa, cło, VAT)
 * albo osobiście w Japonii i przywieziony w bagażu (cło i VAT tylko powyżej limitu albo gdy
 * zgłaszasz towar sam).
 */
export function porownajZakup(dane: Dane, zakup: ZakupTowaru): PorownanieZakupu {
  const s = dane.symulacja;
  const pln = (k: Parameters<typeof naPln>[0]) => naPln(k, dane.kursy);
  const { wartosc, zawszeZglaszaj = false, kosztPodrozy = 0 } = zakup;
  const { stawkaCla, stawkaVat } = dane.import;
  const procCla = stawkaCla.toLocaleString('pl-PL');

  const wagaSzacowana = zakup.wagaKg === undefined || !(zakup.wagaKg > 0);
  const paczka = kosztEms(dane, wagaSzacowana ? szacowanaWaga(dane, wartosc) : zakup.wagaKg!);

  // Przez ZenMarket: prowizja w tej samej proporcji do ceny co przy boxach.
  const stawkaProwizji = pln(s.prowizjaNaBox) / pln(s.cenaBoxu);
  const prowizja = wartosc * stawkaProwizji;
  const zasilenie = ((wartosc + prowizja + paczka.pln) * s.zasilenieProc) / 100;
  const celna = wartosc + paczka.pln;
  const zClem = celna > pln(s.progCla);
  const clo = zClem ? (celna * stawkaCla) / 100 : 0;
  const vat = ((celna + clo) * stawkaVat) / 100;
  const zenmarket = wariant(wartosc, [
    {
      nazwa: 'Prowizja ZenMarket',
      pln: prowizja,
      opis: `ok. ${(stawkaProwizji * 100).toLocaleString('pl-PL', { maximumFractionDigits: 1 })}% ceny, jak przy boxach`,
    },
    { nazwa: `Zasilenie konta ZenMarket (${s.zasilenieProc}%)`, pln: zasilenie },
    {
      nazwa: 'EMS Japonia → Polska',
      pln: paczka.pln,
      opis: `paczka ${paczka.wagaKg.toLocaleString('pl-PL')} kg`,
    },
    { nazwa: 'Obsługa odprawy celnej', pln: pln(s.odprawa) },
    {
      nazwa: `Cło ${procCla}%`,
      pln: clo,
      opis: zClem ? 'od towaru z wysyłką' : 'wartość poniżej progu zwolnienia z cła',
    },
    { nazwa: `VAT importowy ${stawkaVat}%`, pln: vat, opis: 'od towaru z wysyłką i cłem' },
  ]);

  // Osobiście: w limicie bez opłat; powyżej (albo gdy zgłaszasz) cło i VAT od wartości towaru.
  const zglaszasz = zawszeZglaszaj || wartosc > pln(s.limitBagazu);
  const cloOsobiscie = zglaszasz ? (wartosc * stawkaCla) / 100 : 0;
  const vatOsobiscie = zglaszasz ? ((wartosc + cloOsobiscie) * stawkaVat) / 100 : 0;
  const opisZgloszenia = zglaszasz
    ? zawszeZglaszaj
      ? 'zgłaszasz towar na lotnisku'
      : 'powyżej limitu w bagażu, od całej wartości'
    : 'w limicie bagażu podróżnego';
  const osobiscie = wariant(wartosc, [
    { nazwa: `Cło ${procCla}%`, pln: cloOsobiscie, opis: opisZgloszenia },
    { nazwa: `VAT ${stawkaVat}%`, pln: vatOsobiscie, opis: opisZgloszenia },
  ]);

  const oszczednosc = zenmarket.razem - osobiscie.razem;
  return {
    wagaKg: paczka.wagaKg,
    wagaSzacowana,
    zenmarket,
    osobiscie,
    oszczednosc,
    procent: wartosc > 0 ? oszczednosc / wartosc : 0,
    netto: oszczednosc - kosztPodrozy,
    progPodrozy:
      kosztPodrozy > 0 ? progPodrozy(dane, { ...zakup, kosztPodrozy: 0 }, kosztPodrozy) : null,
  };
}

const MAX_PROGU = 200_000;

/**
 * Wartość towaru (co 50 zł), od której oszczędność już zawsze pokrywa koszt podróży.
 * Szukamy liniowo, bo oszczędność skacze na progach: waga EMS, a zwłaszcza limit bagażu,
 * za którym nagle dochodzą cło i VAT.
 */
function progPodrozy(dane: Dane, zakup: ZakupTowaru, kosztPodrozy: number): number | null {
  let ostatniePonizej = 0;
  for (let w = 50; w <= MAX_PROGU; w += 50) {
    const p = porownajZakup(dane, { ...zakup, wartosc: w });
    if (p.oszczednosc < kosztPodrozy) ostatniePonizej = w;
  }
  return ostatniePonizej >= MAX_PROGU ? null : ostatniePonizej + 50;
}
