import { TestBed } from '@angular/core/testing';
import { GroceryService } from './grocery.service';
import { MAX_NAME_LENGTH } from './grocery-storage';

describe('GroceryService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('should truncate an overly long name when adding or renaming', () => {
    const service = TestBed.inject(GroceryService);
    const tooLong = 'A'.repeat(MAX_NAME_LENGTH + 50);

    service.add(tooLong);
    expect(service.visible()[0].name).toBe('A'.repeat(MAX_NAME_LENGTH));

    const id = service.visible()[0].id;
    service.rename(id, 'B'.repeat(MAX_NAME_LENGTH + 50));
    expect(service.visible()[0].name).toBe('B'.repeat(MAX_NAME_LENGTH));
  });

  it('should restore removed groceries on undo', () => {
    const service = TestBed.inject(GroceryService);
    service.add('Pain');
    const removed = service.visible()[0];
    service.remove(removed.id);
    expect(service.total()).toBe(0);

    service.restore([removed]);
    expect(service.visible().map((g) => g.name)).toEqual(['Pain']);
  });

  it('should not duplicate a grocery re-added under the same name before the undo', () => {
    const service = TestBed.inject(GroceryService);
    service.add('Pain');
    const removed = service.visible()[0];
    service.remove(removed.id);

    service.add('Pain');
    service.restore([removed]);

    expect(service.visible().map((g) => g.name)).toEqual(['Pain']);
  });

  it('should stop reporting a purchased grocery as active, while still reporting it as present', () => {
    const service = TestBed.inject(GroceryService);
    service.add('Pain');

    expect(service.contains('Pain')).toBe(true);
    expect(service.containsActive('Pain')).toBe(true);

    service.toggle(service.visible()[0].id);

    expect(service.contains('Pain')).toBe(true);
    expect(service.containsActive('Pain')).toBe(false);
  });

  it('should put a purchased grocery back on the list without duplicating it', () => {
    const service = TestBed.inject(GroceryService);
    service.add('Pain');
    const id = service.visible()[0].id;
    service.toggle(id);

    expect(service.containsActive('Pain')).toBe(false);

    const reactivated = service.reactivate('Pain');

    expect(reactivated).toBe(true);
    expect(service.containsActive('Pain')).toBe(true);
    expect(service.visible().map((g) => g.id)).toEqual([id]);
  });

  it('should let add() put a purchased grocery back on the list instead of refusing it', () => {
    const service = TestBed.inject(GroceryService);
    service.add('Pain');
    const id = service.visible()[0].id;
    service.toggle(id);

    expect(service.add('Pain')).toBe(true);
    expect(service.visible().map((g) => g.id)).toEqual([id]);
    expect(service.containsActive('Pain')).toBe(true);
  });

  it('should not reactivate a grocery that is not on the list, or already active', () => {
    const service = TestBed.inject(GroceryService);

    expect(service.reactivate('Pain')).toBe(false);

    service.add('Pain');
    expect(service.reactivate('Pain')).toBe(false);
  });

  it('should suggest a product once added often enough, even after it was removed', () => {
    const service = TestBed.inject(GroceryService);

    service.add('Pain');
    service.remove(service.visible()[0].id);
    service.add('Pain');
    service.remove(service.visible()[0].id);
    expect(service.frequentSuggestions()).toEqual([]);

    service.add('Pain');
    service.remove(service.visible()[0].id);
    expect(service.frequentSuggestions()).toEqual(['Pain']);
  });

  it('should not suggest a product already on the list', () => {
    const service = TestBed.inject(GroceryService);

    for (let i = 0; i < 3; i++) {
      service.add('Pain');
      service.remove(service.visible()[0].id);
    }

    service.add('Pain');
    expect(service.frequentSuggestions()).toEqual([]);
  });

  it('should persist the add-frequency counters across a reload', () => {
    const service = TestBed.inject(GroceryService);

    for (let i = 0; i < 3; i++) {
      service.add('Pain');
      service.remove(service.visible()[0].id);
    }

    TestBed.flushEffects();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const afterReload = TestBed.inject(GroceryService);
    expect(afterReload.frequentSuggestions()).toEqual(['Pain']);
  });
});
