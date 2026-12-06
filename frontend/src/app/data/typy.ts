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

/**
 * Założenia do zakładki Symulacja: ile kosztowałby taki sam zakup przy innej liczbie boxów.
 * Z każdego boxa idą do PSA dwie karty (Umbreon i Espeon).
 */
export interface Symulacja {
  /** Cena jednego boxa na Mercari, z dostawą do magazynu ZenMarket. */
  cenaBoxu: Kwota;
  /** Prowizja ZenMarket liczona na jeden kupiony box. */
  prowizjaNaBox: Kwota;
  /** Opłata za zasilenie konta ZenMarket w % od wszystkiego, co płacisz w jenach. */
  zasilenieProc: number;
  wagaBoxuKg: number;
  /** Karton i wypełnienie paczki. */
  wagaOpakowaniaKg: number;
  /** EMS = stała + stawka za kg; waga paczki zaokrąglana w górę do 0,5 kg. */
  emsStala: Kwota;
  emsZaKg: Kwota;
  odprawa: Kwota;
  /** Poniżej tej wartości celnej cło wynosi 0 (VAT jest zawsze). */
  progCla: Kwota;
  gradingZaKarte: Kwota;
  /** Wysyłka do PSA i z powrotem, jedna paczka niezależnie od liczby kart. */
  wysylkaPsa: Kwota;
  /** Górna granica suwaka. */
  maxBoxow: number;
  /**
   * Limit wartości towaru w bagażu bez cła i VAT (podróż samolotem). Dotyczy towaru na
   * własny użytek; powyżej limitu cło i VAT płaci się od całej wartości.
   */
  limitBagazu: Kwota;
}

/** Założenia zakładki Wyjazd do Tokio. Kwoty na osobę, nocleg na pokój. */
export interface Wyjazd {
  /** Bilet lotniczy w obie strony. */
  lot: Kwota;
  /** Cena pokoju za noc (pokój dla dwóch osób). */
  noclegZaNoc: Kwota;
  jedzenieDziennie: Kwota;
  /** Metro i pociągi po mieście. */
  transportDziennie: Kwota;
  /** Dojazd z lotniska i na lotnisko, razem. */
  dojazdLotnisko: Kwota;
  ubezpieczenie: Kwota;
  /** eSIM albo inny internet na cały wyjazd. */
  internet: Kwota;
  /** Domyślna długość wyjazdu w dniach (noce = dni − 1). */
  dni: number;
  /** Domyślna liczba osób; na każde dwie osoby jeden pokój. */
  osoby: number;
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
  symulacja: Symulacja;
  wyjazd: Wyjazd;
}
