/**
 * Local, browser-only helpers for the Smart Offertgenerator tool.
 * All calculations are done with integer öre (BigInt) so that decimals such as
 * 0,10 kr and 12,50 kr never suffer from binary floating point errors.
 * Nothing here uploads or stores quote data: the PDF is built in memory.
 */

export const QUOTE_TOOL_PATH = "/verktyg/offertgenerator";

export const VAT_RATES = [25, 12, 6, 0] as const;
export type VatRate = (typeof VAT_RATES)[number];

export const DEFAULT_VALID_DAYS = 30;
export const MAX_VALID_DAYS = 365;
export const MAX_LINES = 100;
export const MAX_DESCRIPTION_LENGTH = 120;
export const MAX_COMMENT_LENGTH = 800;

export type QuoteLineDraft = {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
  vatRate: VatRate;
};

export type QuoteDraft = {
  company: {
    name: string;
    orgNumber: string;
    vatNumber: string;
    email: string;
    phone: string;
    website: string;
    bankgiro: string;
    address: string;
  };
  customer: {
    name: string;
    contact: string;
    email: string;
    phone: string;
    address: string;
  };
  quote: {
    number: string;
    date: string;
    validDays: string;
  };
  lines: QuoteLineDraft[];
  comment: string;
};

export type ComputedLine = {
  id: string;
  description: string;
  vatRate: VatRate;
  quantityMilli: bigint | null;
  unitPriceOre: bigint | null;
  netOre: bigint | null;
  descriptionError: string | null;
  quantityError: string | null;
  priceError: string | null;
};

export type VatGroup = {
  rate: VatRate;
  baseOre: bigint;
  vatOre: bigint;
};

export type QuoteSummary = {
  lines: ComputedLine[];
  subtotalOre: bigint;
  vatGroups: VatGroup[];
  vatTotalOre: bigint;
  totalOre: bigint;
};

export type QuoteValidation = {
  valid: boolean;
  errors: Record<string, string>;
  errorList: string[];
  summary: QuoteSummary;
};

export type ParseResult =
  | { ok: true; value: bigint }
  | {
      ok: false;
      code: "empty" | "format" | "negative" | "zero" | "decimals" | "too_large";
    };

/* ---------- Decimal parsing and rounding ---------- */

// Parse a user-entered decimal with a Swedish or plain decimal comma/dot.
// Spaces (including non-breaking) are accepted as thousand separators.
export function parseScaledDecimal(
  raw: string,
  maxDecimals: number,
  maxValue: bigint,
): ParseResult {
  const cleaned = raw.replace(/[\s\u00a0\u202f]/g, "");
  if (!cleaned) return { ok: false, code: "empty" };

  const match = /^(-)?(\d+)(?:([.,])(\d+))?$/.exec(cleaned);
  if (!match) return { ok: false, code: "format" };

  const negative = Boolean(match[1]);
  const whole = match[2];
  const fraction = match[4] ?? "";

  if (negative) return { ok: false, code: "negative" };
  if (fraction.length > maxDecimals) return { ok: false, code: "decimals" };

  const padded = fraction.padEnd(maxDecimals, "0");
  const digits = `${whole}${padded}`.replace(/^0+(?=\d)/, "");
  const value = BigInt(digits || "0");
  if (value > maxValue) return { ok: false, code: "too_large" };
  return { ok: true, value };
}

// Half-up rounding of non-negative integer division: round(a / b).
function roundDivHalfUp(a: bigint, b: bigint) {
  return (a * BigInt(2) + b) / (b * BigInt(2));
}

export function lineNetOre(quantityMilli: bigint, unitPriceOre: bigint) {
  // quantityMilli = antal * 1000, unitPriceOre = pris i öre.
  return roundDivHalfUp(quantityMilli * unitPriceOre, BigInt(1000));
}

export function vatForBase(baseOre: bigint, rate: VatRate) {
  // baseOre * rate% rounded half-up to whole öre.
  return roundDivHalfUp(baseOre * BigInt(rate), BigInt(100));
}

