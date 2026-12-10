const STORAGE_DATA_KEY = "ccx_carta_data_v1";
const STORAGE_STATS_KEY = "ccx_usage_stats_v1";
const STORAGE_HISTORY_KEY = "ccx_search_history_v1";
const ENCRYPTED_URL = "./data/carta.enc.json";

const CHIP_GROUPS = [
  {
    id: "tipo",
    title: "Tipo / Base",
    chips: [
      { id: "chaufa", label: "Chaufa", terms: ["chaufa"] },
      { id: "tallarin", label: "Tallarín", terms: ["tallarin"] },
      { id: "aeropuerto", label: "Aeropuerto", terms: ["aeropuerto"] },
      { id: "combinado", label: "Combinado", terms: ["combinado"] },
      { id: "lomo", label: "Lomo", terms: ["lomo"] },
      { id: "tortilla", label: "Tortilla", terms: ["tortilla"] },
      { id: "sopa", label: "Sopa", terms: ["sopa"] },
      { id: "plancha", label: "Plancha", terms: ["plancha"] },
      { id: "porcion", label: "Porción", terms: ["porcion"] },
      { id: "combo", label: "Combo", terms: ["combo"] },
      { id: "mates", label: "Mates", terms: ["mates"] }
    ]
  },
  {
    id: "ingrediente",
    title: "Ingrediente / Proteína",
    chips: [
      { id: "pollo", label: "Pollo", terms: ["pollo", "polllo"] },
      { id: "carne", label: "Carne", terms: ["carne"] },
      { id: "chancho", label: "Chancho", terms: ["chancho"] },
      { id: "langostino", label: "Langostino", terms: ["langostino", "langostinos"] },
      { id: "marisco", label: "Mariscos", terms: ["marisco", "mariscos"] },
      { id: "champinon", label: "Champiñón", terms: ["champinon", "champinones", "chanpinon"] },
      { id: "molleja", label: "Molleja", terms: ["molleja"] },
      { id: "salchicha", label: "Salchicha", terms: ["salchicha"] },
      { id: "trozo", label: "Trozo", terms: ["trozo"] },
      { id: "alita", label: "Alita", terms: ["alita"] },
      { id: "verdura", label: "Verdura", terms: ["verdura", "verduras"] },
      { id: "brocoli", label: "Brócoli", terms: ["brocoli"] },
      { id: "frejolito", label: "Frejolito", terms: ["frejolito"] },
      { id: "durazno", label: "Durazno", terms: ["durazno"] }
    ]
  },
  {
    id: "estilo",
    title: "Salsa / Estilo",
    chips: [
      { id: "especial", label: "Especial", terms: ["especial"] },
      { id: "tamarindo", label: "Tamarindo", terms: ["tamarindo"] },
      { id: "ajo", label: "Al ajo", terms: ["ajo"] },
      { id: "wantan", label: "Wantan", terms: ["wantan", "wanatn"] },
      { id: "kanlu", label: "Kanlu", terms: ["kanlu"] },
      { id: "tipakay", label: "Tipakay", terms: ["tipakay"] },
      { id: "chijaukay", label: "Chijaukay", terms: ["chijaukay"] },
      { id: "limonkay", label: "Limonkay", terms: ["limonkay"] },
      { id: "5sabores", label: "5 Sabores", terms: ["cinco sabores", "5 sabores"] },
      { id: "enrollado", label: "Enrollado", terms: ["enrollado", "enrrollado", "emrrollado"] },
      { id: "chicharron", label: "Chicharrón", terms: ["chicharron"] },
      { id: "frito", label: "Frito", terms: ["frito", "frita", "fritas"] },
      { id: "dulce", label: "Dulce", terms: ["dulce"] },
      { id: "taypa", label: "Taypa", terms: ["taypa"] },
      { id: "fansi", label: "Fansi", terms: ["fansi"] },
      { id: "chino", label: "Chino", terms: ["chino"] },
      { id: "kion", label: "Kion", terms: ["kion"] },
      { id: "tausi", label: "Tausi", terms: ["tausi"] },
      { id: "brasa", label: "Brasa", terms: ["brasa"] }
    ]
  },
  {
    id: "raros",
    title: "Raros / Únicos",
    chips: [
      { id: "ostion", label: "Ostión", terms: ["ostion"] },
      { id: "salvaje", label: "Salvaje", terms: ["salvaje"] },
      { id: "mixto", label: "Mixto", terms: ["mixto", "mixta"] },
      { id: "salado", label: "Salado", terms: ["salado"] },
      { id: "samsi", label: "Samsi", terms: ["samsi"] },
      { id: "shahefen", label: "Shahefen", terms: ["shahefen"] },
      { id: "sinchaufa", label: "Sin chaufa", terms: ["sin chaufa"] },
      { id: "fuchifu", label: "Fuchifu", terms: ["fuchifu"] },
      { id: "codorniz", label: "Codorniz", terms: ["codorniz"] },
      { id: "singrasa", label: "Sin grasa", terms: ["sin grasa"] },
      { id: "chupikay", label: "Chupikay", terms: ["chupikay"] },
      { id: "bisteck", label: "Bisteck", terms: ["bisteck"] },
      { id: "salchipapa", label: "Salchipapa", terms: ["salchipapa"] },
      { id: "dongfen", label: "Dong Fen", terms: ["dong fen"] },
      { id: "muslo", label: "Muslo", terms: ["muslo"] },
      { id: "piernita", label: "Piernita", terms: ["piernita"] },
      { id: "fruta", label: "Fruta", terms: ["fruta"] }
    ]
  }
];

