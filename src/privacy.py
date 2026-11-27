"""Static privacy policy pages (EN/FR/ES) for capacityon.com. Effective 26 Nov 2026."""
import html, pathlib

BASE = "https://capacityon.com"
PAGES = {
 "en": dict(path="/privacy/", home="/", hreflang="en-CA", title="Privacy policy | CapacityOn", h1="Privacy policy",
  updated="Last updated: November 26, 2026", back="← Back to CapacityOn",
  body=[
   ("Who we are", "CapacityOn (\"we\") is based in Toronto, Ontario. Contact for any privacy question: contact@capacityon.com."),
   ("What we collect on this website", "Only what you type in the request form: your name, company, email or phone, fleet size, what you want to solve, your current GPS or telematics provider and any message. This website uses no cookies, no analytics and no advertising trackers."),
   ("Why we use it", "To answer your request, book a call and prepare a pilot proposal. We do not sell your details, and we do not add you to marketing lists without your consent."),
   ("Who processes it for us", "The form is delivered to our mailbox through FormSubmit (formsubmit.co), and our email is hosted by Google Workspace. The site is hosted by GitHub Pages, which may log visitor IP addresses for security. These providers may process data outside Canada, including in the United States. If the form service is not available, the form opens your own email app instead."),
   ("How long we keep it", "As long as needed to answer you and follow up. If we do not start working together, we delete your request within 24 months, or sooner if you ask."),
   ("Your choices", "You can ask to see, correct or delete your details, or withdraw your consent, by writing to contact@capacityon.com. If you are not satisfied with our answer, you can contact the Office of the Privacy Commissioner of Canada (priv.gc.ca)."),
   ("Fleet data from our service", "Data from customer vehicles, trailers and loads is covered by the customer's service agreement. The customer owns it and can export it at any time. We track vehicles and loads, not people, and we never sell this data."),
   ("Changes", "If this policy changes, we will update this page and its date."),
  ]),
 "fr": dict(path="/fr/confidentialite/", home="/fr/", hreflang="fr-CA", title="Politique de confidentialité | CapacityOn", h1="Politique de confidentialité",
  updated="Dernière mise à jour : 26 novembre 2026", back="← Retour à CapacityOn",
  body=[
   ("Qui nous sommes", "CapacityOn (« nous ») est situé à Toronto (Ontario). Pour toute question sur la confidentialité : contact@capacityon.com."),
   ("Ce que nous recueillons sur ce site", "Uniquement ce que vous saisissez dans le formulaire : votre nom, votre entreprise, votre courriel ou téléphone, la taille de votre flotte, ce que vous voulez régler, votre fournisseur GPS ou télématique actuel et votre message. Ce site n'utilise ni témoins (cookies), ni outils d'analyse, ni traceurs publicitaires."),
   ("Pourquoi nous les utilisons", "Pour répondre à votre demande, fixer un appel et préparer une proposition de projet pilote. Nous ne vendons pas vos renseignements et ne vous ajoutons à aucune liste de marketing sans votre consentement."),
   ("Qui les traite pour nous", "Le formulaire est transmis à notre boîte de réception par FormSubmit (formsubmit.co), et notre courriel est hébergé par Google Workspace. Le site est hébergé par GitHub Pages, qui peut enregistrer l'adresse IP des visiteurs pour des raisons de sécurité. Ces fournisseurs peuvent traiter des données hors du Canada, notamment aux États-Unis. Si le service de formulaire n'est pas disponible, le formulaire ouvre plutôt votre propre application de courriel."),
   ("Durée de conservation", "Le temps nécessaire pour vous répondre et assurer le suivi. Si nous ne commençons pas à travailler ensemble, nous supprimons votre demande dans un délai de 24 mois, ou plus tôt si vous le demandez."),
   ("Vos choix", "Vous pouvez demander à consulter, corriger ou supprimer vos renseignements, ou retirer votre consentement, en écrivant à contact@capacityon.com. Si notre réponse ne vous satisfait pas, vous pouvez communiquer avec le Commissariat à la protection de la vie privée du Canada (priv.gc.ca)."),
   ("Données de flotte de notre service", "Les données des véhicules, remorques et chargements des clients sont régies par l'entente de service du client. Elles appartiennent au client, qui peut les exporter en tout temps. Nous suivons des véhicules et des chargements, pas des personnes, et nous ne vendons jamais ces données."),
   ("Modifications", "Si cette politique change, nous mettrons à jour cette page et sa date."),
  ]),
 "es": dict(path="/es/privacidad/", home="/es/", hreflang="es", title="Política de privacidad | CapacityOn", h1="Política de privacidad",
  updated="Última actualización: 26 de noviembre de 2026", back="← Volver a CapacityOn",
  body=[
   ("Quiénes somos", "CapacityOn (\"nosotros\") está en Toronto, Ontario. Para cualquier consulta de privacidad: contact@capacityon.com."),
   ("Qué recopilamos en este sitio", "Solo lo que usted escribe en el formulario: nombre, empresa, correo o teléfono, tamaño de la flota, qué quiere resolver, su proveedor actual de GPS o telemática y su mensaje. Este sitio no usa cookies, ni analítica, ni rastreadores publicitarios."),
   ("Para qué lo usamos", "Para responder su solicitud, agendar una llamada y preparar una propuesta de piloto. No vendemos sus datos ni lo agregamos a listas de marketing sin su consentimiento."),
   ("Quién los procesa por nosotros", "El formulario llega a nuestro correo a través de FormSubmit (formsubmit.co), y nuestro correo está alojado en Google Workspace. El sitio está alojado en GitHub Pages, que puede registrar la dirección IP de los visitantes por seguridad. Estos proveedores pueden procesar datos fuera de Canadá, incluso en Estados Unidos. Si el servicio de formulario no está disponible, el formulario abre su propia aplicación de correo."),
   ("Cuánto tiempo los guardamos", "El tiempo necesario para responderle y hacer seguimiento. Si no empezamos a trabajar juntos, borramos su solicitud dentro de 24 meses, o antes si lo pide."),
   ("Sus opciones", "Puede pedir ver, corregir o borrar sus datos, o retirar su consentimiento, escribiendo a contact@capacityon.com. Si no queda conforme con nuestra respuesta, puede contactar a la Oficina del Comisionado de Privacidad de Canadá (priv.gc.ca)."),
   ("Datos de flota de nuestro servicio", "Los datos de vehículos, remolques y cargas de los clientes se rigen por el contrato de servicio del cliente. Son del cliente, que puede exportarlos cuando quiera. Rastreamos vehículos y cargas, no personas, y nunca vendemos estos datos."),
   ("Cambios", "Si esta política cambia, actualizaremos esta página y su fecha."),
  ]),
}

