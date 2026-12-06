import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly zakladki = [
    { sciezka: '/', nazwa: 'Przegląd' },
    { sciezka: '/koszty', nazwa: 'Koszty' },
    { sciezka: '/scenariusze', nazwa: 'Scenariusze' },
    { sciezka: '/symulacja', nazwa: 'Symulacja' },
    { sciezka: '/wyjazd', nazwa: 'Wyjazd do Tokio', krotko: 'Tokio' },
    { sciezka: '/ceny', nazwa: 'Ceny i karty', krotko: 'Ceny' },
  ];
}
