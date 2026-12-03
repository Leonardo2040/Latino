/* =========================================================
   Latino — Phase-6 Karteikarten, Bücher, KI-Scanner & Admin
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    books: "latino_books_v2",
    vocabVersion: "latino_vocab_version",
    progress: "latino_progress_v2",
    stats: "latino_stats_v2",
    prefs: "latino_prefs_v2",
    user: "latino_user_v1",
    accounts: "latino_accounts_v1",
    apiKey: "latino_gemini_api_key"
  };

  const PHASES = [
    { phase: 1, title: "Phase 1", subtitle: "Neu & Wiederholung", intervalDays: 0, label: "Sofort" },
    { phase: 2, title: "Phase 2", subtitle: "Erste Festigung", intervalDays: 1, label: "1 Tag" },
    { phase: 3, title: "Phase 3", subtitle: "Kurzzeit-Abruf", intervalDays: 3, label: "3 Tage" },
    { phase: 4, title: "Phase 4", subtitle: "Mittelfristig", intervalDays: 7, label: "7 Tage" },
    { phase: 5, title: "Phase 5", subtitle: "Sicher verankert", intervalDays: 14, label: "14 Tage" },
    { phase: 6, title: "Phase 6", subtitle: "Langzeitgedächtnis", intervalDays: 30, label: "30 Tage" }
  ];

  const DAY_MS = 24 * 60 * 60 * 1000;

  const BUILTIN_OWNER = {
    key: "drummer17e",
    username: "drummer17e",
    passwordHash: "02fbadafc1768350ff155215167fd872527f06a7ff3d2fab72eb1dadfa2d49c6",
    role: "admin",
    protected: true,
    banned: false,
    createdAt: Date.parse("2026-12-03")
  };

  let books = [];
  let progressMap = {};
  let stats = { totalAnswered: 0, totalCorrect: 0, currentStreak: 0, bestStreak: 0, todayDate: "", todayCount: 0 };
  let currentUser = null; // { username, role: "user"|"admin" }
  let prefs = {
    activeBookId: "book-ratio-mittelstufe-1",
    selectedLessons: [], // empty = all lessons
    customWordIds: null, // null = use selectedLessons; array = specific word IDs
    includeReview: false,
    sound: true,
    mode: "flashcard",
    direction: "la-de",
    showForms: true,
    dailyGoal: 20
  };

  let session = null;
  let pendingScannedWords = [];
  let pendingAfterLogin = null;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  // -------------------- Audio --------------------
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
        osc.start(now); osc.stop(now + 0.21);
      } else if (type === "wrong") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(175, now + 0.14);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now); osc.stop(now + 0.21);
      } else if (type === "finish") {
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(freq, now + i * 0.08);
          g.gain.setValueAtTime(0.06, now + i * 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
          o.connect(g); g.connect(audioCtx.destination);
          o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.27);
        });
      }
    } catch { /* ignore */ }
  }

  // -------------------- Storage --------------------
  function safeParse(str) { try { return str ? JSON.parse(str) : null; } catch { return null; } }

  function loadState() {
    const savedVer = Number(localStorage.getItem(STORAGE_KEYS.vocabVersion) || 0);
    const curVer = Number(window.VOCAB_VERSION || 2);
    const savedBooks = safeParse(localStorage.getItem(STORAGE_KEYS.books));
    const defaults = structuredClone(window.DEFAULT_BOOKS || []);

    if (!Array.isArray(savedBooks) || savedBooks.length === 0) {
      books = defaults;
      localStorage.setItem(STORAGE_KEYS.vocabVersion, String(curVer));
      saveBooks();
    } else if (curVer > savedVer) {
      const defaultIds = new Set(defaults.map((b) => b.id));
      const userBooks = savedBooks.filter((b) => !defaultIds.has(b.id));
      books = [...defaults, ...userBooks];
      localStorage.setItem(STORAGE_KEYS.vocabVersion, String(curVer));
      saveBooks();
    } else {
      books = savedBooks;
    }

    progressMap = safeParse(localStorage.getItem(STORAGE_KEYS.progress)) || {};
    const ss = safeParse(localStorage.getItem(STORAGE_KEYS.stats));
    if (ss) stats = { ...stats, ...ss };
    const sp = safeParse(localStorage.getItem(STORAGE_KEYS.prefs));
    if (sp) prefs = { ...prefs, ...sp };
    currentUser = safeParse(localStorage.getItem(STORAGE_KEYS.user));

    if (!books.some((b) => b.id === prefs.activeBookId) && books.length) {
      prefs.activeBookId = books[0].id;
    }
  }

  function saveBooks() { localStorage.setItem(STORAGE_KEYS.books, JSON.stringify(books)); }
  function saveProgress() { localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progressMap)); }
  function saveStats() { localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats)); }
  function savePrefs() { localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(prefs)); }
  function saveUser() {
    if (currentUser) localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(currentUser));
    else localStorage.removeItem(STORAGE_KEYS.user);
  }

  function getActiveBook() {
    return books.find((b) => b.id === prefs.activeBookId) || books[0];
  }

  function getActiveWords() {
    return getActiveBook()?.words || [];
  }

  function getProgress(id) {
    if (!progressMap[id]) progressMap[id] = { phase: 1, dueAt: 0, correct: 0, wrong: 0, lastSeen: 0 };
    return progressMap[id];
  }

  function isCardDue(id, now = Date.now()) { return getProgress(id).dueAt <= now; }

  function formatDueLabel(dueAt) {
    const now = Date.now();
    if (!dueAt || dueAt <= now) return "Heute fällig";
    const diffDays = Math.ceil((dueAt - now) / DAY_MS);
    return diffDays === 1 ? "Fällig morgen" : `In ${diffDays} Tagen`;
  }

  // -------------------- Helpers --------------------
  function stripDiacritics(str) {
    return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
  }

  function normalizeAnswer(str, isGerman = false) {
    let s = stripDiacritics(str.toLowerCase().trim())
      .replace(/\([^)]*\)/g, " ")
      .replace(/[.,;:!?'"„“”‚‘’/\\-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (isGerman) s = s.replace(/^(der|die|das|ein|eine|einen|einem|einer|sich|etw|jdn|jdm)\s+/i, "");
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
        cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
    }
    return prev[b.length];
  }

  function evaluateTypedAnswer(userInput, acceptedList, isGerman) {
    const parts = userInput.split(/[,;/]+/).map((p) => normalizeAnswer(p, isGerman)).filter(Boolean);
    if (!parts.length) return { status: "wrong" };
    const targets = acceptedList.map((t) => normalizeAnswer(t, isGerman));
    for (const part of parts) if (targets.includes(part)) return { status: "correct" };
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

  function sortLessons(lessons) {
    return [...lessons].sort((a, b) => {
      const na = parseInt(a.replace(/\D+/g, ""), 10);
      const nb = parseInt(b.replace(/\D+/g, ""), 10);
      if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
      return a.localeCompare(b, "de");
    });
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2800);
  }

  // -------------------- Account / Auth & Member-Panel --------------------
  let authMode = "login"; // "login" | "register"

  function getAccounts() {
    const acc = safeParse(localStorage.getItem(STORAGE_KEYS.accounts)) || {};
    if (!acc[BUILTIN_OWNER.key]) {
      acc[BUILTIN_OWNER.key] = { ...BUILTIN_OWNER };
      localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(acc));
    } else {
      // Ensure built-in owner always keeps admin & current hash
      acc[BUILTIN_OWNER.key].passwordHash = BUILTIN_OWNER.passwordHash;
      acc[BUILTIN_OWNER.key].role = "admin";
      acc[BUILTIN_OWNER.key].protected = true;
      acc[BUILTIN_OWNER.key].banned = false;
    }
    return acc;
  }

  function saveAccounts(acc) {
    localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(acc));
  }

  async function sha256Hex(str) {
    const data = new TextEncoder().encode(str);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function updateAccountUI() {
    const dot = $("#accountDot");
    const label = $("#accountLabel");
    const isAdmin = currentUser?.role === "admin";
    dot.classList.remove("online", "admin");
    if (currentUser) {
      label.textContent = isAdmin ? `${currentUser.username} · Admin` : currentUser.username;
      dot.classList.add(isAdmin ? "admin" : "online");
    } else {
      label.textContent = "Anmelden";
    }
    const memBtn = $("#navMembersBtn");
    if (memBtn) {
      memBtn.classList.toggle("hidden", !isAdmin);
      if (isAdmin) $("#navMembersCount").textContent = String(Object.keys(getAccounts()).length);
    }
  }

  function setAuthMode(mode) {
    authMode = mode;
    $("#authTabLogin").classList.toggle("active", mode === "login");
    $("#authTabRegister").classList.toggle("active", mode === "register");
    $("#authSubmitBtn").textContent = mode === "login" ? "Anmelden" : "Konto erstellen";
    $("#authPassword").setAttribute("autocomplete", mode === "login" ? "current-password" : "new-password");
    $("#authErrorMsg").classList.add("hidden");
  }

  function openAuthModal(onSuccess = null) {
    pendingAfterLogin = onSuccess;
    $("#authUsername").value = currentUser?.username || "";
    $("#authPassword").value = "";
    $("#authErrorMsg").classList.add("hidden");
    $("#logoutBtn").classList.toggle("hidden", !currentUser);
    $("#authModalTitle").textContent = currentUser ? "Konto verwalten" : "Bei Latino anmelden";
    setAuthMode("login");
    $("#authModal").showModal();
    $("#authUsername").focus();
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    const username = $("#authUsername").value.trim();
    const password = $("#authPassword").value.trim();
    const errEl = $("#authErrorMsg");
    errEl.classList.add("hidden");

    if (!username || password.length < 4) {
      errEl.textContent = "Bitte Benutzername und ein Passwort (mind. 4 Zeichen) eingeben.";
      errEl.classList.remove("hidden");
      return;
    }

    const accounts = getAccounts();
    const key = username.toLowerCase();
    const hash = await sha256Hex(`${key}:${password}`);

    if (authMode === "register") {
      if (accounts[key]) {
        errEl.textContent = "Dieser Benutzername existiert bereits. Bitte melde dich an.";
        errEl.classList.remove("hidden");
        return;
      }
      accounts[key] = { username, passwordHash: hash, role: "user", banned: false, createdAt: Date.now() };
      saveAccounts(accounts);
      currentUser = { username, role: "user" };
    } else {
      const existing = accounts[key];
      if (!existing) {
        errEl.textContent = "Konto nicht gefunden. Wechsle oben auf „Registrieren“, um ein neues Konto anzulegen.";
        errEl.classList.remove("hidden");
        return;
      }
      if (existing.banned) {
        errEl.textContent = "Dieses Konto wurde von einem Admin gesperrt.";
        errEl.classList.remove("hidden");
        return;
      }
      if (existing.passwordHash !== hash) {
        errEl.textContent = "Falsches Passwort.";
        errEl.classList.remove("hidden");
        return;
      }
      currentUser = { username: existing.username, role: existing.role || "user" };
    }

    saveUser();
    updateAccountUI();
    $("#authModal").close();
    showToast(`Willkommen, ${currentUser.username}${currentUser.role === "admin" ? " (Admin)" : ""}!`);

    if (typeof pendingAfterLogin === "function") {
      const cb = pendingAfterLogin;
      pendingAfterLogin = null;
      cb();
    } else {
      renderBooksView();
      renderOverview();
    }
  }

  function handleLogout() {
    currentUser = null;
    saveUser();
    updateAccountUI();
    $("#authModal").close();
    if ($("#view-members")?.classList.contains("active")) switchView("overview");
    renderBooksView();
    showToast("Abgemeldet");
  }

  function renderMembersView() {
    if (currentUser?.role !== "admin") {
      switchView("overview");
      return;
    }
    const accounts = getAccounts();
    const list = Object.values(accounts).sort((a, b) => (b.role === "admin") - (a.role === "admin"));
    const admins = list.filter((u) => u.role === "admin").length;
    const banned = list.filter((u) => u.banned).length;
    const pendingBooks = books.filter((b) => b.status === "pending").length;

    $("#memTotalCount").textContent = String(list.length);
    $("#memAdminCount").textContent = String(admins);
    $("#memBannedCount").textContent = String(banned);
    $("#memPendingBooks").textContent = String(pendingBooks);
    $("#navMembersCount").textContent = String(list.length);

    const tbody = $("#membersTableBody");
    tbody.innerHTML = "";
    list.forEach((u) => {
      const key = u.username.toLowerCase();
      const dateStr = u.createdAt ? new Date(u.createdAt).toLocaleDateString("de-DE") : "–";
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${escapeHtml(u.username)}</strong>${u.protected ? ` <span class="chip chip-violet">Owner</span>` : ""}</td>
        <td><span class="chip ${u.role === "admin" ? "chip-violet" : "chip-neutral"}">${u.role === "admin" ? "Admin" : "Nutzer"}</span></td>
        <td><span class="chip ${u.banned ? "chip-amber" : "chip-mint"}">${u.banned ? "Gesperrt" : "Aktiv"}</span></td>
        <td>${escapeHtml(dateStr)}</td>
        <td class="col-actions">
          ${u.protected ? `<span class="text-muted-light">Geschützt</span>` : `
            <button class="btn btn-secondary btn-sm role-btn">${u.role === "admin" ? "Admin entziehen" : "Zum Admin"}</button>
            <button class="btn btn-secondary btn-sm ban-btn">${u.banned ? "Entsperren" : "Sperren"}</button>
            <button class="row-btn del-btn" title="Entfernen">🗑️</button>
          `}
        </td>
      `;
      if (!u.protected) {
        tr.querySelector(".role-btn").addEventListener("click", () => {
          accounts[key].role = accounts[key].role === "admin" ? "user" : "admin";
          saveAccounts(accounts);
          renderMembersView();
          showToast(`Rolle von ${u.username} geändert`);
        });
        tr.querySelector(".ban-btn").addEventListener("click", () => {
          accounts[key].banned = !accounts[key].banned;
          saveAccounts(accounts);
          renderMembersView();
          showToast(accounts[key].banned ? `${u.username} gesperrt` : `${u.username} entsperrt`);
        });
        tr.querySelector(".del-btn").addEventListener("click", () => {
          if (!confirm(`Mitglied „${u.username}“ wirklich entfernen?`)) return;
          delete accounts[key];
          saveAccounts(accounts);
          renderMembersView();
          showToast(`${u.username} entfernt`);
        });
      }
      tbody.appendChild(tr);
    });
  }

  async function handleAddMember(e) {
    e.preventDefault();
    if (currentUser?.role !== "admin") return;
    const username = $("#newMemberUser").value.trim();
    const password = $("#newMemberPass").value.trim();
    const role = $("#newMemberRole").value;
    if (!username || password.length < 4) return;
    const accounts = getAccounts();
    const key = username.toLowerCase();
    if (accounts[key]) { showToast("Benutzername existiert bereits."); return; }
    const hash = await sha256Hex(`${key}:${password}`);
    accounts[key] = { username, passwordHash: hash, role, banned: false, createdAt: Date.now() };
    saveAccounts(accounts);
    $("#addMemberForm").reset();
    renderMembersView();
    showToast(`Mitglied „${username}“ angelegt!`);
  }

  // -------------------- Selected Pool (LW Multi-Select + Individual Words) --------------------
  function getSelectedPool() {
    const allWords = getActiveWords();
    if (Array.isArray(prefs.customWordIds) && prefs.customWordIds.length > 0) {
      const idSet = new Set(prefs.customWordIds);
      return allWords.filter((w) => idSet.has(w.id));
    }
    return allWords.filter((w) => {
      if (!prefs.includeReview && w.isReview) return false;
      if (prefs.selectedLessons.length > 0 && !prefs.selectedLessons.includes(w.lesson)) return false;
      return true;
    });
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
    if (viewName === "books") renderBooksView();
    if (viewName === "vocab") renderVocabTable();
    if (viewName === "stats") renderStatsView();
    if (viewName === "members") renderMembersView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // -------------------- Overview --------------------
  function renderOverview() {
    const book = getActiveBook();
    const allWords = getActiveWords();
    const pool = getSelectedPool();
    const now = Date.now();
    const dueCards = pool.filter((w) => isCardDue(w.id, now));
    const masteredCount = pool.filter((w) => getProgress(w.id).phase === 6).length;

    $("#navBooksCount").textContent = String(getVisibleBooks().length);
    $("#navVocabCount").textContent = String(allWords.length);
    $("#heroActiveBookLabel").textContent = book ? book.title : "Kein Buch gewählt";
    $("#selectorBookTitle").textContent = book ? book.title : "Kein Buch gewählt";

    $("#glassDueCount").textContent = String(dueCards.length);
    $("#glassStatusPill").textContent = dueCards.length > 0 ? "Fällig" : "Alles erledigt ✓";
    $("#glassSelectedCount").textContent = `${pool.length} Wörter`;
    $("#glassMastered").textContent = `${masteredCount} / ${pool.length}`;
    $("#glassAccuracy").textContent = stats.totalAnswered > 0
      ? `${Math.round((stats.totalCorrect / stats.totalAnswered) * 100)}%`
      : "–";

    $("#heroStartDueLabel").textContent = dueCards.length > 0
      ? `Fällige Karten starten (${dueCards.length})`
      : "Auswahl frei üben";

    if (dueCards.length > 0) {
      $("#glassNextReviewText").textContent = `${dueCards.length} Vokabeln aus deiner Auswahl warten heute.`;
    } else {
      const future = pool.map((w) => getProgress(w.id).dueAt).filter((t) => t > now).sort((a, b) => a - b);
      $("#glassNextReviewText").textContent = future.length
        ? `Nächste Wiederholung: ${formatDueLabel(future[0])}.`
        : "Alle ausgewählten Vokabeln sind auf aktuellem Stand.";
    }

    // LW Multi-Select Chips
    const lessons = sortLessons([...new Set(allWords.map((w) => w.lesson).filter(Boolean))]);
    const lwBar = $("#lwChipBar");
    lwBar.innerHTML = "";

    const allChip = document.createElement("button");
    allChip.type = "button";
    const isAllSelected = prefs.selectedLessons.length === 0 && !prefs.customWordIds;
    allChip.className = `lw-chip ${isAllSelected ? "active" : ""}`;
    const totalMatchingReview = allWords.filter((w) => prefs.includeReview || !w.isReview).length;
    allChip.innerHTML = `Alle <span class="lw-cnt">(${totalMatchingReview})</span>`;
    allChip.addEventListener("click", () => {
      prefs.selectedLessons = [];
      prefs.customWordIds = null;
      savePrefs();
      renderOverview();
    });
    lwBar.appendChild(allChip);

    lessons.forEach((lw) => {
      const cnt = allWords.filter((w) => w.lesson === lw && (prefs.includeReview || !w.isReview)).length;
      const chip = document.createElement("button");
      chip.type = "button";
      const active = !prefs.customWordIds && prefs.selectedLessons.includes(lw);
      chip.className = `lw-chip ${active ? "active" : ""}`;
      chip.innerHTML = `${escapeHtml(lw)} <span class="lw-cnt">(${cnt})</span>`;
      chip.addEventListener("click", () => {
        prefs.customWordIds = null;
        if (prefs.selectedLessons.includes(lw)) {
          prefs.selectedLessons = prefs.selectedLessons.filter((x) => x !== lw);
        } else {
          prefs.selectedLessons = [...prefs.selectedLessons, lw];
        }
        savePrefs();
        renderOverview();
      });
      lwBar.appendChild(chip);
    });

    // Custom single-word selection banner
    const hasCustom = Array.isArray(prefs.customWordIds) && prefs.customWordIds.length > 0;
    $("#customSelectionBanner").classList.toggle("hidden", !hasCustom);
    if (hasCustom) {
      $("#customSelectionText").textContent = `Einzelauswahl aktiv: ${pool.length} handverlesene Vokabeln`;
    }

    // Phase Counts
    const counts = [0, 0, 0, 0, 0, 0];
    const dueByPhase = [0, 0, 0, 0, 0, 0];
    pool.forEach((w) => {
      const p = getProgress(w.id);
      const idx = Math.min(6, Math.max(1, p.phase)) - 1;
      counts[idx]++;
      if (p.dueAt <= now) dueByPhase[idx]++;
    });
    const maxCount = Math.max(1, ...counts);

    $("#glassPhaseStrip").innerHTML = counts.map((c, i) => {
      const h = Math.max(8, Math.round((c / maxCount) * 100));
      return `
        <div class="strip-col" title="Phase ${i + 1}: ${c} Karten">
          <div class="strip-bar-bg"><div class="strip-bar-fill" style="height:${h}%"></div></div>
          <span class="strip-label">P${i + 1}</span>
        </div>
      `;
    }).join("");

    // Daily goal
    const todayKey = new Date().toISOString().slice(0, 10);
    const todayDone = stats.todayDate === todayKey ? (stats.todayCount || 0) : 0;
    const goal = Math.max(5, Number(prefs.dailyGoal || 20));
    const goalPct = Math.min(100, Math.round((todayDone / goal) * 100));
    const goalTextEl = $("#dailyGoalText");
    if (goalTextEl) {
      goalTextEl.textContent = todayDone >= goal
        ? `Tagesziel erreicht! (${todayDone} / ${goal} ✓)`
        : `Tagesziel: ${todayDone} / ${goal} Karten`;
      $("#dailyGoalFill").style.width = `${goalPct}%`;
    }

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
        if (!phaseWords.length) { showToast(`In ${ph.title} liegen aktuell keine Vokabeln.`); return; }
        startSession({ words: phaseWords, label: `${ph.title} (${ph.label})` });
      });
      grid.appendChild(card);
    });

    // Sync toggles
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
    $("#includeReviewToggle").checked = prefs.includeReview;
    $("#showFormsToggle").checked = prefs.showForms;
  }

  // -------------------- Books View & Admin Approval --------------------
  function getVisibleBooks() {
    return books.filter((b) => {
      if (b.visibility === "public" && b.status === "approved") return true;
      if (currentUser && currentUser.role === "admin") return true;
      if (currentUser && b.author === currentUser.username) return true;
      return false;
    });
  }

  function renderBooksView() {
    const visible = getVisibleBooks();
    $("#navBooksCount").textContent = String(visible.length);

    // Admin pending queue
    const isAdmin = currentUser?.role === "admin";
    const pendingBooks = books.filter((b) => b.status === "pending");
    $("#adminReviewSection").classList.toggle("hidden", !(isAdmin && pendingBooks.length > 0));
    $("#adminPendingCount").textContent = `${pendingBooks.length} ausstehend`;

    const adminList = $("#adminPendingList");
    adminList.innerHTML = "";
    pendingBooks.forEach((b) => {
      const el = document.createElement("div");
      el.className = "book-card";
      el.innerHTML = `
        <div>
          <div class="book-card-tags">
            <span class="chip chip-amber">In Prüfung</span>
            <span class="chip chip-neutral">von ${escapeHtml(b.author || "Unbekannt")}</span>
            <span class="chip chip-lavender">${b.words.length} Vokabeln</span>
          </div>
          <h3>${escapeHtml(b.title)}</h3>
          <p>${escapeHtml(b.subtitle || "Ohne Untertitel")}</p>
        </div>
        <div class="book-card-actions">
          <button class="btn btn-primary btn-sm approve-btn">✓ Freigeben (Öffentlich)</button>
          <button class="btn btn-secondary btn-sm reject-btn">✕ Ablehnen (Privat)</button>
          <button class="btn btn-secondary btn-sm inspect-btn">Vokabeln ansehen</button>
        </div>
      `;
      el.querySelector(".approve-btn").addEventListener("click", () => {
        b.visibility = "public";
        b.status = "approved";
        saveBooks();
        renderBooksView();
        showToast(`„${b.title}“ freigegeben & öffentlich!`);
      });
      el.querySelector(".reject-btn").addEventListener("click", () => {
        b.visibility = "private";
        b.status = "private";
        saveBooks();
        renderBooksView();
        showToast(`„${b.title}“ auf Privat zurückgestellt.`);
      });
      el.querySelector(".inspect-btn").addEventListener("click", () => {
        selectBook(b.id);
        switchView("vocab");
      });
      adminList.appendChild(el);
    });

    // Main Books Grid
    const grid = $("#booksGrid");
    grid.innerHTML = "";
    visible.forEach((b) => {
      const isActive = b.id === prefs.activeBookId;
      const lessonsCount = new Set(b.words.map((w) => w.lesson).filter(Boolean)).size;
      const statusBadge = b.status === "approved"
        ? `<span class="chip chip-mint">Öffentlich · Geprüft ✓</span>`
        : b.status === "pending"
          ? `<span class="chip chip-amber">Öffentlich · In Prüfung</span>`
          : `<span class="chip chip-neutral">🔒 Privat</span>`;

      const canManage = currentUser && (currentUser.role === "admin" || b.author === currentUser.username);
      const card = document.createElement("div");
      card.className = `book-card ${isActive ? "active-book" : ""}`;
      card.innerHTML = `
        <div>
          <div class="book-card-tags">
            ${statusBadge}
            ${isActive ? `<span class="chip chip-violet">Aktives Buch</span>` : ""}
          </div>
          <h3>${escapeHtml(b.title)}</h3>
          <p>${escapeHtml(b.subtitle || "")}</p>
          <div class="book-meta">${b.words.length} Vokabeln · ${lessonsCount} Lernwortschätze · von ${escapeHtml(b.author || "Latino")}</div>
        </div>
        <div class="book-card-actions">
          <button class="btn ${isActive ? "btn-secondary" : "btn-primary"} btn-sm use-book-btn">
            ${isActive ? "Ausgewählt ✓" : "Dieses Buch lernen →"}
          </button>
          ${canManage && b.id !== "book-ratio-mittelstufe-1" ? `
            <button class="btn btn-secondary btn-sm toggle-vis-btn">
              ${b.visibility === "private" ? "🌍 Öffentlich einreichen" : "🔒 Auf Privat stellen"}
            </button>
          ` : ""}
        </div>
      `;
      card.querySelector(".use-book-btn").addEventListener("click", () => {
        selectBook(b.id);
        switchView("overview");
        showToast(`Aktives Buch: ${b.title}`);
      });
      const visBtn = card.querySelector(".toggle-vis-btn");
      if (visBtn) {
        visBtn.addEventListener("click", () => {
          if (b.visibility === "private") {
            b.visibility = "public";
            b.status = currentUser.role === "admin" ? "approved" : "pending";
            showToast(currentUser.role === "admin" ? "Buch veröffentlicht!" : "Zur Admin-Prüfung eingereicht!");
          } else {
            b.visibility = "private";
            b.status = "private";
            showToast("Buch auf Privat gestellt.");
          }
          saveBooks();
          renderBooksView();
        });
      }
      grid.appendChild(card);
    });
  }

  function selectBook(bookId) {
    prefs.activeBookId = bookId;
    prefs.selectedLessons = [];
    prefs.customWordIds = null;
    savePrefs();
    renderOverview();
  }

  // -------------------- Add Book Modal & Gemini Vision AI Scanner --------------------
  function openAddBookModal() {
    if (!currentUser) {
      showToast("Bitte melde dich zuerst an, um ein Buch hinzuzufügen.");
      openAuthModal(() => openAddBookModal());
      return;
    }
    pendingScannedWords = [];
    $("#bookForm").reset();
    $("#scannerApiKeyInput").value = localStorage.getItem(STORAGE_KEYS.apiKey) || "";
    $("#scannerStatus").classList.add("hidden");
    $("#scannerPreviewWrap").classList.add("hidden");
    $("#bookModal").showModal();
    $("#bookTitleInput").focus();
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || "");
        const base64 = res.split(",")[1];
        resolve({ mimeType: file.type || "image/jpeg", data: base64 });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handlePhotoScan(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const apiKey = $("#scannerApiKeyInput").value.trim();
    if (!apiKey) {
      showToast("Bitte gib zuerst deinen Gemini API-Key ein (kostenlos über aistudio.google.com).");
      $("#scannerApiKeyInput").focus();
      e.target.value = "";
      return;
    }
    localStorage.setItem(STORAGE_KEYS.apiKey, apiKey);

    const statusEl = $("#scannerStatus");
    statusEl.classList.remove("hidden");
    statusEl.textContent = `⏳ KI analysiert ${files.length} Foto(s) und ordnet nach Lernwortschatz ein …`;

    try {
      const imageParts = [];
      for (const f of files) {
        const b64 = await fileToBase64(f);
        imageParts.push({ inline_data: { mime_type: b64.mimeType, data: b64.data } });
      }

      const prompt = `Extrahiere alle Latein-Vokabeln aus diesen Buchseiten.
Ordne jede Vokabel exakt dem sichtbaren Kapitel/Autor und Lernwortschatz zu (z. B. "Nepos · LW 1", "Caesar · LW 2", "Lektion 12" etc.).
Antworte AUSSCHLIESSLICH mit gültigem JSON (ohne Markdown-Codeblock), als Array von Objekten:
[
  {
    "lesson": "Nepos · LW 1",
    "latin": "Grundform mit Längenzeichen falls sichtbar",
    "forms": "Stammformen oder Genitiv & Genus",
    "german": ["Bedeutung 1", "Bedeutung 2"],
    "wordClass": "Substantiv|Verb|Adjektiv|Adverb|Präposition|Konjunktion|Pronomen|Wendung",
    "hint": "Eselsbrücke oder Lehnwort falls sichtbar, sonst leer",
    "isReview": false
  }
]`;

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }, ...imageParts] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        }
      );

      if (!resp.ok) {
        const errText = await resp.text();
        throw new Error(`API-Fehler (${resp.status}): ${errText.slice(0, 120)}`);
      }

      const data = await resp.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
      const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      const extracted = JSON.parse(cleaned);

      if (!Array.isArray(extracted) || extracted.length === 0) {
        statusEl.textContent = "Keine Vokabeln erkannt. Bitte ein schärferes Foto versuchen.";
        return;
      }

      extracted.forEach((w, idx) => {
        if (w.latin && Array.isArray(w.german) && w.german.length) {
          pendingScannedWords.push({
            id: `scan-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
            lesson: w.lesson || "LW 1",
            latin: String(w.latin).trim(),
            forms: String(w.forms || "").trim(),
            german: w.german.map((g) => String(g).trim()).filter(Boolean),
            wordClass: w.wordClass || "Substantiv",
            hint: String(w.hint || "").trim(),
            isReview: Boolean(w.isReview)
          });
        }
      });

      statusEl.textContent = `✓ ${extracted.length} Vokabeln erfolgreich erkannt & nach Lernwortschatz sortiert!`;
      renderScannedPreview();
    } catch (err) {
      statusEl.textContent = `Fehler beim KI-Scan: ${err.message}`;
    } finally {
      e.target.value = "";
    }
  }

  function renderScannedPreview() {
    const wrap = $("#scannerPreviewWrap");
    wrap.classList.toggle("hidden", pendingScannedWords.length === 0);
    $("#scannerPreviewCount").textContent = `${pendingScannedWords.length} Vokabeln bereit zum Speichern`;
    $("#scannerPreviewList").innerHTML = pendingScannedWords.map((w) => `
      <li>
        <span><strong>${escapeHtml(w.latin)}</strong> (${escapeHtml(w.lesson)})</span>
        <span class="text-muted-light">${escapeHtml(w.german.join(", "))}</span>
      </li>
    `).join("");
  }

  function handleSaveBook(e) {
    e.preventDefault();
    const title = $("#bookTitleInput").value.trim();
    const subtitle = $("#bookSubtitleInput").value.trim();
    const visibility = $("#bookVisibilityInput").value;
    if (!title) return;

    const status = visibility === "public"
      ? (currentUser?.role === "admin" ? "approved" : "pending")
      : "private";

    const newBook = {
      id: "book-" + Date.now(),
      title,
      subtitle: subtitle || `${pendingScannedWords.length} gescannte Vokabeln`,
      author: currentUser?.username || "Nutzer",
      visibility,
      status,
      createdAt: new Date().toISOString().slice(0, 10),
      words: [...pendingScannedWords]
    };

    books.push(newBook);
    saveBooks();
    selectBook(newBook.id);
    $("#bookModal").close();
    renderBooksView();
    showToast(status === "pending"
      ? `Buch „${title}“ gespeichert & zur Admin-Prüfung eingereicht!`
      : `Buch „${title}“ hinzugefügt!`);
  }

  // -------------------- Individual Word Picker Modal --------------------
  let tempPickerIds = new Set();

  function openWordPicker() {
    const allWords = getActiveWords();
    const currentPool = getSelectedPool();
    tempPickerIds = new Set(currentPool.map((w) => w.id));
    $("#pickerSearch").value = "";
    renderWordPickerList();
    $("#wordPickerModal").showModal();
  }

  function renderWordPickerList() {
    const q = stripDiacritics($("#pickerSearch").value.toLowerCase().trim());
    const allWords = getActiveWords().filter((w) => prefs.includeReview || !w.isReview);
    const filtered = allWords.filter((w) => {
      if (!q) return true;
      return stripDiacritics(`${w.latin} ${w.german.join(" ")} ${w.lesson}`).toLowerCase().includes(q);
    });

    const grouped = new Map();
    filtered.forEach((w) => {
      const k = w.lesson || "Ohne LW";
      if (!grouped.has(k)) grouped.set(k, []);
      grouped.get(k).push(w);
    });

    const container = $("#wordPickerList");
    container.innerHTML = "";
    sortLessons([...grouped.keys()]).forEach((lw) => {
      const header = document.createElement("div");
      header.className = "picker-group-title";
      header.textContent = lw;
      container.appendChild(header);

      grouped.get(lw).forEach((w) => {
        const label = document.createElement("label");
        label.className = "picker-item";
        const checked = tempPickerIds.has(w.id);
        label.innerHTML = `
          <input type="checkbox" ${checked ? "checked" : ""}>
          <span class="picker-item-latin">${escapeHtml(w.latin)}</span>
          <span class="picker-item-german">${escapeHtml(w.german.join(", "))}</span>
        `;
        label.querySelector("input").addEventListener("change", (e) => {
          if (e.target.checked) tempPickerIds.add(w.id);
          else tempPickerIds.delete(w.id);
          $("#pickerCountLabel").textContent = `${tempPickerIds.size} Wörter ausgewählt`;
        });
        container.appendChild(label);
      });
    });

    $("#pickerCountLabel").textContent = `${tempPickerIds.size} Wörter ausgewählt`;
  }

  // -------------------- Session Engine (Phase-6) --------------------
  function requireLoginForLearning(action) {
    if (!currentUser) {
      showToast("Bitte melde dich zuerst an, um zu lernen.");
      openAuthModal(action);
      return false;
    }
    return true;
  }

  function startDueSession() {
    if (!requireLoginForLearning(() => startDueSession())) return;
    const pool = getSelectedPool();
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
        : "Alle ausgewählten Karten wurden gelernt. Starte jederzeit eine freie Übungsrunde!";
      return;
    }

    startSession({ words: due, label: "Phase-6 Tagesplan (Fällige Karten)" });
  }

  function startFreeSession() {
    if (!requireLoginForLearning(() => startFreeSession())) return;
    const pool = getSelectedPool();
    if (!pool.length) { showToast("Bitte wähle mindestens einen Lernwortschatz oder ein Wort aus."); return; }
    switchView("learn");
    startSession({ words: pool, label: "Freies Üben (Deine Auswahl)" });
  }

  function startSession({ words, label }) {
    if (!requireLoginForLearning(() => startSession({ words, label }))) return;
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
      mode: prefs.mode, label, queue, index: 0,
      answered: 0, correct: 0, wrong: 0, streak: 0, bestStreak: 0,
      missedWords: [], awaitingNext: false, lastResult: null, hintLevel: 0, fcFlipped: false
    };

    renderCurrentCard();
  }

  function renderCurrentCard() {
    if (!session || session.index >= session.queue.length) { finishSession(); return; }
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

      $("#fcLesson").textContent = word.lesson || "LW";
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
      $("#cardLesson").textContent = word.lesson || "LW";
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
        input.value = ""; input.disabled = false;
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
    const all = getActiveWords();
    const sameClass = all.filter((w) => w.id !== word.id && w.wordClass === word.wordClass);
    const others = all.filter((w) => w.id !== word.id && w.wordClass !== word.wordClass);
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
      btn.addEventListener("click", () => {
        if (!session || session.awaitingNext) return;
        $$(".mc-option").forEach((b) => { b.disabled = true; if (b.dataset.correct === "true") b.classList.add("correct"); });
        if (!opt.isCorrect) btn.classList.add("wrong");
        recordPhaseResult(item, opt.isCorrect);
        showFeedback(opt.isCorrect ? "correct" : "wrong", item, false);
      });
      container.appendChild(btn);
    });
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
    const res = evaluateTypedAnswer(val, isLaDe ? item.word.german : [item.word.latin], isLaDe);
    input.disabled = true;
    $("#checkAnswerBtn").disabled = true;
    $("#hintBtn").disabled = true;
    $("#dontKnowBtn").disabled = true;
    recordPhaseResult(item, res.status === "correct" || res.status === "almost");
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
    if (session.hintLevel === 1 && item.word.hint) text = item.word.hint;
    else {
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
    const now = Date.now();
    p.lastSeen = now;
    session.answered++;
    stats.totalAnswered++;
    const todayKey = new Date().toISOString().slice(0, 10);
    if (stats.todayDate !== todayKey) {
      stats.todayDate = todayKey;
      stats.todayCount = 0;
    }
    stats.todayCount += 1;

    if (isCorrect) {
      const nextPhase = item.isRetry ? p.phase : Math.min(6, p.phase + 1);
      p.phase = nextPhase;
      p.dueAt = now + PHASES[nextPhase - 1].intervalDays * DAY_MS;
      p.correct++;
      session.correct++;
      session.streak++;
      session.bestStreak = Math.max(session.bestStreak, session.streak);
      session.lastResult = "correct";
      stats.totalCorrect++;
      stats.currentStreak++;
      stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
      playTone("correct");
    } else {
      p.phase = 1;
      p.dueAt = now;
      p.wrong++;
      session.wrong++;
      session.streak = 0;
      session.lastResult = "wrong";
      stats.currentStreak = 0;
      if (!session.missedWords.some((w) => w.id === word.id)) session.missedWords.push(word);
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
    if (session.queue.length > session.index + 1 && session.queue[session.queue.length - 1].word.id === item.word.id) {
      session.queue.pop();
    }
    p.wrong = Math.max(0, p.wrong - 1);
    p.correct++;
    const nextPhase = Math.min(6, (session.prevPhase || 1) + 1);
    p.phase = nextPhase;
    p.dueAt = Date.now() + PHASES[nextPhase - 1].intervalDays * DAY_MS;
    saveProgress();
    session.wrong = Math.max(0, session.wrong - 1);
    session.correct++;
    session.missedWords = session.missedWords.filter((w) => w.id !== item.word.id);
    stats.totalCorrect++;
    stats.currentStreak++;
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
    recordPhaseResult(session.queue[session.index], isCorrect);
    nextCard();
  }

  function nextCard() { if (session) { session.index++; renderCurrentCard(); } }

  function finishSession() {
    playTone("finish");
    $("#quizStage").classList.add("hidden");
    $("#summaryPanel").classList.remove("hidden");
    const pct = session.answered > 0 ? Math.round((session.correct / session.answered) * 100) : 100;
    $("#sumCorrect").textContent = String(session.correct);
    $("#sumWrong").textContent = String(session.wrong);
    $("#sumPercent").textContent = `${pct}%`;
    $("#sumBestStreak").textContent = String(session.bestStreak);
    $("#summaryTitle").textContent = pct === 100 ? "Optime! Alles fehlerfrei." : pct >= 75 ? "Bene! Starke Lernrunde." : "Runde abgeschlossen.";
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

  // -------------------- Vocab Table --------------------
  function renderVocabTable() {
    const book = getActiveBook();
    const allWords = getActiveWords();
    $("#vocabBookEyebrow").textContent = book ? book.title : "Vokabeln";
    $("#navVocabCount").textContent = String(allWords.length);

    const lessons = sortLessons([...new Set(allWords.map((w) => w.lesson).filter(Boolean))]);
    const sel = $("#vocabLessonFilter");
    const curVal = sel.value || "all";
    sel.innerHTML = `<option value="all">Alle Lernwortschätze</option>` +
      lessons.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join("");
    sel.value = lessons.includes(curVal) ? curVal : "all";

    const q = stripDiacritics($("#vocabSearch").value.toLowerCase().trim());
    const lesson = sel.value;
    const phaseFilter = $("#vocabPhaseFilter").value;

    const filtered = allWords.filter((w) => {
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
    const isAdmin = currentUser?.role === "admin";
    const canEditBook = isAdmin || (currentUser && book?.author === currentUser.username && book?.status !== "approved");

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
        <td><span class="chip chip-neutral">${escapeHtml(w.lesson || "–")}${w.isReview ? " ↻" : ""}</span></td>
        <td>
          <span class="chip ${p.phase === 6 ? "chip-mint" : "chip-violet"}">Phase ${p.phase}</span>
          <span class="due-sub">${formatDueLabel(p.dueAt)}</span>
        </td>
        <td class="col-actions">
          ${canEditBook ? `<button class="row-btn edit" title="Bearbeiten" aria-label="Bearbeiten">✏️</button>` : ""}
          ${isAdmin ? `<button class="row-btn delete" title="Löschen" aria-label="Löschen">🗑️</button>` : (!canEditBook ? `<span class="text-muted-light">–</span>` : "")}
        </td>
      `;
      const editBtn = tr.querySelector(".edit");
      if (editBtn) editBtn.addEventListener("click", () => openVocabModal(w));
      const delBtn = tr.querySelector(".delete");
      if (delBtn) delBtn.addEventListener("click", () => deleteVocab(w.id));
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
      $("#inputLesson").value = word.lesson || "LW 1";
      $("#inputHint").value = word.hint || "";
    } else {
      $("#modalTitle").textContent = "Neue Vokabel hinzufügen";
      $("#editVocabId").value = "";
      $("#vocabForm").reset();
      const cur = $("#vocabLessonFilter").value;
      $("#inputLesson").value = cur !== "all" ? cur : "LW 1";
    }
    $("#vocabModal").showModal();
    $("#inputLatin").focus();
  }

  function saveVocabModal(e) {
    e.preventDefault();
    const book = getActiveBook();
    if (!book) return;
    const id = $("#editVocabId").value;
    const latin = $("#inputLatin").value.trim();
    const forms = $("#inputForms").value.trim();
    const german = $("#inputGerman").value.split(/[,;]+/).map((s) => s.trim()).filter(Boolean);
    const wordClass = $("#inputWordClass").value;
    const lesson = $("#inputLesson").value.trim() || "LW 1";
    const hint = $("#inputHint").value.trim();
    if (!latin || !german.length) return;

    if (id) {
      const idx = book.words.findIndex((w) => w.id === id);
      if (idx !== -1) book.words[idx] = { ...book.words[idx], latin, forms, german, wordClass, lesson, hint };
      showToast("Vokabel aktualisiert");
    } else {
      book.words.unshift({ id: "v-" + Date.now(), latin, forms, german, wordClass, lesson, hint, isReview: false });
      showToast("Neue Vokabel hinzugefügt");
    }
    saveBooks();
    $("#vocabModal").close();
    renderVocabTable();
    renderOverview();
  }

  function deleteVocab(id) {
    if (currentUser?.role !== "admin") {
      showToast("Nur Admins können Vokabeln löschen.");
      return;
    }
    const book = getActiveBook();
    const w = book?.words.find((x) => x.id === id);
    if (!w || !confirm(`Vokabel „${w.latin}“ wirklich löschen?`)) return;
    book.words = book.words.filter((x) => x.id !== id);
    delete progressMap[id];
    saveBooks();
    saveProgress();
    renderVocabTable();
    renderOverview();
    showToast("Vokabel gelöscht");
  }

  function printStudySheet() {
    const book = getActiveBook();
    const lesson = $("#vocabLessonFilter").value;
    const words = getActiveWords().filter((w) => lesson === "all" || w.lesson === lesson);
    const win = window.open("", "_blank");
    if (!win) { showToast("Bitte Pop-ups kurz erlauben für den Lernzettel."); return; }
    const rows = words.map((w) => `
      <tr>
        <td><strong>${escapeHtml(w.latin)}</strong>${w.forms ? `<br><small>${escapeHtml(w.forms)}</small>` : ""}</td>
        <td>${escapeHtml(w.german.join(", "))}</td>
        <td>${escapeHtml(w.lesson || "")}</td>
      </tr>
    `).join("");
    win.document.write(`<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"><title>Lernzettel – ${escapeHtml(book?.title || "Latino")}</title>
      <style>body{font-family:system-ui,sans-serif;padding:24px;color:#111}h1{font-size:20px;margin:0 0 4px}p{margin:0 0 16px;color:#666;font-size:13px}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border-bottom:1px solid #ddd;padding:7px 8px;text-align:left;vertical-align:top}th{background:#f4f4f4}small{color:#555}</style>
      </head><body><h1>${escapeHtml(book?.title || "Latino")} – Lernzettel</h1><p>${lesson === "all" ? "Alle Lernwortschätze" : escapeHtml(lesson)} · ${words.length} Vokabeln</p>
      <table><thead><tr><th>Latein &amp; Stammformen</th><th>Deutsch</th><th>LW</th></tr></thead><tbody>${rows}</tbody></table>
      <script>window.print();<\/script></body></html>`);
    win.document.close();
  }

  // -------------------- Export / Import --------------------
  function exportVocab() {
    const blob = new Blob([JSON.stringify(getActiveWords(), null, 2)], { type: "application/json" });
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
    const book = getActiveBook();
    if (!file || !book) return;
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
                latin: cols[0], forms: cols[1] || "",
                german: cols[2].split(",").map((s) => s.trim()).filter(Boolean),
                wordClass: cols[3] || "Substantiv", lesson: cols[4] || "Importiert", hint: cols[5] || "", isReview: false
              });
            }
          });
        }
        const existing = new Set(book.words.map((w) => w.latin.toLowerCase()));
        let added = 0;
        imported.filter((w) => w.latin && Array.isArray(w.german) && w.german.length).forEach((w, i) => {
          if (!existing.has(w.latin.toLowerCase())) {
            book.words.push({
              id: w.id || `imp-${Date.now()}-${i}`,
              latin: w.latin, forms: w.forms || "", german: w.german,
              wordClass: w.wordClass || "Substantiv", lesson: w.lesson || "Importiert", hint: w.hint || "", isReview: Boolean(w.isReview)
            });
            added++;
          }
        });
        saveBooks();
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

  // -------------------- Stats --------------------
  function renderStatsView() {
    const words = getActiveWords();
    $("#statTotalAnswered").textContent = String(stats.totalAnswered);
    $("#statAccuracy").textContent = stats.totalAnswered > 0 ? `${Math.round((stats.totalCorrect / stats.totalAnswered) * 100)}%` : "–";
    $("#statBestStreak").textContent = String(stats.bestStreak);
    $("#statMastered").textContent = String(words.filter((w) => getProgress(w.id).phase === 6).length);

    const counts = [0, 0, 0, 0, 0, 0];
    words.forEach((w) => { counts[Math.min(6, Math.max(1, getProgress(w.id).phase)) - 1]++; });
    const total = Math.max(1, words.length);
    $("#phaseBars").innerHTML = PHASES.map((ph, i) => `
      <div class="phase-bar-row">
        <span>${ph.title} (${ph.label})</span>
        <div class="phase-bar-track"><div class="phase-bar-fill" style="width:${Math.round((counts[i] / total) * 100)}%"></div></div>
        <strong>${counts[i]}</strong>
      </div>
    `).join("");

    const problems = words
      .map((w) => ({ w, p: getProgress(w.id) }))
      .filter(({ p }) => p.wrong > 0)
      .sort((a, b) => b.p.wrong - a.p.wrong)
      .slice(0, 6);

    $("#problemWordsList").innerHTML = problems.length
      ? problems.map(({ w, p }) => `
          <li>
            <div><strong>${escapeHtml(w.latin)}</strong> <span class="text-muted-light">· ${escapeHtml(w.german.join(", "))}</span></div>
            <span class="err-pill">${p.wrong}× falsch</span>
          </li>
        `).join("")
      : `<li class="text-muted-light">Noch keine Fehler – weiter so!</li>`;
  }

  function resetAllProgress() {
    if (!confirm("Alle Phasen und Statistiken wirklich zurücksetzen? Deine Bücher & Vokabeln bleiben erhalten.")) return;
    progressMap = {};
    stats = { totalAnswered: 0, totalCorrect: 0, currentStreak: 0, bestStreak: 0 };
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

  // -------------------- Bind Events --------------------
  function bindEvents() {
    $("#brandHomeLink").addEventListener("click", (e) => { e.preventDefault(); session = null; switchView("overview"); });

    $$(".nav-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.view === "learn") startDueSession();
        else { session = null; switchView(btn.dataset.view); }
      });
    });

    $("#accountBtn").addEventListener("click", () => openAuthModal());
    $("#toggleAuthPw").addEventListener("click", () => {
      const inp = $("#authPassword");
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      $("#toggleAuthPw").textContent = show ? "🙈" : "👁️";
    });
    $("#authTabLogin").addEventListener("click", () => setAuthMode("login"));
    $("#authTabRegister").addEventListener("click", () => setAuthMode("register"));
    $("#closeAuthModalBtn").addEventListener("click", () => $("#authModal").close());
    $("#cancelAuthBtn").addEventListener("click", () => $("#authModal").close());
    $("#authModal").addEventListener("click", (e) => { if (e.target === $("#authModal")) $("#authModal").close(); });
    $("#authForm").addEventListener("submit", handleAuthSubmit);
    $("#logoutBtn").addEventListener("click", handleLogout);

    $("#navStartBtn").addEventListener("click", startDueSession);
    $("#heroStartDueBtn").addEventListener("click", () => {
      const due = getSelectedPool().filter((w) => isCardDue(w.id));
      if (due.length > 0) startDueSession();
      else startFreeSession();
    });
    $("#heroPracticeAllBtn").addEventListener("click", startFreeSession);
    $("#heroSwitchBookBtn").addEventListener("click", () => switchView("books"));
    $("#selectorChangeBookBtn").addEventListener("click", () => switchView("books"));
    $("#glassOpenVocabBtn").addEventListener("click", () => switchView("vocab"));

    $("#soundToggle").addEventListener("click", () => {
      prefs.sound = !prefs.sound;
      savePrefs();
      applySoundUI();
      if (prefs.sound) playTone("correct");
    });

    $$("[data-mode]").forEach((b) => {
      b.addEventListener("click", () => { prefs.mode = b.dataset.mode; savePrefs(); renderOverview(); });
    });
    $$("[data-direction]").forEach((b) => {
      b.addEventListener("click", () => { prefs.direction = b.dataset.direction; savePrefs(); renderOverview(); });
    });
    $("#includeReviewToggle").addEventListener("change", (e) => {
      prefs.includeReview = e.target.checked;
      prefs.customWordIds = null;
      savePrefs();
      renderOverview();
    });
    $("#showFormsToggle").addEventListener("change", (e) => { prefs.showForms = e.target.checked; savePrefs(); });

    // Word picker
    $("#openWordPickerBtn").addEventListener("click", openWordPicker);
    $("#closeWordPickerBtn").addEventListener("click", () => $("#wordPickerModal").close());
    $("#cancelWordPickerBtn").addEventListener("click", () => $("#wordPickerModal").close());
    $("#wordPickerModal").addEventListener("click", (e) => { if (e.target === $("#wordPickerModal")) $("#wordPickerModal").close(); });
    $("#pickerSearch").addEventListener("input", renderWordPickerList);
    $("#pickerSelectAllBtn").addEventListener("click", () => {
      getActiveWords().filter((w) => prefs.includeReview || !w.isReview).forEach((w) => tempPickerIds.add(w.id));
      renderWordPickerList();
    });
    $("#pickerSelectNoneBtn").addEventListener("click", () => { tempPickerIds.clear(); renderWordPickerList(); });
    $("#applyWordPickerBtn").addEventListener("click", () => {
      if (tempPickerIds.size === 0) { showToast("Bitte mindestens 1 Wort auswählen."); return; }
      prefs.customWordIds = [...tempPickerIds];
      savePrefs();
      $("#wordPickerModal").close();
      renderOverview();
      showToast(`${tempPickerIds.size} Wörter ausgewählt`);
    });
    $("#clearCustomSelectionBtn").addEventListener("click", () => {
      prefs.customWordIds = null;
      savePrefs();
      renderOverview();
    });

    // Books & Scanner
    $("#openAddBookBtn").addEventListener("click", openAddBookModal);
    $("#closeBookModalBtn").addEventListener("click", () => $("#bookModal").close());
    $("#cancelBookBtn").addEventListener("click", () => $("#bookModal").close());
    $("#bookModal").addEventListener("click", (e) => { if (e.target === $("#bookModal")) $("#bookModal").close(); });
    $("#scannerPhotoInput").addEventListener("change", handlePhotoScan);
    $("#clearScannedBtn").addEventListener("click", () => { pendingScannedWords = []; renderScannedPreview(); });
    $("#bookForm").addEventListener("submit", handleSaveBook);

    // Learn stage
    $("#quitSessionBtn").addEventListener("click", () => { session = null; switchView("overview"); });
    $("#emptyPracticeAllBtn").addEventListener("click", startFreeSession);
    $("#emptyBackBtn").addEventListener("click", () => switchView("overview"));

    $("#flashcardScene").addEventListener("click", (e) => { if (!e.target.closest("#fcHintBtn")) flipFlashcard(); });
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
      if (session?.missedWords?.length) startSession({ words: [...session.missedWords], label: "Fehler-Wiederholung" });
    });
    $("#newRoundBtn").addEventListener("click", startFreeSession);
    $("#backToOverviewBtn").addEventListener("click", () => { session = null; switchView("overview"); });

    // Vocab manager
    $("#addVocabBtn").addEventListener("click", () => openVocabModal());
    $("#closeModalBtn").addEventListener("click", () => $("#vocabModal").close());
    $("#cancelModalBtn").addEventListener("click", () => $("#vocabModal").close());
    $("#vocabModal").addEventListener("click", (e) => { if (e.target === $("#vocabModal")) $("#vocabModal").close(); });
    $("#vocabForm").addEventListener("submit", saveVocabModal);

    $("#vocabSearch").addEventListener("input", renderVocabTable);
    $("#vocabLessonFilter").addEventListener("change", renderVocabTable);
    $("#vocabPhaseFilter").addEventListener("change", renderVocabTable);
    $("#printSheetBtn").addEventListener("click", printStudySheet);
    $("#exportBtn").addEventListener("click", exportVocab);
    $("#importInput").addEventListener("change", importVocabFile);
    $("#resetProgressBtn").addEventListener("click", resetAllProgress);
    $("#addMemberForm").addEventListener("submit", handleAddMember);
    $("#editDailyGoalBtn").addEventListener("click", () => {
      const val = prompt("Neues Tagesziel (Anzahl Karten pro Tag):", String(prefs.dailyGoal || 20));
      const num = parseInt(val || "", 10);
      if (!isNaN(num) && num >= 5 && num <= 500) {
        prefs.dailyGoal = num;
        savePrefs();
        renderOverview();
        showToast(`Tagesziel auf ${num} Karten gesetzt`);
      }
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (!session || $("#vocabModal").open || $("#authModal").open || $("#bookModal").open || $("#wordPickerModal").open) return;
      const inInput = document.activeElement?.tagName === "INPUT";
      if (session.mode === "flashcard") {
        if (e.code === "Space") { e.preventDefault(); flipFlashcard(); }
        else if (!session.fcFlipped && e.key.toLowerCase() === "h") { e.preventDefault(); showHint(); }
        else if (session.fcFlipped && e.key === "1") decideFlashcard(false);
        else if (session.fcFlipped && (e.key === "2" || e.key === "Enter")) { e.preventDefault(); decideFlashcard(true); }
      } else if (session.mode === "mc") {
        if (!session.awaitingNext && ["1", "2", "3", "4"].includes(e.key)) {
          const btn = $$(".mc-option")[Number(e.key) - 1];
          if (btn && !btn.disabled) btn.click();
        } else if (session.awaitingNext && e.key === "Enter") { e.preventDefault(); nextCard(); }
      } else if (session.mode === "write") {
        if (session.awaitingNext && e.key === "Enter") { e.preventDefault(); nextCard(); }
        else if (!inInput && !session.awaitingNext && e.key.toLowerCase() === "h") { e.preventDefault(); showHint(); }
      }
    });
  }

  loadState();
  updateAccountUI();
  applySoundUI();
  bindEvents();
  renderOverview();
})();
