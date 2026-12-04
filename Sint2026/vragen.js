// ============================================================
//  Het Grote ANWB-Koppel Examen — Sinterklaas 2026
//  Pas hier gerust namen en vragen aan.
//
//  type "wie"   -> de twee spelers zijn de antwoordopties
//  type "keuze" -> eigen antwoordopties
//  type "open"  -> vrij invullen (match beoordeel je zelf)
//
//  Let op: verander je vragen NADAT ze de quiz al gedaan
//  hebben, dan kloppen de antwoorden niet meer.
// ============================================================

const QUIZ = {
  // Bij minimaal zoveel matches verschijnt na de uitslag het pakje-scherm
  pakje: {
    minScore: 8,
    plek: "onder de eettafel",
  },

  spelers: {
    p1: "Annemarie",
    p2: "Geert",
  },

  vragen: [
    { type: "wie", vraag: "Wie heeft de mooiste Alfa Romeo?" },
    { type: "wie", vraag: "Wie rijdt het hardst?" },
    { type: "wie", vraag: "Wie parkeert het best in?" },
    { type: "wie", vraag: "Wie belt als eerste de ANWB als de auto pech heeft?" },
    { type: "wie", vraag: "Jullie gaan samen op pad. In wiens Alfa gaan jullie?" },
    { type: "wie", vraag: "Wie rijdt het langst door terwijl het tanklampje al brandt?" },
    { type: "wie", vraag: "Wie wast zijn of haar auto het vaakst?" },
    { type: "wie", vraag: "Wie krijgt als eerste een flitsboete met de nieuwe Alfa?" },
    {
      type: "keuze",
      vraag: "Wat staat er aan als jullie samen in de auto zitten?",
      opties: ["Radio 2", "Qmusic", "Radio 538", "Een eigen playlist", "Een podcast", "Helemaal niks, heerlijk stil"],
    },
    {
      type: "keuze",
      vraag: "Jullie rijden samen in je Alfa's door Italië. Wat eten jullie als eerste?",
      opties: ["Pizza", "Pasta", "Risotto", "Lasagne", "Gelato", "Een espresso, meer niet"],
    },
    { type: "open", vraag: "Welk woord roept Geert het vaakst achter het stuur?" },
    { type: "open", vraag: "Wat ligt er altijd rond in de auto van Geert?" },
    { type: "open", vraag: "Waar gaat jullie droom-roadtrip met twee Alfa's naartoe?" },
    { type: "open", vraag: "Wat doet Annemarie als eerste als ze in haar nieuwe Alfa stapt?" },
    { type: "open", vraag: "Als de Alfa van Geert een naam zou hebben, hoe zou hij dan heten?" },
  ],
};
