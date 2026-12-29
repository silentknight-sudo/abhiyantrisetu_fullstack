import type { Metadata } from 'next';
import { RegistrationForm } from '@/components/partner/RegistrationForm';
import { Benefits, Categories, Faq, Hero, HowItWorks } from '@/components/partner/Sections';
import { SITE } from '@/lib/content';
import { PARTNER } from '@/lib/partner/config';
import { FAQ } from '@/lib/partner/copy';
import { breadcrumbLd, faqLd, jsonLdScript, organizationLd } from '@/lib/seo';

const image = {
  url: '/partners/partner-og.jpg',
  width: 1200,
  height: 630,
  alt: 'Construction and home service professionals in Greater Noida',
};

export const metadata: Metadata = {
  title: { absolute: PARTNER.title },
  description: PARTNER.description,
  keywords: [
    'join as service provider Greater Noida',
    'contractor registration Greater Noida',
    'plumber electrician painter work Greater Noida',
    'material supplier registration Greater Noida',
  ],
  alternates: { canonical: PARTNER.path },
  openGraph: {
    title: PARTNER.title,
    description: PARTNER.description,
    url: PARTNER.path,
    siteName: SITE.name,
    type: 'website',
    locale: 'en_IN',
    images: [image],
  },
  twitter: {
    card: 'summary_large_image',
    title: PARTNER.title,
    description: PARTNER.description,
    images: [image],
  },
};

export default function JoinAsPartnerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript([
          organizationLd,
          breadcrumbLd([
            ['Home', '/'],
            ['Join as a partner', PARTNER.path],
          ]),
          faqLd(FAQ.items.map(([q, a]) => [q[0], a[0]] as const)),
        ])}
      />
      <Hero />
      <Benefits />
      <Categories />
      <HowItWorks />
      <RegistrationForm />
      <Faq />
    </>
  );
}
