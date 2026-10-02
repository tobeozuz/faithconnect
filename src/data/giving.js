// Giving is intentionally simple and kept completely separate from app
// features, per the brief: "Never tied to unlocking any feature or content —
// always free-will." These are placeholder links — swap in your real
// Stripe/PayPal/Tithe.ly/Givelify links before launch.

export const givingOptions = [
  {
    id: 'stripe',
    label: 'Give with Card (Stripe)',
    description: 'One-time or recurring card giving, securely processed by Stripe.',
    url: 'https://buy.stripe.com/REPLACE_WITH_YOUR_LINK',
    icon: '💳',
  },
  {
    id: 'paypal',
    label: 'Give with PayPal',
    description: 'Give using your PayPal balance or linked card.',
    url: 'https://www.paypal.com/donate/?hosted_button_id=REPLACE_WITH_YOUR_ID',
    icon: '🅿️',
  },
  {
    id: 'tithely',
    label: 'Give with Tithe.ly',
    description: 'Church-giving-specific platform with tithing and fund tracking built in.',
    url: 'https://tithe.ly/give?c=REPLACE_WITH_YOUR_CHURCH_CODE',
    icon: '⛪',
  },
]

export const givingCategories = [
  { id: 'general', label: 'General Support', description: 'Hosting, app development, outreach.' },
  { id: 'film', label: 'Film Fund', description: 'Original self-funded faith-based films (Phase 2).' },
  { id: 'music', label: 'Music Fund ("Rise")', description: 'Original self-funded worship music (Phase 2).' },
]