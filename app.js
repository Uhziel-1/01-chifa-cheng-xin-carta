const STORAGE_DATA_KEY = "ccx_carta_data_v1";
const STORAGE_STATS_KEY = "ccx_usage_stats_v1";
const ENCRYPTED_URL = "./data/carta.enc.json";

const BASE_QUICK_CHIPS = [
  { id: "pollo", label: "Pollo", terms: ["pollo", "polllo"] },
  { id: "carne", label: "Carne", terms: ["carne"] },
  { id: "chancho", label: "Chancho", terms: ["chancho"] },
  { id: "langostino", label: "Langostino", terms: ["langostino", "langostinos"] },
  { id: "marisco", label: "Mariscos", terms: ["marisco", "mariscos"] },
  { id: "champinon", label: "Champiñón", terms: ["champinon", "champinones", "chanpinon"] },
  { id: "molleja", label: "Molleja", terms: ["molleja"] },
  { id: "salchicha", label: "Salchicha", terms: ["salchicha"] },
  { id: "trozo", label: "Trozo", terms: ["trozo"] },
  { id: "especial", label: "Especial", terms: ["especial"] },
  { id: "tamarindo", label: "Tamarindo", terms: ["tamarindo"] },
  { id: "ajo", label: "Al ajo", terms: ["ajo"] },
  { id: "verdura", label: "Verdura", terms: ["verdura", "verduras"] },
  { id: "wantan", label: "Wantan", terms: ["wantan", "wanatn"] },
  { id: "tipakay", label: "Tipakay", terms: ["tipakay"] },
  { id: "chijaukay", label: "Chijaukay", terms: ["chijaukay"] },
  { id: "limonkay", label: "Limonkay", terms: ["limonkay"] },
  { id: "5sabores", label: "5 Sabores", terms: ["cinco sabores", "5 sabores"] },
  { id: "enrollado", label: "Enrollado", terms: ["enrollado", "enrrollado", "emrrollado"] },
  { id: "taypa", label: "Taypa", terms: ["taypa"] },
  { id: "fansi", label: "Fansi", terms: ["fansi"] }
];

const state = {
  catalog: null,
  flatItems: [],
  query: "",
  selectedSection: "ALL",
  activeChips: new Set(),
  chipsVisible: true,
  pickedKey: null,
  stats: loadStats(),
  deferredInstallPrompt: null
};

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
  openDrawerBtn: document.getElementById("openDrawerBtn"),
  activeSectionLabel: document.getElementById("activeSectionLabel"),
  sideCartasTab: document.getElementById("sideCartasTab"),
  drawerBackdrop: document.getElementById("drawerBackdrop"),
  cartasDrawer: document.getElementById("cartasDrawer"),
  closeDrawerBtn: document.getElementById("closeDrawerBtn"),
  drawerGrid: document.getElementById("drawerGrid"),
  chipsPanel: document.getElementById("chipsPanel"),
  toggleChipsBtn: document.getElementById("toggleChipsBtn"),
  quickChipsRow: document.getElementById("quickChipsRow"),
  frequentRow: document.getElementById("frequentRow"),
  resultCount: document.getElementById("resultCount"),
  resetFiltersBtn: document.getElementById("resetFiltersBtn"),
  resultsContainer: document.getElementById("resultsContainer"),
  fabReset: document.getElementById("fabReset")
};

