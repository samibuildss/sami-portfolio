"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import {
  ACCEPTED_FORMAT_LABEL,
  ACCEPT_INPUT,
  MAX_EDGE,
  MAX_FILES,
  MAX_PDF_BYTES,
  MAX_TOTAL_INPUT_BYTES,
  buildImagePdf,
  formatBytes,
  inspectImageFile,
  prepareImageForPdf,
  sanitizePdfBaseName,
  validateImageFile,
  type PdfPageImage,
} from "@/lib/image-to-pdf";

type ToolItem = {
  id: string;
  file: File;
  thumbnail: string;
  name: string;
  width: number;
  height: number;
  size: number;
};

type PdfResult = {
  url: string;
  name: string;
  size: number;
  pages: number;
};

type FocusRequest = {
  selector: string;
  fallback?: string;
};

const STEPS = ["Välj bilder", "Ordra", "Skapa PDF"] as const;

function PlusIcon() {
  return (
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
  );
}

function ArrowIcon({ direction }: { direction: "up" | "down" }) {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      {direction === "up" ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5M6 11l6-6 6 6" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M6 13l6 6 6-6" />
      )}
    </svg>
  );
}

export default function ImageToPdfTool() {
  const [items, setItems] = useState<ToolItem[]>([]);
  const [issues, setIssues] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [fileName, setFileName] = useState("bilder-till-pdf");
  const [isAdding, setIsAdding] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isBuilding, setIsBuilding] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(
    null,
  );
  const [result, setResult] = useState<PdfResult | null>(null);
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<ToolItem[]>([]);
  const resultUrlRef = useRef<string | null>(null);
  const nextIdRef = useRef(0);
  const mountedRef = useRef(true);
  const addingRef = useRef(false);
  const runIdRef = useRef(0);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Free the result URL on unmount and stop any PDF work in progress.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      runIdRef.current += 1;
      if (resultUrlRef.current) {
        URL.revokeObjectURL(resultUrlRef.current);
        resultUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!focusRequest) return;
    const target = document.querySelector<HTMLElement>(focusRequest.selector);
    if (target && !target.hasAttribute("disabled")) {
      target.focus();
      return;
    }
    if (focusRequest.fallback) {
      const fallback = document.querySelector<HTMLElement>(
        focusRequest.fallback,
      );
      if (fallback && !fallback.hasAttribute("disabled")) fallback.focus();
    }
  }, [focusRequest]);

  const invalidateResult = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
    setResult(null);
  }, []);

  const addFiles = useCallback(
    async (incoming: File[]) => {
      if (!incoming.length || addingRef.current || isAdding || isBuilding) {
        return;
      }

      addingRef.current = true;
      setIsAdding(true);
      setIssues([]);

      const foundIssues: string[] = [];
      const accepted: ToolItem[] = [];
      let totalBytes = itemsRef.current.reduce(
        (sum, item) => sum + item.size,
        0,
      );

      try {
        for (const file of incoming) {
          if (itemsRef.current.length + accepted.length >= MAX_FILES) {
            foundIssues.push(
              `Högst ${MAX_FILES} bilder kan läggas till. Fler bilder lades inte till.`,
            );
            break;
          }

          const problem = validateImageFile(file);
          if (problem) {
            foundIssues.push(problem);
            continue;
          }

          if (totalBytes + file.size > MAX_TOTAL_INPUT_BYTES) {
            foundIssues.push(
              `Högst ${formatBytes(
                MAX_TOTAL_INPUT_BYTES,
              )} bilder kan läggas till totalt. Fler bilder lades inte till.`,
            );
            break;
          }

          try {
            const info = await inspectImageFile(file);
            nextIdRef.current += 1;
            accepted.push({
              id: `bild-${nextIdRef.current}`,
              file,
              thumbnail: info.thumbnail,
              name: file.name,
              width: info.width,
              height: info.height,
              size: file.size,
            });
            totalBytes += file.size;
          } catch (error) {
            foundIssues.push(
              `${file.name}: ${
                error instanceof Error
                  ? error.message
                  : "Bilden kunde inte läsas."
              }`,
            );
          }
        }
      } finally {
        addingRef.current = false;
        if (mountedRef.current) setIsAdding(false);
      }

      if (!mountedRef.current) return;

      if (accepted.length > 0) {
        const hadResult = resultUrlRef.current !== null;
        invalidateResult();
        setItems((previous) => [...previous, ...accepted]);
        const added =
          accepted.length === 1
            ? "1 bild tillagd"
            : `${accepted.length} bilder tillagda`;
        const errorNote =
          foundIssues.length > 0
            ? ` ${foundIssues.length} fil(er) kunde inte läggas till.`
            : "";
        setAnnouncement(
          `${added} i sidordningen.${errorNote}${
            hadResult ? " Skapa en ny PDF." : ""
          }`,
        );
      } else if (foundIssues.length > 0) {
        setAnnouncement(
          foundIssues.length === 1
            ? "Filen kunde inte läggas till."
            : `${foundIssues.length} filer kunde inte läggas till.`,
        );
      }

      if (foundIssues.length > 0) setIssues(foundIssues);
    },
    [invalidateResult, isAdding, isBuilding],
  );

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = "";
    void addFiles(files);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isAdding && !isBuilding) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const files = Array.from(event.dataTransfer?.files ?? []);
    void addFiles(files);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    if (isBuilding || addingRef.current) return;
    const target = index + direction;
    if (target < 0 || target >= items.length) return;

    const item = items[index];
    const hadResult = resultUrlRef.current !== null;
    invalidateResult();

    setItems((previous) => {
      const next = [...previous];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });

    setAnnouncement(
      `${item.name} flyttad till sida ${target + 1}.${
        hadResult ? " Skapa en ny PDF." : ""
      }`,
    );
    const directionName = direction === -1 ? "up" : "down";
    const otherName = direction === -1 ? "down" : "up";
    setFocusRequest({
      selector: `[data-move-id="${item.id}"][data-move-dir="${directionName}"]`,
      fallback: `[data-move-id="${item.id}"][data-move-dir="${otherName}"]`,
    });
  };

  const removeItem = (index: number) => {
    if (isBuilding || addingRef.current) return;
    const item = items[index];
    if (!item) return;

    const hadResult = resultUrlRef.current !== null;
    invalidateResult();

    const remaining = items.filter((_, itemIndex) => itemIndex !== index);
    setItems(remaining);
    setAnnouncement(
      `${item.name} borttagen. ${
        remaining.length > 0
          ? "Sidanumren är uppdaterade."
          : "Inga bilder återstår."
      }${hadResult ? " Skapa en ny PDF." : ""}`,
    );
    setFocusRequest(
      remaining.length > 0
        ? { selector: "#pdf-image-list", fallback: "#pdf-image-input" }
        : { selector: "#pdf-image-input" },
    );
  };

  const clearAll = () => {
    if (isBuilding || addingRef.current) return;
    const hadResult = resultUrlRef.current !== null;
    invalidateResult();
    setItems([]);
    setIssues([]);
    setAnnouncement(
      `Alla bilder borttagna.${hadResult ? " PDF:en togs bort." : ""}`,
    );
    setFocusRequest({ selector: "#pdf-image-input" });
  };

  const handleFileNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFileName(event.target.value);
    if (resultUrlRef.current) {
      invalidateResult();
      setAnnouncement("Filnamnet ändrades. Skapa en ny PDF.");
    }
  };

  const createPdf = async () => {
    if (!items.length || isBuilding || addingRef.current) return;

    const snapshot = items;
    const baseName = sanitizePdfBaseName(fileName);
    const hadResult = resultUrlRef.current !== null;
    if (hadResult) invalidateResult();

    runIdRef.current += 1;
    const runId = runIdRef.current;
    setIssues([]);
    setIsBuilding(true);
    setProgress({ done: 0, total: snapshot.length });

    try {
      const pages: PdfPageImage[] = [];
      let totalPdfBytes = 0;
      for (let index = 0; index < snapshot.length; index += 1) {
        if (!mountedRef.current || runIdRef.current !== runId) return;
        const item = snapshot[index];
        setProgress({ done: index, total: snapshot.length });
        let page: PdfPageImage;
        try {
          page = await prepareImageForPdf(item.file);
        } catch (error) {
          throw new Error(
            `${item.name}: ${
              error instanceof Error
                ? error.message
                : "Bilden kunde inte bearbetas."
            }`,
          );
        }
        if (!mountedRef.current || runIdRef.current !== runId) return;
        totalPdfBytes += page.jpeg.length;
        if (totalPdfBytes > MAX_PDF_BYTES) {
          throw new Error(
            `PDF:en blir större än ${formatBytes(
              MAX_PDF_BYTES,
            )}. Ta bort några bilder eller välj mindre bilder och försök igen.`,
          );
        }
        pages.push(page);
        // Yield between images so the progress text can update on mobile.
        await new Promise((resolve) => window.setTimeout(resolve, 0));
      }

      if (!mountedRef.current || runIdRef.current !== runId) return;
      setProgress({ done: snapshot.length, total: snapshot.length });
      const blob = buildImagePdf(pages, `${baseName}.pdf`);
      if (!mountedRef.current || runIdRef.current !== runId) return;
      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setResult({
        url,
        name: `${baseName}.pdf`,
        size: blob.size,
        pages: pages.length,
      });

      const link = document.createElement("a");
      link.href = url;
      link.download = `${baseName}.pdf`;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setAnnouncement(
        `PDF skapad med ${
          pages.length === 1 ? "1 sida" : `${pages.length} sidor`
        }. Nedladdningen startade.`,
      );
    } catch (error) {
      if (mountedRef.current) {
        setIssues([
          error instanceof Error
            ? error.message
            : "PDF:en kunde inte skapas. Försök igen.",
        ]);
        setAnnouncement("PDF:en kunde inte skapas.");
      }
    } finally {
      if (mountedRef.current) {
        setIsBuilding(false);
        setProgress(null);
      }
    }
  };

  const activeStep = result ? 3 : items.length > 0 ? 2 : 1;
  const totalSize = items.reduce((sum, item) => sum + item.size, 0);
  const pageCountLabel =
    items.length === 1 ? "1 bild · 1 sida" : `${items.length} bilder · ${items.length} sidor`;
  const busyLabel = isBuilding
    ? progress && progress.done < progress.total
      ? `Bearbetar bild ${progress.done + 1} av ${progress.total}…`
      : "Skapar PDF-filen…"
    : "Skapa och ladda ned PDF";

  return (
    <div className="pdf-tool">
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

      {/* Step 1 */}
      <section className="pdf-panel" aria-labelledby="pdf-step-choose">
        <div className="pdf-panel__head">
          <h2 id="pdf-step-choose" className="pdf-panel__title">
            <span className="pdf-panel__num" aria-hidden="true">
              1
            </span>
            Välj bilder
          </h2>
          <p className="pdf-panel__hint">
            Du kan välja flera bilder samtidigt.
          </p>
        </div>

        <div
          className={`pdf-picker${isDragging ? " is-dragging" : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            id="pdf-image-input"
            type="file"
            multiple
            accept={ACCEPT_INPUT}
            className="pdf-file-input"
            onChange={handleInputChange}
            disabled={isAdding || isBuilding}
          />
          <label
            htmlFor="pdf-image-input"
            className="pdf-add-btn"
            aria-disabled={isAdding || isBuilding}
          >
            <PlusIcon />
            {isAdding
              ? "Läser bilder…"
              : items.length > 0
                ? "Lägg till fler bilder"
                : "Välj bilder"}
          </label>
          <div>
            <p id="pdf-picker-help" className="pdf-picker__help">
              Dra och släpp bilder här, eller välj dem från din enhet.
            </p>
            <p className="pdf-picker__limits">
              {ACCEPTED_FORMAT_LABEL} · högst 25 MB per bild · högst {MAX_FILES}{" "}
              bilder · högst {formatBytes(MAX_TOTAL_INPUT_BYTES)} totalt
            </p>
          </div>
        </div>

        {issues.length > 0 && (
          <div className="pdf-errors" role="alert">
            <div className="pdf-errors__body">
              <p className="pdf-errors__title">
                {issues.length === 1
                  ? "Filen kunde inte läggas till"
                  : `${issues.length} filer kunde inte läggas till`}
              </p>
              <ul>
                {issues.map((issue, index) => (
                  <li key={`${issue}-${index}`}>{issue}</li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              className="pdf-errors__close"
              onClick={() => setIssues([])}
            >
              Stäng
            </button>
          </div>
        )}
      </section>

      {/* Step 2 */}
      <section className="pdf-panel" aria-labelledby="pdf-step-arrange">
        <div className="pdf-panel__head">
          <h2 id="pdf-step-arrange" className="pdf-panel__title">
            <span className="pdf-panel__num" aria-hidden="true">
              2
            </span>
            Ordra
          </h2>
          <p className="pdf-panel__hint">
            Ordningen i listan blir sidordningen i PDF:en.
          </p>
        </div>

        {items.length === 0 ? (
          <p className="pdf-empty">
            Bilderna du väljer visas här med tydliga sidnummer.
          </p>
        ) : (
          <>
            <ol
              id="pdf-image-list"
              className="pdf-list"
              aria-label="Bildordning"
              tabIndex={-1}
            >
              {items.map((item, index) => (
                <li key={item.id} className="pdf-item">
                  <div className="pdf-item__thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {item.thumbnail ? <img src={item.thumbnail} alt="" /> : null}
                    <span className="pdf-item__page" aria-hidden="true">
                      {index + 1}
                    </span>
                  </div>
                  <div className="pdf-item__info">
                    <p className="pdf-item__order">
                      Sida {index + 1} av {items.length}
                    </p>
                    <p className="pdf-item__name" title={item.name}>
                      {item.name}
                    </p>
                    <p className="pdf-item__meta">
                      {item.width} × {item.height} px · {formatBytes(item.size)}
                    </p>
                  </div>
                  <div className="pdf-item__actions">
                    <button
                      type="button"
                      className="pdf-move-btn"
                      data-move-id={item.id}
                      data-move-dir="up"
                      onClick={() => moveItem(index, -1)}
                      disabled={index === 0 || isBuilding || isAdding}
                      aria-label={`Flytta ${item.name} upp till sida ${index}`}
                      title="Flytta upp"
                    >
                      <ArrowIcon direction="up" />
                      Upp
                    </button>
                    <button
                      type="button"
                      className="pdf-move-btn"
                      data-move-id={item.id}
                      data-move-dir="down"
                      onClick={() => moveItem(index, 1)}
                      disabled={index === items.length - 1 || isBuilding || isAdding}
                      aria-label={`Flytta ${item.name} ned till sida ${
                        index + 2
                      }`}
                      title="Flytta ned"
                    >
                      <ArrowIcon direction="down" />
                      Ner
                    </button>
                    <button
                      type="button"
                      className="pdf-remove-btn"
                      data-remove-id={item.id}
                      onClick={() => removeItem(index)}
                      disabled={isBuilding || isAdding}
                      aria-label={`Ta bort ${item.name}`}
                    >
                      Ta bort
                    </button>
                  </div>
                </li>
              ))}
            </ol>

            <div className="pdf-toolbar">
              <p className="pdf-summary">
                {pageCountLabel} · {formatBytes(totalSize)} totalt
              </p>
              <button
                type="button"
                className="pdf-text-btn"
                onClick={clearAll}
                disabled={isBuilding || isAdding}
              >
                Rensa alla
              </button>
            </div>
          </>
        )}
      </section>

      {/* Step 3 */}
      <section className="pdf-panel" aria-labelledby="pdf-step-create">
        <div className="pdf-panel__head">
          <h2 id="pdf-step-create" className="pdf-panel__title">
            <span className="pdf-panel__num" aria-hidden="true">
              3
            </span>
            Skapa PDF
          </h2>
          <p className="pdf-panel__hint">
            En bild per sida. Proportionerna behålls.
          </p>
        </div>

        <div className="pdf-options">
          <label htmlFor="pdf-file-name">Filnamn</label>
          <div className="pdf-filename">
            <input
              id="pdf-file-name"
              type="text"
              value={fileName}
              onChange={handleFileNameChange}
              maxLength={80}
              autoComplete="off"
              spellCheck={false}
              disabled={isBuilding}
            />
            <span aria-hidden="true">.pdf</span>
          </div>
        </div>

        <div className="pdf-create-row">
          <button
            type="button"
            className="pdf-create-btn"
            onClick={() => {
              void createPdf();
            }}
            disabled={items.length === 0 || isBuilding || isAdding}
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
                  d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14"
                />
              </svg>
            )}
            {busyLabel}
          </button>
          <p className="pdf-create-note">
            {items.length === 0
              ? "Lägg till minst en bild först."
              : `${pageCountLabel} · A4-sidor · bilder skalas ned till högst ${MAX_EDGE} px · proportionerna behålls.`}
          </p>
        </div>

        {result && (
          <div className="pdf-result">
            <div>
              <p className="pdf-result__title">PDF:en är klar</p>
              <p className="pdf-result__meta">
                {result.name} ·{" "}
                {result.pages === 1 ? "1 sida" : `${result.pages} sidor`} ·{" "}
                {formatBytes(result.size)}
              </p>
            </div>
            <a
              className="pdf-download-btn"
              href={result.url}
              download={result.name}
            >
              Ladda ned PDF
            </a>
          </div>
        )}

        <p className="pdf-note">
          Bilderna bearbetas bara i din webbläsare och skickas inte till någon
          server. Inget sparas när du stänger sidan. En PDF får bli högst{" "}
          {formatBytes(MAX_PDF_BYTES)}. Om nedladdningen inte startar
          automatiskt kan du använda knappen Ladda ned PDF.
        </p>
      </section>
    </div>
  );
}
