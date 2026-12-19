"""One-off capture for portfolio images. Does not modify JARVIS or PDF Converter source."""
from __future__ import annotations

import os
import re
import sys
import tempfile
import time
import urllib.parse
import urllib.request
from http.cookiejar import CookieJar
from pathlib import Path

from PIL import Image, ImageDraw, ImageGrab
import pypdfium2 as pdfium

REPO = Path(__file__).resolve().parents[1]
PUBLIC = REPO / "public" / "projects"
PDF_APP_DIR = Path(r"c:\Users\Sami\Desktop\PDF Converter")
JARVIS_ROOT = Path(r"c:\Users\Sami\Desktop\JARVIS")
FIXTURE_DIR = Path(
    r"c:\Users\Sami\Desktop\JARVIS-receipt-win2\testdata\receipt_acceptance"
)


def optimize_png(path: Path, max_width: int | None = 1600) -> tuple[int, int]:
    with Image.open(path) as img:
        w, h = img.size
        if max_width and w > max_width:
            ratio = max_width / w
            img = img.resize((max_width, int(h * ratio)), Image.Resampling.LANCZOS)
            w, h = img.size
        img.save(path, format="PNG", optimize=True)
    return w, h


def make_demo_images(folder: Path) -> list[Path]:
    folder.mkdir(parents=True, exist_ok=True)
    samples: list[Path] = []
    copies = [
        ("exempel-notering-1.png", "Exempel 1", "#f4f1ea"),
        ("exempel-notering-2.png", "Exempel 2", "#e9eef8"),
        ("exempel-notering-3.png", "Exempel 3", "#f8f4e8"),
    ]
    for filename, title, bg in copies:
        target = folder / filename
        if FIXTURE_DIR.is_dir():
            fixture = FIXTURE_DIR / "01_tydlig.png"
            if fixture.is_file():
                with Image.open(fixture) as src:
                    img = src.convert("RGB").copy()
                    draw = ImageDraw.Draw(img)
                    draw.rectangle([20, 20, img.width - 20, 120], fill=bg)
                    draw.text((36, 48), title, fill="#111111")
                    draw.text((36, 78), "Demodata för portfolio", fill="#555555")
                    img.save(target)
                    samples.append(target)
                    continue
        img = Image.new("RGB", (720, 1000), bg)
        draw = ImageDraw.Draw(img)
        draw.rectangle([40, 40, 680, 220], outline="#333333", width=2)
        draw.text((60, 80), title, fill="#111111")
        draw.text((60, 130), "Demodata för portfolio", fill="#555555")
        img.save(target)
        samples.append(target)
    return samples


def capture_pdf_app() -> dict[str, tuple[Path, int, int]]:
    sys.path.insert(0, str(PDF_APP_DIR))
    from tkinterdnd2 import TkinterDnD

    from app import ImageToPdfConverterApp  # noqa: PLC0415

    out: dict[str, tuple[Path, int, int]] = {}
    work = Path(tempfile.mkdtemp(prefix="portfolio-pdf-demo-"))
    sample_paths = make_demo_images(work)
    pdf_out = work / "portfolio-exempel.pdf"

    root = TkinterDnD.Tk()
    app = ImageToPdfConverterApp(root)
    app._add_files([str(p) for p in sample_paths])
    root.update_idletasks()
    root.update()

    def grab_window(tag: str, filename: str) -> None:
        root.update_idletasks()
        x = root.winfo_rootx()
        y = root.winfo_rooty()
        w = root.winfo_width()
        h = root.winfo_height()
        shot = ImageGrab.grab((x, y, x + w, y + h))
        dest = PUBLIC / "apps" / filename
        dest.parent.mkdir(parents=True, exist_ok=True)
        shot.save(dest)
        out[tag] = (dest, *optimize_png(dest, max_width=1800))

            grab_window("main", "pdf-main-v2.png")

    total_steps = app._compute_convert_work_total(list(app.selected_files))
    app._convert_worker(str(pdf_out), total_steps, list(app.selected_files))
    for _ in range(80):
        if pdf_out.is_file():
            break
        time.sleep(0.05)
    root.update()

    if pdf_out.is_file():
        pdf = pdfium.PdfDocument(str(pdf_out))
        page = pdf[0]
        bitmap = page.render(scale=2)
        pil = bitmap.to_pil()
        preview_path = PUBLIC / "apps" / "pdf-export-preview-v2.png"
        pil.save(preview_path)
        out["export"] = (preview_path, *optimize_png(preview_path, max_width=1200))
        pdf.close()

    app.show_view("about")
    root.update_idletasks()
    root.update()
            grab_window("about", "pdf-about-v2.png")
    root.destroy()
    return out


def _http_opener():
    return urllib.request.build_opener(
        urllib.request.ProxyHandler({}),
        urllib.request.HTTPCookieProcessor(CookieJar()),
    )


