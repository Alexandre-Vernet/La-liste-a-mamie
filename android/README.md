# App Android (Google Play)

L'app Android est une **Trusted Web Activity** (TWA) : une coque native minimale qui
ouvre `https://la-liste-a-mamie.alexandre-vernet.fr/` en plein écran via Chrome. Le
contenu de l'app n'est donc **pas** embarqué dans l'AAB : chaque déploiement du site
(`main` → Docker) met l'app Android à jour, sans republier sur le Play Store.

Il ne faut republier sur le Store que si la coque change : nom, icône, couleurs,
raccourcis, package, `targetSdkVersion` exigée par Google…

## Contenu du dossier

| Chemin                  | Rôle                                                              |
| ----------------------- | ----------------------------------------------------------------- |
| `twa-manifest.json`     | **Source de vérité** de l'app Android (package, version, icônes…) |
| `app/`, `*.gradle`, …   | Projet Gradle **généré** par Bubblewrap depuis `twa-manifest.json` |
| `manifest-checksum.txt` | SHA-1 de `twa-manifest.json`, vérifié par Bubblewrap              |
| `store/`                | Visuels et textes de la fiche Play Store (`listing-fr.md`)        |
| `dist/` (ignoré)        | AAB et APK signés produits par `npm run android:build`            |

Le lien entre l'app et le site est prouvé par
[`public/.well-known/assetlinks.json`](../public/.well-known/assetlinks.json) (servi
par `nginx.conf`). Sans lui, ou si l'empreinte de signature ne correspond pas, l'app
s'ouvre avec une barre d'URL Chrome au lieu du plein écran.

## Prérequis

- JDK 17 ou plus (`JAVA_HOME`) et SDK Android (`ANDROID_HOME`, par défaut
  `%LOCALAPPDATA%\Android\Sdk`) — ceux d'Android Studio conviennent.
- La **clé d'upload**, hors du dépôt :
  `~/.android-keystores/la-liste-a-mamie-upload.jks` (alias `upload`), et son mot de
  passe (gestionnaire de mots de passe). **Ne jamais la perdre ni la commiter** : sans
  elle, impossible de publier une mise à jour (il faut alors demander une
  réinitialisation de clé à Google, ce qui prend plusieurs jours).

## Construire l'AAB

```bash
# PowerShell : $env:ANDROID_KEYSTORE_PASSWORD = '...'
ANDROID_KEYSTORE_PASSWORD='...' npm run android:build
```

Produit `android/dist/la-liste-a-mamie-<version>.aab` (à envoyer sur Google Play) et
un `.apk` signé pour tester directement sur un téléphone :
`adb install android/dist/la-liste-a-mamie-<version>.apk`.

## Publier une nouvelle version de la coque

1. Dans `twa-manifest.json`, incrémenter `appVersionCode` (entier, **obligatoirement**
   supérieur à la version déjà publiée) et `appVersionName`/`appVersion`.
2. Régénérer le projet : `cd android && npx @bubblewrap/cli@1.28.1 update --skipVersionUpgrade`.
   Bubblewrap télécharge les icônes depuis le site de production : elles doivent y
   être déployées.
3. `npm run android:build`, puis envoyer l'AAB dans la Play Console.

## Empreintes de signature (`assetlinks.json`)

Avec **Play App Signing** (activé par défaut), Google re-signe l'app avec sa propre
clé : l'app installée depuis le Store n'a donc **pas** l'empreinte de la clé d'upload.
Après le premier envoi d'un AAB :

1. Play Console → _Test et publication_ → _Configuration_ → _Intégrité de l'application_
   → _Signature de l'application_ : copier l'empreinte **SHA-256 du certificat de
   clé de signature d'application**.
2. L'ajouter à `sha256_cert_fingerprints` dans `public/.well-known/assetlinks.json`
   (garder celle de la clé d'upload, utile pour l'APK de test), puis déployer le site.

Vérification : <https://developers.google.com/digital-asset-links/tools/generator>
ou `https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://la-liste-a-mamie.alexandre-vernet.fr&relation=delegate_permission/common.handle_all_urls`.

## AAB produit par la CI (GitHub Actions)

Le job `android` de `.github/workflows/test.yml` construit l'AAB à chaque PR et sur
`main`, et le publie en artefact **`android-aab`** (onglet _Actions_ → le run →
_Artifacts_, conservé 30 jours).

Pour que cet AAB soit **signé** (donc accepté par Google Play), ajouter ces secrets
au dépôt (_Settings_ → _Secrets and variables_ → _Actions_) :

| Secret                      | Valeur                                                  |
| --------------------------- | ------------------------------------------------------- |
| `ANDROID_KEYSTORE_BASE64`   | le fichier `.jks` encodé en base64 (voir ci-dessous)    |
| `ANDROID_KEYSTORE_PASSWORD` | mot de passe du keystore                                |
| `ANDROID_KEY_PASSWORD`      | mot de passe de la clé (identique ici, peut être omis) |

Encoder la clé (PowerShell), puis coller le contenu du presse-papiers dans le secret :

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$HOME\.android-keystores\la-liste-a-mamie-upload.jks")) | Set-Clipboard
```

Sans ces secrets (ou sur une PR venant d'un fork), la CI produit
`la-liste-a-mamie-unsigned.aab` avec un avertissement : le build est vérifié, mais
ce fichier ne peut pas être envoyé sur Google Play.
