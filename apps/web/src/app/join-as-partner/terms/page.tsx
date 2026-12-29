import type { Metadata } from 'next';
import { LegalPage } from '@/components/partner/LegalPage';
import { SITE } from '@/lib/content';
import { PARTNER } from '@/lib/partner/config';

// DRAFT: have a lawyer review this text before the campaign goes live.

export const metadata: Metadata = {
  title: 'Partner Registration Terms',
  alternates: { canonical: PARTNER.termsPath },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Partner Registration Terms"
      intro="These terms apply when you register your interest in becoming an Abhiyantri Setu partner. Abhiyantri Setu is operated by Abhiyantri Setu Digital Infra Pvt. Ltd."
      sections={[
        {
          title: 'Who can register',
          body: [
            'You must be 18 years or older. If you register a business, you must be allowed to act for it.',
          ],
        },
        {
          title: 'Registration is free',
          body: ['There is no fee for submitting the partner registration form.'],
        },
        {
          title: 'No guarantee of work',
          body: [
            'Registration does not guarantee verification, activation, customer enquiries, jobs or earnings. Enquiries depend on customer demand, your category, your service area and your verification status.',
          ],
        },
        {
          title: 'Verification',
          body: [
            'We may check your mobile number, identity, address, references and skills before activating a profile. We may decline or pause a registration if details are incorrect or cannot be verified.',
          ],
        },
        {
          title: 'Your information',
          body: [
            'The details and photos you give must be true and your own, or shared with permission. If you give a reference, please tell that person that we may contact them.',
          ],
        },
        {
          title: 'Your relationship with us',
          body: [
            'Registering does not make you an employee, agent or representative of Abhiyantri Setu. Separate terms may apply once your profile is activated, and we will show them to you first.',
          ],
        },
        {
          title: 'Withdrawing',
          body: [
            `You can withdraw your registration at any time by writing to ${SITE.email} or calling ${SITE.phone}.`,
          ],
        },
      ]}
    />
  );
}
