export const site = {
  name: 'Better Call Sim',
  adviser: 'Simran Singh Sahota',
  location: 'United Kingdom',
  handle: '@bettercallsimuk',
  instagram: 'https://www.instagram.com/bettercallsimuk/',
  linkedin: 'https://www.linkedin.com/in/simran-sahota-cemap-a8683b354/',
  tiktok: 'https://www.tiktok.com/@bettercallsimuk',
  origin: (process.env.NEXT_PUBLIC_SITE_URL || 'https://bettercallsim.co.uk').replace(/\/$/, ''),
  preview: false,
  // Replace only with client-verified details. Do not add example numbers.
  phone: '+44 7711 902299',
  whatsapp: '+44 7711 902299',
  email: 'Simran@anandassociates.com',
  legalEntity: 'Anand Wills & Trusts Ltd',
  regulatedProvider: 'Anand Financial Architecture Ltd',
  fcaReference: '797619',
  principal: '',
  adviserPortrait: '/brand/simran-sahota-headshot.webp',
  reviewResponseTime: process.env.NEXT_PUBLIC_REVIEW_RESPONSE_TIME?.trim() || '',
  footerDisclosure:
    'Better Call Sim is a trading style of Anand Wills & Trusts Ltd, working in partnership with Anand Financial Architecture Ltd for regulated financial services and Countrywide Tax & Trust Corporation Ltd for estate planning services. Anand Financial Architecture Ltd is authorised and regulated by the FCA (FRN 797619). Countrywide has STEP-qualified professionals within its organisation.',
};
export const REVIEW_CTA = 'Request Your Financial & Estate Review';
export const pillars = [
  {
    slug: 'estate-planning',
    title: 'Estate Planning',
    subtitle: 'For the people who matter most.',
    description: 'Make your wishes clear, think ahead and bring your family’s future into focus.',
    eyebrow: 'YOUR WISHES. THOUGHTFULLY PLANNED.',
    lead: 'A plan for the people\nyou love.',
    services: 'Wills · Trusts · LPAs · Inheritance Tax',
    icon: 'shield',
  },
  {
    slug: 'financial-advice',
    title: 'Financial Advice',
    subtitle: 'Give your money a purpose.',
    description: 'Connect the decisions you make today with the life you want to live tomorrow.',
    eyebrow: 'YOUR MONEY. WITH DIRECTION.',
    lead: 'Plan for the life\nyou want to live.',
    services: 'Investments · Pensions · Protection',
    icon: 'sprout',
  },
  {
    slug: 'property-finance',
    title: 'Property Finance',
    subtitle: 'Your next chapter starts here.',
    description:
      'Explore your options for buying, refinancing and making decisions about property.',
    eyebrow: 'YOUR PROPERTY. YOUR NEXT CHAPTER.',
    lead: 'A clearer path to\nyour next property.',
    services: 'Mortgages · Remortgages · Equity Release',
    icon: 'home',
  },
] as const;
export const stages = [
  {
    name: 'Build',
    verb: 'Start with strong foundations.',
    text: 'Your home, your income, your priorities. Get a clear picture of where you are and what comes next.',
    links: [
      { label: 'Property finance', href: '/property-finance' },
      { label: 'Financial advice', href: '/financial-advice' },
    ],
  },
  {
    name: 'Grow',
    verb: 'Give your ambitions a plan.',
    text: 'Consider how investments, pensions and savings could support your goals, with risk kept in view.',
    links: [
      { label: 'Investments', href: '/financial-advice/investments' },
      { label: 'Pensions', href: '/financial-advice/pensions' },
    ],
  },
  {
    name: 'Protect',
    verb: 'Look after what matters.',
    text: 'Think through the unexpected, protect your income and record who you trust to make decisions.',
    links: [
      { label: 'Life assurance', href: '/financial-advice/life-assurance' },
      { label: 'Powers of attorney', href: '/estate-planning/lasting-powers-of-attorney' },
    ],
  },
  {
    name: 'Pass on',
    verb: 'Make your wishes count.',
    text: 'Bring together your will, inheritance plans and business succession with the people you want to benefit.',
    links: [
      { label: 'Estate planning', href: '/estate-planning' },
      { label: 'IHT calculator', href: '/iht-calculator' },
    ],
  },
];
export const homeFaqs = [
  {
    q: 'Where should I start if I’m not sure what I need?',
    a: 'Start with the Financial & Estate Review. Share what is on your mind and the areas you would like to explore. You do not need to choose a product or have every document ready to begin a conversation.',
  },
  {
    q: 'Can I get help with just one part of my planning?',
    a: 'Yes. You may be thinking about a will, a pension or a mortgage. The service pages explain each area and show where a related decision may also deserve attention.',
  },
  {
    q: 'What does the initial review cost?',
    a: 'Your initial Financial & Estate Review is complimentary. It is an exploratory discussion to understand your family, your assets and your priorities.\n\nIf further advice or legal implementation is appropriate, the provider, scope and any applicable fees will be clearly explained and agreed with you in writing before you proceed.',
  },
  {
    q: 'Are all the services FCA regulated?',
    a: 'No. Different parts of our service fall under different regulatory frameworks.\n\nRegulated financial advice and regulated property finance are carried out through Anand Financial Architecture Ltd, authorised and regulated by the FCA (FRN 797619), subject to applicable FCA permissions and statutory protections.\n\nFor estate planning, we work in association with Countrywide Tax & Trust Corporation Ltd, an established estate-planning specialist whose organisation includes STEP-qualified practitioners (Trust and Estate Practitioners). Countrywide follows the STEP Will Writing Code.\n\nWe always make clear who is providing each service and what regulatory protections apply before you proceed.',
  },
  {
    q: 'Can I use the IHT calculator instead of taking advice?',
    a: 'The calculator is an illustration for a limited range of straightforward situations. It cannot assess suitability or every exemption, relief or family circumstance. Its report shows assumptions and identifies when an adviser’s review is needed.',
  },
];
