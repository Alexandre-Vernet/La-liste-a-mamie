import { GROCERY_CATEGORIES, normalize } from './grocery-dictionary';

export type Season = 'printemps' | 'ete' | 'automne' | 'hiver';

export const SEASON_ORDER: readonly Season[] = ['printemps', 'ete', 'automne', 'hiver'];

export const SEASON_LABELS: Readonly<Record<Season, string>> = {
  printemps: 'Printemps',
  ete: 'Été',
  automne: 'Automne',
  hiver: 'Hiver',
};

export const SEASON_ICONS: Readonly<Record<Season, string>> = {
  printemps: '🌸',
  ete: '☀️',
  automne: '🍂',
  hiver: '❄️',
};

export const ALL_YEAR_LABEL = "Toute l'année";

const SEASON_BY_MONTH: Readonly<Record<number, Season>> = {
  1: 'hiver',
  2: 'hiver',
  3: 'printemps',
  4: 'printemps',
  5: 'printemps',
  6: 'ete',
  7: 'ete',
  8: 'ete',
  9: 'automne',
  10: 'automne',
  11: 'automne',
  12: 'hiver',
};

// Mois de disponibilité en France pour les fruits et légumes du catalogue,
// d'après le calendrier Greenpeace (greenpeace.fr/guetteur/calendrier). Un
// produit absent de cette table (fruit exotique importé, herbe aromatique,
// légume disponible toute l'année comme la carotte ou l'oignon...) est
// considéré disponible toute l'année, faute de saison française à lui donner.
const SEASONAL_MONTHS: Readonly<Record<string, readonly number[]>> = {
  abricot: [6, 7, 8],
  artichaut: [4, 5, 6, 7, 8, 9],
  asperge: [3, 4, 5, 6, 7],
  aubergine: [5, 6, 7, 8, 9, 10],
  blette: [3, 4, 5, 6, 7, 8, 9, 10],
  brocoli: [6, 7, 8, 9, 10, 11],
  cardon: [11],
  cassis: [6, 7, 8],
  // Approximation : union du céleri-branche et du céleri-rave du calendrier
  // Greenpeace, qui distingue les deux alors que le catalogue n'a qu'une entrée.
  céleri: [1, 2, 3, 7, 8, 9, 10, 11, 12],
  cerise: [5, 6, 7],
  châtaigne: [10, 11, 12],
  chou: [1, 3, 9, 10, 11, 12],
  'chou de Bruxelles': [1, 2, 3, 9, 10, 11, 12],
  'chou rouge': [1, 2, 8, 9, 10, 11, 12],
  // Pas d'entrée « chou vert » dans le calendrier Greenpeace : on reprend
  // celle du chou générique, le plus proche.
  'chou vert': [1, 3, 9, 10, 11, 12],
  'chou-fleur': [3, 4, 5, 9, 10, 11],
  citron: [1, 2, 3, 4, 6, 10, 11, 12],
  citrouille: [11],
  clémentine: [1, 2, 11, 12],
  concombre: [4, 5, 6, 7, 8, 9, 10],
  courgette: [5, 6, 7, 8, 9, 10],
  échalote: [10, 11, 12],
  endive: [1, 2, 3, 4, 10, 12],
  fenouil: [6, 7, 8, 9, 10, 11],
  fève: [4, 5, 6, 7],
  fraise: [5, 6, 7, 8],
  framboise: [6, 7, 8, 10],
  groseille: [6, 7, 8],
  'haricot vert': [6, 7, 8, 9, 10],
  kiwi: [1, 2, 3, 11, 12],
  laitue: [4, 5, 6, 7, 8, 9, 10],
  mâche: [1, 2, 11, 12],
  mandarine: [1, 2, 11, 12],
  melon: [6, 7, 8, 9],
  mirabelle: [8, 9],
  mûre: [8, 9],
  myrtille: [7, 8, 9, 10],
  navet: [1, 2, 3, 4, 5, 10, 11, 12],
  nectarine: [7, 8],
  noisette: [8, 9, 10],
  noix: [9, 10],
  orange: [1, 2, 3, 11, 12],
  panais: [1, 2, 3, 9, 10, 11, 12],
  'patate douce': [9, 10],
  'petit pois': [4, 5, 6, 7],
  pamplemousse: [1, 2, 3, 4, 5, 6],
  pastèque: [6, 7, 8, 9],
  pêche: [6, 7, 8, 9],
  poire: [1, 2, 3, 4, 7, 8, 9, 10, 11, 12],
  poireau: [1, 2, 3, 4, 9, 10, 11, 12],
  poivron: [6, 7, 8, 9],
  pomme: [1, 2, 3, 4, 6, 8, 9, 10, 11, 12],
  potiron: [9, 10, 11, 12],
  prune: [6, 7, 8, 9],
  radis: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  raisin: [8, 9, 10],
  rhubarbe: [5, 6, 7],
  rutabaga: [10, 11, 12],
  salsifis: [1, 2, 3, 10, 11, 12],
  tomate: [5, 6, 7, 8, 9, 10],
  topinambour: [1, 2, 3, 10, 11, 12],
};

const SEASONAL_MONTHS_BY_NORMALIZED_NAME: ReadonlyMap<string, readonly number[]> = new Map(
  Object.entries(SEASONAL_MONTHS).map(([name, months]) => [normalize(name), months] as const),
);

// Une liste de mois vide signifie « toute l'année » (voir le commentaire sur SEASONAL_MONTHS).
export function seasonsOf(name: string): readonly Season[] {
  const months = SEASONAL_MONTHS_BY_NORMALIZED_NAME.get(normalize(name));

  if (!months) {
    return [];
  }

  const seasons = new Set(months.map((month) => SEASON_BY_MONTH[month]));

  return SEASON_ORDER.filter((season) => seasons.has(season));
}

export function currentSeason(date: Date = new Date()): Season {
  return SEASON_BY_MONTH[date.getMonth() + 1];
}

const FRUITS_AND_VEGETABLES =
  GROCERY_CATEGORIES.find((category) => category.name === 'Fruits & légumes')?.products ?? [];

function buildProductsBySeason(): Readonly<Record<Season, readonly string[]>> {
  const bySeason: Record<Season, string[]> = { printemps: [], ete: [], automne: [], hiver: [] };

  for (const product of FRUITS_AND_VEGETABLES) {
    for (const season of seasonsOf(product)) {
      bySeason[season].push(product);
    }
  }

  return bySeason;
}

function buildAllYearProducts(): readonly string[] {
  return FRUITS_AND_VEGETABLES.filter((product) => seasonsOf(product).length === 0);
}

export const PRODUCTS_BY_SEASON: Readonly<Record<Season, readonly string[]>> =
  buildProductsBySeason();

export const ALL_YEAR_PRODUCTS: readonly string[] = buildAllYearProducts();
