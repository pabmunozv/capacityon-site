"""v12 (27-nov-2026): approved messaging. No 'ELD'; delay alert; Bill from appointment + layover;
2 new use cases; one record per load; no off-thesis footer line."""
import json, re, pathlib

P = pathlib.Path("/home/claude/build/project/Main.dc.html")
s = P.read_text()
i = s.index("var T = {") + len("var T = ")
T, end = json.JSONDecoder().raw_decode(s[i:])

REPL = {
    "en": [("a shareable ELD", "telematics that can share data"), ("GPS or ELD", "GPS or telematics"),
           ("ELD or GPS", "telematics or GPS"), ("ELD/GPS", "telematics/GPS"), ("your ELD", "your telematics")],
    "fr": [("sans DCE partageable", "sans télématique partageable"), ("GPS ou DCE", "GPS ou télématique"),
           ("DCE ou GPS", "télématique ou GPS"), ("DCE/GPS", "télématique/GPS"), ("votre DCE", "votre télématique")],
    "es": [("sin ELD que comparta datos", "sin telemática que comparta datos"), ("GPS o ELD", "GPS o telemática"),
           ("ELD o GPS", "telemática o GPS"), ("ELD/GPS", "telemática/GPS"), ("su ELD", "su telemática")],
}


def walk(x, lang):
    if isinstance(x, str):
        for a, b in REPL[lang]:
            x = x.replace(a, b)
        return x
    if isinstance(x, list):
        return [walk(v, lang) for v in x]
    if isinstance(x, dict):
        return {k: walk(v, lang) for k, v in x.items()}
    return x


for L in T:
    T[L] = walk(T[L], L)

e, f, sp = T["en"], T["fr"], T["es"]
# --- hero: one record per load
e["sub"] = e["sub"].replace("into action:", "into one record per load, and into action:")
f["sub"] = f["sub"].replace("en actions :", "en un dossier par chargement et en actions :")
sp["sub"] = sp["sub"].replace("en acción:", "en un registro por carga y en acción:")

# --- Protect: delay alert
e["ucs"][0].update(
    when="A door opens or a trailer moves outside approved hours, or a truck is running late for its appointment.",
    act=e["ucs"][0]["act"] + " When the ETA from the truck's current location passes the appointment time, we alert dispatch before the load is late.",
    proof="a time-stamped event log for police and your insurer, plus the GPS position and ETA behind every delay alert.")
f["ucs"][0].update(
    when="Une porte s'ouvre ou une remorque bouge hors des heures prévues, ou un camion risque d'arriver en retard au rendez-vous.",
    act=f["ucs"][0]["act"] + " Quand l'ETA calculée depuis la position actuelle dépasse l'heure du rendez-vous, la répartition est avertie avant le retard.",
    proof="journal horodaté des événements pour la police et votre assureur, et position GPS et ETA de chaque alerte de retard.")
sp["ucs"][0].update(
    when="Se abre una puerta o un remolque se mueve fuera del horario aprobado, o un camión va atrasado para su cita.",
    act=sp["ucs"][0]["act"] + " Si la ETA desde la ubicación actual supera la hora de la cita, avisamos a despacho antes del atraso.",
    proof="registro de eventos con hora para la policía y su aseguradora, más la posición GPS y la ETA de cada aviso de retraso.")

# --- Bill: from the appointment time, layover, no broker notification by us
e["ucs"][2].update(
    when="A truck passes free time at a dock, waits overnight, or a load is cancelled after dispatch.",
    act="Start the clock at the appointment time under your rate confirmation and draft the detention, layover, TONU or storage line. The start-of-detention notice is ready for your dispatcher to send.",
    proof="appointment confirmation, geofence in and out times, cancellation time and the rate confirmation clause.")
f["ucs"][2].update(
    when="Un camion dépasse le temps libre au quai, attend jusqu'au lendemain, ou un chargement est annulé après l'envoi.",
    act="Le chrono part à l'heure du rendez-vous, selon votre confirmation de tarif, et nous préparons la ligne de temps d'attente, de nuitée, TONU ou entreposage. L'avis de début d'attente est prêt à être envoyé par votre répartition.",
    proof="confirmation du rendez-vous, heures d'entrée et de sortie, heure d'annulation et clause de la confirmation de tarif.")
sp["ucs"][2].update(
    when="Un camión supera el tiempo libre en un andén, espera hasta el día siguiente, o se cancela una carga ya despachada.",
    act="Corremos el reloj desde la hora de la cita según su confirmación de tarifa y preparamos la línea de espera, layover, TONU o almacenaje. El aviso de inicio de espera queda listo para que su despacho lo envíe.",
    proof="confirmación de la cita, horas de entrada y salida, hora de cancelación y la cláusula de la confirmación de tarifa.")

