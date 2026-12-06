/**
 * ============================================================================
 *  JEDYNE MIEJSCE Z DANYMI. Wszystkie wyniki (sumy, VAT, cło, zysk, szanse)
 *  liczy aplikacja: tutaj wpisuj tylko surowe liczby.
 * ============================================================================
 *
 *  Zasady:
 *  - Kwoty wpisuj w oryginalnej walucie: zl(…), eur(…), usd(…), jpy(…).
 *    Drugi argument to źródło, np. 'Cardmarket, najtańsza oferta, 2026-12-06'.
 *  - Założenie owijaj w szac(…), żeby na ekranie było oznaczone jako szacunek.
 *  - Koszt: status 'zaplacone' | 'znane' | 'szacunek'. Zapłaciłeś? Zmień na 'zaplacone'
 *    i popraw kwotę na faktyczną.
 *  - Po odprawie wpisz IMPORT.faktyczneClo / faktycznyVat: zastąpią wyliczenie.
 *  - Karta wróciła z PSA? Ustaw status: 'oceniona' i ocena: 10 | 9 | 8.
 *    Sprzedana? status: 'sprzedana' i sprzedanaZa: eur(…) (cena brutto, przed prowizją).
 *    Scenariusze i szanse same zawężą się do kart, których ocena jest jeszcze nieznana.
 *  - Sprzedany otwarty zestaw: dopisz cenę do RESZTA_BOXOW.sprzedane.
 */
import { eur, jpy, szac, usd, zl } from '../logika/pieniadze';
import { Dane } from './typy';

const KURSY: Dane['kursy'] = {
  EUR: 4.25,
  USD: 3.65,
  // 37 500 ¥ zapłacone przez ZenMarket = 1045,84 zł (0,02789 zł/¥). Po odjęciu 5% za
  // zasilenie konta wychodzi 0,026561 zł/¥. Wcześniejsze 2,40 zł/100 ¥ z rozmowy było nieaktualne.
  JPY: 0.026561,
};

const KOSZTY: Dane['koszty'] = [
  // Płatność w ZenMarket: 37 500 ¥ = 1045,84 zł. Pięć pozycji poniżej sumuje się do tej kwoty.
  {
    id: 'box-ehfr2',
    etap: 'zakup',
    nazwa: 'Box #1 (ehfr2)',
    kwota: jpy(11500, 'ZenMarket, zamówienie ehfr2'),
    status: 'zaplacone',
    notatka: 'Dostawa do magazynu w Japonii w cenie.',
  },
  {
    id: 'box-ehfr3',
    etap: 'zakup',
    nazwa: 'Box #2 (ehfr3)',
    kwota: jpy(12000, 'ZenMarket, zamówienie ehfr3'),
    status: 'zaplacone',
  },
  {
    id: 'box-ehfr5',
    etap: 'zakup',
    nazwa: 'Box #3 (ehfr5)',
    kwota: jpy(11490, 'ZenMarket, zamówienie ehfr5'),
    status: 'zaplacone',
  },
  {
    id: 'prowizja-zenmarket',
    etap: 'zakup',
    nazwa: 'Prowizja ZenMarket',
    kwota: jpy(2510, 'ZenMarket: 37 500 ¥ − 34 990 ¥ za boxy'),
    status: 'zaplacone',
    notatka: 'Konsolidacja i standardowe pakowanie 0 zł.',
  },
  {
    id: 'zasilenie-zakup',
    etap: 'zakup',
    nazwa: 'Zasilenie konta ZenMarket (5%)',
    kwota: zl(49.8025, 'różnica między 1045,84 zł a 37 500 ¥ po kursie 0,026561 zł/¥'),
    status: 'zaplacone',
  },
  {
    id: 'ems',
    etap: 'import',
    nazwa: 'EMS Japonia → Polska',
    kwota: szac(jpy(8800, 'Japan Post EMS, paczka 2,5–3 kg')),
    status: 'szacunek',
    notatka: 'Jeśli paczka zmieści się w 2,5 kg: 7 750 ¥.',
  },
  {
    id: 'ems-zasilenie',
    etap: 'import',
    nazwa: 'Zasilenie konta ZenMarket pod EMS (5%)',
    kwota: szac(jpy(440, '5% od 8 800 ¥')),
    status: 'szacunek',
  },
  {
    id: 'odprawa',
    etap: 'import',
    nazwa: 'Obsługa odprawy celnej',
    kwota: szac(zl(30)),
    status: 'szacunek',
    notatka: 'Rezerwa: dokładna opłata przewoźnika niepotwierdzona.',
  },
  {
    id: 'psa',
    etap: 'grading',
    nazwa: 'PSA Frankfurt, usługa Value',
    kwota: eur(34.99, 'Cennik PSA Frankfurt'),
    ilosc: 6,
    status: 'znane',
    notatka: 'Termin 90–100 dni roboczych.',
  },
  {
    id: 'psa-wysylka',
    etap: 'grading',
    nazwa: 'Wysyłka do PSA i z powrotem + materiały',
    kwota: szac(zl(110)),
    status: 'szacunek',
    notatka: 'Koszt zwrotu PSA pokaże przy składaniu zgłoszenia.',
  },
];

