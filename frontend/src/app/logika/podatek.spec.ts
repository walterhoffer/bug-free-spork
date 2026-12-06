import { wolneOdPitOd } from './podatek';

describe('wolneOdPitOd', () => {
  it('liczy pół roku od końca miesiąca zakupu', () => {
    expect(wolneOdPitOd('2026-12-06')).toBe('2027-07-01');
    expect(wolneOdPitOd('2026-12-31')).toBe('2027-07-01');
    expect(wolneOdPitOd('2026-01-15')).toBe('2026-08-01');
  });
});