const BASE_QUICK_CHIPS = CHIP_GROUPS.flatMap((g) => g.chips);

const DRAWER_TITLES = {
  cartas: "Ir a Carta (A–T)",
  chips: "Filtrar por Chips",
  frecuentes: "Más Consultados"
};

const state = {
  catalog: null,
  flatItems: [],
  query: "",
  selectedSection: "ALL",
  activeChips: new Set(),
  activeDrawerTab: null,
  pickedKey: null,
  stats: loadStats(),
  searchHistory: loadSearchHistory(),
  searchFocused: false,
  deferredInstallPrompt: null
};

let historySaveTimer = null;

const el = {
  lockScreen: document.getElementById("lockScreen"),
  unlockForm: document.getElementById("unlockForm"),
  passwordInput: document.getElementById("passwordInput"),
  togglePassBtn: document.getElementById("togglePassBtn"),
  rememberCheck: document.getElementById("rememberCheck"),
  unlockBtn: document.getElementById("unlockBtn"),
  lockError: document.getElementById("lockError"),
  appShell: document.getElementById("appShell"),
  statusBadge: document.getElementById("statusBadge"),
  desktopNotice: document.getElementById("desktopNotice"),
  closeDesktopNotice: document.getElementById("closeDesktopNotice"),
  installBtn: document.getElementById("installBtn"),
  installHelpBtn: document.getElementById("installHelpBtn"),
  installHelpPanel: document.getElementById("installHelpPanel"),
  closeInstallHelp: document.getElementById("closeInstallHelp"),
  lockBtn: document.getElementById("lockBtn"),
  searchInput: document.getElementById("searchInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
  searchHistoryBar: document.getElementById("searchHistoryBar"),
  activeFiltersBar: document.getElementById("activeFiltersBar"),
  hierarchyNotice: document.getElementById("hierarchyNotice"),
  resultCount: document.getElementById("resultCount"),
  resetFiltersBtn: document.getElementById("resetFiltersBtn"),
  resultsContainer: document.getElementById("resultsContainer"),
  sideTabs: document.getElementById("sideTabs"),
  badgeCartas: document.getElementById("badgeCartas"),
  badgeChips: document.getElementById("badgeChips"),
  fabReset: document.getElementById("fabReset"),
  drawerBackdrop: document.getElementById("drawerBackdrop"),
  sideDrawer: document.getElementById("sideDrawer"),
  drawerTitle: document.getElementById("drawerTitle"),
  drawerClearBtn: document.getElementById("drawerClearBtn"),
  closeDrawerBtn: document.getElementById("closeDrawerBtn"),
  drawerDoneBtn: document.getElementById("drawerDoneBtn"),
  tabPanelCartas: document.getElementById("tabPanelCartas"),
  tabPanelChips: document.getElementById("tabPanelChips"),
  tabPanelFrecuentes: document.getElementById("tabPanelFrecuentes")
};

function checkCoarseViewport() {
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  const wide = isTouch && window.innerWidth >= 750;
  document.documentElement.classList.toggle("wide-coarse", wide);
  if (el.desktopNotice) {
    el.desktopNotice.hidden = !wide;
  }
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ñ/g, "n")
    .replace(/chanpinon/g, "champinon")
    .replace(/wanatn/g, "wantan")
    .replace(/enrrollad/g, "enrollad")
    .replace(/emrrollad/g, "enrollad")
    .replace(/polllo/g, "pollo")
    .replace(/kamlu/g, "kanlu")
    .replace(/[^a-z0-9/\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function loadStats() {
  try {
    const raw = localStorage.getItem(STORAGE_STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        items: parsed.items || {},
        chips: parsed.chips || {}
      };
    }
  } catch (_) {}
  return { items: {}, chips: {} };
}

function saveStats() {
  try {
    localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(state.stats));
  } catch (_) {}
}

function loadSearchHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (_) {}
  return [];
}

