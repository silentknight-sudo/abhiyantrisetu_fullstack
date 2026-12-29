import { SITE } from '@/lib/content';

/** Everything campaign-specific for the partner registration page. No secrets here. */
export const PARTNER = {
  path: '/join-as-partner',
  successPath: '/join-as-partner/success',
  termsPath: '/join-as-partner/terms',
  privacyPath: '/join-as-partner/privacy',
  apiPath: '/api/partner-registration',
  formId: 'register',
  city: 'Greater Noida',
  whatsapp: SITE.whatsapp,
  title: 'Join Abhiyantri Setu Partner Network | Register as Service Provider in Greater Noida',
  description:
    'Join Abhiyantri Setu as a skilled worker, contractor, supplier or service provider. Register free and explore construction and home service opportunities in Greater Noida.',
  maxWorkPhotos: 4,
};

export const whatsappLink = (message: string) =>
  `https://wa.me/${PARTNER.whatsapp}?text=${encodeURIComponent(message)}`;
