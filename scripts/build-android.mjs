// Construit l'app Android (Trusted Web Activity) et la signe avec la clé d'upload :
//   - android/dist/la-liste-a-mamie-<version>.aab : le fichier à envoyer sur Google Play ;
//   - android/dist/la-liste-a-mamie-<version>.apk : pour l'installer directement sur un
//     téléphone de test (adb install), sans passer par le Store.
//
// Les mots de passe ne passent que par l'environnement, jamais en argument de
// commande (visible dans la liste des processus).
//
// Passe directement par Gradle (ce que fait `bubblewrap build` en interne) pour ne pas
// dépendre des « command-line tools » du SDK Android, absents d'une installation
// Android Studio standard. Le projet Gradle lui-même est généré depuis
// android/twa-manifest.json par `npx @bubblewrap/cli update` (voir android/README.md).
//
// Variables d'environnement :
//   ANDROID_KEYSTORE_PASSWORD (obligatoire) mot de passe de la clé d'upload ;
//   ANDROID_KEY_PASSWORD      (facultatif)  mot de passe de la clé, s'il diffère ;
//   ANDROID_KEYSTORE_PATH     (facultatif)  défaut : ~/.android-keystores/la-liste-a-mamie-upload.jks ;
//   ANDROID_KEY_ALIAS         (facultatif)  défaut : upload ;
//   JAVA_HOME / ANDROID_HOME  (facultatifs) détectés si absents.

import { execFileSync, execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ANDROID_DIR = join(ROOT, 'android');
const DIST_DIR = join(ANDROID_DIR, 'dist');
const IS_WINDOWS = process.platform === 'win32';
const DEFAULT_KEYSTORE = join(homedir(), '.android-keystores', 'la-liste-a-mamie-upload.jks');
const DEFAULT_SDK = IS_WINDOWS
  ? join(process.env.LOCALAPPDATA ?? '', 'Android', 'Sdk')
  : join(homedir(), 'Android', 'Sdk');
const ANDROID_STUDIO_JDK = 'C:/Program Files/Android/Android Studio/jbr';

function fail(message) {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

function firstExisting(paths) {
  return paths.find((path) => path && existsSync(path));
}

function findJavaHome() {
  const javaHome = firstExisting([process.env.JAVA_HOME, ANDROID_STUDIO_JDK]);
  if (!javaHome) {
    fail('JDK introuvable : définir JAVA_HOME (JDK 17 ou plus).');
  }

  return javaHome;
}

function findAndroidSdk() {
  const sdk = firstExisting([process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, DEFAULT_SDK]);
  if (!sdk) {
    fail('SDK Android introuvable : définir ANDROID_HOME.');
  }

  return sdk;
}

function latestBuildTools(sdk) {
  const versions = readdirSync(join(sdk, 'build-tools')).sort((a, b) =>
    b.localeCompare(a, undefined, { numeric: true }),
  );
  if (versions.length === 0) {
    fail(`Aucun build-tools dans ${sdk}/build-tools.`);
  }

  return join(sdk, 'build-tools', versions[0]);
}

function signingConfig() {
  const storePassword = process.env.ANDROID_KEYSTORE_PASSWORD;
  if (!storePassword) {
    fail('ANDROID_KEYSTORE_PASSWORD doit contenir le mot de passe de la clé d’upload.');
  }

  const keystore = process.env.ANDROID_KEYSTORE_PATH ?? DEFAULT_KEYSTORE;
  if (!existsSync(keystore)) {
    fail(`Clé de signature introuvable : ${keystore}`);
  }

  return {
    keystore,
    alias: process.env.ANDROID_KEY_ALIAS ?? 'upload',
    keyPassword: process.env.ANDROID_KEY_PASSWORD ?? storePassword,
  };
}

function quoteForCmd(value) {
  return /[\s"]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

function run(command, args, env) {
  const options = { cwd: ANDROID_DIR, stdio: 'inherit', env };

  // Windows refuse de lancer un .bat sans shell depuis Node ≥ 20 (CVE-2024-27980) : on
  // construit alors la ligne de commande nous-mêmes, arguments entre guillemets.
  if (IS_WINDOWS && command.endsWith('.bat')) {
    execSync([command, ...args].map(quoteForCmd).join(' '), options);

    return;
  }

  execFileSync(command, args, options);
}

function tool(binDir, name, windowsExtension) {
  return join(binDir, IS_WINDOWS ? `${name}${windowsExtension}` : name);
}

function main() {
  const twaManifest = JSON.parse(readFileSync(join(ANDROID_DIR, 'twa-manifest.json'), 'utf-8'));
  const version = `${twaManifest.appVersionName}-${twaManifest.appVersionCode}`;
  const javaHome = findJavaHome();
  const sdk = findAndroidSdk();
  const buildTools = latestBuildTools(sdk);
  const signing = signingConfig();
  const env = {
    ...process.env,
    JAVA_HOME: javaHome,
    ANDROID_HOME: sdk,
    ANDROID_KEY_PASSWORD: signing.keyPassword,
  };
  const javaBin = join(javaHome, 'bin');

  console.log(`▶ Build Gradle de la version ${version}`);
  const gradlew = join(ANDROID_DIR, IS_WINDOWS ? 'gradlew.bat' : 'gradlew');
  run(gradlew, ['--no-daemon', 'clean', 'bundleRelease', 'assembleRelease'], env);

  rmSync(DIST_DIR, { recursive: true, force: true });
  mkdirSync(DIST_DIR, { recursive: true });
  const aab = join(DIST_DIR, `la-liste-a-mamie-${version}.aab`);
  const unsignedApk = join(DIST_DIR, 'unsigned.apk');
  const alignedApk = join(DIST_DIR, 'aligned.apk');
  const apk = join(DIST_DIR, `la-liste-a-mamie-${version}.apk`);
  copyFileSync(join(ANDROID_DIR, 'app/build/outputs/bundle/release/app-release.aab'), aab);
  copyFileSync(
    join(ANDROID_DIR, 'app/build/outputs/apk/release/app-release-unsigned.apk'),
    unsignedApk,
  );

  console.log('▶ Signature de l’AAB (clé d’upload)');
  run(
    tool(javaBin, 'jarsigner', '.exe'),
    [
      '-keystore',
      signing.keystore,
      '-storepass:env',
      'ANDROID_KEYSTORE_PASSWORD',
      '-keypass:env',
      'ANDROID_KEY_PASSWORD',
      '-sigalg',
      'SHA256withRSA',
      '-digestalg',
      'SHA-256',
      aab,
      signing.alias,
    ],
    env,
  );

  console.log('▶ Alignement et signature de l’APK de test');
  run(tool(buildTools, 'zipalign', '.exe'), ['-f', '-p', '4', unsignedApk, alignedApk], env);
  run(
    tool(buildTools, 'apksigner', '.bat'),
    [
      'sign',
      '--ks',
      signing.keystore,
      '--ks-key-alias',
      signing.alias,
      '--ks-pass',
      'env:ANDROID_KEYSTORE_PASSWORD',
      '--key-pass',
      'env:ANDROID_KEY_PASSWORD',
      '--out',
      apk,
      alignedApk,
    ],
    env,
  );
  rmSync(unsignedApk);
  rmSync(alignedApk);

  console.log('▶ Vérification des signatures');
  run(tool(javaBin, 'jarsigner', '.exe'), ['-verify', aab], env);
  run(tool(buildTools, 'apksigner', '.bat'), ['verify', apk], env);

  console.log(`\n✔ Prêt à publier : ${aab}`);
  console.log(`✔ APK de test    : ${apk}`);
}

main();
