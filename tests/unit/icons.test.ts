import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import * as IconsModule from '../../src/components/icons/index';

describe('Icons', () => {
  it('should export exactly 25 icon components', () => {
    const exports = Object.keys(IconsModule);
    expect(exports).toHaveLength(25);
  });

  it('should not contain original color #17324D in any icon component', () => {
    const iconsDir = path.join(__dirname, '../../src/components/icons');
    const files = fs.readdirSync(iconsDir).filter(f => f.endsWith('.tsx') && f !== 'index.ts');

    for (const file of files) {
      const filePath = path.join(iconsDir, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      expect(content).not.toContain('#17324D');
    }
  });

  it('should properly transform accent colors in sample components', () => {
    const bellAlertPath = path.join(__dirname, '../../src/components/icons/BellAlertIcon.tsx');
    const bellAlertContent = fs.readFileSync(bellAlertPath, 'utf-8');
    expect(bellAlertContent).toContain('var(--icon-accent, #F26A2E)');

    const trainPath = path.join(__dirname, '../../src/components/icons/TrainIcon.tsx');
    const trainContent = fs.readFileSync(trainPath, 'utf-8');
    expect(trainContent).toContain('currentColor');
  });
});