const IMPORT: Dane['import'] = {
  // Wartość celna = towar + transport do UE. Prowizje ZenMarket nie wchodzą.
  wartoscCelna: [jpy(34990, 'boxy'), jpy(8800, 'EMS')],
  stawkaCla: 2.7, // 0%, jeśli zostanie uznane pochodzenie japońskie (umowa UE–Japonia)
  stawkaVat: 23,
};

const CENY: Dane['ceny'] = {
  umbreon: {
    10: eur(325, 'Cardmarket, najtańsza oferta, 2026-12-06'),
    9: eur(200, 'Cardmarket, oferty ok. 200 €, 2026-12-06'),
    8: eur(99.98, 'Cardmarket, najtańsza oferta, 2026-12-06'),
  },
  espeon: {
    10: eur(279, 'Cardmarket, najtańsza oferta, 2026-12-06'),
    9: eur(119.99, 'Cardmarket, najtańsza oferta, 2026-12-06'),
    8: szac(zl(200, 'brak danych')),
  },
};

const CENY_BEZ_GRADINGU: Dane['cenyBezGradingu'] = {
  umbreon: usd(87, 'wycena rynkowa raw, grudzień 2026'),
  espeon: usd(45, 'sprzedaże raw $40–48, grudzień 2026'),
};

const OBRAZKI: Dane['obrazki'] = {
  umbreon: 'https://www.pokemon-card.com/assets/images/card_images/large/MF/050594_P_BURAKKIIEKKUSU.jpg',
  espeon: 'https://www.pokemon-card.com/assets/images/card_images/large/MF/050593_P_EFUIIEKKUSU.jpg',
};

const POPULACJA: Dane['populacja'] = {
  umbreon: { 10: 1246, 9: 139, 8: 17 },
  espeon: { 10: 621, 9: 105, 8: 11 },
};

const KARTY: Dane['karty'] = [
  { id: 'U1', pokemon: 'umbreon', numer: '044/040', status: 'w-drodze' },
  { id: 'U2', pokemon: 'umbreon', numer: '044/040', status: 'w-drodze' },
  { id: 'U3', pokemon: 'umbreon', numer: '044/040', status: 'w-drodze' },
  { id: 'E1', pokemon: 'espeon', numer: '043/040', status: 'w-drodze' },
  { id: 'E2', pokemon: 'espeon', numer: '043/040', status: 'w-drodze' },
  { id: 'E3', pokemon: 'espeon', numer: '043/040', status: 'w-drodze' },
];

const RESZTA_BOXOW: Dane['resztaBoxow'] = {
  sztuk: 3,
  cenaZaZestaw: szac(zl(125, 'proponowana cena, OLX / Vinted')),
  sprzedane: [],
};

const USTAWIENIA: Dane['ustawienia'] = {
  prowizjaSprzedazy: 5,
  spadekCen: 20,
  podatek: 0,
  dataZakupu: '2026-12-06',
};

export const DANE: Dane = {
  kursy: KURSY,
  koszty: KOSZTY,
  import: IMPORT,
  ceny: CENY,
  cenyBezGradingu: CENY_BEZ_GRADINGU,
  obrazki: OBRAZKI,
  populacja: POPULACJA,
  dataPopulacji: '2026-12-06',
  karty: KARTY,
  resztaBoxow: RESZTA_BOXOW,
  ustawienia: USTAWIENIA,
};
