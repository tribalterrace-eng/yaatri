/**
 * Yaatri — grievance & Rail Madad domain types (B5).
 *
 * Models passenger complaints, incident categories, and status tracking.
 */

import type { DemoId, IsoInstant } from '../shared/primitives';

export type GrievanceCategory =
  | 'cleanliness'
  | 'catering'
  | 'punctuality'
  | 'staff_behaviour'
  | 'electrical'
  | 'security'
  | 'medical'
  | 'refund'
  | 'other';

export type GrievanceStatus = 'REGISTERED' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface GrievanceUpdate {
  readonly at: IsoInstant;
  readonly message: string;
  readonly by: string;
}

export interface GrievanceRecord {
  readonly id: DemoId<'grievance'>;
  readonly referenceNumber: string;
  readonly pnr?: string;
  readonly trainNumber?: string;
  readonly category: GrievanceCategory;
  readonly description: string;
  readonly status: GrievanceStatus;
  readonly registeredAt: IsoInstant;
  readonly updates: readonly GrievanceUpdate[];
}