TPL = """<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="canonical" href="{url}">
{alts}<meta name="theme-color" content="#0D1B2A">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<header style="background:#0D1B2A;color:#E6EDF2"><div style="max-width:820px;margin:0 auto;padding:18px 24px"><a href="{home}" style="color:#FFFFFF;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:22px;text-decoration:none">Capacity<span style="color:#F97316">On</span></a></div></header>
<main style="max-width:820px;margin:0 auto;padding:48px 24px 72px;line-height:1.6;color:#0D1B2A">
<h1 style="margin:0 0 6px;font-size:clamp(30px,4vw,42px)">{h1}</h1>
<p style="margin:0 0 28px;color:#4A5B6B">{updated}</p>
{sections}
<p style="margin-top:40px"><a href="{home}" style="color:#0A5E8A;font-weight:600">{back}</a></p>
</main>
</body>
</html>
"""

def build(out: pathlib.Path):
    alts = "".join(f'<link rel="alternate" hreflang="{p["hreflang"]}" href="{BASE}{p["path"]}">\n' for p in PAGES.values())
    for lang, p in PAGES.items():
        secs = "\n".join(f'<h2 style="margin:28px 0 8px;font-size:22px">{html.escape(h)}</h2>\n<p style="margin:0">{html.escape(t)}</p>' for h, t in p["body"])
        page = TPL.format(lang=lang, title=html.escape(p["title"]), url=BASE + p["path"], alts=alts, home=p["home"],
                          h1=html.escape(p["h1"]), updated=html.escape(p["updated"]), sections=secs, back=html.escape(p["back"]))
        d = out / p["path"].strip("/")
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(page)
    return [p["path"] for p in PAGES.values()]
