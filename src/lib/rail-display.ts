import type { AvailabilityBand } from '@/domain/rail/types';

export function availabilityMeaning(band: AvailabilityBand): string {
  switch (band.kind) {
    case 'AVAILABLE':
      return 'Confirmed. You have a berth.';
    case 'RAC':
      return 'You can board. Your final berth may change.';
    case 'WL':
      return 'Not confirmed yet. See why.';
    case 'GNWL':
      return 'General waitlist. See alternatives.';
    case 'NOT_AVAILABLE':
      return 'Not available in this class. Try a nearby date.';
  }
}

export function addDays(date: string, delta: number): string {
  const at = new Date(`${date}T12:00:00+05:30`);
  at.setUTCDate(at.getUTCDate() + delta);
  return at.toISOString().slice(0, 10);
}
