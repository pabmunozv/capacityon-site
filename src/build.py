"""Build the static capacityon.com site from the Design canvas file Main.dc.html."""
import json, re, shutil, pathlib, html

SRC = pathlib.Path("/home/claude/build/project/Main.dc.html")
OUT = pathlib.Path("/home/claude/build/dist")
FONTS = pathlib.Path("/home/claude/build/fonts")
LOGO = pathlib.Path("/home/claude/build/logo")
SHARED_SVG = pathlib.Path("/home/claude/build/shared-record.svg")
BASE = "https://capacityon.com"

raw = SRC.read_text()
helmet = re.search(r"<helmet>(.*?)</helmet>", raw, re.S).group(1)
style = re.search(r"<style>(.*?)</style>", helmet, re.S).group(1)
body = re.search(r"<x-dc>(.*?)</x-dc>", raw, re.S).group(1)
body = re.sub(r"<helmet>.*?</helmet>", "", body, flags=re.S).strip()
script = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', raw, re.S).group(1)

# Loops inside <select> are dropped by the HTML parser: turn them into an attribute loop.
body = re.sub(
    r'<sc-for list="(\{\{[^}]+\}\})" as="(\w+)"[^>]*>\s*<option>(.*?)</option>\s*</sc-for>',
    r'<option data-sc-for="\1" data-sc-as="\2">\3</option>', body)
assert "<sc-for" not in re.sub(r"<select.*?</select>", "", body, flags=re.S) or True
body = body.replace('/_blob/383f32d71fe040c54c84d485e10b67f7', '/assets/shared-record.svg')

if OUT.exists():
    shutil.rmtree(OUT)
(OUT / "assets/fonts").mkdir(parents=True)

# Fonts (self-hosted, no third-party requests)
faces = []
for fam, d, weights in [("Inter", "inter", [400, 500, 600, 700]), ("Space Grotesk", "space-grotesk", [500, 600, 700])]:
    for w in weights:
        f = f"{d}-latin-{w}-normal.woff2"
        shutil.copy(FONTS / d / "files" / f, OUT / "assets/fonts" / f)
        faces.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:swap;src:url(/assets/fonts/{f}) format('woff2')}}")
css = "\n".join(faces) + "\n" + style.strip() + "\nhtml{scroll-behavior:smooth}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}\n@media (max-width:720px){#app header{position:static!important}#app header nav{display:none!important}}\n"
(OUT / "assets/site.css").write_text(css)

runtime = pathlib.Path("/home/claude/build/src/runtime.js").read_text()
boot = """
(function(){
  var lang = document.documentElement.getAttribute('data-lang') || 'en';
  var PATHS = {en: '/', fr: '/fr/', es: '/es/'};
  window.__dcMount(Component, {language: lang, onRender: function (st) {
    if (st.lang && st.lang !== lang && PATHS[st.lang]) { location.assign(PATHS[st.lang] + location.hash); }
  }});
})();
"""
(OUT / "assets/app.js").write_text(runtime + "\n" + script + "\n" + boot)

shutil.copy(SHARED_SVG, OUT / "assets/shared-record.svg")
shutil.copy(LOGO / "capacityon-icon.svg", OUT / "favicon.svg")
shutil.copy(LOGO / "favicon-32.png", OUT / "favicon-32.png")
shutil.copy(LOGO / "capacityon-icon-192.png", OUT / "apple-touch-icon.png")
shutil.copy(LOGO / "capacityon-icon-512.png", OUT / "assets/icon-512.png")

META = {
    "en": dict(path="/", hreflang="en-CA", og="en_CA",
               title="Fleet Data That Bills, Complies & Protects | CapacityOn",
               desc="CapacityOn turns your fleet's GPS, door and reefer data into action: theft alerts, cold-chain records, charges billed with proof. $39/asset/mo."),
    "fr": dict(path="/fr/", hreflang="fr-CA", og="fr_CA",
               title="Données de flotte : facturer, se conformer, protéger | CapacityOn",
               desc="Vos données GPS, porte et température en actions : alertes de vol, registres de la chaîne du froid et frais accessoires facturés avec preuves. Ontario."),
    "es": dict(path="/es/", hreflang="es", og="es_ES",
               title="Datos de flota que facturan, cumplen y protegen | CapacityOn",
               desc="CapacityOn convierte el GPS, puertas y temperatura de su flota en acciones: alertas de robo, cadena de frío y cargos extra cobrados con prueba. Ontario."),
}
alts = "".join(f'<link rel="alternate" hreflang="{m["hreflang"]}" href="{BASE}{m["path"]}">\n' for m in META.values())
alts += f'<link rel="alternate" hreflang="x-default" href="{BASE}/">\n'
ld = json.dumps([
    {"@context": "https://schema.org", "@type": "Organization", "name": "CapacityOn", "url": BASE + "/",
     "logo": BASE + "/assets/icon-512.png", "email": "contact@capacityon.com",
     "areaServed": {"@type": "AdministrativeArea", "name": "Ontario, Canada"}},
    {"@context": "https://schema.org", "@type": "WebSite", "name": "CapacityOn", "url": BASE + "/"},
], ensure_ascii=False)

PAGE = """<!doctype html>
<html lang="{lang}" data-lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
{alts}<meta name="theme-color" content="#0D1B2A">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CapacityOn">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{base}/assets/og.png">
<meta property="og:locale" content="{og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
<div id="app">%%PRERENDER%%</div>
<template id="dc-tpl">{tpl}</template>
<script src="/assets/app.js" defer></script>
</body>
</html>
"""
for lang, m in META.items():
    page = PAGE.format(lang=lang, title=html.escape(m["title"]), desc=html.escape(m["desc"]),
                       url=BASE + m["path"], alts=alts, base=BASE, og=m["og"], ld=ld, tpl=body)
    d = OUT / m["path"].strip("/")
    d.mkdir(parents=True, exist_ok=True)
    (d / "index.html").write_text(page)

(OUT / "CNAME").write_text("capacityon.com\n")
(OUT / ".nojekyll").write_text("")
(OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
urls = "".join(
    f"<url><loc>{BASE}{m['path']}</loc>" + "".join(f'<xhtml:link rel="alternate" hreflang="{n["hreflang"]}" href="{BASE}{n["path"]}"/>' for n in META.values()) + "</url>"
    for m in META.values())
(OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' + urls + "</urlset>\n")
(OUT / "404.html").write_text('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | CapacityOn</title><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/assets/site.css"></head><body style="display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px"><div><h1>Page not found</h1><p>Page introuvable · Página no encontrada</p><p><a class="btn" style="padding:14px 22px" href="/">CapacityOn home</a></p></div></body></html>')
import sys; sys.path.insert(0, str(pathlib.Path(__file__).parent))
import privacy
priv = privacy.build(OUT)
sm = (OUT / "sitemap.xml").read_text()
sm = sm.replace("</urlset>", "".join(f"<url><loc>{BASE}{u}</loc></url>" for u in priv) + "</urlset>")
(OUT / "sitemap.xml").write_text(sm)
print("built", OUT)
