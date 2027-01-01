/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

interface AssetLinkStatement {
  readonly relation: readonly string[];
  readonly target: {
    readonly namespace: string;
    readonly package_name: string;
    readonly sha256_cert_fingerprints: readonly string[];
  };
}

interface TwaManifest {
  readonly packageId: string;
  readonly host: string;
  readonly startUrl: string;
  readonly appVersionCode: number;
}

const SITE_HOST = 'la-liste-a-mamie.alexandre-vernet.fr';
const SHA256_FINGERPRINT = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;
const HANDLE_ALL_URLS = 'delegate_permission/common.handle_all_urls';

function readJson<T>(...segments: string[]): T {
  return JSON.parse(readFileSync(join(process.cwd(), ...segments), 'utf-8'));
}

describe('Android app (Trusted Web Activity)', () => {
  const twaManifest = readJson<TwaManifest>('android', 'twa-manifest.json');
  const assetLinks = readJson<AssetLinkStatement[]>('public', '.well-known', 'assetlinks.json');

  it('opens the production site', () => {
    expect(twaManifest.host).toBe(SITE_HOST);
    expect(twaManifest.startUrl).toBe('/');
    expect(twaManifest.appVersionCode).toBeGreaterThanOrEqual(1);
  });

  it('is declared in assetlinks.json under the same package name', () => {
    const statement = assetLinks.find((link) => link.target.package_name === twaManifest.packageId);

    expect(statement?.target.namespace).toBe('android_app');
    expect(statement?.relation).toContain(HANDLE_ALL_URLS);
  });

  it('lists only well-formed SHA-256 signing fingerprints', () => {
    const fingerprints = assetLinks.flatMap((link) => link.target.sha256_cert_fingerprints);

    expect(fingerprints.length).toBeGreaterThan(0);
    for (const fingerprint of fingerprints) {
      expect(fingerprint).toMatch(SHA256_FINGERPRINT);
    }
  });
});
