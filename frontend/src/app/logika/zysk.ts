import { Dane, Karta, Ocena } from '../data/typy';
import { naPln } from './pieniadze';
import { Oceny } from './prawdopodobienstwo';

export interface RozbicieZysku {
  slaby: number;
  reszta: number;
  brutto: number;
  prowizja: number;
  koszty: number;
  przedPodatkiem: number;
  podatek: number;
  zysk: number;
}

/** Przychód brutto z jednej karty: faktyczna cena sprzedaży albo cena z tabeli minus spadek. */
export function przychodKarty(karta: Karta, ocena: Ocena, dane: Dane, spadekProc: number): number {
  if (karta.sprzedanaZa) return naPln(karta.sprzedanaZa, dane.kursy);
  return naPln(dane.ceny[karta.pokemon][ocena], dane.kursy) * (1 - spadekProc / 100);
}

/** Przychód brutto z otwartych zestawów: sprzedane po faktycznej cenie, reszta po założonej. */
export function przychodReszty(dane: Dane): number {
  const { sztuk, cenaZaZestaw, sprzedane } = dane.resztaBoxow;
  const faktyczne = sprzedane.reduce((s, k) => s + naPln(k, dane.kursy), 0);
  const pozostale = Math.max(0, sztuk - sprzedane.length);
  return faktyczne + pozostale * naPln(cenaZaZestaw, dane.kursy);
}

export function rozbij(slaby: number, reszta: number, koszty: number, dane: Dane): RozbicieZysku {
  const brutto = slaby + reszta;
  const prowizja = (brutto * dane.ustawienia.prowizjaSprzedazy) / 100;
  const przedPodatkiem = brutto - prowizja - koszty;
  const podatek = (Math.max(0, przedPodatkiem) * dane.ustawienia.podatek) / 100;
  return { slaby, reszta, brutto, prowizja, koszty, przedPodatkiem, podatek, zysk: przedPodatkiem - podatek };
}

export function zyskDlaOcen(oceny: Oceny, dane: Dane, koszty: number, spadekProc: number): RozbicieZysku {
  const slaby = dane.karty.reduce((s, k) => s + przychodKarty(k, oceny[k.id], dane, spadekProc), 0);
  return rozbij(slaby, przychodReszty(dane), koszty, dane);
}

/** Wariant odniesienia: sprzedaż wszystkich kart bez gradingu, bez kosztów etapu grading. */
export function zyskBezGradingu(dane: Dane, kosztyBezGradingu: number): RozbicieZysku {
  const slaby = dane.karty.reduce((s, k) => s + naPln(dane.cenyBezGradingu[k.pokemon], dane.kursy), 0);
  return rozbij(slaby, przychodReszty(dane), kosztyBezGradingu, dane);
}

/** Za ile łącznie trzeba sprzedać karty (brutto), żeby wyjść na zero. */
export function progOplacalnosci(dane: Dane, koszty: number): number {
  return koszty / (1 - dane.ustawienia.prowizjaSprzedazy / 100) - przychodReszty(dane);
}
