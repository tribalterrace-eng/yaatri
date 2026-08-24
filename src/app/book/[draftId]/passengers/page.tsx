'use client';

import { useParams } from 'next/navigation';
import { PassengersForm } from './PassengersForm';

export default function PassengersPage() { const params = useParams<{ draftId: string }>(); return <PassengersForm draftId={params.draftId} />; }
