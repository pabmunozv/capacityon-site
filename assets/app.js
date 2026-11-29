/* CapacityOn static runtime: renders the page template (sc-for / sc-if / {{holes}}) with plain DOM. */
(function () {
  "use strict";
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    for (var k in patch) { if (Object.prototype.hasOwnProperty.call(patch, k)) { this.state[k] = patch[k]; } }
    if (this.__render) { this.__render(); }
  };
  window.DCLogic = DCLogic;

  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  function lookup(path, scope) {
    if (path === "true") { return true; }
    if (path === "false") { return false; }
    var parts = path.split("."), v = scope[parts[0]];
    for (var i = 1; i < parts.length; i++) { if (v == null) { return undefined; } v = v[parts[i]]; }
    return v;
  }
  function interp(str, scope) {
    return str.replace(HOLE, function (_, p) { var v = lookup(p, scope); return v == null ? "" : String(v); });
  }
  function whole(str) { var m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(str); return m ? m[1] : null; }

  function renderNodes(nodes, scope, out) {
    for (var i = 0; i < nodes.length; i++) { renderNode(nodes[i], scope, out); }
  }
  function renderNode(node, scope, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) { return; }
    var tag = node.localName;
    if (tag === "sc-for") {
      var list = lookup(whole(node.getAttribute("list")) || "", scope) || [];
      var as = node.getAttribute("as") || "item";
      for (var j = 0; j < list.length; j++) {
        var s = Object.create(scope); s[as] = list[j];
        renderNodes(node.childNodes, s, out);
      }
      return;
    }
    if (tag === "sc-if") {
      if (lookup(whole(node.getAttribute("value")) || "", scope)) { renderNodes(node.childNodes, scope, out); }
      return;
    }
    if (node.hasAttribute("data-sc-for")) {
      var items = lookup(whole(node.getAttribute("data-sc-for")) || "", scope) || [];
      var alias = node.getAttribute("data-sc-as") || "item";
      var bare = node.cloneNode(true);
      bare.removeAttribute("data-sc-for"); bare.removeAttribute("data-sc-as");
      for (var q = 0; q < items.length; q++) {
        var s2 = Object.create(scope); s2[alias] = items[q];
        renderNode(bare, s2, out);
      }
      return;
    }
    var el = node.cloneNode(false);
    var attrs = Array.prototype.slice.call(node.attributes);
    for (var a = 0; a < attrs.length; a++) {
      var name = attrs[a].name, val = attrs[a].value;
      if (name.indexOf("hint-") === 0) { el.removeAttribute(name); continue; }
      if (/^on/i.test(name)) {
        el.removeAttribute(name);
        var p = whole(val), fn = p ? lookup(p, scope) : null;
        if (typeof fn === "function") { el.addEventListener(name.slice(2).toLowerCase(), fn); }
        continue;
      }
      if (val.indexOf("{{") !== -1) { el.setAttribute(name, interp(val, scope)); }
    }
    renderNodes(node.childNodes, scope, el);
    out.appendChild(el);
  }

  function snapshot(root) {
    var s = {};
    Array.prototype.forEach.call(root.querySelectorAll("input,select,textarea"), function (el) {
      if (el.type === "checkbox" || el.type === "radio") { s["c|" + el.name + "|" + el.value] = el.checked; }
      else if (el.id) { s["v|" + el.id] = el.value; }
    });
    return s;
  }
  function restore(root, s) {
    Array.prototype.forEach.call(root.querySelectorAll("input,select,textarea"), function (el) {
      if (el.type === "checkbox" || el.type === "radio") {
        var k = "c|" + el.name + "|" + el.value; if (k in s) { el.checked = s[k]; }
      } else if (el.id && ("v|" + el.id) in s) { el.value = s["v|" + el.id]; }
    });
  }

  window.__dcMount = function (Component, props) {
    var tpl = document.getElementById("dc-tpl");
    var root = document.getElementById("app");
    var inst = new Component(props);
    var first = true;
    inst.__render = function () {
      var keep = first ? {} : snapshot(root);
      var ae = document.activeElement, fid = (ae && ae.id && root.contains(ae)) ? ae.id : null, sel = null;
      try { if (fid && ae.selectionStart != null) { sel = [ae.selectionStart, ae.selectionEnd]; } } catch (e) {}
      var vals = inst.renderVals();
      var frag = document.createDocumentFragment();
      renderNodes(tpl.content.childNodes, vals, frag);
      root.innerHTML = "";
      root.appendChild(frag);
      restore(root, keep);
      if (fid) { var nf = document.getElementById(fid); if (nf) { nf.focus({ preventScroll: true }); try { if (sel) { nf.setSelectionRange(sel[0], sel[1]); } } catch (e) {} } }
      first = false;
      if (props.onRender) { props.onRender(inst.state); }
    };
    inst.__render();
    return inst;
  };
})();


