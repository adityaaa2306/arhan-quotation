export const COMPANY = {
  legalName: "ARHAN TECHNOLOGIES PVT. LTD.",
  shortName: "Arhan Technologies Pvt. Ltd.",
  tagline:
    "Professional Japanese Machine Tools, Automation, Engineering and Technology Solutions",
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

export type GeneralTermClause = {
  label: string;
  text: string;
  lines?: readonly string[];
  /** Starts this clause at the top of the next column. */
  columnStart?: boolean;
};

export type GeneralTerm = {
  title: string;
  body?: string;
  clauses?: readonly GeneralTermClause[];
};

export const GENERAL_TERMS: readonly GeneralTerm[] = [
  {
    title: "General term & conditions",
    clauses: [
      {
        label: "a",
        text: "Arhan supply products as per original manufacturer’s specifications/ models as mentioned in their standard catalogues, documentation.",
      },
      {
        label: "b",
        text: "The Customer needs to confirm the quoted model is correct and its necessary specifications are checked/ verified before releasing the Purchase Order.",
      },
      {
        label: "c",
        text: "Orders booked by the Company are subject to the conditions of sale herein contained. Purchaser shall be deemed to have signified his acceptance of these conditions by placing an order with the company. In the event of there being any conflict or inconsistency between the conditions of sale herein contained and the Terms and Conditions that may be stipulated by the Purchaser, the Terms and Conditions of sale herein contained shall prevail.",
      },
      {
        label: "d",
        text: "Installation and support charges (If necessary, for the product) will be additional and with request they would be quoted separately. (if not added/ mentioned in the quotation).",
      },
      {
        label: "e",
        text: "In case of Customer integrate/ install supplied products with their own design or modification, system requirement or with the help of other support vendors the products are installed/ integrated, total product prove out responsibility lies with the customer.",
      },
      {
        label: "f",
        text: "The imported products as per the confirmation by customer and models as mentioned in the Purchase Orders will be supplied. If there are specific specifications requirements, then it must be clarified before the Purchase Order is placed.",
      },
      {
        label: "g",
        text: "Once purchase order is placed and material is delivered by original equipment manufacturer as per the purchase order, it cannot be returned unless supplied model name is different than mentioned in the purchase order.",
      },
    ],
  },
  {
    title: "Tax & Duties",
    body: "All taxes, levies, duties or imposts upon the material and all enhancements thereof from time to time imposed by Central Government or any local or municipal body or authority shall be to the Purchaser’s account in all respects.",
  },
  {
    title: "Packing, Forwarding Charges",
    clauses: [
      {
        label: "a",
        text: "Standard packing available same as received by OEM to ARHAN.",
      },
      {
        label: "b",
        text: "Packing may change or modify in case of customer demand (as per quotation or annexure). ARHAN has reserved rights to Modify Packing without communicating to customer.",
      },
    ],
  },
  {
    title: "Freight, Insurance & Other Levies",
    clauses: [
      {
        label: "a",
        text: "Insurance changes will be 2% extra (on basic Price) if required by customer.",
      },
      {
        label: "b",
        text: "ARHAN does not take any guarantee of material condition, Transportation Damages or Loss of material during transportation. Customer is recommended Make Prior Insurance before dispatch. Payment will be treated due after ARHAN Invoice generation.",
      },
      {
        label: "c",
        text: "ARHAN suggests Customer authorized transportation for dispatch of material. ARHAN has reserved rights to modify transporter without communicating to customer.",
      },
    ],
  },
  {
    title: "DELIVERY",
    clauses: [
      {
        label: "a",
        text: "Quoted delivery date or period is based on Standard delivery lead time. Product delivery dates are based upon current production capacities, material or component availability and inventory, and may be changed by OEM as conditions require basis.",
      },
      {
        label: "b",
        text: "Delivery date shall be reckoned from the date of receipt of technically and commercially clear Purchase Order.",
      },
    ],
  },
  {
    title: "PRODUCT CHANGES",
    body: "OEM reserves the right to change without notice. ARHAN is not responsible for change in model, dimension, Performance or other technical specifications.",
  },
  {
    title: "WARRANTY",
    clauses: [
      {
        label: "a",
        text: "Standard warranty will be applicable received by OEM. ARHAN and OEM is not responsible for any losses occur due to product performance or warranty. Product will be repaired or Replaced under warranty only after acceptance by OEM. Necessary avoidances need to be provided by Customer.",
      },
      {
        label: "b",
        text: "OEM/ARHAN warrants the performance of each product against any manufacturing defect/Deficiency, material defect / deficiency, bad workmanship for a maximum period as follows: (consumable, spares will not be included under warranty)",
        lines: [
          "Standard Products: 6 months from the date of Invoice/ shipment (Tools, Air Motors, Spring Balancers, Hoists Air & Electric hoists, Winches & Material handling Equipments, etc.)",
          "Solution Products: 6 months from the date of commissioning or 8 months from the date of shipment whichever is earlier",
          "1. Material Handling Systems: Aluminium & steel rails & accessories, manipulators, tackles, articulating arms, Air & Electric balancers, jib cranes etc",
          "2. SPM Machines and Equipments",
        ],
      },
      {
        label: "c",
        text: "This warranty does not apply to corrosion, erosion, normal wear and tear during the course of usage, and consumables.",
      },
      {
        label: "d",
        text: "This warranty is not applicable in case the customer tranships the products from the original destination as intimated to the Company to another destination, unless agreed to in writing by mutual consent.",
      },
      {
        label: "e",
        text: "No other warranties or representations, express or implied, are made with respect to the Products including, but not limited to, any implied warranty or merchantability or fitness for a particular purpose and Customer acknowledges that it has not relied on any such warranties or representations.",
      },
      {
        label: "f",
        columnStart: true,
        text: "The purchaser shall be obligated to promptly report any failure to conform to this warranty, in writing to the company within said period whereupon the company shall, at its option correct such non conformity by suitable repair to such equipment or, furnish a replacement part provided the purchaser has stored, installed, maintained and operated the equipment basis the company’s recommendations. The company shall not be liable for any repairs, replacements or adjustments to the equipment or any costs of labour performed by the purchaser or others without the company’s written approval.",
      },
    ],
  },
  {
    title: "Safety",
    clauses: [
      {
        label: "a",
        text: "Product must be use as per OEM recommended operational and working manual only.",
      },
      {
        label: "b",
        text: "Safety Instructions must follow as per OEM Norms",
      },
      {
        label: "c",
        text: "All safety regulation must be followed as per Indian safety (OHSAS18221, ISO45001 or Updated)",
      },
    ],
  },
  {
    title: "Utility",
    clauses: [
      {
        label: "a",
        text: "Recommended Power Supply (Pneumatic, Electrical and Hydraulic) to operate product till application area/ station/ Product will be at customer scope. (If not mentioned in Quotation)",
      },
      {
        label: "b",
        text: "All required accessories and Safety equipments will be at Customer scope. (If not mentioned in Quotation)",
      },
    ],
  },
  {
    title: "LIMITATION OF LIABILITY",
    clauses: [
      {
        label: "a",
        text: "Company's liability in respect of any product sold by it to Customer shall be limited to replacement of product with the same or similar product or reimbursement of actual cost of the product paid by the Customer as per Company's invoice.",
      },
      {
        label: "b",
        text: "In no event will the Company be liable for incidental, consequential, indirect, special, or punitive damages including, but not limited to, loss of use of the products, loss of goods, loss by reason of shutdown or non-operation, increased expenses of operation, or claims of Customer's customers, whether based on contract, warranty, tort (including, but not limited to, strict liability or negligence), or otherwise, even if advised of the possibility of such damages.",
      },
      {
        label: "c",
        text: "In the event that the material sold hereunder is used in a nuclear facility, the Purchaser and/or the Owner etc. of the facility hereby releases and agrees to indemnify the company and/or its suppliers for any nuclear damage, occurring on or off the site, including personal injury, in any manner arising out of a nuclear incident whether alleged to the due in whole or in part to the negligence of the Company or its suppliers.",
      },
    ],
  },
  {
    title: "FORCE MAJEURE",
    body: "In all cases where delay or failure in performance of this contract is directly or indirectly caused by or due to an act of God, war, mobilization/demobilization requisition by or interference from Government or Local Authorities, lockout, labour disturbance, trade disputes, unavailability or shortage of materials, fires, riots, strikes and/or civil commotion of any events or circumstances whatsoever beyond the control of the Company then in such case, the Company shall be entitled to an extension of time for performance of this contract for a period corresponding to the period of delay by or in consequence of the operation (in whole or in part) of any of the causes and/or consequences aforesaid so that the Company shall supply and the Purchaser shall accept (without any allowance) all goods, machinery and materials so affected so soon as they are ready and transit arrangement can be made or at Company’s sole option to cancel the contract and in such event the Company shall not be liable to Purchaser on any account.",
  },
  {
    title: "GOVERNING LAW",
    body: "This Agreement and any dispute, controversy, disagreement, difference or claim, arising out of, relating to or in connection with this Agreement will be governed and construed in accordance with the laws of India. The Parties agree that any legal proceedings shall be exclusively brought in the courts at Pune. The Parties acknowledge that this Agreement was freely negotiated between commercial entities with the benefit of legal counsel.",
  },
  {
    title: "DEFINITIONS",
    clauses: [
      {
        label: "i",
        text: "Company means OEM / Arhan Technologies Private Limited",
      },
      {
        label: "ii",
        text: "Customer/Purchaser means the Buyer",
      },
    ],
  },
];
