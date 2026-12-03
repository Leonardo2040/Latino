/* =========================================================
   Latino — Phase-6 Karteikarten-Engine
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    vocab: "tabula6_vocab_v1",
    vocabVersion: "tabula6_vocab_version",
    progress: "tabula6_progress_v1",
    stats: "tabula6_stats_v1",
    prefs: "tabula6_prefs_v1"
  };

  // True Phase-6 spaced repetition intervals (in days)
  const PHASES = [
    { phase: 1, title: "Phase 1", subtitle: "Neu & Wiederholung", intervalDays: 0, label: "Sofort" },
    { phase: 2, title: "Phase 2", subtitle: "Erste Festigung", intervalDays: 1, label: "1 Tag" },
    { phase: 3, title: "Phase 3", subtitle: "Kurzzeit-Abruf", intervalDays: 3, label: "3 Tage" },
    { phase: 4, title: "Phase 4", subtitle: "Mittelfristig", intervalDays: 7, label: "7 Tage" },
    { phase: 5, title: "Phase 5", subtitle: "Sicher verankert", intervalDays: 14, label: "14 Tage" },
    { phase: 6, title: "Phase 6", subtitle: "Langzeitgedächtnis", intervalDays: 30, label: "30 Tage" }
  ];

  const DAY_MS = 24 * 60 * 60 * 1000;

  let vocabList = [];
  let progressMap = {}; // { [id]: { phase: 1..6, dueAt: ts, correct: 0, wrong: 0, lastSeen: ts } }
  let stats = { totalAnswered: 0, totalCorrect: 0, currentStreak: 0, bestStreak: 0, activeDays: [] };
  let prefs = {
    sound: true,
    mode: "flashcard", // default: Karteikarten (Phase-6 style)
    direction: "la-de",
    lesson: "all",
    showForms: true
  };

  let session = null;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  // -------------------- Audio Feedback --------------------
  let audioCtx = null;
  function playTone(type) {
    if (!prefs.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "correct") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.08);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
      } else if (type === "wrong") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(175, now + 0.14);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
      } else if (type === "finish") {
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(freq, now + i * 0.08);
          g.gain.setValueAtTime(0.06, now + i * 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
          o.connect(g);
          g.connect(audioCtx.destination);
          o.start(now + i * 0.08);
          o.stop(now + i * 0.08 + 0.27);
        });
      }
    } catch {
      // ignore
    }
  }

  // -------------------- Persistence --------------------
  function safeParse(str) {
    try { return str ? JSON.parse(str) : null; } catch { return null; }
  }

  function loadState() {
    const savedVersion = Number(localStorage.getItem(STORAGE_KEYS.vocabVersion) || 0);
    const currentVersion = Number(window.VOCAB_VERSION || 1);
    const savedVocab = safeParse(localStorage.getItem(STORAGE_KEYS.vocab));

    if (!Array.isArray(savedVocab) || savedVocab.length === 0) {
      vocabList = structuredClone(window.DEFAULT_VOCAB || []);
      localStorage.setItem(STORAGE_KEYS.vocabVersion, String(currentVersion));
      saveVocab();
    } else if (currentVersion > savedVersion) {
      const customWords = savedVocab.filter((w) => !String(w.id).startsWith("demo-"));
      const defaultWords = structuredClone(window.DEFAULT_VOCAB || []);
      const defaultIds = new Set(defaultWords.map((w) => w.id));
      vocabList = [...defaultWords, ...customWords.filter((w) => !defaultIds.has(w.id))];
      localStorage.setItem(STORAGE_KEYS.vocabVersion, String(currentVersion));
      saveVocab();
    } else {
      vocabList = savedVocab;
    }

    const sp = safeParse(localStorage.getItem(STORAGE_KEYS.progress));
    progressMap = sp && typeof sp === "object" ? sp : {};

    const ss = safeParse(localStorage.getItem(STORAGE_KEYS.stats));
    if (ss && typeof ss === "object") stats = { ...stats, ...ss };

    const spr = safeParse(localStorage.getItem(STORAGE_KEYS.prefs));
    if (spr && typeof spr === "object") prefs = { ...prefs, ...spr };
  }

  function saveVocab() { localStorage.setItem(STORAGE_KEYS.vocab, JSON.stringify(vocabList)); }
  function saveProgress() { localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progressMap)); }
  function saveStats() { localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats)); }
  function savePrefs() { localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(prefs)); }

  function getProgress(id) {
    if (!progressMap[id]) {
      progressMap[id] = { phase: 1, dueAt: 0, correct: 0, wrong: 0, lastSeen: 0 };
    }
    return progressMap[id];
  }

  function isCardDue(id, now = Date.now()) {
    const p = getProgress(id);
    return p.dueAt <= now;
  }

  function formatDueLabel(dueAt) {
    const now = Date.now();
    if (!dueAt || dueAt <= now) return "Heute fällig";
    const diffDays = Math.ceil((dueAt - now) / DAY_MS);
    if (diffDays === 1) return "Fällig morgen";
    return `In ${diffDays} Tagen`;
  }

  function markTodayActive() {
    const today = new Date().toISOString().slice(0, 10);
    if (!Array.isArray(stats.activeDays)) stats.activeDays = [];
    if (!stats.activeDays.includes(today)) {
      stats.activeDays.push(today);
    }
  }

  // -------------------- String Matching --------------------
  function stripDiacritics(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ß/g, "ss");
  }

  function normalizeAnswer(str, isGerman = false) {
    let s = stripDiacritics(str.toLowerCase().trim());
    s = s.replace(/\([^)]*\)/g, " ").replace(/[.,;:!?'"„“”‚‘’/\\-]/g, " ").replace(/\s+/g, " ").trim();
    if (isGerman) {
      s = s.replace(/^(der|die|das|ein|eine|einen|einem|einer|sich|etw|jdn|jdm)\s+/i, "");
    }
    return s.trim();
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let cur = [i];
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      }
      for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
    }
    return prev[b.length];
  }

  function evaluateTypedAnswer(userInput, acceptedList, isGerman) {
    const parts = userInput.split(/[,;/]+/).map((p) => normalizeAnswer(p, isGerman)).filter(Boolean);
    if (!parts.length) return { status: "wrong" };
    const targets = acceptedList.map((t) => normalizeAnswer(t, isGerman));
    for (const part of parts) {
      if (targets.includes(part)) return { status: "correct" };
    }
    for (const part of parts) {
      for (const target of targets) {
        const dist = levenshtein(part, target);
        const maxDist = target.length >= 8 ? 2 : target.length >= 4 ? 1 : 0;
        if (dist > 0 && dist <= maxDist) return { status: "almost" };
      }
    }
    return { status: "wrong" };
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2500);
  }

  // -------------------- Navigation --------------------
  function switchView(viewName) {
    $$(".nav-link").forEach((b) => {
      const active = b.dataset.view === viewName;
      b.classList.toggle("active", active);
      b.setAttribute("aria-current", active ? "page" : "false");
    });

    $$(".view").forEach((v) => {
      const show = v.id === `view-${viewName}`;
      v.classList.toggle("hidden", !show);
      v.classList.toggle("active", show);
    });

    if (viewName === "overview") renderOverview();
    if (viewName === "vocab") renderVocabTable();
    if (viewName === "stats") renderStatsView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // -------------------- Overview (Hero + 6-Phase Bento) --------------------
  function getLessonFilteredVocab() {
    return vocabList.filter((w) => prefs.lesson === "all" || w.lesson === prefs.lesson);
  }

  function populateLessons() {
    const lessons = [...new Set(vocabList.map((v) => v.lesson).filter(Boolean))].sort();
    const fill = (el, val) => {
      el.innerHTML = `<option value="all">Alle Lektionen</option>` +
        lessons.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join("");
      el.value = lessons.includes(val) ? val : "all";
    };
    fill($("#overviewLessonFilter"), prefs.lesson);
    fill($("#vocabLessonFilter"), $("#vocabLessonFilter").value || "all");
  }

  function renderOverview() {
    populateLessons();
    $("#navVocabCount").textContent = String(vocabList.length);

    const pool = getLessonFilteredVocab();
    const now = Date.now();
    const dueCards = pool.filter((w) => isCardDue(w.id, now));
    const masteredCount = pool.filter((w) => getProgress(w.id).phase === 6).length;

    // Glass Hero Card
    $("#glassDueCount").textContent = String(dueCards.length);
    $("#glassStatusPill").textContent = dueCards.length > 0 ? "Fällig" : "Alles erledigt ✓";
    $("#glassStreak").textContent = `${stats.currentStreak} richtig`;
    $("#glassMastered").textContent = `${masteredCount} / ${pool.length}`;
    $("#glassAccuracy").textContent = stats.totalAnswered > 0
      ? `${Math.round((stats.totalCorrect / stats.totalAnswered) * 100)}%`
      : "–";

    $("#heroStartDueLabel").textContent = dueCards.length > 0
      ? `Fällige Karten starten (${dueCards.length})`
      : "Alle Karten frei üben";

    // Next review message
    if (dueCards.length > 0) {
      $("#glassNextReviewText").textContent = `${dueCards.length} Vokabeln warten heute auf dich.`;
    } else {
      const future = pool
        .map((w) => getProgress(w.id).dueAt)
        .filter((t) => t > now)
        .sort((a, b) => a - b);
      $("#glassNextReviewText").textContent = future.length
        ? `Nächste Wiederholung: ${formatDueLabel(future[0])}.`
        : "Alle Vokabeln sind auf aktuellem Stand.";
    }

    // Mini 6-phase strip inside glass card
    const counts = [0, 0, 0, 0, 0, 0];
    const dueByPhase = [0, 0, 0, 0, 0, 0];
    pool.forEach((w) => {
      const p = getProgress(w.id);
      const idx = Math.min(6, Math.max(1, p.phase)) - 1;
      counts[idx]++;
      if (p.dueAt <= now) dueByPhase[idx]++;
    });
    const maxCount = Math.max(1, ...counts);

    const strip = $("#glassPhaseStrip");
    strip.innerHTML = counts.map((c, i) => {
      const h = Math.max(8, Math.round((c / maxCount) * 100));
      return `
        <div class="strip-col" title="Phase ${i + 1}: ${c} Karten">
          <div class="strip-bar-bg"><div class="strip-bar-fill" style="height:${h}%"></div></div>
          <span class="strip-label">P${i + 1}</span>
        </div>
      `;
    }).join("");

    // 6-Phase Bento Grid
    const grid = $("#phaseBentoGrid");
    grid.innerHTML = "";
    PHASES.forEach((ph, idx) => {
      const totalInPhase = counts[idx];
      const dueInPhase = dueByPhase[idx];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "phase-card";
      card.innerHTML = `
        <div>
          <div class="phase-card-top">
            <span class="phase-icon-tile tile-p${ph.phase}">P${ph.phase}</span>
            <span class="phase-due-tag ${dueInPhase > 0 ? "has-due" : ""}">
              ${dueInPhase > 0 ? `${dueInPhase} fällig` : ph.label}
            </span>
          </div>
          <h3>${ph.title}</h3>
          <p>${ph.subtitle} · Intervall: ${ph.label}</p>
        </div>
        <div class="phase-card-foot">
          <span>${totalInPhase} ${totalInPhase === 1 ? "Vokabel" : "Vokabeln"}</span>
          <span>Üben →</span>
        </div>
      `;
      card.addEventListener("click", () => {
        const phaseWords = pool.filter((w) => getProgress(w.id).phase === ph.phase);
        if (!phaseWords.length) {
          showToast(`In ${ph.title} liegen aktuell keine Vokabeln.`);
          return;
        }
        startSession({ words: phaseWords, label: `${ph.title} (${ph.label})`, updateSchedule: true });
      });
      grid.appendChild(card);
    });

    // Sync config controls
    $$("[data-mode]").forEach((b) => {
      const on = b.dataset.mode === prefs.mode;
      b.classList.toggle("active", on);
      b.setAttribute("aria-checked", String(on));
    });
    $$("[data-direction]").forEach((b) => {
      const on = b.dataset.direction === prefs.direction;
      b.classList.toggle("active", on);
      b.setAttribute("aria-checked", String(on));
    });
    $("#showFormsToggle").checked = prefs.showForms;
  }

  // -------------------- Session Engine (Phase-6) --------------------
  function startDueSession() {
    const pool = getLessonFilteredVocab();
    const now = Date.now();
    const due = pool.filter((w) => isCardDue(w.id, now));
    switchView("learn");

    if (due.length === 0) {
      $("#quizStage").classList.add("hidden");
      $("#summaryPanel").classList.add("hidden");
      $("#learnEmptyState").classList.remove("hidden");
      const future = pool.map((w) => getProgress(w.id).dueAt).filter((t) => t > now).sort((a, b) => a - b);
      $("#nextDueDetail").textContent = future.length
        ? `Nächste fällige Karte: ${formatDueLabel(future[0])}. Du kannst aber jederzeit frei üben.`
        : "Alle Karten wurden gelernt. Starte jederzeit eine freie Übungsrunde!";
      return;
    }

    startSession({ words: due, label: "Phase-6 Tagesplan (Fällige Karten)", updateSchedule: true });
  }

  function startFreeSession() {
    const pool = getLessonFilteredVocab();
    if (!pool.length) {
      showToast("Keine Vokabeln in dieser Lektion.");
      return;
    }
    switchView("learn");
    startSession({ words: pool, label: "Freies Üben (Alle Karten)", updateSchedule: true });
  }

  function startSession({ words, label, updateSchedule = true }) {
    switchView("learn");
    $("#learnEmptyState").classList.add("hidden");
    $("#summaryPanel").classList.add("hidden");
    $("#quizStage").classList.remove("hidden");

    const queue = shuffle(words).map((word) => ({
      word,
      dir: prefs.direction === "mixed" ? (Math.random() < 0.5 ? "la-de" : "de-la") : prefs.direction,
      isRetry: false
    }));

    session = {
      mode: prefs.mode,
      label,
      updateSchedule,
      queue,
      initialTotal: queue.length,
      index: 0,
      answered: 0,
      correct: 0,
      wrong: 0,
      streak: 0,
      bestStreak: 0,
      missedWords: [],
      awaitingNext: false,
      lastResult: null,
      hintLevel: 0,
      fcFlipped: false
    };

    renderCurrentCard();
  }

  function renderCurrentCard() {
    if (!session || session.index >= session.queue.length) {
      finishSession();
      return;
    }

    const item = session.queue[session.index];
    const { word, dir } = item;
    const p = getProgress(word.id);

    session.awaitingNext = false;
    session.lastResult = null;
    session.hintLevel = 0;
    session.fcFlipped = false;

    const total = session.queue.length;
    $("#sessionModeLabel").textContent = item.isRetry ? "Wiederholung aus dieser Runde" : session.label;
    $("#progressText").textContent = `${session.index + 1} / ${total}`;
    const pct = Math.round((session.index / total) * 100);
    $("#progressFill").style.width = `${pct}%`;
    $("#progressBar").setAttribute("aria-valuenow", String(pct));
    $("#currentPhaseBadge").textContent = `Phase ${p.phase}`;

    const isLaDe = dir === "la-de";
    const promptText = isLaDe ? word.latin : word.german.join(", ");
    const formsText = isLaDe && prefs.showForms ? (word.forms || "") : "";
    const dirLabel = isLaDe ? "LA → DE" : "DE → LA";

    if (session.mode === "flashcard") {
      $("#standardCard").classList.add("hidden");
      $("#flashcardWrap").classList.remove("hidden");

      $("#flashcardInner").classList.remove("flipped");
      $("#fcDecisionBar").classList.add("hidden");
      $("#fcFlipCta").classList.remove("hidden");

      $("#fcLesson").textContent = word.lesson || "Ohne Lektion";
      $("#fcWordClass").textContent = word.wordClass || "Vokabel";
      $("#fcDirection").textContent = dirLabel;
      $("#fcFrontWord").textContent = promptText;
      $("#fcFrontForms").textContent = formsText;
      $("#fcFrontForms").classList.toggle("hidden", !formsText);
      $("#fcFrontHint").classList.add("hidden");

      const nextPhase = Math.min(6, p.phase + 1);
      const nextPhaseObj = PHASES[nextPhase - 1];
      $("#fcBackWordClass").textContent = word.wordClass || "Vokabel";
      $("#fcBackInterval").textContent = `Bei Gewusst → Phase ${nextPhase} (${nextPhaseObj.label})`;
      $("#fcNextPhaseHint").textContent = `Weiter in Phase ${nextPhase} (${nextPhaseObj.label})`;
      $("#fcBackWord").textContent = isLaDe ? word.german.join(", ") : word.latin;
      $("#fcBackForms").textContent = word.forms ? `${word.latin} · ${word.forms}` : word.latin;
      $("#fcBackHint").textContent = word.hint ? `💡 ${word.hint}` : "";
      $("#fcBackHint").classList.toggle("hidden", !word.hint);
    } else {
      $("#flashcardWrap").classList.add("hidden");
      $("#standardCard").classList.remove("hidden");

      $("#cardLesson").textContent = word.lesson || "Ohne Lektion";
      $("#cardWordClass").textContent = word.wordClass || "Vokabel";
      $("#cardDirection").textContent = dirLabel;
      $("#promptWord").textContent = promptText;
      $("#promptForms").textContent = formsText;
      $("#promptForms").classList.toggle("hidden", !formsText);

      $("#hintArea").classList.add("hidden");
      $("#feedbackBanner").classList.add("hidden");
      $("#overrideCorrectBtn").classList.add("hidden");

      if (session.mode === "write") {
        $("#writeForm").classList.remove("hidden");
        $("#mcContainer").classList.add("hidden");
        const input = $("#answerInput");
        input.value = "";
        input.disabled = false;
        input.placeholder = isLaDe ? "Deutsche Bedeutung eingeben …" : "Lateinische Grundform eingeben …";
        $("#checkAnswerBtn").disabled = false;
        $("#hintBtn").disabled = false;
        $("#dontKnowBtn").disabled = false;
        setTimeout(() => input.focus(), 20);
      } else {
        $("#writeForm").classList.add("hidden");
        $("#mcContainer").classList.remove("hidden");
        renderMultipleChoice(item);
      }
    }
  }

  function renderMultipleChoice(item) {
    const { word, dir } = item;
    const isLaDe = dir === "la-de";
    const correctLabel = isLaDe ? word.german.join(", ") : word.latin;

    const sameClass = vocabList.filter((w) => w.id !== word.id && w.wordClass === word.wordClass);
    const others = vocabList.filter((w) => w.id !== word.id && w.wordClass !== word.wordClass);
    const distractors = [...shuffle(sameClass), ...shuffle(others)].slice(0, 3);

    const options = shuffle([
      { label: correctLabel, isCorrect: true },
      ...distractors.map((w) => ({ label: isLaDe ? w.german.join(", ") : w.latin, isCorrect: false }))
    ]);

    const container = $("#mcContainer");
    container.innerHTML = "";
    options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mc-option";
      btn.dataset.correct = String(opt.isCorrect);
      btn.innerHTML = `<span class="mc-key">${i + 1}</span><span>${escapeHtml(opt.label)}</span>`;
      btn.addEventListener("click", () => handleMcChoice(btn, opt.isCorrect));
      container.appendChild(btn);
    });
  }

  function handleMcChoice(btn, isCorrect) {
    if (!session || session.awaitingNext) return;
    $$(".mc-option").forEach((b) => {
      b.disabled = true;
      if (b.dataset.correct === "true") b.classList.add("correct");
    });
    if (!isCorrect) btn.classList.add("wrong");

    const item = session.queue[session.index];
    recordPhaseResult(item, isCorrect);
    showFeedback(isCorrect ? "correct" : "wrong", item, false);
  }

  function handleWriteSubmit(e) {
    e.preventDefault();
    if (!session) return;
    if (session.awaitingNext) { nextCard(); return; }

    const input = $("#answerInput");
    const val = input.value.trim();
    if (!val) return;

    const item = session.queue[session.index];
    const isLaDe = item.dir === "la-de";
    const targets = isLaDe ? item.word.german : [item.word.latin];
    const res = evaluateTypedAnswer(val, targets, isLaDe);

    input.disabled = true;
    $("#checkAnswerBtn").disabled = true;
    $("#hintBtn").disabled = true;
    $("#dontKnowBtn").disabled = true;

    const ok = res.status === "correct" || res.status === "almost";
    recordPhaseResult(item, ok);
    showFeedback(res.status, item, true);
  }

  function handleDontKnow() {
    if (!session || session.awaitingNext) return;
    const item = session.queue[session.index];
    $("#answerInput").disabled = true;
    $("#checkAnswerBtn").disabled = true;
    $("#hintBtn").disabled = true;
    $("#dontKnowBtn").disabled = true;
    recordPhaseResult(item, false);
    showFeedback("wrong", item, false);
  }

  function showHint() {
    if (!session) return;
    const item = session.queue[session.index];
    const isLaDe = item.dir === "la-de";
    const target = isLaDe ? item.word.german[0] : item.word.latin;

    session.hintLevel++;
    let text = "";
    if (session.hintLevel === 1 && item.word.hint) {
      text = item.word.hint;
    } else {
      const chars = Math.min(target.length, session.hintLevel + (item.word.hint ? 0 : 1));
      const masked = target.slice(0, chars) + "…";
      text = item.word.hint ? `${item.word.hint} · Beginnt mit „${masked}“` : `Beginnt mit „${masked}“`;
    }

    if (session.mode === "flashcard") {
      $("#fcFrontHint").textContent = `💡 ${text}`;
      $("#fcFrontHint").classList.remove("hidden");
    } else {
      $("#hintText").textContent = text;
      $("#hintArea").classList.remove("hidden");
      $("#answerInput").focus();
    }
  }

  function showFeedback(status, item, allowOverride) {
    session.awaitingNext = true;
    const banner = $("#feedbackBanner");
    banner.classList.remove("hidden", "is-correct", "is-almost", "is-wrong");

    const isLaDe = item.dir === "la-de";
    const solution = isLaDe ? item.word.german.join(", ") : item.word.latin;
    const formsInfo = item.word.forms ? ` · ${item.word.forms}` : "";

    if (status === "correct") {
      banner.classList.add("is-correct");
      $("#feedbackTitle").textContent = "Optime! Richtig";
      $("#feedbackDetail").textContent = `${item.word.latin}${formsInfo} = ${item.word.german.join(", ")}`;
    } else if (status === "almost") {
      banner.classList.add("is-almost");
      $("#feedbackTitle").textContent = "Fast richtig (als gewusst gewertet)";
      $("#feedbackDetail").textContent = `Genaue Lösung: ${solution}${formsInfo}`;
    } else {
      banner.classList.add("is-wrong");
      $("#feedbackTitle").textContent = "Nicht gewusst · Zurück in Phase 1";
      $("#feedbackDetail").textContent = `Lösung: ${solution}${formsInfo}`;
    }

    $("#overrideCorrectBtn").classList.toggle("hidden", !(status === "wrong" && allowOverride));
    $("#nextCardBtn").focus();
  }

  function recordPhaseResult(item, isCorrect) {
    const word = item.word;
    const p = getProgress(word.id);
    session.prevPhase = p.phase;
    session.prevDueAt = p.dueAt;

    const now = Date.now();
    p.lastSeen = now;
    session.answered += 1;
    stats.totalAnswered += 1;
    markTodayActive();

    if (isCorrect) {
      if (session.updateSchedule) {
        const nextPhase = item.isRetry ? p.phase : Math.min(6, p.phase + 1);
        const intervalDays = PHASES[nextPhase - 1].intervalDays;
        p.phase = nextPhase;
        p.dueAt = now + intervalDays * DAY_MS;
      }
      p.correct += 1;
      session.correct += 1;
      session.streak += 1;
      session.bestStreak = Math.max(session.bestStreak, session.streak);
      session.lastResult = "correct";

      stats.totalCorrect += 1;
      stats.currentStreak += 1;
      stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
      playTone("correct");
    } else {
      if (session.updateSchedule) {
        p.phase = 1;
        p.dueAt = now;
      }
      p.wrong += 1;
      session.wrong += 1;
      session.streak = 0;
      session.lastResult = "wrong";
      stats.currentStreak = 0;

      if (!session.missedWords.some((w) => w.id === word.id)) {
        session.missedWords.push(word);
      }
      // Classic phase6 behavior: re-queue missed card at the end of the session
      session.queue.push({ word, dir: item.dir, isRetry: true });
      playTone("wrong");
    }

    saveProgress();
    saveStats();
  }

  function overrideAsCorrect() {
    if (!session || !session.awaitingNext || session.lastResult !== "wrong") return;
    const item = session.queue[session.index];
    const p = getProgress(item.word.id);

    // Revert wrong & remove re-queued copy
    if (session.queue.length > session.index + 1 && session.queue[session.queue.length - 1].word.id === item.word.id) {
      session.queue.pop();
    }
    p.wrong = Math.max(0, p.wrong - 1);
    p.correct += 1;
    const nextPhase = Math.min(6, (session.prevPhase || 1) + 1);
    p.phase = nextPhase;
    p.dueAt = Date.now() + PHASES[nextPhase - 1].intervalDays * DAY_MS;
    saveProgress();

    session.wrong = Math.max(0, session.wrong - 1);
    session.correct += 1;
    session.missedWords = session.missedWords.filter((w) => w.id !== item.word.id);
    stats.totalCorrect += 1;
    stats.currentStreak += 1;
    stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
    saveStats();

    showToast(`Als gewusst gewertet → Phase ${nextPhase}`);
    nextCard();
  }

  function flipFlashcard() {
    if (!session || session.mode !== "flashcard") return;
    session.fcFlipped = !session.fcFlipped;
    $("#flashcardInner").classList.toggle("flipped", session.fcFlipped);
    $("#fcDecisionBar").classList.toggle("hidden", !session.fcFlipped);
    $("#fcFlipCta").classList.toggle("hidden", session.fcFlipped);
  }

  function decideFlashcard(isCorrect) {
    if (!session || session.mode !== "flashcard" || !session.fcFlipped) return;
    const item = session.queue[session.index];
    recordPhaseResult(item, isCorrect);
    nextCard();
  }

  function nextCard() {
    if (!session) return;
    session.index += 1;
    renderCurrentCard();
  }

  function finishSession() {
    playTone("finish");
    $("#quizStage").classList.add("hidden");
    $("#summaryPanel").classList.remove("hidden");

    const pct = session.answered > 0 ? Math.round((session.correct / session.answered) * 100) : 100;
    $("#sumCorrect").textContent = String(session.correct);
    $("#sumWrong").textContent = String(session.wrong);
    $("#sumPercent").textContent = `${pct}%`;
    $("#sumBestStreak").textContent = String(session.bestStreak);

    $("#summaryTitle").textContent = pct === 100
      ? "Optime! Alles fehlerfrei."
      : pct >= 75
        ? "Bene! Starke Lernrunde."
        : "Runde abgeschlossen.";

    const missedList = $("#missedWordsList");
    missedList.innerHTML = "";
    if (session.missedWords.length > 0) {
      $("#missedWordsSection").classList.remove("hidden");
      $("#retryMissedBtn").classList.remove("hidden");
      session.missedWords.forEach((w) => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${escapeHtml(w.latin)}</strong><span>${escapeHtml(w.german.join(", "))}</span>`;
        missedList.appendChild(li);
      });
    } else {
      $("#missedWordsSection").classList.add("hidden");
      $("#retryMissedBtn").classList.add("hidden");
    }
  }

  // -------------------- Vocabulary Manager --------------------
  function renderVocabTable() {
    populateLessons();
    $("#navVocabCount").textContent = String(vocabList.length);

    const q = stripDiacritics($("#vocabSearch").value.toLowerCase().trim());
    const lesson = $("#vocabLessonFilter").value;
    const phaseFilter = $("#vocabPhaseFilter").value;

    const filtered = vocabList.filter((w) => {
      if (lesson !== "all" && w.lesson !== lesson) return false;
      const p = getProgress(w.id);
      if (phaseFilter !== "all" && String(p.phase) !== phaseFilter) return false;
      if (q) {
        const hay = stripDiacritics(`${w.latin} ${w.forms || ""} ${w.german.join(" ")} ${w.lesson || ""} ${w.wordClass || ""}`.toLowerCase());
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const tbody = $("#vocabTableBody");
    tbody.innerHTML = "";
    $("#vocabEmptyState").classList.toggle("hidden", filtered.length > 0);

    filtered.forEach((w) => {
      const p = getProgress(w.id);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="latin-cell">
          <strong>${escapeHtml(w.latin)}</strong>
          ${w.forms ? `<small>${escapeHtml(w.forms)}</small>` : ""}
        </td>
        <td>${escapeHtml(w.german.join(", "))}</td>
        <td><span class="chip chip-lavender">${escapeHtml(w.wordClass || "–")}</span></td>
        <td><span class="chip chip-neutral">${escapeHtml(w.lesson || "–")}</span></td>
        <td>
          <span class="chip ${p.phase === 6 ? "chip-mint" : "chip-violet"}">Phase ${p.phase}</span>
          <span class="due-sub">${formatDueLabel(p.dueAt)}</span>
        </td>
        <td class="col-actions">
          <button class="row-btn edit" title="Bearbeiten" aria-label="Bearbeiten">✏️</button>
          <button class="row-btn delete" title="Löschen" aria-label="Löschen">🗑️</button>
        </td>
      `;
      tr.querySelector(".edit").addEventListener("click", () => openVocabModal(w));
      tr.querySelector(".delete").addEventListener("click", () => deleteVocab(w.id));
      tbody.appendChild(tr);
    });
  }

  function openVocabModal(word = null) {
    if (word) {
      $("#modalTitle").textContent = "Vokabel bearbeiten";
      $("#editVocabId").value = word.id;
      $("#inputLatin").value = word.latin;
      $("#inputForms").value = word.forms || "";
      $("#inputGerman").value = word.german.join(", ");
      $("#inputWordClass").value = word.wordClass || "Substantiv";
      $("#inputLesson").value = word.lesson || "";
      $("#inputHint").value = word.hint || "";
    } else {
      $("#modalTitle").textContent = "Neue Vokabel hinzufügen";
      $("#editVocabId").value = "";
      $("#vocabForm").reset();
      const cur = $("#vocabLessonFilter").value;
      $("#inputLesson").value = cur !== "all" ? cur : "Eigene Vokabeln";
    }
    $("#vocabModal").showModal();
    $("#inputLatin").focus();
  }

  function saveVocabModal(e) {
    e.preventDefault();
    const id = $("#editVocabId").value;
    const latin = $("#inputLatin").value.trim();
    const forms = $("#inputForms").value.trim();
    const german = $("#inputGerman").value.split(/[,;]+/).map((s) => s.trim()).filter(Boolean);
    const wordClass = $("#inputWordClass").value;
    const lesson = $("#inputLesson").value.trim() || "Eigene Vokabeln";
    const hint = $("#inputHint").value.trim();
    if (!latin || !german.length) return;

    if (id) {
      const idx = vocabList.findIndex((w) => w.id === id);
      if (idx !== -1) vocabList[idx] = { ...vocabList[idx], latin, forms, german, wordClass, lesson, hint };
      showToast("Vokabel aktualisiert");
    } else {
      vocabList.unshift({
        id: "v-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
        latin, forms, german, wordClass, lesson, hint
      });
      showToast("Neue Vokabel hinzugefügt");
    }

    saveVocab();
    $("#vocabModal").close();
    renderVocabTable();
    renderOverview();
  }

  function deleteVocab(id) {
    const w = vocabList.find((x) => x.id === id);
    if (!w || !confirm(`Vokabel „${w.latin}“ wirklich löschen?`)) return;
    vocabList = vocabList.filter((x) => x.id !== id);
    delete progressMap[id];
    saveVocab();
    saveProgress();
    renderVocabTable();
    renderOverview();
    showToast("Vokabel gelöscht");
  }

  // -------------------- Import / Export --------------------
  function exportVocab() {
    const blob = new Blob([JSON.stringify(vocabList, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "latino-vokabeln.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Vokabeln als JSON exportiert");
  }

  function importVocabFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || "");
        let imported = [];
        if (file.name.endsWith(".json")) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) imported = parsed;
        } else {
          text.split(/\r?\n/).filter((l) => l.trim()).forEach((line, idx) => {
            if (idx === 0 && line.toLowerCase().includes("latin")) return;
            const cols = line.split(/[;\t]/).map((c) => c.trim());
            if (cols[0] && cols[2]) {
              imported.push({
                id: "imp-" + Date.now() + "-" + idx,
                latin: cols[0],
                forms: cols[1] || "",
                german: cols[2].split(",").map((s) => s.trim()).filter(Boolean),
                wordClass: cols[3] || "Substantiv",
                lesson: cols[4] || "Importiert",
                hint: cols[5] || ""
              });
            }
          });
        }
        const valid = imported.filter((w) => w.latin && Array.isArray(w.german) && w.german.length);
        const existing = new Set(vocabList.map((w) => w.latin.toLowerCase()));
        let added = 0;
        valid.forEach((w, i) => {
          if (!existing.has(w.latin.toLowerCase())) {
            vocabList.push({
              id: w.id || `imp-${Date.now()}-${i}`,
              latin: w.latin, forms: w.forms || "", german: w.german,
              wordClass: w.wordClass || "Substantiv", lesson: w.lesson || "Importiert", hint: w.hint || ""
            });
            added++;
          }
        });
        saveVocab();
        renderVocabTable();
        renderOverview();
        showToast(`${added} neue Vokabeln importiert`);
      } catch {
        showToast("Fehler beim Importieren.");
      } finally {
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  }

  // -------------------- Stats View --------------------
  function renderStatsView() {
    $("#statTotalAnswered").textContent = String(stats.totalAnswered);
    $("#statAccuracy").textContent = stats.totalAnswered > 0
      ? `${Math.round((stats.totalCorrect / stats.totalAnswered) * 100)}%`
      : "–";
    $("#statBestStreak").textContent = String(stats.bestStreak);
    $("#statMastered").textContent = String(vocabList.filter((w) => getProgress(w.id).phase === 6).length);

    const counts = [0, 0, 0, 0, 0, 0];
    vocabList.forEach((w) => {
      const idx = Math.min(6, Math.max(1, getProgress(w.id).phase)) - 1;
      counts[idx]++;
    });
    const total = Math.max(1, vocabList.length);

    $("#phaseBars").innerHTML = PHASES.map((ph, i) => {
      const pct = Math.round((counts[i] / total) * 100);
      return `
        <div class="phase-bar-row">
          <span>${ph.title} (${ph.label})</span>
          <div class="phase-bar-track"><div class="phase-bar-fill" style="width:${pct}%"></div></div>
          <strong>${counts[i]}</strong>
        </div>
      `;
    }).join("");

    const problems = vocabList
      .map((w) => ({ w, p: getProgress(w.id) }))
      .filter(({ p }) => p.wrong > 0)
      .sort((a, b) => b.p.wrong - a.p.wrong)
      .slice(0, 6);

    const list = $("#problemWordsList");
    list.innerHTML = problems.length
      ? problems.map(({ w, p }) => `
          <li>
            <div><strong>${escapeHtml(w.latin)}</strong> <span class="text-muted-light">· ${escapeHtml(w.german.join(", "))}</span></div>
            <span class="err-pill">${p.wrong}× falsch</span>
          </li>
        `).join("")
      : `<li class="text-muted-light">Noch keine Fehler – weiter so!</li>`;
  }

  function resetAllProgress() {
    if (!confirm("Alle Phasen und Statistiken wirklich zurücksetzen? Deine Vokabeln bleiben erhalten.")) return;
    progressMap = {};
    stats = { totalAnswered: 0, totalCorrect: 0, currentStreak: 0, bestStreak: 0, activeDays: [] };
    saveProgress();
    saveStats();
    renderStatsView();
    renderOverview();
    showToast("Lernfortschritt zurückgesetzt");
  }

  function applySoundUI() {
    $("#soundToggle").setAttribute("aria-pressed", String(prefs.sound));
    $(".icon-sound-on").classList.toggle("hidden", !prefs.sound);
    $(".icon-sound-off").classList.toggle("hidden", prefs.sound);
  }

  // -------------------- Events --------------------
  function bindEvents() {
    $("#brandHomeLink").addEventListener("click", (e) => {
      e.preventDefault();
      session = null;
      switchView("overview");
    });

    $$(".nav-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.view === "learn") {
          startDueSession();
        } else {
          session = null;
          switchView(btn.dataset.view);
        }
      });
    });

    $("#navStartBtn").addEventListener("click", startDueSession);
    $("#heroStartDueBtn").addEventListener("click", () => {
      const pool = getLessonFilteredVocab();
      const due = pool.filter((w) => isCardDue(w.id));
      if (due.length > 0) startDueSession();
      else startFreeSession();
    });
    $("#heroPracticeAllBtn").addEventListener("click", startFreeSession);
    $("#glassOpenVocabBtn").addEventListener("click", () => switchView("vocab"));

    $("#soundToggle").addEventListener("click", () => {
      prefs.sound = !prefs.sound;
      savePrefs();
      applySoundUI();
      if (prefs.sound) playTone("correct");
    });

    // Overview config
    $$("[data-mode]").forEach((b) => {
      b.addEventListener("click", () => {
        prefs.mode = b.dataset.mode;
        savePrefs();
        renderOverview();
      });
    });
    $$("[data-direction]").forEach((b) => {
      b.addEventListener("click", () => {
        prefs.direction = b.dataset.direction;
        savePrefs();
        renderOverview();
      });
    });
    $("#overviewLessonFilter").addEventListener("change", (e) => {
      prefs.lesson = e.target.value;
      savePrefs();
      renderOverview();
    });
    $("#showFormsToggle").addEventListener("change", (e) => {
      prefs.showForms = e.target.checked;
      savePrefs();
    });

    // Learn stage
    $("#quitSessionBtn").addEventListener("click", () => { session = null; switchView("overview"); });
    $("#emptyPracticeAllBtn").addEventListener("click", startFreeSession);
    $("#emptyBackBtn").addEventListener("click", () => switchView("overview"));

    $("#flashcardScene").addEventListener("click", (e) => {
      if (e.target.closest("#fcHintBtn")) return;
      flipFlashcard();
    });
    $("#fcFlipBtn").addEventListener("click", flipFlashcard);
    $("#fcHintBtn").addEventListener("click", (e) => { e.stopPropagation(); showHint(); });
    $("#fcWrongBtn").addEventListener("click", () => decideFlashcard(false));
    $("#fcCorrectBtn").addEventListener("click", () => decideFlashcard(true));

    $("#writeForm").addEventListener("submit", handleWriteSubmit);
    $("#hintBtn").addEventListener("click", showHint);
    $("#dontKnowBtn").addEventListener("click", handleDontKnow);
    $("#nextCardBtn").addEventListener("click", nextCard);
    $("#overrideCorrectBtn").addEventListener("click", overrideAsCorrect);

    $("#retryMissedBtn").addEventListener("click", () => {
      if (session?.missedWords?.length) {
        startSession({ words: [...session.missedWords], label: "Fehler-Wiederholung", updateSchedule: true });
      }
    });
    $("#newRoundBtn").addEventListener("click", startFreeSession);
    $("#backToOverviewBtn").addEventListener("click", () => { session = null; switchView("overview"); });

    // Vocab manager
    $("#addVocabBtn").addEventListener("click", () => openVocabModal());
    $("#closeModalBtn").addEventListener("click", () => $("#vocabModal").close());
    $("#cancelModalBtn").addEventListener("click", () => $("#vocabModal").close());
    $("#vocabForm").addEventListener("submit", saveVocabModal);
    $("#vocabModal").addEventListener("click", (e) => { if (e.target === $("#vocabModal")) $("#vocabModal").close(); });

    $("#vocabSearch").addEventListener("input", renderVocabTable);
    $("#vocabLessonFilter").addEventListener("change", renderVocabTable);
    $("#vocabPhaseFilter").addEventListener("change", renderVocabTable);
    $("#exportBtn").addEventListener("click", exportVocab);
    $("#importInput").addEventListener("change", importVocabFile);
    $("#resetProgressBtn").addEventListener("click", resetAllProgress);

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (!session || $("#vocabModal").open) return;
      const inInput = document.activeElement?.tagName === "INPUT";

      if (session.mode === "flashcard") {
        if (e.code === "Space") {
          e.preventDefault();
          flipFlashcard();
        } else if (!session.fcFlipped && e.key.toLowerCase() === "h") {
          e.preventDefault();
          showHint();
        } else if (session.fcFlipped && e.key === "1") {
          decideFlashcard(false);
        } else if (session.fcFlipped && (e.key === "2" || e.key === "Enter")) {
          e.preventDefault();
          decideFlashcard(true);
        }
      } else if (session.mode === "mc") {
        if (!session.awaitingNext && ["1", "2", "3", "4"].includes(e.key)) {
          const btn = $$(".mc-option")[Number(e.key) - 1];
          if (btn && !btn.disabled) btn.click();
        } else if (session.awaitingNext && e.key === "Enter") {
          e.preventDefault();
          nextCard();
        }
      } else if (session.mode === "write") {
        if (session.awaitingNext && e.key === "Enter") {
          e.preventDefault();
          nextCard();
        } else if (!inInput && !session.awaitingNext && e.key.toLowerCase() === "h") {
          e.preventDefault();
          showHint();
        }
      }
    });
  }

  loadState();
  applySoundUI();
  bindEvents();
  renderOverview();
})();
