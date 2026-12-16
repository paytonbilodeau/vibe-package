"""Optional headless smoke checks. Run after npm run build with Playwright and Pillow 10.1+."""

import argparse
import base64
import json
from pathlib import Path
import re
import subprocess
import tempfile
from urllib.request import urlopen

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "artifacts/vibe-package/index.html"
CLI = ["node", str(ROOT / "packages/server/dist/cli.js")]
TITLE = "How I Built a Free Greenhouse in 3 Days Without Tools"
URL = "http://127.0.0.1:4385"


def make_image(folder, name, width, height, background, color):
    image = Image.new("RGB", (width, height), background)
    draw = ImageDraw.Draw(image)
    size = min(width, height)
    draw.rounded_rectangle((25, 25, width - 25, height - 25), 40, outline=color, width=7)
    x, y, r = width / 2, height / 2, size * 0.31
    draw.ellipse((x - r, y - r, x + r, y + r), fill=color)
    draw.text((x, y), name, anchor="mm", font=ImageFont.load_default(size=int(size / 8)), fill=background)
    path = folder / (name + ".png")
    image.save(path)
    return path


def check_page(browser, width, height, files, shots, live=False):
    wide, tall, third = files
    errors = []
    page = browser.new_page(viewport={"width": width, "height": height})
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(6000)

    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    def capture(name):
        page.evaluate("window.scrollTo(0, 0)")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), name
        if shots:
            prefix = "live-" if live else ""
            page.screenshot(path=shots / f"{width}-{prefix}{name}.png", animations="disabled")

    page.goto(URL if live else HTML.as_uri())
    if live:
        page.wait_for_selector(".vp-compare-grid")
        button("Select variant B").click()
        page.get_by_label("Video title").fill(TITLE)
        page.wait_for_timeout(900)
        capture("compare")
    else:
        button("Choose images").wait_for()
        capture("landing")
        with page.expect_file_chooser() as picker:
            button("Choose images").click()
        picker.value.set_files(wide)
        page.get_by_label("Video title").fill(TITLE)
        page.get_by_label("Video format").select_option("shorts")
        with page.expect_file_chooser() as picker:
            button("Add cover").click()
        picker.value.set_files(tall)
        page.wait_for_selector(".vp-compare-grid")
        page.locator("main").evaluate("""(el, data) => {
          const transfer = new DataTransfer();
          const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
          transfer.items.add(new File([bytes], 'third.png', {type:'image/png'}));
          el.dispatchEvent(new DragEvent('drop', {bubbles:true, cancelable:true, dataTransfer:transfer}));
        }""", base64.b64encode(third.read_bytes()).decode())
        button("Select variant C").wait_for()
        button("Select variant B").click()
        capture("compare")
        assert not page.locator(".vp-score").count()
        assert page.locator(".vp-compare-grid img").evaluate_all(
            "imgs => imgs.length === 3 && imgs.every(i => getComputedStyle(i).objectFit === 'contain')")
        button("compare without scores").click()
        capture("blind")
        button("Pick image 1").click()
        button("Close comparison").click()
        expect(page.locator(".vp-score")).to_have_count(3)
        page.get_by_label("All preview sizes").select_option("shorts")
        capture("shorts")

    expected = json.loads(subprocess.check_output(CLI + ["score", "--title", TITLE, "--image", str(tall)]))
    page.get_by_role("button", name=re.compile("^Score")).click()
    capture("score")
    expect(page.get_by_label("Quick review")).to_contain_text(f"{expected['totalScore']} / 100")
    if live:
        with urlopen(URL + "/api/score") as response:
            assert json.load(response)["report"]["totalScore"] == expected["totalScore"]
    button("Blind pick").click()
    button("Pick image 1").wait_for()
    assert not page.locator(".vp-score, [aria-label='Quick review']").count()
    assert not any(page.locator(".vp-small-score").all_text_contents())
    button("Close comparison").click()
    button("Ideas").click()
    capture("ideas")
    button("Feedback").click()
    canvas = page.get_by_label("Thumbnail markup").bounding_box()
    assert canvas and canvas["height"] <= 520 and abs(canvas["width"] / canvas["height"] - 9 / 16) < 0.01
    page.get_by_label("Feedback note").fill("Move the subject up.")
    button("Add note").click()
    capture("feedback")
    if live:
        page.wait_for_timeout(800)
    with page.expect_download() as download:
        button("Export JSON").click()
    doc = json.loads(download.value.path().read_text())
    assert doc["format"] == "vibe-note" and doc["notes"][0]["category"] == "other"
    assert all(len(v["digest"]) == 64 for v in doc["images"])
    page.get_by_title("Undo last visible note").click()
    with page.expect_file_chooser() as picker:
        button("Import").click()
    picker.value.set_files({"name": "review.json", "mimeType": "application/json", "buffer": json.dumps(doc).encode()})
    button("Restore review").wait_for()
    page.wait_for_timeout(800)  # Let the autosave echo arrive with the dialog open.
    button("Restore review").click()
    expect(page.get_by_text("Notes (1)", exact=True)).to_be_visible()

    if live:
        page.wait_for_function("fetch('/api/session').then(r => r.json()).then(s => s.feedback.length === 1)")
    else:
        page.evaluate("window.claude = {use: async () => {throw new Error('unavailable')}}")
        for label, name in [("Export JSON", "blocked-json"), ("Export Annotated PNG", "blocked-png")]:
            button(label).click()
            expect(page.get_by_text("Download blocked", exact=True)).to_be_visible()
            capture(name)
            button("Done").click()
        assert page.evaluate("""() => {
          const event = new Event('beforeunload', {cancelable:true});
          window.dispatchEvent(event);
          return event.defaultPrevented;
        }""")
        page.evaluate("() => {window.SpeechRecognition = class {start(){setTimeout(() => this.onerror(), 10)} stop(){}}}")
        button("Hold V / Mic").click()
        expect(page.get_by_text("The microphone is unavailable here.", exact=False)).to_be_visible()
        button("Details").click()
        button("Try Sample").click()
        button("iPhone").click()
        capture("phone")
        button("Exit sample").click()
        assert page.get_by_label("Video title").input_value() == TITLE
        button("Keyboard shortcuts").click()
        page.get_by_role("dialog", name="Keyboard shortcuts").wait_for()
        button("Close shortcuts").click()

    assert not errors, errors
    page.close()
    print("Studio" if live else "Offline", width, height, "passed, score", expected["totalScore"])


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--shots", type=Path)
    parser.add_argument("--browser", help="Path to a Chromium executable")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        folder = Path(work)
        files = [
            make_image(folder, "BUILD", 1280, 720, "#0f3028", "#edf1d0"),
            make_image(folder, "GROW", 720, 1280, "#301c1d", "#f5bc60"),
            make_image(folder, "TRY", 720, 1280, "#132348", "#85dfb9"),
        ]
        browser = pw.chromium.launch(executable_path=args.browser, headless=True)
        try:
            check_page(browser, 1440, 900, files, args.shots)
            check_page(browser, 768, 900, files, args.shots)
            check_page(browser, 390, 844, files, args.shots)
            flags = ["--workspace", work, "--port", "4385", "--no-open"]
            server = subprocess.Popen(CLI + ["compare", *map(str, files[:2]), *flags], stdout=subprocess.PIPE, text=True)
            try:
                assert "Comparison ready" in server.stdout.readline()
                subprocess.run(CLI + ["compare", str(files[2]), *flags], check=True)
                check_page(browser, 1440, 900, files, args.shots, live=True)
            finally:
                server.terminate()
                server.wait(timeout=5)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
