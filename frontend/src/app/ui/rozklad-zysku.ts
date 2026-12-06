import { Component, computed, input } from '@angular/core';
import { histogram, WariantZZyskiem } from '../logika/analiza';
import { FORMAT_PIPES } from './format.pipes';

/** Histogram zysku: każdy słupek to przedział zysku, wysokość to szansa. */
@Component({
  selector: 'app-rozklad-zysku',
  imports: [...FORMAT_PIPES],
  templateUrl: './rozklad-zysku.html',
  styleUrl: './rozklad-zysku.scss',
})
export class RozkladZysku {
  readonly warianty = input.required<WariantZZyskiem[]>();
  readonly srednia = input.required<number>();
  /** Zysk przy wybranych ocenach: jego słupek jest wyróżniony. */
  readonly wybrany = input<number>();
  readonly szerokosc = input(250);

  protected readonly h = computed(() => histogram(this.warianty(), this.szerokosc()));
  protected readonly maxP = computed(() => Math.max(...this.h().kubelki.map((k) => k.p)));
  protected readonly start = computed(() => this.h().kubelki[0]?.od ?? 0);
  protected readonly koniec = computed(() => this.h().kubelki.at(-1)?.do ?? 0);

  protected czyWybrany(i: number): boolean {
    const w = this.wybrany();
    if (w === undefined) return false;
    const kubelki = this.h().kubelki;
    const k = kubelki[i];
    const ostatni = i === kubelki.length - 1;
    return (w >= k.od || i === 0) && (w < k.do || ostatni);
  }

  /** Pozycja średniej w % szerokości wykresu. */
  protected readonly pozycjaSredniej = computed(() => {
    const zakres = this.koniec() - this.start();
    return zakres > 0 ? ((this.srednia() - this.start()) / zakres) * 100 : 0;
  });
}