function saveSearchHistory() {
  try {
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(state.searchHistory));
  } catch (_) {}
}

function pushSearchHistory(rawQuery) {
  const trimmed = String(rawQuery || "").trim();
  if (trimmed.length < 2) return;
  const norm = normalizeText(trimmed);
  if (!norm) return;
  state.searchHistory = [
    trimmed,
    ...state.searchHistory.filter((q) => normalizeText(q) !== norm)
  ].slice(0, 6);
  saveSearchHistory();
  renderSearchHistoryBar();
}

function scheduleSearchHistorySave(rawQuery) {
  clearTimeout(historySaveTimer);
  const trimmed = String(rawQuery || "").trim();
  if (trimmed.length < 2) return;
  historySaveTimer = setTimeout(() => {
    pushSearchHistory(trimmed);
  }, 900);
}

function recordChipUse(chipId) {
  state.stats.chips[chipId] = (state.stats.chips[chipId] || 0) + 1;
  saveStats();
}

function recordItemUse(itemKey) {
  state.stats.items[itemKey] = (state.stats.items[itemKey] || 0) + 1;
  saveStats();
  renderFrequentTab();
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function decryptCatalog(payload, password) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("Este navegador requiere HTTPS o localhost para descifrar.");
  }
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  const aesKey = await window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: base64ToBytes(payload.salt),
      iterations: payload.iterations,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
  const decryptedBuffer = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv: base64ToBytes(payload.iv) },
    aesKey,
    base64ToBytes(payload.data)
  );
  const jsonText = new TextDecoder().decode(decryptedBuffer);
  return JSON.parse(jsonText);
}

function prepareCatalog(catalog) {
  state.catalog = catalog;
  const flat = [];
  for (const section of catalog.sections) {
    for (const item of section.items) {
      const code = section.letter === "MENU" ? `MENU ${item.num}` : `${section.letter}${item.num}`;
      const displayCode = `${section.letter} · ${item.num}°`;
      const key = `${section.id}-${item.num}`;
      const detailsText = Array.isArray(item.details) ? item.details.join(" ") : "";
      const searchable = normalizeText(
        `${code} ${section.letter} ${item.num} ${section.title} ${item.name} ${detailsText}`
      );
      flat.push({
        key,
        code: normalizeText(code),
        compactCode: `${section.letter.toLowerCase()}${item.num}`,
        displayCode,
        sectionId: section.id,
        sectionLetter: section.letter,
        sectionTitle: section.title,
        sectionNote: section.note || "",
        priceMode: section.priceMode,
        num: item.num,
        name: item.name,
        menu: item.menu ?? null,
        carta: item.carta ?? null,
        price: item.price ?? null,
        details: item.details || null,
        searchable
      });
    }
  }
  state.flatItems = flat;
}

function formatPrice(val) {
  return `S/ ${Number(val).toFixed(2)}`;
}

function chipMatchesItem(item, chip) {
  return chip.terms.some((term) => item.searchable.includes(term));
}

function getChipDisplayCount(chip) {
  const isActive = state.activeChips.has(chip.id);
  const scopeItems = state.selectedSection === "ALL"
    ? state.flatItems
    : state.flatItems.filter((it) => it.sectionId === state.selectedSection);

  if (isActive) {
    return scopeItems.filter((it) => chipMatchesItem(it, chip)).length;
  }

  const activeChipsList = BASE_QUICK_CHIPS.filter((c) => state.activeChips.has(c.id));
  return scopeItems.filter(
    (it) => chipMatchesItem(it, chip) && activeChipsList.every((ac) => chipMatchesItem(it, ac))
  ).length;
}

function updateSideTabBadges() {
  el.badgeCartas.hidden = state.selectedSection === "ALL";
  const count = state.activeChips.size;
  el.badgeChips.hidden = count === 0;
  el.badgeChips.textContent = String(count);
}

