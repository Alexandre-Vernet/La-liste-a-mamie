import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

const SITE_URL = 'https://la-liste-a-mamie.alexandre-vernet.fr';

interface SeoRouteData {
  description?: string;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly router = inject(Router);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.updateTags(event));
  }

  private updateTags(event: NavigationEnd): void {
    const description = this.deepestRouteData().description;
    if (description) {
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:description', content: description });
      this.meta.updateTag({ name: 'twitter:description', content: description });
    }

    const canonicalUrl = this.canonicalUrlFor(event.urlAfterRedirects);
    this.updateCanonicalLink(canonicalUrl);
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
  }

  private deepestRouteData(): SeoRouteData {
    let route: ActivatedRouteSnapshot = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }

    return route.data;
  }

  private canonicalUrlFor(url: string): string {
    const path = url.split('?')[0].split('#')[0];

    return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  }

  private updateCanonicalLink(url: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }

    link.setAttribute('href', url);
  }
}
