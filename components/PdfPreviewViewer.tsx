"use client";

import { useEffect, useRef, useState } from "react";
import type {
  PDFDocumentProxy,
  PDFPageProxy,
  RenderTask,
} from "pdfjs-dist";
import { loadPdfJs } from "@/lib/pdfjs";

type Props = {
  url: string;
  name: string;
  pages: number;
  stale: boolean;
  onUpdate: () => void;
  updateDisabled?: boolean;
  staleTitle?: string;
  staleText?: string;
};

const ZOOM_LEVELS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];

function releaseCanvas(canvas: HTMLCanvasElement | null) {
  if (!canvas) return;
  canvas.width = 0;
  canvas.height = 0;
  canvas.style.width = "0px";
  canvas.style.height = "0px";
}

function errorName(error: unknown) {
  if (error && typeof error === "object" && "name" in error) {
    return String((error as { name?: unknown }).name || "");
  }
  return "";
}

export default function PdfPreviewViewer({
  url,
  name,
  pages,
  stale,
  onUpdate,
  updateDisabled = false,
  staleTitle = "Förhandsvisningen är inaktuell",
  staleText = "Bildlistan eller filnamnet ändrades efter att förhandsvisningen skapades. Uppdatera förhandsvisningen innan du laddar ned.",
}: Props) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(pages);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [error, setError] = useState("");
  const [pageLabel, setPageLabel] = useState("A4");
  const [fitTick, setFitTick] = useState(0);
  const [loadRetry, setLoadRetry] = useState(0);
  const [renderRetry, setRenderRetry] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadingTaskRef = useRef<ReturnType<
    Awaited<ReturnType<typeof loadPdfJs>>["getDocument"]
  > | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const renderIdRef = useRef(0);

  // Load the PDF document once per preview URL. Destroy it on change/unmount.
  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;

    (async () => {
      try {
        const pdfjs = await loadPdfJs();
        if (cancelled) return;
        const task = pdfjs.getDocument({ url, isEvalSupported: false });
        loadingTaskRef.current = task;
        const loaded = await task.promise;
        if (cancelled) {
          void loaded.destroy().catch(() => undefined);
          return;
        }
        setNumPages(loaded.numPages);
        setDoc(loaded);
      } catch (loadError) {
        if (cancelled || errorName(loadError) === "RenderingCancelledException") {
          return;
        }
        setStatus("error");
        setError(
          "Förhandsvisningen kunde inte visas. PDF:en finns kvar och du kan försöka igen.",
        );
      }
    })();

    return () => {
      cancelled = true;
      renderIdRef.current += 1;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
      releaseCanvas(canvas);
      const task = loadingTaskRef.current;
      loadingTaskRef.current = null;
      if (task) {
        void task.destroy().catch(() => undefined);
      }
    };
  }, [url, pages, loadRetry]);

  // Render only the current page. Cancel and release the old canvas on change.
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    const renderId = renderIdRef.current + 1;
    renderIdRef.current = renderId;
    let page: PDFPageProxy | null = null;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const run = async () => {
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
      const stage = stageRef.current;
      if (!stage) return;
      setStatus("loading");
      setError("");
      try {
        page = await doc.getPage(pageNumber);
        if (cancelled || renderId !== renderIdRef.current) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const availableWidth = Math.max(160, stage.clientWidth - 24);
        const availableHeight = Math.max(160, stage.clientHeight - 24);
        const fit = Math.min(
          availableWidth / baseViewport.width,
          availableHeight / baseViewport.height,
        );
        const cssScale = fit * zoom;
        const cssWidth = Math.max(1, Math.round(baseViewport.width * cssScale));
        const cssHeight = Math.max(
          1,
          Math.round(baseViewport.height * cssScale),
        );
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: cssScale * dpr });

        canvas.width = Math.max(1, Math.round(cssWidth * dpr));
        canvas.height = Math.max(1, Math.round(cssHeight * dpr));
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${cssHeight}px`;
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error("Canvas saknas.");

        const task = page.render({
          canvasContext: context,
          viewport,
          background: "#ffffff",
        });
        renderTaskRef.current = task;
        await task.promise;
        if (cancelled || renderId !== renderIdRef.current) return;
        renderTaskRef.current = null;
        setPageLabel(
          baseViewport.width > baseViewport.height
            ? "A4 liggande"
            : "A4 stående",
        );
        setStatus("ready");
      } catch (renderError) {
        if (
          cancelled ||
          renderId !== renderIdRef.current ||
          errorName(renderError) === "RenderingCancelledException"
        ) {
          return;
        }
        setStatus("error");
        setError("Sidan kunde inte visas. Försök igen.");
      } finally {
        page?.cleanup();
      }
    };

    void run();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
      releaseCanvas(canvas);
    };
  }, [doc, pageNumber, zoom, fitTick, renderRetry]);

  // Re-fit the page when the stage changes size (rotation, window resize).
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === "undefined") return;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setFitTick((tick) => tick + 1));
    });
    observer.observe(stage);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const zoomIndex = ZOOM_LEVELS.findIndex(
    (level) => Math.abs(level - zoom) < 0.001,
  );
  const currentZoomIndex = zoomIndex < 0 ? 2 : zoomIndex;
  const canZoomOut = status === "ready" && currentZoomIndex > 0;
  const canZoomIn =
    status === "ready" && currentZoomIndex < ZOOM_LEVELS.length - 1;

  const zoomOut = () => {
    if (!canZoomOut) return;
    setZoom(ZOOM_LEVELS[currentZoomIndex - 1]);
  };
  const zoomIn = () => {
    if (!canZoomIn) return;
    setZoom(ZOOM_LEVELS[currentZoomIndex + 1]);
  };
  const retry = () => {
    if (doc) {
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
      releaseCanvas(canvasRef.current);
      setStatus("loading");
      setError("");
      setRenderRetry((tick) => tick + 1);
    } else {
      setDoc(null);
      setNumPages(pages);
      setPageNumber(1);
      setZoom(1);
      setPageLabel("A4");
      setStatus("loading");
      setError("");
      setLoadRetry((tick) => tick + 1);
    }
  };

  return (
    <div
      className={`pdf-viewer${stale ? " is-stale" : ""}`}
      data-status={status}
    >
      {stale && (
        <div className="pdf-stale" role="status">
          <div>
            <p className="pdf-stale__title">{staleTitle}</p>
            <p className="pdf-stale__text">{staleText}</p>
          </div>
          <button
            type="button"
            className="pdf-stale__update"
            onClick={onUpdate}
            disabled={updateDisabled}
          >
            Uppdatera förhandsvisning
          </button>
        </div>
      )}

      <div className="pdf-viewer__toolbar">
        <div className="pdf-viewer__group" role="group" aria-label="Sidnavigering">
          <button
            type="button"
            className="pdf-viewer__btn pdf-page-prev"
            onClick={() => setPageNumber((current) => Math.max(1, current - 1))}
            disabled={status !== "ready" || pageNumber <= 1}
          >
            Föregående
          </button>
          <p className="pdf-page-status" aria-live="polite">
            Sida {pageNumber} av {numPages}
          </p>
          <button
            type="button"
            className="pdf-viewer__btn pdf-page-next"
            onClick={() =>
              setPageNumber((current) => Math.min(numPages, current + 1))
            }
            disabled={status !== "ready" || pageNumber >= numPages}
          >
            Nästa
          </button>
        </div>

        <div className="pdf-viewer__group" role="group" aria-label="Zoom">
          <button
            type="button"
            className="pdf-viewer__btn pdf-zoom-out"
            onClick={zoomOut}
            disabled={!canZoomOut}
            aria-label="Zooma ut"
            title="Zooma ut"
          >
            −
          </button>
          <span className="pdf-zoom-level" aria-live="polite">
            {Math.round(zoom * 100)} %
          </span>
          <button
            type="button"
            className="pdf-viewer__btn pdf-zoom-in"
            onClick={zoomIn}
            disabled={!canZoomIn}
            aria-label="Zooma in"
            title="Zooma in"
          >
            +
          </button>
          <button
            type="button"
            className="pdf-viewer__btn pdf-fit-btn"
            onClick={() => setZoom(1)}
            disabled={status !== "ready"}
            aria-pressed={zoom === 1}
          >
            Anpassa
          </button>
        </div>
      </div>

      <p className="pdf-viewer__meta">
        {pageLabel} · {Math.round(zoom * 100)} % av anpassad storlek
      </p>

      <div className="pdf-viewer__frame">
        <div ref={stageRef} className="pdf-viewer__stage">
          <canvas
            ref={canvasRef}
            className="pdf-viewer__canvas"
            role="img"
            aria-label={`Förhandsvisning av ${name}, sida ${pageNumber} av ${numPages}`}
          />
        </div>

        {status === "loading" && (
          <div className="pdf-viewer__overlay" role="status" aria-live="polite">
            <span className="pdf-spinner" aria-hidden="true" />
            <span>
              {doc
                ? `Ritar sida ${pageNumber} av ${numPages}…`
                : "Laddar förhandsvisning…"}
            </span>
          </div>
        )}

        {status === "error" && (
          <div
            className="pdf-viewer__overlay pdf-viewer__overlay--error"
            role="alert"
          >
            <p>{error || "Förhandsvisningen kunde inte visas."}</p>
            <button type="button" className="pdf-viewer__btn" onClick={retry}>
              Försök igen
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