function renderSearchHistoryBar() {
  const show = state.searchFocused && state.query.trim().length === 0 && state.searchHistory.length > 0;
  if (!show) {
    el.searchHistoryBar.hidden = true;
    el.searchHistoryBar.innerHTML = "";
    return;
  }

  el.searchHistoryBar.innerHTML = "";
  const label = document.createElement("span");
  label.className = "history-label";
  label.textContent = "Recientes:";
  el.searchHistoryBar.appendChild(label);

  for (const term of state.searchHistory) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "history-pill";
    btn.textContent = term;
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      state.query = term;
      el.searchInput.value = term;
      el.clearSearchBtn.hidden = false;
      state.searchFocused = false;
      el.searchInput.blur();
      renderSearchHistoryBar();
      renderResults();
    });
    el.searchHistoryBar.appendChild(btn);
  }

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "history-clear";
  clearBtn.textContent = "Borrar";
  clearBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    state.searchHistory = [];
    saveSearchHistory();
    renderSearchHistoryBar();
  });
  el.searchHistoryBar.appendChild(clearBtn);
  el.searchHistoryBar.hidden = false;
}

function renderActiveFiltersBar() {
  el.activeFiltersBar.innerHTML = "";
  let hasPills = false;

  if (state.selectedSection !== "ALL") {
    const sec = state.catalog.sections.find((s) => s.id === state.selectedSection);
    if (sec) {
      hasPills = true;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "active-pill is-section";
      btn.innerHTML = `<span>${sec.letter === "MENU" ? "MENU" : `${sec.letter} · ${sec.title}`}</span><span class="active-pill-x">&times;</span>`;
      btn.addEventListener("click", () => {
        state.selectedSection = "ALL";
        renderActiveFiltersBar();
        renderCartasTab();
        renderChipsTab();
        updateSideTabBadges();
        updateDrawerBottomTabs();
        renderResults();
      });
      el.activeFiltersBar.appendChild(btn);
    }
  }

  for (const chipId of state.activeChips) {
    const chip = BASE_QUICK_CHIPS.find((c) => c.id === chipId);
    if (!chip) continue;
    hasPills = true;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "active-pill";
    btn.innerHTML = `<span>${chip.label}</span><span class="active-pill-x">&times;</span>`;
    btn.addEventListener("click", () => {
      state.activeChips.delete(chip.id);
      renderActiveFiltersBar();
      renderChipsTab();
      updateSideTabBadges();
      updateDrawerBottomTabs();
      renderResults();
    });
    el.activeFiltersBar.appendChild(btn);
  }

  el.activeFiltersBar.hidden = !hasPills;
}

function renderCartasTab() {
  el.tabPanelCartas.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "drawer-item is-all" + (state.selectedSection === "ALL" ? " is-active" : "");
  allBtn.textContent = `Todas las cartas (${state.flatItems.length})`;
  allBtn.addEventListener("click", () => {
    state.selectedSection = "ALL";
    closeDrawer();
    renderActiveFiltersBar();
    renderCartasTab();
    renderChipsTab();
    updateSideTabBadges();
    updateDrawerBottomTabs();
    renderResults();
  });
  el.tabPanelCartas.appendChild(allBtn);

  for (const section of state.catalog.sections) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "drawer-item" + (state.selectedSection === section.id ? " is-active" : "");
    btn.innerHTML = `
      <span class="drawer-letter">${section.letter}</span>
      <span class="drawer-name">${section.letter === "MENU" ? "Menú del día" : section.title}</span>
    `;
    btn.addEventListener("click", () => {
      // Toggle: si vuelves a presionar la misma carta, regresa a Todas
      state.selectedSection = state.selectedSection === section.id ? "ALL" : section.id;
      closeDrawer();
      renderActiveFiltersBar();
      renderCartasTab();
      renderChipsTab();
      updateSideTabBadges();
      updateDrawerBottomTabs();
      renderResults();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    el.tabPanelCartas.appendChild(btn);
  }
}

function renderChipsTab() {
  el.tabPanelChips.innerHTML = "";
  for (const group of CHIP_GROUPS) {
    const groupEl = document.createElement("div");
    groupEl.className = "chip-group";

    const titleEl = document.createElement("h3");
    titleEl.className = "chip-group-title";
    titleEl.textContent = group.title;
    groupEl.appendChild(titleEl);

    const gridEl = document.createElement("div");
    gridEl.className = "chip-group-grid";

    for (const chip of group.chips) {
      const isActive = state.activeChips.has(chip.id);
      const count = getChipDisplayCount(chip);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (isActive ? " is-active" : "") + (!isActive && count === 0 ? " is-zero" : "");
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      btn.innerHTML = `<span>${chip.label}</span><span class="chip-n">${count}</span>`;
      btn.addEventListener("click", () => {
        if (state.activeChips.has(chip.id)) {
          state.activeChips.delete(chip.id);
        } else {
          state.activeChips.add(chip.id);
          recordChipUse(chip.id);
        }
        renderChipsTab();
        renderActiveFiltersBar();
        updateSideTabBadges();
        updateDrawerBottomTabs();
        updateDrawerClearButton();
        renderResults();
      });
      gridEl.appendChild(btn);
    }

    groupEl.appendChild(gridEl);
    el.tabPanelChips.appendChild(groupEl);
  }
}

function renderFrequentTab() {
  const entries = Object.entries(state.stats.items)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15);

  el.tabPanelFrecuentes.innerHTML = "";

  if (entries.length === 0) {
    const empty = document.createElement("div");
    empty.className = "drawer-empty";
    empty.textContent = "Toca cualquier plato de la lista cuando lo consultes y aquí aparecerán tus más pedidos con su precio directo.";
    el.tabPanelFrecuentes.appendChild(empty);
    return;
  }

  const byKey = new Map(state.flatItems.map((i) => [i.key, i]));
  for (const [key] of entries) {
    const item = byKey.get(key);
    if (!item) continue;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "freq-card";
    btn.innerHTML = `
      <div class="freq-left">
        <div class="freq-code">${item.displayCode} · ${item.sectionTitle}</div>
        <div class="freq-name">${item.name}</div>
      </div>
      <div class="dish-prices">${buildPriceHtml(item)}</div>
    `;
    btn.addEventListener("click", () => {
      pushSearchHistory(item.compactCode.toUpperCase());
      state.query = item.compactCode;
      state.selectedSection = "ALL";
      state.activeChips.clear();
      el.searchInput.value = item.compactCode;
      el.clearSearchBtn.hidden = false;
      state.pickedKey = item.key;
      closeDrawer();
      renderActiveFiltersBar();
      renderCartasTab();
      renderChipsTab();
      updateSideTabBadges();
      renderResults();
    });
    el.tabPanelFrecuentes.appendChild(btn);
  }
}

