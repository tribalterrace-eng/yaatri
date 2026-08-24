import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

vi.mock('next/navigation', () => ({
  usePathname: () => '/home',
  useRouter: () => ({ push: vi.fn() }),
  useParams: () => ({}),
}));

import { BottomNav } from '@/components/shell/BottomNav';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Chip } from '@/components/ui/Chip';

afterEach(cleanup);

describe('Accessibility & Responsive Design Audit (D4-2, D1-10, D2-10)', () => {
  describe('Touch Targets (min 44x44px mobile requirement)', () => {
    it('BottomNav interactive items have min-height 44px', () => {
      const { container } = render(<BottomNav />);
      const navLinks = container.querySelectorAll('a');

      expect(navLinks.length).toBe(5);
      navLinks.forEach((link) => {
        expect(link.className).toContain('min-h-11');
      });
    });

    it('Standard primary and secondary buttons enforce min 44px touch height', () => {
      render(
        <div>
          <Button variant="primary">Search trains</Button>
          <Button variant="secondary">Cancel</Button>
        </div>,
      );

      const primary = screen.getByRole('button', { name: 'Search trains' });
      const secondary = screen.getByRole('button', { name: 'Cancel' });

      expect(primary.className).toContain('h-12');
      expect(secondary.className).toContain('h-12');
    });

    it('Chips provide min-h-11 touch targets', () => {
      render(<Chip selected={false}>Fastest</Chip>);
      const chip = screen.getByRole('button', { name: 'Fastest' });
      expect(chip.className).toContain('min-h-11');
    });
  });

  describe('Focus Indicators & ARIA semantics', () => {
    it('Input fields have focus-within border classes, accessible labels and error alerts', () => {
      const { container } = render(<Input label="Mobile Number" error="Invalid mobile" />);
      const wrapper = container.querySelector('.focus-within\\:border-action') || container.querySelector('.focus-within\\:border-error');
      expect(wrapper).toBeInTheDocument();
      expect(screen.getByLabelText(/Mobile Number/)).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid mobile');
    });
  });

  describe('Asset Diet Budget (D4-3)', () => {
    it('keeps total public/ directory asset footprint under 3.5MB with no single asset above 2MB', () => {
      const publicDir = path.resolve(process.cwd(), 'public');

      function getDirSize(dirPath: string): { total: number; maxSingle: number } {
        let total = 0;
        let maxSingle = 0;
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(dirPath, entry.name);
          if (entry.isDirectory()) {
            const sub = getDirSize(fullPath);
            total += sub.total;
            if (sub.maxSingle > maxSingle) maxSingle = sub.maxSingle;
          } else {
            const size = fs.statSync(fullPath).size;
            total += size;
            if (size > maxSingle) maxSingle = size;
          }
        }
        return { total, maxSingle };
      }

      const { total, maxSingle } = getDirSize(publicDir);
      const totalSizeMB = total / (1024 * 1024);
      const maxSingleMB = maxSingle / (1024 * 1024);

      expect(totalSizeMB).toBeLessThan(3.5);
      expect(maxSingleMB).toBeLessThan(2.0);
    });
  });
});
