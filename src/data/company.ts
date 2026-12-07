export const COMPANY = {
  legalName: "ARHAN TECHNOLOGIES PVT. LTD.",
  shortName: "Arhan Technologies Pvt. Ltd.",
  tagline:
    "Professional Japanese Machine Tools Automation, Engineering and Technology Solutions",
  corporateOffice:
    "706, 7th Floor, Konark Alpha Nagar Road, Kharadi, Pune 411014 India",
  factory:
    "Plot No.18, Final Plot No-106, Ramtekadi Industrial Area, Hadapsar, Pune 411013 India",
  iso: "ISO 9001-2015 Company",
  cin: "U31909PN1999PTC014056",
  gstin: "27AACCA4283G1ZR",
  phone: "+91 86699 81270",
  email: "mahesh@arhan.co.in",
  websites: ["www.arhantechnologies.com", "www.arhan.co.in"],
  logoSrc: "/arhan-logo.png",
  japanLogoSrc: "/arhan-japan-logo.png",
  japan: {
    legalName: "Arhan Japan Kabushiki Kaisha",
    corporateOffice:
      "914-1, Oya, Kamishidami, Moriyama-Ku, Nagoya, Aichi, JAPAN 463-0001",
    salesCenter: "201-6, Nishinohata, Kottsu, Inuyama, Aichi, JAPAN 484-0079",
    phone: "+81-568-54-1005",
    email: "a.m@bell.ocn.ne.jp",
    websites: ["www.arhan-japan.com", "www.arhan.co.in"],
  },
} as const;

export const GENERAL_TERMS: { title: string; body: string }[] = [
  {
    title: "Quotation Basis",
    body: "This quotation has been prepared strictly in accordance with the customer’s RFQ. ATPL shall not be responsible for supply of incorrect parts, models, or quantities if the RFQ contains errors or inaccuracies in specifications.",
  },
  {
    title: "Order Acceptance & Cancellation",
    body: "All quoted products are imported and ordered specifically against the customer’s confirmed Purchase Order. Once ATPL issues an Order Acceptance on the behalf of Manufacturer, the Purchase Order cannot be cancelled.",
  },
  {
    title: "Order Modification or Cancellation",
    body: "In the event of cancellation or modification (including quantity reduction) of a confirmed Purchase Order, the customer shall be liable to pay 100% of the order value as per the PO and Order Acceptance issued by ATPL.",
  },
  {
    title: "Delivery Commitment",
    body: "The delivery schedule mentioned in this quotation is indicative and based on standard supply chain conditions. ATPL shall not be liable for delays caused by natural calamities (earthquake, tsunami, floods), war, political instability, or other unforeseen events affecting the global supply chain.",
  },
  {
    title: "Special Product Delivery",
    body: "Delivery timelines for special products are subject to manufacturer’s production schedule and prevailing logistics conditions, and may vary accordingly.",
  },
  {
    title: "Liquidated Damages",
    body: "As the quoted products are imported, ATPL does not accept Liquidated Damages (LD) clauses, as we have no direct control over overseas or Indian customs clearance timelines. Certain products needs Japanese government export license or clearance process.",
  },
  {
    title: "Force Majeure",
    body: "Force Majeure events include, but are not limited to, strikes, lockouts, national conflicts, acts of war, and natural calamities. A party invoking Force Majeure shall notify the other party in writing within 3 working days of the event, specifying the cause and expected duration. Neither party shall be liable for delays or non-performance due to such events. Both parties shall use reasonable efforts to mitigate the effects and resume contractual obligations at the earliest possible time.",
  },
  {
    title: "Certificate of Origin & CEPA",
    body: "If a Chamber of Commerce Certificate of Origin is required, it will be charged at an additional INR 3,000 per copy. The Comprehensive Economic Partnership Agreement (CEPA) certificate must be confirmed before issuing the direct import shipment PO, as some manufacturers may not be able to provide the same due to their internal rules, associated costs, and longer processing timelines.",
  },
];