function updateDrawerClearButton() {
  if (state.activeDrawerTab === "chips") {
    el.drawerClearBtn.hidden = state.activeChips.size === 0;
    el.drawerClearBtn.textContent = "Quitar chips";
  } else if (state.activeDrawerTab === "cartas") {
    el.drawerClearBtn.hidden = state.selectedSection === "ALL";
    el.drawerClearBtn.textContent = "Ver todas";
  } else {
    el.drawerClearBtn.hidden = true;
  }
}

function updateDrawerBottomTabs() {
  for (const btn of document.querySelectorAll(".drawer-tab-btn")) {
    const tab = btn.dataset.tab;
    btn.classList.toggle("is-active", state.activeDrawerTab === tab);
    if (tab === "chips") {
      const c = state.activeChips.size;
      btn.textContent = c > 0 ? `Chips (${c})` : "Chips";
    } else if (tab === "cartas") {
      btn.textContent = state.selectedSection !== "ALL" ? `Cartas · ${state.selectedSection}` : "Cartas";
    }
  }
}

function openDrawerTab(tab) {
  state.activeDrawerTab = tab;
  el.drawerTitle.textContent = DRAWER_TITLES[tab];
  el.tabPanelCartas.hidden = tab !== "cartas";
  el.tabPanelChips.hidden = tab !== "chips";
  el.tabPanelFrecuentes.hidden = tab !== "frecuentes";

  updateDrawerBottomTabs();
  updateDrawerClearButton();
  el.drawerBackdrop.hidden = false;
  el.sideDrawer.hidden = false;
}

function closeDrawer() {
  state.activeDrawerTab = null;
  el.drawerBackdrop.hidden = true;
  el.sideDrawer.hidden = true;
}

function matchesQuery(item, queryTokens, compactQuery) {
  if (queryTokens.length === 0) return true;
  if (compactQuery && item.compactCode === compactQuery) return true;
  return queryTokens.every((token) => item.searchable.includes(token));
}

function countChipHits(item, activeChipTerms) {
  let hits = 0;
  for (const terms of activeChipTerms) {
    if (terms.some((term) => item.searchable.includes(term))) hits += 1;
  }
  return hits;
}

