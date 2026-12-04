// Gedeelde hulpfuncties voor quiz en presentatie
const OPSLAG_KEY = "sint2026-anwb-koppel";

function laadAlles() {
  try {
    return JSON.parse(localStorage.getItem(OPSLAG_KEY)) || {};
  } catch (e) {
    return {};
  }
}

function bewaarAlles(data) {
  try {
    localStorage.setItem(OPSLAG_KEY, JSON.stringify(data));
  } catch (e) {}
}

function bewaarSpeler(id, antwoorden) {
  const data = laadAlles();
  data[id] = { antwoorden, klaar: true, tijd: Date.now() };
  bewaarAlles(data);
}

// Antwoorden in een link stoppen (UTF-8 veilig)
function codeer(obj) {
  const json = JSON.stringify(obj);
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeer(str) {
  let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  return JSON.parse(decodeURIComponent(escape(atob(b64))));
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Antwoord omzetten naar leesbare tekst
function antwoordTekst(vraag, antwoord) {
  if (antwoord === undefined || antwoord === null || antwoord === "") return "—";
  if (vraag.type === "wie") return QUIZ.spelers[antwoord] || antwoord;
  return antwoord;
}

function normaliseer(s) {
  return String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");
}
