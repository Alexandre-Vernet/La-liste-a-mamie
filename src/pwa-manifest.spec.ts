/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

interface ManifestIcon {
  readonly src: string;
  readonly sizes: string;
  readonly purpose?: string;
}

interface ManifestShortcut {
  readonly url: string;
  readonly icons: readonly ManifestIcon[];
}

interface WebManifest {
  readonly id: string;
  readonly start_url: string;
  readonly icons: readonly ManifestIcon[];
  readonly shortcuts: readonly ManifestShortcut[];
}

interface PngSize {
  readonly width: number;
  readonly height: number;
}

const PUBLIC_DIR = join(process.cwd(), 'public');
const PNG_WIDTH_OFFSET = 16;
const PNG_HEIGHT_OFFSET = 20;
const ROUTE_PATHS = ['./', './produits', './saison'];

function readManifest(): WebManifest {
  return JSON.parse(readFileSync(join(PUBLIC_DIR, 'manifest.webmanifest'), 'utf-8'));
}

function pngSize(relativePath: string): PngSize {
  const bytes = readFileSync(join(PUBLIC_DIR, relativePath));

  return {
    width: bytes.readUInt32BE(PNG_WIDTH_OFFSET),
    height: bytes.readUInt32BE(PNG_HEIGHT_OFFSET),
  };
}

function allIcons(manifest: WebManifest): ManifestIcon[] {
  return [...manifest.icons, ...manifest.shortcuts.flatMap((shortcut) => shortcut.icons)];
}

describe('manifest.webmanifest', () => {
  const manifest = readManifest();

  it('references only icon files that exist with their declared size', () => {
    for (const icon of allIcons(manifest)) {
      expect(existsSync(join(PUBLIC_DIR, icon.src)), icon.src).toBe(true);

      const { width, height } = pngSize(icon.src);
      expect(`${width}x${height}`, icon.src).toBe(icon.sizes);
    }
  });

  it('provides 192px and 512px maskable icons for the Android app', () => {
    const maskableSizes = manifest.icons
      .filter((icon) => icon.purpose === 'maskable')
      .map((icon) => icon.sizes);

    expect(maskableSizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
  });

  it('declares a stable id so the installed app keeps its identity', () => {
    expect(manifest.id).toBe('/');
    expect(manifest.start_url).toBe('./');
  });

  it('offers a shortcut to each page of the app', () => {
    expect(manifest.shortcuts.map((shortcut) => shortcut.url)).toEqual(ROUTE_PATHS);
  });
});
