"""v12.1 (27-nov-2026): pilot price no longer published; quoted after a free 30-min fleet review."""
import json, pathlib
P = pathlib.Path("/home/claude/build/project/Main.dc.html")
s = P.read_text()
i = s.index("var T = {") + len("var T = ")
T, end = json.JSONDecoder().raw_decode(s[i:])
T["en"]["plPrice"] = "Quoted after a free review"
T["en"]["plD"] = ("Up to 5 assets (max. 2 reefer connectors) for 90 days. Setup, devices, installs and all modules included. "
                  "We price it after a free 30-minute review of your assets and data, so you pay for your fleet, not an average. "
                  "Continue and there is no setup fee: the pilot already covers it. No obligation after the pilot. The pilot report is yours either way.")
T["fr"]["plPrice"] = "Prix fixé après une évaluation gratuite"
T["fr"]["plD"] = ("Jusqu'à 5 actifs (max. 2 connecteurs frigo) pendant 90 jours. Mise en place, appareils, installation et tous les modules inclus. "
                  "Le prix est fixé après une évaluation gratuite de 30 minutes de vos actifs et de vos données : vous payez pour votre flotte, pas pour une moyenne. "
                  "Si vous continuez, aucuns frais de mise en place : le projet pilote les couvre déjà. Aucune obligation après le projet pilote. "
                  "Le rapport du projet pilote vous appartient dans tous les cas.")
T["es"]["plPrice"] = "Se cotiza tras una evaluación gratuita"
T["es"]["plD"] = ("Hasta 5 activos (máx. 2 conectores de frío) por 90 días. Puesta en marcha, equipos, instalación y todos los módulos incluidos. "
                  "Lo cotizamos después de una evaluación gratuita de 30 minutos de sus activos y datos: usted paga por su flota, no por un promedio. "
                  "Si continúa, no paga puesta en marcha: el piloto ya la cubre. Sin obligación después del piloto. El informe del piloto es suyo en cualquier caso.")
s = s[:i] + json.dumps(T, indent=1, ensure_ascii=False) + s[i + end:]
assert "1,490" not in s and "1 490" not in s and "1.490" not in s
P.write_text(s)
print("ok")
