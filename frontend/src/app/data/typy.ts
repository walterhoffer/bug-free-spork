export type Waluta = 'PLN' | 'EUR' | 'USD' | 'JPY';

/** Kwota w oryginalnej walucie. Przeliczenie na zł robi logika, nigdy plik danych. */
export interface Kwota {
  kwota: number;
  waluta: Waluta;
  /** Skąd ta liczba: sklep, oferta, data. */
  zrodlo?: string;
  /** true = założenie, a nie cena z rynku. */
  szacunek?: boolean;
}

/** Ile zł kosztuje 1 jednostka waluty. */
export type Kursy = Record<Exclude<Waluta, 'PLN'>, number>;

/** zaplacone = już zapłacone; znane = kwota pewna, jeszcze niezapłacona; szacunek = założenie. */
export type StatusKosztu = 'zaplacone' | 'znane' | 'szacunek';

export type Etap = 'zakup' | 'import' | 'grading';

export interface Koszt {
  id: string;
  etap: Etap;
  nazwa: string;
  /** Cena jednostkowa. */
  kwota: Kwota;
  /** Domyślnie 1. */
  ilosc?: number;
  status: StatusKosztu;
  notatka?: string;
}

export interface ImportCelny {
  /** To, od czego urząd liczy cło: towar + transport do UE (bez prowizji ZenMarket). */
  wartoscCelna: Kwota[];
  /** Stawka cła w %. */
  stawkaCla: number;
  /** Stawka VAT w %. */
  stawkaVat: number;
  /** Po odprawie wpisz faktyczne kwoty: zastąpią wyliczenie. */
  faktyczneClo?: Kwota;
  faktycznyVat?: Kwota;
}

export type Pokemon = 'umbreon' | 'espeon';
export type Ocena = 8 | 9 | 10;
export const POKEMONY: readonly Pokemon[] = ['umbreon', 'espeon'];
export const OCENY: readonly Ocena[] = [10, 9, 8];

export type Ceny = Record<Pokemon, Record<Ocena, Kwota>>;

/** Liczba kart z daną oceną w raporcie populacji PSA. */
export type Populacja = Record<Pokemon, Record<Ocena, number>>;

export type StatusKarty = 'w-drodze' | 'u-mnie' | 'u-psa' | 'oceniona' | 'sprzedana';

export interface Karta {
  id: string;
  pokemon: Pokemon;
  numer: string;
  status: StatusKarty;
  /** Wpisz, gdy PSA zwróci ocenę. */
  ocena?: Ocena;
  /** Wpisz cenę, za którą faktycznie sprzedałeś (brutto, przed prowizją). */
  sprzedanaZa?: Kwota;
}

export interface ResztaBoxow {
  /** Ile otwartych zestawów (bez dwóch kart do PSA) sprzedajesz. */
  sztuk: number;
  cenaZaZestaw: Kwota;
  /** Faktyczne ceny sprzedanych zestawów. */
  sprzedane: Kwota[];
}

export interface Ustawienia {
  /** Prowizja platformy sprzedaży w %. */
  prowizjaSprzedazy: number;
  /** Domyślny spadek cen slabów w % (suwak w Scenariuszach). */
  spadekCen: number;
  /** Podatek dochodowy od zysku w %. 0, jeśli sprzedajesz po upływie pół roku. */
  podatek: number;
  /** Data zakupu boxów, RRRR-MM-DD. */
  dataZakupu: string;
}

export interface Dane {
  kursy: Kursy;
  koszty: Koszt[];
  import: ImportCelny;
  ceny: Ceny;
  cenyBezGradingu: Record<Pokemon, Kwota>;
  /** Adres obrazka karty (oficjalna baza pokemon-card.com, nie trzymamy plików w repo). */
  obrazki: Record<Pokemon, string>;
  populacja: Populacja;
  dataPopulacji: string;
  karty: Karta[];
  resztaBoxow: ResztaBoxow;
  ustawienia: Ustawienia;
}
