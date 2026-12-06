import { Component, computed, inject, signal } from '@angular/core';
import { InwestycjaStore } from '../../inwestycja.store';
import { naPln } from '../../logika/pieniadze';
import { kosztyWyjazdu } from '../../logika/wyjazd';
import { FORMAT_PIPES } from '../../ui/format.pipes';
import { KalkulatorZakupu } from './kalkulator-zakupu';

@Component({
  selector: 'app-wyjazd-page',
  imports: [KalkulatorZakupu, ...FORMAT_PIPES],
  templateUrl: './wyjazd.page.html',
  styleUrl: './wyjazd.page.scss',
})
export class WyjazdPage {
  private readonly store = inject(InwestycjaStore);

  protected readonly dni = signal(this.store.dane.wyjazd.dni);
  protected readonly osoby = signal(this.store.dane.wyjazd.osoby);
  protected readonly liczbyOsob = [1, 2, 3, 4];
  protected readonly koszty = computed(() =>
    kosztyWyjazdu(this.store.dane, this.dni(), this.osoby()),
  );
  protected readonly loty = computed(
    () => this.osoby() * naPln(this.store.dane.wyjazd.lot, this.store.dane.kursy),
  );

  protected ustawDni(e: Event): void {
    this.dni.set(Number((e.target as HTMLInputElement).value));
  }
}
