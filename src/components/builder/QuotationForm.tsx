import type { ChangeEvent } from "react";
import { TERM_OPTIONS, emptyItem } from "../../data/quotations";
import type { CommercialTerms, Customer, QuotationData, QuotationItem } from "../../types/quotation";

type QuotationFormProps = {
  data: QuotationData;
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

function patchItem(
  data: QuotationData,
  id: string,
  patch: Partial<QuotationItem>,
): QuotationData {
  return {
    ...data,
    items: data.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
  };
}

function numberOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

export function QuotationForm({ data, onChange }: QuotationFormProps) {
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
      </section>

      <section>
        <div className="builder-form__head">
          <h3>Products</h3>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => onChange({ ...data, items: [...data.items, emptyItem()] })}
          >
            + Add Product
          </button>
        </div>
        {data.items.length === 0 ? (
          <p className="builder-form__hint">
            No products yet. The preview keeps nine blank rows so the template
            layout is visible.
          </p>
        ) : null}
        {data.items.map((item, index) => (
          <article key={item.id} className="builder-item">
            <header>
              <span>Item {index + 1}</span>
              <button
                type="button"
                className="btn btn--text"
                onClick={() =>
                  onChange({
                    ...data,
                    items: data.items.filter((row) => row.id !== item.id),
                  })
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
                  onChange(patchItem(data, item.id, { partNumber: e.target.value }))
                }
              />
            </label>
            <label>
              Model / Description
              <input
                value={item.description}
                onChange={(e) =>
                  onChange(patchItem(data, item.id, { description: e.target.value }))
                }
              />
            </label>
            <div className="builder-form__row">
              <label>
                Make
                <input
                  value={item.make}
                  onChange={(e) =>
                    onChange(patchItem(data, item.id, { make: e.target.value }))
                  }
                />
              </label>
              <label>
                HSN / SAC
                <input
                  value={item.hsn}
                  onChange={(e) =>
                    onChange(patchItem(data, item.id, { hsn: e.target.value }))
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
                    onChange(patchItem(data, item.id, { gst: numberOrNull(e.target.value) }))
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
                      patchItem(data, item.id, { quantity: numberOrNull(e.target.value) }),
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
                      patchItem(data, item.id, { unitPrice: numberOrNull(e.target.value) }),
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
                    patchItem(data, item.id, { discount: numberOrNull(e.target.value) }),
                  )
                }
              />
            </label>
          </article>
        ))}
      </section>

      <section>
        <h3>Commercial Terms</h3>
        {(
          [
            ["deliverySchedule", "Delivery Schedule"],
            ["freightInsurance", "Freight & Insurance"],
            ["paymentTerms", "Payment Terms"],
            ["packingForwarding", "Packing & Forwarding"],
            ["validity", "Validity"],
            ["scopeOfSupply", "Scope of Supply"],
          ] as const
        ).map(([key, label]) => (
          <label key={key}>
            {label}
            <select
              value={data.terms[key]}
              onChange={(e) => onChange(patchTerms(data, { [key]: e.target.value }))}
            >
              <option value="">Select</option>
              {TERM_OPTIONS[key].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        ))}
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
