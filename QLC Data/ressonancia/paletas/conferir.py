"""Confere o catálogo em três larguras e salva a prévia para a wiki."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=which("chromium"))
    for width in (375, 768, 1240):
        page = browser.new_page(viewport={"width": width, "height": 750})
        page.set_content((base / "catalogo.html").read_text(encoding="utf-8"))
        assert page.locator("article").count() == 8
        assert page.locator("section i").count() == 48
        if width == 1240:
            page.screenshot(full_page=True, path=str(base / "paletas.png"))
        for button in page.locator("summary").all():
            button.click()
        assert page.locator("details[open] tbody tr").count() == 48
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        print(width, "OK")
        page.close()
    browser.close()
