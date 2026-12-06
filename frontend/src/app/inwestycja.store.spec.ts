import { TestBed } from '@angular/core/testing';
import { InwestycjaStore } from './inwestycja.store';

describe('InwestycjaStore', () => {
  let store: InstanceType<typeof InwestycjaStore>;

  beforeEach(() => {
    store = TestBed.inject(InwestycjaStore);
    store.resetuj();
  });

  it('starts with every unknown grade set to 10', () => {
    expect(Object.values(store.oceny())).toEqual([10, 10, 10, 10, 10, 10]);
  });

  it('recomputes the scenario when a grade changes', () => {
    const przed = store.scenariusz().zysk;
    store.ustawOcene('U1', 8);
    expect(store.oceny()['U1']).toBe(8);
    expect(store.scenariusz().zysk).toBeLessThan(przed);
  });

  it('applies presets per Pokémon', () => {
    store.zastosuj('po-jednej-9');
    expect(store.oceny()).toEqual({ U1: 10, U2: 10, U3: 9, E1: 10, E2: 10, E3: 9 });
    store.zastosuj('po-jednej-10');
    expect(store.oceny()).toEqual({ U1: 10, U2: 9, U3: 9, E1: 10, E2: 9, E3: 9 });
  });

  it('price drop lowers the expected profit and is clamped', () => {
    store.ustawSpadek(0);
    const bez = store.analiza().zyskOczekiwany;
    store.ustawSpadek(30);
    expect(store.analiza().zyskOczekiwany).toBeLessThan(bez);
    store.ustawSpadek(-5);
    expect(store.spadekCen()).toBe(0);
  });

  it('cost per slab subtracts the leftover box sales', () => {
    const { razem } = store.koszty();
    expect(store.kosztNaSlab() * 6).toBeCloseTo(razem - store.zwrotZReszty());
  });
});