function evaluateResults(queryTokens, compactQuery, activeChipTerms) {
  const hasChips = activeChipTerms.length > 0;
  const hasSection = state.selectedSection !== "ALL";
  const hasQuery = queryTokens.length > 0;
  const isExactCode = Boolean(compactQuery && state.flatItems.some((i) => i.compactCode === compactQuery));

  // Nivel 1 (Jerarquía estricta): Carta + TODOS los Chips + Buscador (máxima reducción)
  let filtered = state.flatItems.filter((item) => {
    if (hasSection && item.sectionId !== state.selectedSection) return false;
    if (hasChips && countChipHits(item, activeChipTerms) !== activeChipTerms.length) return false;
    return matchesQuery(item, queryTokens, compactQuery);
  });

  if (filtered.length > 0) {
    if (compactQuery) {
      filtered.sort((a, b) => (a.compactCode === compactQuery ? 0 : 1) - (b.compactCode === compactQuery ? 0 : 1));
    }
    return { items: filtered, notice: null };
  }

  // Nivel 2A: Si el buscador es un código exacto (ej. A3) y quedó tapado por chips/carta -> código manda
  if (isExactCode) {
    filtered = state.flatItems.filter((item) => item.compactCode === compactQuery);
    return {
      items: filtered,
      notice: {
        text: `Código ${compactQuery.toUpperCase()} mostrado por prioridad sobre los filtros.`,
        action: "clear_filters",
        actionLabel: "Quitar filtros"
      }
    };
  }

  // Nivel 2B: Si hay texto en el buscador + carta/chips chocan -> buscador vale más que chips dentro de la carta
  if (hasQuery && hasChips && hasSection) {
    filtered = state.flatItems
      .filter((item) => item.sectionId === state.selectedSection && matchesQuery(item, queryTokens, compactQuery))
      .sort((a, b) => countChipHits(b, activeChipTerms) - countChipHits(a, activeChipTerms));

    if (filtered.length > 0) {
      return {
        items: filtered,
        notice: {
          text: `Buscador "${state.query.trim()}" mostrado sobre los chips activos.`,
          action: "clear_chips",
          actionLabel: "Quitar chips"
        }
      };
    }
  }

  // Nivel 2C: Si hay texto en el buscador -> buscar en toda la carta (ordenado por coincidencia con chips activos)
  if (hasQuery && (hasChips || hasSection)) {
    filtered = state.flatItems
      .filter((item) => matchesQuery(item, queryTokens, compactQuery))
      .sort((a, b) => countChipHits(b, activeChipTerms) - countChipHits(a, activeChipTerms));

    if (filtered.length > 0) {
      return {
        items: filtered,
        notice: {
          text: `Buscador "${state.query.trim()}" encontrado en toda la carta.`,
          action: hasChips && !hasSection ? "clear_chips" : "clear_filters",
          actionLabel: hasChips && !hasSection ? "Quitar chips" : "Quitar filtros"
        }
      };
    }
  }

  // Nivel 3: Solo chips + carta sin texto, y en esa carta no hay -> mostrar chips en todas las cartas
  if (!hasQuery && hasChips && hasSection) {
    filtered = state.flatItems.filter(
      (item) => countChipHits(item, activeChipTerms) === activeChipTerms.length
    );
    if (filtered.length > 0) {
      return {
        items: filtered,
        notice: {
          text: "No hay coincidencias en esta carta; mostrando en todas.",
          action: "clear_section",
          actionLabel: "Ver todas"
        }
      };
    }
  }

  return { items: [], notice: null };
}

function buildPriceHtml(item) {
  if (item.priceMode === "dual") {
    const menuBadge = `<span class="price-pill price-menu"><span class="price-label">Menú</span> ${formatPrice(item.menu)}</span>`;
    const cartaBadge = item.carta !== null
      ? `<span class="price-pill price-carta"><span class="price-label">Carta</span> ${formatPrice(item.carta)}</span>`
      : "";
    return menuBadge + cartaBadge;
  }
  if (item.priceMode === "menu_only") {
    return `<span class="price-pill price-menu"><span class="price-label">Menú</span> ${formatPrice(item.menu)}</span>`;
  }
  return `<span class="price-pill price-single">${formatPrice(item.price)}</span>`;
}

function renderHierarchyNotice(notice) {
  el.hierarchyNotice.innerHTML = "";
  if (!notice) {
    el.hierarchyNotice.hidden = true;
    return;
  }

  const span = document.createElement("span");
  span.textContent = notice.text;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = notice.actionLabel;
  btn.addEventListener("click", () => {
    if (notice.action === "clear_chips") {
      state.activeChips.clear();
      renderChipsTab();
    } else if (notice.action === "clear_section") {
      state.selectedSection = "ALL";
      renderCartasTab();
      renderChipsTab();
    } else {
      state.selectedSection = "ALL";
      state.activeChips.clear();
      renderCartasTab();
      renderChipsTab();
    }
    renderActiveFiltersBar();
    updateSideTabBadges();
    updateDrawerBottomTabs();
    renderResults();
  });

  el.hierarchyNotice.appendChild(span);
  el.hierarchyNotice.appendChild(btn);
  el.hierarchyNotice.hidden = false;
}

