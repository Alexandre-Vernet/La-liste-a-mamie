import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../app.routes';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
  });

  it('should set the description and canonical URL for the page being navigated to', async () => {
    TestBed.inject(SeoService);
    const router = TestBed.inject(Router);
    const meta = TestBed.inject(Meta);
    const document = TestBed.inject(DOCUMENT);

    await router.navigateByUrl('/produits');

    expect(meta.getTag('name="description"')?.content).toContain('500 produits');
    expect(meta.getTag('property="og:description"')?.content).toContain('500 produits');
    expect(meta.getTag('property="og:url"')?.content).toBe(
      'https://la-liste-a-mamie.alexandre-vernet.fr/produits',
    );
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://la-liste-a-mamie.alexandre-vernet.fr/produits',
    );
  });

  it('should point the canonical URL back to the site root on the home page', async () => {
    TestBed.inject(SeoService);
    const router = TestBed.inject(Router);
    const document = TestBed.inject(DOCUMENT);

    await router.navigateByUrl('/produits');
    await router.navigateByUrl('/');

    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://la-liste-a-mamie.alexandre-vernet.fr/',
    );
  });

  it('should reuse the existing canonical link element instead of creating duplicates', async () => {
    TestBed.inject(SeoService);
    const router = TestBed.inject(Router);
    const document = TestBed.inject(DOCUMENT);

    await router.navigateByUrl('/produits');
    await router.navigateByUrl('/saison');

    expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  });
});