# --- two new use cases
e["ucs"] += [
    dict(tag="Get paid", t="Invoice checked before it goes out",
         when="A load is delivered and its invoice is ready to send.",
         act="Check totals, provincial tax, the fuel surcharge for the pickup week, weight breaks and duplicates, and match the appointment, BOL, packing slip and POD.",
         get="Invoices right the first time, with fewer rejections.",
         proof="every flag shows the rule and the document behind it."),
    dict(tag="Save time", t="Loads coordinated, not chased",
         when="Tenders, appointment confirmations and “where is it?” emails pile up.",
         act="Read tenders and confirmations, keep every appointment on the load record, and draft answers on appointment, ETA and carrier. Invalid POs and loads with no carrier are flagged early.",
         get="Fewer emails, and every appointment on record.",
         proof="the email thread linked to the load record.")]
f["ucs"] += [
    dict(tag="Être payé", t="Factures vérifiées avant l'envoi",
         when="Un chargement est livré et sa facture est prête.",
         act="Vérification des totaux, des taxes selon la province, du supplément carburant de la semaine du ramassage, des paliers de poids et des doublons; rapprochement du rendez-vous, du connaissement, du bordereau d'emballage et de la preuve de livraison.",
         get="Des factures justes du premier coup, et moins de refus.",
         proof="chaque alerte montre la règle et le document en cause."),
    dict(tag="Gagner du temps", t="Des chargements coordonnés, pas pourchassés",
         when="Appels d'offres, confirmations de rendez-vous et courriels « où en est-il? » s'accumulent.",
         act="Lecture des appels d'offres et des confirmations, chaque rendez-vous consigné au dossier du chargement, brouillons de réponses sur le rendez-vous, l'ETA et le transporteur. Les bons de commande invalides et les chargements sans transporteur sont signalés tôt.",
         get="Moins de courriels, et chaque rendez-vous consigné.",
         proof="le fil de courriels lié au dossier du chargement.")]
sp["ucs"] += [
    dict(tag="Cobrar", t="Factura revisada antes de enviarla",
         when="Una carga se entrega y su factura está lista para enviar.",
         act="Revisamos sumas, impuesto por provincia, recargo de combustible de la semana del retiro, tramos de peso y facturas repetidas, y cruzamos cita, BOL, packing slip y POD.",
         get="Facturas bien a la primera, con menos rechazos.",
         proof="cada alerta muestra la regla y el documento detrás."),
    dict(tag="Ahorrar tiempo", t="Cargas coordinadas, no perseguidas",
         when="Se acumulan tenders, confirmaciones de cita y correos de “¿dónde está?”.",
         act="Leemos tenders y confirmaciones, guardamos cada cita en el registro de la carga y preparamos respuestas sobre cita, ETA y transportista. Avisamos temprano los PO inválidos y las cargas sin transportista.",
         get="Menos correos, y cada cita registrada.",
         proof="el hilo de correo unido al registro de la carga.")]
e["ucPrice"] += ["+$19/truck/mo (Bill)", "Included in the 90-day pilot"]
f["ucPrice"] += ["+19 $/camion/mois (Facturer)", "Inclus dans le pilote de 90 jours"]
sp["ucPrice"] += ["+$19/camión/mes (Cobrar)", "Incluido en el piloto de 90 días"]
e["ucT"], f["ucT"], sp["ucT"] = "Five places to start", "Cinq points de départ", "Cinco puntos de partida"
e["needOpts"].insert(3, "Invoice checks and load coordination")
f["needOpts"].insert(3, "Vérification des factures et coordination")
sp["needOpts"].insert(3, "Revisión de facturas y coordinación")

new = json.dumps(T, indent=1, ensure_ascii=False)
s = s[:i] + new + s[i + end:]

# --- template/script edits
s = s.replace('var ucIc = [IC.shield, IC.temp, IC.bill];',
              'var ucIc = [IC.shield, IC.temp, IC.bill, IC.check, IC.chat];')
s = s.replace('var COL = ["#B42318", "#0A7A5A", "#C2410C"];',
              'var COL = ["#B42318", "#0A7A5A", "#C2410C", "#0A5E8A", "#0D1B2A"];')
s = s.replace('bill: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3"\n',
              'bill: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",\ncheck: "M6 3h9l4 4v14H6zM9 14l2 2 4-4",\nchat: "M4 5h16v11H9l-5 4zM8 10h8"\n', 1)
s = s.replace('<p style="margin: 0; color: #C8D4DE">{{t.cold}}</p>\n', '', 1)
s = s.replace('hint-placeholder-count="3">\n<li style="flex: 1 1 320px',
              'hint-placeholder-count="5">\n<li style="flex: 1 1 320px', 1)

assert "IC.check" in s and "check: \"M6" in s and "{{t.cold}}" not in s
leftover = [m for L in T for m in re.findall(r"\b(ELD|DCE)\b", json.dumps(T[L], ensure_ascii=False))]
assert not leftover, leftover
P.write_text(s)
print("patched; ucs:", [len(T[L]["ucs"]) for L in T])
