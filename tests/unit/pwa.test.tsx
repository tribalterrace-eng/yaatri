import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister';

describe('PWA & Offline Service Worker (D3-7)', () => {
  it('has a valid public/manifest.json matching Yaatri brand and theme colors', () => {
    const manifestPath = path.resolve(process.cwd(), 'public/manifest.json');
    expect(fs.existsSync(manifestPath)).toBe(true);

    const content = fs.readFileSync(manifestPath, 'utf-8');
    const manifest = JSON.parse(content);

    expect(manifest.name).toBe('Yaatri — Companion for Indian Railways Passengers');
    expect(manifest.short_name).toBe('Yaatri');
    expect(manifest.start_url).toBe('/home');
    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBe('#0B4A1E');
    expect(manifest.background_color).toBe('#F6F4EE');
    expect(manifest.icons.length).toBeGreaterThan(0);
    expect(manifest.icons[0].src).toBe('/images/brand/yaatri-app-icon.svg');

    // The maskable variant required for adaptive/masked home-screen icons.
    const maskableIcon = manifest.icons.find((icon: { purpose?: string }) => icon.purpose === 'maskable');
    expect(maskableIcon).toBeDefined();
    expect(maskableIcon.src).toBe('/images/brand/yaatri-app-icon-maskable.svg');

    // Every SVG icon entry must use "any" sizing rather than an invented raster size.
    const svgIcons = manifest.icons.filter((icon: { type?: string }) => icon.type === 'image/svg+xml');
    expect(svgIcons.length).toBeGreaterThan(0);
    for (const icon of svgIcons) {
      expect(icon.sizes).toBe('any');
    }
  });

  it('has a valid public/sw.js with precache list and cache life cycle', () => {
    const swPath = path.resolve(process.cwd(), 'public/sw.js');
    expect(fs.existsSync(swPath)).toBe(true);

    const swContent = fs.readFileSync(swPath, 'utf-8');

    // Cache version must be bumped past v2 so a stale offline cache cannot
    // retain the retired brand mark; also assert the general version shape
    // so a future bump doesn't silently regress this check.
    expect(swContent).toContain('yaatri-pwa-v4');
    expect(swContent).toMatch(/CACHE_NAME\s*=\s*'yaatri-pwa-v\d+'/);

    expect(swContent).toContain('/images/brand/yaatri-app-icon.svg');
    expect(swContent).toContain('/images/brand/yaatri-app-icon-maskable.svg');
    expect(swContent).toContain('/images/brand/yaatri-mark.svg');
    expect(swContent).toContain('/home');
    expect(swContent).toContain('/journey');
    expect(swContent).toContain('/plan');
    expect(swContent).toContain('addEventListener(\'install\'');
    expect(swContent).toContain('addEventListener(\'fetch\'');

    // No retired brand/asset path may survive in the service worker.
    expect(swContent).not.toContain('app_icon.png');
    expect(swContent).not.toContain('bhartiya-rail-mark');
    expect(swContent).not.toContain('iconography_system');
  });

  it('renders ServiceWorkerRegister safely in React tree', () => {
    const { container } = render(<ServiceWorkerRegister />);
    expect(container).toBeEmptyDOMElement();
  });
});
