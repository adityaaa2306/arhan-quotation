export type QuotationItem = {
  id: string;
  partNumber: string;
  description: string;
  make: string;
  hsn: string;
  gst: number | null;
  quantity: number | null;
  unitPrice: number | null;
  discount: number | null;
};

export type Customer = {
  companyName: string;
  address: string;
  kindAttention: string;
  designation: string;
  email: string;
  phone: string;
  subject: string;
};

export type CommercialTerms = {
  priceBasis: string;
  tax: string;
  deliverySchedule: string;
  freightInsurance: string;
  paymentTerms: string;
  packingForwarding: string;
  warranty: string;
  validity: string;
  scopeOfSupply: string;
  /** Used when India payment terms are Custom / Manual. */
  paymentTermsCustom: string;
};

export type PreparedBy = {
  name: string;
  phone: string;
  email: string;
};

export type Annexure = {
  id: string;
  code: string;
  description: string;
  items: QuotationItem[];
};

export type QuotationData = {
  quotationNumber: string;
  revision: string;
  date: string;
  reference: string;
  preparedBy: PreparedBy;
  customer: Customer;
  annexures: Annexure[];
  freightAmount: number | null;
  packingAmount: number | null;
  chargeGstRate: number | null;
  terms: CommercialTerms;
  remarks: string;
  isoCode: string;
};

export type ComputedLine = QuotationItem & {
  sr: number;
  discountedPrice: number | null;
  taxableValue: number | null;
  totalAmount: number | null;
};

export type QuotationTotals = {
  subTotal: number;
  freightAmount: number;
  packingAmount: number;
  gstAmount: number;
  bankCharges: number;
  roundOff: number;
  grandTotal: number;
};
