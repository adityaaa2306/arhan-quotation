import type { ChangeEvent } from "react";
import {
  CHARGE_OPTIONS,
  CUSTOM_PAYMENT,
  INDIA_PAYMENT_OPTIONS,
  INDIA_PRICE_OPTIONS,
  JAPAN_PAYMENT_OPTIONS,
  JAPAN_PRICE_OPTIONS,
  QUOTATION_VALIDITY,
  freightAmountLabel,
} from "../../data/commercialTerms";
import { emptyAnnexure, emptyItem, nextAnnexureCode } from "../../data/quotations";
import type {
  Annexure,
  CommercialTerms,
  Customer,
  QuotationData,
  QuotationItem,
} from "../../types/quotation";

type QuotationFormProps = {
  data: QuotationData;
  japan?: boolean;
  onChange: (next: QuotationData) => void;
};

function patchCustomer(
  data: QuotationData,
  patch: Partial<Customer>,
): QuotationData {
  return { ...data, customer: { ...data.customer, ...patch } };
}

function patchTerms(
  data: QuotationData,
  patch: Partial<CommercialTerms>,
): QuotationData {
  return { ...data, terms: { ...data.terms, ...patch } };
}

function mapAnnexure(
  data: QuotationData,
  annexureId: string,
  update: (annexure: Annexure) => Annexure,
): QuotationData {
  return {
    ...data,
    annexures: data.annexures.map((annexure) =>
      annexure.id === annexureId ? update(annexure) : annexure,
    ),
  };
}

function patchItem(
  data: QuotationData,
  annexureId: string,
  itemId: string,
  patch: Partial<QuotationItem>,
): QuotationData {
  return mapAnnexure(data, annexureId, (annexure) => ({
    ...annexure,
    items: annexure.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
  }));
}

function annexureWarnings(data: QuotationData, annexure: Annexure): string[] {
  const warnings: string[] = [];
  if (!annexure.code.trim()) warnings.push("Enter an annexure identifier.");
  const duplicate = data.annexures.some(
    (other) =>
      other.id !== annexure.id &&
      other.code.trim().toUpperCase() === annexure.code.trim().toUpperCase() &&
      annexure.code.trim() !== "",
  );
  if (duplicate) warnings.push("This identifier is already used by another annexure.");
  if (!annexure.description.trim()) {
    warnings.push("Enter the annexure description. It is not taken from component names.");
  }
  const priced = annexure.items.some(
    (item) => item.quantity !== null && item.unitPrice !== null,
  );
  if (!priced) warnings.push("Add a component with quantity and list price.");
  const invalid = annexure.items.some(
    (item) =>
      (item.quantity !== null && item.quantity < 0) ||
      (item.unitPrice !== null && item.unitPrice < 0) ||
      (item.discount !== null && item.discount < 0) ||
      (item.gst !== null && item.gst < 0),
  );
  if (invalid) warnings.push("Quantity, price, discount and GST cannot be negative.");
  return warnings;
}

function numberOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

