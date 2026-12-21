"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import PdfPreviewViewer from "@/components/PdfPreviewViewer";
import {
  DEFAULT_VALID_DAYS,
  MAX_COMMENT_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_LINES,
  VAT_RATES,
  buildQuotePdf,
  formatMoney,
  quoteFileName,
  validUntilDate,
  validateQuote,
  type QuoteDraft,
  type QuoteLineDraft,
  type VatRate,
} from "@/lib/quote";

type Preview = {
  url: string;
  name: string;
  size: number;
  pages: number;
};

const STEPS = ["Uppgifter", "Offertrader", "Förhandsgranska", "Ladda ned"] as const;
const STALE_TITLE = "Förhandsvisningen är inaktuell";
const STALE_TEXT =
  "Uppgifterna eller offertraderna ändrades efter att förhandsvisningen skapades. Uppdatera förhandsvisningen innan du laddar ned.";

function makeLine(id: string): QuoteLineDraft {
  return {
    id,
    description: "",
    quantity: "1",
    unitPrice: "",
    vatRate: 25,
  };
}

function initialDraft(): QuoteDraft {
  return {
    company: {
      name: "",
      orgNumber: "",
      vatNumber: "",
      email: "",
      phone: "",
      website: "",
      bankgiro: "",
      address: "",
    },
    customer: {
      name: "",
      contact: "",
      email: "",
      phone: "",
      address: "",
    },
    quote: {
      number: "",
      date: "",
      validDays: String(DEFAULT_VALID_DAYS),
    },
    lines: [makeLine("rad-1")],
    comment: "",
  };
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} kB`;
  }
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(mb >= 10 ? 0 : 1).replace(".", ",")} MB`;
}

