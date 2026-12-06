/**
 * Pierwszy dzień, w którym sprzedaż rzeczy ruchomej nie jest przychodem w PIT:
 * po upływie pół roku, licząc od końca miesiąca nabycia (art. 10 ust. 1 pkt 8 ustawy o PIT).
 * Zwraca datę RRRR-MM-DD.
 */
export function wolneOdPitOd(dataZakupu: string): string {
  const [r, m] = dataZakupu.split('-').map(Number);
  const d = new Date(Date.UTC(r, m - 1 + 7, 1));
  return d.toISOString().slice(0, 10);
}
