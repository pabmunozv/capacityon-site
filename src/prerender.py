"""Serve dist/, render each language with Chromium, bake the HTML into #app, and screenshot."""
import subprocess, time, pathlib, sys
from playwright.sync_api import sync_playwright

OUT = pathlib.Path("/home/claude/build/dist")
srv = subprocess.Popen([sys.executable, "-m", "http.server", "8765", "-d", str(OUT)],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
errors = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for lang, path in [("en", "/"), ("fr", "/fr/"), ("es", "/es/")]:
            pg = b.new_page(viewport={"width": 1366, "height": 900})
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            pg.goto(f"http://localhost:8765{path}")
            pg.wait_for_function("document.querySelector('#app h1') !== null")
            pg.wait_for_timeout(500)
            inner = pg.eval_on_selector("#app", "e => e.innerHTML")
            f = OUT / path.strip("/") / "index.html"
            f.write_text(f.read_text().replace("%%PRERENDER%%", inner))
            pg.screenshot(path=f"/home/claude/build/shot-{lang}.png", full_page=True)
            m = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
            m.goto(f"http://localhost:8765{path}")
            m.wait_for_function("document.querySelector('#app h1') !== null")
            m.screenshot(path=f"/home/claude/build/shot-{lang}-mobile.png")
        b.close()
finally:
    srv.terminate()
print("errors:", errors)