function checkCoarseViewport() {
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  const wide = isTouch && window.innerWidth >= 750;
  document.documentElement.classList.toggle("wide-coarse", wide);
  if (wide && el.desktopNotice) {
    el.desktopNotice.hidden = false;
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

function recordChipUse(chipId) {
  state.stats.chips[chipId] = (state.stats.chips[chipId] || 0) + 1;
  saveStats();
}

function recordItemUse(itemKey) {
  state.stats.items[itemKey] = (state.stats.items[itemKey] || 0) + 1;
  saveStats();
  renderFrequentBar();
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

function getOrderedQuickChips() {
  return [...BASE_QUICK_CHIPS].sort((a, b) => {
    const activeDiff = (state.activeChips.has(b.id) ? 1 : 0) - (state.activeChips.has(a.id) ? 1 : 0);
    if (activeDiff !== 0) return activeDiff;
    return (state.stats.chips[b.id] || 0) - (state.stats.chips[a.id] || 0);
  });
}

function renderQuickChips() {
  const chips = getOrderedQuickChips();
  el.quickChipsRow.innerHTML = "";
  for (const chip of chips) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (state.activeChips.has(chip.id) ? " is-active" : "");
    btn.textContent = chip.label;
    btn.setAttribute("aria-pressed", state.activeChips.has(chip.id) ? "true" : "false");
    btn.addEventListener("click", () => {
      if (state.activeChips.has(chip.id)) {
        state.activeChips.delete(chip.id);
      } else {
        state.activeChips.add(chip.id);
        recordChipUse(chip.id);
      }
      renderQuickChips();
      renderResults();
    });
    el.quickChipsRow.appendChild(btn);
  }
}

function updateSectionTriggerLabel() {
  if (state.selectedSection === "ALL") {
    el.activeSectionLabel.textContent = "Cartas A–T";
    el.openDrawerBtn.classList.remove("has-section");
    return;
  }
  const sec = state.catalog.sections.find((s) => s.id === state.selectedSection);
  el.activeSectionLabel.textContent = sec ? `Carta ${sec.letter}` : "Cartas A–T";
  el.openDrawerBtn.classList.add("has-section");
}

function renderDrawerGrid() {
  el.drawerGrid.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "drawer-item is-all" + (state.selectedSection === "ALL" ? " is-active" : "");
  allBtn.textContent = "Ver todas las cartas (311 platos)";
  allBtn.addEventListener("click", () => {
    state.selectedSection = "ALL";
    closeDrawer();
    updateSectionTriggerLabel();
    renderDrawerGrid();
    renderResults();
  });
  el.drawerGrid.appendChild(allBtn);

  for (const section of state.catalog.sections) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "drawer-item" + (state.selectedSection === section.id ? " is-active" : "");
    btn.innerHTML = `
      <span class="drawer-letter">${section.letter}</span>
      <span class="drawer-name">${section.letter === "MENU" ? "Menú del día" : section.title}</span>
    `;
    btn.addEventListener("click", () => {
      state.selectedSection = section.id;
      closeDrawer();
      updateSectionTriggerLabel();
      renderDrawerGrid();
      renderResults();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    el.drawerGrid.appendChild(btn);
  }
}

function openDrawer() {
  el.drawerBackdrop.hidden = false;
  el.cartasDrawer.hidden = false;
  el.openDrawerBtn.setAttribute("aria-expanded", "true");
}

function closeDrawer() {
  el.drawerBackdrop.hidden = true;
  el.cartasDrawer.hidden = true;
  el.openDrawerBtn.setAttribute("aria-expanded", "false");
}

function renderFrequentBar() {
  const entries = Object.entries(state.stats.items)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (entries.length === 0) {
    el.frequentRow.hidden = true;
    el.frequentRow.innerHTML = "";
    return;
  }

  const byKey = new Map(state.flatItems.map((i) => [i.key, i]));
  el.frequentRow.innerHTML = "";
  const label = document.createElement("span");
  label.className = "frequent-label";
  label.textContent = "Frecuentes:";
  el.frequentRow.appendChild(label);

  for (const [key] of entries) {
    const item = byKey.get(key);
    if (!item) continue;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip chip-freq";
    btn.textContent = `${item.compactCode.toUpperCase()} · ${item.name}`;
    btn.addEventListener("click", () => {
      state.query = item.compactCode;
      state.selectedSection = "ALL";
      state.activeChips.clear();
      el.searchInput.value = item.compactCode;
      el.clearSearchBtn.hidden = false;
      state.pickedKey = item.key;
      updateSectionTriggerLabel();
      renderDrawerGrid();
      renderQuickChips();
      renderResults();
    });
    el.frequentRow.appendChild(btn);
  }
  el.frequentRow.hidden = false;
}

function matchesItem(item, queryTokens, compactQuery, activeChipTerms) {
  if (state.selectedSection !== "ALL" && item.sectionId !== state.selectedSection) {
    return false;
  }

  for (const terms of activeChipTerms) {
    const hitChip = terms.some((term) => item.searchable.includes(term));
    if (!hitChip) return false;
  }

  if (queryTokens.length === 0) return true;

  if (compactQuery && item.compactCode === compactQuery) {
    return true;
  }

  return queryTokens.every((token) => item.searchable.includes(token));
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

  const filtered = state.flatItems.filter((item) =>
    matchesItem(item, queryTokens, compactQuery, activeChipTerms)
  );

  if (compactQuery) {
    filtered.sort((a, b) => {
      const aExact = a.compactCode === compactQuery ? 0 : 1;
      const bExact = b.compactCode === compactQuery ? 0 : 1;
      return aExact - bExact;
    });
  }

  el.resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "plato" : "platos"}`;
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
  state.query = "";
  state.selectedSection = "ALL";
  state.activeChips.clear();
  state.pickedKey = null;
  el.searchInput.value = "";
  el.clearSearchBtn.hidden = true;
  updateSectionTriggerLabel();
  renderDrawerGrid();
  renderQuickChips();
  renderResults();
}

function openApp(catalog) {
  prepareCatalog(catalog);
  el.passwordInput.blur();
  el.lockScreen.hidden = true;
  el.appShell.hidden = false;
  el.statusBadge.textContent = `${state.flatItems.length} · Offline`;
  updateSectionTriggerLabel();
  renderQuickChips();
  renderDrawerGrid();
  renderFrequentBar();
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
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {});
  }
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

  el.searchInput.addEventListener("input", () => {
    state.query = el.searchInput.value;
    el.clearSearchBtn.hidden = state.query.length === 0;
    renderResults();
  });

  el.clearSearchBtn.addEventListener("click", () => {
    state.query = "";
    el.searchInput.value = "";
    el.clearSearchBtn.hidden = true;
    el.searchInput.focus();
    renderResults();
  });

  el.toggleChipsBtn.addEventListener("click", () => {
    state.chipsVisible = !state.chipsVisible;
    el.chipsPanel.hidden = !state.chipsVisible;
    el.toggleChipsBtn.textContent = state.chipsVisible ? "Ocultar chips" : "Ver chips";
  });

  el.openDrawerBtn.addEventListener("click", openDrawer);
  el.sideCartasTab.addEventListener("click", openDrawer);
  el.closeDrawerBtn.addEventListener("click", closeDrawer);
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
