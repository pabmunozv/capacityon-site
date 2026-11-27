"""v12.2 (27-nov-2026): load coordination is part of Protect ($39); delay alerts and coordination listed in Protect bullets."""
import json, pathlib
P = pathlib.Path("/home/claude/build/project/Main.dc.html")
s = P.read_text()
i = s.index("var T = {") + len("var T = ")
T, end = json.JSONDecoder().raw_decode(s[i:])
T["en"]["ucPrice"][4] = "$39/asset/mo (Protect)"
T["fr"]["ucPrice"][4] = "39 $/actif/mois (Protéger)"
T["es"]["ucPrice"][4] = "$39/activo/mes (Proteger)"
T["en"]["mods"][0]["bul"].insert(1, "Delay alerts and load coordination: appointments, ETA, PO checks")
T["fr"]["mods"][0]["bul"].insert(1, "Alertes de retard et coordination : rendez-vous, ETA, bons de commande")
T["es"]["mods"][0]["bul"].insert(1, "Avisos de retraso y coordinación: citas, ETA, revisión de PO")
s = s[:i] + json.dumps(T, indent=1, ensure_ascii=False) + s[i + end:]
P.write_text(s)
print("ok")
