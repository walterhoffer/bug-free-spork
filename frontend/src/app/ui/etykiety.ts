import { Etap, Pokemon, StatusKarty, StatusKosztu } from '../data/typy';

export const NAZWA_POKEMONA: Record<Pokemon, string> = { umbreon: 'Umbreon ex', espeon: 'Espeon ex' };

export const NAZWA_ETAPU: Record<Etap, string> = {
  zakup: 'Zakup w Japonii',
  import: 'Wysyłka i odprawa',
  grading: 'Grading PSA',
};

export const ETAPY: readonly Etap[] = ['zakup', 'import', 'grading'];

export const STATUS_KOSZTU: Record<StatusKosztu, string> = {
  zaplacone: 'zapłacone',
  znane: 'znane',
  szacunek: 'szacunek',
};

export const STATUS_KARTY: Record<StatusKarty, string> = {
  'w-drodze': 'w drodze z Japonii',
  'u-mnie': 'u mnie',
  'u-psa': 'w PSA',
  oceniona: 'oceniona',
  sprzedana: 'sprzedana',
};
