import { TestBed } from '@angular/core/testing';
import { GrocerySeasonPage } from './grocery-season-page';
import { GroceryService } from '../grocery.service';

describe('GrocerySeasonPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [GrocerySeasonPage] }).compileComponents();
  });

  function seasonTab(fixture: { nativeElement: HTMLElement }, label: string): HTMLButtonElement {
    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.season-tab'),
    );
    return buttons.find((button) => button.textContent?.trim().includes(label))!;
  }

  function productButton(fixture: { nativeElement: HTMLElement }, name: string): HTMLButtonElement {
    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.product'),
    );
    return buttons.find((button) => button.querySelector('.label')?.textContent?.trim() === name)!;
  }

  it('should highlight exactly one season tab by default', async () => {
    const fixture = TestBed.createComponent(GrocerySeasonPage);
    await fixture.whenStable();

    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.season-tab'),
    );
    const pressed = buttons.filter((button) => button.getAttribute('aria-pressed') === 'true');
    expect(pressed.length).toBe(1);
  });

  it('should list fraise when the "Été" tab is selected', async () => {
    const fixture = TestBed.createComponent(GrocerySeasonPage);
    await fixture.whenStable();

    seasonTab(fixture, 'Été').click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(productButton(fixture, 'fraise')).toBeTruthy();
  });

  it('should not list fraise when the "Hiver" tab is selected', async () => {
    const fixture = TestBed.createComponent(GrocerySeasonPage);
    await fixture.whenStable();

    seasonTab(fixture, 'Hiver').click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(productButton(fixture, 'fraise')).toBeFalsy();
  });

  it('should list a year-round product under "Toute l\'année" regardless of the selected tab', async () => {
    const fixture = TestBed.createComponent(GrocerySeasonPage);
    await fixture.whenStable();

    seasonTab(fixture, 'Hiver').click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(productButton(fixture, 'carotte')).toBeTruthy();
  });

  it('should not list non-food catalogue categories, like "Crémerie & œufs"', async () => {
    const fixture = TestBed.createComponent(GrocerySeasonPage);
    await fixture.whenStable();

    const headings: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('h2'));
    const categoryTitles = headings.map((el) => el.textContent?.trim());

    expect(categoryTitles).not.toContain('Crémerie & œufs');
    expect(productButton(fixture, 'beurre')).toBeFalsy();
  });

  it('should add a product to the list and mark it as added', async () => {
    const fixture = TestBed.createComponent(GrocerySeasonPage);
    await fixture.whenStable();

    seasonTab(fixture, 'Été').click();
    fixture.detectChanges();
    await fixture.whenStable();

    const button = productButton(fixture, 'fraise');
    button.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const service = TestBed.inject(GroceryService);
    expect(service.visible().some((item) => item.name === 'fraise')).toBe(true);
    expect(button.classList.contains('added')).toBe(true);
  });

  it('should no longer highlight a product once it has been purchased', async () => {
    const fixture = TestBed.createComponent(GrocerySeasonPage);
    await fixture.whenStable();

    productButton(fixture, 'carotte').click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(productButton(fixture, 'carotte').classList.contains('added')).toBe(true);

    const service = TestBed.inject(GroceryService);
    const carotte = service.visible().find((item) => item.name === 'carotte')!;
    service.toggle(carotte.id);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.visible().some((item) => item.name === 'carotte')).toBe(true);
    expect(productButton(fixture, 'carotte').classList.contains('added')).toBe(false);
  });

  it('should put a purchased product back on the list on click, instead of failing to re-add it', async () => {
    const fixture = TestBed.createComponent(GrocerySeasonPage);
    await fixture.whenStable();

    productButton(fixture, 'carotte').click();
    fixture.detectChanges();
    await fixture.whenStable();

    const service = TestBed.inject(GroceryService);
    const carotte = service.visible().find((item) => item.name === 'carotte')!;
    service.toggle(carotte.id);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(productButton(fixture, 'carotte').classList.contains('added')).toBe(false);

    productButton(fixture, 'carotte').click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.visible().filter((item) => item.name === 'carotte')).toHaveLength(1);
    expect(service.visible().find((item) => item.name === 'carotte')?.done).toBe(false);
    expect(productButton(fixture, 'carotte').classList.contains('added')).toBe(true);
  });

  it('should remove an already-added product on a second click, with an undo', async () => {
    const fixture = TestBed.createComponent(GrocerySeasonPage);
    await fixture.whenStable();

    const carotteButton = productButton(fixture, 'carotte');
    carotteButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const service = TestBed.inject(GroceryService);
    expect(service.visible().some((item) => item.name === 'carotte')).toBe(true);

    productButton(fixture, 'carotte').click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.visible().some((item) => item.name === 'carotte')).toBe(false);

    const undoButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.undo-toast button')!;
    expect(undoButton).toBeTruthy();

    undoButton.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.visible().some((item) => item.name === 'carotte')).toBe(true);
  });
});
