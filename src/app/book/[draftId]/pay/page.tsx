'use client';

import { useParams } from 'next/navigation';
import { PaymentForm } from './PaymentForm';

export default function PayPage() { const params = useParams<{ draftId: string }>(); return <PaymentForm draftId={params.draftId} />; }
