import { Kursy, Kwota, Waluta } from '../data/typy';

function kwota(waluta: Waluta) {
  return (k: number, zrodlo?: string): Kwota => (zrodlo ? { kwota: k, waluta, zrodlo } : { kwota: k, waluta });
}

export const zl = kwota('PLN');
export const eur = kwota('EUR');
export const usd = kwota('USD');
export const jpy = kwota('JPY');

/** Oznacza kwotę jako założenie. */
export function szac(k: Kwota): Kwota {
  return { ...k, szacunek: true };
}

export function naPln(k: Kwota, kursy: Kursy): number {
  return k.waluta === 'PLN' ? k.kwota : k.kwota * kursy[k.waluta];
}

export function zaokr(n: number, miejsca = 2): number {
  const m = 10 ** miejsca;
  return Math.round(n * m) / m;
}

const SYMBOL: Record<Waluta, string> = { PLN: 'zł', EUR: '€', USD: '$', JPY: '¥' };

/**
 * Spacja tysięcy także w liczbach 4-cyfrowych (pl-PL domyślnie pisze 2630, ale 11 500),
 * żeby kolumny kwot wyglądały spójnie. Typy TS nie znają jeszcze wartości 'always'.
 */
const GRUPUJ = { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions;

export function formatPln(n: number, miejsca = 0): string {
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    ...GRUPUJ,
    currency: 'PLN',
    minimumFractionDigits: miejsca,
    maximumFractionDigits: miejsca,
  }).format(n);
}

export function formatKwota(k: Kwota): string {
  const grosze = k.waluta !== 'JPY' && !Number.isInteger(k.kwota) ? 2 : 0;
  const liczba = new Intl.NumberFormat('pl-PL', {
    ...GRUPUJ,
    minimumFractionDigits: grosze,
    maximumFractionDigits: k.waluta === 'JPY' ? 0 : 2,
  }).format(k.kwota);
  return k.waluta === 'USD' ? `$${liczba}` : `${liczba} ${SYMBOL[k.waluta]}`;
}

export function formatLiczba(n: number): string {
  return new Intl.NumberFormat('pl-PL', { ...GRUPUJ, maximumFractionDigits: 2 }).format(n);
}

export function formatProcent(p: number): string {
  if (p > 0.999 && p < 1) return '> 99,9%';
  if (p > 0 && p < 0.000001) return '< 0,0001%';
  const proc = p * 100;
  const abs = Math.abs(proc);
  const miejsca = abs >= 100 ? 0 : abs >= 10 ? 1 : abs >= 0.1 ? 2 : 4;
  return `${new Intl.NumberFormat('pl-PL', { maximumFractionDigits: miejsca }).format(proc)}%`;
}
