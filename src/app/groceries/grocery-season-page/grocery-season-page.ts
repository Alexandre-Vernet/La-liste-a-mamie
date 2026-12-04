import { Component, computed, inject, signal } from '@angular/core';
import { Grocery } from '../grocery.model';
import { GroceryService } from '../grocery.service';
import { groceryIcon } from '../grocery-icons';
import {
  ALL_YEAR_LABEL,
  ALL_YEAR_PRODUCTS,
  PRODUCTS_BY_SEASON,
  SEASON_ICONS,
  SEASON_LABELS,
  SEASON_ORDER,
  Season,
  currentSeason,
} from '../grocery-seasons';

interface CatalogProduct {
  readonly name: string;
  readonly icon: string;
  readonly added: boolean;
  readonly actionLabel: string;
}

interface CatalogGroup {
  readonly name: string;
  readonly slug: string;
  readonly products: readonly CatalogProduct[];
}

interface SeasonTab {
  readonly value: Season;
  readonly label: string;
  readonly icon: string;
}

interface SeasonParticle {
  readonly id: number;
  readonly emoji: string;
  readonly left: number;
  readonly delay: number;
  readonly duration: number;
  readonly size: number;
}

interface BurstPiece {
  readonly id: number;
  readonly emoji: string;
  readonly left: number;
  readonly delay: number;
  readonly rotate: string;
}

interface PendingUndo {
  readonly message: string;
  readonly grocery: Grocery;
}

const UNDO_DURATION_MS = 5000;
const PARTICLE_COUNT = 14;
const BURST_PIECE_COUNT = 24;
const BURST_DURATION_MS = 1200;

const SEASON_PARTICLE_EMOJIS: Readonly<Record<Season, readonly string[]>> = {
  printemps: ['🌸', '🌷', '🦋', '🌱'],
  ete: ['☀️', '🍓', '🦋', '🌻'],
  automne: ['🍂', '🍁', '🌰', '🎃'],
  hiver: ['❄️', '⛄', '✨'],
};

@Component({
  selector: 'app-grocery-season-page',
  templateUrl: './grocery-season-page.html',
  styleUrl: './grocery-season-page.scss',
})
export class GrocerySeasonPage {
  protected readonly groceryService = inject(GroceryService);

  protected readonly seasonTabs: readonly SeasonTab[] = SEASON_ORDER.map((value) => ({
    value,
    label: SEASON_LABELS[value],
    icon: SEASON_ICONS[value],
  }));

  protected readonly selectedSeason = signal<Season>(currentSeason());
  protected readonly particles = signal<readonly SeasonParticle[]>(
    buildParticles(this.selectedSeason()),
  );
  protected readonly burst = signal<readonly BurstPiece[]>([]);
  protected readonly pendingUndo = signal<PendingUndo | null>(null);

  private undoTimeout?: ReturnType<typeof setTimeout>;
  private burstTimeout?: ReturnType<typeof setTimeout>;

  private readonly seasonProducts = computed<readonly CatalogProduct[]>(() =>
    PRODUCTS_BY_SEASON[this.selectedSeason()].map((name) => this.toCatalogProduct(name)),
  );

  private readonly allYearProducts = computed<readonly CatalogProduct[]>(() =>
    ALL_YEAR_PRODUCTS.map((name) => this.toCatalogProduct(name)),
  );

  protected readonly groups = computed<readonly CatalogGroup[]>(() => [
    {
      name: SEASON_LABELS[this.selectedSeason()],
      slug: 'saison-courante',
      products: this.seasonProducts(),
    },
    { name: ALL_YEAR_LABEL, slug: 'toute-lannee', products: this.allYearProducts() },
  ]);

  protected readonly headerIcon = computed(() => SEASON_ICONS[this.selectedSeason()]);

  protected readonly summary = computed(() => {
    const count = this.seasonProducts().length;
    const label = SEASON_LABELS[this.selectedSeason()].toLocaleLowerCase('fr-FR');

    if (count === 0) {
      return `Aucun fruit ou légume de ${label} dans le catalogue.`;
    }

    return count > 1 ? `${count} fruits et légumes de ${label}` : `1 fruit ou légume de ${label}`;
  });

  protected selectSeason(season: Season): void {
    if (season === this.selectedSeason()) {
      return;
    }

    this.selectedSeason.set(season);
    this.particles.set(buildParticles(season));
    this.burstSeason(season);
  }

  protected toggle(name: string): void {
    if (this.groceryService.containsActive(name)) {
      const removed = this.groceryService.removeByName(name);

      if (removed) {
        this.offerUndo(removed);
      }

      return;
    }

    if (this.groceryService.contains(name)) {
      this.groceryService.reactivate(name);
      return;
    }

    this.groceryService.add(name);
  }

  protected undo(): void {
    const pending = this.pendingUndo();

    if (!pending) {
      return;
    }

    clearTimeout(this.undoTimeout);
    this.groceryService.restore([pending.grocery]);
    this.pendingUndo.set(null);
  }

  private toCatalogProduct(name: string): CatalogProduct {
    const added = this.groceryService.containsActive(name);

    return {
      name,
      icon: groceryIcon(name),
      added,
      actionLabel: added ? `Retirer ${name} de la liste` : `Ajouter ${name} à la liste`,
    };
  }

  private offerUndo(grocery: Grocery): void {
    clearTimeout(this.undoTimeout);
    this.pendingUndo.set({ message: `« ${grocery.name} » supprimé`, grocery });
    this.undoTimeout = setTimeout(() => this.pendingUndo.set(null), UNDO_DURATION_MS);
  }

  private burstSeason(season: Season): void {
    const emojis = SEASON_PARTICLE_EMOJIS[season];

    clearTimeout(this.burstTimeout);
    this.burst.set(
      Array.from({ length: BURST_PIECE_COUNT }, (_, i) => ({
        id: i,
        emoji: emojis[i % emojis.length],
        left: Math.random() * 100,
        delay: Math.random() * 0.3,
        rotate: `rotate(${Math.random() * 360}deg)`,
      })),
    );
    this.burstTimeout = setTimeout(() => this.burst.set([]), BURST_DURATION_MS);
  }
}

function buildParticles(season: Season): readonly SeasonParticle[] {
  const emojis = SEASON_PARTICLE_EMOJIS[season];

  return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    id: i,
    emoji: emojis[i % emojis.length],
    left: Math.random() * 100,
    delay: Math.random() * 8,
    duration: 8 + Math.random() * 6,
    size: 0.9 + Math.random() * 0.8,
  }));
}
