import { Component, computed, inject, signal } from '@angular/core';
import { OCENY, Ocena, POKEMONY } from '../../data/typy';
import { InwestycjaStore, Ustawienie } from '../../inwestycja.store';
import { szansaZyskuPowyzej } from '../../logika/analiza';
import { opisLiczebnosci, policzOceny } from '../../logika/prawdopodobienstwo';
import { NAZWA_POKEMONA } from '../../ui/etykiety';
import { FORMAT_PIPES } from '../../ui/format.pipes';

/** Poniżej tej szansy wiersz tabeli jest domyślnie ukryty. */
const RZADKI = 0.001;

@Component({
  selector: 'app-scenariusze-page',
  imports: [...FORMAT_PIPES],
  templateUrl: './scenariusze.page.html',
  styleUrl: './scenariusze.page.scss',
})
export class ScenariuszePage {
  protected readonly store = inject(InwestycjaStore);
  protected readonly oceny = OCENY;
  protected readonly nazwa = NAZWA_POKEMONA;
  protected readonly pokazRzadkie = signal(false);

  protected readonly ustawienia: { id: Ustawienie; nazwa: string }[] = [
    { id: 'same-10', nazwa: 'Same 10' },
    { id: 'po-jednej-9', nazwa: 'Po jednej 9' },
    { id: 'po-jednej-10', nazwa: 'Po jednej 10' },
    { id: 'same-9', nazwa: 'Same 9' },
    { id: 'same-8', nazwa: 'Same 8' },
  ];

  protected readonly kolumny = computed(() =>
    POKEMONY.map((pokemon) => ({
      pokemon,
      karty: this.store.dane.karty.filter((k) => k.pokemon === pokemon),
    })),
  );

  protected readonly liczebnosc = computed(() => policzOceny(this.store.oceny()));
  protected readonly opis = computed(() => opisLiczebnosci(this.liczebnosc()));

  protected readonly szansaTegoWyniku = computed(() => {
    const l = this.liczebnosc();
    return this.store.analiza().wiersze.find((w) => w.n10 === l.n10 && w.n9 === l.n9 && w.n8 === l.n8)?.p ?? 0;
  });

  protected readonly progi = computed(() => {
    const warianty = this.store.analiza().warianty;
    const max = warianty.at(-1)?.zysk ?? 0;
    // Progi powyżej najlepszego możliwego wyniku miałyby zawsze 0%.
    return [0, 1000, 2000, 3000, 4000, 5000, 6000]
      .filter((prog) => prog === 0 || prog <= max)
      .map((prog) => ({ prog, p: szansaZyskuPowyzej(warianty, prog) }));
  });

  protected readonly wiersze = computed(() => {
    const wszystkie = this.store.analiza().wiersze;
    return this.pokazRzadkie() ? wszystkie : wszystkie.filter((w) => w.p >= RZADKI);
  });

  protected readonly ukryte = computed(() => this.store.analiza().wiersze.length - this.wiersze().length);

  protected readonly maxSzansa = computed(() => Math.max(...this.store.analiza().wiersze.map((w) => w.p)));

  protected wybierz(id: string, ocena: Ocena): void {
    this.store.ustawOcene(id, ocena);
  }

  protected spadek(e: Event): void {
    this.store.ustawSpadek(Number((e.target as HTMLInputElement).value));
  }
}
