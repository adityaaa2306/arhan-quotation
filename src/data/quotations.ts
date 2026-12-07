import type {
  Annexure,
  CommercialTerms,
  Customer,
  PreparedBy,
  QuotationData,
  QuotationItem,
} from "../types/quotation";

const emptyCustomer = (): Customer => ({
  companyName: "",
  address: "",
  kindAttention: "",
  designation: "",
  email: "",
  subject: "",
});

const emptyTerms = (): CommercialTerms => ({
  priceBasis: "",
  tax: "",
  deliverySchedule: "",
  freightInsurance: "",
  paymentTerms: "",
  packingForwarding: "",
  warranty: "",
  validity: "",
  scopeOfSupply: "",
});

const emptyPreparedBy = (): PreparedBy => ({
  name: "",
  phone: "",
  email: "",
});

export function formatPreparedBy(person: PreparedBy): string {
  return [person.name, person.phone]
    .map((part) => part.trim())
    .filter(Boolean)
    .join("\n");
}

export const emptyItem = (): QuotationItem => ({
  id: crypto.randomUUID(),
  partNumber: "",
  description: "",
  make: "",
  hsn: "",
  gst: null,
  quantity: null,
  unitPrice: null,
  discount: null,
});

export function annexureCode(index: number): string {
  let n = index;
  let code = "";
  do {
    code = String.fromCharCode(65 + (n % 26)) + code;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return code;
}

export function nextAnnexureCode(existing: string[]): string {
  const used = new Set(existing.map((code) => code.trim().toUpperCase()));
  for (let index = 0; index < 200; index += 1) {
    const code = annexureCode(index);
    if (!used.has(code)) return code;
  }
  return `A${existing.length + 1}`;
}

export function emptyAnnexure(code: string): Annexure {
  return {
    id: crypto.randomUUID(),
    code,
    description: "",
    items: [],
  };
}

function annexure(code: string, description: string, items: QuotationItem[]): Annexure {
  return { id: crypto.randomUUID(), code, description, items };
}

export const blankQuotation = (): QuotationData => ({
  quotationNumber: "",
  revision: "",
  date: "",
  reference: "",
  preparedBy: emptyPreparedBy(),
  customer: emptyCustomer(),
  annexures: [emptyAnnexure("A")],
  freightAmount: null,
  packingAmount: null,
  chargeGstRate: null,
  terms: emptyTerms(),
  remarks: "",
  isoCode: "ISO: F-PUR-03",
});

function spare(
  partNumber: string,
  description: string,
  quantity: number,
  unitPrice: number,
  discount = 0,
): QuotationItem {
  return {
    id: crypto.randomUUID(),
    partNumber,
    description,
    make: "Uryu",
    hsn: "8467",
    gst: 18,
    quantity,
    unitPrice,
    discount,
  };
}

export const sampleQuotation = (): QuotationData => ({
  quotationNumber: "ATPL-26-27-0001",
  revision: "00",
  date: "24-Aug-2026",
  reference: "Email dated 20-Aug-2026",
  preparedBy: {
    name: "Mahesh",
    phone: "+91 86699 81270",
    email: "mahesh@arhan.co.in",
  },
  customer: {
    companyName: "Hero MotoCorp Ltd.",
    address:
      "Plot No. 3, Sector 10, IMT Manesar,\nGurugram, Haryana - 122050, India",
    kindAttention: "Dinesh Jambani",
    designation: "Purchase Manager",
    email: "dinesh.jambani@heromotocorp.com",
    subject: "Quotation for Uryu Make Pulse Tool Spares",
  },
  annexures: [
    annexure("A", "Pulse tool spares", [
      spare("MBH20030", "Pulse Tool Spare — Anvil Assembly", 4, 1850, 5),
      spare("U-HAM-118", "Pulse Tool Spare — Hammer Cage", 6, 2420, 8),
      spare("U-BLD-055", "Pulse Tool Spare — Blade Set", 8, 960, 0),
      spare("U-ROT-331", "Pulse Tool Spare — Rotor Assembly", 3, 4750, 10),
    ]),
    annexure("B", "Wear parts and service kits", [
      spare("U-PIN-014", "Pulse Tool Spare — Drive Pin", 20, 185, 5),
      spare("U-SEAL-09", "Pulse Tool Spare — Oil Seal Kit", 12, 340, 0),
      spare("U-BRG-620", "Pulse Tool Spare — Bearing 6201", 10, 520, 5),
      spare("U-GEAR-44", "Pulse Tool Spare — Planetary Gear", 5, 1680, 7),
      spare("U-HOUS-77", "Pulse Tool Spare — Front Housing", 2, 6120, 12),
      spare("U-TRIG-03", "Pulse Tool Spare — Trigger Valve", 6, 1290, 5),
    ]),
  ],
  freightAmount: 2500,
  packingAmount: 750,
  chargeGstRate: 18,
  terms: {
    priceBasis: "Ex-Works Pune",
    tax: "GST extra as applicable",
    deliverySchedule: "4–6 weeks from PO",
    freightInsurance: "2%",
    paymentTerms: "100% against Proforma Invoice",
    packingForwarding: "Extra at actuals",
    warranty: "12 months from the date of invoice",
    validity: "30 days from quotation date",
    scopeOfSupply:
      "Supply only; installation and commissioning are not in scope.",
  },
  remarks: "Prices are ex-works Pune.",
  isoCode: "ISO: F-PUR-03",
});

export const sampleLongQuotation = (): QuotationData => ({
  quotationNumber: "ATPL-26-27-0042",
  revision: "00",
  date: "24-Aug-2026",
  reference: "RFQ / Email dated 18-Aug-2026",
  preparedBy: {
    name: "Mahesh",
    phone: "+91 86699 81270",
    email: "mahesh@arhan.co.in",
  },
  customer: {
    companyName: "Hero MotoCorp Ltd.",
    address:
      "Plot No. 3, Sector 10, IMT Manesar,\nGurugram, Haryana - 122050, India",
    kindAttention: "Dinesh Jambani",
    designation: "Purchase Manager",
    email: "dinesh.jambani@heromotocorp.com",
    subject: "Quotation for Uryu Make Pulse Tool Spares & Accessories",
  },
  annexures: [
    annexure("A", "Pulse tool spares and service parts", longSpares().slice(0, 18)),
    annexure("B", "Sockets, extensions and air-line accessories", longSpares().slice(18, 32)),
    annexure("C", "Regulators, seals and remaining service items", longSpares().slice(32)),
  ],
  freightAmount: 4800,
  packingAmount: 1200,
  chargeGstRate: 18,
  terms: {
    priceBasis: "Ex-Works Pune",
    tax: "GST extra as applicable",
    deliverySchedule: "8–10 weeks from PO",
    freightInsurance: "2%",
    paymentTerms: "100% against Proforma Invoice",
    packingForwarding: "Extra at actuals",
    warranty: "12 months from the date of invoice",
    validity: "30 days from quotation date",
    scopeOfSupply:
      "Supply only; installation and commissioning are not in scope.",
  },
  remarks:
    "Prices are ex-works Pune. Spares are imported against confirmed PO.",
  isoCode: "ISO: F-PUR-03",
});

function longSpares(): QuotationItem[] {
  return [
    spare("U-ANV-210", "Pulse Tool Spare — Anvil Assembly", 4, 1850),
    spare("U-HAM-118", "Pulse Tool Spare — Hammer Cage", 6, 2420),
    spare("U-BLD-055", "Pulse Tool Spare — Blade Set", 8, 960),
    spare("U-ROT-331", "Pulse Tool Spare — Rotor Assembly", 3, 4750),
    spare("U-PIN-014", "Pulse Tool Spare — Drive Pin", 20, 185),
    spare("U-SEAL-09", "Pulse Tool Spare — Oil Seal Kit", 12, 340),
    spare("U-BRG-620", "Pulse Tool Spare — Bearing 6201", 10, 520),
    spare("U-GEAR-44", "Pulse Tool Spare — Planetary Gear", 5, 1680),
    spare("U-HOUS-77", "Pulse Tool Spare — Front Housing", 2, 6120),
    spare("U-TRIG-03", "Pulse Tool Spare — Trigger Valve", 6, 1290),
    spare("U-OIL-500", "Pulse Tool Spare — Impulse Oil 500ml", 15, 780),
    spare("U-SOCK-17", "Impact Socket 17mm, 1/2\" drive", 24, 210),
    spare("U-SOCK-19", "Impact Socket 19mm, 1/2\" drive", 24, 210),
    spare("U-SOCK-21", "Impact Socket 21mm, 1/2\" drive", 18, 225),
    spare("U-EXT-050", "Extension Bar 50mm, 1/2\" drive", 10, 390),
    spare("U-EXT-125", "Extension Bar 125mm, 1/2\" drive", 8, 460),
    spare("U-UNIV-12", "Universal Joint, 1/2\" drive", 6, 640),
    spare("U-HOSE-3M", "Air Hose 3m with Couplers", 8, 1120),
    spare("U-CPL-014", "Nitto Style Coupler 1/4\"", 16, 175),
    spare("U-REG-10B", "Air Regulator 10 bar", 4, 2340),
    spare("U-LUB-MINI", "Mini Line Lubricator", 4, 1980),
    spare("U-FRL-014", "FRL Unit 1/4\"", 3, 3560),
    spare("U-SPR-221", "Pulse Tool Spare — Return Spring", 12, 145),
    spare("U-ORING-K", "O-Ring Kit (complete set)", 10, 410),
    spare("U-VALVE-8", "Pulse Tool Spare — Reverse Valve", 5, 1540),
    spare("U-BUSH-05", "Pulse Tool Spare — Bushing", 14, 260),
    spare("U-COVER-2", "Pulse Tool Spare — End Cover", 4, 890),
    spare("U-SILENC", "Pulse Tool Spare — Exhaust Silencer", 8, 320),
    spare("U-HOOK-01", "Pulse Tool Spare — Suspension Hook", 10, 155),
    spare("U-CASE-PL", "Plastic Carry Case — Pulse Tool", 3, 1280),
    spare("U-ANV-SQ", "Square Drive Anvil 1/2\"", 6, 2100),
    spare("U-BIT-PH2", "Bit Holder PH2 Magnetic", 20, 95),
    spare("U-CAL-KIT", "Torque Check / Calibration Kit", 2, 8450),
    spare("U-SVC-KIT", "Annual Service Kit — Uryu Pulse", 5, 3650),
    spare("U-FILTER", "Inline Air Filter Element", 12, 280),
    spare("U-GAUGE", "Air Pressure Gauge 0–16 bar", 6, 540),
    spare("U-QUICK-C", "Quick Change Chuck", 4, 1720),
    spare("U-NOZ-AIR", "Blow Gun Nozzle Set", 8, 430),
    spare("U-GUARD", "Protective Tool Boot / Guard", 6, 610),
    spare("U-MANUAL", "Operation & Service Manual Set", 2, 750),
    spare("U-ANV-250", "Pulse Tool Spare — Heavy Anvil", 3, 2680),
    spare("U-HAM-220", "Pulse Tool Spare — Hammer Mass", 4, 3120),
    spare("U-SEAL-18", "Pulse Tool Spare — Shaft Seal", 10, 295),
    spare("U-BRG-600", "Pulse Tool Spare — Bearing 6000", 10, 480),
    spare("U-SOCK-24", "Impact Socket 24mm, 1/2\" drive", 16, 245),
    spare("U-SOCK-27", "Impact Socket 27mm, 1/2\" drive", 12, 265),
    spare("U-HOSE-5M", "Air Hose 5m with Couplers", 6, 1480),
    spare("U-CPL-038", "Nitto Style Coupler 3/8\"", 12, 210),
  ];
}

export const TERM_OPTIONS = {
  priceBasis: ["Ex-Works Pune", "Ex-Works Nagoya", "FOR destination"],
  tax: ["GST extra as applicable", "GST included", "Taxes extra"],
  deliverySchedule: [
    "Ex-stock, subject to prior sale",
    "2–3 weeks from PO",
    "4–6 weeks from PO",
    "8–10 weeks from PO",
    "As per mutually agreed schedule",
  ],
  freightInsurance: [
    "2%",
    "Extra at actuals",
    "Inclusive",
    "To pay at destination",
    "Ex-works, freight extra",
  ],
  paymentTerms: [
    "100% against Proforma Invoice",
    "50% advance, 50% before dispatch",
    "30 days from invoice date",
    "Letter of Credit at sight",
  ],
  packingForwarding: [
    "Extra at actuals",
    "Inclusive",
    "As applicable",
  ],
  warranty: [
    "12 months from the date of invoice",
    "12 months from the date of commissioning",
    "As per manufacturer's standard warranty",
    "Not applicable",
  ],
  validity: [
    "15 days from quotation date",
    "30 days from quotation date",
    "45 days from quotation date",
    "60 days from quotation date",
  ],
  scopeOfSupply: [
    "Supply only; installation and commissioning are not in scope.",
    "Supply, installation and commissioning",
    "As per agreed scope",
  ],
} as const;
