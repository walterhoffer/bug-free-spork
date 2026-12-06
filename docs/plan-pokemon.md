# Plan: kalkulator inwestycji Pokémon (3 boxy → 6 kart do PSA)

Aplikacja pokazuje koszty i możliwy zysk z jednej inwestycji. Trzy japońskie boxy **30th Celebration Premium Deck Set Espeon & Umbreon** kupione przez ZenMarket. Z każdego boxa Umbreon ex 044/040 i Espeon ex 043/040 idą do gradingu w PSA Frankfurt. Resztę zawartości boxów sprzedaję w Polsce.

## Zasada: dane wpisuję ręcznie, wyniki liczy kod

- Bez bazy danych i bez localStorage. Dane są w jednym pliku: [`frontend/src/app/data/inwestycja.data.ts`](../frontend/src/app/data/inwestycja.data.ts), a format opisuje komentarz na jego początku.
- W pliku są tylko surowe liczby w oryginalnej walucie, kursy, stawki, ceny, populacja PSA i statusy kart.
- VAT, cło, sumy, zysk, prawdopodobieństwa i próg opłacalności liczą czyste funkcje w `frontend/src/app/logika/`, pokryte testami.
- Każda kwota ma status: **zapłacone**, **znane** albo **szacunek**. Na ekranie widać, ile budżetu jest pewne.
- Wpisana ocena albo faktyczna cena sprzedaży zastępuje założenie, a scenariusze zawężają się do kart, których ocena jest jeszcze nieznana.

## Ekrany

| Ścieżka | Ekran | Zawartość |
|---|---|---|
| `/` | Przegląd | zysk oczekiwany, szansa na zysk, mediana, wynik pesymistyczny i optymistyczny (5%/95%), wkład, koszt na slab, próg opłacalności, porównanie ze sprzedażą bez gradingu, etapy |
| `/koszty` | Koszty | pasek udziału etapów, tabela pozycji po etapach ze statusami, wyliczenie cła i VAT, odzysk z reszty boxów |
| `/scenariusze` | Scenariusze | wybór oceny 8/9/10 dla każdej z 6 kart, suwak spadku cen 0–40%, rozbicie zysku, szansa na zysk ≥ X, tabela 28 wyników |
| `/ceny` | Ceny i karty | ceny po gradingu i bez gradingu ze źródłami, szanse ocen z raportu PSA, statusy kart, kursy walut |

## Architektura

| Warstwa | Pliki |
|---|---|
| Dane | `data/typy.ts`, `data/inwestycja.data.ts` |
| Logika | `logika/pieniadze.ts`, `koszty.ts`, `prawdopodobienstwo.ts`, `zysk.ts`, `analiza.ts` + testy |
| Stan | `inwestycja.store.ts`: SignalStore. Dane są stałe, a w stanie trzymane są tylko oceny wybrane w Scenariuszach i spadek cen (w pamięci) |
| Widoki | `features/przeglad`, `features/koszty`, `features/scenariusze`, `features/ceny`. Wykresy w czystym CSS, bez bibliotek |

## Model

- **Koszty:** pozycje z `KOSZTY` × ilość × kurs. Cło liczone jest od wartości celnej (boxy + EMS w jenach, bez prowizji ZenMarket), a VAT od wartości celnej powiększonej o cło. Po odprawie faktyczne kwoty zastępują wyliczenie.
- **Szanse ocen:** udział PSA 10/9/8 w raporcie populacji, osobno dla Umbreona i Espeona, przy założeniu niezależności ocen. Daje to 3⁶ = 729 układów, zgrupowanych w 28 wyników (liczba dziesiątek, dziewiątek i ósemek).
- **Zysk:** (slaby × (1 − spadek) + reszta boxów) × (1 − prowizja) − koszty − podatek. Spadek dotyczy tylko slabów jeszcze niesprzedanych.
- **Zysk oczekiwany:** średnia zysków ze wszystkich 729 układów, ważona ich prawdopodobieństwem.
- **Próg opłacalności:** łączna kwota brutto za 6 kart, przy której zysk wynosi 0.

## Korekty względem rozmowy z ChatGPT

| Co | Było | Jest | Dlaczego |
|---|---|---|---|
| Kurs jena | 2,40 zł / 100 ¥ | 2,695 zł / 100 ¥ | 37 500 ¥ zapłacone jako 1045,84 zł, po odjęciu 3,5% za zasilenie konta |
| EMS | 245 zł po kursie z płatności | 8 800 ¥ po kursie rynkowym + osobna pozycja: zasilenie konta 3,5% | prowizja widoczna jako osobny koszt |
| Podstawa cła i VAT | 1059,77 zł + EMS (z prowizjami) | 34 990 ¥ (faktyczne ceny boxów) + 8 800 ¥ | prowizja ZenMarket nie wchodzi do wartości celnej |
| Umbreon PSA 9 / PSA 8 | 325 zł / 200 zł „szacunek” | ok. 200 € / 99,98 € (Cardmarket) | ceny z rynku europejskiego zamiast założeń |
| Podatek | pominięty | pole `podatek` (domyślnie 0%) + data zakupu | sprzedaż rzeczy ruchomych przed upływem pół roku od końca miesiąca zakupu podlega PIT. Do potwierdzenia u księgowego |
| Szanse ocen | podawane jako prognoza | pokazywane z ostrzeżeniem | raport PSA obejmuje karty wyselekcjonowane przez właścicieli, a prosto z boxa szanse mogą być niższe |

## Założenia, które wciąż są szacunkami

- Ceny PSA 10 i PSA 9 to **najtańsze oferty**, a nie transakcje. Dlatego suwak spadku cen jest na pierwszym planie.
- Espeon PSA 8: 200 zł, brak danych.
- Reszta boxa: 125 zł za otwarty zestaw.
- Wysyłka do PSA i z powrotem: 110 zł. Obsługa odprawy: 30 zł.
- Cło 2,7%. Może wynieść 0%, jeśli zostanie uznane pochodzenie z Japonii.
- Wysyłkę slabów do kupujących opłacają kupujący.
