import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Przegląd · Umbreon & Espeon PSA',
    loadComponent: () => import('./features/przeglad/przeglad.page').then((m) => m.PrzegladPage),
  },
  {
    path: 'koszty',
    title: 'Koszty · Umbreon & Espeon PSA',
    loadComponent: () => import('./features/koszty/koszty.page').then((m) => m.KosztyPage),
  },
  {
    path: 'scenariusze',
    title: 'Scenariusze · Umbreon & Espeon PSA',
    loadComponent: () =>
      import('./features/scenariusze/scenariusze.page').then((m) => m.ScenariuszePage),
  },
  {
    path: 'symulacja',
    title: 'Symulacja · Umbreon & Espeon PSA',
    loadComponent: () => import('./features/symulacja/symulacja.page').then((m) => m.SymulacjaPage),
  },
  {
    path: 'wyjazd',
    title: 'Wyjazd do Tokio · Umbreon & Espeon PSA',
    loadComponent: () => import('./features/wyjazd/wyjazd.page').then((m) => m.WyjazdPage),
  },
  {
    path: 'ceny',
    title: 'Ceny i karty · Umbreon & Espeon PSA',
    loadComponent: () => import('./features/ceny/ceny.page').then((m) => m.CenyPage),
  },
  { path: '**', redirectTo: '' },
];
