# Fiche Google Play — La liste à mamie

Textes et réponses prêts à copier dans la Play Console. Les visuels sont dans ce
dossier (voir le tableau en bas).

## Fiche principale (Croissance → Présence sur le Store → Fiche principale)

**Nom de l'application** (30 caractères max) :

```
La liste à mamie – Courses
```

**Description courte** (80 caractères max) :

```
Liste de courses simple, hors-ligne, sans pub ni compte. Triée par rayon.
```

**Description complète** (4 000 caractères max) :

```
La liste de courses simple et chaleureuse, comme celle que mamie griffonnait au dos d'une enveloppe — mais qui ne se perd jamais.

🛒 SANS PUB, SANS COMPTE, SANS COLLECTE DE DONNÉES
Aucune inscription, aucune publicité, aucun traceur. Votre liste reste sur votre téléphone, rien n'est envoyé nulle part.

📶 FONCTIONNE HORS-LIGNE
Pas de réseau au fond du supermarché ? Aucun problème : l'application fonctionne entièrement sans connexion.

🥕 UNE LISTE TRIÉE PAR RAYON
Vos articles sont automatiquement regroupés par rayon (fruits et légumes, crèmerie, boulangerie, épicerie…) pour suivre votre parcours en magasin au lieu de faire des allers-retours.

✨ AJOUT EN UN CLIN D'ŒIL
• Auto-complétion parmi plus de 500 produits courants, chacun avec son icône
• Puces « Souvent achetés » : vos habitudes à portée de doigt
• Catalogue complet des produits, alimentaires et non-alimentaires, classés par rayon
• Quantité réglable pour chaque article

🍓 FRUITS ET LÉGUMES DE SAISON
Découvrez ce qui est de saison au printemps, en été, en automne ou en hiver, et ajoutez-le directement à votre liste.

✅ PENSÉE POUR LE MAGASIN
• Cochez un article d'un simple tap, il file dans « Acheté »
• Glissez vers la gauche pour supprimer — avec « Annuler » si vous vous êtes trompé
• Videz tous les articles achetés d'un coup
• Filtres « À acheter » / « Acheté »
• Thème clair ou sombre

Gratuit, léger, et fait avec soin.
```

**Catégorie** : Shopping
**Tags** : Liste de courses, Shopping, Alimentation
**Adresse e-mail de contact** : _à renseigner (obligatoire, affichée publiquement)_
**Site web** : https://la-liste-a-mamie.alexandre-vernet.fr/
**Règles de confidentialité** : https://la-liste-a-mamie.alexandre-vernet.fr/confidentialite

## Visuels

| Élément Play Console               | Fichier                             | Format exigé            |
| ---------------------------------- | ----------------------------------- | ----------------------- |
| Icône de l'application             | `icon-512.png`                      | PNG 512×512             |
| Image de présentation              | `feature-graphic.png`               | PNG/JPEG 1024×500       |
| Captures d'écran téléphone (2 à 8) | `screenshots/1-liste.png` … `5-*`   | 1080×1920 (9:16)        |

Générés par `scripts/generate-android-assets.py` (icône, bannière) et
`scripts/capture-store-screenshots.mjs` (captures, app lancée en local).

## Contenu de l'application (Règles → Contenu de l'application)

- **Règles de confidentialité** : URL ci-dessus.
- **Annonces** : « Non, mon application ne contient pas d'annonces ».
- **Accès à l'application** : « Toutes les fonctionnalités sont disponibles sans
  restriction d'accès » (pas de connexion).
- **Classification du contenu** (questionnaire IARC) : catégorie « Utilitaire,
  productivité, communication ou autre » ; répondre **Non** à toutes les questions
  (violence, sexualité, langage, substances, jeux d'argent, interactions entre
  utilisateurs, partage de position, achats numériques). Résultat attendu : PEGI 3 /
  Tout public.
- **Public cible** : 18 ans et plus (ou 13+ ; éviter de cocher des tranches
  « enfants », qui soumettent l'app au programme Familles).
- **Application d'actualités** : Non.
- **Applications gouvernementales** : Non.
- **Fonctionnalités financières** : Aucune.
- **Santé** : Aucune.

## Sécurité des données (Règles → Contenu de l'application → Sécurité des données)

- « Votre application collecte-t-elle ou partage-t-elle l'un des types de données
  utilisateur requis ? » → **Non**.
  Justification : la liste, les compteurs « Souvent achetés » et le thème sont stockés
  uniquement sur l'appareil (`localStorage`) et ne sont jamais transmis. Les données
  traitées exclusivement sur l'appareil ne sont pas considérées comme « collectées »
  par Google.
- Résultat affiché sur la fiche : « Aucune donnée collectée », « Aucune donnée
  partagée avec des tiers ».
