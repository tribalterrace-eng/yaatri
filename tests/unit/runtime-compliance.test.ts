import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const forbidden = [
  /IRCTC\+/i,
  /Official IRCTC/i,
  /IRCTC iPAY/i,
  /TTE Verification/i,
  /आधिकारिक\s+आईआरसीटीसी/i,
  /आईआरसीटीसी\s+का\s+आधिकारिक/i,
];

function runtimeFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) return runtimeFiles(target);
    return /\.(?:ts|tsx|js|json)$/.test(entry.name) ? [target] : [];
  });
}

describe('independent-brand runtime compliance', () => {
  it('contains no official-affiliation or verification claims in runtime files', () => {
    const violations = runtimeFiles(path.resolve(process.cwd(), 'src')).flatMap((file) => {
      const content = fs.readFileSync(file, 'utf8');
      return forbidden.filter((pattern) => pattern.test(content)).map((pattern) => `${path.relative(process.cwd(), file)}: ${pattern}`);
    });
    expect(violations).toEqual([]);
  });
});
