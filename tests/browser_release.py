"""Exercise the built static release with Playwright (mobile browser emulation)."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import tempfile
import threading

from playwright.sync_api import expect, sync_playwright


class StagingHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def exercise(browser, device, url, stage, *, test_offline):
    context = browser.new_context(**device, accept_downloads=True)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url, wait_until="domcontentloaded")
    expect(page.locator("#home-categories .home-category").first).to_be_visible()
    page.locator('[data-view="map"]').click()
    expect(page.locator("#mapstatus")).to_contain_text("Open GTA 6 Map")
    expect(page.locator("#coverage")).to_contain_text("fiches Open GTA 6 Map")
    expect(page.locator("#nearby .nearitem").first).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth===innerWidth")

    # A tap with the current map center confirms a manually selected point.
    page.locator("#pick").click()
    page.locator("#confirm").click()
    expect(page.locator("#position")).to_contain_text("Position choisie sur la carte")
    page.locator('.advanced-filters summary').click()
    page.locator("#goal").select_option("all")
    page.locator("#radius").select_option("1500")
    page.locator("#hidedone").select_option("all")
    first = page.locator("#nearby .nearby-row").first
    expect(first).to_be_visible()
    objective = first.locator("strong").text_content()
    near = page.locator("#nearby .nearby-row").filter(has_text=objective).first
    near.locator(".progress-check").click()
    expect(near.locator(".progress-check")).to_have_attribute("aria-pressed", "true")
    page.locator("#undo-nearby").click()
    expect(near.locator(".progress-check")).to_have_attribute("aria-pressed", "false")
    near.locator(".progress-check").click()
    near.locator(".nearitem").click()
    expect(page.locator("#details .detail-status")).to_have_attribute("data-done", "true")

    page.locator("#details").get_by_role("button", name="Ajouter aux favoris", exact=False).click()
    page.locator("#details textarea").fill("Repère personnel de test")
    page.locator("#details").get_by_role("button", name="Enregistrer ma note").click()
    page.locator(".detail-back").click()
    page.locator("#home-settings").click()
    page.locator("#theme-toggle").click()
    expect(page.locator("html")).to_have_attribute("data-theme", "light")
    page.locator("#backup-panel summary").click()
    with page.expect_download() as download:
        page.locator("#export-backup").click()
    filename = download.value.path()
    backup = json.loads(Path(filename).read_text(encoding="utf-8"))
    assert backup["version"] == 1
    assert backup["state"]["map"]["position"] is not None
    assert next(iter(backup["state"]["notes"].values()))["value"] == "Repère personnel de test"
    assert backup["state"]["theme"] == "light"

    page.locator("#import-backup").set_input_files({"name": "bad.json", "mimeType": "application/json", "buffer": b'{"version":200}'})
    expect(page.locator("#backup-status")).to_contain_text("pas une sauvegarde")
    backup["state"]["theme"] = "dark"
    backup["state"]["map"]["position"] = None
    page.locator("#import-backup").set_input_files({"name": "valid.json", "mimeType": "application/json", "buffer": json.dumps(backup).encode()})
    expect(page.locator("#backup-summary")).to_contain_text("1 notes")
    page.locator("#import-strategy").select_option("replace")
    page.locator("#apply-backup").click()
    expect(page.locator("#position")).to_contain_text("Non renseignée")
    expect(page.locator("html")).to_have_attribute("data-theme", "dark")
    page.locator("#restore-backup").click()
    expect(page.locator("#position")).to_contain_text("Position choisie sur la carte")
    expect(page.locator("html")).to_have_attribute("data-theme", "light")

    if test_offline:
        page.wait_for_function("navigator.serviceWorker.controller !== null")
        page.reload(wait_until="domcontentloaded")
        page.locator('[data-view="map"]').click()
        expect(page.locator("#mapstatus")).to_contain_text("Open GTA 6 Map")
        page.wait_for_function("caches.open('leonida-data-v1').then(c => c.match('/geography.json')).then(Boolean)")
        context.set_offline(True)
        page.reload(wait_until="domcontentloaded")
        page.locator('[data-view="map"]').click()
        expect(page.locator("#mapstatus")).to_contain_text("Open GTA 6 Map")
        expect(page.locator("html")).to_have_attribute("data-theme", "light")
        expect(page.locator("#position")).to_contain_text("Position choisie sur la carte")
        context.set_offline(False)
        expected = stage / "sw.js"
        original = expected.read_text(encoding="utf-8")
        expected.write_text(original.replace('CACHE="leonida-shell-"+VERSION', 'CACHE="leonida-shell-test-"+VERSION'), encoding="utf-8")
        try:
            page.evaluate("navigator.serviceWorker.getRegistration().then(r => r.update()).then(() => undefined)")
            expect(page.locator("#update-app")).to_be_visible(timeout=15_000)
            page.locator("#update-app").click()
            expect(page.locator("#position")).to_contain_text("Position choisie sur la carte")
            expect(page.locator("html")).to_have_attribute("data-theme", "light")
        finally:
            expected.write_text(original, encoding="utf-8")

    context.close()
    assert not errors, errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--edge", action="store_true", help="Use the installed Edge browser for Chromium tests")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="leonida-browser-") as folder:
        stage = Path(folder) / "release"
        shutil.copytree(args.directory, stage)
        with ThreadingHTTPServer(("127.0.0.1", 0), partial(StagingHandler, directory=str(stage))) as server:
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                url = f"http://127.0.0.1:{server.server_port}"
                with sync_playwright() as playwright:
                    edge = playwright.chromium.launch(channel="msedge" if args.edge else None)
                    exercise(edge, playwright.devices["Pixel 7"], url, stage, test_offline=True)
                    edge.close()
                    print("Chromium mobile, offline and update: OK", flush=True)
                    webkit = playwright.webkit.launch()
                    exercise(webkit, playwright.devices["iPhone 13"], url, stage, test_offline=False)
                    webkit.close()
                    print("WebKit iPhone profile: OK", flush=True)
            finally:
                server.shutdown()
                thread.join(timeout=3)


if __name__ == "__main__":
    main()
