// Met het Mes op Tafel — gedeelde code voor speler, host en tv
"use strict";

const MES = {
  PREFIX: "methetmes/v1/",
  // Twee gratis openbare MQTT-servers tegelijk: valt er één weg, dan loopt het via de ander door.
  BROKERS: ["wss://broker.hivemq.com:8884/mqtt", "wss://broker.emqx.io:8084/mqtt"],
  STARTGELD: 750,
  SPELERS: 3,
  VRAGEN: 4,
  RONDES: 7,          // 4 voorrondes + 2 rondes met twee spelers + finale
  VOORRONDES: 4,
  INLEG: [10, 20, 40, 80], // verplichte inleg per ronde (daarna steeds 80)
};

function inlegVoor(ronde) {
  return MES.INLEG[Math.min(ronde, MES.INLEG.length) - 1] || 0;
}

function rondeNaam(ronde) {
  if (!ronde) return "";
  return ronde >= MES.RONDES ? "Finale" : "Ronde " + ronde;
}

const MES_LOGO = `
<div class="logo">
  <svg class="logo-mes" viewBox="0 0 200 40" aria-hidden="true">
    <defs>
      <linearGradient id="lemmet" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c9ced3"/><stop offset="1" stop-color="#7d858c"/>
      </linearGradient>
      <linearGradient id="heft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#6b3a1f"/><stop offset="1" stop-color="#2e160a"/>
      </linearGradient>
    </defs>
    <path d="M70 9 H178 Q196 11 199 20 Q172 31 70 31 Z" fill="url(#lemmet)"/>
    <path d="M70 9 H178 Q196 11 199 20" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>
    <rect x="2" y="11" width="66" height="18" rx="7" fill="url(#heft)"/>
    <rect x="62" y="7" width="9" height="26" rx="2" fill="#e0b04a"/>
    <circle cx="18" cy="20" r="2.6" fill="#e0b04a"/><circle cx="34" cy="20" r="2.6" fill="#e0b04a"/><circle cx="50" cy="20" r="2.6" fill="#e0b04a"/>
  </svg>
  <span class="logo-tekst"><small>Met het</small><b>Mes</b><small>op Tafel</small></span>
</div>`;

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function euro(n) {
  return "€ " + Math.round(n || 0).toLocaleString("nl-NL");
}

function lees(key, standaard = null) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : standaard;
  } catch (e) {
    return standaard;
  }
}

function bewaar(key, waarde) {
  try { localStorage.setItem(key, JSON.stringify(waarde)); } catch (e) {}
}

function maakCode() {
  const tekens = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const r = crypto.getRandomValues(new Uint8Array(5));
  return Array.from(r, (b) => tekens[b % tekens.length]).join("");
}

function schoonCode(s) {
  return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

function apparaatId() {
  let id = lees("mhmot-apparaat");
  if (!id) {
    id = Math.random().toString(36).slice(2, 10);
    bewaar("mhmot-apparaat", id);
  }
  return id;
}

function spelersLink(code) {
  return new URL("./?c=" + encodeURIComponent(code), location.href).href;
}

function potTotaal(st) {
  return (st.pot || 0) + st.spelers.reduce((som, s) => som + (s.inzet || 0), 0);
}

function aantalGoed(speler) {
  return (speler.oordeel || []).filter((x) => x === true).length;
}

function isOnthuld(st) {
  return st && (st.fase === "onthuld" || st.fase === "uitbetaald" || st.fase === "einde");
}

// QR-code als SVG (als de bibliotheek geladen is), anders leeg
function qrSvg(tekst, cel = 6) {
  try {
    const qr = qrcode(0, "M");
    qr.addData(tekst);
    qr.make();
    return qr.createSvgTag({ cellSize: cel, margin: 2, scalable: true });
  } catch (e) {
    return "";
  }
}

// Verbinding: MQTT via internet + BroadcastChannel tussen tabbladen op hetzelfde apparaat
class Kanaal {
  constructor(code, { onBericht, onStatus, onVerbonden } = {}) {
    this.base = MES.PREFIX + code + "/";
    this.onBericht = onBericht || (() => {});
    this.onStatus = onStatus || (() => {});
    this.onVerbonden = onVerbonden || (() => {});
    this.clients = [];

    try {
      this.bc = new BroadcastChannel("methetmes-" + code);
      this.bc.onmessage = (e) => this._in(e.data && e.data.sub, e.data && e.data.data);
    } catch (e) {
      this.bc = null;
    }

    if (window.mqtt && typeof mqtt.connect === "function") {
      for (const url of MES.BROKERS) {
        let c;
        try {
          c = mqtt.connect(url, {
            clientId: "mhmot_" + Math.random().toString(16).slice(2, 12),
            clean: true,
            keepalive: 30,
            connectTimeout: 10000,
            reconnectPeriod: 2500,
          });
        } catch (e) {
          continue;
        }
        c.on("connect", () => {
          c.subscribe(this.base + "#", { qos: 1 });
          this.onStatus(this.status());
          this.onVerbonden();
        });
        c.on("message", (topic, payload) => {
          if (!topic.startsWith(this.base)) return;
          let data;
          try { data = JSON.parse(payload.toString()); } catch (e) { return; }
          this._in(topic.slice(this.base.length), data);
        });
        for (const ev of ["close", "offline", "error", "reconnect"]) c.on(ev, () => this.onStatus(this.status()));
        this.clients.push(c);
      }
    }
    setTimeout(() => this.onStatus(this.status()), 0);
  }

  _in(sub, data) {
    if (!sub) return;
    try { this.onBericht(sub, data); } catch (e) { console.error(e); }
  }

  status() {
    return {
      verbonden: this.clients.filter((c) => c.connected).length,
      totaal: this.clients.length,
      mqttGeladen: !!window.mqtt,
    };
  }

  stuur(sub, data, retain = false) {
    const tekst = JSON.stringify(data);
    for (const c of this.clients) {
      if (c.connected) c.publish(this.base + sub, tekst, { qos: 1, retain });
    }
    if (this.bc) {
      try { this.bc.postMessage({ sub, data }); } catch (e) {}
    }
  }
}

function statusTekst(s) {
  if (!s.mqttGeladen) return { klasse: "uit", tekst: "Geen internetverbinding" };
  if (s.verbonden > 0) return { klasse: "aan", tekst: "Verbonden" };
  return { klasse: "bezig", tekst: "Verbinden…" };
}
