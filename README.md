# La liste à mamie

<p align="center">
  <img src="docs/logo.png" width="120" alt="Logo de La liste à mamie : un sac de courses avec des légumes" />
</p>

Une application de liste de courses simple, rapide et agréable à utiliser — avec
quantités, suggestions de produits, un rappel des produits souvent achetés, un
catalogue de 572 produits (alimentaire et non-alimentaire) classés par rayon,
chacun avec son emoji, les fruits et légumes triés par saison, et une
installation en PWA.

<p align="center">
  <img src="docs/screenshots/bottom-nav.png" width="320" alt="Menu de navigation en bas d'écran entre « Ma liste », « Produits » et « De saison »" />
</p>

Trois pages, accessibles via le menu du bas : **Ma liste**, pour les courses en
cours, **Produits**, le catalogue complet à parcourir, et **De saison**, les fruits
et légumes triés par saison.

## La liste de courses

Les articles « à acheter » sont groupés par rayon (dans l'ordre du catalogue) pour
suivre facilement un parcours en magasin. Un article se renomme d'un simple clic sur
son nom, sa quantité s'ajuste avec `−`/`+`, et il descend automatiquement dans une
section « Acheté » à part une fois coché — avec un bouton pour vider les articles
achetés en bloc.

<p align="center">
  <img src="docs/screenshots/list-light.png" width="260" alt="Liste de courses, thème clair, avec des articles groupés par rayon et une section Acheté" />
  <img src="docs/screenshots/list-dark.png" width="260" alt="La même liste de courses, thème sombre" />
  <img src="docs/screenshots/list-filters.png" width="260" alt="Filtrer la liste pour n'afficher que les articles déjà achetés" />
</p>

Impossible d'ajouter deux fois le même article (anti-doublon, insensible à la
casse). Et toute suppression — un article, ou tous les articles achetés d'un coup —
affiche un bandeau « Annuler » pendant quelques secondes : rien n'est jamais perdu
par erreur.

<p align="center">
  <img src="docs/screenshots/list-remove-undo.png" width="260" alt="Supprimer un article affiche un bandeau « Annuler » pendant quelques secondes" />
</p>

## Les produits souvent achetés

Dès qu'un produit a été ajouté à la liste au moins trois fois (lait, œufs,
beurre…), il apparaît sous le champ d'ajout dans une section « Souvent
achetés » : un clic suffit pour le remettre dans la liste, sans retaper son
nom. Le produit s'efface de cette section dès qu'il est déjà dans la liste, et
toute suppression derrière reste annulable comme ailleurs dans l'app.

<p align="center">
  <img src="docs/screenshots/frequent-products.png" width="260" alt="Section « Souvent achetés » sous le champ d'ajout, avec des puces lait, œuf, beurre et yaourt à ajouter en un clic" />
</p>

## Suggestions et recherche intelligente

En tapant le début d'un nom, un panneau flottant suggère des produits du catalogue
avec leur emoji, classés par pertinence : une correspondance exacte ou en début de
nom remonte avant une simple correspondance en milieu de mot (chercher « eau » fait
remonter « eau » avant « poireau » ou « gâteau »).

<p align="center">
  <img src="docs/screenshots/suggestions.png" width="260" alt="Panneau de suggestions d'auto-complétion avec icône et nom par ligne" />
  <img src="docs/screenshots/emoji-search.png" width="260" alt="Taper ou coller directement un emoji (🍓) suggère le produit correspondant (fraise)" />
</p>

Taper ou coller directement un emoji suggère le produit correspondant — aussi bien
dans la liste que dans le catalogue.

## Le catalogue de produits

La page « Produits » regroupe les 572 produits du catalogue par rayon — fruits &
légumes, crémerie, boulangerie, viandes & poissons, épicerie salée/sucrée, boissons,
nutrition sportive (whey, créatine, beurre de cacahuète…), surgelés, hygiène &
entretien, mais aussi **bébé, animaux et droguerie & bricolage** pour les courses
qui ne sont pas que alimentaires. Chaque produit s'ajoute à la liste en un clic.

<p align="center">
  <img src="docs/screenshots/catalog-light.png" width="260" alt="Catalogue de produits groupé par rayon, avec navigation rapide entre rayons" />
  <img src="docs/screenshots/catalog-search.png" width="260" alt="Recherche « beurre » dans le catalogue" />
</p>

La recherche est classée par pertinence, comme l'auto-complétion de la liste : le
rayon contenant la meilleure correspondance remonte en premier. Et le catalogue ne
se limite pas à l'alimentaire.

<p align="center">
  <img src="docs/screenshots/catalog-search-ranked.png" width="260" alt="Recherche « eau » dans le catalogue : le rayon Boissons et le produit « eau » remontent en premier, avant poireau ou beaufort" />
  <img src="docs/screenshots/catalog-non-food.png" width="260" alt="Recherche « chat » : le catalogue couvre aussi le non-alimentaire (rayon Animaux)" />
</p>

Un produit déjà ajouté reste cliquable : un second clic le retire de la liste, avec
la même annulation que depuis la liste elle-même.

<p align="center">
  <img src="docs/screenshots/catalog-remove-undo.png" width="260" alt="Recliquer sur un produit déjà ajouté le retire de la liste, avec un bandeau Annuler" />
</p>

## Les fruits et légumes de saison