export function formatOre(ore: bigint) {
  const negative = ore < BigInt(0);
  const abs = negative ? -ore : ore;
  const whole = abs / BigInt(100);
  const fraction = (abs % BigInt(100)).toString().padStart(2, "0");
  const grouped = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${negative ? "−" : ""}${grouped},${fraction}`;
}

export function formatMoney(ore: bigint) {
  return `${formatOre(ore)} kr`;
}

export function formatQuantity(quantityMilli: bigint) {
  const whole = quantityMilli / BigInt(1000);
  const fraction = (quantityMilli % BigInt(1000))
    .toString()
    .padStart(3, "0")
    .replace(/0+$/, "");
  return fraction ? `${whole},${fraction}` : whole.toString();
}

/* ---------- Dates ---------- */

export function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1900 || year > 2200 || month < 1 || month > 12 || day < 1) {
    return false;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function addDaysIso(isoDate: string, days: number) {
  if (!isValidIsoDate(isoDate)) return "";
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function validUntilDate(dateIso: string, validDaysRaw: string) {
  const days = parseValidDays(validDaysRaw);
  if (!isValidIsoDate(dateIso) || days === null) return "";
  return addDaysIso(dateIso, days);
}

function parseValidDays(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const days = Number(trimmed);
  if (days < 1 || days > MAX_VALID_DAYS) return null;
  return days;
}

/* ---------- Computation ---------- */

function lineErrors(description: string, quantity: string, price: string) {
  const descError = description.trim() ? null : "Fyll i en beskrivning.";
  if (description.trim().length > MAX_DESCRIPTION_LENGTH) {
    return {
      descError: `Beskrivningen får vara högst ${MAX_DESCRIPTION_LENGTH} tecken.`,
      qtyError: null as string | null,
      priceError: null as string | null,
      quantityMilli: null as bigint | null,
      unitPriceOre: null as bigint | null,
    };
  }

  let qtyError: string | null = null;
  let quantityMilli: bigint | null = null;
  const qtyResult = parseScaledDecimal(
    quantity,
    3,
    BigInt(1_000_000) * BigInt(1000),
  );
  if (!qtyResult.ok) {
    if (qtyResult.code === "empty") qtyError = "Fyll i antal.";
    else if (qtyResult.code === "format")
      qtyError = "Ange antal som ett tal, till exempel 2 eller 2,5.";
    else if (qtyResult.code === "negative" || qtyResult.code === "zero")
      qtyError = "Antalet måste vara större än 0.";
    else if (qtyResult.code === "decimals")
      qtyError = "Ange antal med högst 3 decimaler.";
    else qtyError = "Antalet är för stort.";
  } else if (qtyResult.value === BigInt(0)) {
    qtyError = "Antalet måste vara större än 0.";
  } else {
    quantityMilli = qtyResult.value;
  }

  let priceError: string | null = null;
  let unitPriceOre: bigint | null = null;
  const priceResult = parseScaledDecimal(
    price,
    2,
    BigInt(100_000_000) * BigInt(100),
  );
  if (!priceResult.ok) {
    if (priceResult.code === "empty") priceError = "Fyll i enhetspris.";
    else if (priceResult.code === "format")
      priceError = "Ange enhetspris som ett tal, till exempel 1250,50.";
    else if (priceResult.code === "negative")
      priceError = "Enhetspriset kan inte vara negativt.";
    else if (priceResult.code === "decimals")
      priceError = "Ange enhetspris med högst 2 decimaler.";
    else priceError = "Enhetspriset är för högt.";
  } else {
    unitPriceOre = priceResult.value;
  }

  return {
    descError,
    qtyError,
    priceError,
    quantityMilli,
    unitPriceOre,
  };
}

export function computeLine(line: QuoteLineDraft): ComputedLine {
  const parsed = lineErrors(line.description, line.quantity, line.unitPrice);
  const netOre =
    parsed.quantityMilli !== null && parsed.unitPriceOre !== null
      ? lineNetOre(parsed.quantityMilli, parsed.unitPriceOre)
      : null;
  return {
    id: line.id,
    description: line.description.trim(),
    vatRate: line.vatRate,
    quantityMilli: parsed.quantityMilli,
    unitPriceOre: parsed.unitPriceOre,
    netOre,
    descriptionError: parsed.descError,
    quantityError: parsed.qtyError,
    priceError: parsed.priceError,
  };
}

export function computeSummary(lines: QuoteLineDraft[]): QuoteSummary {
  const computed = lines.map(computeLine);
  let subtotalOre = BigInt(0);
  const baseByRate = new Map<VatRate, bigint>();

  for (const line of computed) {
    if (line.netOre !== null) {
      subtotalOre += line.netOre;
      baseByRate.set(
        line.vatRate,
        (baseByRate.get(line.vatRate) ?? BigInt(0)) + line.netOre,
      );
    }
  }

  const vatGroups: VatGroup[] = VAT_RATES.filter((rate) =>
    baseByRate.has(rate),
  ).map((rate) => {
    const baseOre = baseByRate.get(rate) ?? BigInt(0);
    return { rate, baseOre, vatOre: vatForBase(baseOre, rate) };
  });

  const vatTotalOre = vatGroups.reduce((sum, g) => sum + g.vatOre, BigInt(0));
  return {
    lines: computed,
    subtotalOre,
    vatGroups,
    vatTotalOre,
    totalOre: subtotalOre + vatTotalOre,
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateQuote(draft: QuoteDraft): QuoteValidation {
  const errors: Record<string, string> = {};
  const summary = computeSummary(draft.lines);

  if (!draft.company.name.trim()) {
    errors["company.name"] = "Fyll i företagets namn.";
  }
  if (draft.company.email.trim() && !EMAIL_RE.test(draft.company.email.trim())) {
    errors["company.email"] = "Ange en giltig e-postadress.";
  }
  if (!draft.customer.name.trim()) {
    errors["customer.name"] = "Fyll i kundens namn.";
  }
  if (
    draft.customer.email.trim() &&
    !EMAIL_RE.test(draft.customer.email.trim())
  ) {
    errors["customer.email"] = "Ange en giltig e-postadress.";
  }
  if (!draft.quote.number.trim()) {
    errors["quote.number"] = "Fyll i offertnummer.";
  }
  if (!isValidIsoDate(draft.quote.date)) {
    errors["quote.date"] = "Fyll i ett giltigt datum.";
  }
  if (!draft.quote.validDays.trim()) {
    errors["quote.validDays"] = "Fyll i giltighetstid i dagar.";
  } else if (!/^\d+$/.test(draft.quote.validDays.trim())) {
    errors["quote.validDays"] = "Ange giltighetstid som hela dagar.";
  } else {
    const days = Number(draft.quote.validDays.trim());
    if (days < 1 || days > MAX_VALID_DAYS) {
      errors["quote.validDays"] =
        "Giltighetstiden måste vara mellan 1 och 365 dagar.";
    }
  }
  if (draft.comment.length > MAX_COMMENT_LENGTH) {
    errors["comment"] = `Kommentaren får vara högst ${MAX_COMMENT_LENGTH} tecken.`;
  }
  if (draft.lines.length === 0) {
    errors["lines"] = "Lägg till minst en offertrad.";
  }

  const errorList: string[] = [];
  draft.lines.forEach((line, index) => {
    const computed = summary.lines[index];
    const rowLabel = `Rad ${index + 1}`;
    if (computed.descriptionError) {
      errors[`line.${line.id}.description`] = computed.descriptionError;
      errorList.push(`${rowLabel}: ${computed.descriptionError}`);
    }
    if (computed.quantityError) {
      errors[`line.${line.id}.quantity`] = computed.quantityError;
      errorList.push(`${rowLabel}: ${computed.quantityError}`);
    }
    if (computed.priceError) {
      errors[`line.${line.id}.price`] = computed.priceError;
      errorList.push(`${rowLabel}: ${computed.priceError}`);
    }
  });

  // Keep a stable, human-friendly order in the summary error box.
  const fieldOrder = [
    "company.name",
    "company.email",
    "customer.name",
    "customer.email",
    "quote.number",
    "quote.date",
    "quote.validDays",
    "comment",
    "lines",
  ];
  for (const key of fieldOrder) {
    if (errors[key]) errorList.unshift(errors[key]);
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    errorList,
    summary,
  };
}

export function sanitizePdfName(value: string) {
  const base = value
    .replace(/\.pdf$/i, "")
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, "-")
    .slice(0, 60)
    .replace(/^[-.]+|[-.]+$/g, "");
  return `${base || "offert"}.pdf`;
}

export function quoteFileName(draft: QuoteDraft) {
  const number = draft.quote.number.trim();
  if (!number) return sanitizePdfName("offert");
  return sanitizePdfName(`offert-${number.replace(/\s+/g, "-")}`);
}

/* ---------- PDF writer (text-only, built-in Helvetica) ---------- */

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 48;
const RIGHT_X = PAGE_WIDTH - MARGIN_X;
const TOP_Y = 52;
const BOTTOM_LIMIT = PAGE_HEIGHT - 64;
const LINE_HEIGHT = 11.4;

type PdfFont = "F1" | "F2";

type TextOp = {
  kind: "text";
  text: string;
  x: number;
  y: number; // baseline measured from the top edge
  font: PdfFont;
  size: number;
  align: "left" | "right";
  gray: number;
};

type RectOp = {
  kind: "rect";
  x: number;
  y: number; // top edge from the top
  width: number;
  height: number;
  gray: number;
};

type LineOp = {
  kind: "line";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  gray: number;
};

type Op = TextOp | RectOp | LineOp;

type PdfPage = { ops: Op[] };

// Widths for Helvetica (units/1000) for WinAnsi codes 32-126.
const HELVETICA_WIDTHS = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278,
  278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584,
  584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556,
  833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278,
  278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222,
  500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500,
  500, 334, 260, 334, 584,
];

const EXTRA_WIDTHS: Record<string, number> = {
  Å: 667,
  Ä: 667,
  Ö: 778,
  å: 556,
  ä: 556,
  ö: 556,
  é: 556,
  "–": 556,
  "—": 1000,
  "€": 556,
  "•": 350,
  "’": 222,
  "“": 333,
  "”": 333,
  "…": 1000,
  "·": 278,
};

export function measurePdfText(
  text: string,
  size: number,
  bold: boolean,
): number {
  let units = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 63;
    if (code >= 32 && code <= 126) {
      units += HELVETICA_WIDTHS[code - 32] ?? 556;
    } else {
      units += EXTRA_WIDTHS[ch] ?? 556;
    }
  }
  return (units / 1000) * size * (bold ? 1.06 : 1);
}

function wrapText(
  text: string,
  maxWidth: number,
  size: number,
  bold: boolean,
): string[] {
  const result: string[] = [];
  const paragraphs = text.replace(/\r\n?/g, "\n").split("\n");
  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      result.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (measurePdfText(candidate, size, bold) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) {
        result.push(line);
        line = "";
      }
      if (measurePdfText(word, size, bold) <= maxWidth) {
        line = word;
      } else {
        let chunk = "";
        for (const ch of word) {
          if (
            measurePdfText(chunk + ch, size, bold) > maxWidth &&
            chunk.length > 0
          ) {
            result.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        line = chunk;
      }
    }
    if (line) result.push(line);
  }
  return result;
}

function fitTextSize(
  text: string,
  maxWidth: number,
  size: number,
  bold: boolean,
  minSize = 6.2,
): number {
  const width = measurePdfText(text, size, bold);
  if (width <= maxWidth || maxWidth <= 0) return size;
  return Math.max(minSize, Math.round((size * maxWidth) / width * 100) / 100);
}

function truncateToWidth(
  text: string,
  maxWidth: number,
  size: number,
  bold: boolean,
): string {
  const single = text.replace(/\s+/g, " ").trim();
  if (measurePdfText(single, size, bold) <= maxWidth) return single;
  const ellipsis = "…";
  if (maxWidth <= measurePdfText(ellipsis, size, bold)) return ellipsis;
  let out = "";
  for (const ch of single) {
    if (measurePdfText(out + ch + ellipsis, size, bold) > maxWidth) break;
    out += ch;
  }
  return `${out.replace(/\s+$/, "")}${ellipsis}`;
}

const WIN_ANSI_EXTRA: Record<string, number> = {
  "–": 0x96,
  "—": 0x97,
  "•": 0x95,
  "€": 0x80,
  "’": 0x92,
  "“": 0x93,
  "”": 0x94,
  "…": 0x85,
  "™": 0x99,
};

function winAnsiBytes(text: string): number[] {
  const bytes: number[] = [];
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 63;
    if (code <= 0x7f || (code >= 0xa0 && code <= 0xff)) {
      bytes.push(code);
    } else if (WIN_ANSI_EXTRA[ch] !== undefined) {
      bytes.push(WIN_ANSI_EXTRA[ch]);
    } else {
      bytes.push(0x3f);
    }
  }
  return bytes;
}

function pdfLiteral(text: string) {
  let out = "(";
  for (const byte of winAnsiBytes(text)) {
    if (byte === 0x28 || byte === 0x29 || byte === 0x5c) {
      out += `\\${String.fromCharCode(byte)}`;
    } else if (byte >= 0x20 && byte <= 0x7e) {
      out += String.fromCharCode(byte);
    } else {
      out += `\\${byte.toString(8).padStart(3, "0")}`;
    }
  }
  return `${out})`;
}

function pdfNumber(value: number) {
  return (Math.round(value * 100) / 100).toString();
}

function utf16HexString(text: string) {
  let hex = "FEFF";
  for (let index = 0; index < text.length; index += 1) {
    hex += text.charCodeAt(index).toString(16).padStart(4, "0").toUpperCase();
  }
  return `<${hex}>`;
}

function pdfDate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `D:${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(
    date.getDate(),
  )}${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function opsToStream(ops: Op[]) {
  const parts: string[] = [];
  for (const op of ops) {
    if (op.kind === "text") {
      const x =
        op.align === "right"
          ? op.x - measurePdfText(op.text, op.size, op.font === "F2")
          : op.x;
      const y = PAGE_HEIGHT - op.y;
      parts.push(
        `BT /${op.font} ${pdfNumber(op.size)} Tf ${pdfNumber(
          op.gray,
        )} g 1 0 0 1 ${pdfNumber(x)} ${pdfNumber(y)} Tm ${pdfLiteral(
          op.text,
        )} Tj ET`,
      );
    } else if (op.kind === "rect") {
      const y = PAGE_HEIGHT - op.y - op.height;
      parts.push(
        `${pdfNumber(op.gray)} g ${pdfNumber(op.x)} ${pdfNumber(
          y,
        )} ${pdfNumber(op.width)} ${pdfNumber(op.height)} re f`,
      );
    } else {
      const y1 = PAGE_HEIGHT - op.y1;
      const y2 = PAGE_HEIGHT - op.y2;
      parts.push(
        `${pdfNumber(op.width)} w ${pdfNumber(op.gray)} G ${pdfNumber(
          op.x1,
        )} ${pdfNumber(y1)} m ${pdfNumber(op.x2)} ${pdfNumber(y2)} l S`,
      );
    }
  }
  return parts.join("\n");
}

/**
 * Builds a real PDF 1.4 invoice-like quote on A4 portrait pages.
 * Uses built-in Helvetica with WinAnsiEncoding, so Swedish letters work and
 * the text stays selectable. Multi-page support repeats the table header.
 */
export function buildQuotePdf(
  draft: QuoteDraft,
  summary: QuoteSummary,
): { blob: Blob; pages: number } {
  const pages: PdfPage[] = [];
  let page: PdfPage = { ops: [] };
  pages.push(page);
  let cursor = TOP_Y;

  const newPage = (continuation: boolean) => {
    page = { ops: [] };
    pages.push(page);
    cursor = TOP_Y;
    if (continuation) {
      const rightText = truncateToWidth(
        `Offert ${draft.quote.number.trim()} · fortsättning`,
        RIGHT_X - MARGIN_X - 24,
        8.5,
        false,
      );
      addText(
        page,
        truncateToWidth(
          draft.company.name.trim() || "Offert",
          RIGHT_X - MARGIN_X - measurePdfText(rightText, 8.5, false) - 16,
          10,
          true,
        ),
        MARGIN_X,
        cursor + 10,
        "F2",
        10,
        "left",
      );
      addText(
        page,
        rightText,
        RIGHT_X,
        cursor + 10,
        "F1",
        8.5,
        "right",
        0.42,
      );
      page.ops.push({
        kind: "line",
        x1: MARGIN_X,
        y1: cursor + 16,
        x2: RIGHT_X,
        y2: cursor + 16,
        width: 0.7,
        gray: 0.78,
      });
      cursor += 28;
    }
  };

  const ensureSpace = (needed: number) => {
    if (cursor + needed > BOTTOM_LIMIT) {
      newPage(true);
      return true;
    }
    return false;
  };

  /* ----- Header: company on the left, quote info on the right ----- */

  const leftColumnWidth = 270;
  let leftCursor = 58;
  for (const nameLine of wrapText(
    draft.company.name.trim() || "Offert",
    leftColumnWidth,
    16,
    true,
  )) {
    addText(page, nameLine, MARGIN_X, leftCursor, "F2", 16, "left");
    leftCursor += 20;
  }

  const companyDetails: string[] = [];
  if (draft.company.orgNumber.trim()) {
    companyDetails.push(`Org.nr: ${draft.company.orgNumber.trim()}`);
  }
  if (draft.company.vatNumber.trim()) {
    companyDetails.push(`Momsreg.nr: ${draft.company.vatNumber.trim()}`);
  }
  if (draft.company.address.trim()) {
    companyDetails.push(...draft.company.address.trim().split(/\r?\n/));
  }
  if (draft.company.email.trim()) {
    companyDetails.push(draft.company.email.trim());
  }
  if (draft.company.phone.trim()) {
    companyDetails.push(`Tel: ${draft.company.phone.trim()}`);
  }
  if (draft.company.website.trim()) {
    companyDetails.push(draft.company.website.trim());
  }
  if (draft.company.bankgiro.trim()) {
    companyDetails.push(`Bankgiro: ${draft.company.bankgiro.trim()}`);
  }
  for (const detail of companyDetails) {
    for (const line of wrapText(detail, leftColumnWidth, 9, false)) {
      addText(page, line, MARGIN_X, leftCursor, "F1", 9, "left", 0.24);
      leftCursor += LINE_HEIGHT;
    }
  }

  const quoteInfo: Array<[string, string, boolean]> = [
    ["Offertnummer", draft.quote.number.trim(), true],
    ["Datum", draft.quote.date, false],
    [
      "Giltig till",
      validUntilDate(draft.quote.date, draft.quote.validDays) || "–",
      false,
    ],
  ];
  const quoteRightBaseline = 96;
  const infoWidth = RIGHT_X - (MARGIN_X + leftColumnWidth) - 12;
  addText(page, "OFFERT", RIGHT_X, 68, "F2", 26, "right");
  let infoY = quoteRightBaseline;
  for (const [label, value] of quoteInfo) {
    addText(page, label, RIGHT_X, infoY, "F1", 8.5, "right", 0.42);
    const valueLines = wrapText(value, infoWidth, 10, true);
    valueLines.forEach((valueLine, index) => {
      addText(
        page,
        valueLine,
        RIGHT_X,
        infoY + 12 + index * 12.5,
        "F2",
        10,
        "right",
      );
    });
    infoY += 32 + Math.max(0, valueLines.length - 1) * 12.5;
  }

  cursor = Math.max(leftCursor, infoY - 8) + 6;
  page.ops.push({
    kind: "line",
    x1: MARGIN_X,
    y1: cursor,
    x2: RIGHT_X,
    y2: cursor,
    width: 0.8,
    gray: 0.78,
  });
  cursor += 20;

  /* ----- Customer ----- */

  addText(page, "Kund", MARGIN_X, cursor + 8, "F2", 9.5, "left", 0.42);
  cursor += 16;
  const customerLines: Array<{ text: string; bold?: boolean }> = [
    { text: draft.customer.name.trim(), bold: true },
  ];
  if (draft.customer.contact.trim()) {
    customerLines.push({ text: draft.customer.contact.trim() });
  }
  if (draft.customer.address.trim()) {
    for (const line of draft.customer.address.trim().split(/\r?\n/)) {
      customerLines.push({ text: line });
    }
  }
  if (draft.customer.email.trim()) {
    customerLines.push({ text: draft.customer.email.trim() });
  }
  if (draft.customer.phone.trim()) {
    customerLines.push({ text: `Tel: ${draft.customer.phone.trim()}` });
  }
  for (const item of customerLines) {
    const lines = wrapText(item.text, 320, item.bold ? 10.5 : 9.5, !!item.bold);
    for (const line of lines) {
      addText(
        page,
        line,
        MARGIN_X,
        cursor + (item.bold ? 10.5 : 9.5),
        item.bold ? "F2" : "F1",
        item.bold ? 10.5 : 9.5,
        "left",
        item.bold ? 0.1 : 0.24,
      );
      cursor += item.bold ? 14 : LINE_HEIGHT;
    }
  }
  cursor += 12;

  /* ----- Rows table ----- */

  const COL_QTY_R = 318;
  const COL_PRICE_R = 408;
  const COL_VAT_R = 452;
  const COL_TOTAL_R = RIGHT_X;
  const DESC_X = MARGIN_X + 4;
  const DESC_WIDTH = 196;

  const drawTableHead = () => {
    page.ops.push({
      kind: "rect",
      x: MARGIN_X,
      y: cursor,
      width: RIGHT_X - MARGIN_X,
      height: 18,
      gray: 0.93,
    });
    const baseline = cursor + 12.3;
    addText(page, "Beskrivning", DESC_X, baseline, "F2", 8.3, "left", 0.16);
    addText(page, "Antal", COL_QTY_R, baseline, "F2", 8.3, "right", 0.16);
    addText(page, "Á-pris", COL_PRICE_R, baseline, "F2", 8.3, "right", 0.16);
    addText(page, "Moms", COL_VAT_R, baseline, "F2", 8.3, "right", 0.16);
    addText(
      page,
      "Radsumma",
      COL_TOTAL_R,
      baseline,
      "F2",
      8.3,
      "right",
      0.16,
    );
    cursor += 18;
  };

  ensureSpace(40);
  drawTableHead();

  summary.lines.forEach((line) => {
    const description = line.description || "–";
    const descLines = wrapText(description, DESC_WIDTH, 8.8, false);
    const rowHeight = Math.max(20, descLines.length * LINE_HEIGHT + 8);

    if (ensureSpace(rowHeight)) {
      drawTableHead();
    }

    const baseline = cursor + 12.2;
    descLines.forEach((textLine, index) => {
      addText(
        page,
        textLine,
        DESC_X,
        baseline + index * LINE_HEIGHT,
        "F1",
        8.8,
        "left",
        0.12,
      );
    });
    addText(
      page,
      line.quantityMilli !== null ? formatQuantity(line.quantityMilli) : "",
      COL_QTY_R,
      baseline,
      "F1",
      8.8,
      "right",
    );
    addText(
      page,
      line.unitPriceOre !== null ? formatMoney(line.unitPriceOre) : "",
      COL_PRICE_R,
      baseline,
      "F1",
      8.8,
      "right",
    );
    addText(
      page,
      `${line.vatRate} %`,
      COL_VAT_R,
      baseline,
      "F1",
      8.8,
      "right",
    );
    const totalText = line.netOre !== null ? formatMoney(line.netOre) : "";
    const totalSize = fitTextSize(totalText, 87, 8.8, false);
    addText(
      page,
      totalText,
      COL_TOTAL_R,
      baseline,
      "F1",
      totalSize,
      "right",
    );
    page.ops.push({
      kind: "line",
      x1: MARGIN_X,
      y1: cursor + rowHeight,
      x2: RIGHT_X,
      y2: cursor + rowHeight,
      width: 0.55,
      gray: 0.86,
    });
    cursor += rowHeight;
  });

  /* ----- Summary ----- */

  const summaryHeight =
    30 + summary.vatGroups.length * 15 + 30 + 8 + 26;
  ensureSpace(summaryHeight);
  cursor += 18;

  const LABEL_X = 300;
  const addSummaryRow = (
    label: string,
    value: string,
    bold = false,
    size = 9.3,
  ) => {
    addText(
      page,
      label,
      LABEL_X,
      cursor + size,
      bold ? "F2" : "F1",
      size,
      "left",
      bold ? 0.1 : 0.24,
    );
    const labelWidth = measurePdfText(label, size, bold);
    const valueWidth = measurePdfText(value, size, bold);
    const available = RIGHT_X - LABEL_X - labelWidth - 10;
    const valueSize =
      valueWidth > available && available > 0
        ? Math.max(6, (size * available) / valueWidth)
        : size;
    addText(
      page,
      value,
      RIGHT_X,
      cursor + size,
      bold ? "F2" : "F1",
      valueSize,
      "right",
      bold ? 0.1 : 0.24,
    );
    cursor += size + 5.5;
  };

  addSummaryRow("Summa exkl. moms", formatMoney(summary.subtotalOre));
  for (const group of summary.vatGroups) {
    addSummaryRow(`Moms ${group.rate} %`, formatMoney(group.vatOre));
  }
  addSummaryRow("Summa moms", formatMoney(summary.vatTotalOre));
  cursor += 2;
  page.ops.push({
    kind: "line",
    x1: LABEL_X,
    y1: cursor,
    x2: RIGHT_X,
    y2: cursor,
    width: 0.7,
    gray: 0.55,
  });
  cursor += 6;
  addSummaryRow("Totalt inkl. moms", formatMoney(summary.totalOre), true, 11.5);

  /* ----- Comment / own terms ----- */

  const comment = draft.comment.trim();
  if (comment) {
    cursor += 18;
    if (ensureSpace(30)) {
      // header is drawn on the new page below
    }
    addText(page, "Kommentar och villkor", MARGIN_X, cursor + 10, "F2", 10, "left");
    cursor += 18;
    const commentLines = wrapText(comment, RIGHT_X - MARGIN_X, 9.2, false);
    for (const line of commentLines) {
      if (ensureSpace(LINE_HEIGHT + 2)) {
        addText(
          page,
          "Kommentar och villkor (fortsättning)",
          MARGIN_X,
          cursor + 9,
          "F2",
          9,
          "left",
          0.42,
        );
        cursor += 16;
      }
      if (line) {
        addText(page, line, MARGIN_X, cursor + 9.2, "F1", 9.2, "left", 0.22);
      }
      cursor += LINE_HEIGHT;
    }
  }

  /* ----- Footer on every page ----- */

  pages.forEach((p, index) => {
    p.ops.push({
      kind: "line",
      x1: MARGIN_X,
      y1: 798,
      x2: RIGHT_X,
      y2: 798,
      width: 0.6,
      gray: 0.82,
    });
    const pageLabel = `Sida ${index + 1} av ${pages.length}`;
    const footerLeft = truncateToWidth(
      `${draft.company.name.trim() || "Offert"} · Offert ${draft.quote.number.trim()}`,
      RIGHT_X - MARGIN_X - measurePdfText(pageLabel, 7.5, false) - 14,
      7.5,
      false,
    );
    addText(p, footerLeft, MARGIN_X, 811, "F1", 7.5, "left", 0.45);
    addText(p, pageLabel, RIGHT_X, 811, "F1", 7.5, "right", 0.45);
  });

  /* ----- Serialize PDF 1.4 ----- */

  const encoder = new TextEncoder();
  const chunks: BlobPart[] = [];
  let length = 0;
  const push = (data: string | Uint8Array) => {
    const bytes =
      typeof data === "string" ? encoder.encode(data) : (data as Uint8Array);
    chunks.push(bytes as unknown as BlobPart);
    length += bytes.length;
  };
  const offsets: number[] = [];
  const startObject = (id: number) => {
    offsets[id] = length;
    push(`${id} 0 obj\n`);
  };
  const endObject = () => push("endobj\n");

  push("%PDF-1.4\n");
  push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  startObject(1);
  push("<< /Type /Catalog /Pages 2 0 R >>\n");
  endObject();

  const firstPageId = 5;
  const pageIds = pages.map((_, index) => firstPageId + index * 2);
  startObject(2);
  push(
    `<< /Type /Pages /Kids [${pageIds
      .map((id) => `${id} 0 R`)
      .join(" ")}] /Count ${pages.length} >>\n`,
  );
  endObject();

  startObject(3);
  push(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\n",
  );
  endObject();

  startObject(4);
  push(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\n",
  );
  endObject();

  pages.forEach((p, index) => {
    const pageId = firstPageId + index * 2;
    const contentId = pageId + 1;
    const stream = opsToStream(p.ops);
    const streamBytes = encoder.encode(stream);

    startObject(pageId);
    push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfNumber(
        PAGE_WIDTH,
      )} ${pdfNumber(PAGE_HEIGHT)}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> ` +
        `/Contents ${contentId} 0 R >>\n`,
    );
    endObject();

    startObject(contentId);
    push(`<< /Length ${streamBytes.length} >>\nstream\n`);
    push(streamBytes);
    push("\nendstream\n");
    endObject();
  });

  const infoId = firstPageId + pages.length * 2;
  startObject(infoId);
  push(
    `<< /Title ${utf16HexString(
      `Offert ${draft.quote.number.trim()}`,
    )} /Author ${utf16HexString(
      draft.company.name.trim() || "Smart Offertgenerator",
    )} /Creator (Smart Offertgenerator - samidev.se) ` +
      `/Producer (Smart Offertgenerator - samidev.se) /CreationDate (${pdfDate(
        new Date(),
      )}) >>\n`,
  );
  endObject();

  const xrefOffset = length;
  push(`xref\n0 ${infoId + 1}\n`);
  push("0000000000 65535 f \n");
  for (let id = 1; id <= infoId; id += 1) {
    push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  push(
    `trailer\n<< /Size ${infoId + 1} /Root 1 0 R /Info ${infoId} 0 R >>\n` +
      `startxref\n${xrefOffset}\n%%EOF\n`,
  );

  return {
    blob: new Blob(chunks, { type: "application/pdf" }),
    pages: pages.length,
  };
}

function addText(
  page: PdfPage,
  text: string,
  x: number,
  y: number,
  font: PdfFont,
  size: number,
  align: "left" | "right",
  gray = 0.12,
) {
  if (!text) return;
  page.ops.push({ kind: "text", text, x, y, font, size, align, gray });
}
