import { TestBed } from '@angular/core/testing';
import { GroceryCatalogPage } from './grocery-catalog-page';
import { GroceryService } from '../grocery.service';

describe('GroceryCatalogPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [GroceryCatalogPage] }).compileComponents();
  });

  it('should list products grouped by category', async () => {
    const fixture = TestBed.createComponent(GroceryCatalogPage);
    await fixture.whenStable();

    const headings: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('h2'));
    const categoryTitles = headings.map((el) => el.textContent?.trim());

    expect(categoryTitles).toContain('Fruits & légumes');
    expect(categoryTitles.length).toBeGreaterThan(1);
  });

  it('should add a product to the list and mark it as added', async () => {
    const fixture = TestBed.createComponent(GroceryCatalogPage);
    await fixture.whenStable();

    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.product'),
    );
    const beurreButton = buttons.find(
      (button) => button.querySelector('.label')?.textContent?.trim() === 'beurre',
    );
    expect(beurreButton).toBeTruthy();
    expect(beurreButton!.getAttribute('aria-pressed')).toBe('false');

    beurreButton!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const service = TestBed.inject(GroceryService);
    expect(service.visible().some((item) => item.name === 'beurre')).toBe(true);
    expect(beurreButton!.classList.contains('added')).toBe(true);
    expect(beurreButton!.getAttribute('aria-pressed')).toBe('true');
  });

  it('should remove an already-added product on a second click, with an undo', async () => {
    const fixture = TestBed.createComponent(GroceryCatalogPage);
    await fixture.whenStable();

    const findBeurreButton = (): HTMLButtonElement => {
      const buttons: HTMLButtonElement[] = Array.from(
        fixture.nativeElement.querySelectorAll('.product'),
      );
      return buttons.find(
        (button) => button.querySelector('.label')?.textContent?.trim() === 'beurre',
      )!;
    };

    findBeurreButton().click();
    fixture.detectChanges();
    await fixture.whenStable();

    const service = TestBed.inject(GroceryService);
    expect(service.visible().some((item) => item.name === 'beurre')).toBe(true);

    findBeurreButton().click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.visible().some((item) => item.name === 'beurre')).toBe(false);
    expect(findBeurreButton().classList.contains('added')).toBe(false);

    const undoButton: HTMLButtonElement = fixture.nativeElement.querySelector('.undo-toast button');
    expect(undoButton).toBeTruthy();

    undoButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.visible().some((item) => item.name === 'beurre')).toBe(true);
  });

  it('should no longer highlight a product once it has been purchased', async () => {
    const fixture = TestBed.createComponent(GroceryCatalogPage);
    await fixture.whenStable();

    const findBeurreButton = (): HTMLButtonElement => {
      const buttons: HTMLButtonElement[] = Array.from(
        fixture.nativeElement.querySelectorAll('.product'),
      );
      return buttons.find(
        (button) => button.querySelector('.label')?.textContent?.trim() === 'beurre',
      )!;
    };

    findBeurreButton().click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(findBeurreButton().classList.contains('added')).toBe(true);

    const service = TestBed.inject(GroceryService);
    const beurre = service.visible().find((item) => item.name === 'beurre')!;
    service.toggle(beurre.id);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.visible().some((item) => item.name === 'beurre')).toBe(true);
    expect(findBeurreButton().classList.contains('added')).toBe(false);
    expect(findBeurreButton().getAttribute('aria-pressed')).toBe('false');
  });

  it('should put a purchased product back on the list on click, instead of failing to re-add it', async () => {
    const fixture = TestBed.createComponent(GroceryCatalogPage);
    await fixture.whenStable();

    const findBeurreButton = (): HTMLButtonElement => {
      const buttons: HTMLButtonElement[] = Array.from(
        fixture.nativeElement.querySelectorAll('.product'),
      );
      return buttons.find(
        (button) => button.querySelector('.label')?.textContent?.trim() === 'beurre',
      )!;
    };

    findBeurreButton().click();
    fixture.detectChanges();
    await fixture.whenStable();

    const service = TestBed.inject(GroceryService);
    const beurre = service.visible().find((item) => item.name === 'beurre')!;
    service.toggle(beurre.id);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(findBeurreButton().classList.contains('added')).toBe(false);

    findBeurreButton().click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.visible().filter((item) => item.name === 'beurre')).toHaveLength(1);
    expect(service.visible().find((item) => item.name === 'beurre')?.done).toBe(false);
    expect(findBeurreButton().classList.contains('added')).toBe(true);
  });

  it('should find "fraise" when searching the 🍓 emoji', async () => {
    const fixture = TestBed.createComponent(GroceryCatalogPage);
    await fixture.whenStable();

    const searchInput: HTMLInputElement = fixture.nativeElement.querySelector(
      'input[aria-label="Chercher un produit"]',
    );
    searchInput.value = '🍓';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.product'),
    );
    const labels = buttons.map((button) => button.querySelector('.label')?.textContent?.trim());
    expect(labels).toEqual(['fraise']);
  });

  it('should rank an exact match first, in its rayon, when searching', async () => {
    const fixture = TestBed.createComponent(GroceryCatalogPage);
    await fixture.whenStable();

    const searchInput: HTMLInputElement = fixture.nativeElement.querySelector(
      'input[aria-label="Chercher un produit"]',
    );
    searchInput.value = 'eau';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    const headings: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('h2'));
    expect(headings[0]?.textContent?.trim()).toBe('Boissons');

    const firstCategorySection = headings[0]!.closest('.category');
    const firstLabel = firstCategorySection?.querySelector('.label')?.textContent?.trim();
    expect(firstLabel).toBe('eau');
  });
});
