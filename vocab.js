/**
 * Latino — Vokabeldatenbank
 * --------------------------------
 * Sobald du deine Vokabel-Bilder schickst, werden deine eigenen
 * Wörter direkt hier eingetragen (oder als neue Lektion ergänzt).
 *
 * Struktur pro Vokabel:
 * {
 *   id: "eindeutige-id",
 *   lesson: "Lektion ...",
 *   latin: "Grundform",
 *   forms: "Stammformen oder Genitiv & Genus",
 *   german: ["Bedeutung 1", "Bedeutung 2"],
 *   wordClass: "Substantiv" | "Verb" | "Adjektiv" | "Adverb" | "Präposition" | "Konjunktion" | "Pronomen" | "Wendung",
 *   hint: "Optionale Eselsbrücke"
 * }
 */

window.VOCAB_VERSION = 1;

window.DEFAULT_VOCAB = [
  {
    id: "demo-1",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "amīcus",
    forms: "amīcī, m.",
    german: ["Freund"],
    wordClass: "Substantiv",
    hint: "vgl. frz. ami, engl. amiable"
  },
  {
    id: "demo-2",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "vincere",
    forms: "vincō, vīcī, victum",
    german: ["siegen", "besiegen"],
    wordClass: "Verb",
    hint: "vgl. engl. victory, Veni vidi vici"
  },
  {
    id: "demo-3",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "rēs pūblica",
    forms: "reī pūblicae, f.",
    german: ["Staat", "Republik", "Gemeinwesen"],
    wordClass: "Substantiv",
    hint: "wörtlich: die öffentliche Sache"
  },
  {
    id: "demo-4",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "timēre",
    forms: "timeō, timuī, –",
    german: ["fürchten", "Angst haben", "sich fürchten"],
    wordClass: "Verb",
    hint: "vgl. engl. timid (schüchtern/ängstlich)"
  },
  {
    id: "demo-5",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "fortis",
    forms: "fortis, forte",
    german: ["tapfer", "stark", "mutig"],
    wordClass: "Adjektiv",
    hint: "vgl. Musik: forte (laut/stark)"
  },
  {
    id: "demo-6",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "cōnsilium",
    forms: "cōnsiliī, n.",
    german: ["Plan", "Rat", "Beschluss", "Überlegung"],
    wordClass: "Substantiv",
    hint: "vgl. engl. council / counsel"
  },
  {
    id: "demo-7",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "relinquere",
    forms: "relinquō, relīquī, relictum",
    german: ["verlassen", "zurücklassen"],
    wordClass: "Verb",
    hint: "vgl. Relikt (etwas Zurückgelassenes)"
  },
  {
    id: "demo-8",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "semper",
    forms: "Adv.",
    german: ["immer", "stets"],
    wordClass: "Adverb",
    hint: "vgl. Semper fidelis (immer treu)"
  },
  {
    id: "demo-9",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "bellum",
    forms: "bellī, n.",
    german: ["Krieg"],
    wordClass: "Substantiv",
    hint: "vgl. engl. rebellion (Aufstand)"
  },
  {
    id: "demo-10",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "cognōscere",
    forms: "cognōscō, cognōvī, cognitum",
    german: ["erkennen", "kennenlernen", "erfahren"],
    wordClass: "Verb",
    hint: "vgl. Kognition, inkognito (unerkannt)"
  },
  {
    id: "demo-11",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "propter",
    forms: "Präp. + Akk.",
    german: ["wegen"],
    wordClass: "Präposition",
    hint: "steht immer mit dem Akkusativ"
  },
  {
    id: "demo-12",
    lesson: "Beispiel-Lektion (Demo)",
    latin: "pāx",
    forms: "pācis, f.",
    german: ["Frieden", "Friede"],
    wordClass: "Substantiv",
    hint: "vgl. Pax Romana, Pazifik"
  }
];
