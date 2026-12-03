/**
 * Latino — Bücher- & Vokabeldatenbank
 * Enthält: "Sammlung ratio Lesebuch Latein Mittelstufe 1" (5 Nepos, De viris illustribus, LW 1 – LW 10)
 */

window.VOCAB_VERSION = 3;

window.DEFAULT_BOOKS = [
  {
    id: "book-ratio-mittelstufe-1",
    title: "Sammlung ratio Lesebuch Latein Mittelstufe 1",
    subtitle: "5 Nepos, De viris illustribus · LW 1 – LW 10",
    author: "Leonardo2040",
    visibility: "public",
    status: "approved", // "approved" | "pending" | "private"
    createdAt: "2026-12-03",
    words: [
      // ==================== LW 1 ====================
      { id: "r1-lw1-1", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "passus", forms: "ūs, m.", german: ["Doppelschritt"], wordClass: "Substantiv", hint: "", isReview: false },
      { id: "r1-lw1-2", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "mīlia passuum", forms: "Pl.", german: ["1 röm. Meile (ca. 1,5 km)", "römische Meile", "Meile"], wordClass: "Wendung", hint: "vgl. Meile", isReview: false },
      { id: "r1-lw1-3", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "tumultus", forms: "ūs, m.", german: ["Unruhe", "Aufruhr", "Kriegsgetümmel"], wordClass: "Substantiv", hint: "vgl. Tumult", isReview: false },
      { id: "r1-lw1-4", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "nusquam", forms: "Adv.", german: ["nirgends"], wordClass: "Adverb", hint: "", isReview: false },
      { id: "r1-lw1-5", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "creāre", forms: "creō, creāvī, creātum", german: ["wählen", "erschaffen"], wordClass: "Verb", hint: "vgl. Kreation", isReview: false },
      { id: "r1-lw1-6", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "contentiō", forms: "ōnis, f.", german: ["Auseinandersetzung", "Streit"], wordClass: "Substantiv", hint: "", isReview: false },
      { id: "r1-lw1-7", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "nītī", forms: "nītor, nīxus sum m. Abl. / ad/in m. Akk. / ut", german: ["sich stützen auf", "streben nach", "sich anstrengen"], wordClass: "Verb", hint: "", isReview: false },
      { id: "r1-lw1-8", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "exiguus", forms: "a, um", german: ["klein", "gering"], wordClass: "Adjektiv", hint: "", isReview: false },
      // LW 1 Wiederholung
      { id: "r1-lw1-r1", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "inde", forms: "Adv.", german: ["von dort", "darauf", "deshalb"], wordClass: "Adverb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw1-r2", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "cōpiae", forms: "ārum, f. Pl.", german: ["Truppen"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw1-r3", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "celer", forms: "celeris, celere", german: ["schnell"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw1-r4", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "exercitus", forms: "ūs, m.", german: ["Heer"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw1-r5", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "dēfendere", forms: "dēfendō, dēfendī, dēfēnsum", german: ["abwehren", "verteidigen"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw1-r6", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "hostis", forms: "is, m.", german: ["Feind", "Landesfeind"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw1-r7", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "aciēs", forms: "ēī, f.", german: ["Schlachtordnung"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw1-r8", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "valēre", forms: "valeō", german: ["Einfluss haben", "gesund sein", "stark sein"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw1-r9", chapter: "Nepos", lesson: "Nepos · LW 1", latin: "nāvis", forms: "is, f.", german: ["Schiff"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },

      // ==================== LW 2 ====================
      { id: "r1-lw2-1", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "dēlīberāre", forms: "dēlīberō", german: ["nachdenken", "überlegen", "befragen"], wordClass: "Verb", hint: "vgl. Deliberativ", isReview: false },
      { id: "r1-lw2-2", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "sē cōnferre", forms: "sē cōnferō", german: ["sich begeben"], wordClass: "Verb", hint: "", isReview: false },
      { id: "r1-lw2-3", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "significāre", forms: "significō", german: ["ein Zeichen geben", "bezeichnen (als)", "bezeichnen"], wordClass: "Verb", hint: "← signum", isReview: false },
      { id: "r1-lw2-4", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "totidem", forms: "indekl.", german: ["ebenso viele"], wordClass: "Pronomen", hint: "", isReview: false },
      { id: "r1-lw2-5", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "partim ... partim", forms: "Adv.", german: ["teils ... teils"], wordClass: "Adverb", hint: "← pars", isReview: false },
      { id: "r1-lw2-6", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "testārī", forms: "testor", german: ["als Zeugen anrufen", "bezeugen", "versichern"], wordClass: "Verb", hint: "← testis", isReview: false },
      { id: "r1-lw2-7", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "postrīdiē", forms: "Adv.", german: ["am folgenden Tag"], wordClass: "Adverb", hint: "", isReview: false },
      { id: "r1-lw2-8", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "cōnflīgere", forms: "cōnflīgō, cōnflīxī, cōnflīctum", german: ["zusammenstoßen", "kämpfen"], wordClass: "Verb", hint: "vgl. Konflikt", isReview: false },
      // LW 2 Wiederholung
      { id: "r1-lw2-r1", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "fāma", forms: "ae, f.", german: ["Ruf", "Gerücht"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw2-r2", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "respondēre", forms: "respondeō, respondī, respōnsum", german: ["antworten", "entsprechen"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw2-r3", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "intellegere", forms: "intellegō, intellēxī, intellēctum", german: ["bemerken", "merken", "verstehen"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw2-r4", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "nēmō", forms: "nēminis", german: ["niemand"], wordClass: "Pronomen", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw2-r5", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "cōnsilium", forms: "iī, n.", german: ["Beratung", "Beschluss", "Plan", "Rat"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw2-r6", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "cōnferre", forms: "cōnferō, contulī, collātum", german: ["vergleichen", "zusammentragen"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw2-r7", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "oppidum", forms: "ī, n.", german: ["Stadt"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw2-r8", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "discēdere", forms: "discēdō, discessī, discessum", german: ["auseinandergehen", "weggehen"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw2-r9", chapter: "Nepos", lesson: "Nepos · LW 2", latin: "pār", forms: "Gen. paris", german: ["gleich", "ebenbürtig"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true },

      // ==================== LW 3 ====================
      { id: "r1-lw3-1", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "memoriae prōdere", forms: "prōdō", german: ["berichten"], wordClass: "Wendung", hint: "", isReview: false },
      { id: "r1-lw3-2", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "excellēns", forms: "excellentis", german: ["ausgezeichnet", "hervorragend"], wordClass: "Adjektiv", hint: "vgl. exzellent", isReview: false },
      { id: "r1-lw3-3", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "aptus", forms: "a, um", german: ["geeignet"], wordClass: "Adjektiv", hint: "vgl. adaptieren", isReview: false },
      { id: "r1-lw3-4", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "disertus", forms: "a, um", german: ["redegewandt"], wordClass: "Adjektiv", hint: "", isReview: false },
      { id: "r1-lw3-5", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "patiēns", forms: "patientis", german: ["ausdauernd", "geduldig", "fähig etw. zu ertragen"], wordClass: "Adjektiv", hint: "← patī", isReview: false },
      { id: "r1-lw3-6", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "līberālis", forms: "e", german: ["großzügig"], wordClass: "Adjektiv", hint: "vgl. liberal", isReview: false },
      { id: "r1-lw3-7", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "callidus", forms: "a, um", german: ["schlau"], wordClass: "Adjektiv", hint: "", isReview: false },
      { id: "r1-lw3-8", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "admīrārī", forms: "admīror", german: ["sich wundern", "bewundern"], wordClass: "Verb", hint: "vgl. engl. to admire", isReview: false },
      // LW 3 Wiederholung
      { id: "r1-lw3-r1", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "nātūra", forms: "ae, f.", german: ["Beschaffenheit", "Natur", "Wesen"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw3-r2", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "posse", forms: "possum, potuī", german: ["können"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw3-r3", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "vidērī", forms: "videor, vīsus sum", german: ["scheinen", "gelten (als)", "gelten"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw3-r4", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "omnis", forms: "e", german: ["ganz", "jeder", "alle"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw3-r5", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "virtūtēs", forms: "virtūtum, f. Pl.", german: ["gute Eigenschaften", "Verdienste"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw3-r6", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "amplus", forms: "a, um", german: ["bedeutend", "groß", "weit"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw3-r7", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "summus", forms: "a, um", german: ["höchste", "letzte", "oberste"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw3-r8", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "tantus", forms: "a, um", german: ["so groß", "so viel"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw3-r9", chapter: "Nepos", lesson: "Nepos · LW 3", latin: "tempus", forms: "temporis, n.", german: ["Zeit", "günstige Zeit", "Umstände"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },

      // ==================== LW 4 ====================
      { id: "r1-lw4-1", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "prūdentia", forms: "ae, f.", german: ["Klugheit"], wordClass: "Substantiv", hint: "", isReview: false },
      { id: "r1-lw4-2", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "antecēdere", forms: "antecēdō, antecessī, antecessum", german: ["übertreffen"], wordClass: "Verb", hint: "← ante, cēdere", isReview: false },
      { id: "r1-lw4-3", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "quotiēnscumque", forms: "Subj.", german: ["sooft"], wordClass: "Konjunktion", hint: "", isReview: false },
      { id: "r1-lw4-4", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "congredī", forms: "congredior, congressus sum", german: ["zusammenstoßen", "kämpfen"], wordClass: "Verb", hint: "vgl. Kongress", isReview: false },
      { id: "r1-lw4-5", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "domī", forms: "Adv.", german: ["zu Hause"], wordClass: "Adverb", hint: "", isReview: false },
      { id: "r1-lw4-6", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "dēvincere", forms: "dēvincō, dēvīcī, dēvictum", german: ["völlig besiegen"], wordClass: "Verb", hint: "", isReview: false },
      { id: "r1-lw4-7", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "dēsistere", forms: "dēsistō, dēstitī, dēstitum", german: ["mit etw. aufhören", "aufhören", "etw. nicht länger tun"], wordClass: "Verb", hint: "", isReview: false },
      // LW 4 Wiederholung
      { id: "r1-lw4-r1", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "vērus", forms: "a, um", german: ["echt", "richtig", "wahr"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw4-r2", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "gēns", forms: "gentis, f.", german: ["Familienverband", "Stamm", "Volk"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw4-r3", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "virtūs", forms: "virtūtis, f.", german: ["Tapferkeit", "Tüchtigkeit", "Vortrefflichkeit", "Leistung"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw4-r4", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "superāre", forms: "superō", german: ["besiegen", "überragen", "übertreffen"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw4-r5", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "invidia", forms: "ae, f.", german: ["Neid"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw4-r6", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "quidem", forms: "Adv.", german: ["freilich", "gewiss", "wenigstens", "zwar"], wordClass: "Adverb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw4-r7", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "opēs", forms: "opum, f. Pl.", german: ["Macht", "Mittel", "Reichtum"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw4-r8", chapter: "Nepos", lesson: "Nepos · LW 4", latin: "numquam", forms: "Adv.", german: ["niemals"], wordClass: "Adverb", hint: "Wiederholungswortschatz", isReview: true },

      // ==================== LW 5 ====================
      { id: "r1-lw5-1", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "nātus", forms: "a, um", german: ["geboren", "Sohn", "Tochter"], wordClass: "Adjektiv", hint: "← nāscī; Subst.: der Sohn / die Tochter", isReview: false },
      { id: "r1-lw5-2", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "decem annōs nātus", forms: "Wendung", german: ["zehn Jahre alt"], wordClass: "Wendung", hint: "", isReview: false },
      { id: "r1-lw5-3", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "proficīscī", forms: "proficīscor, profectus sum", german: ["aufbrechen", "abreisen"], wordClass: "Verb", hint: "", isReview: false },
      { id: "r1-lw5-4", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "hostia", forms: "ae, f.", german: ["Opfertier"], wordClass: "Substantiv", hint: "vgl. Hostie", isReview: false },
      { id: "r1-lw5-5", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "immolāre", forms: "immolō", german: ["opfern"], wordClass: "Verb", hint: "", isReview: false },
      { id: "r1-lw5-6", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "sacrificāre", forms: "sacrificō", german: ["opfern"], wordClass: "Verb", hint: "← sacrum, facere", isReview: false },
      { id: "r1-lw5-7", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "iūsiūrandum", forms: "iūrisiūrandī, n.", german: ["Eid"], wordClass: "Substantiv", hint: "", isReview: false },
      { id: "r1-lw5-8", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "dubium", forms: "iī, n.", german: ["Zweifel"], wordClass: "Substantiv", hint: "← dubitāre", isReview: false },
      // LW 5 Wiederholung
      { id: "r1-lw5-r1", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "castra", forms: "ōrum, n. Pl.", german: ["Lager"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw5-r2", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "incipere", forms: "incipiō, coepī (incēpī), inceptum", german: ["anfangen", "beginnen"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw5-r3", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "dubitāre", forms: "dubitō", german: ["zweifeln", "zögern"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw5-r4", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "aetās", forms: "aetātis, f.", german: ["Lebensalter", "Zeitalter", "Zeit"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw5-r5", chapter: "Nepos", lesson: "Nepos · LW 5", latin: "mēns", forms: "mentis, f.", german: ["Geist", "Sinn", "Verstand", "Meinung"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },

      // ==================== LW 6 ====================
      { id: "r1-lw6-1", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "subigere", forms: "subigō, subēgī, subāctum", german: ["unterwerfen"], wordClass: "Verb", hint: "← sub, agere", isReview: false },
      { id: "r1-lw6-2", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "expugnāre", forms: "expugnō", german: ["erobern"], wordClass: "Verb", hint: "", isReview: false },
      { id: "r1-lw6-3", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "incola", forms: "ae, m.", german: ["Einwohner", "Bewohner"], wordClass: "Substantiv", hint: "", isReview: false },
      { id: "r1-lw6-4", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "cōnārī", forms: "cōnor", german: ["versuchen"], wordClass: "Verb", hint: "", isReview: false },
      { id: "r1-lw6-5", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "trānsitus", forms: "ūs, m.", german: ["Durchzug", "Übergang"], wordClass: "Substantiv", hint: "← trānsīre; vgl. Transit, transitiv", isReview: false },
      { id: "r1-lw6-6", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "loca", forms: "locōrum, n. Pl.", german: ["Gelände", "Gebiet"], wordClass: "Substantiv", hint: "", isReview: false },
      { id: "r1-lw6-7", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "patefacere", forms: "patefaciō, patefēcī, patefactum", german: ["öffnen", "zugänglich machen"], wordClass: "Verb", hint: "", isReview: false },
      { id: "r1-lw6-8", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "inermis", forms: "e", german: ["unbewaffnet"], wordClass: "Adjektiv", hint: "", isReview: false },
      // LW 6 Wiederholung
      { id: "r1-lw6-r1", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "trēs", forms: "trēs, tria", german: ["drei"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw6-r2", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "frāter", forms: "frātris, m.", german: ["Bruder"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw6-r3", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "trānsīre", forms: "trānseō, trānsiī, trānsitum", german: ["durchqueren", "hinübergehen", "überschreiten"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw6-r4", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "iter", forms: "itineris, n.", german: ["Reise", "Marsch", "Weg"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw6-r5", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "praeter", forms: "Präp. m. Akk.", german: ["außer"], wordClass: "Präposition", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw6-r6", chapter: "Nepos", lesson: "Nepos · LW 6", latin: "prohibēre", forms: "ā m. Abl.", german: ["abhalten (von)", "hindern (an)", "abhalten", "hindern"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },

      // ==================== LW 7 ====================
      { id: "r1-lw7-1", chapter: "Nepos", lesson: "Nepos · LW 7", latin: "ūtī", forms: "ūtor, ūsus sum m. Abl.", german: ["gebrauchen", "benutzen"], wordClass: "Verb", hint: "← ūsus; vgl. engl. to use, user", isReview: false },
      { id: "r1-lw7-2", chapter: "Nepos", lesson: "Nepos · LW 7", latin: "valētūdō", forms: "inis, f.", german: ["Gesundheitszustand", "Gesundheit", "Krankheit"], wordClass: "Substantiv", hint: "← valēre; vgl. Invalide", isReview: false },
      { id: "r1-lw7-3", chapter: "Nepos", lesson: "Nepos · LW 7", latin: "hinc", forms: "Adv.", german: ["von hier", "hierauf"], wordClass: "Adverb", hint: "", isReview: false },
      { id: "r1-lw7-4", chapter: "Nepos", lesson: "Nepos · LW 7", latin: "uterque", forms: "utraque, utrumque (Gen. utrīusque, Dat. utrīque)", german: ["jeder von beiden", "beide"], wordClass: "Pronomen", hint: "", isReview: false },
      { id: "r1-lw7-5", chapter: "Nepos", lesson: "Nepos · LW 7", latin: "fugāre", forms: "fugō", german: ["in die Flucht schlagen", "vertreiben"], wordClass: "Verb", hint: "← fuga", isReview: false },
      { id: "r1-lw7-6", chapter: "Nepos", lesson: "Nepos · LW 7", latin: "aliquot", forms: "indekl.", german: ["einige", "ein paar"], wordClass: "Pronomen", hint: "", isReview: false },
      // LW 7 Wiederholung
      { id: "r1-lw7-r1", chapter: "Nepos", lesson: "Nepos · LW 7", latin: "cōnsul", forms: "cōnsulis, m.", german: ["Konsul"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw7-r2", chapter: "Nepos", lesson: "Nepos · LW 7", latin: "apud", forms: "Präp. m. Akk.", german: ["bei", "nahe bei"], wordClass: "Präposition", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw7-r3", chapter: "Nepos", lesson: "Nepos · LW 7", latin: "manus", forms: "ūs, f.", german: ["Hand", "Schar (von Bewaffneten)", "Schar"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw7-r4", chapter: "Nepos", lesson: "Nepos · LW 7", latin: "venīre", forms: "veniō, vēnī, ventum", german: ["kommen"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },

      // ==================== LW 8 ====================
      { id: "r1-lw8-1", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "morārī", forms: "moror", german: ["sich aufhalten", "aufhalten"], wordClass: "Verb", hint: "vgl. Moratorium", isReview: false },
      { id: "r1-lw8-2", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "claudere", forms: "claudō, clausī, clausum", german: ["schließen", "einschließen", "verschließen"], wordClass: "Verb", hint: "vgl. Klausur", isReview: false },
      { id: "r1-lw8-3", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "angustiae", forms: "ārum, f. Pl.", german: ["Enge", "Schwierigkeit"], wordClass: "Substantiv", hint: "← angustus", isReview: false },
      { id: "r1-lw8-4", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "dētrīmentum", forms: "ī, n.", german: ["Schaden", "Niederlage"], wordClass: "Substantiv", hint: "", isReview: false },
      { id: "r1-lw8-5", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "expedīre", forms: "expediō", german: ["losbinden", "befreien", "kampfbereit machen"], wordClass: "Verb", hint: "vgl. Expedition", isReview: false },
      { id: "r1-lw8-6", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "longum est", forms: "Wendung", german: ["es würde zu weit führen"], wordClass: "Wendung", hint: "", isReview: false },
      { id: "r1-lw8-7", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "ēnumerāre", forms: "ēnumerō", german: ["aufzählen"], wordClass: "Verb", hint: "← numerus", isReview: false },
      { id: "r1-lw8-8", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "adversus", forms: "Präp. m. Akk.", german: ["gegen"], wordClass: "Präposition", hint: "", isReview: false },
      { id: "r1-lw8-9", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "bīduum", forms: "ī, n.", german: ["ein Zeitraum von zwei Tagen", "Zeitraum von zwei Tagen", "zwei Tage"], wordClass: "Substantiv", hint: "", isReview: false },
      // LW 8 Wiederholung
      { id: "r1-lw8-r1", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "urbs", forms: "urbis, f.", german: ["Stadt", "Hauptstadt"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw8-r2", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "mōns", forms: "montis, m.", german: ["Berg"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw8-r3", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "ibi", forms: "Adv.", german: ["dort"], wordClass: "Adverb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw8-r4", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "diēs", forms: "diēī, m.", german: ["Tag"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw8-r5", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "ūllus", forms: "a, um (Gen. ūllīus, Dat. ūllī)", german: ["irgendeiner"], wordClass: "Pronomen", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw8-r6", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "proelium", forms: "iī, n.", german: ["Kampf", "Schlacht"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw8-r7", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "satis", forms: "Adv.", german: ["genug"], wordClass: "Adverb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw8-r8", chapter: "Nepos", lesson: "Nepos · LW 8", latin: "quantus", forms: "a, um", german: ["wie groß", "wie viel"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true },

      // ==================== LW 9 ====================
      { id: "r1-lw9-1", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "cōnsīderāre", forms: "cōnsīderō", german: ["prüfend betrachten", "überlegen", "erwägen"], wordClass: "Verb", hint: "vgl. engl. to consider", isReview: false },
      { id: "r1-lw9-2", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "avāritia", forms: "ae, f.", german: ["Habgier", "Geiz"], wordClass: "Substantiv", hint: "vgl. span. avaricia, ital. avarizia", isReview: false },
      { id: "r1-lw9-3", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "amphora", forms: "ae, f.", german: ["Amphore"], wordClass: "Substantiv", hint: "", isReview: false },
      { id: "r1-lw9-4", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "simulāre", forms: "simulō", german: ["vortäuschen", "so tun, als ob"], wordClass: "Verb", hint: "← similis; vgl. simulieren, Simulation", isReview: false },
      { id: "r1-lw9-5", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "illūdere", forms: "illūdō, illūsī, illūsum", german: ["ein Spiel treiben mit", "verspotten", "betrügen"], wordClass: "Verb", hint: "vgl. Illusion", isReview: false },
      // LW 9 Wiederholung
      { id: "r1-lw9-r1", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "vidēre", forms: "videō, vīdī, vīsum", german: ["sehen", "darauf achten"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw9-r2", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "vir", forms: "virī, m.", german: ["Mann"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw9-r3", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "perīculum", forms: "ī, n.", german: ["Gefahr"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw9-r4", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "propter", forms: "Präp. m. Akk.", german: ["wegen"], wordClass: "Präposition", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw9-r5", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "pecūnia", forms: "ae, f.", german: ["Geld", "Vermögen"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw9-r6", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "scīre", forms: "sciō, scīvī", german: ["kennen", "verstehen", "wissen"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw9-r7", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "tālis", forms: "e", german: ["derartig", "ein solcher", "so (beschaffen)"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw9-r8", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "complūrēs", forms: "a", german: ["mehrere"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw9-r9", chapter: "Nepos", lesson: "Nepos · LW 9", latin: "fidēs", forms: "fideī, f.", german: ["Glaube", "Treue", "Vertrauen", "Zuverlässigkeit"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },

      // ==================== LW 10 ====================
      { id: "r1-lw10-1", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "iānua", forms: "ae, f.", german: ["Tür", "Eingang"], wordClass: "Substantiv", hint: "vgl. Januar", isReview: false },
      { id: "r1-lw10-2", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "appārēre", forms: "appāreō", german: ["erscheinen", "sich zeigen", "offenkundig sein"], wordClass: "Verb", hint: "vgl. engl. apparently, to appear", isReview: false },
      { id: "r1-lw10-3", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "forēs", forms: "ium, f. Pl.", german: ["Tür"], wordClass: "Substantiv", hint: "", isReview: false },
      { id: "r1-lw10-4", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "obsidēre", forms: "obsideō, obsēdī, obsessum", german: ["besetzt halten", "belagern"], wordClass: "Verb", hint: "vgl. Obsession", isReview: false },
      { id: "r1-lw10-5", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "diūtius", forms: "Adv.", german: ["länger"], wordClass: "Adverb", hint: "← diū", isReview: false },
      { id: "r1-lw10-6", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "arbitrium", forms: "iī, n.", german: ["Schiedsspruch", "Urteil", "Entscheidung"], wordClass: "Substantiv", hint: "← arbitrārī", isReview: false },
      { id: "r1-lw10-7", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "venēnum", forms: "ī, n.", german: ["Gift"], wordClass: "Substantiv", hint: "", isReview: false },
      // LW 10 Wiederholung
      { id: "r1-lw10-r1", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "lēgātus", forms: "ī, m.", german: ["Bevollmächtigter", "Gesandter"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw10-r2", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "multitūdō", forms: "inis, f.", german: ["große Zahl", "Menge"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw10-r3", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "puer", forms: "puerī, m.", german: ["Junge", "Bub"], wordClass: "Substantiv", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw10-r4", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "ostendere", forms: "ostendō, ostendī", german: ["zeigen", "erklären"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw10-r5", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "petere", forms: "petō, petīvī, petītum", german: ["aufsuchen", "suchen", "erstreben", "bitten", "verlangen"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw10-r6", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "dīmittere", forms: "dīmittō, dīmīsī, dīmissum", german: ["aufgeben", "entlassen"], wordClass: "Verb", hint: "Wiederholungswortschatz", isReview: true },
      { id: "r1-lw10-r7", chapter: "Nepos", lesson: "Nepos · LW 10", latin: "prīstinus", forms: "a, um", german: ["früher"], wordClass: "Adjektiv", hint: "Wiederholungswortschatz", isReview: true }
    ]
  }
];
