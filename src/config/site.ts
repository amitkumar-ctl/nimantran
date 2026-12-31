// Single place for brand details. Rename the product by editing this file.
export const site = {
  name: 'Nimantran',
  tagline: 'Invitations and video invites for every occasion, in your language',
  description:
    'Online invitations and WhatsApp video invites for weddings, birthdays, griha pravesh, godh bharai, naamkaran and more, in 14 Indian languages, with RSVP and UPI shagun.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  locale: 'en_IN',
  keywords: [
    'online invitation',
    'digital invitation card',
    'online invitation card maker',
    'video invitation for WhatsApp',
    'WhatsApp invitation',
    'invitation with RSVP',
    'invitation card in Hindi',
    'invitation in Marathi',
    'wedding invitation online',
    'engagement invitation online',
    'birthday invitation online',
    'griha pravesh invitation',
    'housewarming invitation online',
    'godh bharai invitation',
    'baby shower invitation online',
    'naamkaran invitation',
    'anniversary invitation',
    'shradhanjali invitation',
    'animated invitation',
    'shagun register',
    'voice and video blessings',
  ],
  /** Public support address (shown on Help & contact, Privacy and Terms). */
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? 'support@getnimantran.com',
  /**
   * Who runs the service, for the Privacy Policy and Terms. Fill these in
   * before launch (Indian law expects a named grievance officer and a city
   * for jurisdiction).
   */
  legal: {
    operator: process.env.NEXT_PUBLIC_LEGAL_OPERATOR ?? 'Nimantran',
    grievanceOfficer: process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER ?? 'The Nimantran support team',
    jurisdiction: process.env.NEXT_PUBLIC_LEGAL_CITY ?? 'New Delhi, India',
    updated: '24 October 2026',
  },
} as const;

export const absoluteUrl = (path = '/') => new URL(path, site.url).toString();

/** The site's link-preview picture (app/opengraph-image.tsx). Pages that set their own
 *  openGraph replace the inherited one, so they list this again. */
export const ogImage = { url: '/opengraph-image', width: 1200, height: 630, alt: `${site.name}: ${site.tagline}` };
