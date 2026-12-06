import { Dane, Etap, Kwota, StatusKosztu } from '../data/typy';
import { formatLiczba, naPln, zl } from './pieniadze';

export interface PozycjaKosztu {
  id: string;
  etap: Etap;
  nazwa: string;
  kwota: Kwota;
  ilosc: number;
  pln: number;
  status: StatusKosztu;
  notatka?: string;
  /** true = policzone przez aplikację (cło, VAT). */
  wyliczone?: boolean;
}

export interface WyliczenieImportu {
  podstawaCla: number;
  clo: number;
  podstawaVat: number;
  vat: number;
  cloFaktyczne: boolean;
  vatFaktyczny: boolean;
}

export function wyliczImport(dane: Dane): WyliczenieImportu {
  const { import: imp, kursy } = dane;
  const podstawaCla = imp.wartoscCelna.reduce((s, k) => s + naPln(k, kursy), 0);
  const clo = imp.faktyczneClo ? naPln(imp.faktyczneClo, kursy) : (podstawaCla * imp.stawkaCla) / 100;
  const podstawaVat = podstawaCla + clo;
  const vat = imp.faktycznyVat ? naPln(imp.faktycznyVat, kursy) : (podstawaVat * imp.stawkaVat) / 100;
  return {
    podstawaCla,
    clo,
    podstawaVat,
    vat,
    cloFaktyczne: !!imp.faktyczneClo,
    vatFaktyczny: !!imp.faktycznyVat,
  };
}

export function pozycjeKosztow(dane: Dane): PozycjaKosztu[] {
  const zwykle: PozycjaKosztu[] = dane.koszty.map((k) => {
    const ilosc = k.ilosc ?? 1;
    return { ...k, ilosc, pln: naPln(k.kwota, dane.kursy) * ilosc };
  });
  const imp = wyliczImport(dane);
  const celne: PozycjaKosztu[] = [
    {
      id: 'clo',
      etap: 'import',
      nazwa: `Cło ${formatLiczba(dane.import.stawkaCla)}%`,
      kwota: dane.import.faktyczneClo ?? zl(imp.clo),
      ilosc: 1,
      pln: imp.clo,
      status: imp.cloFaktyczne ? 'zaplacone' : 'szacunek',
      wyliczone: !imp.cloFaktyczne,
    },
    {
      id: 'vat',
      etap: 'import',
      nazwa: `VAT importowy ${formatLiczba(dane.import.stawkaVat)}%`,
      kwota: dane.import.faktycznyVat ?? zl(imp.vat),
      ilosc: 1,
      pln: imp.vat,
      status: imp.vatFaktyczny ? 'zaplacone' : 'szacunek',
      wyliczone: !imp.vatFaktyczny,
    },
  ];
  const ostatniImport = zwykle.map((p) => p.etap).lastIndexOf('import');
  return [...zwykle.slice(0, ostatniImport + 1), ...celne, ...zwykle.slice(ostatniImport + 1)];
}

export interface PodsumowanieKosztow {
  razem: number;
  wgStatusu: Record<StatusKosztu, number>;
  wgEtapu: Record<Etap, number>;
}

export function podsumujKoszty(pozycje: PozycjaKosztu[]): PodsumowanieKosztow {
  const wgStatusu: Record<StatusKosztu, number> = { zaplacone: 0, znane: 0, szacunek: 0 };
  const wgEtapu: Record<Etap, number> = { zakup: 0, import: 0, grading: 0 };
  let razem = 0;
  for (const p of pozycje) {
    razem += p.pln;
    wgStatusu[p.status] += p.pln;
    wgEtapu[p.etap] += p.pln;
  }
  return { razem, wgStatusu, wgEtapu };
}
