import { describe, expect, it } from 'vitest';

import { metadata as book } from '@/app/book/layout';
import { metadata as home } from '@/app/home/layout';
import { metadata as journey } from '@/app/journey/layout';
import { metadata as plan } from '@/app/plan/layout';
import { metadata as services } from '@/app/services/layout';
import { metadata as trust } from '@/app/trust/layout';

describe('primary route metadata', () => {
  it('provides distinct titles instead of inheriting the root Yaatri title', () => {
    const titles = [home, plan, journey, services, trust, book].map((value) => value.title);
    expect(new Set(titles).size).toBe(titles.length);
    expect(titles).not.toContain('Yaatri');
  });
});
