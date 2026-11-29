"""v13 (28-nov-2026): site changes accepted from IAsistente review CAPON-2026-001.
C1 Bill-only pilot entry · C2 notice ready (not sent) · C4/S1 phone check-in + location note · C5 evidence pack ·
C6 telematics where contract allows · C7/C8 'coming' labels · C10 email/SMS, WhatsApp coming ·
S5 detention stat framed per source · S7 same title in 3 languages · S8 FormSubmit blacklist · S9 estimate button · S11 neutral Spanish."""
import json, pathlib, re

P = pathlib.Path("/home/claude/build/project/Main.dc.html")
raw = P.read_text()
s = raw.find("var T = {") + len("var T = ")
e = raw.find("\n};\nvar self", s) + 2
T = json.loads(raw[s:e])

C = {
 "en": dict(
  bullet0="Works with your telematics where your contract allows, our sensors, or your drivers' phones",
  step0="Use your GPS or telematics data where your provider allows it, install our trackers and sensors, or start with driver check-ins on the phone. We confirm the best path on the review.",
  bNote="Works alongside your current GPS or telematics where your contract allows it. We confirm it on the review.",
  stat2=dict(n="Fewer than half", d="of Canadian drivers surveyed (45.3%) say they get paid for detention, and over half say detention happens frequently or almost always."),
  uc0act="Alert the owner by email or SMS (WhatsApp coming) and escalate by your rules if there is no answer. Coming: live location sharing, and delay alerts to dispatch when the ETA from the truck's current location passes the appointment time.",
  uc0proof="a time-stamped event log for police and your insurer.",
  uc2act="Start the detention clock at the appointment time under your rate confirmation and draft the line. The start-of-detention notice is ready for your dispatcher to send. Layover, TONU and storage lines: coming.",
  uc2proof="appointment confirmation, in and out times from your GPS or the driver's check-in with photo, and the rate confirmation clause.",
  uc3t="Invoice checked before it goes out (coming)",
  mod0note="Same price with your telematics or GPS data (where your contract allows) or with our devices.",
  mod0bul1="Delay alerts (coming) and load coordination: appointments, ETA, PO checks",
  mod2note="Flat per truck, with unlimited evidence packs. No per-load charges.",
  mod2bul=["Detention documented, with the line drafted", "TONU, layover and storage (coming)", "Invoice check before it goes out (coming)", "Notices ready on time for your dispatcher, evidence packs ready", "You invoice and get paid in your own name"],
  alert2="Unit 214 at Brampton DC: free time ended 9:58 AM. Notice ready for your dispatcher. Detention 2 h 15 min = $168.75 at your rate. Approve?",
  phOld="broker notified", phNew="notice ready for dispatch",
  faq1a="Not always. If your GPS or telematics data can be shared under your contract, we start with it. With no telematics, drivers tap arrival and departure with a photo in our app; the phone's location is saved only at that moment, never in the background. Otherwise we install devices certified for use in Canada (ISED): one install fee (from $59) and a monthly rent from $10 on a 12-month term.",
  plAdd=" Want to start with one problem? The pilot can start with Bill alone, with no devices.",
  esCta="Add this estimate to my request",
  title="Fleet Data That Bills, Complies & Protects | CapacityOn",
 ),
 "fr": dict(
  bullet0="Fonctionne avec votre télématique si votre contrat le permet, nos capteurs ou le téléphone de vos chauffeurs",
  step0="Utilisez les données de votre GPS ou télématique si votre fournisseur le permet, installez nos traceurs et capteurs, ou commencez avec l'enregistrement des chauffeurs sur téléphone. Nous confirmons la meilleure option lors de l'évaluation.",
  bNote="Fonctionne avec votre GPS ou télématique actuel si votre contrat le permet. Nous le confirmons lors de l'évaluation.",
  stat2=dict(n="Moins de la moitié", d="des chauffeurs canadiens sondés (45,3 %) disent être payés pour le temps d'attente, et plus de la moitié disent que l'attente est fréquente ou presque systématique."),
  uc0act="Alerte au propriétaire par courriel ou texto (WhatsApp bientôt) et escalade selon vos règles s'il ne répond pas. Bientôt : partage de la position en direct et alertes de retard à la répartition quand l'ETA dépasse l'heure du rendez-vous.",
  uc0proof="un journal horodaté pour la police et votre assureur.",
  uc2act="Le chrono d'attente part à l'heure du rendez-vous, selon votre confirmation de tarif, et nous préparons la ligne. L'avis de début d'attente est prêt à être envoyé par votre répartition. Lignes de nuitée, TONU et entreposage : bientôt.",
  uc2proof="confirmation du rendez-vous, heures d'entrée et de sortie selon votre GPS ou l'enregistrement du chauffeur avec photo, et clause de la confirmation de tarif.",
  uc3t="Factures vérifiées avant l'envoi (bientôt)",
  mod0note="Même prix avec les données de votre télématique ou GPS (si votre contrat le permet) ou avec nos appareils.",
  mod0bul1="Alertes de retard (bientôt) et coordination : rendez-vous, ETA, bons de commande",
  mod2note="Prix fixe par camion, dossiers de preuves illimités. Aucuns frais par chargement.",
  mod2bul=["Temps d'attente documenté, ligne préparée", "TONU, nuitée et entreposage (bientôt)", "Facture vérifiée avant l'envoi (bientôt)", "Avis prêts à temps pour votre répartition, dossiers de preuves prêts", "Vous facturez et encaissez à votre nom"],
  alert2="Unité 214 au CD Brampton : temps libre terminé à 9 h 58. Avis prêt pour votre répartition. Attente 2 h 15 = 168,75 $ à votre tarif. Approuver?",
  phOld="courtier avisé", phNew="avis prêt pour la répartition",
  faq1a="Pas toujours. Si les données de votre GPS ou télématique peuvent être partagées selon votre contrat, nous commençons avec elles. Sans télématique, les chauffeurs indiquent leur arrivée et leur départ avec une photo dans notre application; la position du téléphone est enregistrée seulement à ce moment, jamais en arrière-plan. Sinon, nous installons des appareils homologués au Canada (ISDE) : des frais d'installation (dès 59 $) et une location mensuelle dès 10 $, sur 12 mois.",
  plAdd=" Vous voulez commencer par un seul problème? Le projet pilote peut commencer avec Facturer seul, sans appareils.",
  esCta="Ajouter cette estimation à ma demande",
  title="Données de flotte : facturer, se conformer, protéger | CapacityOn",
 ),
 "es": dict(
  bullet0="Funciona con su telemática si su contrato lo permite, con nuestros sensores o con el teléfono de sus choferes",
  step0="Use los datos de su GPS o telemática si su proveedor lo permite, instale nuestros rastreadores y sensores, o parta con el registro de los choferes en el teléfono. Confirmamos la mejor opción en la revisión.",
  bNote="Funciona junto a su GPS o telemática actual si su contrato lo permite. Lo confirmamos en la revisión.",
  stat2=dict(n="Menos de la mitad", d="de los choferes canadienses encuestados (45,3 %) dice recibir pago por espera, y más de la mitad dice que la espera ocurre con frecuencia o casi siempre."),
  uc0act="Avisamos al dueño por correo o SMS (WhatsApp próximamente) y escalamos según sus reglas si no responde. Próximamente: ubicación en vivo y avisos de retraso a despacho cuando la ETA supera la hora de la cita.",
  uc0proof="un registro de eventos con hora para la policía y su aseguradora.",
  uc2act="Corremos el reloj de espera desde la hora de la cita según su confirmación de tarifa y preparamos la línea. El aviso de inicio de espera queda listo para que su despacho lo envíe. Líneas de pernocta, TONU y almacenaje: próximamente.",
  uc2proof="confirmación de la cita, horas de entrada y salida según su GPS o el registro del chofer con foto, y la cláusula de la confirmación de tarifa.",
  uc3t="Factura revisada antes de enviarla (próximamente)",
  mod0note="Mismo precio con los datos de su telemática o GPS (si su contrato lo permite) o con nuestros equipos.",
  mod0bul1="Avisos de retraso (próximamente) y coordinación: citas, ETA, revisión de PO",
  mod2note="Precio fijo por camión, paquetes de evidencia ilimitados. Sin cargo por carga.",
  mod2bul=["Espera documentada, con la línea preparada", "TONU, pernocta y almacenaje (próximamente)", "Factura revisada antes de enviarla (próximamente)", "Avisos listos a tiempo para su despacho y paquetes de evidencia listos", "Usted factura y cobra a su nombre"],
  alert2="Unidad 214 en CD Brampton: tiempo libre terminó 09:58. Aviso listo para su despacho. Espera 2 h 15 min = $168.75 a su tarifa. ¿Aprobar?",
  phOld="bróker avisado", phNew="aviso listo para despacho",
  faq1a="No siempre. Si los datos de su GPS o telemática se pueden compartir según su contrato, partimos con ellos. Sin telemática, los choferes marcan llegada y salida con una foto en nuestra app; la ubicación del teléfono se guarda solo en ese momento, nunca en segundo plano. Si no, instalamos equipos certificados para Canadá (ISED): una instalación (desde $59) y un alquiler mensual desde $10, por 12 meses.",
  plAdd=" ¿Quiere empezar por un solo problema? El piloto puede partir solo con Cobrar, sin equipos.",
  esCta="Agregar esta estimación a mi solicitud",
  title="Datos de flota que facturan, cumplen y protegen | CapacityOn",
 ),
}