function FormField({
  id,
  label,
  error,
  className = "",
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string | null;
  className?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className={`quote-field${className ? ` ${className}` : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint ? <p className="quote-hint">{hint}</p> : null}
      {error ? (
        <p className="quote-field-error" id={`${id}-error`} data-error-for={id}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function OffertGeneratorTool() {
  const [draft, setDraft] = useState<QuoteDraft>(initialDraft);
  const [attempted, setAttempted] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [isBuilding, setIsBuilding] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [isStale, setIsStale] = useState(false);

  const previewRef = useRef<Preview | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const runIdRef = useRef(0);
  const draftRef = useRef(draft);
  const lineIdRef = useRef(1);
  const pendingFocusRef = useRef<string | null>(null);

  const validation = useMemo(() => validateQuote(draft), [draft]);
  const summary = validation.summary;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      runIdRef.current += 1;
      previewRef.current = null;
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const selector = pendingFocusRef.current;
    if (!selector) return;
    pendingFocusRef.current = null;
    const target = document.querySelector<HTMLElement>(selector);
    if (target && !target.hasAttribute("disabled")) target.focus();
  }, [draft.lines]);

  const releasePreview = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    previewRef.current = null;
    setPreview(null);
    setIsStale(false);
  }, []);

  const updateDraft = useCallback((mutator: (previous: QuoteDraft) => QuoteDraft) => {
    if (previewRef.current) setIsStale(true);
    setPreviewError(null);
    const next = mutator(draftRef.current);
    draftRef.current = next;
    setDraft(next);
  }, []);

  const updateCompany = (
    field: keyof QuoteDraft["company"],
    value: string,
  ) => {
    updateDraft((previous) => ({
      ...previous,
      company: { ...previous.company, [field]: value },
    }));
  };

  const updateCustomer = (
    field: keyof QuoteDraft["customer"],
    value: string,
  ) => {
    updateDraft((previous) => ({
      ...previous,
      customer: { ...previous.customer, [field]: value },
    }));
  };

  const updateQuote = (field: keyof QuoteDraft["quote"], value: string) => {
    updateDraft((previous) => ({
      ...previous,
      quote: { ...previous.quote, [field]: value },
    }));
  };

  const updateLine = (
    id: string,
    field: "description" | "quantity" | "unitPrice",
    value: string,
  ) => {
    updateDraft((previous) => ({
      ...previous,
      lines: previous.lines.map((line) =>
        line.id === id ? { ...line, [field]: value } : line,
      ),
    }));
  };

  const updateLineVat = (id: string, value: VatRate) => {
    updateDraft((previous) => ({
      ...previous,
      lines: previous.lines.map((line) =>
        line.id === id ? { ...line, vatRate: value } : line,
      ),
    }));
  };

  const addLine = () => {
    if (isBuilding || draft.lines.length >= MAX_LINES) return;
    lineIdRef.current += 1;
    const newId = `rad-${lineIdRef.current}`;
    pendingFocusRef.current = `#line-${newId}-desc`;
    updateDraft((previous) => ({
      ...previous,
      lines: [...previous.lines, makeLine(newId)],
    }));
    setAnnouncement(
      `Ny offertrad tillagd.${previewRef.current ? " Förhandsvisningen är inaktuell – uppdatera den." : ""}`,
    );
  };

  const removeLine = (id: string) => {
    if (isBuilding) return;
    const index = draft.lines.findIndex((line) => line.id === id);
    const remaining = draft.lines.filter((line) => line.id !== id);
    const nextLine = remaining[Math.min(index, remaining.length - 1)];
    pendingFocusRef.current = nextLine
      ? `#line-${nextLine.id}-desc`
      : ".quote-add-line-btn";
    updateDraft((previous) => ({
      ...previous,
      lines: previous.lines.filter((line) => line.id !== id),
    }));
    setAnnouncement(
      `Rad ${index + 1} borttagen.${
        previewRef.current
          ? " Förhandsvisningen är inaktuell – uppdatera den."
          : ""
      }`,
    );
  };

  const updateComment = (value: string) => {
    updateDraft((previous) => ({ ...previous, comment: value }));
  };

  const createPreview = async () => {
    if (isBuilding) return;
    const result = validateQuote(draft);
    if (!result.valid) {
      setAttempted(true);
      setPreviewError(null);
      setAnnouncement(
        `Kontrollera uppgifterna. ${result.errorList.length} fel behöver rättas innan förhandsvisningen kan skapas.`,
      );
      return;
    }

    const snapshot = draft;
    const name = quoteFileName(snapshot);
    setPreviewError(null);
    setAttempted(false);
    releasePreview();

    runIdRef.current += 1;
    const runId = runIdRef.current;
    setIsBuilding(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 0));
      if (!mountedRef.current || runIdRef.current !== runId) return;
      const { blob, pages } = buildQuotePdf(snapshot, result.summary);
      if (!mountedRef.current || runIdRef.current !== runId) return;

      const url = URL.createObjectURL(blob);
      previewUrlRef.current = url;
      const next: Preview = { url, name, size: blob.size, pages };
      previewRef.current = next;
      setPreview(next);
      setIsStale(draftRef.current !== snapshot);
      setAnnouncement(
        `Förhandsvisning skapad med ${
          pages === 1 ? "1 sida" : `${pages} sidor`
        }. Granska den och ladda ned när du vill.`,
      );
    } catch (error) {
      if (mountedRef.current && runIdRef.current === runId) {
        setPreviewError(
          error instanceof Error
            ? error.message
            : "Förhandsvisningen kunde inte skapas. Försök igen.",
        );
        setAnnouncement("Förhandsvisningen kunde inte skapas.");
      }
    } finally {
      if (mountedRef.current && runIdRef.current === runId) {
        setIsBuilding(false);
      }
    }
  };

  const errorFor = (key: string, value: string) => {
    const message = validation.errors[key];
    if (!message) return null;
    if (!attempted && !value.trim()) return null;
    return message;
  };

  const validUntil = validUntilDate(draft.quote.date, draft.quote.validDays);
  const hasPreview = preview !== null;
  const activeStep = hasPreview ? (isStale ? 3 : 4) : draft.lines.length > 0 && draft.lines.some((l) => l.description.trim() || l.unitPrice.trim()) ? 2 : 1;
  const busyLabel = isBuilding
    ? "Skapar PDF-filen…"
    : isStale
      ? "Uppdatera förhandsvisning"
      : "Skapa förhandsvisning";
  const fieldProps = (id: string, error: string | null) => ({
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  });

  return (
    <div className="pdf-tool quote-tool">
      <ol className="pdf-steps" aria-label="Steg i verktyget">
        {STEPS.map((label, index) => {
          const step = index + 1;
          const isActive = step === activeStep;
          const isDone = step < activeStep;
          return (
            <li
              key={label}
              className={`pdf-step${isActive ? " is-active" : ""}${
                isDone ? " is-done" : ""
              }`}
              aria-current={isActive ? "step" : undefined}
            >
              <span className="pdf-step__num" aria-hidden="true">
                {isDone ? "✓" : step}
              </span>
              {label}
            </li>
          );
        })}
      </ol>

      <p className="pdf-sr" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* Step 1: Uppgifter */}
      <section className="pdf-panel" aria-labelledby="quote-step-info">
        <div className="pdf-panel__head">
          <h2 id="quote-step-info" className="pdf-panel__title">
            <span className="pdf-panel__num" aria-hidden="true">
              1
            </span>
            Uppgifter
          </h2>
          <p className="pdf-panel__hint">
            Fyll i företagets, kundens och offertens uppgifter.
          </p>
        </div>

        <div className="quote-section">
          <h3 className="quote-subtitle">Ditt företag</h3>
          <div className="quote-grid quote-grid--company">
            <FormField
              id="quote-company-name"
              label="Företagets namn *"
              error={errorFor("company.name", draft.company.name)}
            >
              <input
                {...fieldProps(
                  "quote-company-name",
                  errorFor("company.name", draft.company.name),
                )}
                type="text"
                value={draft.company.name}
                onChange={(event) => updateCompany("name", event.target.value)}
                autoComplete="organization"
                maxLength={100}
              />
            </FormField>
            <FormField
              id="quote-company-org"
              label="Organisationsnummer"
            >
              <input
                {...fieldProps("quote-company-org", null)}
                type="text"
                value={draft.company.orgNumber}
                onChange={(event) =>
                  updateCompany("orgNumber", event.target.value)
                }
                autoComplete="off"
                maxLength={40}
              />
            </FormField>
            <FormField id="quote-company-vat" label="Momsregistreringsnummer">
              <input
                {...fieldProps("quote-company-vat", null)}
                type="text"
                value={draft.company.vatNumber}
                onChange={(event) =>
                  updateCompany("vatNumber", event.target.value)
                }
                autoComplete="off"
                maxLength={40}
              />
            </FormField>
            <FormField
              id="quote-company-email"
              label="E-post"
              error={errorFor("company.email", draft.company.email)}
            >
              <input
                {...fieldProps(
                  "quote-company-email",
                  errorFor("company.email", draft.company.email),
                )}
                type="email"
                value={draft.company.email}
                onChange={(event) => updateCompany("email", event.target.value)}
                autoComplete="email"
                maxLength={120}
              />
            </FormField>
            <FormField id="quote-company-phone" label="Telefon">
              <input
                {...fieldProps("quote-company-phone", null)}
                type="tel"
                value={draft.company.phone}
                onChange={(event) => updateCompany("phone", event.target.value)}
                autoComplete="tel"
                maxLength={40}
              />
            </FormField>
            <FormField id="quote-company-website" label="Webbplats">
              <input
                {...fieldProps("quote-company-website", null)}
                type="text"
                value={draft.company.website}
                onChange={(event) =>
                  updateCompany("website", event.target.value)
                }
                autoComplete="url"
                maxLength={120}
              />
            </FormField>
            <FormField id="quote-company-bankgiro" label="Bankgiro">
              <input
                {...fieldProps("quote-company-bankgiro", null)}
                type="text"
                value={draft.company.bankgiro}
                onChange={(event) =>
                  updateCompany("bankgiro", event.target.value)
                }
                autoComplete="off"
                maxLength={40}
              />
            </FormField>
            <FormField
              id="quote-company-address"
              label="Adress"
              className="quote-field--wide"
            >
              <textarea
                {...fieldProps("quote-company-address", null)}
                value={draft.company.address}
                onChange={(event) =>
                  updateCompany("address", event.target.value)
                }
                rows={3}
                autoComplete="street-address"
                maxLength={200}
              />
            </FormField>
          </div>
        </div>

        <div className="quote-section">
          <h3 className="quote-subtitle">Kund</h3>
          <div className="quote-grid quote-grid--customer">
            <FormField
              id="quote-customer-name"
              label="Kundens namn *"
              error={errorFor("customer.name", draft.customer.name)}
            >
              <input
                {...fieldProps(
                  "quote-customer-name",
                  errorFor("customer.name", draft.customer.name),
                )}
                type="text"
                value={draft.customer.name}
                onChange={(event) =>
                  updateCustomer("name", event.target.value)
                }
                autoComplete="off"
                maxLength={100}
              />
            </FormField>
            <FormField id="quote-customer-contact" label="Kontaktperson">
              <input
                {...fieldProps("quote-customer-contact", null)}
                type="text"
                value={draft.customer.contact}
                onChange={(event) =>
                  updateCustomer("contact", event.target.value)
                }
                autoComplete="off"
                maxLength={100}
              />
            </FormField>
            <FormField
              id="quote-customer-email"
              label="E-post"
              error={errorFor("customer.email", draft.customer.email)}
            >
              <input
                {...fieldProps(
                  "quote-customer-email",
                  errorFor("customer.email", draft.customer.email),
                )}
                type="email"
                value={draft.customer.email}
                onChange={(event) =>
                  updateCustomer("email", event.target.value)
                }
                autoComplete="off"
                maxLength={120}
              />
            </FormField>
            <FormField id="quote-customer-phone" label="Telefon">
              <input
                {...fieldProps("quote-customer-phone", null)}
                type="tel"
                value={draft.customer.phone}
                onChange={(event) =>
                  updateCustomer("phone", event.target.value)
                }
                autoComplete="off"
                maxLength={40}
              />
            </FormField>
            <FormField
              id="quote-customer-address"
              label="Adress"
              className="quote-field--wide"
            >
              <textarea
                {...fieldProps("quote-customer-address", null)}
                value={draft.customer.address}
                onChange={(event) =>
                  updateCustomer("address", event.target.value)
                }
                rows={3}
                autoComplete="off"
                maxLength={200}
              />
            </FormField>
          </div>
        </div>

        <div className="quote-section">
          <h3 className="quote-subtitle">Offertuppgifter</h3>
          <div className="quote-grid quote-grid--quote">
            <FormField
              id="quote-number"
              label="Offertnummer *"
              error={errorFor("quote.number", draft.quote.number)}
            >
              <input
                {...fieldProps(
                  "quote-number",
                  errorFor("quote.number", draft.quote.number),
                )}
                type="text"
                value={draft.quote.number}
                onChange={(event) =>
                  updateQuote("number", event.target.value)
                }
                placeholder="Till exempel 2026-001"
                autoComplete="off"
                maxLength={40}
              />
            </FormField>
            <FormField
              id="quote-date"
              label="Datum *"
              error={errorFor("quote.date", draft.quote.date)}
            >
              <input
                {...fieldProps("quote-date", errorFor("quote.date", draft.quote.date))}
                type="date"
                value={draft.quote.date}
                onChange={(event) => updateQuote("date", event.target.value)}
              />
            </FormField>
            <FormField
              id="quote-valid-days"
              label="Giltighetstid (dagar) *"
              error={errorFor("quote.validDays", draft.quote.validDays)}
              hint={validUntil ? `Giltig till ${validUntil}` : undefined}
            >
              <input
                {...fieldProps(
                  "quote-valid-days",
                  errorFor("quote.validDays", draft.quote.validDays),
                )}
                type="text"
                inputMode="numeric"
                value={draft.quote.validDays}
                onChange={(event) =>
                  updateQuote("validDays", event.target.value)
                }
                autoComplete="off"
                maxLength={3}
              />
            </FormField>
          </div>
        </div>
      </section>

      {/* Step 2: Offertrader */}
      <section className="pdf-panel" aria-labelledby="quote-step-lines">
        <div className="pdf-panel__head">
          <h2 id="quote-step-lines" className="pdf-panel__title">
            <span className="pdf-panel__num" aria-hidden="true">
              2
            </span>
            Offertrader
          </h2>
          <p className="pdf-panel__hint">
            Ange beskrivning, antal, enhetspris och momssats per rad.
          </p>
        </div>

        {draft.lines.length === 0 ? (
          <p className="pdf-empty">
            Inga offertrader än. Lägg till en rad för att börja.
          </p>
        ) : (
          <ol
            id="quote-lines"
            className="quote-lines"
            aria-label="Offertrader"
          >
            {draft.lines.map((line, index) => {
              const computed = summary.lines[index];
              const descId = `line-${line.id}-desc`;
              const qtyId = `line-${line.id}-qty`;
              const priceId = `line-${line.id}-price`;
              const vatId = `line-${line.id}-vat`;
              const descError = errorFor(
                `line.${line.id}.description`,
                line.description,
              );
              const qtyError = errorFor(
                `line.${line.id}.quantity`,
                line.quantity,
              );
              const priceError = errorFor(
                `line.${line.id}.price`,
                line.unitPrice,
              );
              return (
                <li
                  key={line.id}
                  className="quote-line"
                  data-line-id={line.id}
                >
                  <FormField
                    id={descId}
                    label={`Rad ${index + 1} – Beskrivning *`}
                    className="quote-line__desc"
                  >
                    <input
                      {...fieldProps(descId, descError)}
                      data-line-field="description"
                      className="quote-line-desc"
                      type="text"
                      value={line.description}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        updateLine(line.id, "description", event.target.value)
                      }
                      maxLength={MAX_DESCRIPTION_LENGTH}
                      autoComplete="off"
                    />
                  </FormField>
                  <FormField
                    id={qtyId}
                    label="Antal *"
                    className="quote-line__qty"
                  >
                    <input
                      {...fieldProps(qtyId, qtyError)}
                      data-line-field="quantity"
                      className="quote-line-qty"
                      type="text"
                      inputMode="decimal"
                      value={line.quantity}
                      onChange={(event) =>
                        updateLine(line.id, "quantity", event.target.value)
                      }
                      autoComplete="off"
                      maxLength={14}
                    />
                  </FormField>
                  <FormField
                    id={priceId}
                    label="Enhetspris (kr) *"
                    className="quote-line__price"
                  >
                    <input
                      {...fieldProps(priceId, priceError)}
                      data-line-field="unitPrice"
                      className="quote-line-price"
                      type="text"
                      inputMode="decimal"
                      value={line.unitPrice}
                      onChange={(event) =>
                        updateLine(line.id, "unitPrice", event.target.value)
                      }
                      placeholder="0,00"
                      autoComplete="off"
                      maxLength={16}
                    />
                  </FormField>
                  <FormField
                    id={vatId}
                    label="Moms *"
                    className="quote-line__vat"
                  >
                    <select
                      {...fieldProps(vatId, null)}
                      data-line-field="vatRate"
                      className="quote-line-vat"
                      value={line.vatRate}
                      onChange={(event) =>
                        updateLineVat(
                          line.id,
                          Number(event.target.value) as VatRate,
                        )
                      }
                    >
                      {VAT_RATES.map((rate) => (
                        <option key={rate} value={rate}>
                          {rate} %
                        </option>
                      ))}
                    </select>
                  </FormField>
                  <div className="quote-field quote-line__total">
                    <span className="quote-line__total-label">Radsumma</span>
                    <output
                      className="quote-line-total"
                      data-line-total={line.id}
                    >
                      {computed && computed.netOre !== null
                        ? formatMoney(computed.netOre)
                        : "–"}
                    </output>
                  </div>
                  <button
                    type="button"
                    className="quote-remove-line-btn"
                    onClick={() => removeLine(line.id)}
                    disabled={isBuilding}
                    aria-label={`Ta bort rad ${index + 1}`}
                  >
                    Ta bort
                  </button>
                  {descError ? (
                    <p
                      className="quote-field-error"
                      id={`${descId}-error`}
                      data-error-for={descId}
                    >
                      {descError}
                    </p>
                  ) : null}
                  {qtyError ? (
                    <p
                      className="quote-field-error"
                      id={`${qtyId}-error`}
                      data-error-for={qtyId}
                    >
                      {qtyError}
                    </p>
                  ) : null}
                  {priceError ? (
                    <p
                      className="quote-field-error"
                      id={`${priceId}-error`}
                      data-error-for={priceId}
                    >
                      {priceError}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}

        <div className="quote-lines-toolbar">
          <button
            type="button"
            className="quote-add-line-btn"
            onClick={addLine}
            disabled={isBuilding || draft.lines.length >= MAX_LINES}
          >
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" d="M12 5v14M5 12h14" />
            </svg>
            Lägg till rad
          </button>
          <p className="pdf-summary">
            {draft.lines.length === 1
              ? "1 rad"
              : `${draft.lines.length} rader`}
            {draft.lines.length >= MAX_LINES
              ? ` · högst ${MAX_LINES} rader`
              : ""}
          </p>
        </div>

        {attempted && validation.errors.lines ? (
          <p className="quote-field-error quote-lines-error" role="alert">
            {validation.errors.lines}
          </p>
        ) : null}

        <div className="quote-summary" aria-label="Summering">
          <h3 className="quote-summary__title">Summering</h3>
          <div className="quote-summary__row">
            <span>Summa exkl. moms</span>
            <strong className="quote-total-subtotal">
              {formatMoney(summary.subtotalOre)}
            </strong>
          </div>
          {summary.vatGroups.length > 0 ? (
            <div className="quote-summary__vat" aria-label="Moms per sats">
              {summary.vatGroups.map((group) => (
                <div
                  key={group.rate}
                  className="quote-summary__row quote-summary__row--sub"
                  data-vat-rate={group.rate}
                >
                  <span>
                    Moms {group.rate} %{" "}
                    <span className="quote-vat-base">
                      (underlag {formatMoney(group.baseOre)})
                    </span>
                  </span>
                  <span className="quote-vat-amount">
                    {formatMoney(group.vatOre)}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
          <div className="quote-summary__row">
            <span>Summa moms</span>
            <strong className="quote-total-vat">
              {formatMoney(summary.vatTotalOre)}
            </strong>
          </div>
          <div className="quote-summary__row quote-summary__row--grand">
            <span>Totalt inkl. moms</span>
            <strong className="quote-total-grand">
              {formatMoney(summary.totalOre)}
            </strong>
          </div>
        </div>
      </section>

      {/* Step 3: Förhandsgranska */}
      <section className="pdf-panel" aria-labelledby="quote-step-preview">
        <div className="pdf-panel__head">
          <h2 id="quote-step-preview" className="pdf-panel__title">
            <span className="pdf-panel__num" aria-hidden="true">
              3
            </span>
            Förhandsgranska
          </h2>
          <p className="pdf-panel__hint">
            Se den färdiga PDF:en innan du laddar ned den.
          </p>
        </div>

        <div className="quote-comment-field">
          <FormField
            id="quote-comment"
            label="Kommentar eller egna villkor (valfritt)"
            error={errorFor("comment", draft.comment)}
            hint={`${draft.comment.length} av ${MAX_COMMENT_LENGTH} tecken`}
          >
            <textarea
              {...fieldProps("quote-comment", errorFor("comment", draft.comment))}
              value={draft.comment}
              onChange={(event) => updateComment(event.target.value)}
              rows={4}
              maxLength={MAX_COMMENT_LENGTH}
              placeholder="Till exempel betalningsvillkor eller leveranstid."
            />
          </FormField>
        </div>

        <div className="pdf-create-row">
          <button
            type="button"
            className="pdf-create-btn quote-create-btn"
            onClick={() => {
              void createPreview();
            }}
            disabled={isBuilding}
            aria-busy={isBuilding}
          >
            {!isBuilding && (
              <svg
                className="h-[1.05rem] w-[1.05rem] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"
                />
                <circle cx="12" cy="12" r="2.6" />
              </svg>
            )}
            {busyLabel}
          </button>
          <p className="pdf-create-note">
            Offerten skapas lokalt i webbläsaren som en A4-PDF. Inget laddas
            ned förrän du själv klickar på Ladda ned PDF.
          </p>
        </div>

        {attempted && validation.errorList.length > 0 && (
          <div className="pdf-errors quote-errors" role="alert">
            <div className="pdf-errors__body">
              <p className="pdf-errors__title">
                Kontrollera uppgifterna innan du skapar förhandsvisningen
              </p>
              <ul>
                {validation.errorList.map((message, index) => (
                  <li key={`${message}-${index}`}>{message}</li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              className="pdf-errors__close"
              onClick={() => setAttempted(false)}
            >
              Stäng
            </button>
          </div>
        )}

        {previewError && (
          <div className="pdf-errors pdf-preview-error" role="alert">
            <div className="pdf-errors__body">
              <p className="pdf-errors__title">
                Förhandsvisningen kunde inte skapas
              </p>
              <ul>
                <li>{previewError}</li>
              </ul>
            </div>
            <button
              type="button"
              className="pdf-errors__close"
              onClick={() => setPreviewError(null)}
            >
              Stäng
            </button>
          </div>
        )}

        {isBuilding && (
          <div className="pdf-preview-loading" role="status" aria-live="polite">
            <span className="pdf-spinner" aria-hidden="true" />
            <span>Skapar PDF-filen…</span>
          </div>
        )}

        {preview ? (
          <PdfPreviewViewer
            key={preview.url}
            url={preview.url}
            name={preview.name}
            pages={preview.pages}
            stale={isStale}
            staleTitle={STALE_TITLE}
            staleText={STALE_TEXT}
            onUpdate={() => {
              void createPreview();
            }}
            updateDisabled={isBuilding}
          />
        ) : !isBuilding && !previewError ? (
          <p className="pdf-empty pdf-empty--spaced">
            Förhandsvisningen visas här när du har skapat den.
          </p>
        ) : null}
      </section>

      {/* Step 4: Ladda ned */}
      <section className="pdf-panel" aria-labelledby="quote-step-download">
        <div className="pdf-panel__head">
          <h2 id="quote-step-download" className="pdf-panel__title">
            <span className="pdf-panel__num" aria-hidden="true">
              4
            </span>
            Ladda ned
          </h2>
          <p className="pdf-panel__hint">
            Filen laddas bara ned när du själv klickar.
          </p>
        </div>

        {preview && !isStale ? (
          <div className="pdf-result">
            <div>
              <p className="pdf-result__title">PDF:en är klar</p>
              <p className="pdf-result__meta">
                {preview.name} ·{" "}
                {preview.pages === 1 ? "1 sida" : `${preview.pages} sidor`} ·{" "}
                {formatBytes(preview.size)}
              </p>
            </div>
            <a
              className="pdf-download-btn quote-download-btn"
              href={preview.url}
              download={preview.name}
            >
              Ladda ned PDF
            </a>
          </div>
        ) : preview && isStale ? (
          <div className="pdf-result pdf-result--stale">
            <div>
              <p className="pdf-result__title">
                Förhandsvisningen är inaktuell
              </p>
              <p className="pdf-result__meta">
                Uppgifterna eller offertraderna ändrades efter att
                förhandsvisningen skapades. Uppdatera förhandsvisningen innan
                du laddar ned.
              </p>
            </div>
            <div className="pdf-result__actions">
              <button
                type="button"
                className="pdf-download-btn"
                disabled
                aria-disabled="true"
              >
                Ladda ned PDF
              </button>
              <button
                type="button"
                className="pdf-update-btn"
                onClick={() => {
                  void createPreview();
                }}
                disabled={isBuilding}
              >
                Uppdatera förhandsvisning
              </button>
            </div>
          </div>
        ) : (
          <p className="pdf-empty pdf-empty--spaced">
            Skapa en förhandsvisning först. Sedan kan du ladda ned PDF:en här.
          </p>
        )}

        <p className="pdf-note">
          Uppgifterna bearbetas bara i din webbläsare och skickas inte till
          någon server. Inget sparas när du stänger sidan. Förhandsvisningen
          ritas lokalt i webbläsaren.
        </p>
      </section>
    </div>
  );
}
