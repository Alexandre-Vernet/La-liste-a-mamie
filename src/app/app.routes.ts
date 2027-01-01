import { Routes } from '@angular/router';
import { GroceryListPage } from './groceries/grocery-list-page/grocery-list-page';

export const routes: Routes = [
  {
    path: '',
    component: GroceryListPage,
    title: 'La liste à mamie – Liste de courses simple et gratuite',
    data: {
      description:
        'Liste de courses gratuite et installable : ajoutez des articles avec leur quantité, cochez-les une fois achetés, filtrez et retrouvez un catalogue de plus de 500 produits classés par rayon. Fonctionne hors-ligne.',
    },
  },
  {
    path: 'produits',
    loadComponent: () =>
      import('./groceries/grocery-catalog-page/grocery-catalog-page').then(
        (m) => m.GroceryCatalogPage,
      ),
    title: 'Produits – La liste à mamie',
    data: {
      description:
        'Parcourez un catalogue de plus de 500 produits, alimentaires et non-alimentaires, classés par rayon, et ajoutez-les à votre liste de courses en un clic.',
    },
  },
  {
    path: 'saison',
    loadComponent: () =>
      import('./groceries/grocery-season-page/grocery-season-page').then(
        (m) => m.GrocerySeasonPage,
      ),
    title: 'Fruits et légumes de saison – La liste à mamie',
    data: {
      description:
        'Découvrez quels fruits et légumes sont de saison en ce moment et ajoutez-les directement à votre liste de courses.',
    },
  },
  {
    path: 'confidentialite',
    loadComponent: () => import('./privacy-page/privacy-page').then((m) => m.PrivacyPage),
    title: 'Confidentialité – La liste à mamie',
    data: {
      description:
        'Politique de confidentialité de La liste à mamie : aucune donnée personnelle collectée, votre liste de courses reste uniquement sur votre appareil.',
    },
  },
  { path: '**', redirectTo: '' },
];