for L, c in C.items():
    t = T[L]
    t["bullets"][0] = c["bullet0"]
    t["steps"][0]["d"] = c["step0"]
    t["bNote"] = c["bNote"]
    t["stats"][2].update(c["stat2"])
    t["ucs"][0]["act"] = c["uc0act"]; t["ucs"][0]["proof"] = c["uc0proof"]
    t["ucs"][2]["act"] = c["uc2act"]; t["ucs"][2]["proof"] = c["uc2proof"]
    t["ucs"][3]["t"] = c["uc3t"]
    t["mods"][0]["note"] = c["mod0note"]; t["mods"][0]["bul"][1] = c["mod0bul1"]
    t["mods"][2]["note"] = c["mod2note"]; t["mods"][2]["bul"] = c["mod2bul"]
    t["alerts"][2]["m"] = c["alert2"]
    assert c["phOld"] in t["phAlt"], (L, "phAlt")
    t["phAlt"] = t["phAlt"].replace(c["phOld"], c["phNew"])
    t["faqs"][1]["a"] = c["faq1a"]
    if c["plAdd"].strip() not in t["plD"]:
        t["plD"] += c["plAdd"]
    t["esCta"] = c["esCta"]

# S11: neutral Spanish (alquiler instead of the Chilean arriendo)
es = json.dumps(T["es"], ensure_ascii=False)
for a, b in [("Arriendo", "Alquiler"), ("arriendo", "alquiler"), ("Arrendar", "Alquilar"), ("arrendar", "alquilar"), ("arrendado", "alquilado")]:
    es = es.replace(a, b)
T["es"] = json.loads(es)

raw = raw[:s] + json.dumps(T, ensure_ascii=False, indent=1) + raw[e:]

# S8: FormSubmit spam blacklist
old = 'var data = { _subject: subject, _template: "table", _captcha: "false",'
assert raw.count(old) == 1
raw = raw.replace(old, 'var data = { _subject: subject, _template: "table", _captcha: "false", _blacklist: "casino, crypto, backlinks, seo services, loan offer, viagra",')
P.write_text(raw)

# S7: same title in the three languages (build.py)
B = pathlib.Path("/home/claude/build/src/build.py")
b = B.read_text()
for L in ("fr", "es"):
    old_t = {"fr": "Suivi de remorques et chaîne du froid | CapacityOn", "es": "Datos de flota que facturan y protegen | CapacityOn"}[L]
    assert old_t in b, L
    b = b.replace(old_t, C[L]["title"])
B.write_text(b)
print("v13 patched")
