"""v12.3 (28-nov-2026): owner-approved review fixes.
1 no device purchase option; 2 devices stay ours (rent continues); 3-4 notices drafted for the client's team;
5 invoice check in Bill; 6 BOL instruction + equipment check in Comply; 7 FAQ 'after 12 months'; 8 how-it-works subtitle."""
import json, pathlib
P = pathlib.Path("/home/claude/build/project/Main.dc.html")
s = P.read_text()
i = s.index("var T = {") + len("var T = ")
T, end = json.JSONDecoder().raw_decode(s[i:])
e, f, sp = T["en"], T["fr"], T["es"]

# 2 device note
e["dvNote"] = "All prices plus tax. 12-month term. Devices stay ours: we maintain and replace them when needed."
f["dvNote"] = "Tous les prix sont taxes en sus. Contrat de 12 mois. Les appareils restent à nous : nous les entretenons et les remplaçons au besoin."
sp["dvNote"] = "Todos los precios más impuestos. Contrato de 12 meses. Los equipos siguen siendo nuestros: los mantenemos y reemplazamos cuando hace falta."

# 3 + 5 Bill bullets
e["mods"][2]["bul"] = ["Detention, TONU, layover and storage documented", "Invoice checked before it goes out",
                       "Notices ready on time for your dispatcher, claim packets ready", "You invoice and get paid in your own name"]
f["mods"][2]["bul"] = ["Temps d'attente, TONU, coucher et entreposage documentés", "Facture vérifiée avant l'envoi",
                       "Avis prêts à temps pour votre répartition, dossiers prêts", "Vous facturez et encaissez à votre nom"]
sp["mods"][2]["bul"] = ["Espera, TONU, pernocta y almacenaje documentados", "Factura revisada antes de enviarla",
                        "Avisos listos a tiempo para su despacho y paquetes de reclamo listos", "Usted factura y cobra a su nombre"]

# 4 FAQ: what does it do on its own
e["faqs"][5]["a"] = "Internal alerts and follow-ups you turn on. Notices to your customers are drafted for your team to send. Anything that bills or pays waits for your approval."
f["faqs"][5]["a"] = "Les alertes internes et les relances que vous activez. Les avis à vos clients sont préparés pour que votre équipe les envoie. Tout ce qui facture ou paie attend votre approbation."
sp["faqs"][5]["a"] = "Las alertas internas y los seguimientos que usted active. Los avisos a sus clientes quedan listos para que su equipo los envíe. Todo lo que cobra o paga espera su aprobación."

# 6 Comply use case
e["ucs"][1]["act"] = "Check the BOL instruction (e.g. Protect from freezing) and the assigned equipment before dispatch. During the trip, alert the driver and dispatch, follow up until it is fixed, and log the excursion."
f["ucs"][1]["act"] = "Vérification de la consigne du connaissement (p. ex. Protéger du gel) et de l'équipement assigné avant le départ. En route, alerte au chauffeur et à la répartition, suivi jusqu'à correction, écart consigné."
sp["ucs"][1]["act"] = "Revisamos la instrucción del BOL (por ejemplo, Protect from freezing) y el equipo asignado antes de despachar. En ruta, avisamos al chofer y a despacho, damos seguimiento hasta corregirlo y registramos el desvío."

# 7 FAQ after 12 months (insert after 'How long is the contract?', index 2)
e["faqs"].insert(3, {"q": "What happens after 12 months?", "a": "You renew month by month or for another 12 months. The device rent continues: it covers connectivity, maintenance and replacing devices when needed, because the devices stay ours. Your price stays fixed for your contract term."})
f["faqs"].insert(3, {"q": "Que se passe-t-il après 12 mois?", "a": "Vous renouvelez au mois ou pour 12 autres mois. La location des appareils continue : elle couvre la connectivité, l'entretien et le remplacement au besoin, car les appareils restent à nous. Votre prix reste fixe pendant votre contrat."})
sp["faqs"].insert(3, {"q": "¿Qué pasa después de 12 meses?", "a": "Renueva mes a mes o por otros 12 meses. El arriendo de equipos sigue: cubre conectividad, mantención y reemplazo cuando hace falta, porque los equipos siguen siendo nuestros. Su precio queda fijo durante su contrato."})

# 8 how it works subtitle
e["hSub"] = "Three steps for you, five behind the scenes. We set it up with you."
f["hSub"] = "Trois étapes pour vous, cinq en coulisses. Nous faisons la mise en place avec vous."
sp["hSub"] = "Tres pasos para usted, cinco detrás. Lo configuramos con usted."

s = s[:i] + json.dumps(T, indent=1, ensure_ascii=False) + s[i + end:]
# 1 remove purchase note from calculator
assert "notes.push(t.esBuy);\n" in s
s = s.replace("notes.push(t.esBuy);\n", "", 1)
P.write_text(s)
print("ok", [len(T[L]["faqs"]) for L in T])
