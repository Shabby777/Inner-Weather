export interface SupportResource {
  id: string;
  name: string;
  organization: string;
  description: string;
  hours: string;
  languages?: string;
  primaryPhone: string;
  primaryTelUri: string;
  secondaryPhone?: string;
  secondaryTelUri?: string;
  whatsappNote?: string;
  website?: string;
  isEmergency?: boolean;
}

export const INDIA_SUPPORT_RESOURCES: SupportResource[] = [
  {
    id: 'tele-manas',
    name: 'Tele-MANAS',
    organization: 'Ministry of Health & Family Welfare, Govt. of India',
    description:
      'Free, confidential national mental health tele-counselling and crisis support.',
    hours: '24/7 · Toll-free',
    languages: 'Multiple Indian languages',
    primaryPhone: '14416',
    primaryTelUri: 'tel:14416',
    secondaryPhone: '1800-891-4416',
    secondaryTelUri: 'tel:18008914416',
    website: 'https://telemanas.mohfw.gov.in',
  },
  {
    id: 'vandrevala',
    name: 'Vandrevala Foundation Helpline',
    organization: 'Vandrevala Foundation',
    description:
      'Free, confidential crisis intervention for emotional distress, anxiety, depression, and suicide prevention.',
    hours: '24/7 · Call & WhatsApp',
    primaryPhone: '+91 9999 666 555',
    primaryTelUri: 'tel:+919999666555',
    whatsappNote: 'Also reachable via WhatsApp on +91 9999 666 555',
    website: 'https://www.vandrevalafoundation.com',
  },
  {
    id: 'icall',
    name: 'iCALL Psychosocial Helpline',
    organization: 'Tata Institute of Social Sciences (TISS), Mumbai',
    description:
      'Free, confidential counselling by trained mental health professionals.',
    hours: 'Mon–Sat · 10:00 AM – 8:00 PM IST',
    primaryPhone: '022-25521111',
    primaryTelUri: 'tel:02225521111',
    website: 'https://icallhelpline.org',
  },
  {
    id: 'emergency-112',
    name: 'Emergency Services',
    organization: 'Emergency Response Support System (India)',
    description:
      'If you or someone near you is in immediate physical danger, please call emergency services right away.',
    hours: '24/7 · Immediate dispatch',
    primaryPhone: '112',
    primaryTelUri: 'tel:112',
    isEmergency: true,
  },
];

export const NON_DIAGNOSTIC_NOTICE =
  'Inner Weather is a personal self-reflection and wellness check-in app. It is not a medical device, does not diagnose or treat any condition, and is not an emergency crisis service.';
