# v12.4 (28-nov-2026): included-price labels

Owner request: the cards "Invoice checked before it goes out" and "Loads coordinated, not chased" now read "Included in Bill ($19/truck/mo)" and "Included in Protect ($39/asset/mo)" (FR/ES equivalents), so they don't look like extra fees.

# v12.3 (28-nov-2026): owner-approved review fixes

Applied with `src/patch_v12d.py` plus a follow-up edit (new FAQ moved after "What happens after the pilot?"; renewal answer says "renew for another 12 months, or ask us about other terms", since month-to-month is quote-only).
1. Calculator: removed "Prefer to buy devices? Cost +15%" (devices stay CapacityOn's).
2. Device note (owner wording): "All prices plus tax. 12-month term. We maintain and replace them when needed."
3. Bill bullets: "Notices ready on time for your dispatcher" (not "sent"); added "Invoice checked before it goes out".
4. FAQ "What does it do on its own?": notices to customers are drafted for the client's team to send.
5. Comply use case: checks the BOL instruction (e.g. Protect from freezing) and assigned equipment before dispatch.
6. New FAQ "What happens after 12 months?" (rent continues; covers connectivity, maintenance and replacement; price fixed for the term). The free refresh on renewal stays an offer, not published.
7. How it works subtitle: "Three steps for you, five behind the scenes."

# v12.2 (27-nov-2026): coordination is part of Protect

Owner decision 27-nov-2026: "Loads coordinated, not chased" is included in Protect ($39/asset/mo); its value is also cited in Bill (the confirmed appointment starts the detention clock). Protect bullets add delay alerts and load coordination. Applied with `src/patch_v12c.py`.

# v12.1 (27-nov-2026): pilot price not published

Owner decision 27-nov-2026: the pilot card no longer shows a number. It reads "Quoted after a free review" (FR/ES equivalents); the pilot is priced after a free 30-minute review of the fleet's assets and data. Internal floor: $1,490, adjusted to the asset mix (not published). Module prices, device table and calculator stay public. Applied with `src/patch_v12b.py`.

# v12 (27-nov-2026): approved value messaging

Approved by the owner on 27-nov-2026 (doc "CapacityOn — Casos de uso y propuesta de valor (consolidado)"). Applied with `src/patch_v12.py`; edit `src/Main.dc.html` directly from now on.

1. No "ELD" anywhere (EN/ES) and no "DCE" (FR): replaced by "telematics or GPS" / "télématique ou GPS" / "telemática o GPS", including the privacy pages. The form field id `e-eld` is internal only.
2. Hero subtitle adds "one record per load" (EN/FR/ES).
3. Use cases: 3 → 5 ("Five places to start").
   - Know when assets move: adds the delay alert (ETA from the truck's current location vs. the appointment time, sent to dispatch).
   - Bill every extra charge: the clock starts at the appointment time under the rate confirmation; adds layover; we no longer "notify the broker" — the start-of-detention notice is ready for the client's dispatcher to send (consistent with "we never contact your customers about payment").
   - New: "Invoice checked before it goes out" (+$19/truck/mo, part of Bill).
   - New: "Loads coordinated, not chased" (included in the 90-day pilot; packaging after the pilot to be decided).
4. Form "what to solve first" adds "Invoice checks and load coordination".
5. Footer line "We also source cooler trailers and reefer vans" removed (off-thesis).

## How to rebuild (v12)
Build inputs live under /home/claude/build: project/Main.dc.html, src/runtime.js, fonts/<family>/files/*.woff2 (from assets/fonts), logo/ (favicon.svg → capacityon-icon.svg, favicon-32.png, apple-touch-icon.png → capacityon-icon-192.png, assets/icon-512.png → capacityon-icon-512.png), shared-record.svg. Run `python3 src/build.py`, `python3 src/privacy.py`, `python3 src/prerender.py`, then copy dist/ into the repo root.

# CapacityOn website v11.2: build notes (26-nov-2026)

Source of truth for the copy and the template: `code/Main.dc.v11.2.html` (this project). The build scripts live in `code/capacityon-website-source.zip`, under web/src. Pages are rendered with the privacy-page generator (`code/privacy.py`).

## Changes in v11.2 (published, commit 29f486d in pabmunozv/capacityon-site)
1. Copy, EN/FR/ES:
   - Removed the "24/7", "AI agent calls the driver", "followed up until someone answers" and "Invoice + proof sent" claims.
   - Reefer connector now reads "Carrier units; Thermo King via thermograph".
   - The provider FAQ no longer promises Motive. It now says "where your provider and its terms allow".
   - "Certified devices" became "certified for use in Canada (ISED)".
   - "Owner called" became "Owner alerted".
   - Removed the dead strings esMin ($500 minimum) and esFee (performance fee). They were never displayed.
2. Form: posts to FormSubmit, https://formsubmit.co/ajax/contact@capacityon.com. Two safeguards:
   - A `_honey` honeypot field.
   - A mailto fallback if FormSubmit fails or is not activated yet.

   **The first real submission sends an activation email to contact@. Someone on the team must click the link.**
3. Single CTA "Book a 30-min fleet review" (FR/ES equivalents), with the secondary CTA "See pricing".
   - Nav links: Use cases, Pilot, Pricing, FAQ. They are hidden on mobile.
   - The pilot section now comes before pricing.
   - Pilot text adds "the pilot report is yours either way".
4. Privacy policy pages: /privacy/, /fr/confidentialite/, /es/privacidad/. They are linked from the form and the footer, and listed in the sitemap.
   - Analytics: Cloudflare Web Analytics was chosen. Waiting for the account and site token. When it arrives, update the privacy policy, because it currently says "no analytics".

## How to rebuild
- `python3 patch.py` is the one-off script that applied these edits to the v11.1 source. From now on, edit Main.dc.v11.2.html directly.
- Then run `python3 src/build.py` and `python3 src/prerender.py`.
- Copy `dist/` into the repo, commit and push. GitHub Pages deploys within about 1 minute.

## v13 (28-nov-2026): changes accepted from the IAsistente review CAPON-2026-001
- **Telematics (C6):** "where your contract allows".
- **No telematics (S1, C4):** drivers check in by phone with a photo. Location is saved only at check-in, never in the background.
- **"Coming" labels:**
  - C7: live location and delay alerts.
  - C8: TONU, layover, storage and the invoice check.
  - C10: WhatsApp. Owner alerts now go by email or SMS.
- **C5:** "evidence pack" replaces "claim packet".
- **C2:** the Bill alert reads "notice ready for your dispatcher".
- **C1:** the pilot can start with Bill alone, with no devices.
- **S5:** stat now reads "Fewer than half (45.3%)…", plus the frequency line from the same Truck News survey (24-sep-2025, n=401).
- **S7:** FR and ES titles aligned with EN.
- **S8:** FormSubmit `_blacklist`.
- **S9:** button reads "Add this estimate to my request".
- **S11:** Spanish uses "alquiler", not "arriendo".
- Patch script: `src/patch_v13.py`.
