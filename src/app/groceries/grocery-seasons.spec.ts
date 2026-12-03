import { describe, expect, it } from 'vitest';
import { ALL_YEAR_PRODUCTS, PRODUCTS_BY_SEASON, currentSeason, seasonsOf } from './grocery-seasons';

describe('seasonsOf', () => {
  it('returns the seasons a product spans, in calendar order', () => {
    // La fraise est disponible de mai à août : printemps puis été.
    expect(seasonsOf('fraise')).toEqual(['printemps', 'ete']);
  });

  it('returns a single season for a product only available in that season', () => {
    expect(seasonsOf('potiron')).toEqual(['automne', 'hiver']);
  });

  it('ignores case, accents and surrounding whitespace', () => {
    expect(seasonsOf('  FRAISE  ')).toEqual(seasonsOf('fraise'));
    expect(seasonsOf('chateigne')).toEqual([]);
    expect(seasonsOf('châtaigne')).toEqual(['automne', 'hiver']);
  });

  it("falls back to no season (toute l'année) for a product absent from the calendar", () => {
    // Fruit exotique sans saison française (importé) : pas dans le calendrier Greenpeace.
    expect(seasonsOf('banane')).toEqual([]);
    // Légume disponible toute l'année : volontairement absent de la table.
    expect(seasonsOf('carotte')).toEqual([]);
  });
});

describe('currentSeason', () => {
  it('maps each month to its season', () => {
    expect(currentSeason(new Date(2026, 0, 15))).toBe('hiver');
    expect(currentSeason(new Date(2026, 3, 15))).toBe('printemps');
    expect(currentSeason(new Date(2026, 6, 15))).toBe('ete');
    expect(currentSeason(new Date(2026, 10, 22))).toBe('automne');
    expect(currentSeason(new Date(2026, 11, 25))).toBe('hiver');
  });
});

describe('PRODUCTS_BY_SEASON', () => {
  it('lists fraise under both printemps and ete', () => {
    expect(PRODUCTS_BY_SEASON.printemps).toContain('fraise');
    expect(PRODUCTS_BY_SEASON.ete).toContain('fraise');
  });

  it("never lists a toute l'année product under a season", () => {
    for (const products of Object.values(PRODUCTS_BY_SEASON)) {
      expect(products).not.toContain('carotte');
      expect(products).not.toContain('banane');
    }
  });
});

describe('ALL_YEAR_PRODUCTS', () => {
  it('contains products with no French season, whether year-round or exotic', () => {
    expect(ALL_YEAR_PRODUCTS).toContain('carotte');
    expect(ALL_YEAR_PRODUCTS).toContain('banane');
  });

  it('does not contain a product that has a specific season', () => {
    expect(ALL_YEAR_PRODUCTS).not.toContain('fraise');
  });
});
