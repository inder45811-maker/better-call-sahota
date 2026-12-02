type ServiceGuide = {
  description: string;
  updated: string;
  sections: { title: string; text: string }[];
  checklist: string[];
  links: { href: string; label: string }[];
};

// Dates describe substantive page updates, not the date of each deployment.
export const serviceGuides: Record<string, ServiceGuide> = {
  wills: {
    description: 'Will writing and will reviews with Better Call Sim. Discuss executors, guardians, beneficiaries and how your will fits your family and estate plans.',
    updated: '2026-12-02',
    sections: [
      {
        title: 'Making a first will or reviewing an existing will',
        text: 'Start with the people you want to provide for, the assets you own and who you would trust to administer your estate. If you already have a will, bring it to the conversation. A change in your family, property or business can make a review worthwhile even when your overall wishes feel unchanged.',
      },
      {
        title: 'When your family needs a closer look',
        text: 'An unmarried partnership, children from different relationships, a vulnerable beneficiary, business ownership or assets abroad can raise questions that a simple equal split does not answer. Discuss these circumstances at the outset so the legal provider can explain the appropriate scope of work. Signing and witnessing requirements matter; a draft alone is not a completed will.',
      },
      {
        title: 'How your will fits the rest of your plan',
        text: 'Ask how property ownership, pension nominations, life cover and any existing trusts interact with your wishes. Do not assume your will controls every asset. A will deals with arrangements after death; powers of attorney address decisions during life. Rules differ between England and Wales, Scotland and Northern Ireland, so the relevant jurisdiction must be confirmed.',
      },
    ],
    checklist: [
      'Your existing will and details of where the original is held, if applicable.',
      'The people you want to benefit, including any children or dependants.',
      'Possible executors and guardians, and questions about those roles.',
      'An outline of your property, savings, business interests and existing arrangements.',
    ],
    links: [
      { href: '/insights/wills-and-lpas', label: 'How a will and an LPA do different jobs' },
      { href: '/estate-planning/trusts', label: 'Explore trusts within your estate plan' },
    ],
  },
  'lasting-powers-of-attorney': {
    description: 'Help with lasting powers of attorney in England and Wales. Explore financial and health LPAs, choosing attorneys and preparing for registration.',
    updated: '2026-12-02',
    sections: [
      {
        title: 'The two types of lasting power of attorney',
        text: 'In England and Wales, a property and financial affairs LPA covers decisions about money and property. Depending on its terms, it can be used after registration while you still have capacity, with your permission. A health and welfare LPA concerns decisions about care and treatment and is used only when you cannot make the relevant decision yourself.',
      },
      {
        title: 'Choosing the people who will act for you',
        text: 'Think about each person’s availability, judgement and willingness to take on the role. Consider replacement attorneys and how multiple attorneys would work together. Use the review to raise preferences or instructions you want considered, especially where you own a business or your family circumstances are complicated.',
      },
      {
        title: 'Making and registering an LPA',
        text: 'You must have the mental capacity to make an LPA. It needs to be registered with the Office of the Public Guardian before it can be used. The initial conversation identifies your questions; any preparation support and fees are agreed separately. Government registration charges are separate from professional fees. Scotland and Northern Ireland have different arrangements, which need jurisdiction-specific advice.',
      },
    ],
    checklist: [
      'Names of the people you are considering as attorneys and replacements.',
      'Any existing power of attorney and its registration details.',
      'Your questions about financial decisions, care preferences or business responsibilities.',
      'Any circumstances that make signing, communication or the decision urgent.',
    ],
    links: [
      { href: '/insights/wills-and-lpas', label: 'Understand the difference between a will and an LPA' },
      { href: '/estate-planning/care-planning', label: 'Consider future care arrangements' },
    ],
  },
  trusts: {
    description: 'Explore family trusts and will trusts with Better Call Sim. Discuss beneficiaries, trustee responsibilities, tax considerations and existing trust deeds.',
    updated: '2026-12-02',
    sections: [
      {
        title: 'Start with what the trust needs to achieve',
        text: 'A trust involves trustees managing assets for beneficiaries under its terms. Begin with the purpose: supporting young children, providing for a vulnerable relative, planning an inheritance or managing a life-policy payout. The right discussion starts with who needs support, when they may need it and what flexibility is important.',
      },
      {
        title: 'A will trust and a lifetime trust are different decisions',
        text: 'A will can provide for a trust to take effect on death. A lifetime trust involves arrangements made during life. Ask what assets would enter the trust, what control you would retain and who would have responsibility for administration. Trustees take on ongoing duties; choosing them deserves as much attention as choosing beneficiaries.',
      },
      {
        title: 'Review the terms, tax and ongoing responsibilities',
        text: 'Trusts are not automatically tax-free. Tax treatment and registration obligations depend on the trust and the circumstances. Before transferring assets, obtain advice on the proposed structure, costs, reporting and any impact on access to money. If you already have a trust, a copy of the deed is more useful than its name alone when discussing what the trustees may do.',
      },
    ],
    checklist: [
      'Your objective and the people you want the trust to benefit.',
      'The assets or policies involved and who currently owns them.',
      'Existing trust deeds, related wills and any letters of wishes.',
      'Potential trustees and your questions about costs, tax and administration.',
    ],
    links: [
      { href: '/insights/life-assurance-in-trust', label: 'How life assurance in trust may help with estate costs' },
      { href: '/estate-planning/wills', label: 'Review how your will fits your plans' },
    ],
  },
  'inheritance-tax-planning': {
    description: 'Inheritance tax planning for UK families and business owners. Review your estate, gifting, trusts and life cover, and try the illustrative IHT calculator.',
    updated: '2026-12-02',
    sections: [
      {
        title: 'Understand the estate before choosing a strategy',
        text: 'Begin with an outline of your property, savings, investments, business interests and debts. Include existing gifts, trusts, pension arrangements and life policies. The first question is what may be included in the assessment and which allowances or reliefs may apply to your circumstances. An online estimate is a starting point for discussion, not a confirmed tax bill.',
      },
      {
        title: 'Balance gifting with your own future needs',
        text: 'Giving assets away changes who owns and controls them. Consider future spending, care needs and access to capital before making a decision. Different gifts have different tax treatment, and continuing to benefit from an asset can prevent the intended inheritance-tax result. In particular, transferring a home and continuing to live there rent-free can create a gift with reservation of benefit; simply waiting seven years does not resolve that issue.',
      },
      {
        title: 'Plan for how any tax could be funded',
        text: 'A family can own valuable property while having limited accessible cash. Discuss how estate costs might be met alongside any planning intended to reduce tax. Life cover, existing savings and trust arrangements raise different questions about ownership, access and cost. Recommendations require an individual review and the relevant legal, tax or regulated advice; no particular saving or insurance outcome is guaranteed.',
      },
    ],
    checklist: [
      'Approximate asset values, debts and details of joint ownership.',
      'Existing wills, trusts, pension nominations and life cover.',
      'Records of past gifts, including dates, values and any ongoing benefit.',
      'Your income needs and priorities for your spouse, partner, children or other beneficiaries.',
    ],
    links: [
      { href: '/iht-calculator', label: 'Try the illustrative inheritance tax calculator' },
      { href: '/insights/giving-property-to-children', label: 'Read about giving a home to your children' },
      { href: '/insights/life-assurance-in-trust', label: 'Explore life assurance and estate funding' },
    ],
  },
};
