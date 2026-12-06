# bug-free-spork

Frontend: Angular 22 + NgRx SignalStore w `frontend/`. Testy: `npm test`, build: `npm run build` (oba w `frontend/`).

## Aplikacja
Kalkulator kosztów i zysku jednej inwestycji: 3 japońskie boxy Pokémon → 6 kart do PSA. Plan i model: [docs/plan-pokemon.md](docs/plan-pokemon.md).
- Wszystkie dane są w `frontend/src/app/data/inwestycja.data.ts`. Bez bazy i localStorage. Format opisuje komentarz na początku pliku.
- Przy aktualizacji danych (zapłacony koszt, ocena z PSA, sprzedaż) zmieniaj tylko ten plik. Wpisuj surowe kwoty w oryginalnej walucie, nigdy wyniki: sumy, VAT, cło i zysk liczy `frontend/src/app/logika/`.
- Założenia owijaj w `szac(…)`. Po zmianie danych uruchom `npm test`.

## Workflow
- `main` jest chroniony: każda zmiana idzie przez branch i pull request. Nigdy nie pushuj na `main`.
- Zadania są na tablicy GitHub Projects: https://github.com/users/walterhoffer/projects/1
- Flow agentów (tablica → worktree → PR → review) jest opisane w [docs/agent-workflow.md](docs/agent-workflow.md). Ten dokument jest źródłem prawdy. Zmiany procesu wprowadzaj najpierw tam.
- Flow ma status **projekt**: nie zakładaj, że `/run-board` albo agenci implementer i reviewer już istnieją.