export function QuotationForm({ data, japan = false, onChange }: QuotationFormProps) {
  const onField =
    (key: keyof QuotationData) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onChange({ ...data, [key]: event.target.value });
    };

  return (
    <form className="builder-form" onSubmit={(e) => e.preventDefault()}>
      <section>
        <h3>Customer / Bill To</h3>
        <label>
          Company Name
          <input
            value={data.customer.companyName}
            onChange={(e) =>
              onChange(patchCustomer(data, { companyName: e.target.value }))
            }
          />
        </label>
        <label>
          Address
          <textarea
            rows={3}
            value={data.customer.address}
            onChange={(e) =>
              onChange(patchCustomer(data, { address: e.target.value }))
            }
          />
        </label>
        <label>
          Kind Attn.
          <input
            value={data.customer.kindAttention}
            onChange={(e) =>
              onChange(patchCustomer(data, { kindAttention: e.target.value }))
            }
          />
        </label>
        <label>
          Designation
          <input
            value={data.customer.designation}
            onChange={(e) =>
              onChange(patchCustomer(data, { designation: e.target.value }))
            }
          />
        </label>
        <label>
          Email ID
          <input
            type="email"
            value={data.customer.email}
            onChange={(e) =>
              onChange(patchCustomer(data, { email: e.target.value }))
            }
          />
        </label>
        <label>
          Phone
          <input
            value={data.customer.phone}
            onChange={(e) =>
              onChange(patchCustomer(data, { phone: e.target.value }))
            }
          />
        </label>
        <label>
          Subject
          <input
            value={data.customer.subject}
            onChange={(e) =>
              onChange(patchCustomer(data, { subject: e.target.value }))
            }
          />
        </label>
      </section>

      <section>
        <h3>Quotation Details</h3>
        <label>
          Quotation No.
          <input value={data.quotationNumber} onChange={onField("quotationNumber")} />
        </label>
        <div className="builder-form__row">
          <label>
            Revision
            <input value={data.revision} onChange={onField("revision")} />
          </label>
          <label>
            Date
            <input value={data.date} onChange={onField("date")} />
          </label>
        </div>
        <label>
          Reference
          <input value={data.reference} onChange={onField("reference")} />
        </label>
        <label>
          Prepared by
          <input
            value={data.preparedBy.name}
            onChange={(e) =>
              onChange({
                ...data,
                preparedBy: { ...data.preparedBy, name: e.target.value },
              })
            }
          />
        </label>
        <label>
          Prepared by email
          <input
            value={data.preparedBy.email}
            onChange={(e) =>
              onChange({
                ...data,
                preparedBy: { ...data.preparedBy, email: e.target.value },
              })
            }
          />
        </label>
        <label>
          Prepared by phone
          <input
            value={data.preparedBy.phone}
            onChange={(e) =>
              onChange({
                ...data,
                preparedBy: { ...data.preparedBy, phone: e.target.value },
              })
            }
          />
        </label>
        <label>
          Validity
          <input value={QUOTATION_VALIDITY} readOnly />
        </label>
      </section>

      <section>
        <div className="builder-form__head">
          <h3>Annexures</h3>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() =>
              onChange({
                ...data,
                annexures: [
                  ...data.annexures,
                  emptyAnnexure(nextAnnexureCode(data.annexures.map((annexure) => annexure.code))),
                ],
              })
            }
          >
            + Add Annexure
          </button>
        </div>
        {data.annexures.length === 0 ? (
          <p className="builder-form__warn">Add an annexure before pricing the quotation.</p>
        ) : null}
        {data.annexures.map((annexure, annexureIndex) => (
          <article key={annexure.id} className="builder-annexure">
            <header className="builder-annexure__bar">
              <strong>Annexure {annexure.code || annexureIndex + 1}</strong>
              <span className="builder-annexure__actions">
                <button
                  type="button"
                  className="btn btn--text"
                  disabled={annexureIndex === 0}
                  onClick={() => {
                    const annexures = [...data.annexures];
                    const [moved] = annexures.splice(annexureIndex, 1);
                    annexures.splice(annexureIndex - 1, 0, moved);
                    onChange({ ...data, annexures });
                  }}
                >
                  Up
                </button>
                <button
                  type="button"
                  className="btn btn--text"
                  disabled={annexureIndex === data.annexures.length - 1}
                  onClick={() => {
                    const annexures = [...data.annexures];
                    const [moved] = annexures.splice(annexureIndex, 1);
                    annexures.splice(annexureIndex + 1, 0, moved);
                    onChange({ ...data, annexures });
                  }}
                >
                  Down
                </button>
                <button
                  type="button"
                  className="btn btn--text"
                  onClick={() =>
                    onChange({
                      ...data,
                      annexures: data.annexures.filter((row) => row.id !== annexure.id),
                    })
                  }
                >
                  Remove
                </button>
              </span>
            </header>
            <div className="builder-form__row">
              <label>
                Identifier
                <input
                  value={annexure.code}
                  onChange={(e) =>
                    onChange(
                      mapAnnexure(data, annexure.id, (row) => ({
                        ...row,
                        code: e.target.value,
                      })),
                    )
                  }
                />
              </label>
              <label>
                Description
                <input
                  value={annexure.description}
                  onChange={(e) =>
                    onChange(
                      mapAnnexure(data, annexure.id, (row) => ({
                        ...row,
                        description: e.target.value,
                      })),
                    )
                  }
                />
              </label>
            </div>
            {annexureWarnings(data, annexure).map((warning) => (
              <p key={warning} className="builder-form__warn">
                {warning}
              </p>
            ))}
            {annexure.items.map((item, index) => (
              <article key={item.id} className="builder-item">
                <header>
                  <span>Component {index + 1}</span>
                  <button
                    type="button"
                    className="btn btn--text"
                    onClick={() =>
                      onChange(
                        mapAnnexure(data, annexure.id, (row) => ({
                          ...row,
                          items: row.items.filter((entry) => entry.id !== item.id),
                        })),
                      )
                    }
                  >
                    Remove
                  </button>
                </header>
                <label>
                  Part No.
                  <input
                    value={item.partNumber}
                    onChange={(e) =>
                      onChange(
                        patchItem(data, annexure.id, item.id, { partNumber: e.target.value }),
                      )
                    }
                  />
                </label>
                <label>
                  Model / Description
                  <input
                    value={item.description}
                    onChange={(e) =>
                      onChange(
                        patchItem(data, annexure.id, item.id, { description: e.target.value }),
                      )
                    }
                  />
                </label>
                <div className="builder-form__row">
                  <label>
                    Make
                    <input
                      value={item.make}
                      onChange={(e) =>
                        onChange(patchItem(data, annexure.id, item.id, { make: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    HSN / SAC
                    <input
                      value={item.hsn}
                      onChange={(e) =>
                        onChange(patchItem(data, annexure.id, item.id, { hsn: e.target.value }))
                      }
                    />
                  </label>
                </div>
                <div className="builder-form__row builder-form__row--3">
                  <label>
                    GST %
                    <input
                      type="number"
                      value={item.gst ?? ""}
                      onChange={(e) =>
                        onChange(
                          patchItem(data, annexure.id, item.id, {
                            gst: numberOrNull(e.target.value),
                          }),
                        )
                      }
                    />
                  </label>
                  <label>
                    Qty
                    <input
                      type="number"
                      value={item.quantity ?? ""}
                      onChange={(e) =>
                        onChange(
                          patchItem(data, annexure.id, item.id, {
                            quantity: numberOrNull(e.target.value),
                          }),
                        )
                      }
                    />
                  </label>
                  <label>
                    List Price
                    <input
                      type="number"
                      value={item.unitPrice ?? ""}
                      onChange={(e) =>
                        onChange(
                          patchItem(data, annexure.id, item.id, {
                            unitPrice: numberOrNull(e.target.value),
                          }),
                        )
                      }
                    />
                  </label>
                </div>
                <label>
                  Discount %
                  <input
                    type="number"
                    value={item.discount ?? ""}
                    onChange={(e) =>
                      onChange(
                        patchItem(data, annexure.id, item.id, {
                          discount: numberOrNull(e.target.value),
                        }),
                      )
                    }
                  />
                </label>
              </article>
            ))}
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() =>
                onChange(
                  mapAnnexure(data, annexure.id, (row) => ({
                    ...row,
                    items: [...row.items, emptyItem()],
                  })),
                )
              }
            >
              + Add Component
            </button>
          </article>
        ))}
      </section>

      <section>
        <h3>Commercial Terms</h3>
        <label>
          Prices
          <select
            value={data.terms.priceBasis}
            onChange={(e) => onChange(patchTerms(data, { priceBasis: e.target.value }))}
          >
            <option value="">Select</option>
            {(japan ? JAPAN_PRICE_OPTIONS : INDIA_PRICE_OPTIONS).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        {japan ? null : (
          <label>
            Tax
            <input
              value={data.terms.tax}
              placeholder="Enter tax details or percentage"
              onChange={(e) => onChange(patchTerms(data, { tax: e.target.value }))}
            />
          </label>
        )}
        <label>
          Payment Terms
          <select
            value={data.terms.paymentTerms}
            onChange={(e) => onChange(patchTerms(data, { paymentTerms: e.target.value }))}
          >
            <option value="">Select</option>
            {(japan ? JAPAN_PAYMENT_OPTIONS : INDIA_PAYMENT_OPTIONS).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        {!japan && data.terms.paymentTerms === CUSTOM_PAYMENT ? (
          <label>
            Custom payment terms
            <textarea
              rows={3}
              value={data.terms.paymentTermsCustom}
              placeholder="Enter the payment terms to print on the quotation"
              onChange={(e) => onChange(patchTerms(data, { paymentTermsCustom: e.target.value }))}
            />
          </label>
        ) : null}
        <label>
          Packing
          <select
            value={data.terms.packingForwarding}
            onChange={(e) => onChange(patchTerms(data, { packingForwarding: e.target.value }))}
          >
            <option value="">Select</option>
            {CHARGE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        {data.terms.packingForwarding === "Extra" ? (
          <label>
            Packing &amp; Forwarding amount
            <input
              type="number"
              value={data.packingAmount ?? ""}
              placeholder="Enter the packing amount"
              onChange={(e) => onChange({ ...data, packingAmount: numberOrNull(e.target.value) })}
            />
          </label>
        ) : null}
        <label>
          Freight
          <select
            value={data.terms.freightInsurance}
            onChange={(e) => onChange(patchTerms(data, { freightInsurance: e.target.value }))}
          >
            <option value="">Select</option>
            {CHARGE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        {data.terms.freightInsurance === "Extra" ? (
          <label>
            {freightAmountLabel(data.terms.priceBasis, japan)}
            <input
              type="number"
              value={data.freightAmount ?? ""}
              placeholder="Enter the freight amount"
              onChange={(e) => onChange({ ...data, freightAmount: numberOrNull(e.target.value) })}
            />
          </label>
        ) : null}
        <label>
          Delivery
          <input
            value={data.terms.deliverySchedule}
            placeholder="Enter the delivery timeline or terms"
            onChange={(e) => onChange(patchTerms(data, { deliverySchedule: e.target.value }))}
          />
        </label>
        {japan ? (
          <p className="builder-form__hint">
            Bank charges of ¥10,000 are added when the order value is below ¥1,000,000. They
            are not added when the order value is ¥1,000,000 or more.
          </p>
        ) : (
          <>
            <label>
              GST % on freight &amp; packing
              <input
                type="number"
                value={data.chargeGstRate ?? ""}
                placeholder="Blank if these charges are not taxable"
                onChange={(e) => onChange({ ...data, chargeGstRate: numberOrNull(e.target.value) })}
              />
            </label>
            <p className="builder-form__hint">
              Inclusive packing or freight prints as zero. Extra uses the amount entered here.
              These amounts stay out of the annexure subtotals.
            </p>
          </>
        )}
      </section>

      <section>
        <h3>Remarks</h3>
        <label>
          Remarks
          <textarea
            rows={3}
            value={data.remarks}
            onChange={onField("remarks")}
          />
        </label>
      </section>
    </form>
  );
}
