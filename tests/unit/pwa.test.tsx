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
    expect(manifest.theme_color).toBe('#17324D');
    expect(manifest.background_color).toBe('#F8F7F4');
    expect(manifest.icons.length).toBeGreaterThan(0);
    expect(manifest.icons[0].src).toBe('/images/brand/bhartiya-rail-mark.png');
  });

  it('has a valid public/sw.js with precache list and cache life cycle', () => {
    const swPath = path.resolve(process.cwd(), 'public/sw.js');
    expect(fs.existsSync(swPath)).toBe(true);

    const swContent = fs.readFileSync(swPath, 'utf-8');
    expect(swContent).toContain('yaatri-pwa-v1');
    expect(swContent).toContain('/home');
    expect(swContent).toContain('/journey');
    expect(swContent).toContain('/plan');
    expect(swContent).toContain('addEventListener(\'install\'');
    expect(swContent).toContain('addEventListener(\'fetch\'');
  });

  it('renders ServiceWorkerRegister safely in React tree', () => {
    const { container } = render(<ServiceWorkerRegister />);
    expect(container).toBeEmptyDOMElement();
  });
});