class Component extends DCLogic {
renderVals() {
var EMAIL = "contact@capacityon.com";
var IC = {
shield: "M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6zM9 12l2 2 4-4",
temp: "M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0zM12 10v7",
bill: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",
check: "M6 3h9l4 4v14H6zM9 14l2 2 4-4",
chat: "M4 5h16v11H9l-5 4zM8 10h8"
};
var COL = ["#B42318", "#0A7A5A", "#C2410C", "#0A5E8A", "#0D1B2A"];
var T = {
 "en": {
  "cta": "Book a 30-min fleet review",
  "ctaShort": "Book a review",
  "cta2": "See pricing",
  "tagline": "Fleet data, turned into done work.",
  "eyebrow": "Automated back office for fleets · Ontario",
  "h1": "Save money. Stay compliant. Bill every charge.",
  "sub": "CapacityOn turns your GPS, trackers and temperature sensors into one record per load, and into action: alerts that get followed up, records ready for audits, and extra charges billed with proof. You approve.",
  "bullets": [
   "Works with your telematics where your contract allows, our sensors, or your drivers' phones",
   "You approve anything that bills",
   "No 3-year contract"
  ],
  "phAlt": "Example phone feed with three alerts. Protect: trailer 53-112 door opened at 2:14 AM in a Mississauga yard with no load scheduled; owner alerted. Comply: reefer T-08 at 7.4 °C, set 2 to 4 °C, for 18 minutes; driver and dispatch alerted; excursion logged. Bill: unit 214 at Brampton DC past free time; notice ready for dispatch; detention 2 h 15 min = $168.75 waiting for approval.",
  "phCap": "Example · simulated data",
  "pbT": "Your trucks already produce the data. Most of it never turns into action.",
  "pbSub": "Alerts come too late, temperature records are missing when an audit or claim arrives, and extra charges go unbilled. Each one costs money.",
  "stats": [
   {
    "p": "Protect",
    "n": "~970",
    "d": "trailers stolen in Canada in 2025, up from ~570 in 2024. Only 44% were recovered.",
    "s": "Équité Association, preliminary, via Truck News, Feb 2026 ¹"
   },
   {
    "p": "Comply",
    "n": "Every excursion",
    "d": "(temperature out of range) on a drug shipment must be investigated and documented. The record is kept until 1 year after the product expires.",
    "s": "Health Canada GUI-0069 ²"
   },
   {
    "p": "Bill",
    "n": "Fewer than half",
    "d": "of Canadian drivers surveyed (45.3%) say they get paid for detention, and over half say detention happens frequently or almost always.",
    "s": "Truck News reader survey, Sept 2025, n=401 ³"
   }
  ],
  "hT": "How it works",
  "hSub": "Three steps for you, five behind the scenes. We set it up with you.",
  "steps": [
   {
    "t": "Connect",
    "d": "Use your GPS or telematics data where your provider allows it, install our trackers and sensors, or start with driver check-ins on the phone. We confirm the best path on the review."
   },
   {
    "t": "We watch and act",
    "d": "Rules check every event as it arrives and send the alerts, notices and follow-ups you choose. Our team sets and tunes them with you."
   },
   {
    "t": "You approve",
    "d": "Anything that bills or pays waits for your OK. Records and packets are filed by load."
   }
  ],
  "bNote": "Works alongside your current GPS or telematics where your contract allows it. We confirm it on the review.",
  "pT": "Founding fleet pilot: 90 days",
  "pSub": "CapacityOn is new. We are looking for our first Ontario fleets, and you work directly with our team.",
  "ps": [
   {
    "w": "Week 0",
    "t": "Scope",
    "d": "A 30-minute call to pick the trucks, the problems to solve and success measures, in writing."
   },
   {
    "w": "Days 1–30",
    "t": "Install and baseline",
    "d": "Trackers go in or your data is connected, and we record every event."
   },
   {
    "w": "Days 31–60",
    "t": "Actions on",
    "d": "Alerts, records and charge drafts go live. You approve anything that bills."
   },
   {
    "w": "Days 61–90",
    "t": "Review",
    "d": "We go through the results together. You decide: continue, adjust or stop."
   }
  ],
  "getT": "What you get:",
  "getD": "a pilot report, every alert, record and charge handled, what it saved or recovered, and a clear recommendation.",
  "fTitle": "Questions",
  "faqs": [
   {
    "q": "How much does it cost?",
    "a": "$39 per asset per month, plus Comply (+$35 per reefer) or Bill (+$19 per truck) if you need them. Devices only if your telematics or GPS can't share data: one install fee, then a monthly rent. Setup from $990. All prices in CAD, plus tax. We confirm your price in writing before anything is installed."
   },
   {
    "q": "Do I need new hardware?",
    "a": "Not always. If your GPS or telematics data can be shared under your contract, we start with it. With no telematics, drivers tap arrival and departure with a photo in our app; the phone's location is saved only at that moment, never in the background. Otherwise we install devices certified for use in Canada (ISED): one install fee (from $59) and a monthly rent from $10 on a 12-month term."
   },
   {
    "q": "How long is the contract?",
    "a": "A 90-day pilot, then 12 months billed monthly. No 3-year contract."
   },
   {
    "q": "What happens after the pilot?",
    "a": "You decide. If you continue, there is no setup fee: the pilot already covers it. If not, we pick up the devices."
   },
   {
    "q": "What happens after 12 months?",
    "a": "You can renew for another 12 months, or ask us about other terms. The device rent continues: it covers connectivity, maintenance and replacing devices when needed, because the devices stay ours. Your price stays fixed for your contract term."
   },
   {
    "q": "I already use Samsara, Geotab or another provider.",
    "a": "Keep it. Where your provider and its terms allow data sharing, CapacityOn works from that data and adds the follow-up, the records and the charge lines. We confirm this for your provider on the scoping call."
   },
   {
    "q": "What does it do on its own?",
    "a": "Internal alerts and follow-ups you turn on. Notices to your customers are drafted for your team to send. Anything that bills or pays waits for your approval."
   },
   {
    "q": "Do you collect money from my customers?",
    "a": "No. You invoice and get paid in your own name. We give you the proof and the charge lines, and we never contact your customers about payment."
   },
   {
    "q": "Will this lower my insurance?",
    "a": "We don't promise discounts. Some insurers use telematics data to rate fleets, and the result can go either way. Our records can support conversations with your broker and your claims."
   },
   {
    "q": "Who owns the data?",
    "a": "You do. You can export your records anytime. It is used only to run your service and is never sold. We track trucks, trailers and loads, not people."
   },
   {
    "q": "Who is CapacityOn for?",
    "a": "Ontario carriers, reefer fleets, couriers and trailer or equipment owners who want their data to save money, keep them compliant and get charges paid. We are now taking on our founding fleets, and every pilot is run directly by our team."
   }
  ],
  "cTitle": "Be one of our first Ontario fleets",
  "cSub": "Tell us what you want to solve first. We reply within two business days to set up a 30-minute review of your fleet.",
  "fName": "Name",
  "fCompany": "Company",
  "fContact": "Email or phone (WhatsApp)",
  "fTrucks": "Trucks",
  "truckOpts": [
   "1–9",
   "10–25",
   "26–50",
   "More than 50"
  ],
  "fMore": "Anything else? (optional)",
  "sendL": "Book my fleet review",
  "err": "Please fill in your name, company and an email or phone.",
  "alerts": [
   {
    "tag": "Protect",
    "m": "Trailer 53-112: door opened 2:14 AM, Mississauga yard. No load scheduled. Owner alerted, location shared. Reply 1 = expected, 2 = escalate.",
    "time": "2:15 AM"
   },
   {
    "tag": "Comply",
    "m": "Reefer T-08 at 7.4 °C (set 2–4 °C) for 18 min. Driver and dispatch alerted. Excursion logged on load 4471.",
    "time": "2:06 PM"
   },
   {
    "tag": "Bill",
    "m": "Unit 214 at Brampton DC: free time ended 9:58 AM. Notice ready for your dispatcher. Detention 2 h 15 min = $168.75 at your rate. Approve?",
    "time": "12:14 PM"
   }
  ],
  "sum": "Today: 3 events handled · 1 charge waiting for your OK",
  "ucT": "Five places to start",
  "ucSub": "Each one starts from data your trucks already produce. We set the rules with you.",
  "lWhen": "When",
  "lDo": "We",
  "lGet": "You get",
  "lProof": "Proof:",
  "ucs": [
   {
    "tag": "Protect & act",
    "t": "Know when assets move",
    "when": "A door opens or a trailer moves outside approved hours, or a truck is running late for its appointment.",
    "act": "Alert the owner by email or SMS (WhatsApp coming) and escalate by your rules if there is no answer. Coming: live location sharing, and delay alerts to dispatch when the ETA from the truck's current location passes the appointment time.",
    "get": "Minutes to react, not the next morning.",
    "proof": "a time-stamped event log for police and your insurer."
   },
   {
    "tag": "Stay compliant",
    "t": "Defend every cold load",
    "when": "Reefer or cargo temperature leaves its range, or the unit stops.",
    "act": "Check the BOL instruction (e.g. Protect from freezing) and the assigned equipment before dispatch. During the trip, alert the driver and dispatch, follow up until it is fixed, and log the excursion.",
    "get": "Loads saved early and a full-trip record for audits and claims.",
    "proof": "the temperature record filed with the BOL and POD."
   },
   {
    "tag": "Get paid",
    "t": "Bill every extra charge",
    "when": "A truck passes free time at a dock, waits overnight, or a load is cancelled after dispatch.",
    "act": "Start the detention clock at the appointment time under your rate confirmation and draft the line. The start-of-detention notice is ready for your dispatcher to send. Layover, TONU and storage lines: coming.",
    "get": "Charges billed with proof, after your approval.",
    "proof": "appointment confirmation, in and out times from your GPS or the driver's check-in with photo, and the rate confirmation clause."
   },
   {
    "tag": "Get paid",
    "t": "Invoice checked before it goes out (coming)",
    "when": "A load is delivered and its invoice is ready to send.",
    "act": "Check totals, provincial tax, the fuel surcharge for the pickup week, weight breaks and duplicates, and match the appointment, BOL, packing slip and POD.",
    "get": "Invoices right the first time, with fewer rejections.",
    "proof": "every flag shows the rule and the document behind it."
   },
   {
    "tag": "Save time",
    "t": "Loads coordinated, not chased",
    "when": "Tenders, appointment confirmations and “where is it?” emails pile up.",
    "act": "Read tenders and confirmations, keep every appointment on the load record, and draft answers on appointment, ETA and carrier. Invalid POs and loads with no carrier are flagged early.",
    "get": "Fewer emails, and every appointment on record.",
    "proof": "the email thread linked to the load record."
   }
  ],
  "moreT": "And more: bring us your problem",
  "moreD": "Same-day invoice packets, idle trailers and yard checks, rental equipment hours. If your trucks produce the data, we can build the rule and the action.",
  "moreCta": "Tell us what to solve",
  "fNeed": "What do you want to solve first?",
  "needOpts": [
   "Theft and asset alerts",
   "Cold-chain records",
   "Detention, TONU and other charges",
   "Invoice checks and load coordination",
   "Something else"
  ],
  "navPr": "Pricing",
  "ucPrice": [
   "$39/asset/mo",
   "+$35/reefer/mo",
   "+$19/truck/mo",
   "Included in Bill ($19/truck/mo)",
   "Included in Protect ($39/asset/mo)"
  ],
  "prTag": "Founding prices 2026–27",
  "prT": "Simple pricing",
  "prSub": "Pay per asset. Add only what you need. Prices in CAD, plus tax.",
  "mods": [
   {
    "tag": "Protect & act",
    "name": "Protect",
    "price": "$39",
    "unit": "/asset/mo + tax",
    "note": "Same price with your telematics or GPS data (where your contract allows) or with our devices.",
    "bul": [
     "Theft, door and movement alerts",
     "Delay alerts (coming) and load coordination: appointments, ETA, PO checks",
     "Escalation by your rules if no one answers",
     "Time-stamped event log for police and insurers"
    ]
   },
   {
    "tag": "Stay compliant",
    "name": "Comply",
    "price": "+$35",
    "unit": "/reefer/mo + tax",
    "note": "Or $25 per trip for occasional cold loads.",
    "bul": [
     "Temperature record for every load",
     "Excursion alerts with follow-up",
     "Reports ready for audits and claims"
    ]
   },
   {
    "tag": "Get paid",
    "name": "Bill",
    "price": "+$19",
    "unit": "/truck/mo + tax",
    "note": "Flat per truck, with unlimited evidence packs. No per-load charges.",
    "bul": [
     "Detention documented, with the line drafted",
     "TONU, layover and storage (coming)",
     "Invoice check before it goes out (coming)",
     "Notices ready on time for your dispatcher, evidence packs ready",
     "You invoice and get paid in your own name"
    ]
   }
  ],
  "strip": [
   {
    "t": "Setup from $990 + tax",
    "d": "One-time. Rules, onboarding and training for your fleet, quoted after a short call."
   }
  ],
  "incT": "Always included",
  "inc": [
   "Rule setup",
   "Dashboard",
   "Weekly report",
   "Onboarding and support",
   "Your data, exportable anytime"
  ],
  "terms": "No 3-year contract. 12 months, billed monthly.",
  "lock": "Your price stays fixed for your contract term. Prices in CAD, plus tax.",
  "esT": "Estimate your monthly price",
  "esSub": "Enter your fleet. You get a starting quote; we confirm it after the scoping call.",
  "esEld": "Trucks with your telematics/GPS",
  "esKit": "Trailers or vans with sensor kit",
  "esReef": "Reefer trailers",
  "esTat": "Trailers or equipment (tracker)",
  "esBill": "Add Bill to trucks",
  "esRent": "Rent hardware",
  "esMo": "Estimated monthly",
  "esSw": "Software",
  "esHw": "Hardware rental",
  "esSetup": "One-time setup",
  "esBuy": "Prefer to buy devices? Cost +15%, quoted.",
  "esTax": "CAD, plus tax. Reefers include Protect + Comply. Setup quoted for your fleet.",
  "esCta": "Add this estimate to my request",
  "plT": "90-day pilot",
  "plPrice": "Quoted after a free review",
  "plD": "Up to 5 assets (max. 2 reefer connectors) for 90 days. Setup, devices, installs and all modules included. We price it after a free 30-minute review of your assets and data, so you pay for your fleet, not an average. Continue and there is no setup fee: the pilot already covers it. No obligation after the pilot. The pilot report is yours either way. Want to start with one problem? The pilot can start with Bill alone, with no devices.",
  "foT": "Founding Fleet Program",
  "foD": "10 Ontario fleets: 15% off for 12 months, priority on custom rules and a direct line to our team.",
  "foGive": "In return: a case study with your results (named or anonymous) and two reference calls a year.",
  "foSpots": "Limited to the first 10 Ontario fleets. The offer ends when the spots are taken.",
  "fProv": "Current GPS or telematics provider",
  "provOpts": [
   "Samsara",
   "Geotab",
   "Motive",
   "Other",
   "None"
  ],
  "tm": "WhatsApp is a trademark of its owner.",
  "dgAlt": "How CapacityOn works: 1 install GPS, door and temperature sensors or use your telematics; 2 track live data; 3 see maps, charts and records; 4 act: the driver and dispatch get alerts, the BOL, POD and other documents are saved and available in the app, and charge lines are prepared with proof for your invoice; 5 value: react to theft in minutes, records ready for audits, charges billed with proof, secure document download anytime.",
  "dg1": "INSTALL",
  "dg1s": "GPS · door · temp, or your telematics",
  "dg2": "TRACK",
  "dg2s": "Live data",
  "dg3": "SEE",
  "dg3s": "Map, charts, records",
  "dg4": "ACT",
  "dg4s": "AI agents + back office",
  "dg5": "VALUE",
  "dgDoor": "DOOR",
  "dgCloud": "CLOUD",
  "dgActs": [
   "Alert to the driver",
   "Alert to dispatch",
   "BOL, POD + docs in the app",
   "Charge + proof, to invoice"
  ],
  "dgVals": [
   {
    "tag": "PROTECT",
    "t": "React to theft in minutes"
   },
   {
    "tag": "COMPLY",
    "t": "Records ready for audits"
   },
   {
    "tag": "GET PAID",
    "t": "Charges billed with proof"
   },
   {
    "tag": "DOCUMENTS",
    "t": "Secure download, anytime"
   }
  ],
  "dvT": "Devices, only if you need them",
  "dvSub": "No devices needed if your telematics or GPS can share data. Otherwise: one install fee per device, then a monthly rent.",
  "dvH1": "Device",
  "dvH2": "Install (once)",
  "dvH3": "Rent / month",
  "devs": [
   {
    "n": "Truck tracker",
    "u": "GPS for trucks without telematics that can share data",
    "i": "$99",
    "r": "$10"
   },
   {
    "n": "Trailer & door sensor kit",
    "u": "GPS, door and cargo temperature",
    "i": "$149",
    "r": "$25"
   },
   {
    "n": "Reefer connector",
    "u": "Reads Carrier units; Thermo King via thermograph",
    "i": "$249",
    "r": "$45"
   },
   {
    "n": "Battery tracker",
    "u": "Trailers and equipment, no wiring",
    "i": "$59 · self-install $29",
    "r": "$20"
   }
  ],
  "dvNote": "All prices plus tax. 12-month term. We maintain and replace them when needed.",
  "esTrk": "Trucks with our tracker",
  "esInst": "One-time device installs",
  "esLarge": "Over 50 assets: setup quoted from $4,990.",
  "esSetupFrom": "From $990",
  "fdT": "Who you'll work with",
  "fdP": "A Toronto team that knows trucking from the inside. We've seen both sides of a cargo claim: the operation that knows what happened, and the file that can't prove it. Pilot fleets work directly with our team, not a call centre.",
  "team": [
   {
    "t": "Operations",
    "d": "Transportation and distribution in Canada"
   },
   {
    "t": "Compliance & claims",
    "d": "Legal training, records that hold up"
   },
   {
    "t": "Data & automation",
    "d": "Telematics, AI agents and integrations"
   }
  ],
  "fdSign": "The CapacityOn team",
  "micro": "Your request goes straight to our team.",
  "privacy": "We use your details only to answer this request and never sell them.",
  "sentT": "Request received",
  "sentD": "Thank you. We reply within two business days. Need us sooner? Write to",
  "mailSubj": "CapacityOn pilot request",
  "req": "Required.",
  "pick": "Select…",
  "foot": "CapacityOn · Toronto, Ontario",
  "cold": "We also source cooler trailers and reefer vans in the Greater Toronto Area.",
  "srcT": "References:",
  "ctaMicro": "30 minutes on your fleet. No cost, no obligation.",
  "privLink": "Privacy policy",
  "sending": "Sending…",
  "mailT": "Almost done",
  "mailD": "Your email app should have opened with your request. Press send there. If it didn't open, write to",
  "navUc": "Use cases",
  "navPl": "Pilot",
  "navFaq": "FAQ"
 },
 "fr": {
  "cta": "Réserver une revue de flotte (30 min)",
  "ctaShort": "Réserver une revue",
  "cta2": "Voir les prix",
  "tagline": "Les données de votre flotte, transformées en travail fait.",
  "eyebrow": "Gestion administrative automatisée pour flottes · Ontario",
  "h1": "Économisez. Restez conforme. Facturez tout.",
  "sub": "CapacityOn transforme votre GPS, vos traceurs et vos sondes de température en un dossier par chargement et en actions : alertes suivies jusqu'au bout, registres prêts pour les audits et frais accessoires facturés avec preuves. Vous approuvez.",
  "bullets": [
   "Fonctionne avec votre télématique si votre contrat le permet, nos capteurs ou le téléphone de vos chauffeurs",
   "Vous approuvez tout ce qui est facturé",
   "Pas de contrat de 3 ans"
  ],
  "phAlt": "Exemple de fil d'alertes sur téléphone. Protéger : porte de la remorque 53-112 ouverte à 2 h 14 dans une cour de Mississauga sans chargement prévu; propriétaire alerté. Conformité : groupe frigorifique T-08 à 7,4 °C, consigne 2 à 4 °C, pendant 18 minutes; écart consigné. Facturer : unité 214 au CD de Brampton au-delà du temps libre; avis prêt pour la répartition; 2 h 15 d'attente, 168,75 $, en attente d'approbation.",
  "phCap": "Exemple · données simulées",
  "pbT": "Vos camions produisent déjà les données. La plupart ne mènent à aucune action.",
  "pbSub": "Les alertes arrivent trop tard, les registres de température manquent lors d'un audit ou d'une réclamation, et les frais accessoires ne sont pas facturés. Chaque cas coûte de l'argent.",
  "stats": [
   {
    "p": "Protéger",
    "n": "~970",
    "d": "remorques volées au Canada en 2025, contre ~570 en 2024. Seulement 44 % ont été retrouvées.",
    "s": "Équité Association, données préliminaires, via Truck News, févr. 2026 ¹"
   },
   {
    "p": "Conformité",
    "n": "Chaque écart",
    "d": "de température sur un envoi de médicaments doit être évalué et documenté. Le registre est conservé jusqu'à 1 an après la péremption du produit.",
    "s": "Santé Canada, GUI-0069 ²"
   },
   {
    "p": "Facturer",
    "n": "Moins de la moitié",
    "d": "des chauffeurs canadiens sondés (45,3 %) disent être payés pour le temps d'attente, et plus de la moitié disent que l'attente est fréquente ou presque systématique.",
    "s": "Sondage des lecteurs de Truck News, sept. 2025, n=401 ³"
   }
  ],
  "hT": "Comment ça marche",
  "hSub": "Trois étapes pour vous, cinq en coulisses. Nous faisons la mise en place avec vous.",
  "steps": [
   {
    "t": "Connecter",
    "d": "Utilisez les données de votre GPS ou télématique si votre fournisseur le permet, installez nos traceurs et capteurs, ou commencez avec l'enregistrement des chauffeurs sur téléphone. Nous confirmons la meilleure option lors de l'évaluation."
   },
   {
    "t": "Nous surveillons et agissons",
    "d": "Des règles vérifient chaque événement dès qu'il arrive et envoient les alertes, avis et relances que vous choisissez. Notre équipe les configure et les ajuste avec vous."
   },
   {
    "t": "Vous approuvez",
    "d": "Tout ce qui facture ou paie attend votre accord. Registres et dossiers sont classés par chargement."
   }
  ],
  "bNote": "Fonctionne avec votre GPS ou télématique actuel si votre contrat le permet. Nous le confirmons lors de l'évaluation.",
  "pT": "Projet pilote pour flottes fondatrices : 90 jours",
  "pSub": "CapacityOn est nouveau. Nous cherchons nos premières flottes en Ontario, et vous travaillez directement avec notre équipe.",
  "ps": [
   {
    "w": "Semaine 0",
    "t": "Cadrage",
    "d": "Un appel de 30 minutes pour choisir les camions, les problèmes à régler et les mesures de réussite, par écrit."
   },
   {
    "w": "Jours 1–30",
    "t": "Installation et point de départ",
    "d": "Les traceurs sont installés ou vos données branchées, et nous enregistrons chaque événement."
   },
   {
    "w": "Jours 31–60",
    "t": "Actions activées",
    "d": "Alertes, registres et brouillons de frais sont activés. Vous approuvez tout ce qui est facturé."
   },
   {
    "w": "Jours 61–90",
    "t": "Bilan",
    "d": "Nous passons les résultats en revue ensemble. Vous décidez : continuer, ajuster ou arrêter."
   }
  ],
  "getT": "Vous recevez :",
  "getD": "un rapport du projet pilote, chaque alerte, registre et frais traité, ce qui a été économisé ou récupéré, et une recommandation claire.",
  "fTitle": "Questions",
  "faqs": [
   {
    "q": "Combien ça coûte?",
    "a": "39 $ par actif par mois, plus Conformité (+35 $ par remorque frigo) ou Facturer (+19 $ par camion) au besoin. Des appareils seulement si votre télématique ou GPS ne partage pas ses données : des frais d'installation, puis une location mensuelle. Mise en place dès 990 $. Tous les prix en $ CA, taxes en sus. Nous confirmons votre prix par écrit avant toute installation."
   },
   {
    "q": "Ai-je besoin de nouveau matériel?",
    "a": "Pas toujours. Si les données de votre GPS ou télématique peuvent être partagées selon votre contrat, nous commençons avec elles. Sans télématique, les chauffeurs indiquent leur arrivée et leur départ avec une photo dans notre application; la position du téléphone est enregistrée seulement à ce moment, jamais en arrière-plan. Sinon, nous installons des appareils homologués au Canada (ISDE) : des frais d'installation (dès 59 $) et une location mensuelle dès 10 $, sur 12 mois."
   },
   {
    "q": "Quelle est la durée du contrat?",
    "a": "Un projet pilote de 90 jours, puis 12 mois facturés au mois. Pas de contrat de 3 ans."
   },
   {
    "q": "Que se passe-t-il après le projet pilote?",
    "a": "Vous décidez. Si vous continuez, aucuns frais de mise en place : le projet pilote les couvre déjà. Sinon, nous récupérons les appareils."
   },
   {
    "q": "Que se passe-t-il après 12 mois?",
    "a": "Vous pouvez renouveler pour 12 autres mois, ou nous demander d'autres conditions. La location des appareils continue : elle couvre la connectivité, l'entretien et le remplacement au besoin, car les appareils restent à nous. Votre prix reste fixe pendant votre contrat."
   },
   {
    "q": "J'utilise déjà Samsara, Geotab ou un autre fournisseur.",
    "a": "Gardez-le. Si votre fournisseur et ses conditions permettent le partage de données, CapacityOn travaille à partir de ces données et ajoute le suivi, les registres et les lignes de frais. Nous le confirmons pour votre fournisseur lors de l'appel de cadrage."
   },
   {
    "q": "Que fait-il tout seul?",
    "a": "Les alertes internes et les relances que vous activez. Les avis à vos clients sont préparés pour que votre équipe les envoie. Tout ce qui facture ou paie attend votre approbation."
   },
   {
    "q": "Encaissez-vous l'argent de mes clients?",
    "a": "Non. Vous facturez et encaissez à votre nom. Nous fournissons les preuves et les lignes de frais, et nous ne contactons jamais vos clients au sujet des paiements."
   },
   {
    "q": "Est-ce que ça baissera mon assurance?",
    "a": "Nous ne promettons aucun rabais. Certains assureurs utilisent les données de télématique pour évaluer les flottes, et le résultat peut aller dans les deux sens. Nos registres peuvent appuyer vos échanges avec votre courtier et vos réclamations."
   },
   {
    "q": "À qui appartiennent les données?",
    "a": "À vous. Vous pouvez exporter vos registres en tout temps. Elles servent uniquement à faire fonctionner votre service et ne sont jamais vendues. Nous suivons les camions, les remorques et les chargements, pas les personnes."
   },
   {
    "q": "À qui s'adresse CapacityOn?",
    "a": "Aux transporteurs, flottes réfrigérées, messageries et propriétaires de remorques ou d'équipement de l'Ontario qui veulent que leurs données leur fassent économiser, les gardent conformes et fassent payer leurs frais. Nous accueillons maintenant nos flottes fondatrices, et chaque projet pilote est mené directement par notre équipe."
   }
  ],
  "cTitle": "Devenez l'une de nos premières flottes en Ontario",
  "cSub": "Dites-nous ce que vous voulez régler en premier. Nous répondons en deux jours ouvrables pour fixer une revue de 30 minutes de votre flotte.",
  "fName": "Nom",
  "fCompany": "Entreprise",
  "fContact": "Courriel ou téléphone (WhatsApp)",
  "fTrucks": "Camions",
  "truckOpts": [
   "1–9",
   "10–25",
   "26–50",
   "Plus de 50"
  ],
  "fMore": "Autre chose? (facultatif)",
  "sendL": "Réserver ma revue de flotte",
  "err": "Indiquez votre nom, votre entreprise et un courriel ou un téléphone.",
  "alerts": [
   {
    "tag": "Protéger",
    "m": "Remorque 53-112 : porte ouverte à 2 h 14, cour de Mississauga. Aucun chargement prévu. Propriétaire alerté, position partagée. Répondez 1 = prévu, 2 = escalader.",
    "time": "2 h 15"
   },
   {
    "tag": "Conformité",
    "m": "Groupe frigorifique T-08 à 7,4 °C (consigne 2–4 °C) depuis 18 min. Chauffeur et répartition avisés. Écart consigné, chargement 4471.",
    "time": "14 h 06"
   },
   {
    "tag": "Facturer",
    "m": "Unité 214 au CD Brampton : temps libre terminé à 9 h 58. Avis prêt pour votre répartition. Attente 2 h 15 = 168,75 $ à votre tarif. Approuver?",
    "time": "12 h 14"
   }
  ],
  "sum": "Aujourd'hui : 3 événements traités · 1 frais attend votre accord",
  "ucT": "Cinq points de départ",
  "ucSub": "Chacun part de données que vos camions produisent déjà. Nous fixons les règles avec vous.",
  "lWhen": "Quand",
  "lDo": "Nous",
  "lGet": "Résultat",
  "lProof": "Preuve :",
  "ucs": [
   {
    "tag": "Protéger et agir",
    "t": "Sachez quand vos actifs bougent",
    "when": "Une porte s'ouvre ou une remorque bouge hors des heures prévues, ou un camion risque d'arriver en retard au rendez-vous.",
    "act": "Alerte au propriétaire par courriel ou texto (WhatsApp bientôt) et escalade selon vos règles s'il ne répond pas. Bientôt : partage de la position en direct et alertes de retard à la répartition quand l'ETA dépasse l'heure du rendez-vous.",
    "get": "Quelques minutes pour réagir, pas le lendemain matin.",
    "proof": "un journal horodaté pour la police et votre assureur."
   },
   {
    "tag": "Rester conforme",
    "t": "Défendez chaque chargement réfrigéré",
    "when": "La température du groupe ou de la cargaison sort de sa plage, ou le groupe s'arrête.",
    "act": "Vérification de la consigne du connaissement (p. ex. Protéger du gel) et de l'équipement assigné avant le départ. En route, alerte au chauffeur et à la répartition, suivi jusqu'à correction, écart consigné.",
    "get": "Des chargements sauvés à temps et un relevé complet pour les audits et réclamations.",
    "proof": "relevé de température joint au connaissement et à la preuve de livraison."
   },
   {
    "tag": "Être payé",
    "t": "Facturez chaque frais accessoire",
    "when": "Un camion dépasse le temps libre au quai, attend jusqu'au lendemain, ou un chargement est annulé après l'envoi.",
    "act": "Le chrono d'attente part à l'heure du rendez-vous, selon votre confirmation de tarif, et nous préparons la ligne. L'avis de début d'attente est prêt à être envoyé par votre répartition. Lignes de nuitée, TONU et entreposage : bientôt.",
    "get": "Des frais facturés avec preuves, après votre approbation.",
    "proof": "confirmation du rendez-vous, heures d'entrée et de sortie selon votre GPS ou l'enregistrement du chauffeur avec photo, et clause de la confirmation de tarif."
   },
   {
    "tag": "Être payé",
    "t": "Factures vérifiées avant l'envoi (bientôt)",
    "when": "Un chargement est livré et sa facture est prête.",
    "act": "Vérification des totaux, des taxes selon la province, du supplément carburant de la semaine du ramassage, des paliers de poids et des doublons; rapprochement du rendez-vous, du connaissement, du bordereau d'emballage et de la preuve de livraison.",
    "get": "Des factures justes du premier coup, et moins de refus.",
    "proof": "chaque alerte montre la règle et le document en cause."
   },
   {
    "tag": "Gagner du temps",
    "t": "Des chargements coordonnés, pas pourchassés",
    "when": "Appels d'offres, confirmations de rendez-vous et courriels « où en est-il? » s'accumulent.",
    "act": "Lecture des appels d'offres et des confirmations, chaque rendez-vous consigné au dossier du chargement, brouillons de réponses sur le rendez-vous, l'ETA et le transporteur. Les bons de commande invalides et les chargements sans transporteur sont signalés tôt.",
    "get": "Moins de courriels, et chaque rendez-vous consigné.",
    "proof": "le fil de courriels lié au dossier du chargement."
   }
  ],
  "moreT": "Et plus : apportez-nous votre problème",
  "moreD": "Dossiers de facturation le jour même, remorques inactives et contrôle de cour, heures d'équipement loué. Si vos camions produisent la donnée, nous pouvons bâtir la règle et l'action.",
  "moreCta": "Dites-nous quoi régler",
  "fNeed": "Que voulez-vous régler en premier?",
  "needOpts": [
   "Alertes de vol et d'actifs",
   "Registres de la chaîne du froid",
   "Temps d'attente, TONU et autres frais",
   "Vérification des factures et coordination",
   "Autre chose"
  ],
  "navPr": "Prix",
  "ucPrice": [
   "39 $/actif/mois",
   "+35 $/remorque frigo/mois",
   "+19 $/camion/mois",
   "Inclus dans Facturer (19 $/camion/mois)",
   "Inclus dans Protéger (39 $/actif/mois)"
  ],
  "prTag": "Prix fondateurs 2026–27",
  "prT": "Prix simples",
  "prSub": "Payez par actif. Ajoutez seulement ce qu'il vous faut. Prix en $ CA, taxes en sus.",
  "mods": [
   {
    "tag": "Protéger et agir",
    "name": "Protéger",
    "price": "39 $",
    "unit": "/actif/mois + taxes",
    "note": "Même prix avec les données de votre télématique ou GPS (si votre contrat le permet) ou avec nos appareils.",
    "bul": [
     "Alertes de vol, de porte et de mouvement",
     "Alertes de retard (bientôt) et coordination : rendez-vous, ETA, bons de commande",
     "Escalade selon vos règles si personne ne répond",
     "Journal horodaté pour la police et l'assureur"
    ]
   },
   {
    "tag": "Rester conforme",
    "name": "Conformité",
    "price": "+35 $",
    "unit": "/remorque frigo/mois + taxes",
    "note": "Ou 25 $ par voyage pour les chargements réfrigérés occasionnels.",
    "bul": [
     "Relevé de température pour chaque chargement",
     "Alertes d'écart avec suivi",
     "Rapports prêts pour audits et réclamations"
    ]
   },
   {
    "tag": "Être payé",
    "name": "Facturer",
    "price": "+19 $",
    "unit": "/camion/mois + taxes",
    "note": "Prix fixe par camion, dossiers de preuves illimités. Aucuns frais par chargement.",
    "bul": [
     "Temps d'attente documenté, ligne préparée",
     "TONU, nuitée et entreposage (bientôt)",
     "Facture vérifiée avant l'envoi (bientôt)",
     "Avis prêts à temps pour votre répartition, dossiers de preuves prêts",
     "Vous facturez et encaissez à votre nom"
    ]
   }
  ],
  "strip": [
   {
    "t": "Mise en place dès 990 $ + taxes",
    "d": "Une seule fois. Règles, accueil et formation pour votre flotte, sur devis après un court appel."
   }
  ],
  "incT": "Toujours inclus",
  "inc": [
   "Configuration des règles",
   "Tableau de bord",
   "Rapport hebdo",
   "Accueil et soutien",
   "Vos données, exportables en tout temps"
  ],
  "terms": "Pas de contrat de 3 ans. 12 mois, facturés au mois.",
  "lock": "Votre prix est garanti pour la durée de votre contrat. Prix en $ CA, taxes en sus.",
  "esT": "Estimez votre prix mensuel",
  "esSub": "Entrez votre flotte. Vous obtenez une estimation de départ; nous la confirmons après l'appel de cadrage.",
  "esEld": "Camions avec votre télématique/GPS",
  "esKit": "Remorques ou fourgons avec trousse",
  "esReef": "Remorques réfrigérées",
  "esTat": "Remorques ou équipement (traceur)",
  "esBill": "Ajouter Facturer aux camions",
  "esRent": "Louer l'équipement",
  "esMo": "Estimation mensuelle",
  "esSw": "Logiciel",
  "esHw": "Location d'équipement",
  "esSetup": "Mise en place unique",
  "esBuy": "Vous préférez acheter les appareils? Coût +15 %, sur devis.",
  "esTax": "$ CA, taxes en sus. Les remorques frigo incluent Protéger + Conformité. Mise en place sur devis.",
  "esCta": "Ajouter cette estimation à ma demande",
  "plT": "Projet pilote de 90 jours",
  "plPrice": "Prix fixé après une évaluation gratuite",
  "plD": "Jusqu'à 5 actifs (max. 2 connecteurs frigo) pendant 90 jours. Mise en place, appareils, installation et tous les modules inclus. Le prix est fixé après une évaluation gratuite de 30 minutes de vos actifs et de vos données : vous payez pour votre flotte, pas pour une moyenne. Si vous continuez, aucuns frais de mise en place : le projet pilote les couvre déjà. Aucune obligation après le projet pilote. Le rapport du projet pilote vous appartient dans tous les cas. Vous voulez commencer par un seul problème? Le projet pilote peut commencer avec Facturer seul, sans appareils.",
  "foT": "Programme flottes fondatrices",
  "foD": "10 flottes de l'Ontario : 15 % de rabais pendant 12 mois, priorité sur les règles sur mesure et ligne directe avec notre équipe.",
  "foGive": "En échange : une étude de cas avec vos résultats (nommée ou anonyme) et deux appels de référence par année.",
  "foSpots": "Limité aux 10 premières flottes de l'Ontario. L'offre prend fin quand les places sont prises.",
  "fProv": "Fournisseur actuel de GPS ou télématique",
  "provOpts": [
   "Samsara",
   "Geotab",
   "Motive",
   "Autre",
   "Aucun"
  ],
  "tm": "WhatsApp est une marque de commerce de son propriétaire.",
  "dgAlt": "Fonctionnement de CapacityOn : 1 installer des capteurs GPS, de porte et de température ou utiliser votre télématique; 2 suivre les données en direct; 3 voir cartes, graphiques et registres; 4 agir : le chauffeur et la répartition reçoivent des alertes, le BOL, le POD et les autres documents sont enregistrés et disponibles dans l'app, et les lignes de frais sont préparées avec preuves pour votre facture; 5 valeur : réagir au vol en quelques minutes, registres prêts pour les audits, frais facturés avec preuves, téléchargement sécurisé en tout temps.",
  "dg1": "INSTALLER",
  "dg1s": "GPS · porte · temp., ou votre télématique",
  "dg2": "SUIVRE",
  "dg2s": "Données en direct",
  "dg3": "VOIR",
  "dg3s": "Carte, graphiques, registres",
  "dg4": "AGIR",
  "dg4s": "Agents IA + gestion",
  "dg5": "VALEUR",
  "dgDoor": "PORTE",
  "dgCloud": "NUAGE",
  "dgActs": [
   "Alerte au chauffeur",
   "Alerte à la répartition",
   "BOL, POD + docs dans l'app",
   "Frais + preuves à facturer"
  ],
  "dgVals": [
   {
    "tag": "PROTÉGER",
    "t": "Réagir au vol en minutes"
   },
   {
    "tag": "CONFORMITÉ",
    "t": "Registres prêts pour l'audit"
   },
   {
    "tag": "ÊTRE PAYÉ",
    "t": "Frais facturés avec preuves"
   },
   {
    "tag": "DOCUMENTS",
    "t": "Téléchargement sécurisé, en tout temps"
   }
  ],
  "dvT": "Appareils, seulement si nécessaire",
  "dvSub": "Aucun appareil si votre télématique ou GPS partage ses données. Sinon : des frais d'installation par appareil, puis une location mensuelle.",
  "dvH1": "Appareil",
  "dvH2": "Installation (une fois)",
  "dvH3": "Location / mois",
  "devs": [
   {
    "n": "Traceur de camion",
    "u": "GPS pour camions sans télématique partageable",
    "i": "99 $",
    "r": "10 $"
   },
   {
    "n": "Trousse remorque + capteur de porte",
    "u": "GPS, porte et température de la cargaison",
    "i": "149 $",
    "r": "25 $"
   },
   {
    "n": "Connecteur de groupe frigorifique",
    "u": "Lit les groupes Carrier; Thermo King via thermographe",
    "i": "249 $",
    "r": "45 $"
   },
   {
    "n": "Traceur à batterie",
    "u": "Remorques et équipement, sans câblage",
    "i": "59 $ · auto-installation 29 $",
    "r": "20 $"
   }
  ],
  "dvNote": "Tous les prix sont taxes en sus. Contrat de 12 mois. Nous les entretenons et les remplaçons au besoin.",
  "esTrk": "Camions avec notre traceur",
  "esInst": "Installation des appareils (une fois)",
  "esLarge": "Plus de 50 actifs : mise en place sur devis dès 4 990 $.",
  "esSetupFrom": "Dès 990 $",
  "fdT": "Avec qui vous travaillerez",
  "fdP": "Une équipe de Toronto qui connaît le camionnage de l'intérieur. Nous avons vu les deux côtés d'une réclamation de cargaison : l'opération qui sait ce qui s'est passé, et le dossier qui ne peut pas le prouver. Les flottes pilotes travaillent directement avec notre équipe, pas avec un centre d'appels.",
  "team": [
   {
    "t": "Opérations",
    "d": "Transport et distribution au Canada"
   },
   {
    "t": "Conformité et réclamations",
    "d": "Formation juridique, registres solides"
   },
   {
    "t": "Données et automatisation",
    "d": "Télématique, agents IA et intégrations"
   }
  ],
  "fdSign": "L'équipe CapacityOn",
  "micro": "Votre demande est transmise directement à notre équipe.",
  "privacy": "Vos coordonnées servent uniquement à répondre à cette demande et ne sont jamais vendues.",
  "sentT": "Demande reçue",
  "sentD": "Merci. Nous répondons en deux jours ouvrables. Besoin d'une réponse plus rapide? Écrivez à",
  "mailSubj": "Demande de projet pilote CapacityOn",
  "req": "Obligatoire.",
  "pick": "Choisir…",
  "foot": "CapacityOn · Toronto (Ontario)",
  "cold": "Nous trouvons aussi des remorques et des fourgons réfrigérés dans la région du Grand Toronto.",
  "srcT": "Références :",
  "ctaMicro": "30 minutes sur votre flotte. Sans frais ni engagement.",
  "privLink": "Politique de confidentialité",
  "sending": "Envoi…",
  "mailT": "Presque terminé",
  "mailD": "Votre application de courriel devrait s'être ouverte avec votre demande. Appuyez sur Envoyer. Sinon, écrivez à",
  "navUc": "Cas d'usage",
  "navPl": "Projet pilote",
  "navFaq": "FAQ"
 },
 "es": {
  "cta": "Agende una revisión de flota de 30 min",
  "ctaShort": "Agendar revisión",
  "cta2": "Ver precios",
  "tagline": "Los datos de su flota, convertidos en trabajo hecho.",
  "eyebrow": "Back office automatizado para flotas · Ontario",
  "h1": "Ahorre. Cumpla. Cobre cada cargo.",
  "sub": "CapacityOn convierte su GPS, rastreadores y sensores de temperatura en un registro por carga y en acción: alertas con seguimiento, registros listos para auditorías y cargos extra cobrados con prueba. Usted aprueba.",
  "bullets": [
   "Funciona con su telemática si su contrato lo permite, con nuestros sensores o con el teléfono de sus choferes",
   "Usted aprueba todo lo que se cobra",
   "Sin contrato de 3 años"
  ],
  "phAlt": "Ejemplo de alertas en el teléfono. Proteger: puerta del remolque 53-112 abierta a las 02:14 en un patio de Mississauga sin carga programada; se alertó al dueño. Cumplir: reefer T-08 a 7,4 °C, rango 2 a 4 °C, por 18 minutos; desvío registrado. Cobrar: unidad 214 en el CD de Brampton pasado el tiempo libre; aviso listo para despacho; espera de 2 h 15 min, 168,75 dólares, esperando aprobación.",
  "phCap": "Ejemplo · datos simulados",
  "pbT": "Sus camiones ya generan los datos. La mayoría nunca se convierte en acción.",
  "pbSub": "Las alertas llegan tarde, faltan registros de temperatura cuando llega una auditoría o un reclamo, y los cargos extra no se cobran. Cada caso cuesta dinero.",
  "stats": [
   {
    "p": "Proteger",
    "n": "~970",
    "d": "remolques robados en Canadá en 2025, frente a ~570 en 2024. Solo se recuperó el 44 %.",
    "s": "Équité Association, datos preliminares, vía Truck News, feb. 2026 ¹"
   },
   {
    "p": "Cumplir",
    "n": "Cada desvío",
    "d": "de temperatura en un envío de medicamentos debe investigarse y documentarse. El registro se guarda hasta 1 año después del vencimiento del producto.",
    "s": "Health Canada, GUI-0069 ²"
   },
   {
    "p": "Cobrar",
    "n": "Menos de la mitad",
    "d": "de los choferes canadienses encuestados (45,3 %) dice recibir pago por espera, y más de la mitad dice que la espera ocurre con frecuencia o casi siempre.",
    "s": "Encuesta a lectores de Truck News, sept. 2025, n=401 ³"
   }
  ],
  "hT": "Cómo funciona",
  "hSub": "Tres pasos para usted, cinco detrás. Lo configuramos con usted.",
  "steps": [
   {
    "t": "Conecte",
    "d": "Use los datos de su GPS o telemática si su proveedor lo permite, instale nuestros rastreadores y sensores, o parta con el registro de los choferes en el teléfono. Confirmamos la mejor opción en la revisión."
   },
   {
    "t": "Vigilamos y actuamos",
    "d": "Las reglas revisan cada evento en cuanto llega y envían las alertas, avisos y seguimientos que usted elija. Nuestro equipo las configura y ajusta con usted."
   },
   {
    "t": "Usted aprueba",
    "d": "Todo lo que cobra o paga espera su OK. Registros y paquetes quedan archivados por carga."
   }
  ],
  "bNote": "Funciona junto a su GPS o telemática actual si su contrato lo permite. Lo confirmamos en la revisión.",
  "pT": "Piloto para flotas fundadoras: 90 días",
  "pSub": "CapacityOn es nuevo. Buscamos nuestras primeras flotas en Ontario, y usted trabaja directamente con nuestro equipo.",
  "ps": [
   {
    "w": "Semana 0",
    "t": "Alcance",
    "d": "Una llamada de 30 minutos para elegir camiones, problemas a resolver y medidas de éxito, por escrito."
   },
   {
    "w": "Días 1–30",
    "t": "Instalación y línea base",
    "d": "Se instalan los rastreadores o se conectan sus datos, y registramos cada evento."
   },
   {
    "w": "Días 31–60",
    "t": "Acciones activas",
    "d": "Se activan alertas, registros y borradores de cargos. Usted aprueba todo lo que se cobra."
   },
   {
    "w": "Días 61–90",
    "t": "Revisión",
    "d": "Revisamos los resultados juntos. Usted decide: seguir, ajustar o parar."
   }
  ],
  "getT": "Usted recibe:",
  "getD": "un informe del piloto, cada alerta, registro y cargo gestionado, lo que se ahorró o recuperó, y una recomendación clara.",
  "fTitle": "Preguntas",
  "faqs": [
   {
    "q": "¿Cuánto cuesta?",
    "a": "$39 por activo al mes, más Cumplir (+$35 por reefer) o Cobrar (+$19 por camión) si los necesita. Equipos solo si su telemática o GPS no comparte datos: una instalación y luego un alquiler mensual. Puesta en marcha desde $990. Todos los precios en CAD, más impuestos. Confirmamos su precio por escrito antes de instalar nada."
   },
   {
    "q": "¿Necesito hardware nuevo?",
    "a": "No siempre. Si los datos de su GPS o telemática se pueden compartir según su contrato, partimos con ellos. Sin telemática, los choferes marcan llegada y salida con una foto en nuestra app; la ubicación del teléfono se guarda solo en ese momento, nunca en segundo plano. Si no, instalamos equipos certificados para Canadá (ISED): una instalación (desde $59) y un alquiler mensual desde $10, por 12 meses."
   },
   {
    "q": "¿Cuánto dura el contrato?",
    "a": "Un piloto de 90 días y luego 12 meses con pago mensual. Sin contrato de 3 años."
   },
   {
    "q": "¿Qué pasa después del piloto?",
    "a": "Usted decide. Si continúa, no paga puesta en marcha: el piloto ya la cubre. Si no, retiramos los equipos."
   },
   {
    "q": "¿Qué pasa después de 12 meses?",
    "a": "Puede renovar por otros 12 meses o pedirnos otras condiciones. El alquiler de equipos sigue: cubre conectividad, mantención y reemplazo cuando hace falta, porque los equipos siguen siendo nuestros. Su precio queda fijo durante su contrato."
   },
   {
    "q": "Ya uso Samsara, Geotab u otro proveedor.",
    "a": "Consérvelo. Si su proveedor y sus términos permiten compartir datos, CapacityOn trabaja con esos datos y agrega el seguimiento, los registros y las líneas de cargo. Lo confirmamos para su proveedor en la llamada de alcance."
   },
   {
    "q": "¿Qué hace por su cuenta?",
    "a": "Las alertas internas y los seguimientos que usted active. Los avisos a sus clientes quedan listos para que su equipo los envíe. Todo lo que cobra o paga espera su aprobación."
   },
   {
    "q": "¿Ustedes cobran a mis clientes?",
    "a": "No. Usted factura y cobra a su nombre. Le damos la prueba y las líneas de cargo, y nunca contactamos a sus clientes por pagos."
   },
   {
    "q": "¿Esto baja mi seguro?",
    "a": "No prometemos descuentos. Algunas aseguradoras usan datos de telemática para evaluar flotas, y el resultado puede ir en cualquier dirección. Nuestros registros pueden apoyar sus conversaciones con su corredor y sus reclamos."
   },
   {
    "q": "¿De quién son los datos?",
    "a": "Suyos. Puede exportar sus registros cuando quiera. Se usan solo para operar su servicio y nunca se venden. Seguimos camiones, remolques y cargas, no personas."
   },
   {
    "q": "¿Para quién es CapacityOn?",
    "a": "Para transportistas, flotas refrigeradas, mensajería y dueños de remolques o equipos en Ontario que quieren que sus datos les ahorren dinero, los mantengan en cumplimiento y les ayuden a cobrar sus cargos. Estamos incorporando a nuestras flotas fundadoras, y cada piloto lo lleva directamente nuestro equipo."
   }
  ],
  "cTitle": "Sea una de nuestras primeras flotas en Ontario",
  "cSub": "Cuéntenos qué quiere resolver primero. Respondemos en dos días hábiles para agendar una revisión de 30 minutos de su flota.",
  "fName": "Nombre",
  "fCompany": "Empresa",
  "fContact": "Correo o teléfono (WhatsApp)",
  "fTrucks": "Camiones",
  "truckOpts": [
   "1–9",
   "10–25",
   "26–50",
   "Más de 50"
  ],
  "fMore": "¿Algo más? (opcional)",
  "sendL": "Agendar mi revisión de flota",
  "err": "Complete su nombre, empresa y un correo o teléfono.",
  "alerts": [
   {
    "tag": "Proteger",
    "m": "Remolque 53-112: puerta abierta 02:14, patio de Mississauga. Sin carga programada. Dueño alertado, ubicación compartida. Responda 1 = previsto, 2 = escalar.",
    "time": "02:15"
   },
   {
    "tag": "Cumplir",
    "m": "Reefer T-08 a 7,4 °C (rango 2–4 °C) por 18 min. Chofer y despacho avisados. Desvío registrado en la carga 4471.",
    "time": "14:06"
   },
   {
    "tag": "Cobrar",
    "m": "Unidad 214 en CD Brampton: tiempo libre terminó 09:58. Aviso listo para su despacho. Espera 2 h 15 min = $168.75 a su tarifa. ¿Aprobar?",
    "time": "12:14"
   }
  ],
  "sum": "Hoy: 3 eventos resueltos · 1 cargo espera su OK",
  "ucT": "Cinco puntos de partida",
  "ucSub": "Cada uno parte de datos que sus camiones ya generan. Definimos las reglas con usted.",
  "lWhen": "Cuando",
  "lDo": "Nosotros",
  "lGet": "Resultado",
  "lProof": "Prueba:",
  "ucs": [
   {
    "tag": "Proteger y actuar",
    "t": "Sepa cuándo se mueven sus activos",
    "when": "Se abre una puerta o un remolque se mueve fuera del horario aprobado, o un camión va atrasado para su cita.",
    "act": "Avisamos al dueño por correo o SMS (WhatsApp próximamente) y escalamos según sus reglas si no responde. Próximamente: ubicación en vivo y avisos de retraso a despacho cuando la ETA supera la hora de la cita.",
    "get": "Minutos para reaccionar, no a la mañana siguiente.",
    "proof": "un registro de eventos con hora para la policía y su aseguradora."
   },
   {
    "tag": "Cumplir la norma",
    "t": "Defienda cada carga refrigerada",
    "when": "La temperatura del equipo o de la carga sale de rango, o el equipo se detiene.",
    "act": "Revisamos la instrucción del BOL (por ejemplo, Protect from freezing) y el equipo asignado antes de despachar. En ruta, avisamos al chofer y a despacho, damos seguimiento hasta corregirlo y registramos el desvío.",
    "get": "Cargas salvadas a tiempo y un registro completo para auditorías y reclamos.",
    "proof": "registro de temperatura adjunto al BOL y al POD."
   },
   {
    "tag": "Cobrar",
    "t": "Cobre cada cargo extra",
    "when": "Un camión supera el tiempo libre en un andén, espera hasta el día siguiente, o se cancela una carga ya despachada.",
    "act": "Corremos el reloj de espera desde la hora de la cita según su confirmación de tarifa y preparamos la línea. El aviso de inicio de espera queda listo para que su despacho lo envíe. Líneas de pernocta, TONU y almacenaje: próximamente.",
    "get": "Cargos cobrados con prueba, después de su aprobación.",
    "proof": "confirmación de la cita, horas de entrada y salida según su GPS o el registro del chofer con foto, y la cláusula de la confirmación de tarifa."
   },
   {
    "tag": "Cobrar",
    "t": "Factura revisada antes de enviarla (próximamente)",
    "when": "Una carga se entrega y su factura está lista para enviar.",
    "act": "Revisamos sumas, impuesto por provincia, recargo de combustible de la semana del retiro, tramos de peso y facturas repetidas, y cruzamos cita, BOL, packing slip y POD.",
    "get": "Facturas bien a la primera, con menos rechazos.",
    "proof": "cada alerta muestra la regla y el documento detrás."
   },
   {
    "tag": "Ahorrar tiempo",
    "t": "Cargas coordinadas, no perseguidas",
    "when": "Se acumulan tenders, confirmaciones de cita y correos de “¿dónde está?”.",
    "act": "Leemos tenders y confirmaciones, guardamos cada cita en el registro de la carga y preparamos respuestas sobre cita, ETA y transportista. Avisamos temprano los PO inválidos y las cargas sin transportista.",
    "get": "Menos correos, y cada cita registrada.",
    "proof": "el hilo de correo unido al registro de la carga."
   }
  ],
  "moreT": "Y más: tráiganos su problema",
  "moreD": "Paquetes de factura el mismo día, remolques ociosos y control de patio, horas de equipo alquilado. Si sus camiones generan el dato, construimos la regla y la acción.",
  "moreCta": "Cuéntenos qué resolver",
  "fNeed": "¿Qué quiere resolver primero?",
  "needOpts": [
   "Alertas de robo y activos",
   "Registros de cadena de frío",
   "Espera, TONU y otros cargos",
   "Revisión de facturas y coordinación",
   "Otra cosa"
  ],
  "navPr": "Precios",
  "ucPrice": [
   "$39/activo/mes",
   "+$35/reefer/mes",
   "+$19/camión/mes",
   "Incluido en Cobrar ($19/camión/mes)",
   "Incluido en Proteger ($39/activo/mes)"
  ],
  "prTag": "Precios fundadores 2026–27",
  "prT": "Precios claros",
  "prSub": "Pague por activo. Agregue solo lo que necesita. Precios en CAD, más impuestos.",
  "mods": [
   {
    "tag": "Proteger y actuar",
    "name": "Proteger",
    "price": "$39",
    "unit": "/activo/mes + imp.",
    "note": "Mismo precio con los datos de su telemática o GPS (si su contrato lo permite) o con nuestros equipos.",
    "bul": [
     "Alertas de robo, puerta y movimiento",
     "Avisos de retraso (próximamente) y coordinación: citas, ETA, revisión de PO",
     "Escalamiento según sus reglas si nadie responde",
     "Registro de eventos con hora para la policía y la aseguradora"
    ]
   },
   {
    "tag": "Cumplir la norma",
    "name": "Cumplir",
    "price": "+$35",
    "unit": "/reefer/mes + imp.",
    "note": "O $25 por viaje para cargas refrigeradas ocasionales.",
    "bul": [
     "Registro de temperatura de cada carga",
     "Alertas de desvío con seguimiento",
     "Informes listos para auditorías y reclamos"
    ]
   },
   {
    "tag": "Cobrar",
    "name": "Cobrar",
    "price": "+$19",
    "unit": "/camión/mes + imp.",
    "note": "Precio fijo por camión, paquetes de evidencia ilimitados. Sin cargo por carga.",
    "bul": [
     "Espera documentada, con la línea preparada",
     "TONU, pernocta y almacenaje (próximamente)",
     "Factura revisada antes de enviarla (próximamente)",
     "Avisos listos a tiempo para su despacho y paquetes de evidencia listos",
     "Usted factura y cobra a su nombre"
    ]
   }
  ],
  "strip": [
   {
    "t": "Puesta en marcha desde $990 + impuestos",
    "d": "Una sola vez. Reglas, puesta en marcha y capacitación para su flota, cotizada tras una llamada corta."
   }
  ],
  "incT": "Siempre incluido",
  "inc": [
   "Configuración de reglas",
   "Panel",
   "Informe semanal",
   "Puesta en marcha y soporte",
   "Sus datos, exportables cuando quiera"
  ],
  "terms": "Sin contrato de 3 años. 12 meses con pago mensual.",
  "lock": "Su precio queda fijo durante su contrato. Precios en CAD, más impuestos.",
  "esT": "Calcule su precio mensual",
  "esSub": "Ingrese su flota. Obtiene una cotización inicial; la confirmamos después de la llamada de alcance.",
  "esEld": "Camiones con su telemática/GPS",
  "esKit": "Remolques o furgones con kit",
  "esReef": "Remolques refrigerados",
  "esTat": "Remolques o equipos (rastreador)",
  "esBill": "Agregar Cobrar a los camiones",
  "esRent": "Alquilar equipos",
  "esMo": "Mensual estimado",
  "esSw": "Software",
  "esHw": "Alquiler de equipos",
  "esSetup": "Instalación única",
  "esBuy": "¿Prefiere comprar los equipos? Costo +15 %, se cotiza.",
  "esTax": "CAD, más impuestos. Los reefers incluyen Proteger + Cumplir. Puesta en marcha cotizada.",
  "esCta": "Agregar esta estimación a mi solicitud",
  "plT": "Piloto de 90 días",
  "plPrice": "Se cotiza tras una evaluación gratuita",
  "plD": "Hasta 5 activos (máx. 2 conectores de frío) por 90 días. Puesta en marcha, equipos, instalación y todos los módulos incluidos. Lo cotizamos después de una evaluación gratuita de 30 minutos de sus activos y datos: usted paga por su flota, no por un promedio. Si continúa, no paga puesta en marcha: el piloto ya la cubre. Sin obligación después del piloto. El informe del piloto es suyo en cualquier caso. ¿Quiere empezar por un solo problema? El piloto puede partir solo con Cobrar, sin equipos.",
  "foT": "Programa de flotas fundadoras",
  "foD": "10 flotas de Ontario: 15 % de descuento por 12 meses, prioridad en reglas a medida y línea directa con nuestro equipo.",
  "foGive": "A cambio: un caso de estudio con sus resultados (con nombre o anónimo) y dos llamadas de referencia al año.",
  "foSpots": "Limitado a las primeras 10 flotas de Ontario. La oferta termina cuando se completen los cupos.",
  "fProv": "Proveedor actual de GPS o telemática",
  "provOpts": [
   "Samsara",
   "Geotab",
   "Motive",
   "Otro",
   "Ninguno"
  ],
  "tm": "WhatsApp es una marca de su respectivo dueño.",
  "dgAlt": "Cómo funciona CapacityOn: 1 instalar sensores de GPS, puerta y temperatura o usar su telemática; 2 rastrear datos en vivo; 3 ver mapas, gráficos y registros; 4 actuar: el chofer y despacho reciben alertas, el BOL, el POD y otros documentos quedan guardados y disponibles en la app, y las líneas de cargo se preparan con prueba para su factura; 5 valor: reaccionar a un robo en minutos, registros listos para auditorías, cargos cobrados con prueba, descarga segura de documentos cuando quiera.",
  "dg1": "INSTALAR",
  "dg1s": "GPS · puerta · temp., o su telemática",
  "dg2": "RASTREAR",
  "dg2s": "Datos en vivo",
  "dg3": "VER",
  "dg3s": "Mapa, gráficos, registros",
  "dg4": "ACTUAR",
  "dg4s": "Agentes IA + back office",
  "dg5": "VALOR",
  "dgDoor": "PUERTA",
  "dgCloud": "NUBE",
  "dgActs": [
   "Alerta al chofer",
   "Alerta a despacho",
   "BOL, POD + docs en la app",
   "Cargo + prueba para facturar"
  ],
  "dgVals": [
   {
    "tag": "PROTEGER",
    "t": "Alerta de robo en minutos"
   },
   {
    "tag": "CUMPLIR",
    "t": "Registros listos para auditoría"
   },
   {
    "tag": "COBRAR",
    "t": "Cargos cobrados con prueba"
   },
   {
    "tag": "DOCUMENTOS",
    "t": "Descarga segura, cuando quiera"
   }
  ],
  "dvT": "Equipos, solo si los necesita",
  "dvSub": "No necesita equipos si su telemática o GPS comparte datos. Si no: una instalación por equipo y luego un alquiler mensual.",
  "dvH1": "Equipo",
  "dvH2": "Instalación (una vez)",
  "dvH3": "Alquiler / mes",
  "devs": [
   {
    "n": "Rastreador de camión",
    "u": "GPS para camiones sin telemática que comparta datos",
    "i": "$99",
    "r": "$10"
   },
   {
    "n": "Kit remolque + sensor de puerta",
    "u": "GPS, puerta y temperatura de la carga",
    "i": "$149",
    "r": "$25"
   },
   {
    "n": "Conector de equipo de frío",
    "u": "Lee equipos Carrier; Thermo King vía termógrafo",
    "i": "$249",
    "r": "$45"
   },
   {
    "n": "Rastreador a batería",
    "u": "Remolques y equipos, sin cableado",
    "i": "$59 · autoinstalación $29",
    "r": "$20"
   }
  ],
  "dvNote": "Todos los precios más impuestos. Contrato de 12 meses. Los mantenemos y reemplazamos cuando hace falta.",
  "esTrk": "Camiones con nuestro rastreador",
  "esInst": "Instalación de equipos (una vez)",
  "esLarge": "Más de 50 activos: puesta en marcha cotizada desde $4.990.",
  "esSetupFrom": "Desde $990",
  "fdT": "Con quién va a trabajar",
  "fdP": "Un equipo de Toronto que conoce el transporte desde adentro. Hemos visto los dos lados de un reclamo de carga: la operación que sabe lo que pasó y el expediente que no lo puede probar. Las flotas piloto trabajan directamente con nuestro equipo, no con un call center.",
  "team": [
   {
    "t": "Operaciones",
    "d": "Transporte y distribución en Canadá"
   },
   {
    "t": "Cumplimiento y reclamos",
    "d": "Formación legal, registros que se sostienen"
   },
   {
    "t": "Datos y automatización",
    "d": "Telemática, agentes de IA e integraciones"
   }
  ],
  "fdSign": "El equipo de CapacityOn",
  "micro": "Su solicitud llega directo a nuestro equipo.",
  "privacy": "Usamos sus datos solo para responder esta solicitud y nunca los vendemos.",
  "sentT": "Solicitud recibida",
  "sentD": "Gracias. Respondemos en dos días hábiles. ¿Lo necesita antes? Escriba a",
  "mailSubj": "Solicitud de piloto CapacityOn",
  "req": "Obligatorio.",
  "pick": "Seleccionar…",
  "foot": "CapacityOn · Toronto, Ontario",
  "cold": "También conseguimos remolques y furgones refrigerados en el Gran Toronto.",
  "srcT": "Referencias:",
  "ctaMicro": "30 minutos sobre su flota. Sin costo ni compromiso.",
  "privLink": "Política de privacidad",
  "sending": "Enviando…",
  "mailT": "Casi listo",
  "mailD": "Su aplicación de correo debería haberse abierto con su solicitud. Presione enviar ahí. Si no se abrió, escriba a",
  "navUc": "Casos de uso",
  "navPl": "Piloto",
  "navFaq": "Preguntas"
 }
};
var self = this;
var st = this.state || {};
var lang = st.lang || this.props.language || "en";
if (!T[lang]) lang = "en";
var t = T[lang];
var NAMES = {en: "English", fr: "Français", es: "Español"};
var langs = ["en", "fr", "es"].map(function (c) {
return { code: c.toUpperCase(), name: NAMES[c], on: c === lang, off: c !== lang, pick: function () { self.setState({ lang: c }); } };
});
var h1P = t.h1.split(". ");
var h1L = h1P.map(function (x, i) { return { x: i < h1P.length - 1 ? x + "." : x, c: i === h1P.length - 1 ? "#F97316" : "#FFFFFF" }; });
var steps = t.steps.map(function (x, i) { return { n: "0" + (i + 1), t: x.t, d: x.d }; });
var ucIc = [IC.shield, IC.temp, IC.bill, IC.check, IC.chat];
var ucs = t.ucs.map(function (u, i) { return { price: t.ucPrice[i], tag: u.tag, t: u.t, when: u.when, act: u.act, get: u.get, proof: u.proof, ic: ucIc[i], c: COL[i] }; });
var alerts = t.alerts.map(function (x, i) { return { tag: x.tag, m: x.m, time: x.time, c: COL[i] }; });
var stats = t.stats.map(function (x, i) { return { p: x.p, n: x.n, d: x.d, s: x.s, c: COL[i] }; });
var mods = t.mods.map(function (m, i) { return { tag: m.tag, name: m.name, price: m.price, unit: m.unit, note: m.note, bul: m.bul, c: COL[i] }; });
var E0 = { eld: 10, trk: 0, kit: 0, reef: 4, tat: 6, bill: true };
var E = st.est || E0;
var fmt = function (n) {
var x = Math.round(n), str = String(x).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "fr" ? "\u00a0" : (lang === "es" ? "." : ","));
return lang === "fr" ? str + "\u00a0$" : "$" + str;
};
var nA = E.eld + E.trk + E.kit + E.reef + E.tat;
var swM = nA * 39 + E.reef * 35 + (E.bill ? (E.eld + E.trk) * 19 : 0);
var hwM = E.trk * 10 + E.kit * 25 + E.reef * 45 + E.tat * 20;
var tot = swM + hwM;
var instV = E.trk * 99 + E.kit * 149 + E.reef * 249 + E.tat * 59;
var notes = [];
notes.push(t.esTax);
var est = { total: fmt(tot), sw: fmt(swM), hw: fmt(hwM), setup: nA === 0 ? fmt(0) : t.esSetupFrom, inst: fmt(instV), notes: notes };
var estIn = [{ id: "e-eld", l: t.esEld, v: String(E.eld) }, { id: "e-trk", l: t.esTrk, v: String(E.trk) }, { id: "e-kit", l: t.esKit, v: String(E.kit) }, { id: "e-reef", l: t.esReef, v: String(E.reef) }, { id: "e-tat", l: t.esTat, v: String(E.tat) }];
var estUpd = function () {
var g = function (id) { try { var el = document.getElementById(id); var n = parseInt(String(el && el.value || "").replace(/[^0-9]/g, ""), 10); return isNaN(n) ? 0 : Math.min(n, 5000); } catch (e) { return 0; } };
var c = function (id) { try { var el = document.getElementById(id); return !!(el && el.checked); } catch (e) { return false; } };
self.setState({ est: { eld: g("e-eld"), trk: g("e-trk"), kit: g("e-kit"), reef: g("e-reef"), tat: g("e-tat"), bill: c("e-bill") } });
};
var estSend = function () {
var lines = [t.esT + ":", t.esEld + ": " + E.eld, t.esTrk + ": " + E.trk, t.esKit + ": " + E.kit, t.esReef + ": " + E.reef, t.esTat + ": " + E.tat, t.esBill + ": " + (E.bill ? "✓" : "—"), t.esMo + ": " + est.total, t.esSetup + ": " + est.setup, t.esInst + ": " + est.inst];
try { var ta = document.getElementById("f-more"); if (ta) { ta.value = lines.join("\n"); } var r = document.getElementById("request"); if (r) { r.scrollIntoView({ behavior: "smooth" }); } } catch (e) {}
};
var DGI = {
bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0",
send: "M3 11l18-8-8 18-2-8z",
doc: "M6 3h9l4 4v14H6zM9 12h6M9 16h6",
bill: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",
shield: "M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6zM9 12l2 2 4-4",
temp: "M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0zM12 10v7",
phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
chat: "M4 5h16v11H9l-5 4zM8 10h8",
folder: "M3 6h6l2 2h10v11H3zM12 11v5M9.5 13.5L12 16l2.5-2.5"
};
var actIc = [DGI.phone, DGI.bell, DGI.folder, DGI.bill];
var dgActs = t.dgActs.map(function (x, i) { return { t: x, ic: actIc[i], y: String(294 + i * 30), top: ((294 + i * 30 - 10) / 6.56).toFixed(3) + "%" }; });
var valIc = [DGI.shield, DGI.temp, DGI.bill, DGI.folder], valC = ["#F87171", "#34D399", "#FB923C", "#7CC6E8"];
var dgVals = t.dgVals.map(function (x, i) { return { tag: x.tag, t: x.t, ic: valIc[i], c: valC[i], y: String(478 + i * 44), top: ((478 + i * 44 + 6.5) / 6.56).toFixed(3) + "%" }; });
var dgSteps = [{ n: "1", t: t.dg1, d: t.dg1s }, { n: "2", t: t.dg2, d: t.dg2s }, { n: "3", t: t.dg3, d: t.dg3s }, { n: "4", t: t.dg4, d: t.dg4s }, { n: "5", t: t.dg5, d: t.dgVals.map(function (x) { return x.t; }).join(" · ") }];
var sent = st.sent === "ok";
var viaMail = st.sent === "mail";
var PRIV = { en: "/privacy/", fr: "/fr/confidentialite/", es: "/es/privacidad/" };
var send = function (ev) {
if (st.busy) { return; }
var v = function (id) { try { var el = document.getElementById(id); return el && el.value ? String(el.value).trim() : ""; } catch (e) { return ""; } };
var checks = function (name) { try { return Array.prototype.map.call(document.querySelectorAll('input[name="' + name + '"]:checked'), function (el) { return el.value; }).join(", "); } catch (e) { return ""; } };
var name = v("f-name"), co = v("f-co"), contact = v("f-contact");
if (!name || !co || contact.length < 5) { self.setState({ err: true }); return; }
if (v("f-hp")) { self.setState({ sent: "ok", err: false }); return; }
var fields = [[t.fName, name], [t.fCompany, co], [t.fContact, contact], [t.fTrucks, v("f-trucks")], [t.fNeed, checks("need")], [t.fProv, v("f-prov")], [t.fMore, v("f-more")]];
var subject = t.mailSubj + " · " + co;
var mailto = function () {
var body = fields.map(function (f) { return f[0] + ": " + f[1]; }).join("\n");
try { window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body); } catch (e) {}
self.setState({ sent: "mail", busy: false, err: false });
};
var data = { _subject: subject, _template: "table", _captcha: "false", _blacklist: "casino, crypto, backlinks, seo services, loan offer, viagra", lang: lang, page: location.href };
fields.forEach(function (f) { data[f[0]] = f[1]; });
self.setState({ busy: true, err: false });
try {
fetch("https://formsubmit.co/ajax/" + EMAIL, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) })
.then(function (r) { return r.json(); })
.then(function (j) { if (j && (j.success === true || j.success === "true")) { self.setState({ sent: "ok", busy: false }); } else { mailto(); } })
.catch(function () { mailto(); });
} catch (e) { mailto(); }
};
return { t: t, dgActs: dgActs, dgVals: dgVals, dgSteps: dgSteps, mods: mods, est: est, estIn: estIn, estUpd: estUpd, estSend: estSend, h1L: h1L, langs: langs, steps: steps, ucs: ucs, alerts: alerts, stats: stats, sent: sent, viaMail: viaMail, notSent: !sent && !viaMail, privUrl: PRIV[lang], sendLabel: st.busy ? t.sending : t.sendL, err: st.err === true, send: send };
}
}


(function(){
  var lang = document.documentElement.getAttribute('data-lang') || 'en';
  var PATHS = {en: '/', fr: '/fr/', es: '/es/'};
  window.__dcMount(Component, {language: lang, onRender: function (st) {
    if (st.lang && st.lang !== lang && PATHS[st.lang]) { location.assign(PATHS[st.lang] + location.hash); }
  }});
})();