La page « De saison » ne montre que des fruits et légumes — pas de viande, de
crémerie ou d'autres rayons — triés par saison (printemps, été, automne, hiver)
d'après le
[calendrier de saisonnalité de Greenpeace](https://www.greenpeace.fr/guetteur/calendrier/).
Elle s'ouvre directement sur la saison en cours. Les produits disponibles toute
l'année (carotte, oignon…) ou sans saison française (fruits exotiques importés) ont
leur propre rubrique « Toute l'année ».

<p align="center">
  <img src="docs/screenshots/season-page.png" width="260" alt="Page « De saison » : fruits et légumes d'automne, avec les onglets Printemps/Été/Automne/Hiver" />
  <img src="docs/screenshots/season-burst.png" width="260" alt="Changer de saison déclenche une pluie d'emojis (flocons, papillons…) assortis à la saison choisie" />
</p>

Changer de saison déclenche une petite pluie d'emojis assortis (pétales au
printemps, flocons en hiver…), et des particules du même thème flottent en continu
en arrière-plan — façon confettis, mais pour les fruits et légumes.

## Une icône pour chaque article

Chaque produit affiche un emoji qui lui est propre (🥕 pour « carotte », 🧀 pour
« fromage »…) ; à défaut d'icône spécifique, l'icône de son rayon s'affiche, et pour
un article personnalisé absent du catalogue, l'emoji caddie 🛒 sert de repli — un
article n'est donc jamais sans icône.

## Pensé pour le tactile

Sur mobile, deux éléments habituellement toujours visibles laissent la place au nom
du produit, même long (ex. « après-shampoing ») : la quantité devient un badge
compact `×2` qui se déplie au tap, et la suppression se fait en swipant l'article
vers la gauche. La version desktop ne change pas — steppers et bouton supprimer
restent toujours visibles.

<p align="center">
  <img src="docs/screenshots/mobile-compact-quantity.png" width="260" alt="Sur mobile, le badge de quantité ×1 se déplie au tap en boutons − et +" />
  <img src="docs/screenshots/mobile-swipe-delete.png" width="260" alt="Sur mobile, swiper un article vers la gauche révèle l'action de suppression" />
</p>

## Thème clair / sombre

Un bouton flottant en haut à droite bascule entre thème clair et thème sombre, choix
mémorisé d'une visite à l'autre. Au tout premier lancement, sans choix enregistré,
l'app démarre sur le thème du système.

<p align="center">
  <img src="docs/screenshots/theme-toggle.png" width="260" alt="Bouton flottant pour basculer entre thème clair et thème sombre" />
</p>

## Installable et toujours à jour (PWA)

L'application s'installe comme une app native et fonctionne hors-ligne. Dès qu'une
nouvelle version est déployée, un bandeau propose de recharger en un clic — plus
besoin de vider le cache manuellement pour récupérer les nouveautés. Une fois
installée, l'icône de l'app affiche en badge le nombre d'articles restants à
acheter, sans avoir besoin de l'ouvrir (selon le support du navigateur/OS pour la
Badging API).

<p align="center">
  <img src="docs/screenshots/pwa-update-toast.png" width="320" alt="Bandeau « Nouvelle version disponible » avec bouton Recharger" />
</p>

## Sur Android (Google Play)

L'application est aussi packagée pour le Google Play Store, sous forme de
[Trusted Web Activity](https://developer.chrome.com/docs/android/trusted-web-activity) :
une app Android qui ouvre le site en plein écran, avec une icône adaptative, des
raccourcis (appui long sur l'icône : « Ma liste », « Produits », « De saison ») et
des barres système aux couleurs du thème. Elle ne demande aucune autorisation, et
chaque déploiement du site la met à jour automatiquement. Tout ce qui concerne le
build et la publication est décrit dans [`android/README.md`](./android/README.md).

<p align="center">
  <img src="docs/screenshots/android-launcher-icon.png" width="140" alt="Icône adaptative de l'app dans le lanceur Android" />
</p>

## Confidentialité

Aucune donnée collectée, aucun compte, aucune publicité : la liste reste sur
l'appareil. La page [`/confidentialite`](https://la-liste-a-mamie.alexandre-vernet.fr/confidentialite),
accessible par un lien discret sous la liste, le détaille. C'est aussi la politique de
confidentialité déclarée sur la fiche Google Play.

<p align="center">
  <img src="docs/screenshots/privacy-page.png" width="260" alt="Page Confidentialité : aucune donnée collectée, données stockées uniquement sur l'appareil" />
</p>

## Responsive

L'application reste utilisable et lisible du petit téléphone au grand écran, avec la
même base de code — pas de version mobile séparée.

<p align="center">
  <img src="docs/screenshots/desktop-responsive.png" width="640" alt="L'application sur un grand écran de bureau : la liste reste confortable à lire" />
</p>

Animations et transitions soignées tout du long, respectueuses de
`prefers-reduced-motion`.

## Stack technique

- [Angular 22](https://angular.dev) — composants standalone, signaux, zoneless
- [Vitest](https://vitest.dev) pour les tests unitaires
- Service worker (`@angular/service-worker`) pour le support PWA
- SCSS, sans framework CSS
- [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) pour l'app Android (TWA)

## Démarrer le projet

```bash
npm install
npm start          # lance l'app en local sur http://localhost:4200
```

Autres commandes utiles :

```bash
npm test           # tests unitaires (Vitest)
npm run e2e        # tests de bout en bout (Playwright, desktop + mobile)
npm run build      # build de production (dist/la-liste-a-mamie)
npm run android:build  # AAB signé pour Google Play (voir android/README.md)
```

## Contribuer

Les règles de code et l'architecture du projet sont décrites dans
[`CLAUDE.md`](./CLAUDE.md) (organisation des pages, conventions TypeScript/Angular,
règles d'accessibilité et d'UX à respecter).