function renderResults() {
  const normQuery = normalizeText(state.query);
  const queryTokens = normQuery ? normQuery.split(" ").filter(Boolean) : [];
  const compactQuery = normQuery.replace(/\s+/g, "");
  const activeChipTerms = [];
  for (const chipId of state.activeChips) {
    const chip = BASE_QUICK_CHIPS.find((c) => c.id === chipId);
    if (chip) activeChipTerms.push(chip.terms);
  }

  const hasFilters = queryTokens.length > 0 || state.selectedSection !== "ALL" || state.activeChips.size > 0;
  el.resetFiltersBtn.hidden = !hasFilters;
  el.fabReset.hidden = !hasFilters;

  const { items: filtered, notice } = evaluateResults(queryTokens, compactQuery, activeChipTerms);
  renderHierarchyNotice(notice);

  el.resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "plato" : "platos"}`;
  if (el.drawerDoneBtn) {
    el.drawerDoneBtn.textContent = hasFilters ? `Ver (${filtered.length})` : "Listo";
  }
  el.resultsContainer.innerHTML = "";

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = `<strong>Sin resultados</strong>Prueba quitando un chip o cambiando de carta.`;
    el.resultsContainer.appendChild(empty);
    return;
  }

  const groups = new Map();
  for (const item of filtered) {
    if (!groups.has(item.sectionId)) {
      groups.set(item.sectionId, {
        letter: item.sectionLetter,
        title: item.sectionTitle,
        note: item.sectionNote,
        items: []
      });
    }
    groups.get(item.sectionId).items.push(item);
  }

  const frag = document.createDocumentFragment();
  for (const group of groups.values()) {
    const sectionEl = document.createElement("section");
    sectionEl.className = "section-block";

    const headerEl = document.createElement("div");
    headerEl.className = "section-header";
    headerEl.innerHTML = `
      <div class="section-title-wrap">
        <span class="section-letter">${group.letter}</span>
        <h2 class="section-title">${group.title}</h2>
      </div>
      ${group.note ? `<span class="section-note">${group.note}</span>` : ""}
    `;
    sectionEl.appendChild(headerEl);

    for (const item of group.items) {
      const card = document.createElement("article");
      card.className = "dish-card" + (state.pickedKey === item.key ? " is-picked" : "");
      card.tabIndex = 0;

      const detailsHtml = item.details
        ? `<ul class="combo-details">${item.details.map((d) => `<li>${d}</li>`).join("")}</ul>`
        : "";

      card.innerHTML = `
        <div class="dish-left">
          <span class="dish-code">${item.displayCode}</span>
          <div class="dish-info">
            <div class="dish-name">${item.name}</div>
            ${detailsHtml}
          </div>
        </div>
        <div class="dish-prices">${buildPriceHtml(item)}</div>
      `;

      card.addEventListener("click", () => {
        if (state.query.trim().length >= 2) {
          pushSearchHistory(state.query);
        }
        state.pickedKey = state.pickedKey === item.key ? null : item.key;
        recordItemUse(item.key);
        renderResults();
      });
      sectionEl.appendChild(card);
    }

    frag.appendChild(sectionEl);
  }
  el.resultsContainer.appendChild(frag);
}

function resetAllFilters() {
  if (state.query.trim().length >= 2) {
    pushSearchHistory(state.query);
  }
  state.query = "";
  state.selectedSection = "ALL";
  state.activeChips.clear();
  state.pickedKey = null;
  el.searchInput.value = "";
  el.clearSearchBtn.hidden = true;
  renderSearchHistoryBar();
  renderActiveFiltersBar();
  renderCartasTab();
  renderChipsTab();
  updateSideTabBadges();
  updateDrawerClearButton();
  renderResults();
}

function openApp(catalog) {
  prepareCatalog(catalog);
  el.passwordInput.blur();
  el.lockScreen.hidden = true;
  el.appShell.hidden = false;
  el.statusBadge.textContent = `${state.flatItems.length} · Offline`;
  renderActiveFiltersBar();
  renderCartasTab();
  renderChipsTab();
  renderFrequentTab();
  updateSideTabBadges();
  renderResults();
  window.scrollTo(0, 0);
}

function showLockScreen() {
  el.appShell.hidden = true;
  el.lockScreen.hidden = false;
  el.passwordInput.value = "";
  el.lockError.hidden = true;
}

function setupPwaInstall() {
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  if (!isStandalone) {
    el.installHelpBtn.hidden = false;
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    state.deferredInstallPrompt = event;
    el.installBtn.hidden = false;
    el.installHelpBtn.hidden = true;
  });

  window.addEventListener("appinstalled", () => {
    state.deferredInstallPrompt = null;
    el.installBtn.hidden = true;
    el.installHelpBtn.hidden = true;
    el.installHelpPanel.hidden = true;
  });

  el.installBtn.addEventListener("click", async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    el.installBtn.hidden = true;
  });

  el.installHelpBtn.addEventListener("click", () => {
    el.installHelpPanel.hidden = !el.installHelpPanel.hidden;
  });

  el.closeInstallHelp.addEventListener("click", () => {
    el.installHelpPanel.hidden = true;
  });
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  let refreshing = false;
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || refreshing) return;
    refreshing = true;
    window.location.reload();
  });
  navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {});
}

function bindEvents() {
  el.togglePassBtn.addEventListener("click", () => {
    const isPass = el.passwordInput.type === "password";
    el.passwordInput.type = isPass ? "text" : "password";
    el.togglePassBtn.textContent = isPass ? "Ocultar" : "Ver";
  });

  el.unlockForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    el.lockError.hidden = true;
    el.unlockBtn.disabled = true;
    el.unlockBtn.textContent = "Abriendo...";

    try {
      const response = await fetch(ENCRYPTED_URL);
      if (!response.ok) throw new Error("No se encontró el archivo de la carta.");
      const payload = await response.json();
      const catalog = await decryptCatalog(payload, el.passwordInput.value);
      if (el.rememberCheck.checked) {
        localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(catalog));
      }
      openApp(catalog);
    } catch (err) {
      el.lockError.textContent =
        err.name === "OperationError"
          ? "Contraseña incorrecta."
          : err.message || "Error al abrir la carta.";
      el.lockError.hidden = false;
    } finally {
      el.unlockBtn.disabled = false;
      el.unlockBtn.textContent = "Entrar";
    }
  });

  el.lockBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_DATA_KEY);
    showLockScreen();
  });

  el.closeDesktopNotice.addEventListener("click", () => {
    el.desktopNotice.hidden = true;
  });

  el.searchInput.addEventListener("focus", () => {
    state.searchFocused = true;
    renderSearchHistoryBar();
  });

  el.searchInput.addEventListener("blur", () => {
    setTimeout(() => {
      state.searchFocused = false;
      renderSearchHistoryBar();
    }, 150);
  });

  el.searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      pushSearchHistory(el.searchInput.value);
      el.searchInput.blur();
    }
  });

  el.searchInput.addEventListener("input", () => {
    state.query = el.searchInput.value;
    el.clearSearchBtn.hidden = state.query.length === 0;
    renderSearchHistoryBar();
    scheduleSearchHistorySave(state.query);
    renderResults();
  });

  el.clearSearchBtn.addEventListener("click", () => {
    if (state.query.trim().length >= 2) {
      pushSearchHistory(state.query);
    }
    state.query = "";
    el.searchInput.value = "";
    el.clearSearchBtn.hidden = true;
    state.searchFocused = true;
    el.searchInput.focus();
    renderSearchHistoryBar();
    renderResults();
  });

  for (const btn of el.sideTabs.querySelectorAll(".dock-btn")) {
    btn.addEventListener("click", () => openDrawerTab(btn.dataset.tab));
  }

  for (const tabBtn of document.querySelectorAll(".drawer-tab-btn")) {
    tabBtn.addEventListener("click", () => {
      const targetTab = tabBtn.dataset.tab;
      if (state.activeDrawerTab === targetTab) {
        closeDrawer();
      } else {
        openDrawerTab(targetTab);
      }
    });
  }

  el.drawerClearBtn.addEventListener("click", () => {
    if (state.activeDrawerTab === "chips") {
      state.activeChips.clear();
      renderChipsTab();
    } else if (state.activeDrawerTab === "cartas") {
      state.selectedSection = "ALL";
      renderCartasTab();
    }
    renderActiveFiltersBar();
    updateSideTabBadges();
    updateDrawerBottomTabs();
    updateDrawerClearButton();
    renderResults();
  });

  el.closeDrawerBtn.addEventListener("click", closeDrawer);
  el.drawerDoneBtn.addEventListener("click", closeDrawer);
  el.drawerBackdrop.addEventListener("click", closeDrawer);

  el.resetFiltersBtn.addEventListener("click", resetAllFilters);
  el.fabReset.addEventListener("click", resetAllFilters);

  window.addEventListener("resize", checkCoarseViewport);
}

function init() {
  checkCoarseViewport();
  registerServiceWorker();
  setupPwaInstall();
  bindEvents();

  try {
    const cached = localStorage.getItem(STORAGE_DATA_KEY);
    if (cached) {
      openApp(JSON.parse(cached));
      return;
    }
  } catch (_) {}

  showLockScreen();
}

init();
