/**
 * Local, browser-only helpers for the Bild till PDF tool.
 * Nothing here uploads or stores images: files are decoded in the page,
 * encoded to JPEG on a canvas and assembled into a PDF in memory.
 */

export const PDF_TOOL_PATH = "/verktyg/bild-till-pdf";

export const ACCEPTED_FORMAT_LABEL = "JPG, PNG, WebP eller BMP";
export const MAX_FILE_BYTES = 25 * 1024 * 1024;
export const MAX_FILES = 50;
export const MAX_TOTAL_INPUT_BYTES = 150 * 1024 * 1024;
export const MAX_PDF_BYTES = 60 * 1024 * 1024;
export const MAX_EDGE = 2560;
export const MAX_PIXELS = 50_000_000;
export const THUMBNAIL_EDGE = 192;
export const A4_PORTRAIT_WIDTH = 595.28;
export const A4_PORTRAIT_HEIGHT = 841.89;
export const A4_LANDSCAPE_WIDTH = 841.89;
export const A4_LANDSCAPE_HEIGHT = 595.28;
export const PAGE_MARGIN = 24;
export const JPEG_QUALITY = 0.9;

export const ACCEPT_INPUT =
  "image/jpeg,image/png,image/webp,image/bmp,.jpg,.jpeg,.png,.webp,.bmp";

const EXTENSION_RE = /\.(jpe?g|png|webp|bmp)$/i;
const MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/png",
  "image/webp",
  "image/bmp",
  "image/x-bmp",
  "image/x-ms-bmp",
]);

export type ImageInfo = {
  width: number;
  height: number;
  /** Small preview as a data URL, so the list never holds full-size images. */
  thumbnail: string;
};

export type PdfPageImage = {
  jpeg: Uint8Array;
  width: number;
  height: number;
};

