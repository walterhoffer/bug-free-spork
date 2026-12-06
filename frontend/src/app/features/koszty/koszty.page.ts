import { Component, computed, inject } from '@angular/core';
import { InwestycjaStore } from '../../inwestycja.store';
import { FORMAT_PIPES } from '../../ui/format.pipes';
import { ETAPY, NAZWA_ETAPU, STATUS_KOSZTU } from '../../ui/etykiety';
import { StatusKosztu } from '../../data/typy';

@Component({
  selector: 'app-koszty-page',
  imports: [...FORMAT_PIPES],
  templateUrl: './koszty.page.html',
  styleUrl: './koszty.page.scss',
})
export class KosztyPage {
  protected readonly store = inject(InwestycjaStore);
  protected readonly nazwaEtapu = NAZWA_ETAPU;
  protected readonly statusKosztu = STATUS_KOSZTU;
  protected readonly statusy: StatusKosztu[] = ['zaplacone', 'znane', 'szacunek'];
  protected readonly opisStatusu: Record<StatusKosztu, string> = {
    zaplacone: 'już wydane',
    znane: 'z cennika, do zapłaty',
    szacunek: 'może się zmienić',
  };
  protected readonly dane = this.store.dane;

  protected readonly grupy = computed(() =>
    ETAPY.map((etap) => ({
      etap,
      pozycje: this.store.pozycje().filter((p) => p.etap === etap),
      suma: this.store.koszty().wgEtapu[etap],
    })),
  );

  protected udzial(kwota: number): number {
    return (kwota / this.store.koszty().razem) * 100;
  }
}
