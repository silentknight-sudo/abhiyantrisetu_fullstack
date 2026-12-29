import { Poppins } from 'next/font/google';
import { PartnerProvider } from '@/components/partner/PartnerContext';
import { PartnerHeader } from '@/components/partner/PartnerHeader';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-poppins-face',
  display: 'swap',
});

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={poppins.variable}>
      <PartnerProvider>
        <PartnerHeader />
        {children}
      </PartnerProvider>
    </div>
  );
}
