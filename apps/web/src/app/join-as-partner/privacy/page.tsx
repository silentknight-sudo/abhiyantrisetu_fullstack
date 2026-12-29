import type { Metadata } from 'next';
import { LegalPage } from '@/components/partner/LegalPage';
import { SITE } from '@/lib/content';
import { PARTNER } from '@/lib/partner/config';

// DRAFT: have a lawyer review this text before the campaign goes live.

export const metadata: Metadata = {
  title: 'Partner Registration Privacy Policy',
  alternates: { canonical: PARTNER.privacyPath },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Partner Registration Privacy Policy"
      intro="This explains what happens to the information you give in the partner registration form."
      sections={[
        {
          title: 'What we collect',
          body: [
            'Your name, mobile and WhatsApp numbers, work details, service areas, PIN code, and anything optional you choose to add, such as your gender, address, photos, registration numbers or a reference. We also record which advert, link or referral brought you here.',
            'The form does not ask for your Aadhaar number, bank details or an OTP.',
          ],
        },
        {
          title: 'Why we use it',
          body: [
            'To contact you about registration, to verify you as a partner, to match you with suitable customer enquiries if your profile is activated, and to prevent duplicate or false registrations.',
          ],
        },
        {
          title: 'Where it is kept',
          body: [
            'Registrations are stored in Google Sheets and photos in Google Drive, in an account controlled by Abhiyantri Setu. Only team members who need them for partner onboarding are given access.',
            'While you fill in the form, your unfinished answers are kept in your own browser tab. They are cleared when you submit the form or close the tab. Your address, registration numbers and reference details are not kept there.',
          ],
        },
        {
          title: 'Who sees it',
          body: [
            'We do not sell your information. Google processes it for us as our storage provider. We will ask you before showing your profile to customers.',
          ],
        },
        {
          title: 'Your choices',
          body: [
            `You can ask to see, correct or delete your information, or withdraw your consent, by writing to ${SITE.email}. For a complaint under the Digital Personal Data Protection Act, 2023, write to our grievance officer at ${SITE.grievanceEmail}.`,
          ],
        },
      ]}
    />
  );
}
