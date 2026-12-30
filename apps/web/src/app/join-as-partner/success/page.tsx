import type { Metadata } from 'next';
import { SuccessView } from '@/components/partner/SuccessView';

export const metadata: Metadata = {
  title: 'Registration submitted',
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function SuccessPage() {
  return <SuccessView />;
}
