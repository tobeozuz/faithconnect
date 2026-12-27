/**
 * Everything the site owner fills in lives here.
 * Leave a value as '' until it is real: the site then says so plainly
 * instead of showing a dead button.
 */
export const config = {
  /** The legal name of the person or ministry that runs Faith Connect. Shown in the privacy policy and terms. */
  operator: '',
  /** The country whose law the terms follow, for example 'Nigeria'. */
  governingLaw: '',
  contactEmail: '',
  /** A form service address (Formspree, Basin...). When set, the Join form really sends. */
  formEndpoint: '',
  giving: [
    { name: 'Card (Stripe)', url: '' },
    { name: 'PayPal', url: '' },
    { name: 'Tithe.ly', url: '' },
  ],
  social: [
    { name: 'Instagram', url: '' },
    { name: 'WhatsApp channel', url: '' },
    { name: 'YouTube', url: '' },
  ],
}
