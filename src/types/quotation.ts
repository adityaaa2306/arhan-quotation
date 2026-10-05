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
  subject: string;
};

export type CommercialTerms = {
  deliverySchedule: string;
  freightInsurance: string;
  paymentTerms: string;
  packingForwarding: string;
  validity: string;
  scopeOfSupply: string;
};

export type PreparedBy = {
  name: string;
  phone: string;
  email: string;
};

export type QuotationData = {
  quotationNumber: string;
  revision: string;
  date: string;
  reference: string;
  preparedBy: PreparedBy;
  customer: Customer;
  items: QuotationItem[];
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
  gstAmount: number;
  roundOff: number;
  grandTotal: number;
};