def capture_jarvis_overview() -> tuple[Path, int, int] | None:
    if not JARVIS_ROOT.is_dir():
        return None

    sys.path.insert(0, str(JARVIS_ROOT))
    import jarvis  # noqa: PLC0415
    import jarvis_review  # noqa: PLC0415

    data_dir = Path(tempfile.mkdtemp(prefix="portfolio-jarvis-shot-"))
    inbox = data_dir / "inbox"
    inbox.mkdir()
    (inbox / "exempel.pdf").write_bytes(b"%PDF-1.4 demo")

    prev_data = jarvis.DATA_DIR
    prev_db = jarvis.DB_PATH
    prev_log = jarvis.LOG_PATH
    prev_pid = jarvis.PID_PATH
    prev_reports = jarvis.REPORTS_DIR
    prev_workspace = jarvis.WORKSPACE_DIR

    jarvis.DATA_DIR = data_dir
    jarvis.DB_PATH = data_dir / "jarvis.db"
    jarvis.LOG_PATH = data_dir / "worker.log"
    jarvis.PID_PATH = data_dir / "worker.pid"
    jarvis.REPORTS_DIR = data_dir / "reports"
    jarvis.WORKSPACE_DIR = data_dir / "workspace"

    password = "portfolio-screenshot-demo"
    os.environ[jarvis.INBOX_DIR_ENV] = str(inbox)
    os.environ[jarvis_review.PASSWORD_ENV] = password
    os.environ[jarvis_review.PORT_ENV] = "0"
    os.environ.pop("JARVIS_NTFY_URL", None)

    server = None
    try:
        saved = jarvis.approve_saved_goal(
            "portfolio-demo",
            "Sortera exempelkvitton",
            [{"action": "pdf_sort"}],
        )
        task_id = int(saved["steps"][0]["href"].rsplit("/", 1)[-1])
        with jarvis.connect() as conn:
            jarvis.enqueue_inbox_inventory_task(conn)
            conn.execute(
                "UPDATE tasks SET status='running' WHERE id=?",
                (task_id,),
            )
        jarvis.run_pdf_sort_preview(task_id, str(inbox))

        start = jarvis.parse_local_due("2099-06-01", "09:00")
        jarvis.approve_saved_goal(
            "portfolio-schedule",
            "Planerat exempeluppdrag",
            [{"action": "inbox_inventory"}],
            starts_at=start,
        )

        server = jarvis_review.start_review_server()
        if server is None:
            return None
        port = int(server.httpd.server_address[1])
        base = f"http://127.0.0.1:{port}"
        from playwright.sync_api import sync_playwright  # noqa: PLC0415

        dest = PUBLIC / "garvis" / "overview.png"
        dest.parent.mkdir(parents=True, exist_ok=True)
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="msedge", headless=True)
            page = browser.new_page(viewport={"width": 1280, "height": 900})
            page.goto(f"{base}/oversikt", wait_until="networkidle")
            page.locator('input[name="password"]').fill(password)
            page.locator('button[type="submit"]').click()
            page.wait_for_selector("h1", timeout=10000)
            if "Översikt" not in page.locator("h1").inner_text():
                raise RuntimeError("JARVIS login for overview screenshot failed")
            body = page.content()
            if re.search(
                r"deluxe|gmail|@\w+\.\w+",
                body,
                flags=re.IGNORECASE,
            ):
                raise RuntimeError("Sensitive text detected in JARVIS screenshot HTML")
            page.screenshot(path=str(dest), full_page=True)
            browser.close()
        return dest, *optimize_png(dest, max_width=1400)
    finally:
        jarvis_review.stop_review_server(server)
        jarvis.DATA_DIR = prev_data
        jarvis.DB_PATH = prev_db
        jarvis.LOG_PATH = prev_log
        jarvis.PID_PATH = prev_pid
        jarvis.REPORTS_DIR = prev_reports
        jarvis.WORKSPACE_DIR = prev_workspace
        for key in (jarvis.INBOX_DIR_ENV, jarvis_review.PASSWORD_ENV, jarvis_review.PORT_ENV):
            os.environ.pop(key, None)


def crop_card_preview(
    src: Path, dest: Path, top_ratio: float = 0.0, height_ratio: float = 0.62
) -> tuple[int, int]:
    with Image.open(src) as img:
        w, h = img.size
        top = int(h * top_ratio)
        bottom = int(h * (top_ratio + height_ratio))
        cropped = img.crop((0, top, w, min(bottom, h)))
        cropped.save(dest, format="PNG", optimize=True)
        return cropped.size


def main() -> None:
    print("Capturing Bild till PDF…")
    pdf_assets = capture_pdf_app()
    for key, (path, w, h) in pdf_assets.items():
        print(f"  {key}: {path} ({w}x{h})")

    print("Capturing JARVIS overview…")
    garvis = capture_jarvis_overview()
    if garvis:
        path, w, h = garvis
        print(f"  overview: {path} ({w}x{h})")
        card = PUBLIC / "garvis" / "overview-card.png"
        crop_card_preview(path, card, top_ratio=0.02, height_ratio=0.72)
        print(f"  card crop: {card}")
    else:
        print("  skipped (JARVIS not available)")


if __name__ == "__main__":
    main()