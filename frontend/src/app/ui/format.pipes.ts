import { Pipe, PipeTransform } from '@angular/core';
import { Kwota } from '../data/typy';
import { formatKwota, formatLiczba, formatPln, formatProcent } from '../logika/pieniadze';

@Pipe({ name: 'pln' })
export class PlnPipe implements PipeTransform {
  transform(n: number, miejsca = 0, zeZnakiem = false): string {
    const tekst = formatPln(n, miejsca);
    return zeZnakiem && n > 0 ? `+${tekst}` : tekst;
  }
}

@Pipe({ name: 'kwota' })
export class KwotaPipe implements PipeTransform {
  transform(k: Kwota): string {
    return formatKwota(k);
  }
}

@Pipe({ name: 'procent' })
export class ProcentPipe implements PipeTransform {
  transform(p: number): string {
    return formatProcent(p);
  }
}

@Pipe({ name: 'liczba' })
export class LiczbaPipe implements PipeTransform {
  transform(n: number): string {
    return formatLiczba(n);
  }
}

export const FORMAT_PIPES = [PlnPipe, KwotaPipe, ProcentPipe, LiczbaPipe] as const;
