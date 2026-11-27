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