export function isAcceptedImageFile(file: File) {
  const mime = (file.type || "").toLowerCase();
  if (MIME_TYPES.has(mime)) return true;
  if (!mime || mime === "application/octet-stream") {
    return EXTENSION_RE.test(file.name);
  }
  return false;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} kB`;
  }
  const mb = bytes / (1024 * 1024);
  const fixed = mb.toFixed(mb >= 10 ? 0 : 1).replace(".", ",");
  return `${fixed} MB`;
}

export function validateImageFile(file: File): string | null {
  if (!isAcceptedImageFile(file)) {
    return `${file.name}: Filformatet stöds inte. Välj en JPG-, PNG-, WebP- eller BMP-bild.`;
  }
  if (file.size === 0) {
    return `${file.name}: Filen är tom och kan inte läsas.`;
  }
  if (file.size > MAX_FILE_BYTES) {
    return `${file.name}: Filen är ${formatBytes(file.size)}. Högst 25 MB per bild stöds.`;
  }
  return null;
}

export function sanitizePdfBaseName(value: string) {
  const base = value
    .replace(/\.pdf$/i, "")
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 80)
    .trim();
  return base || "bilder-till-pdf";
}

type SourceHandle = {
  width: number;
  height: number;
  draw: (
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
  ) => void;
  close: () => void;
};

const DECODE_ERROR =
  "Bilden kunde inte läsas. Kontrollera att filen är en giltig bild.";

function pixelLimitError(width: number, height: number) {
  return `Bilden är för stor att bearbeta (${width} × ${height} punkter). Högst ${
    MAX_PIXELS / 1_000_000
  } megapixlar stöds.`;
}

function releaseCanvas(canvas: HTMLCanvasElement | null) {
  if (!canvas) return;
  canvas.width = 0;
  canvas.height = 0;
}

async function loadSource(file: File): Promise<SourceHandle> {
  if (typeof createImageBitmap === "function") {
    try {
      let bitmap: ImageBitmap;
      try {
        bitmap = await createImageBitmap(file, {
          imageOrientation: "from-image",
        });
      } catch {
        bitmap = await createImageBitmap(file);
      }
      if (bitmap.width > 0 && bitmap.height > 0) {
        return {
          width: bitmap.width,
          height: bitmap.height,
          draw: (context, width, height) => {
            context.drawImage(bitmap, 0, 0, width, height);
          },
          close: () => bitmap.close(),
        };
      }
      bitmap.close();
    } catch {
      // Fall through to the image element path below.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const image = new window.Image();
    image.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error(DECODE_ERROR));
      image.src = url;
    });
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error(DECODE_ERROR);
    }
    return {
      width: image.naturalWidth,
      height: image.naturalHeight,
      draw: (context, width, height) => {
        context.drawImage(image, 0, 0, width, height);
      },
      close: () => URL.revokeObjectURL(url),
    };
  } catch {
    URL.revokeObjectURL(url);
    throw new Error(DECODE_ERROR);
  }
}

export async function inspectImageFile(file: File): Promise<ImageInfo> {
  const handle = await loadSource(file);
  let canvas: HTMLCanvasElement | null = null;
  try {
    if (handle.width * handle.height > MAX_PIXELS) {
      throw new Error(pixelLimitError(handle.width, handle.height));
    }

    // Render a tiny preview instead of keeping the full-size file in an
    // object URL. A long list then holds only small thumbnails in memory.
    const scale = Math.min(
      1,
      THUMBNAIL_EDGE / Math.max(handle.width, handle.height),
    );
    const width = Math.max(1, Math.round(handle.width * scale));
    const height = Math.max(1, Math.round(handle.height * scale));
    let thumbnail = "";
    canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (context) {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      handle.draw(context, width, height);
      thumbnail = canvas.toDataURL("image/jpeg", 0.78);
    }
    return { width: handle.width, height: handle.height, thumbnail };
  } finally {
    releaseCanvas(canvas);
    handle.close();
  }
}

export async function prepareImageForPdf(file: File): Promise<PdfPageImage> {
  const handle = await loadSource(file);
  let canvas: HTMLCanvasElement | null = null;
  try {
    if (handle.width * handle.height > MAX_PIXELS) {
      throw new Error(pixelLimitError(handle.width, handle.height));
    }

    const scale = Math.min(1, MAX_EDGE / Math.max(handle.width, handle.height));
    const width = Math.max(1, Math.round(handle.width * scale));
    const height = Math.max(1, Math.round(handle.height * scale));

    const outputCanvas = document.createElement("canvas");
    canvas = outputCanvas;
    outputCanvas.width = width;
    outputCanvas.height = height;
    const context = outputCanvas.getContext("2d");
    if (!context) {
      throw new Error("Webbläsaren kunde inte bearbeta bilden.");
    }

    // White page behind transparent images (PNG/WebP with alpha).
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.imageSmoothingEnabled = true;
    // Low-quality bilinear scaling is much faster than "high" on phones.
    // For large reductions we scale in two steps so fine details stay smooth.
    context.imageSmoothingQuality = "low";
    if (scale < 1) {
      const midFactor = Math.min(1.5, Math.sqrt(handle.width / width));
      const midWidth = Math.max(width, Math.round(width * midFactor));
      const midHeight = Math.max(height, Math.round(height * midFactor));
      const midCanvas = document.createElement("canvas");
      midCanvas.width = midWidth;
      midCanvas.height = midHeight;
      try {
        const midContext = midCanvas.getContext("2d");
        if (!midContext) {
          throw new Error("Webbläsaren kunde inte bearbeta bilden.");
        }
        // White behind transparent areas before the first scaling step.
        midContext.fillStyle = "#ffffff";
        midContext.fillRect(0, 0, midWidth, midHeight);
        midContext.imageSmoothingEnabled = true;
        midContext.imageSmoothingQuality = "low";
        handle.draw(midContext, midWidth, midHeight);
        context.drawImage(midCanvas, 0, 0, width, height);
      } finally {
        releaseCanvas(midCanvas);
      }
    } else {
      handle.draw(context, width, height);
    }

    const blob = await new Promise<Blob | null>((resolve) => {
      outputCanvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY);
    });
    if (!blob) {
      throw new Error("Bilden kunde inte omvandlas. Försök med en mindre bild.");
    }

    const jpeg = new Uint8Array(await blob.arrayBuffer());
    return { jpeg, width, height };
  } finally {
    releaseCanvas(canvas);
    handle.close();
  }
}

function pdfNumber(value: number) {
  return (Math.round(value * 100) / 100).toString();
}

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

function utf16HexString(text: string) {
  let hex = "FEFF";
  for (let index = 0; index < text.length; index += 1) {
    hex += text.charCodeAt(index).toString(16).padStart(4, "0").toUpperCase();
  }
  return `<${hex}>`;
}

function pdfDate(date: Date) {
  return `D:${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(
    date.getDate(),
  )}${pad2(date.getHours())}${pad2(date.getMinutes())}${pad2(
    date.getSeconds(),
  )}`;
}

/**
 * Builds a real PDF 1.4 file with one image per page.
 * Every page is A4 in the image orientation, and the image is centered inside
 * a small margin with its aspect ratio preserved. JPEG bytes are embedded
 * directly with /DCTDecode, so no external library is needed.
 */
export function buildImagePdf(pages: PdfPageImage[], title: string): Blob {
  if (pages.length === 0) {
    throw new Error("Inga bilder att skapa PDF av.");
  }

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
  // Binary comment so tools treat the file as binary.
  push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  const pageCount = pages.length;
  const firstPageId = 3;
  const pageIds = pages.map((_, index) => firstPageId + index * 3);

  startObject(1);
  push("<< /Type /Catalog /Pages 2 0 R >>\n");
  endObject();

  startObject(2);
  push(
    `<< /Type /Pages /Kids [${pageIds
      .map((id) => `${id} 0 R`)
      .join(" ")}] /Count ${pageCount} >>\n`,
  );
  endObject();

  pages.forEach((page, index) => {
    const pageId = firstPageId + index * 3;
    const contentId = pageId + 1;
    const imageId = pageId + 2;
    const imageName = `Im${index + 1}`;

    const landscape = page.width > page.height;
    const pageWidth = landscape ? A4_LANDSCAPE_WIDTH : A4_PORTRAIT_WIDTH;
    const pageHeight = landscape ? A4_LANDSCAPE_HEIGHT : A4_PORTRAIT_HEIGHT;

    const availableWidth = pageWidth - PAGE_MARGIN * 2;
    const availableHeight = pageHeight - PAGE_MARGIN * 2;
    const scale = Math.min(
      availableWidth / page.width,
      availableHeight / page.height,
    );
    const drawWidth = page.width * scale;
    const drawHeight = page.height * scale;
    const offsetX = (pageWidth - drawWidth) / 2;
    const offsetY = (pageHeight - drawHeight) / 2;

    const content =
      `q\n${pdfNumber(drawWidth)} 0 0 ${pdfNumber(drawHeight)} ` +
      `${pdfNumber(offsetX)} ${pdfNumber(offsetY)} cm\n` +
      `/${imageName} Do\nQ\n`;
    const contentBytes = encoder.encode(content);

    startObject(pageId);
    push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfNumber(
        pageWidth,
      )} ${pdfNumber(pageHeight)}] ` +
        `/Resources << /XObject << /${imageName} ${imageId} 0 R >> >> ` +
        `/Contents ${contentId} 0 R >>\n`,
    );
    endObject();

    startObject(contentId);
    push(`<< /Length ${contentBytes.length} >>\nstream\n`);
    push(contentBytes);
    push("endstream\n");
    endObject();

    startObject(imageId);
    push(
      `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${
        page.height
      } ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode ` +
        `/Length ${page.jpeg.length} >>\nstream\n`,
    );
    push(page.jpeg);
    push("\nendstream\n");
    endObject();
  });

  const infoId = firstPageId + pageCount * 3;
  startObject(infoId);
  push(
    `<< /Title ${utf16HexString(title)} /Creator (Bild till PDF - samidev.se) ` +
      `/Producer (Bild till PDF - samidev.se) /CreationDate (${pdfDate(
        new Date(),
      )}) >>\n`,
  );
  endObject();

  const totalObjects = infoId;
  const xrefOffset = length;

  push(`xref\n0 ${totalObjects + 1}\n`);
  push("0000000000 65535 f \n");
  for (let id = 1; id <= totalObjects; id += 1) {
    push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  push(
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R /Info ${infoId} 0 R >>\n` +
      `startxref\n${xrefOffset}\n%%EOF\n`,
  );

  return new Blob(chunks, { type: "application/pdf" });
}
