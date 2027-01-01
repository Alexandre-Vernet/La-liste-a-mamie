import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PrivacyPage } from './privacy-page';

describe('PrivacyPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrivacyPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should state that no personal data is collected', async () => {
    const fixture = TestBed.createComponent(PrivacyPage);
    await fixture.whenStable();

    const text: string = fixture.nativeElement.textContent;
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Confidentialité');
    expect(text).toContain('Aucune donnée collectée');
    expect(text).toContain('Dernière mise à jour');
  });

  it('should link to a contact page opened in a new tab', async () => {
    const fixture = TestBed.createComponent(PrivacyPage);
    await fixture.whenStable();

    const contact: HTMLAnchorElement = fixture.nativeElement.querySelector('a[target="_blank"]');
    expect(contact.href).toContain('github.com');
    expect(contact.rel).toContain('noopener');
  });

  it('should link back to the grocery list', async () => {
    const fixture = TestBed.createComponent(PrivacyPage);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('a[href="/"]')).not.toBeNull();
  });
});
