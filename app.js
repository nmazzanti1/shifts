import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  getFirestore,
  doc,
  onSnapshot,
  setDoc
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyCkArZpQE9lWLX3jmCTg5Y6sw4TSbH84BU",
  authDomain: "shifts-354c4.firebaseapp.com",
  projectId: "shifts-354c4",
  storageBucket: "shifts-354c4.firebasestorage.app",
  messagingSenderId: "356576354844",
  appId: "1:356576354844:web:d9e473b76baee95396f5d9"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

const STORAGE_KEY = 'shiftflow_dkk_v1';
const IDB_NAME = 'shiftflow_dkk_db';
const IDB_VERSION = 1;
const IDB_STORE = 'app_state';
const IDB_STATE_KEY = 'current';
const IDB_HANDLE_KEY = 'auto_file_handle';
const EUR_RATE = 7.47; // 1 EUR = 7,47 DKK

  const DASHBOARD_PANELS = [
    { id: 'kpiHours', label: 'Ore totali lavorate', shortLabel: 'Ore totali' },
    { id: 'kpiGross', label: 'Guadagno lordo', shortLabel: 'Guadagno lordo' },
    { id: 'kpiNet', label: 'Netto stimato', shortLabel: 'Netto stimato' },
    { id: 'kpiRate', label: 'Tariffa media oraria', shortLabel: 'Tariffa media' },
    { id: 'goal', label: 'Obiettivo mensile', shortLabel: 'Obiettivo mensile' },
    { id: 'trendChart', label: 'Andamento guadagni e ore', shortLabel: 'Andamento' },
    { id: 'employerShiftsChart', label: 'Turni per posto di lavoro', shortLabel: 'Turni per posto' },
    { id: 'employerDonuts', label: 'Divisione per posto di lavoro', shortLabel: 'Divisione locali' }
  ];

  const DEFAULT_VISIBLE_PANELS = {
    kpiHours: true,
    kpiGross: true,
    kpiNet: true,
    kpiRate: true,
    goal: true,
    trendChart: true,
    employerShiftsChart: true,
    employerDonuts: true
  };

  const DEFAULT_PRESETS = [
    { id: 'preset_1', label: '09-17', startTime: '09:00', endTime: '17:00' },
    { id: 'preset_2', label: '17-23', startTime: '17:00', endTime: '23:00' },
    { id: 'preset_3', label: '18-01', startTime: '18:00', endTime: '01:00' }
  ];

  const DEFAULT_EMPLOYERS = [
    { id: 'nexus', name: 'Nexus', hourlyRate: 138, color: '#2563EB' },
    { id: 'italgastro', name: 'Italgastro', hourlyRate: 140, color: '#EA580C' }
  ];

  const DEFAULT_EXPENSE_CATEGORIES = [
    { id: 'cat_housing', name: 'Housing', color: '#2563EB' },
    { id: 'cat_groceries', name: 'Groceries', color: '#10B981' },
    { id: 'cat_transport', name: 'Transport', color: '#F59E0B' },
    { id: 'cat_dining', name: 'Dining & Coffee', color: '#EC4899' },
    { id: 'cat_utilities', name: 'Utilities', color: '#8B5CF6' },
    { id: 'cat_leisure', name: 'Leisure', color: '#06B6D4' },
    { id: 'cat_other', name: 'Other', color: '#64748B' }
  ];

  const DEFAULT_SETTINGS = {
    currency: 'DKK',
    taxRate: 38,
    goalType: 'net',
    goalNetAmount: 12000,
    goalHours: 120,
    theme: 'light',
    visiblePanels: { ...DEFAULT_VISIBLE_PANELS }
  };

  const MONTH_NAMES_IT = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
  ];

  const MONTH_SHORT_IT = [
    'Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu',
    'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'
  ];

  const WEEKDAY_SHORT_IT = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];

  // =========================================================================
  // Date & Formatting Utilities
  // =========================================================================

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseISODate(iso) {
    const [y, m, d] = String(iso).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }

  function addDays(date, days) {
    const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    copy.setDate(copy.getDate() + days);
    return copy;
  }

  function getMondayOfWeek(date) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return d;
  }

  function getISOWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }

  function formatNumberIT(num, decimals = 2) {
    const safe = Number.isFinite(num) ? num : 0;
    return safe.toLocaleString('it-IT', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function isDkkCurrency() {
    return String(state.settings.currency || 'DKK').trim().toUpperCase() === 'DKK';
  }

  function formatCurrency(num, currency) {
    return `${formatNumberIT(num, 2)} ${currency || state.settings.currency}`;
  }

  function dkkToEur(dkkAmount) {
    const safe = Number.isFinite(dkkAmount) ? dkkAmount : 0;
    return safe / EUR_RATE;
  }

  function formatEur(dkkAmount, decimals = 2) {
    if (!isDkkCurrency()) return '';
    return `≈ ${formatNumberIT(dkkToEur(dkkAmount), decimals)} €`;
  }

  function formatEurRate(dkkRate) {
    if (!isDkkCurrency()) return '';
    return `≈ ${formatNumberIT(dkkToEur(dkkRate), 2)} €/h`;
  }

  function formatHours(hours) {
    return `${formatNumberIT(hours, 2)} h`;
  }

  function formatDateDisplay(iso) {
    const d = parseISODate(iso);
    const wd = WEEKDAY_SHORT_IT[d.getDay()];
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return { weekday: wd, dateStr: `${dd}/${mm}/${yyyy}` };
  }

  function generateId(prefix) {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return `${prefix}_${window.crypto.randomUUID().slice(0, 8)}`;
    }
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function buildSampleShiftsForCurrentMonth() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d1 = toISODate(new Date(y, m, 1));
    const d2 = toISODate(new Date(y, m, 2));
    const d3 = toISODate(new Date(y, m, 3));

    return [
      {
        id: 'sample_1',
        date: d1,
        startTime: '09:00',
        endTime: '17:00',
        employerId: 'nexus',
        baseRateSnapshot: 138,
        notes: 'Turno di apertura (esempio)',
        isSample: true
      },
      {
        id: 'sample_2',
        date: d2,
        startTime: '17:00',
        endTime: '23:00',
        employerId: 'italgastro',
        baseRateSnapshot: 140,
        notes: 'Servizio cena e chiusura sala (esempio)',
        isSample: true
      },
      {
        id: 'sample_3',
        date: d3,
        startTime: '18:00',
        endTime: '01:00',
        employerId: 'nexus',
        baseRateSnapshot: 138,
        notes: 'Chiusura serale dopo mezzanotte (esempio)',
        isSample: true
      }
    ];
  }

  // =========================================================================
  // Application State & Persistence
  // =========================================================================

  let state = {
    settings: { ...DEFAULT_SETTINGS, visiblePanels: { ...DEFAULT_VISIBLE_PANELS } },
    employers: [],
    presets: [],
    shifts: [],
    expenseCategories: [],
    expenses: [],
    uiState: null,
    draft: null,
    updatedAt: 0
  };

  let currentUser = null;
  let unsubscribeSnapshot = null;
  let authMode = 'login'; // 'login' | 'register'
  let pendingMigrationData = null;
  let lastClientWriteId = '';
  let autoFileHandle = null;
  let idbPromise = null;

  const ui = {
    activeView: 'home', // 'home' | 'dashboard' | 'expenses'
    lastShiftsView: 'home', // 'home' | 'dashboard'
    periodType: 'month', // 'week' | 'month' | 'year' | 'all'
    anchorDate: new Date(),
    employerFilter: 'all',
    searchQuery: '',
    sortKey: 'date', // 'date' | 'employer' | 'hours' | 'gross' | 'net'
    sortDir: 'desc',
    granularity: 'week', // 'day' | 'week' | 'month'
    shiftsGranularity: 'week', // 'day' | 'week' | 'month'
    editingId: null,
    expenseMonthDate: new Date(),
    expenseCategoryFilter: 'all',
    expenseGranularity: 'day', // 'day' | 'week' | 'month'
    editingExpenseId: null
  };

  let trendHitItems = [];
  let employerShiftsHitItems = [];
  let employerHoursSlices = [];
  let employerPaySlices = [];
  let hoveredTrendIndex = -1;
  let hoveredEmployerShiftsIndex = -1;
  let hoveredEmployerHoursSlice = -1;
  let hoveredEmployerPaySlice = -1;
  let expenseDonutSlices = [];
  let hoveredExpenseDonutSlice = -1;
  let expenseTimeHitItems = [];
  let hoveredExpenseTimeIndex = -1;

  function normalizeVisiblePanels(rawPanels) {
    const out = { ...DEFAULT_VISIBLE_PANELS };
    if (rawPanels && typeof rawPanels === 'object') {
      for (const p of DASHBOARD_PANELS) {
        if (typeof rawPanels[p.id] === 'boolean') {
          out[p.id] = rawPanels[p.id];
        }
      }
    }
    return out;
  }

  function openIDB() {
    if (idbPromise) return idbPromise;
    if (!window.indexedDB) return Promise.resolve(null);
    idbPromise = new Promise((resolve) => {
      try {
        const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return idbPromise;
  }

  function idbGet(key) {
    return openIDB().then((db) => {
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const req = tx.objectStore(IDB_STORE).get(key);
          req.onsuccess = () => resolve(req.result ?? null);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
    });
  }

  function idbSet(key, value) {
    return openIDB().then((db) => {
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(value, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    });
  }

  function captureUiState() {
    return {
      activeView: ui.activeView,
      lastShiftsView: ui.lastShiftsView,
      periodType: ui.periodType,
      anchorDateISO: toISODate(ui.anchorDate),
      employerFilter: ui.employerFilter,
      searchQuery: ui.searchQuery,
      sortKey: ui.sortKey,
      sortDir: ui.sortDir,
      granularity: ui.granularity,
      shiftsGranularity: ui.shiftsGranularity,
      expenseCategoryFilter: ui.expenseCategoryFilter,
      expenseGranularity: ui.expenseGranularity
    };
  }

  function applyUiState(savedUi) {
    if (!savedUi || typeof savedUi !== 'object') return;
    if (savedUi.lastShiftsView === 'dashboard' || savedUi.lastShiftsView === 'home') {
      ui.lastShiftsView = savedUi.lastShiftsView;
    }
    if (['home', 'dashboard', 'expenses'].includes(savedUi.activeView)) {
      ui.activeView = savedUi.activeView;
      if (savedUi.activeView === 'home' || savedUi.activeView === 'dashboard') {
        ui.lastShiftsView = savedUi.activeView;
      }
    } else {
      ui.activeView = 'home';
    }
    if (['week', 'month', 'year', 'all'].includes(savedUi.periodType)) {
      ui.periodType = savedUi.periodType;
    }
    if (typeof savedUi.anchorDateISO === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(savedUi.anchorDateISO)) {
      ui.anchorDate = parseISODate(savedUi.anchorDateISO);
    }
    if (typeof savedUi.employerFilter === 'string') {
      ui.employerFilter = savedUi.employerFilter;
    }
    if (typeof savedUi.searchQuery === 'string') {
      ui.searchQuery = savedUi.searchQuery;
      if (els.searchInput) els.searchInput.value = ui.searchQuery;
    }
    if (['date', 'employer', 'hours', 'gross', 'net'].includes(savedUi.sortKey)) {
      ui.sortKey = savedUi.sortKey;
    }
    if (savedUi.sortDir === 'asc' || savedUi.sortDir === 'desc') {
      ui.sortDir = savedUi.sortDir;
    }
    if (['day', 'week', 'month'].includes(savedUi.granularity)) {
      ui.granularity = savedUi.granularity;
    }
    if (['day', 'week', 'month'].includes(savedUi.shiftsGranularity)) {
      ui.shiftsGranularity = savedUi.shiftsGranularity;
    }
    if (typeof savedUi.expenseCategoryFilter === 'string') {
      ui.expenseCategoryFilter = savedUi.expenseCategoryFilter;
    }
    if (['day', 'week', 'month'].includes(savedUi.expenseGranularity)) {
      ui.expenseGranularity = savedUi.expenseGranularity;
    }
  }

  function normalizePreset(p) {
    const start = /^\d{2}:\d{2}$/.test(String(p.startTime || '')) ? String(p.startTime) : '09:00';
    const end = /^\d{2}:\d{2}$/.test(String(p.endTime || '')) ? String(p.endTime) : '17:00';
    const fallbackLabel = `${start.slice(0, 2)}-${end.slice(0, 2)}`;
    return {
      id: String(p.id || generateId('preset')),
      label: String(p.label || '').trim() || fallbackLabel,
      startTime: start,
      endTime: end
    };
  }

  function applyParsedPayload(parsed) {
    const rawSettings = parsed.settings || {};
    state.settings = {
      currency: String(rawSettings.currency || DEFAULT_SETTINGS.currency),
      taxRate: Number.isFinite(Number(rawSettings.taxRate)) ? Number(rawSettings.taxRate) : DEFAULT_SETTINGS.taxRate,
      goalType: rawSettings.goalType === 'hours' ? 'hours' : 'net',
      goalNetAmount: Number(rawSettings.goalNetAmount) || DEFAULT_SETTINGS.goalNetAmount,
      goalHours: Number(rawSettings.goalHours) || DEFAULT_SETTINGS.goalHours,
      theme: rawSettings.theme === 'dark' ? 'dark' : 'light',
      visiblePanels: normalizeVisiblePanels(rawSettings.visiblePanels)
    };
    state.employers = Array.isArray(parsed.employers) && parsed.employers.length > 0
      ? parsed.employers.map(normalizeEmployer)
      : DEFAULT_EMPLOYERS.map((e) => ({ ...e }));
    state.presets = Array.isArray(parsed.presets)
      ? parsed.presets.map(normalizePreset)
      : DEFAULT_PRESETS.map((p) => ({ ...p }));
    state.shifts = Array.isArray(parsed.shifts)
      ? parsed.shifts.map(normalizeShift)
      : [];
    state.expenseCategories = Array.isArray(parsed.expenseCategories) && parsed.expenseCategories.length > 0
      ? parsed.expenseCategories.map(normalizeExpenseCategory)
      : DEFAULT_EXPENSE_CATEGORIES.map((c) => ({ ...c }));
    state.expenses = Array.isArray(parsed.expenses)
      ? parsed.expenses.map(normalizeExpense)
      : [];
    state.uiState = parsed.uiState || null;
    state.draft = parsed.draft && typeof parsed.draft === 'object' ? parsed.draft : null;
    state.updatedAt = Number(parsed.updatedAt) || Date.now();
    applyUiState(state.uiState);
  }

  function resetInMemoryState() {
    state = {
      settings: { ...DEFAULT_SETTINGS, visiblePanels: { ...DEFAULT_VISIBLE_PANELS } },
      employers: DEFAULT_EMPLOYERS.map((e) => ({ ...e })),
      presets: DEFAULT_PRESETS.map((p) => ({ ...p })),
      shifts: [],
      expenseCategories: DEFAULT_EXPENSE_CATEGORIES.map((c) => ({ ...c })),
      expenses: [],
      uiState: captureUiState(),
      draft: null,
      updatedAt: 0
    };
  }

  function loadUserLocalUiAndCache(uid) {
    // Restore per-user local cache & UI/draft state immediately if present
    try {
      const cachedRaw = localStorage.getItem(`shiftflow_cache_${uid}`);
      if (cachedRaw) {
        applyParsedPayload(JSON.parse(cachedRaw));
      } else {
        resetInMemoryState();
      }
    } catch (_) {
      resetInMemoryState();
    }

    try {
      const uiRaw = localStorage.getItem(`shiftflow_ui_${uid}`);
      if (uiRaw) {
        const parsedUi = JSON.parse(uiRaw);
        if (parsedUi.uiState) applyUiState(parsedUi.uiState);
        state.draft = parsedUi.draft && typeof parsedUi.draft === 'object' ? parsedUi.draft : null;
      }
    } catch (_) {
      // Ignore
    }
  }

  function normalizeEmployer(emp) {
    return {
      id: String(emp.id || generateId('emp')),
      name: String(emp.name || 'Datore').trim(),
      hourlyRate: Math.max(0, Number(emp.hourlyRate) || 0),
      color: typeof emp.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(emp.color) ? emp.color : '#2563EB'
    };
  }

  function normalizeShift(s) {
    const legacyTags = Array.isArray(s.tags) ? s.tags : [];
    return {
      id: String(s.id || generateId('shift')),
      date: String(s.date || toISODate(new Date())),
      startTime: String(s.startTime || '09:00'),
      endTime: String(s.endTime || '17:00'),
      employerId: String(s.employerId || (state.employers[0] && state.employers[0].id) || 'nexus'),
      baseRateSnapshot: Math.max(0, Number(s.baseRateSnapshot) || 0),
      notes: String(s.notes || ''),
      isSample: Boolean(s.isSample || legacyTags.includes('Esempio'))
    };
  }

  function normalizeExpenseCategory(c) {
    return {
      id: String(c.id || generateId('cat')),
      name: String(c.name || 'Other').trim() || 'Other',
      color: typeof c.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(c.color) ? c.color : '#64748B'
    };
  }

  function normalizeExpense(e) {
    const rawDate = String(e.date || '');
    const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : toISODate(new Date());
    const amountNum = Number(e.amount);
    return {
      id: String(e.id || generateId('exp')),
      title: String(e.title || 'Expense').trim() || 'Expense',
      amount: Number.isFinite(amountNum) && amountNum > 0 ? amountNum : 0,
      category: String(e.category || 'Other').trim() || 'Other',
      date: safeDate
    };
  }

  function setSyncStatus(mode, customText) {
    if (els.syncStatusPill && els.syncStatusText) {
      els.syncStatusPill.classList.remove('is-synced', 'is-syncing', 'is-offline', 'is-error');
      const labels = {
        synced: 'Sincronizzato',
        syncing: 'Sincronizzazione...',
        offline: 'Offline',
        error: 'Errore sync'
      };
      const cls = `is-${mode || 'synced'}`;
      els.syncStatusPill.classList.add(cls);
      els.syncStatusText.textContent = customText || labels[mode] || 'Sincronizzato';
    }

    if (els.saveStatusBadge && els.saveStatusText) {
      els.saveStatusBadge.classList.toggle('is-warning', mode === 'offline' || mode === 'error');
      if (mode === 'offline') {
        els.saveStatusText.textContent = 'Offline · salvato in locale';
      } else if (mode === 'error') {
        els.saveStatusText.textContent = 'Errore sincronizzazione cloud';
      } else if (mode === 'syncing') {
        els.saveStatusText.textContent = 'Sincronizzazione cloud...';
      } else {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        els.saveStatusText.textContent = `Cloud sincronizzato (${hh}:${mm})`;
      }
    }
  }

  async function writeAutoFileBackup() {
    if (!autoFileHandle) return;
    try {
      const perm = await autoFileHandle.queryPermission({ mode: 'readwrite' });
      if (perm !== 'granted') return;
      const writable = await autoFileHandle.createWritable();
      const payload = {
        app: 'Shifts',
        version: 4,
        exportedAt: new Date().toISOString(),
        data: state
      };
      await writable.write(JSON.stringify(payload, null, 2));
      await writable.close();
    } catch (_) {
      // Ignore silent file write errors if file moved/locked
    }
  }

  function persistLocalUiAndCache() {
    if (!currentUser) return;
    const uid = currentUser.uid;
    try {
      localStorage.setItem(`shiftflow_ui_${uid}`, JSON.stringify({
        uiState: captureUiState(),
        draft: state.draft || null
      }));
      localStorage.setItem(`shiftflow_cache_${uid}`, JSON.stringify({
        settings: state.settings,
        employers: state.employers,
        presets: state.presets,
        shifts: state.shifts,
        expenseCategories: state.expenseCategories,
        expenses: state.expenses,
        updatedAt: state.updatedAt
      }));
    } catch (_) {
      // Ignore quota errors
    }
  }

  async function writeCloudState() {
    if (!currentUser) return;
    const writeId = generateId('w');
    lastClientWriteId = writeId;

    const payload = {
      settings: state.settings,
      employers: state.employers,
      presets: state.presets,
      shifts: state.shifts,
      expenseCategories: state.expenseCategories,
      expenses: state.expenses,
      updatedAt: state.updatedAt,
      clientWriteId: writeId
    };

    if (!navigator.onLine) {
      setSyncStatus('offline');
    } else {
      setSyncStatus('syncing');
    }

    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'data', 'appState'), payload);
      if (navigator.onLine) {
        setSyncStatus('synced');
      } else {
        setSyncStatus('offline');
      }
    } catch (err) {
      console.error('Errore salvataggio Firestore:', err);
      if (!navigator.onLine) {
        setSyncStatus('offline');
      } else {
        setSyncStatus('error');
        showToast('Errore durante la sincronizzazione con Firestore.', 'error');
      }
    }
  }

  function saveState(options = {}) {
    state.uiState = captureUiState();
    state.updatedAt = Date.now();

    persistLocalUiAndCache();

    if (currentUser && options.syncCloud !== false && !options.skipCloud) {
      writeCloudState();
    }

    if (autoFileHandle && !options.skipFileWrite) {
      writeAutoFileBackup();
    }
  }

  function saveDraftFromForm() {
    if (!currentUser || !els.shiftEmployer || !els.shiftDate) return;
    state.draft = {
      employerId: els.shiftEmployer.value,
      date: els.shiftDate.value,
      startTime: els.shiftStart.value,
      endTime: els.shiftEnd.value,
      notes: els.shiftNotes.value,
      editingId: ui.editingId || null
    };
    persistLocalUiAndCache();
  }

  function restoreDraftToForm() {
    const d = state.draft;
    if (!d || typeof d !== 'object') {
      els.shiftDate.value = toISODate(new Date());
      els.shiftStart.value = '00:00';
      els.shiftEnd.value = '00:00';
      updateSelectedRatePill();
      updateLiveFormPreview();
      return;
    }

    if (d.editingId && state.shifts.some((s) => s.id === d.editingId)) {
      ui.editingId = d.editingId;
      els.editingShiftId.value = d.editingId;
      els.formTitle.textContent = 'Modifica turno';
      els.submitShiftBtn.textContent = 'Salva modifiche';
      els.cancelEditBtn.hidden = false;
    }

    if (d.employerId && state.employers.some((e) => e.id === d.employerId)) {
      els.shiftEmployer.value = d.employerId;
    }
    if (d.date) els.shiftDate.value = d.date;
    if (d.startTime) els.shiftStart.value = d.startTime;
    if (d.endTime) els.shiftEnd.value = d.endTime;
    if (typeof d.notes === 'string') els.shiftNotes.value = d.notes;

    updateSelectedRatePill();
    updateLiveFormPreview();
  }

  function flushAllBeforeClose() {
    if (!currentUser) return;
    saveDraftFromForm();
    persistLocalUiAndCache();
  }

  async function getLegacyLocalData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.shifts) && parsed.shifts.length > 0) {
          return parsed;
        }
      }
    } catch (_) {
      // Ignore
    }

    const idbData = await idbGet(IDB_STATE_KEY);
    if (idbData && Array.isArray(idbData.shifts) && idbData.shifts.length > 0) {
      return idbData;
    }
    return null;
  }

  function attachFirestoreListener(uid) {
    if (unsubscribeSnapshot) {
      unsubscribeSnapshot();
      unsubscribeSnapshot = null;
    }

    const stateDocRef = doc(db, 'users', uid, 'data', 'appState');
    setSyncStatus(navigator.onLine ? 'syncing' : 'offline');

    unsubscribeSnapshot = onSnapshot(
      stateDocRef,
      { includeMetadataChanges: true },
      async (snap) => {
        if (!navigator.onLine) {
          setSyncStatus('offline');
        } else if (snap.metadata.hasPendingWrites) {
          setSyncStatus('syncing');
        } else {
          setSyncStatus('synced');
        }

        if (snap.exists()) {
          pendingMigrationData = null;
          if (els.migrationBanner) els.migrationBanner.hidden = true;

          const cloudData = snap.data() || {};
          if (cloudData.clientWriteId && cloudData.clientWriteId === lastClientWriteId) {
            return;
          }

          applyParsedPayload(cloudData);
          persistLocalUiAndCache();
          renderEmployerSelects();
          restoreDraftToForm();
          setActiveView(ui.activeView, false);
          updateAll();
          return;
        }

        // Cloud document doesn't exist yet -> check for local legacy data to migrate
        if (snap.metadata.fromCache && !navigator.onLine) {
          return;
        }
        const legacy = await getLegacyLocalData();
        if (legacy && Array.isArray(legacy.shifts) && legacy.shifts.length > 0) {
          pendingMigrationData = legacy;
          if (els.migrationBanner && els.migrationText) {
            const count = legacy.shifts.length;
            els.migrationText.textContent = count === 1
              ? 'Trovato 1 turno salvato in locale su questo dispositivo. Vuoi importarlo nel cloud?'
              : `Trovati ${count} turni salvati in locale su questo dispositivo. Vuoi importarli nel cloud?`;
            els.migrationBanner.hidden = false;
          }
          updateAll();
        } else {
          // Initialize clean cloud account with default Nexus (138), Italgastro (140), 38% tax, goals
          resetInMemoryState();
          updateAll();
          writeCloudState();
        }
      },
      (err) => {
        console.error('Errore Firestore onSnapshot:', err);
        setSyncStatus(navigator.onLine ? 'error' : 'offline');
      }
    );
  }

  async function linkAutoSaveFile() {
    closeMobileSidebar();
    if (typeof window.showSaveFilePicker !== 'function') {
      showToast('Usa "Esporta backup JSON" per scaricare una copia su disco.');
      return;
    }
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: 'shifts_backup.json',
        types: [{ description: 'Backup JSON', accept: { 'application/json': ['.json'] } }]
      });
      autoFileHandle = handle;
      await idbSet(IDB_HANDLE_KEY, handle);
      await writeAutoFileBackup();
      if (els.linkAutoFileText) {
        els.linkAutoFileText.textContent = `File collegato: ${handle.name}`;
      }
      showToast(`Salvataggio automatico su file "${handle.name}" attivato.`);
    } catch (err) {
      if (err && err.name !== 'AbortError') {
        showToast('Impossibile collegare il file locale.', 'error');
      }
    }
  }

  // =========================================================================
  // Calculation Engine
  // =========================================================================

  function parseTimeMinutes(hhmm) {
    const parts = String(hhmm || '').split(':');
    if (parts.length !== 2) return null;
    const h = Number(parts[0]);
    const m = Number(parts[1]);
    if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) {
      return null;
    }
    return h * 60 + m;
  }

  function calcNetHours(startTime, endTime) {
    const startMin = parseTimeMinutes(startTime);
    const endMinRaw = parseTimeMinutes(endTime);

    if (startMin === null || endMinRaw === null) {
      return { hours: 0, netMinutes: 0, isOvernight: false, valid: false, error: 'Inserisci un orario valido.' };
    }

    if (startMin === endMinRaw) {
      return {
        hours: 0,
        netMinutes: 0,
        isOvernight: false,
        valid: false,
        error: 'Inserisci l\'orario di inizio e fine del turno.'
      };
    }

    let endMin = endMinRaw;
    let isOvernight = false;
    if (endMin < startMin) {
      endMin += 1440;
      isOvernight = true;
    }

    const netMinutes = endMin - startMin;
    if (netMinutes <= 0) {
      return {
        hours: 0,
        netMinutes: 0,
        isOvernight,
        valid: false,
        error: 'Inserisci un intervallo orario valido.'
      };
    }

    return {
      hours: netMinutes / 60,
      netMinutes,
      isOvernight,
      valid: true,
      error: ''
    };
  }

  function getEmployerById(id) {
    return state.employers.find((e) => e.id === id) || null;
  }

  function computeShiftMetrics(shift) {
    const duration = calcNetHours(shift.startTime, shift.endTime);
    const employer = getEmployerById(shift.employerId);
    const baseRate = Number.isFinite(Number(shift.baseRateSnapshot)) && Number(shift.baseRateSnapshot) > 0
      ? Number(shift.baseRateSnapshot)
      : (employer ? employer.hourlyRate : 0);

    const hours = duration.hours;
    const grossPay = hours * baseRate;

    const taxRateFrac = Math.min(0.95, Math.max(0, (Number(state.settings.taxRate) || 0) / 100));
    const netPay = grossPay * (1 - taxRateFrac);
    const taxAmount = grossPay - netPay;

    return {
      hours,
      isOvernight: duration.isOvernight,
      employerName: employer ? employer.name : 'Altro',
      employerColor: employer ? employer.color : '#64748B',
      baseRate,
      grossPay,
      netPay,
      taxAmount
    };
  }

  function summarizeShifts(shiftsList) {
    const summary = {
      count: shiftsList.length,
      hours: 0,
      grossPay: 0,
      netPay: 0,
      taxAmount: 0,
      avgHourlyGross: 0,
      avgHourlyNet: 0,
      avgHoursPerShift: 0,
      avgGrossPerShift: 0,
      byEmployer: new Map()
    };

    for (const s of shiftsList) {
      const m = computeShiftMetrics(s);
      summary.hours += m.hours;
      summary.grossPay += m.grossPay;
      summary.netPay += m.netPay;
      summary.taxAmount += m.taxAmount;

      const prev = summary.byEmployer.get(s.employerId) || {
        id: s.employerId,
        name: m.employerName,
        color: m.employerColor,
        hours: 0,
        grossPay: 0,
        netPay: 0
      };
      prev.hours += m.hours;
      prev.grossPay += m.grossPay;
      prev.netPay += m.netPay;
      summary.byEmployer.set(s.employerId, prev);
    }

    if (summary.hours > 0) {
      summary.avgHourlyGross = summary.grossPay / summary.hours;
      summary.avgHourlyNet = summary.netPay / summary.hours;
    }
    if (summary.count > 0) {
      summary.avgHoursPerShift = summary.hours / summary.count;
      summary.avgGrossPerShift = summary.grossPay / summary.count;
    }

    return summary;
  }

  // =========================================================================
  // Filtering & Sorting
  // =========================================================================

  function getPeriodRange() {
    const anchor = ui.anchorDate;
    if (ui.periodType === 'week') {
      const start = getMondayOfWeek(anchor);
      const end = addDays(start, 6);
      return { start: toISODate(start), end: toISODate(end), startDate: start, endDate: end };
    }
    if (ui.periodType === 'month') {
      const start = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
      const end = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
      return { start: toISODate(start), end: toISODate(end), startDate: start, endDate: end };
    }
    if (ui.periodType === 'year') {
      const start = new Date(anchor.getFullYear(), 0, 1);
      const end = new Date(anchor.getFullYear(), 11, 31);
      return { start: toISODate(start), end: toISODate(end), startDate: start, endDate: end };
    }
    return null;
  }

  function getPeriodFilteredShifts() {
    const range = getPeriodRange();
    return state.shifts.filter((s) => {
      if (range && (s.date < range.start || s.date > range.end)) {
        return false;
      }
      if (ui.employerFilter !== 'all' && s.employerId !== ui.employerFilter) {
        return false;
      }
      return true;
    });
  }

  function getTableFilteredShifts(periodShifts) {
    const q = ui.searchQuery.trim().toLowerCase();

    const filtered = periodShifts.filter((s) => {
      if (q) {
        const emp = getEmployerById(s.employerId);
        const empName = emp ? emp.name.toLowerCase() : '';
        const notes = (s.notes || '').toLowerCase();
        if (!empName.includes(q) && !notes.includes(q) && !s.date.includes(q)) {
          return false;
        }
      }
      return true;
    });

    const dir = ui.sortDir === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      const ma = computeShiftMetrics(a);
      const mb = computeShiftMetrics(b);
      let cmp = 0;

      switch (ui.sortKey) {
        case 'employer':
          cmp = ma.employerName.localeCompare(mb.employerName, 'it');
          break;
        case 'hours':
          cmp = ma.hours - mb.hours;
          break;
        case 'gross':
          cmp = ma.grossPay - mb.grossPay;
          break;
        case 'net':
          cmp = ma.netPay - mb.netPay;
          break;
        case 'date':
        default:
          cmp = a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);
          break;
      }
      return cmp * dir;
    });

    return filtered;
  }

  // =========================================================================
  // DOM References
  // =========================================================================

  const els = {
    authOverlay: document.getElementById('authOverlay'),
    authLoading: document.getElementById('authLoading'),
    authCard: document.getElementById('authCard'),
    authTabLogin: document.getElementById('authTabLogin'),
    authTabRegister: document.getElementById('authTabRegister'),
    authForm: document.getElementById('authForm'),
    authEmail: document.getElementById('authEmail'),
    authPassword: document.getElementById('authPassword'),
    authErrorMsg: document.getElementById('authErrorMsg'),
    authSubmitBtn: document.getElementById('authSubmitBtn'),

    appLayout: document.getElementById('appLayout'),
    syncStatusPill: document.getElementById('syncStatusPill'),
    syncStatusDot: document.getElementById('syncStatusDot'),
    syncStatusText: document.getElementById('syncStatusText'),
    userEmailChip: document.getElementById('userEmailChip'),
    logoutBtn: document.getElementById('logoutBtn'),

    migrationBanner: document.getElementById('migrationBanner'),
    migrationText: document.getElementById('migrationText'),
    migrateCloudBtn: document.getElementById('migrateCloudBtn'),
    dismissMigrationBtn: document.getElementById('dismissMigrationBtn'),

    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    closeSidebarBtn: document.getElementById('closeSidebarBtn'),
    mobileViewLabel: document.getElementById('mobileViewLabel'),
    mobileThemeBtn: document.getElementById('mobileThemeBtn'),
    mobileTabShiftsBtn: document.getElementById('mobileTabShiftsBtn'),
    mobileTabExpensesBtn: document.getElementById('mobileTabExpensesBtn'),
    navHomeBtn: document.getElementById('navHomeBtn'),
    navDashboardBtn: document.getElementById('navDashboardBtn'),
    navExpensesBtn: document.getElementById('navExpensesBtn'),
    exportMenuBtn: document.getElementById('exportMenuBtn'),
    exportSubmenu: document.getElementById('exportSubmenu'),
    pageTitle: document.getElementById('pageTitle'),
    tabShiftsBtn: document.getElementById('tabShiftsBtn'),
    tabExpensesBtn: document.getElementById('tabExpensesBtn'),
    shiftsFilterBar: document.getElementById('shiftsFilterBar'),
    homeView: document.getElementById('homeView'),
    dashboardView: document.getElementById('dashboardView'),
    expensesView: document.getElementById('expensesView'),

    exportCsvBtn: document.getElementById('exportCsvBtn'),
    exportExpensesCsvBtn: document.getElementById('exportExpensesCsvBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    importJsonBtn: document.getElementById('importJsonBtn'),
    importJsonInput: document.getElementById('importJsonInput'),
    linkAutoFileBtn: document.getElementById('linkAutoFileBtn'),
    linkAutoFileText: document.getElementById('linkAutoFileText'),
    openSettingsBtn: document.getElementById('openSettingsBtn'),
    saveStatusBadge: document.getElementById('saveStatusBadge'),
    saveStatusDot: document.getElementById('saveStatusDot'),
    saveStatusText: document.getElementById('saveStatusText'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeToggleText: document.getElementById('themeToggleText'),

    periodButtons: document.querySelectorAll('.seg-btn[data-period]'),
    periodStepper: document.getElementById('periodStepper'),
    prevPeriodBtn: document.getElementById('prevPeriodBtn'),
    nextPeriodBtn: document.getElementById('nextPeriodBtn'),
    todayPeriodBtn: document.getElementById('todayPeriodBtn'),
    currentPeriodLabel: document.getElementById('currentPeriodLabel'),
    employerFilter: document.getElementById('employerFilter'),

    entryCard: document.getElementById('entryCard'),
    shiftForm: document.getElementById('shiftForm'),
    formTitle: document.getElementById('formTitle'),
    editingShiftId: document.getElementById('editingShiftId'),
    selectedRatePill: document.getElementById('selectedRatePill'),
    shiftEmployer: document.getElementById('shiftEmployer'),
    quickAddEmployerBtn: document.getElementById('quickAddEmployerBtn'),
    shiftDate: document.getElementById('shiftDate'),
    shiftPresetsGroup: document.getElementById('shiftPresetsGroup'),
    shiftPresetsContainer: document.getElementById('shiftPresetsContainer'),
    shiftStart: document.getElementById('shiftStart'),
    shiftEnd: document.getElementById('shiftEnd'),
    overnightBadge: document.getElementById('overnightBadge'),
    liveDurationBadge: document.getElementById('liveDurationBadge'),
    previewGross: document.getElementById('previewGross'),
    previewGrossEur: document.getElementById('previewGrossEur'),
    previewNet: document.getElementById('previewNet'),
    previewNetEur: document.getElementById('previewNetEur'),
    shiftNotes: document.getElementById('shiftNotes'),
    formErrorMsg: document.getElementById('formErrorMsg'),
    submitShiftBtn: document.getElementById('submitShiftBtn'),
    cancelEditBtn: document.getElementById('cancelEditBtn'),

    kpiGrid: document.getElementById('kpiGrid'),
    chartsGrid: document.getElementById('chartsGrid'),
    dashPanels: document.querySelectorAll('.dash-panel[data-panel]'),
    hidePanelButtons: document.querySelectorAll('[data-hide-panel]'),
    hiddenPanelsDock: document.getElementById('hiddenPanelsDock'),
    hiddenPanelsChips: document.getElementById('hiddenPanelsChips'),

    kpiShiftCountBadge: document.getElementById('kpiShiftCountBadge'),
    kpiTotalHours: document.getElementById('kpiTotalHours'),
    kpiEmployerHours: document.getElementById('kpiEmployerHours'),
    kpiGross: document.getElementById('kpiGross'),
    kpiGrossEur: document.getElementById('kpiGrossEur'),
    kpiGrossSub: document.getElementById('kpiGrossSub'),
    kpiNetLabel: document.getElementById('kpiNetLabel'),
    kpiNet: document.getElementById('kpiNet'),
    kpiNetEur: document.getElementById('kpiNetEur'),
    kpiNetSub: document.getElementById('kpiNetSub'),
    kpiEffectiveRate: document.getElementById('kpiEffectiveRate'),
    kpiEffectiveRateEur: document.getElementById('kpiEffectiveRateEur'),
    kpiEffectiveRateSub: document.getElementById('kpiEffectiveRateSub'),

    goalMonthLabel: document.getElementById('goalMonthLabel'),
    goalTypeButtons: document.querySelectorAll('.seg-btn[data-goal-type]'),
    editGoalBtn: document.getElementById('editGoalBtn'),
    goalProgressBar: document.getElementById('goalProgressBar'),
    goalProgressFill: document.getElementById('goalProgressFill'),
    goalPercentBadge: document.getElementById('goalPercentBadge'),
    goalStatsText: document.getElementById('goalStatsText'),
    goalStatsEur: document.getElementById('goalStatsEur'),
    goalRemainingText: document.getElementById('goalRemainingText'),
    goalRemainingEur: document.getElementById('goalRemainingEur'),

    granularityButtons: document.querySelectorAll('.seg-btn[data-granularity]'),
    trendChart: document.getElementById('trendChart'),
    trendTooltip: document.getElementById('trendTooltip'),
    trendEmptyState: document.getElementById('trendEmptyState'),
    shiftsGranularityButtons: document.querySelectorAll('.seg-btn[data-shifts-granularity]'),
    employerShiftsChart: document.getElementById('employerShiftsChart'),
    employerShiftsLegend: document.getElementById('employerShiftsLegend'),
    employerShiftsTooltip: document.getElementById('employerShiftsTooltip'),
    employerShiftsEmptyState: document.getElementById('employerShiftsEmptyState'),
    employerHoursDonut: document.getElementById('employerHoursDonut'),
    employerHoursCenter: document.getElementById('employerHoursCenter'),
    employerHoursLegend: document.getElementById('employerHoursLegend'),
    employerPayDonut: document.getElementById('employerPayDonut'),
    employerPayCenter: document.getElementById('employerPayCenter'),
    employerPayLegend: document.getElementById('employerPayLegend'),
    donutTooltip: document.getElementById('donutTooltip'),

    shiftCountBadge: document.getElementById('shiftCountBadge'),
    searchInput: document.getElementById('searchInput'),
    sampleBanner: document.getElementById('sampleBanner'),
    sampleBannerCountText: document.getElementById('sampleBannerCountText'),
    clearSamplesBtn: document.getElementById('clearSamplesBtn'),
    sortButtons: document.querySelectorAll('.sort-btn[data-sort]'),
    shiftsTableBody: document.getElementById('shiftsTableBody'),
    shiftsTableFoot: document.getElementById('shiftsTableFoot'),
    emptyLogState: document.getElementById('emptyLogState'),

    settingsModal: document.getElementById('settingsModal'),
    closeSettingsBtn: document.getElementById('closeSettingsBtn'),
    settingCurrency: document.getElementById('settingCurrency'),
    settingTaxRate: document.getElementById('settingTaxRate'),
    settingGoalNet: document.getElementById('settingGoalNet'),
    settingGoalHours: document.getElementById('settingGoalHours'),
    saveGeneralSettingsBtn: document.getElementById('saveGeneralSettingsBtn'),
    settingsPanelsList: document.getElementById('settingsPanelsList'),
    settingsPresetsList: document.getElementById('settingsPresetsList'),
    addPresetSettingsForm: document.getElementById('addPresetSettingsForm'),
    newPresetLabel: document.getElementById('newPresetLabel'),
    newPresetStart: document.getElementById('newPresetStart'),
    newPresetEnd: document.getElementById('newPresetEnd'),
    settingsEmployersList: document.getElementById('settingsEmployersList'),
    addEmployerSettingsForm: document.getElementById('addEmployerSettingsForm'),
    newEmployerName: document.getElementById('newEmployerName'),
    newEmployerRate: document.getElementById('newEmployerRate'),
    newEmployerColor: document.getElementById('newEmployerColor'),
    settingsCategoriesList: document.getElementById('settingsCategoriesList'),
    addCategorySettingsForm: document.getElementById('addCategorySettingsForm'),
    newCategoryName: document.getElementById('newCategoryName'),
    newCategoryColor: document.getElementById('newCategoryColor'),
    settingsRestoreSamplesBtn: document.getElementById('settingsRestoreSamplesBtn'),
    settingsClearAllBtn: document.getElementById('settingsClearAllBtn'),

    quickEmployerModal: document.getElementById('quickEmployerModal'),
    closeQuickEmployerBtn: document.getElementById('closeQuickEmployerBtn'),
    cancelQuickEmployerBtn: document.getElementById('cancelQuickEmployerBtn'),
    quickEmployerForm: document.getElementById('quickEmployerForm'),
    quickEmpName: document.getElementById('quickEmpName'),
    quickEmpRate: document.getElementById('quickEmpRate'),
    quickEmpColor: document.getElementById('quickEmpColor'),

    prevExpenseMonthBtn: document.getElementById('prevExpenseMonthBtn'),
    nextExpenseMonthBtn: document.getElementById('nextExpenseMonthBtn'),
    todayExpenseMonthBtn: document.getElementById('todayExpenseMonthBtn'),
    currentExpenseMonthLabel: document.getElementById('currentExpenseMonthLabel'),
    addExpenseBtn: document.getElementById('addExpenseBtn'),
    expKpiCountBadge: document.getElementById('expKpiCountBadge'),
    expKpiTotal: document.getElementById('expKpiTotal'),
    expKpiTotalEur: document.getElementById('expKpiTotalEur'),
    expKpiTotalSub: document.getElementById('expKpiTotalSub'),
    expKpiNetIncome: document.getElementById('expKpiNetIncome'),
    expKpiNetIncomeEur: document.getElementById('expKpiNetIncomeEur'),
    expKpiNetIncomeSub: document.getElementById('expKpiNetIncomeSub'),
    expKpiPctSpent: document.getElementById('expKpiPctSpent'),
    expPctBarFill: document.getElementById('expPctBarFill'),
    expKpiPctSpentSub: document.getElementById('expKpiPctSpentSub'),
    expKpiRemaining: document.getElementById('expKpiRemaining'),
    expKpiRemainingEur: document.getElementById('expKpiRemainingEur'),
    expKpiRemainingSub: document.getElementById('expKpiRemainingSub'),
    expensesChartsGrid: document.getElementById('expensesChartsGrid'),
    expenseCategoryDonut: document.getElementById('expenseCategoryDonut'),
    expenseCategoryCenter: document.getElementById('expenseCategoryCenter'),
    expenseCategoryLegend: document.getElementById('expenseCategoryLegend'),
    expenseDonutTooltip: document.getElementById('expenseDonutTooltip'),
    expenseGranularityButtons: document.querySelectorAll('.seg-btn[data-expense-granularity]'),
    expenseTimeChart: document.getElementById('expenseTimeChart'),
    expenseTimeTooltip: document.getElementById('expenseTimeTooltip'),
    expenseTimeEmptyState: document.getElementById('expenseTimeEmptyState'),
    expenseCountBadge: document.getElementById('expenseCountBadge'),
    expenseCategoryFilter: document.getElementById('expenseCategoryFilter'),
    expensesTableBody: document.getElementById('expensesTableBody'),
    expensesTableFoot: document.getElementById('expensesTableFoot'),
    emptyExpensesState: document.getElementById('emptyExpensesState'),

    expenseModal: document.getElementById('expenseModal'),
    expenseModalTitle: document.getElementById('expenseModalTitle'),
    closeExpenseModalBtn: document.getElementById('closeExpenseModalBtn'),
    expenseForm: document.getElementById('expenseForm'),
    editingExpenseId: document.getElementById('editingExpenseId'),
    expenseTitle: document.getElementById('expenseTitle'),
    expenseAmount: document.getElementById('expenseAmount'),
    expenseDate: document.getElementById('expenseDate'),
    expenseCategory: document.getElementById('expenseCategory'),
    quickAddCategoryBtn: document.getElementById('quickAddCategoryBtn'),
    quickCategoryInlineBox: document.getElementById('quickCategoryInlineBox'),
    quickCatName: document.getElementById('quickCatName'),
    quickCatColor: document.getElementById('quickCatColor'),
    saveQuickCatBtn: document.getElementById('saveQuickCatBtn'),
    cancelQuickCatBtn: document.getElementById('cancelQuickCatBtn'),
    expenseFormErrorMsg: document.getElementById('expenseFormErrorMsg'),
    cancelExpenseBtn: document.getElementById('cancelExpenseBtn'),
    submitExpenseBtn: document.getElementById('submitExpenseBtn'),

    toastContainer: document.getElementById('toastContainer')
  };

  // =========================================================================
  // Navigation, Export Submenu & Mobile Sidebar
  // =========================================================================

  function setActiveView(view, persist = true) {
    if (view === 'expenses') {
      ui.activeView = 'expenses';
    } else if (view === 'dashboard') {
      ui.activeView = 'dashboard';
      ui.lastShiftsView = 'dashboard';
    } else {
      ui.activeView = 'home';
      ui.lastShiftsView = 'home';
    }

    const isDash = ui.activeView === 'dashboard';
    const isExp = ui.activeView === 'expenses';
    const isHome = ui.activeView === 'home';

    els.homeView.hidden = !isHome;
    els.dashboardView.hidden = !isDash;
    if (els.expensesView) els.expensesView.hidden = !isExp;
    if (els.shiftsFilterBar) els.shiftsFilterBar.hidden = isExp;

    els.navHomeBtn.classList.toggle('active', isHome);
    els.navDashboardBtn.classList.toggle('active', isDash);
    if (els.navExpensesBtn) els.navExpensesBtn.classList.toggle('active', isExp);

    [
      [els.tabShiftsBtn, els.tabExpensesBtn],
      [els.mobileTabShiftsBtn, els.mobileTabExpensesBtn]
    ].forEach(([shiftsBtn, expBtn]) => {
      if (shiftsBtn) {
        shiftsBtn.classList.toggle('active', !isExp);
        shiftsBtn.setAttribute('aria-selected', String(!isExp));
      }
      if (expBtn) {
        expBtn.classList.toggle('active', isExp);
        expBtn.setAttribute('aria-selected', String(isExp));
      }
    });

    const label = isExp ? 'Expenses' : (isDash ? 'Dashboard' : 'Home');
    els.pageTitle.textContent = label;
    if (els.mobileViewLabel) els.mobileViewLabel.textContent = label;

    closeMobileSidebar();

    if (persist) {
      saveState({ skipFileWrite: true });
    }

    if (isDash) {
      applyPanelVisibility();
      requestAnimationFrame(() => {
        const periodShifts = getPeriodFilteredShifts();
        renderTrendChart(periodShifts);
        renderEmployerShiftsChart(periodShifts);
        renderDonutCharts(periodShifts);
      });
    } else if (isExp) {
      requestAnimationFrame(() => {
        renderExpensesCharts();
      });
    }
  }

  function toggleExportSubmenu(forceState) {
    const currentlyOpen = els.exportMenuBtn.getAttribute('aria-expanded') === 'true';
    const nextOpen = typeof forceState === 'boolean' ? forceState : !currentlyOpen;
    els.exportMenuBtn.setAttribute('aria-expanded', String(nextOpen));
    els.exportSubmenu.hidden = !nextOpen;
  }

  function openMobileSidebar() {
    els.sidebar.classList.add('open');
    els.sidebarBackdrop.hidden = false;
    els.mobileMenuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileSidebar() {
    els.sidebar.classList.remove('open');
    els.sidebarBackdrop.hidden = true;
    els.mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  // =========================================================================
  // Dashboard Panel Visibility & Bottom Dock
  // =========================================================================

  function setPanelVisibility(panelId, visible) {
    if (!state.settings.visiblePanels) {
      state.settings.visiblePanels = { ...DEFAULT_VISIBLE_PANELS };
    }
    state.settings.visiblePanels[panelId] = Boolean(visible);
    saveState();
    applyPanelVisibility();

    if (ui.activeView === 'dashboard') {
      requestAnimationFrame(() => {
        const periodShifts = getPeriodFilteredShifts();
        renderTrendChart(periodShifts);
        renderEmployerShiftsChart(periodShifts);
        renderDonutCharts(periodShifts);
      });
    }

    if (!els.settingsModal.hidden) {
      renderSettingsPanels();
    }
  }

  function applyPanelVisibility() {
    const vp = state.settings.visiblePanels || DEFAULT_VISIBLE_PANELS;

    els.dashPanels.forEach((panelEl) => {
      const id = panelEl.dataset.panel;
      panelEl.hidden = vp[id] === false;
    });

    // Hide KPI grid wrapper if all 4 KPI panels are hidden
    const anyKpiVisible = ['kpiHours', 'kpiGross', 'kpiNet', 'kpiRate'].some((id) => vp[id] !== false);
    els.kpiGrid.hidden = !anyKpiVisible;

    // Adapt charts grid wrapper
    const visibleChartsCount = ['trendChart', 'employerShiftsChart', 'employerDonuts'].filter((id) => vp[id] !== false).length;
    els.chartsGrid.hidden = visibleChartsCount === 0;
    els.chartsGrid.classList.toggle('two-cols', visibleChartsCount === 2);
    els.chartsGrid.classList.toggle('single-col', visibleChartsCount === 1);

    // Render bottom dock with hidden panels
    const hiddenPanels = DASHBOARD_PANELS.filter((p) => vp[p.id] === false);
    if (hiddenPanels.length === 0) {
      els.hiddenPanelsDock.hidden = true;
      els.hiddenPanelsChips.innerHTML = '';
      return;
    }

    els.hiddenPanelsDock.hidden = false;
    els.hiddenPanelsChips.innerHTML = '';

    for (const p of hiddenPanels) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dock-chip';
      btn.title = `Mostra pannello ${p.label}`;
      btn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
          <line x1="1" y1="1" x2="23" y2="23"></line>
        </svg>
        <span>${escapeHtml(p.shortLabel)}</span>
      `;
      btn.addEventListener('click', () => setPanelVisibility(p.id, true));
      els.hiddenPanelsChips.appendChild(btn);
    }
  }

  // =========================================================================
  // Rendering: Theme, Form, Selects & Period
  // =========================================================================

  function hexToRgb(hex) {
    const clean = String(hex || '').replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 37, g: 99, b: 235 };
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function applyEntryCardTint(employer) {
    if (!els.entryCard) return;
    const hex = employer ? employer.color : '#2563EB';
    const { r, g, b } = hexToRgb(hex);
    const isDark = state.settings.theme === 'dark';
    els.entryCard.style.setProperty('--entry-tint-bg', `rgba(${r}, ${g}, ${b}, ${isDark ? 0.2 : 0.12})`);
    els.entryCard.style.setProperty('--entry-tint-border', `rgba(${r}, ${g}, ${b}, ${isDark ? 0.4 : 0.32})`);
    els.entryCard.style.setProperty('--entry-tint-glow', `rgba(${r}, ${g}, ${b}, ${isDark ? 0.22 : 0.14})`);
  }

  function applyTheme() {
    const theme = state.settings.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    if (els.themeToggleText) {
      els.themeToggleText.textContent = theme === 'dark' ? 'Tema chiaro' : 'Tema scuro';
    }
    if (els.shiftEmployer) {
      applyEntryCardTint(getEmployerById(els.shiftEmployer.value));
    }
  }

  function updateCurrencyUnits() {
    const cur = state.settings.currency || 'DKK';
    document.querySelectorAll('.currency-unit').forEach((el) => {
      el.textContent = cur;
    });
  }

  function renderEmployerSelects() {
    const prevFormEmp = els.shiftEmployer.value;
    const prevFilterEmp = els.employerFilter.value;

    els.shiftEmployer.innerHTML = '';
    els.employerFilter.innerHTML = '<option value="all">Tutti i datori</option>';

    for (const emp of state.employers) {
      const optForm = document.createElement('option');
      optForm.value = emp.id;
      optForm.textContent = `${emp.name} (${formatNumberIT(emp.hourlyRate, 0)} ${state.settings.currency}/h)`;
      els.shiftEmployer.appendChild(optForm);

      const optFilter = document.createElement('option');
      optFilter.value = emp.id;
      optFilter.textContent = emp.name;
      els.employerFilter.appendChild(optFilter);
    }

    if (state.employers.some((e) => e.id === prevFormEmp)) {
      els.shiftEmployer.value = prevFormEmp;
    } else if (state.employers[0]) {
      els.shiftEmployer.value = state.employers[0].id;
    }

    if (prevFilterEmp === 'all' || state.employers.some((e) => e.id === prevFilterEmp)) {
      els.employerFilter.value = prevFilterEmp;
    } else {
      els.employerFilter.value = 'all';
      ui.employerFilter = 'all';
    }

    updateSelectedRatePill();
  }

  function updateSelectedRatePill() {
    const emp = getEmployerById(els.shiftEmployer.value);
    const rate = emp ? emp.hourlyRate : 0;
    els.selectedRatePill.textContent = `${formatNumberIT(rate, 0)} ${state.settings.currency}/h`;
    applyEntryCardTint(emp);
  }

  function renderShiftPresets() {
    if (!els.shiftPresetsContainer) return;
    els.shiftPresetsContainer.innerHTML = '';

    if (!Array.isArray(state.presets) || state.presets.length === 0) {
      const hint = document.createElement('span');
      hint.className = 'presets-empty-hint';
      hint.textContent = 'Nessun preset (aggiungili in Impostazioni)';
      els.shiftPresetsContainer.appendChild(hint);
      return;
    }

    const curStart = els.shiftStart.value;
    const curEnd = els.shiftEnd.value;

    for (const preset of state.presets) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-chip';
      if (curStart === preset.startTime && curEnd === preset.endTime) {
        btn.classList.add('active');
      }
      btn.dataset.presetId = preset.id;
      btn.title = `${preset.startTime} – ${preset.endTime}`;
      btn.textContent = preset.label;
      btn.addEventListener('click', () => {
        els.shiftStart.value = preset.startTime;
        els.shiftEnd.value = preset.endTime;
        updateLiveFormPreview();
        saveDraftFromForm();
      });
      els.shiftPresetsContainer.appendChild(btn);
    }
  }

  function updateLiveFormPreview() {
    const cur = state.settings.currency;
    const emp = getEmployerById(els.shiftEmployer.value);
    const baseRate = emp ? emp.hourlyRate : 0;
    const duration = calcNetHours(els.shiftStart.value, els.shiftEnd.value);

    renderShiftPresets();
    els.overnightBadge.hidden = !duration.isOvernight;

    if (!duration.valid) {
      els.liveDurationBadge.textContent = '0,00 h';
      els.previewGross.textContent = formatCurrency(0, cur);
      els.previewGrossEur.textContent = formatEur(0);
      els.previewGrossEur.hidden = !isDkkCurrency();
      els.previewNet.textContent = formatCurrency(0, cur);
      els.previewNetEur.textContent = formatEur(0);
      els.previewNetEur.hidden = !isDkkCurrency();
      return;
    }

    els.liveDurationBadge.textContent = formatHours(duration.hours);

    const tempMetrics = computeShiftMetrics({
      date: els.shiftDate.value || toISODate(new Date()),
      startTime: els.shiftStart.value,
      endTime: els.shiftEnd.value,
      employerId: els.shiftEmployer.value,
      baseRateSnapshot: baseRate
    });

    els.previewGross.textContent = formatCurrency(tempMetrics.grossPay, cur);
    els.previewGrossEur.textContent = formatEur(tempMetrics.grossPay);
    els.previewGrossEur.hidden = !isDkkCurrency();

    els.previewNet.textContent = formatCurrency(tempMetrics.netPay, cur);
    els.previewNetEur.textContent = formatEur(tempMetrics.netPay);
    els.previewNetEur.hidden = !isDkkCurrency();
  }

  function renderPeriodHeader() {
    els.periodButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.period === ui.periodType);
    });

    if (ui.periodType === 'all') {
      els.periodStepper.classList.add('disabled');
      els.currentPeriodLabel.textContent = 'Tutti i periodi';
      return;
    }

    els.periodStepper.classList.remove('disabled');
    const range = getPeriodRange();

    if (ui.periodType === 'week') {
      const s = range.startDate;
      const e = range.endDate;
      const sText = `${String(s.getDate()).padStart(2, '0')} ${MONTH_SHORT_IT[s.getMonth()]}`;
      const eText = `${String(e.getDate()).padStart(2, '0')} ${MONTH_SHORT_IT[e.getMonth()]} ${e.getFullYear()}`;
      els.currentPeriodLabel.textContent = `${sText} – ${eText}`;
    } else if (ui.periodType === 'month') {
      els.currentPeriodLabel.textContent = `${MONTH_NAMES_IT[ui.anchorDate.getMonth()]} ${ui.anchorDate.getFullYear()}`;
    } else if (ui.periodType === 'year') {
      els.currentPeriodLabel.textContent = `${ui.anchorDate.getFullYear()}`;
    }
  }

  // =========================================================================
  // Rendering: KPIs & Monthly Goal (Dashboard)
  // =========================================================================

  function renderKPIs(periodShifts) {
    const cur = state.settings.currency;
    const showEur = isDkkCurrency();
    const sum = summarizeShifts(periodShifts);

    els.kpiShiftCountBadge.textContent = `${sum.count} ${sum.count === 1 ? 'turno' : 'turni'}`;
    els.kpiTotalHours.textContent = formatHours(sum.hours);

    els.kpiEmployerHours.innerHTML = '';
    const displayEmployers = ui.employerFilter === 'all'
      ? state.employers
      : state.employers.filter((e) => e.id === ui.employerFilter);

    for (const emp of displayEmployers) {
      const entry = sum.byEmployer.get(emp.id);
      const hrs = entry ? entry.hours : 0;
      const chip = document.createElement('span');
      chip.className = 'emp-hour-chip';
      chip.innerHTML = `<span class="emp-dot" style="background:${emp.color}"></span><span>${escapeHtml(emp.name)}: ${formatNumberIT(hrs, 2)} h</span>`;
      els.kpiEmployerHours.appendChild(chip);
    }

    for (const [id, entry] of sum.byEmployer.entries()) {
      if (!displayEmployers.some((e) => e.id === id)) {
        const chip = document.createElement('span');
        chip.className = 'emp-hour-chip';
        chip.innerHTML = `<span class="emp-dot" style="background:${entry.color}"></span><span>${escapeHtml(entry.name)}: ${formatNumberIT(entry.hours, 2)} h</span>`;
        els.kpiEmployerHours.appendChild(chip);
      }
    }

    els.kpiGross.textContent = formatCurrency(sum.grossPay, cur);
    els.kpiGrossEur.textContent = formatEur(sum.grossPay);
    els.kpiGrossEur.hidden = !showEur;
    els.kpiGrossSub.textContent = `Media per turno: ${formatCurrency(sum.avgGrossPerShift, cur)}`;

    const taxPctStr = formatNumberIT(state.settings.taxRate, state.settings.taxRate % 1 === 0 ? 0 : 1);
    els.kpiNetLabel.textContent = `Netto stimato (-${taxPctStr}%)`;
    els.kpiNet.textContent = formatCurrency(sum.netPay, cur);
    els.kpiNetEur.textContent = formatEur(sum.netPay);
    els.kpiNetEur.hidden = !showEur;
    els.kpiNetSub.textContent = `Tasse stimate: ${formatCurrency(sum.taxAmount, cur)}`;

    els.kpiEffectiveRate.textContent = `${formatNumberIT(sum.avgHourlyGross, 2)} ${cur}/h`;
    els.kpiEffectiveRateEur.textContent = formatEurRate(sum.avgHourlyGross);
    els.kpiEffectiveRateEur.hidden = !showEur;
    els.kpiEffectiveRateSub.textContent = `Netto: ${formatNumberIT(sum.avgHourlyNet, 2)} ${cur}/h · ${formatNumberIT(sum.avgHoursPerShift, 2)} h/turno`;
  }

  function renderMonthlyGoal() {
    const cur = state.settings.currency;
    const showEur = isDkkCurrency();
    const goalDate = ui.anchorDate;
    const monthStart = toISODate(new Date(goalDate.getFullYear(), goalDate.getMonth(), 1));
    const monthEnd = toISODate(new Date(goalDate.getFullYear(), goalDate.getMonth() + 1, 0));

    els.goalMonthLabel.textContent = `${MONTH_NAMES_IT[goalDate.getMonth()]} ${goalDate.getFullYear()}`;

    const monthShifts = state.shifts.filter((s) => {
      if (s.date < monthStart || s.date > monthEnd) return false;
      if (ui.employerFilter !== 'all' && s.employerId !== ui.employerFilter) return false;
      return true;
    });
    const sum = summarizeShifts(monthShifts);

    const isHours = state.settings.goalType === 'hours';
    els.goalTypeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.goalType === state.settings.goalType);
    });

    const target = isHours
      ? Math.max(1, Number(state.settings.goalHours) || 120)
      : Math.max(1, Number(state.settings.goalNetAmount) || 12000);
    const achieved = isHours ? sum.hours : sum.netPay;

    const rawPct = (achieved / target) * 100;
    const clampedPct = Math.min(100, Math.max(0, rawPct));
    const remaining = Math.max(0, target - achieved);

    els.goalProgressBar.setAttribute('aria-valuenow', String(Math.round(clampedPct)));
    els.goalProgressFill.style.width = `${clampedPct.toFixed(1)}%`;
    els.goalPercentBadge.textContent = `${formatNumberIT(rawPct, 1)}%`;

    if (isHours) {
      els.goalStatsText.textContent = `${formatHours(achieved)} su ${formatHours(target)}`;
      els.goalStatsEur.hidden = true;
      els.goalRemainingText.textContent = remaining > 0
        ? `Mancano ${formatHours(remaining)}`
        : `Obiettivo superato di ${formatHours(achieved - target)}!`;
      els.goalRemainingEur.hidden = true;
    } else {
      els.goalStatsText.textContent = `${formatCurrency(achieved, cur)} su ${formatCurrency(target, cur)}`;
      els.goalStatsEur.hidden = !showEur;
      if (showEur) {
        els.goalStatsEur.textContent = `${formatEur(achieved)} su ${formatNumberIT(dkkToEur(target), 2)} €`;
      }
      els.goalRemainingText.textContent = remaining > 0
        ? `Mancano ${formatCurrency(remaining, cur)}`
        : `Obiettivo superato di ${formatCurrency(achieved - target, cur)}!`;
      els.goalRemainingEur.hidden = !showEur;
      if (showEur) {
        els.goalRemainingEur.textContent = remaining > 0
          ? formatEur(remaining)
          : `+${formatNumberIT(dkkToEur(achieved - target), 2)} €`;
      }
    }
  }

  // =========================================================================
  // Rendering: Interactive Canvas Charts (Dashboard)
  // =========================================================================

  function getChartColors() {
    const cs = getComputedStyle(document.documentElement);
    return {
      textMuted: cs.getPropertyValue('--text-muted').trim() || '#64748b',
      textPrimary: cs.getPropertyValue('--text-primary').trim() || '#0f172a',
      border: cs.getPropertyValue('--border').trim() || '#e2e8f0',
      surface: cs.getPropertyValue('--surface').trim() || '#ffffff',
      gross: '#2563eb',
      net: '#10b981',
      hours: '#f59e0b'
    };
  }

  function setupCanvas(canvas) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(100, Math.floor(rect.width));
    const height = Math.max(100, Math.floor(rect.height));
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height };
  }

  function buildTrendBuckets(periodShifts) {
    const map = new Map();

    for (const s of periodShifts) {
      const m = computeShiftMetrics(s);
      const d = parseISODate(s.date);
      let key = s.date;
      let label = '';

      if (ui.granularity === 'day') {
        key = s.date;
        label = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      } else if (ui.granularity === 'week') {
        const mon = getMondayOfWeek(d);
        key = toISODate(mon);
        label = `Sett ${getISOWeekNumber(d)}`;
      } else {
        key = s.date.slice(0, 7);
        label = `${MONTH_SHORT_IT[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
      }

      const bucket = map.get(key) || {
        key,
        label,
        gross: 0,
        net: 0,
        hours: 0,
        count: 0
      };
      bucket.gross += m.grossPay;
      bucket.net += m.netPay;
      bucket.hours += m.hours;
      bucket.count += 1;
      map.set(key, bucket);
    }

    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
  }

  function drawRoundedTopRect(ctx, x, y, w, h, r) {
    if (h <= 0 || w <= 0) return;
    const radius = Math.min(r, w / 2, h);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }

  function renderTrendChart(periodShifts) {
    if (ui.activeView !== 'dashboard') return;
    if (state.settings.visiblePanels && state.settings.visiblePanels.trendChart === false) return;

    els.granularityButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.granularity === ui.granularity);
    });

    const buckets = buildTrendBuckets(periodShifts);
    const { ctx, width, height } = setupCanvas(els.trendChart);
    ctx.clearRect(0, 0, width, height);
    trendHitItems = [];

    if (buckets.length === 0) {
      els.trendEmptyState.hidden = false;
      return;
    }
    els.trendEmptyState.hidden = true;

    const colors = getChartColors();
    const pad = { top: 18, right: 44, bottom: 32, left: 56 };
    const plotW = Math.max(40, width - pad.left - pad.right);
    const plotH = Math.max(40, height - pad.top - pad.bottom);

    const maxMoneyRaw = Math.max(100, ...buckets.map((b) => Math.max(b.gross, b.net)));
    const maxMoney = Math.ceil(maxMoneyRaw * 1.15 / 100) * 100;

    const maxHoursRaw = Math.max(4, ...buckets.map((b) => b.hours));
    const maxHours = Math.ceil(maxHoursRaw * 1.2);

    const steps = 4;
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.lineWidth = 1;

    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      const y = pad.top + plotH - ratio * plotH;

      ctx.strokeStyle = colors.border;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();

      const moneyVal = Math.round(maxMoney * ratio);
      ctx.fillStyle = colors.textMuted;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(moneyVal.toLocaleString('it-IT'), pad.left - 8, y);

      const hoursVal = (maxHours * ratio).toFixed(0);
      ctx.textAlign = 'left';
      ctx.fillText(`${hoursVal}h`, pad.left + plotW + 8, y);
    }

    const groupW = plotW / buckets.length;
    const barPairW = Math.min(44, Math.max(14, groupW * 0.56));
    const singleBarW = Math.max(6, (barPairW - 4) / 2);

    const linePoints = [];

    buckets.forEach((b, idx) => {
      const centerX = pad.left + groupW * (idx + 0.5);

      if (idx === hoveredTrendIndex) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
        ctx.fillRect(pad.left + groupW * idx + 2, pad.top, groupW - 4, plotH);
      }

      const grossH = (b.gross / maxMoney) * plotH;
      const netH = (b.net / maxMoney) * plotH;

      const grossX = centerX - singleBarW - 2;
      const netX = centerX + 2;

      ctx.fillStyle = colors.gross;
      drawRoundedTopRect(ctx, grossX, pad.top + plotH - grossH, singleBarW, grossH, 4);

      ctx.fillStyle = colors.net;
      drawRoundedTopRect(ctx, netX, pad.top + plotH - netH, singleBarW, netH, 4);

      const hoursY = pad.top + plotH - (b.hours / maxHours) * plotH;
      linePoints.push({ x: centerX, y: hoursY, bucket: b });

      const labelStep = buckets.length > 14 ? Math.ceil(buckets.length / 10) : 1;
      if (idx % labelStep === 0 || idx === buckets.length - 1) {
        ctx.fillStyle = colors.textMuted;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(b.label, centerX, pad.top + plotH + 9);
      }

      trendHitItems.push({
        index: idx,
        xStart: pad.left + groupW * idx,
        xEnd: pad.left + groupW * (idx + 1),
        centerX,
        bucket: b
      });
    });

    if (linePoints.length > 0) {
      ctx.strokeStyle = colors.hours;
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      linePoints.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      linePoints.forEach((pt, idx) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, idx === hoveredTrendIndex ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fillStyle = colors.hours;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = colors.surface;
        ctx.stroke();
      });
    }
  }

  function buildEmployerShiftsBuckets(periodShifts) {
    const map = new Map();

    for (const s of periodShifts) {
      const m = computeShiftMetrics(s);
      const d = parseISODate(s.date);
      let key = s.date;
      let label = '';

      if (ui.shiftsGranularity === 'day') {
        key = s.date;
        label = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      } else if (ui.shiftsGranularity === 'week') {
        const mon = getMondayOfWeek(d);
        key = toISODate(mon);
        label = `Sett ${getISOWeekNumber(d)}`;
      } else {
        key = s.date.slice(0, 7);
        label = `${MONTH_SHORT_IT[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
      }

      const bucket = map.get(key) || {
        key,
        label,
        counts: new Map(),
        hours: new Map(),
        totalCount: 0
      };
      bucket.counts.set(s.employerId, (bucket.counts.get(s.employerId) || 0) + 1);
      bucket.hours.set(s.employerId, (bucket.hours.get(s.employerId) || 0) + m.hours);
      bucket.totalCount += 1;
      map.set(key, bucket);
    }

    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
  }

  function renderEmployerShiftsChart(periodShifts) {
    if (ui.activeView !== 'dashboard') return;
    if (state.settings.visiblePanels && state.settings.visiblePanels.employerShiftsChart === false) return;

    els.shiftsGranularityButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.shiftsGranularity === ui.shiftsGranularity);
    });

    // Determine employers to display in legend & columns
    const activeEmpIds = new Set(periodShifts.map((s) => s.employerId));
    const displayEmployers = ui.employerFilter === 'all'
      ? state.employers.filter((e) => activeEmpIds.size === 0 || activeEmpIds.has(e.id) || state.employers.some((def) => def.id === e.id))
      : state.employers.filter((e) => e.id === ui.employerFilter);

    // Include any historical employer present in periodShifts but removed from state.employers
    for (const id of activeEmpIds) {
      if (!displayEmployers.some((e) => e.id === id)) {
        displayEmployers.push({ id, name: 'Altro', color: '#64748B' });
      }
    }

    els.employerShiftsLegend.innerHTML = '';
    for (const emp of displayEmployers) {
      const span = document.createElement('span');
      span.className = 'legend-item';
      span.innerHTML = `<span class="swatch" style="background:${emp.color}"></span>${escapeHtml(emp.name)}`;
      els.employerShiftsLegend.appendChild(span);
    }

    const buckets = buildEmployerShiftsBuckets(periodShifts);
    const { ctx, width, height } = setupCanvas(els.employerShiftsChart);
    ctx.clearRect(0, 0, width, height);
    employerShiftsHitItems = [];

    if (buckets.length === 0 || displayEmployers.length === 0) {
      els.employerShiftsEmptyState.hidden = false;
      return;
    }
    els.employerShiftsEmptyState.hidden = true;

    const colors = getChartColors();
    const pad = { top: 18, right: 16, bottom: 32, left: 36 };
    const plotW = Math.max(40, width - pad.left - pad.right);
    const plotH = Math.max(40, height - pad.top - pad.bottom);

    let maxCountRaw = 1;
    for (const b of buckets) {
      for (const emp of displayEmployers) {
        const c = b.counts.get(emp.id) || 0;
        if (c > maxCountRaw) maxCountRaw = c;
      }
    }
    const maxCount = Math.max(2, maxCountRaw);
    const steps = Math.min(5, maxCount);

    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.lineWidth = 1;

    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      const y = pad.top + plotH - ratio * plotH;

      ctx.strokeStyle = colors.border;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();

      const val = Math.round(maxCount * ratio);
      ctx.fillStyle = colors.textMuted;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(val), pad.left - 8, y);
    }

    const groupW = plotW / buckets.length;
    const empCount = displayEmployers.length;
    const maxGroupBarW = Math.min(54, Math.max(18, groupW * 0.62));
    const gapBetweenBars = empCount > 1 ? 4 : 0;
    const singleBarW = Math.max(6, (maxGroupBarW - gapBetweenBars * (empCount - 1)) / empCount);
    const totalBarsW = singleBarW * empCount + gapBetweenBars * (empCount - 1);

    buckets.forEach((b, idx) => {
      const centerX = pad.left + groupW * (idx + 0.5);
      const startX = centerX - totalBarsW / 2;

      if (idx === hoveredEmployerShiftsIndex) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
        ctx.fillRect(pad.left + groupW * idx + 2, pad.top, groupW - 4, plotH);
      }

      displayEmployers.forEach((emp, eIdx) => {
        const count = b.counts.get(emp.id) || 0;
        if (count > 0) {
          const barH = (count / maxCount) * plotH;
          const barX = startX + eIdx * (singleBarW + gapBetweenBars);
          ctx.fillStyle = emp.color;
          drawRoundedTopRect(ctx, barX, pad.top + plotH - barH, singleBarW, barH, 4);
        }
      });

      const labelStep = buckets.length > 14 ? Math.ceil(buckets.length / 10) : 1;
      if (idx % labelStep === 0 || idx === buckets.length - 1) {
        ctx.fillStyle = colors.textMuted;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(b.label, centerX, pad.top + plotH + 9);
      }

      employerShiftsHitItems.push({
        index: idx,
        xStart: pad.left + groupW * idx,
        xEnd: pad.left + groupW * (idx + 1),
        bucket: b,
        employers: displayEmployers
      });
    });
  }

  function renderDonut(canvas, centerEl, legendEl, slices, centerMain, centerSub, unitFormatter, subUnitFormatter) {
    const { ctx, width, height } = setupCanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const outerR = Math.min(cx, cy) - 10;
    const innerR = outerR * 0.64;
    const colors = getChartColors();

    centerEl.querySelector('.donut-center-val').textContent = centerMain;
    centerEl.querySelector('.donut-center-lbl').textContent = centerSub;

    const total = slices.reduce((acc, s) => acc + s.value, 0);
    legendEl.innerHTML = '';

    if (total <= 0 || slices.length === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, (outerR + innerR) / 2, 0, Math.PI * 2);
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = outerR - innerR;
      ctx.stroke();

      const li = document.createElement('li');
      li.className = 'donut-legend-item';
      li.innerHTML = '<span class="donut-legend-left" style="color:var(--text-muted)">Nessun dato</span>';
      legendEl.appendChild(li);
      return [];
    }

    let startAngle = -Math.PI / 2;
    const computedSlices = [];

    slices.forEach((s, idx) => {
      const frac = s.value / total;
      const sweep = frac * Math.PI * 2;
      const endAngle = startAngle + sweep;

      ctx.beginPath();
      ctx.arc(cx, cy, s.hovered ? outerR + 3 : outerR, startAngle, endAngle);
      ctx.arc(cx, cy, innerR, endAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();

      if (slices.length > 1) {
        ctx.strokeStyle = colors.surface;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      computedSlices.push({
        ...s,
        index: idx,
        pct: frac * 100,
        cx,
        cy,
        innerR,
        outerR,
        startAngle,
        endAngle
      });

      const subText = subUnitFormatter ? subUnitFormatter(s.value) : '';
      const li = document.createElement('li');
      li.className = 'donut-legend-item';
      li.innerHTML = `
        <span class="donut-legend-left">
          <span class="emp-dot" style="background:${s.color}"></span>
          <span class="donut-legend-name">${escapeHtml(s.label)}</span>
        </span>
        <span class="donut-legend-right">
          <span class="donut-legend-val">${formatNumberIT(frac * 100, 1)}% · ${unitFormatter(s.value)}</span>
          ${subText ? `<span class="eur-sub">${escapeHtml(subText)}</span>` : ''}
        </span>
      `;
      legendEl.appendChild(li);

      startAngle = endAngle;
    });

    return computedSlices;
  }

  function renderDonutCharts(periodShifts) {
    if (ui.activeView !== 'dashboard') return;
    if (state.settings.visiblePanels && state.settings.visiblePanels.employerDonuts === false) return;

    const cur = state.settings.currency;
    const showEur = isDkkCurrency();
    const sum = summarizeShifts(periodShifts);
    const employersList = Array.from(sum.byEmployer.values());

    // 1. Divisione per posto di lavoro — Per ore
    const hoursSlicesRaw = employersList
      .filter((e) => e.hours > 0)
      .sort((a, b) => b.hours - a.hours)
      .map((e, idx) => ({
        label: e.name,
        value: e.hours,
        extra: `${formatCurrency(e.grossPay, cur)} lordo${showEur ? ` (${formatEur(e.grossPay)})` : ''}`,
        color: e.color,
        hovered: idx === hoveredEmployerHoursSlice
      }));

    employerHoursSlices = renderDonut(
      els.employerHoursDonut,
      els.employerHoursCenter,
      els.employerHoursLegend,
      hoursSlicesRaw,
      formatHours(sum.hours),
      'Totale ore',
      (v) => `${formatNumberIT(v, 1)} h`,
      null
    );

    // 2. Divisione per posto di lavoro — Per DKK (lordo)
    const paySlicesRaw = employersList
      .filter((e) => e.grossPay > 0)
      .sort((a, b) => b.grossPay - a.grossPay)
      .map((e, idx) => ({
        label: e.name,
        value: e.grossPay,
        extra: `Netto stimato: ${formatCurrency(e.netPay, cur)}${showEur ? ` (${formatEur(e.netPay)})` : ''}`,
        color: e.color,
        hovered: idx === hoveredEmployerPaySlice
      }));

    employerPaySlices = renderDonut(
      els.employerPayDonut,
      els.employerPayCenter,
      els.employerPayLegend,
      paySlicesRaw,
      `${formatNumberIT(sum.grossPay, 0)} ${cur}`,
      showEur ? formatEur(sum.grossPay, 0) : 'Totale lordo',
      (v) => `${formatNumberIT(v, 0)} ${cur}`,
      showEur ? (v) => formatEur(v, 2) : null
    );
  }

  // =========================================================================
  // Rendering: Shift Log Table & Sample Banner (Home)
  // =========================================================================

  function renderSampleBanner() {
    const sampleShifts = state.shifts.filter((s) => s.isSample);
    if (sampleShifts.length === 0) {
      els.sampleBanner.hidden = true;
      return;
    }

    els.sampleBanner.hidden = false;
    els.sampleBannerCountText.textContent = sampleShifts.length === 1
      ? 'È presente 1 turno di esempio contrassegnato. Puoi eliminarlo con un clic.'
      : `Sono presenti ${sampleShifts.length} turni di esempio contrassegnati. Puoi eliminarli tutti con un clic.`;
  }

  function renderSortIndicators() {
    els.sortButtons.forEach((btn) => {
      const key = btn.dataset.sort;
      const isActive = key === ui.sortKey;
      btn.classList.toggle('active', isActive);
      const ind = btn.querySelector('.sort-ind');
      if (ind) {
        ind.textContent = isActive ? (ui.sortDir === 'asc' ? '▲' : '▼') : '';
      }
    });
  }

  function renderShiftsTable(periodShifts) {
    const cur = state.settings.currency;
    const showEur = isDkkCurrency();
    const rows = getTableFilteredShifts(periodShifts);

    els.shiftCountBadge.textContent = `${rows.length} ${rows.length === 1 ? 'turno' : 'turni'}`;
    renderSortIndicators();
    renderSampleBanner();

    els.shiftsTableBody.innerHTML = '';
    els.shiftsTableFoot.innerHTML = '';

    if (rows.length === 0) {
      els.emptyLogState.hidden = false;
      return;
    }
    els.emptyLogState.hidden = true;

    let totalHours = 0;
    let totalGross = 0;
    let totalNet = 0;

    for (const shift of rows) {
      const m = computeShiftMetrics(shift);
      const dateDisp = formatDateDisplay(shift.date);

      totalHours += m.hours;
      totalGross += m.grossPay;
      totalNet += m.netPay;

      const tr = document.createElement('tr');
      if (shift.isSample) {
        tr.classList.add('is-sample-row');
      }

      const sampleBadgeHtml = shift.isSample
        ? '<div><span class="tag-pill is-sample-tag">Esempio</span></div>'
        : '';

      const noteHtml = shift.notes
        ? `<div class="note-text" title="${escapeHtml(shift.notes)}">${escapeHtml(shift.notes)}</div>`
        : '';

      tr.innerHTML = `
        <td>
          <div class="cell-primary">${escapeHtml(dateDisp.dateStr)}</div>
          <div class="cell-sub">${escapeHtml(dateDisp.weekday)}</div>
        </td>
        <td>
          <span class="employer-badge">
            <span class="emp-dot" style="background:${m.employerColor}"></span>
            <span>${escapeHtml(m.employerName)}</span>
          </span>
        </td>
        <td>
          <div class="cell-primary tabular time-range">${escapeHtml(shift.startTime)} – ${escapeHtml(shift.endTime)}</div>
          ${m.isOvernight ? '<div class="cell-sub">+1g notturno</div>' : ''}
        </td>
        <td class="num-col">
          <div class="cell-primary">${formatHours(m.hours)}</div>
        </td>
        <td class="num-col">
          <div class="cell-primary">${formatCurrency(m.grossPay, cur)}</div>
          ${showEur ? `<div class="eur-sub">${escapeHtml(formatEur(m.grossPay))}</div>` : ''}
        </td>
        <td class="num-col">
          <div class="cell-primary accent-green">${formatCurrency(m.netPay, cur)}</div>
          ${showEur ? `<div class="eur-sub">${escapeHtml(formatEur(m.netPay))}</div>` : ''}
        </td>
        <td>
          ${sampleBadgeHtml}
          ${noteHtml}
        </td>
        <td class="actions-col">
          <div class="row-actions">
            <button type="button" class="btn-row-action edit" data-action="edit" data-id="${escapeHtml(shift.id)}" title="Modifica turno" aria-label="Modifica turno">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button type="button" class="btn-row-action delete" data-action="delete" data-id="${escapeHtml(shift.id)}" title="Elimina turno" aria-label="Elimina turno">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </td>
      `;

      els.shiftsTableBody.appendChild(tr);
    }

    const footTr = document.createElement('tr');
    footTr.innerHTML = `
      <td colspan="3">Totale (${rows.length} ${rows.length === 1 ? 'turno' : 'turni'})</td>
      <td class="num-col">${formatHours(totalHours)}</td>
      <td class="num-col">
        <div>${formatCurrency(totalGross, cur)}</div>
        ${showEur ? `<div class="eur-sub">${escapeHtml(formatEur(totalGross))}</div>` : ''}
      </td>
      <td class="num-col">
        <div class="accent-green">${formatCurrency(totalNet, cur)}</div>
        ${showEur ? `<div class="eur-sub">${escapeHtml(formatEur(totalNet))}</div>` : ''}
      </td>
      <td colspan="2"></td>
    `;
    els.shiftsTableFoot.appendChild(footTr);
  }

  // =========================================================================
  // Master Update
  // =========================================================================

  function updateAll() {
    applyTheme();
    updateCurrencyUnits();
    renderEmployerSelects();
    renderExpenseCategorySelects();
    renderPeriodHeader();
    updateLiveFormPreview();
    applyPanelVisibility();

    const periodShifts = getPeriodFilteredShifts();
    renderShiftsTable(periodShifts);
    renderKPIs(periodShifts);
    renderMonthlyGoal();
    renderExpensesPage();
    if (ui.activeView === 'dashboard') {
      renderTrendChart(periodShifts);
      renderEmployerShiftsChart(periodShifts);
      renderDonutCharts(periodShifts);
    }
  }

  // =========================================================================
  // Expenses: Calculations, Rendering, Charts & Modal
  // =========================================================================

  function getMonthKey(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  function getCategoryByName(name) {
    const clean = String(name || '').trim().toLowerCase();
    const match = state.expenseCategories.find((c) => c.name.toLowerCase() === clean);
    return match || { id: 'custom', name: String(name || 'Other').trim() || 'Other', color: '#64748B' };
  }

  function getAllExpenseCategoryNames() {
    const seen = new Set();
    const out = [];
    for (const cat of state.expenseCategories) {
      const key = cat.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(cat.name);
      }
    }
    for (const exp of state.expenses) {
      const key = String(exp.category || '').trim().toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        out.push(exp.category.trim());
      }
    }
    return out;
  }

  function getMonthlyNetIncomeForMonthKey(monthKey) {
    let netIncome = 0;
    let shiftCount = 0;
    for (const s of state.shifts) {
      if (String(s.date || '').startsWith(monthKey)) {
        netIncome += computeShiftMetrics(s).netPay;
        shiftCount += 1;
      }
    }
    return { netIncome, shiftCount };
  }

  function getMonthExpenses(monthKey) {
    return state.expenses.filter((e) => String(e.date || '').startsWith(monthKey));
  }

  function formatPercentOfNet(amount, monthlyNetIncome) {
    if (!Number.isFinite(monthlyNetIncome) || monthlyNetIncome <= 0) {
      return 'N/A';
    }
    return `${formatNumberIT((amount / monthlyNetIncome) * 100, 1)}%`;
  }

  function renderExpenseCategorySelects() {
    if (!els.expenseCategoryFilter && !els.expenseCategory) return;
    const names = getAllExpenseCategoryNames();

    if (els.expenseCategoryFilter) {
      const prevFilter = ui.expenseCategoryFilter || els.expenseCategoryFilter.value || 'all';
      els.expenseCategoryFilter.innerHTML = '<option value="all">All Categories</option>';
      for (const name of names) {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        els.expenseCategoryFilter.appendChild(opt);
      }
      if (prevFilter === 'all' || names.some((n) => n === prevFilter)) {
        els.expenseCategoryFilter.value = prevFilter;
        ui.expenseCategoryFilter = prevFilter;
      } else {
        els.expenseCategoryFilter.value = 'all';
        ui.expenseCategoryFilter = 'all';
      }
    }

    if (els.expenseCategory) {
      const prevCat = els.expenseCategory.value;
      els.expenseCategory.innerHTML = '';
      for (const cat of state.expenseCategories) {
        const opt = document.createElement('option');
        opt.value = cat.name;
        opt.textContent = cat.name;
        els.expenseCategory.appendChild(opt);
      }
      for (const name of names) {
        if (!state.expenseCategories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
          const opt = document.createElement('option');
          opt.value = name;
          opt.textContent = name;
          els.expenseCategory.appendChild(opt);
        }
      }
      if (prevCat && Array.from(els.expenseCategory.options).some((o) => o.value === prevCat)) {
        els.expenseCategory.value = prevCat;
      } else if (els.expenseCategory.options.length > 0) {
        els.expenseCategory.selectedIndex = 0;
      }
    }
  }

  function buildCategoryBadgeHtml(categoryName) {
    const cat = getCategoryByName(categoryName);
    const { r, g, b } = hexToRgb(cat.color);
    const isDark = state.settings.theme === 'dark';
    const bg = `rgba(${r}, ${g}, ${b}, ${isDark ? 0.2 : 0.12})`;
    const border = `rgba(${r}, ${g}, ${b}, ${isDark ? 0.42 : 0.3})`;
    const style = `--cat-bg:${bg};--cat-border:${border};--cat-color:${cat.color};`;
    return `<span class="expense-category-badge" style="${style}"><span class="emp-dot" style="background:${cat.color}"></span><span>${escapeHtml(cat.name)}</span></span>`;
  }

  function renderExpensesPage() {
    if (!els.expensesView) return;

    const cur = state.settings.currency;
    const showEur = isDkkCurrency();
    const mDate = ui.expenseMonthDate || new Date();
    const monthKey = getMonthKey(mDate);

    if (els.currentExpenseMonthLabel) {
      els.currentExpenseMonthLabel.textContent = `${MONTH_NAMES_IT[mDate.getMonth()]} ${mDate.getFullYear()}`;
    }

    const monthExpenses = getMonthExpenses(monthKey);
    const totalExpenses = monthExpenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
    const { netIncome, shiftCount } = getMonthlyNetIncomeForMonthKey(monthKey);
    const remaining = netIncome - totalExpenses;

    // Summary Strip
    els.expKpiCountBadge.textContent = `${monthExpenses.length} ${monthExpenses.length === 1 ? 'expense' : 'expenses'}`;
    els.expKpiTotal.textContent = formatCurrency(totalExpenses, cur);
    els.expKpiTotalEur.textContent = formatEur(totalExpenses);
    els.expKpiTotalEur.hidden = !showEur;

    els.expKpiNetIncome.textContent = formatCurrency(netIncome, cur);
    els.expKpiNetIncomeEur.textContent = formatEur(netIncome);
    els.expKpiNetIncomeEur.hidden = !showEur;
    const taxPctStr = formatNumberIT(state.settings.taxRate, state.settings.taxRate % 1 === 0 ? 0 : 1);
    els.expKpiNetIncomeSub.textContent = `From ${shiftCount} ${shiftCount === 1 ? 'shift' : 'shifts'} (-${taxPctStr}% tax)`;

    const pctText = formatPercentOfNet(totalExpenses, netIncome);
    els.expKpiPctSpent.textContent = pctText;
    const hasNet = Number.isFinite(netIncome) && netIncome > 0;
    const rawPct = hasNet ? (totalExpenses / netIncome) * 100 : 0;
    const clampedPct = Math.min(100, Math.max(0, rawPct));
    els.expPctBarFill.style.width = `${clampedPct.toFixed(1)}%`;
    els.expPctBarFill.classList.toggle('is-warn', hasNet && rawPct >= 60 && rawPct < 90);
    els.expPctBarFill.classList.toggle('is-danger', hasNet && rawPct >= 90);
    els.expKpiPctSpent.classList.toggle('accent-red', hasNet && rawPct >= 100);
    els.expKpiPctSpentSub.textContent = hasNet ? 'Share of monthly net pay' : 'No net income logged this month';

    els.expKpiRemaining.textContent = formatCurrency(remaining, cur);
    els.expKpiRemaining.classList.toggle('accent-green', remaining >= 0 && netIncome > 0);
    els.expKpiRemaining.classList.toggle('accent-red', remaining < 0);
    els.expKpiRemainingEur.textContent = formatEur(remaining);
    els.expKpiRemainingEur.hidden = !showEur;
    els.expKpiRemainingSub.textContent = remaining < 0 ? 'Over monthly net income' : 'Net income minus expenses';

    renderExpensesTable(monthExpenses, netIncome);

    if (ui.activeView === 'expenses') {
      renderExpensesCharts(monthExpenses);
    }
  }

  function renderExpensesTable(monthExpenses, netIncome) {
    const cur = state.settings.currency;
    const showEur = isDkkCurrency();
    const filterVal = ui.expenseCategoryFilter || 'all';

    const filtered = monthExpenses
      .filter((e) => filterVal === 'all' || e.category.toLowerCase() === filterVal.toLowerCase())
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

    els.expenseCountBadge.textContent = String(filtered.length);
    els.expensesTableBody.innerHTML = '';
    els.expensesTableFoot.innerHTML = '';

    if (filtered.length === 0) {
      els.emptyExpensesState.hidden = false;
      return;
    }
    els.emptyExpensesState.hidden = true;

    let filteredTotal = 0;
    for (const exp of filtered) {
      const amount = Number(exp.amount) || 0;
      filteredTotal += amount;
      const disp = formatDateDisplay(exp.date);
      const pctStr = formatPercentOfNet(amount, netIncome);

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="expense-title-cell">${escapeHtml(exp.title)}</td>
        <td>
          <div class="date-cell">
            <span class="date-main">${disp.dateStr}</span>
            <span class="date-sub">${disp.weekday}</span>
          </div>
        </td>
        <td>${buildCategoryBadgeHtml(exp.category)}</td>
        <td class="num-col">
          <div><strong>${formatCurrency(amount, cur)}</strong></div>
          ${showEur ? `<div class="eur-sub">${escapeHtml(formatEur(amount))}</div>` : ''}
        </td>
        <td class="num-col">${escapeHtml(pctStr)}</td>
        <td class="actions-col">
          <div class="row-actions">
            <button type="button" class="btn-row-action edit" data-expense-action="edit" data-id="${escapeHtml(exp.id)}" title="Edit expense" aria-label="Edit expense">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button type="button" class="btn-row-action delete" data-expense-action="delete" data-id="${escapeHtml(exp.id)}" title="Delete expense" aria-label="Delete expense">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </td>
      `;
      els.expensesTableBody.appendChild(tr);
    }

    const totalPctStr = formatPercentOfNet(filteredTotal, netIncome);
    const footTr = document.createElement('tr');
    footTr.innerHTML = `
      <td colspan="3">Total (${filtered.length} ${filtered.length === 1 ? 'expense' : 'expenses'})</td>
      <td class="num-col">
        <div>${formatCurrency(filteredTotal, cur)}</div>
        ${showEur ? `<div class="eur-sub">${escapeHtml(formatEur(filteredTotal))}</div>` : ''}
      </td>
      <td class="num-col">${escapeHtml(totalPctStr)}</td>
      <td></td>
    `;
    els.expensesTableFoot.appendChild(footTr);
  }

  function renderExpenseCategoryDonut(monthExpenses) {
    if (ui.activeView !== 'expenses' || !els.expenseCategoryDonut) return;
    const cur = state.settings.currency;
    const showEur = isDkkCurrency();

    const byCat = new Map();
    let total = 0;
    for (const exp of monthExpenses) {
      const cat = getCategoryByName(exp.category);
      const amount = Number(exp.amount) || 0;
      total += amount;
      const key = cat.name.toLowerCase();
      const prev = byCat.get(key) || { name: cat.name, color: cat.color, total: 0, count: 0 };
      prev.total += amount;
      prev.count += 1;
      byCat.set(key, prev);
    }

    const slicesRaw = Array.from(byCat.values())
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total)
      .map((c, idx) => ({
        label: c.name,
        value: c.total,
        extra: `${c.count} ${c.count === 1 ? 'expense' : 'expenses'}`,
        color: c.color,
        hovered: idx === hoveredExpenseDonutSlice
      }));

    expenseDonutSlices = renderDonut(
      els.expenseCategoryDonut,
      els.expenseCategoryCenter,
      els.expenseCategoryLegend,
      slicesRaw,
      `${formatNumberIT(total, 0)} ${cur}`,
      showEur ? formatEur(total, 0) : 'Monthly total',
      (v) => `${formatNumberIT(v, 2)} ${cur}`,
      showEur ? (v) => formatEur(v, 2) : null
    );
  }

  function buildExpenseTimeBuckets(monthExpenses) {
    const map = new Map();
    const gran = ui.expenseGranularity || 'day';
    const sourceList = gran === 'month' ? state.expenses : monthExpenses;

    for (const exp of sourceList) {
      const d = parseISODate(exp.date);
      const amount = Number(exp.amount) || 0;
      let key = exp.date;
      let label = '';

      if (gran === 'day') {
        key = exp.date;
        label = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      } else if (gran === 'week') {
        const mon = getMondayOfWeek(d);
        key = toISODate(mon);
        label = `W${getISOWeekNumber(d)}`;
      } else {
        key = exp.date.slice(0, 7);
        label = `${MONTH_SHORT_IT[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
      }

      const bucket = map.get(key) || { key, label, total: 0, count: 0 };
      bucket.total += amount;
      bucket.count += 1;
      map.set(key, bucket);
    }

    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
  }

  function renderExpenseTimeChart(monthExpenses) {
    if (ui.activeView !== 'expenses' || !els.expenseTimeChart) return;

    els.expenseGranularityButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.expenseGranularity === ui.expenseGranularity);
    });

    const buckets = buildExpenseTimeBuckets(monthExpenses);
    const { ctx, width, height } = setupCanvas(els.expenseTimeChart);
    ctx.clearRect(0, 0, width, height);
    expenseTimeHitItems = [];

    if (buckets.length === 0) {
      els.expenseTimeEmptyState.hidden = false;
      return;
    }
    els.expenseTimeEmptyState.hidden = true;

    const colors = getChartColors();
    const selectedMonthKey = getMonthKey(ui.expenseMonthDate || new Date());
    const pad = { top: 18, right: 16, bottom: 32, left: 56 };
    const plotW = Math.max(40, width - pad.left - pad.right);
    const plotH = Math.max(40, height - pad.top - pad.bottom);

    const maxRaw = Math.max(50, ...buckets.map((b) => b.total));
    const maxVal = Math.ceil(maxRaw * 1.15 / 50) * 50;
    const steps = 4;

    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.lineWidth = 1;

    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      const y = pad.top + plotH - ratio * plotH;

      ctx.strokeStyle = colors.border;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();

      const tickVal = Math.round(maxVal * ratio);
      ctx.fillStyle = colors.textMuted;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(tickVal.toLocaleString('it-IT'), pad.left - 8, y);
    }

    const groupW = plotW / buckets.length;
    const barW = Math.min(46, Math.max(10, groupW * 0.54));

    buckets.forEach((b, idx) => {
      const centerX = pad.left + groupW * (idx + 0.5);
      const isHovered = idx === hoveredExpenseTimeIndex;
      const isSelectedMonth = ui.expenseGranularity === 'month' && b.key === selectedMonthKey;

      if (isHovered) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
        ctx.fillRect(pad.left + groupW * idx + 2, pad.top, groupW - 4, plotH);
      }

      const barH = (b.total / maxVal) * plotH;
      const barX = centerX - barW / 2;
      const barY = pad.top + plotH - barH;

      ctx.fillStyle = isSelectedMonth || isHovered ? '#EC4899' : '#2563EB';
      drawRoundedTopRect(ctx, barX, barY, barW, barH, 5);

      const labelStep = buckets.length > 14 ? Math.ceil(buckets.length / 10) : 1;
      if (idx % labelStep === 0 || idx === buckets.length - 1) {
        ctx.fillStyle = colors.textMuted;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(b.label, centerX, pad.top + plotH + 9);
      }

      expenseTimeHitItems.push({
        index: idx,
        xStart: pad.left + groupW * idx,
        xEnd: pad.left + groupW * (idx + 1),
        bucket: b
      });
    });
  }

  function renderExpensesCharts(monthExpensesOverride) {
    if (ui.activeView !== 'expenses') return;
    const monthKey = getMonthKey(ui.expenseMonthDate || new Date());
    const monthExpenses = monthExpensesOverride || getMonthExpenses(monthKey);
    renderExpenseCategoryDonut(monthExpenses);
    renderExpenseTimeChart(monthExpenses);
  }

  function openExpenseModal(expenseToEdit = null) {
    if (!els.expenseModal) return;
    renderExpenseCategorySelects();
    els.expenseFormErrorMsg.hidden = true;
    els.quickCategoryInlineBox.hidden = true;
    els.quickCatName.value = '';

    if (expenseToEdit) {
      ui.editingExpenseId = expenseToEdit.id;
      els.editingExpenseId.value = expenseToEdit.id;
      els.expenseModalTitle.textContent = 'Edit Expense';
      els.submitExpenseBtn.textContent = 'Save Changes';
      els.expenseTitle.value = expenseToEdit.title;
      els.expenseAmount.value = String(expenseToEdit.amount);
      els.expenseDate.value = expenseToEdit.date;
      if (Array.from(els.expenseCategory.options).some((o) => o.value === expenseToEdit.category)) {
        els.expenseCategory.value = expenseToEdit.category;
      }
    } else {
      ui.editingExpenseId = null;
      els.editingExpenseId.value = '';
      els.expenseModalTitle.textContent = 'Add Expense';
      els.submitExpenseBtn.textContent = 'Save Expense';
      els.expenseTitle.value = '';
      els.expenseAmount.value = '';
      els.expenseDate.value = toISODate(new Date());
      if (els.expenseCategory.options.length > 0) {
        els.expenseCategory.selectedIndex = 0;
      }
    }

    els.expenseModal.hidden = false;
    setTimeout(() => els.expenseTitle.focus(), 30);
  }

  function closeExpenseModal() {
    if (!els.expenseModal) return;
    els.expenseModal.hidden = true;
    els.quickCategoryInlineBox.hidden = true;
    ui.editingExpenseId = null;
  }

  function handleQuickCreateCategory() {
    const name = els.quickCatName.value.trim();
    const color = els.quickCatColor.value || '#EC4899';
    if (!name) {
      showToast('Enter a category name.', 'error');
      els.quickCatName.focus();
      return;
    }

    const existing = state.expenseCategories.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      els.expenseCategory.value = existing.name;
      els.quickCategoryInlineBox.hidden = true;
      els.quickCatName.value = '';
      showToast(`Category "${existing.name}" already exists and was selected.`);
      return;
    }

    const newCat = { id: generateId('cat'), name, color };
    state.expenseCategories.push(newCat);
    saveState();
    renderExpenseCategorySelects();
    els.expenseCategory.value = newCat.name;
    els.quickCategoryInlineBox.hidden = true;
    els.quickCatName.value = '';
    if (!els.settingsModal.hidden) renderSettingsCategories();
    showToast(`Category "${newCat.name}" added.`);
  }

  function handleExpenseFormSubmit(e) {
    e.preventDefault();
    els.expenseFormErrorMsg.hidden = true;

    const title = els.expenseTitle.value.trim();
    const amount = Number(els.expenseAmount.value);
    const category = els.expenseCategory.value.trim();
    const date = els.expenseDate.value;

    if (!title) {
      els.expenseFormErrorMsg.textContent = 'Please enter a title.';
      els.expenseFormErrorMsg.hidden = false;
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      els.expenseFormErrorMsg.textContent = 'Please enter an amount greater than 0.';
      els.expenseFormErrorMsg.hidden = false;
      return;
    }
    if (!category) {
      els.expenseFormErrorMsg.textContent = 'Please choose a category.';
      els.expenseFormErrorMsg.hidden = false;
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      els.expenseFormErrorMsg.textContent = 'Please select a valid date.';
      els.expenseFormErrorMsg.hidden = false;
      return;
    }

    if (ui.editingExpenseId) {
      const idx = state.expenses.findIndex((exp) => exp.id === ui.editingExpenseId);
      if (idx !== -1) {
        state.expenses[idx] = { ...state.expenses[idx], title, amount, category, date };
        ui.expenseMonthDate = parseISODate(date);
        saveState();
        closeExpenseModal();
        updateAll();
        showToast(`Expense "${title}" updated.`);
        return;
      }
    }

    const newExpense = {
      id: generateId('exp'),
      title,
      amount,
      category,
      date
    };
    state.expenses.push(newExpense);
    ui.expenseMonthDate = parseISODate(date);
    saveState();
    closeExpenseModal();
    updateAll();
    showToast(`Expense "${title}" added (${formatCurrency(amount, state.settings.currency)}).`);
  }

  function deleteExpenseById(id) {
    const idx = state.expenses.findIndex((e) => e.id === id);
    if (idx === -1) return;

    const removed = state.expenses[idx];
    state.expenses.splice(idx, 1);
    saveState();
    updateAll();

    showToast('Expense deleted.', 'info', {
      label: 'Undo',
      onClick: () => {
        state.expenses.splice(Math.min(idx, state.expenses.length), 0, removed);
        saveState();
        updateAll();
      }
    });
  }

  // =========================================================================
  // Form Handling (Create / Edit Shift)
  // =========================================================================

  function resetFormToNew(persistDraftClear = true) {
    ui.editingId = null;
    state.draft = null;
    els.editingShiftId.value = '';
    els.formTitle.textContent = 'Nuovo turno';
    els.submitShiftBtn.textContent = 'Registra turno';
    els.cancelEditBtn.hidden = true;
    els.formErrorMsg.hidden = true;

    els.shiftDate.value = toISODate(new Date());
    els.shiftStart.value = '00:00';
    els.shiftEnd.value = '00:00';
    els.shiftNotes.value = '';

    updateSelectedRatePill();
    updateLiveFormPreview();
    if (persistDraftClear) {
      saveState({ skipFileWrite: true });
    }
  }

  function startEditShift(id) {
    const shift = state.shifts.find((s) => s.id === id);
    if (!shift) return;

    setActiveView('home');
    ui.editingId = id;
    els.editingShiftId.value = id;
    els.formTitle.textContent = 'Modifica turno';
    els.submitShiftBtn.textContent = 'Salva modifiche';
    els.cancelEditBtn.hidden = false;
    els.formErrorMsg.hidden = true;

    if (state.employers.some((e) => e.id === shift.employerId)) {
      els.shiftEmployer.value = shift.employerId;
    }
    els.shiftDate.value = shift.date;
    els.shiftStart.value = shift.startTime;
    els.shiftEnd.value = shift.endTime;
    els.shiftNotes.value = shift.notes || '';

    updateSelectedRatePill();
    updateLiveFormPreview();
    saveDraftFromForm();

    els.shiftForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    els.formErrorMsg.hidden = true;

    const employerId = els.shiftEmployer.value;
    const employer = getEmployerById(employerId);
    const date = els.shiftDate.value;
    const startTime = els.shiftStart.value;
    const endTime = els.shiftEnd.value;
    const notes = els.shiftNotes.value.trim();

    if (!employer) {
      showFormError('Seleziona un luogo di lavoro valido.');
      return;
    }
    if (!date) {
      showFormError('Inserisci la data del turno.');
      return;
    }

    const duration = calcNetHours(startTime, endTime);
    if (!duration.valid) {
      showFormError(duration.error);
      return;
    }

    if (ui.editingId) {
      const idx = state.shifts.findIndex((s) => s.id === ui.editingId);
      if (idx !== -1) {
        const prev = state.shifts[idx];
        const keepSnapshot = prev.employerId === employerId ? prev.baseRateSnapshot : employer.hourlyRate;
        state.shifts[idx] = {
          ...prev,
          date,
          startTime,
          endTime,
          employerId,
          baseRateSnapshot: keepSnapshot,
          notes
        };
        saveState();
        resetFormToNew();
        updateAll();
        showToast('Turno aggiornato.');
        return;
      }
    }

    const newShift = {
      id: generateId('shift'),
      date,
      startTime,
      endTime,
      employerId,
      baseRateSnapshot: employer.hourlyRate,
      notes,
      isSample: false
    };

    state.shifts.push(newShift);
    saveState();

    const shiftDateObj = parseISODate(date);
    const currentRange = getPeriodRange();
    if (currentRange && (date < currentRange.start || date > currentRange.end)) {
      ui.anchorDate = shiftDateObj;
    }

    resetFormToNew();
    updateAll();
    showToast(`Turno registrato (${formatHours(duration.hours)} · ${employer.name}).`);
  }

  function showFormError(msg) {
    els.formErrorMsg.textContent = msg;
    els.formErrorMsg.hidden = false;
  }

  // =========================================================================
  // Delete & Sample Removal (with Undo)
  // =========================================================================

  function deleteShiftById(id) {
    const idx = state.shifts.findIndex((s) => s.id === id);
    if (idx === -1) return;

    const removed = state.shifts[idx];
    state.shifts.splice(idx, 1);
    if (ui.editingId === id) {
      resetFormToNew();
    }
    saveState();
    updateAll();

    showToast('Turno eliminato.', 'info', {
      label: 'Annulla',
      onClick: () => {
        state.shifts.splice(Math.min(idx, state.shifts.length), 0, removed);
        saveState();
        updateAll();
      }
    });
  }

  function clearAllSampleShifts() {
    const removed = state.shifts.filter((s) => s.isSample);
    if (removed.length === 0) return;

    state.shifts = state.shifts.filter((s) => !s.isSample);
    if (ui.editingId && removed.some((r) => r.id === ui.editingId)) {
      resetFormToNew();
    }
    saveState();
    updateAll();

    showToast(`Eliminati ${removed.length} turni di esempio.`, 'info', {
      label: 'Ripristina',
      onClick: () => {
        state.shifts.push(...removed);
        saveState();
        updateAll();
      }
    });
  }

  // =========================================================================
  // Export CSV & JSON / Import JSON
  // =========================================================================

  function csvDecimal(num, decimals = 2) {
    const safe = Number.isFinite(num) ? num : 0;
    return safe.toFixed(decimals).replace('.', ',');
  }

  function csvEscape(val) {
    const str = String(val === null || val === undefined ? '' : val);
    if (/[;"\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function buildCsvContent(shiftsToExport) {
    const cur = state.settings.currency;
    const headers = [
      'Data',
      'Giorno',
      'Luogo di lavoro',
      'Ora inizio',
      'Ora fine',
      'Notturno',
      'Ore nette',
      `Tariffa base (${cur}/h)`,
      `Lordo (${cur})`,
      'Lordo (EUR)',
      'Trattenute %',
      `Netto stimato (${cur})`,
      'Netto stimato (EUR)',
      'Note'
    ];

    const lines = [headers.map(csvEscape).join(';')];
    const sorted = [...shiftsToExport].sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));

    for (const s of sorted) {
      const m = computeShiftMetrics(s);
      const disp = formatDateDisplay(s.date);
      const row = [
        disp.dateStr,
        disp.weekday,
        m.employerName,
        s.startTime,
        s.endTime,
        m.isOvernight ? 'Sì' : 'No',
        csvDecimal(m.hours, 2),
        csvDecimal(m.baseRate, 2),
        csvDecimal(m.grossPay, 2),
        csvDecimal(dkkToEur(m.grossPay), 2),
        csvDecimal(Number(state.settings.taxRate) || 0, 1),
        csvDecimal(m.netPay, 2),
        csvDecimal(dkkToEur(m.netPay), 2),
        s.notes || ''
      ];
      lines.push(row.map(csvEscape).join(';'));
    }

    return '\uFEFF' + lines.join('\r\n');
  }

  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCSV() {
    closeMobileSidebar();
    const periodShifts = getPeriodFilteredShifts();
    const list = periodShifts.length > 0 ? getTableFilteredShifts(periodShifts) : state.shifts;
    if (list.length === 0) {
      showToast('Nessun turno da esportare in CSV.', 'error');
      return;
    }

    const csv = buildCsvContent(list);
    const dateSlug = toISODate(new Date());
    triggerDownload(`turni_paga_${dateSlug}.csv`, csv, 'text/csv;charset=utf-8');
    showToast(`Esportati ${list.length} turni in CSV (separatore ;).`);
  }

  function buildExpensesCsvContent(expensesToExport) {
    const cur = state.settings.currency;
    const headers = [
      'Data',
      'Titolo',
      'Categoria',
      `Importo (${cur})`,
      'Importo (EUR)',
      '% Netto mensile'
    ];

    const lines = [headers.map(csvEscape).join(';')];
    const sorted = [...expensesToExport].sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));

    for (const exp of sorted) {
      const disp = formatDateDisplay(exp.date);
      const monthKey = exp.date.slice(0, 7);
      const { netIncome } = getMonthlyNetIncomeForMonthKey(monthKey);
      const pctStr = formatPercentOfNet(exp.amount, netIncome);

      const row = [
        disp.dateStr,
        exp.title,
        exp.category,
        csvDecimal(exp.amount, 2),
        csvDecimal(dkkToEur(exp.amount), 2),
        pctStr
      ];
      lines.push(row.map(csvEscape).join(';'));
    }

    return '\uFEFF' + lines.join('\r\n');
  }

  function exportExpensesCSV() {
    closeMobileSidebar();
    const monthKey = getMonthKey(ui.expenseMonthDate || new Date());
    const monthList = getMonthExpenses(monthKey);
    const list = monthList.length > 0 ? monthList : state.expenses;
    if (list.length === 0) {
      showToast('Nessuna spesa da esportare in CSV.', 'error');
      return;
    }

    const csv = buildExpensesCsvContent(list);
    const dateSlug = toISODate(new Date());
    triggerDownload(`spese_${dateSlug}.csv`, csv, 'text/csv;charset=utf-8');
    showToast(`Esportate ${list.length} spese in CSV (separatore ;).`);
  }

  function exportJSON() {
    closeMobileSidebar();
    const payload = {
      app: 'Shifts',
      version: 5,
      exportedAt: new Date().toISOString(),
      data: state
    };
    const json = JSON.stringify(payload, null, 2);
    const dateSlug = toISODate(new Date());
    triggerDownload(`backup_turni_${dateSlug}.json`, json, 'application/json;charset=utf-8');
    showToast('Backup JSON scaricato.');
  }

  function handleImportJSON(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const payload = parsed && parsed.data ? parsed.data : parsed;
        if (!payload || !Array.isArray(payload.shifts) || !Array.isArray(payload.employers)) {
          throw new Error('Formato JSON non valido.');
        }

        const rawSettings = payload.settings || {};
        state.settings = {
          ...DEFAULT_SETTINGS,
          currency: String(rawSettings.currency || DEFAULT_SETTINGS.currency),
          taxRate: Number.isFinite(Number(rawSettings.taxRate)) ? Number(rawSettings.taxRate) : DEFAULT_SETTINGS.taxRate,
          goalType: rawSettings.goalType === 'hours' ? 'hours' : 'net',
          goalNetAmount: Number(rawSettings.goalNetAmount) || DEFAULT_SETTINGS.goalNetAmount,
          goalHours: Number(rawSettings.goalHours) || DEFAULT_SETTINGS.goalHours,
          theme: rawSettings.theme === 'dark' ? 'dark' : 'light',
          visiblePanels: normalizeVisiblePanels(rawSettings.visiblePanels)
        };
        state.employers = payload.employers.length > 0
          ? payload.employers.map(normalizeEmployer)
          : DEFAULT_EMPLOYERS.map((e) => ({ ...e }));
        state.presets = Array.isArray(payload.presets)
          ? payload.presets.map(normalizePreset)
          : DEFAULT_PRESETS.map((p) => ({ ...p }));
        state.shifts = payload.shifts.map(normalizeShift);
        state.expenseCategories = Array.isArray(payload.expenseCategories) && payload.expenseCategories.length > 0
          ? payload.expenseCategories.map(normalizeExpenseCategory)
          : DEFAULT_EXPENSE_CATEGORIES.map((c) => ({ ...c }));
        state.expenses = Array.isArray(payload.expenses)
          ? payload.expenses.map(normalizeExpense)
          : [];

        saveState();
        resetFormToNew();
        updateAll();
        showToast(`Importati ${state.shifts.length} turni e ${state.expenses.length} spese dal backup JSON.`);
      } catch (err) {
        showToast(err.message || 'Errore durante la lettura del file JSON.', 'error');
      } finally {
        els.importJsonInput.value = '';
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  // =========================================================================
  // Modals: Settings & Quick Add Employer
  // =========================================================================

  function openSettingsModal() {
    closeMobileSidebar();
    els.settingCurrency.value = state.settings.currency;
    els.settingTaxRate.value = String(state.settings.taxRate);
    els.settingGoalNet.value = String(state.settings.goalNetAmount);
    els.settingGoalHours.value = String(state.settings.goalHours);

    renderSettingsPanels();
    renderSettingsPresets();
    renderSettingsEmployers();
    renderSettingsCategories();
    els.settingsModal.hidden = false;
  }

  function closeSettingsModal() {
    els.settingsModal.hidden = true;
  }

  function renderSettingsPanels() {
    const vp = state.settings.visiblePanels || DEFAULT_VISIBLE_PANELS;
    els.settingsPanelsList.innerHTML = '';

    for (const panel of DASHBOARD_PANELS) {
      const label = document.createElement('label');
      label.className = 'panel-toggle-item';

      const text = document.createElement('span');
      text.textContent = panel.label;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = vp[panel.id] !== false;
      checkbox.dataset.settingPanel = panel.id;
      checkbox.addEventListener('change', () => {
        setPanelVisibility(panel.id, checkbox.checked);
      });

      label.appendChild(text);
      label.appendChild(checkbox);
      els.settingsPanelsList.appendChild(label);
    }
  }

  function renderSettingsPresets() {
    if (!els.settingsPresetsList) return;
    els.settingsPresetsList.innerHTML = '';

    if (state.presets.length === 0) {
      const p = document.createElement('p');
      p.className = 'field-hint';
      p.style.margin = '0';
      p.textContent = 'Nessun turno pre-settato. Aggiungine uno qui sotto.';
      els.settingsPresetsList.appendChild(p);
      return;
    }

    for (const preset of state.presets) {
      const row = document.createElement('div');
      row.className = 'preset-setting-row';

      const labelInput = document.createElement('input');
      labelInput.type = 'text';
      labelInput.className = 'text-input compact';
      labelInput.value = preset.label;
      labelInput.maxLength = 20;
      labelInput.placeholder = 'Etichetta';

      const startInput = document.createElement('input');
      startInput.type = 'time';
      startInput.className = 'text-input compact';
      startInput.value = preset.startTime;

      const endInput = document.createElement('input');
      endInput.type = 'time';
      endInput.className = 'text-input compact';
      endInput.value = preset.endTime;

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn btn-outline btn-sm';
      saveBtn.textContent = 'Salva';
      saveBtn.addEventListener('click', () => {
        const sVal = startInput.value;
        const eVal = endInput.value;
        if (!sVal || !eVal || sVal === eVal) {
          showToast('Inserisci orari di inizio e fine validi.', 'error');
          return;
        }
        const newLabel = labelInput.value.trim() || `${sVal.slice(0, 2)}-${eVal.slice(0, 2)}`;
        preset.label = newLabel;
        preset.startTime = sVal;
        preset.endTime = eVal;
        saveState();
        renderShiftPresets();
        renderSettingsPresets();
        showToast(`Preset "${newLabel}" aggiornato.`);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger-soft btn-sm';
      delBtn.textContent = 'Elimina';
      delBtn.addEventListener('click', () => {
        state.presets = state.presets.filter((p) => p.id !== preset.id);
        saveState();
        renderShiftPresets();
        renderSettingsPresets();
        showToast(`Preset "${preset.label}" eliminato.`);
      });

      row.appendChild(labelInput);
      row.appendChild(startInput);
      row.appendChild(endInput);
      row.appendChild(saveBtn);
      row.appendChild(delBtn);
      els.settingsPresetsList.appendChild(row);
    }
  }

  function renderSettingsEmployers() {
    els.settingsEmployersList.innerHTML = '';

    for (const emp of state.employers) {
      const row = document.createElement('div');
      row.className = 'employer-setting-row';

      const colorInput = document.createElement('input');
      colorInput.type = 'color';
      colorInput.className = 'color-input';
      colorInput.value = emp.color;
      colorInput.title = 'Colore';

      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.className = 'text-input compact';
      nameInput.value = emp.name;
      nameInput.maxLength = 36;

      const rateInput = document.createElement('input');
      rateInput.type = 'number';
      rateInput.className = 'text-input compact';
      rateInput.min = '1';
      rateInput.step = '0.5';
      rateInput.value = String(emp.hourlyRate);

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn btn-outline btn-sm';
      saveBtn.textContent = 'Salva';
      saveBtn.addEventListener('click', () => {
        const newName = nameInput.value.trim();
        const newRate = Number(rateInput.value);
        if (!newName || !Number.isFinite(newRate) || newRate <= 0) {
          showToast('Inserisci un nome valido e una tariffa maggiore di 0.', 'error');
          return;
        }
        emp.name = newName;
        emp.hourlyRate = newRate;
        emp.color = colorInput.value;
        saveState();
        updateAll();
        renderSettingsEmployers();
        showToast(`Aggiornato ${emp.name} (${formatNumberIT(emp.hourlyRate, 0)} ${state.settings.currency}/h).`);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger-soft btn-sm';
      delBtn.textContent = 'Elimina';
      delBtn.disabled = state.employers.length <= 1;
      delBtn.title = state.employers.length <= 1 ? 'Deve rimanere almeno un datore' : 'Elimina luogo di lavoro';
      delBtn.addEventListener('click', () => {
        if (state.employers.length <= 1) return;
        state.employers = state.employers.filter((e) => e.id !== emp.id);
        saveState();
        updateAll();
        renderSettingsEmployers();
        showToast(`Rimosso ${emp.name}.`);
      });

      row.appendChild(colorInput);
      row.appendChild(nameInput);
      row.appendChild(rateInput);
      row.appendChild(saveBtn);
      row.appendChild(delBtn);
      els.settingsEmployersList.appendChild(row);
    }
  }

  function renderSettingsCategories() {
    if (!els.settingsCategoriesList) return;
    els.settingsCategoriesList.innerHTML = '';

    for (const cat of state.expenseCategories) {
      const row = document.createElement('div');
      row.className = 'category-setting-row';

      const colorInput = document.createElement('input');
      colorInput.type = 'color';
      colorInput.className = 'color-input';
      colorInput.value = cat.color;
      colorInput.title = 'Colore categoria';

      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.className = 'text-input compact';
      nameInput.value = cat.name;
      nameInput.maxLength = 30;

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn btn-outline btn-sm';
      saveBtn.textContent = 'Salva';
      saveBtn.addEventListener('click', () => {
        const newName = nameInput.value.trim();
        if (!newName) {
          showToast('Inserisci un nome categoria valido.', 'error');
          return;
        }
        const duplicate = state.expenseCategories.some((c) => c.id !== cat.id && c.name.toLowerCase() === newName.toLowerCase());
        if (duplicate) {
          showToast(`La categoria "${newName}" esiste già.`, 'error');
          return;
        }
        const oldName = cat.name;
        cat.name = newName;
        cat.color = colorInput.value;
        if (oldName !== newName) {
          for (const exp of state.expenses) {
            if (exp.category.toLowerCase() === oldName.toLowerCase()) {
              exp.category = newName;
            }
          }
          if (ui.expenseCategoryFilter && ui.expenseCategoryFilter.toLowerCase() === oldName.toLowerCase()) {
            ui.expenseCategoryFilter = newName;
          }
        }
        saveState();
        updateAll();
        renderSettingsCategories();
        showToast(`Categoria "${newName}" aggiornata.`);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger-soft btn-sm';
      delBtn.textContent = 'Elimina';
      delBtn.disabled = state.expenseCategories.length <= 1;
      delBtn.title = state.expenseCategories.length <= 1 ? 'Deve rimanere almeno una categoria' : 'Elimina categoria';
      delBtn.addEventListener('click', () => {
        if (state.expenseCategories.length <= 1) return;
        state.expenseCategories = state.expenseCategories.filter((c) => c.id !== cat.id);
        saveState();
        updateAll();
        renderSettingsCategories();
        showToast(`Categoria "${cat.name}" eliminata.`);
      });

      row.appendChild(colorInput);
      row.appendChild(nameInput);
      row.appendChild(saveBtn);
      row.appendChild(delBtn);
      els.settingsCategoriesList.appendChild(row);
    }
  }

  function openQuickEmployerModal() {
    els.quickEmpName.value = '';
    els.quickEmpRate.value = '140';
    els.quickEmployerModal.hidden = false;
    setTimeout(() => els.quickEmpName.focus(), 30);
  }

  function closeQuickEmployerModal() {
    els.quickEmployerModal.hidden = true;
  }

  // =========================================================================
  // Toasts & Helpers
  // =========================================================================

  function showToast(message, type = 'info', action = null) {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'toast-error' : ''}`;

    const span = document.createElement('span');
    span.textContent = message;
    toast.appendChild(span);

    if (action && typeof action.onClick === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo';
      btn.textContent = action.label;
      btn.addEventListener('click', () => {
        action.onClick();
        toast.remove();
      });
      toast.appendChild(btn);
    }

    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      if (toast.isConnected) toast.remove();
    }, action ? 6000 : 3500);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // =========================================================================
  // Chart Hover Interactions
  // =========================================================================

  function updateDonutTooltipDynamic(canvas, slices, ev, valueFormatter, onChange, tooltipEl = els.donutTooltip) {
    if (!slices || slices.length === 0 || !tooltipEl) return;
    const rect = canvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;

    const first = slices[0];
    const dx = x - first.cx;
    const dy = y - first.cy;
    const dist = Math.hypot(dx, dy);

    let matched = null;
    if (dist >= first.innerR && dist <= first.outerR + 6) {
      let angle = Math.atan2(dy, dx);
      if (angle < -Math.PI / 2) angle += Math.PI * 2;
      matched = slices.find((s) => angle >= s.startAngle && angle <= s.endAngle) || null;
    }

    onChange(matched ? matched.index : -1);
    if (!matched) {
      tooltipEl.hidden = true;
      return;
    }

    tooltipEl.innerHTML = `
      <div style="font-weight:700;">${escapeHtml(matched.label)}</div>
      <div>${valueFormatter(matched.value)} (${formatNumberIT(matched.pct, 1)}%)</div>
      ${matched.extra ? `<div style="opacity:0.85;">${escapeHtml(matched.extra)}</div>` : ''}
    `;
    tooltipEl.hidden = false;
    const cardRect = canvas.closest('.chart-card').getBoundingClientRect();
    const tipW = tooltipEl.offsetWidth || 160;
    const leftPos = Math.min(cardRect.width - tipW - 8, Math.max(8, ev.clientX - cardRect.left + 12));
    const topPos = Math.max(8, ev.clientY - cardRect.top - 48);
    tooltipEl.style.left = `${leftPos}px`;
    tooltipEl.style.top = `${topPos}px`;
  }

  function bindChartInteractions() {
    els.trendChart.addEventListener('mousemove', (ev) => {
      if (trendHitItems.length === 0) return;
      const rect = els.trendChart.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;

      const hit = trendHitItems.find((item) => x >= item.xStart && x <= item.xEnd);
      if (!hit) {
        if (hoveredTrendIndex !== -1) {
          hoveredTrendIndex = -1;
          els.trendTooltip.hidden = true;
          renderTrendChart(getPeriodFilteredShifts());
        }
        return;
      }

      if (hoveredTrendIndex !== hit.index) {
        hoveredTrendIndex = hit.index;
        renderTrendChart(getPeriodFilteredShifts());
      }

      const cur = state.settings.currency;
      const showEur = isDkkCurrency();
      const b = hit.bucket;
      els.trendTooltip.innerHTML = `
        <div style="font-weight:700;margin-bottom:2px;">${escapeHtml(b.label)} (${b.count} ${b.count === 1 ? 'turno' : 'turni'})</div>
        <div>Lordo: <strong>${formatCurrency(b.gross, cur)}</strong>${showEur ? ` (${formatEur(b.gross)})` : ''}</div>
        <div>Netto stimato: <strong>${formatCurrency(b.net, cur)}</strong>${showEur ? ` (${formatEur(b.net)})` : ''}</div>
        <div>Ore: <strong>${formatHours(b.hours)}</strong></div>
      `;
      els.trendTooltip.hidden = false;

      const tipW = els.trendTooltip.offsetWidth || 180;
      const leftPos = Math.min(rect.width - tipW - 8, Math.max(8, x + 12));
      const topPos = Math.max(8, y - 54);
      els.trendTooltip.style.left = `${leftPos}px`;
      els.trendTooltip.style.top = `${topPos}px`;
    });

    els.trendChart.addEventListener('mouseleave', () => {
      if (hoveredTrendIndex !== -1) {
        hoveredTrendIndex = -1;
        renderTrendChart(getPeriodFilteredShifts());
      }
      els.trendTooltip.hidden = true;
    });

    if (els.employerShiftsChart) {
      els.employerShiftsChart.addEventListener('mousemove', (ev) => {
        if (employerShiftsHitItems.length === 0) return;
        const rect = els.employerShiftsChart.getBoundingClientRect();
        const x = ev.clientX - rect.left;
        const y = ev.clientY - rect.top;

        const hit = employerShiftsHitItems.find((item) => x >= item.xStart && x <= item.xEnd);
        if (!hit) {
          if (hoveredEmployerShiftsIndex !== -1) {
            hoveredEmployerShiftsIndex = -1;
            els.employerShiftsTooltip.hidden = true;
            renderEmployerShiftsChart(getPeriodFilteredShifts());
          }
          return;
        }

        if (hoveredEmployerShiftsIndex !== hit.index) {
          hoveredEmployerShiftsIndex = hit.index;
          renderEmployerShiftsChart(getPeriodFilteredShifts());
        }

        const b = hit.bucket;
        const rowsHtml = hit.employers.map((emp) => {
          const c = b.counts.get(emp.id) || 0;
          const h = b.hours.get(emp.id) || 0;
          return `<div><span class="emp-dot" style="display:inline-block;background:${emp.color};margin-right:5px;"></span>${escapeHtml(emp.name)}: <strong>${c} ${c === 1 ? 'turno' : 'turni'}</strong> (${formatHours(h)})</div>`;
        }).join('');

        els.employerShiftsTooltip.innerHTML = `
          <div style="font-weight:700;margin-bottom:3px;">${escapeHtml(b.label)} · Tot: ${b.totalCount}</div>
          ${rowsHtml}
        `;
        els.employerShiftsTooltip.hidden = false;

        const tipW = els.employerShiftsTooltip.offsetWidth || 180;
        const leftPos = Math.min(rect.width - tipW - 8, Math.max(8, x + 12));
        const topPos = Math.max(8, y - 54);
        els.employerShiftsTooltip.style.left = `${leftPos}px`;
        els.employerShiftsTooltip.style.top = `${topPos}px`;
      });

      els.employerShiftsChart.addEventListener('mouseleave', () => {
        if (hoveredEmployerShiftsIndex !== -1) {
          hoveredEmployerShiftsIndex = -1;
          renderEmployerShiftsChart(getPeriodFilteredShifts());
        }
        els.employerShiftsTooltip.hidden = true;
      });
    }

    els.employerHoursDonut.addEventListener('mousemove', (ev) => {
      updateDonutTooltipDynamic(els.employerHoursDonut, employerHoursSlices, ev, (v) => formatHours(v), (idx) => {
        if (hoveredEmployerHoursSlice !== idx) {
          hoveredEmployerHoursSlice = idx;
          renderDonutCharts(getPeriodFilteredShifts());
        }
      });
    });
    els.employerHoursDonut.addEventListener('mouseleave', () => {
      if (hoveredEmployerHoursSlice !== -1) {
        hoveredEmployerHoursSlice = -1;
        renderDonutCharts(getPeriodFilteredShifts());
      }
      els.donutTooltip.hidden = true;
    });

    els.employerPayDonut.addEventListener('mousemove', (ev) => {
      const showEur = isDkkCurrency();
      updateDonutTooltipDynamic(
        els.employerPayDonut,
        employerPaySlices,
        ev,
        (v) => `${formatCurrency(v, state.settings.currency)}${showEur ? ` (${formatEur(v)})` : ''}`,
        (idx) => {
          if (hoveredEmployerPaySlice !== idx) {
            hoveredEmployerPaySlice = idx;
            renderDonutCharts(getPeriodFilteredShifts());
          }
        }
      );
    });
    els.employerPayDonut.addEventListener('mouseleave', () => {
      if (hoveredEmployerPaySlice !== -1) {
        hoveredEmployerPaySlice = -1;
        renderDonutCharts(getPeriodFilteredShifts());
      }
      els.donutTooltip.hidden = true;
    });

    if (els.expenseCategoryDonut) {
      els.expenseCategoryDonut.addEventListener('mousemove', (ev) => {
        const showEur = isDkkCurrency();
        updateDonutTooltipDynamic(
          els.expenseCategoryDonut,
          expenseDonutSlices,
          ev,
          (v) => `${formatCurrency(v, state.settings.currency)}${showEur ? ` (${formatEur(v)})` : ''}`,
          (idx) => {
            if (hoveredExpenseDonutSlice !== idx) {
              hoveredExpenseDonutSlice = idx;
              renderExpenseCategoryDonut(getMonthExpenses(getMonthKey(ui.expenseMonthDate || new Date())));
            }
          },
          els.expenseDonutTooltip
        );
      });

      els.expenseCategoryDonut.addEventListener('mouseleave', () => {
        if (hoveredExpenseDonutSlice !== -1) {
          hoveredExpenseDonutSlice = -1;
          renderExpenseCategoryDonut(getMonthExpenses(getMonthKey(ui.expenseMonthDate || new Date())));
        }
        if (els.expenseDonutTooltip) els.expenseDonutTooltip.hidden = true;
      });
    }

    if (els.expenseTimeChart) {
      els.expenseTimeChart.addEventListener('mousemove', (ev) => {
        if (expenseTimeHitItems.length === 0) return;
        const rect = els.expenseTimeChart.getBoundingClientRect();
        const x = ev.clientX - rect.left;
        const y = ev.clientY - rect.top;

        const hit = expenseTimeHitItems.find((item) => x >= item.xStart && x <= item.xEnd);
        if (!hit) {
          if (hoveredExpenseTimeIndex !== -1) {
            hoveredExpenseTimeIndex = -1;
            els.expenseTimeTooltip.hidden = true;
            renderExpenseTimeChart(getMonthExpenses(getMonthKey(ui.expenseMonthDate || new Date())));
          }
          return;
        }

        if (hoveredExpenseTimeIndex !== hit.index) {
          hoveredExpenseTimeIndex = hit.index;
          renderExpenseTimeChart(getMonthExpenses(getMonthKey(ui.expenseMonthDate || new Date())));
        }

        const cur = state.settings.currency;
        const showEur = isDkkCurrency();
        const b = hit.bucket;
        els.expenseTimeTooltip.innerHTML = `
          <div style="font-weight:700;margin-bottom:2px;">${escapeHtml(b.label)} (${b.count} ${b.count === 1 ? 'expense' : 'expenses'})</div>
          <div>Total: <strong>${formatCurrency(b.total, cur)}</strong>${showEur ? ` (${formatEur(b.total)})` : ''}</div>
        `;
        els.expenseTimeTooltip.hidden = false;

        const tipW = els.expenseTimeTooltip.offsetWidth || 170;
        const leftPos = Math.min(rect.width - tipW - 8, Math.max(8, x + 12));
        const topPos = Math.max(8, y - 48);
        els.expenseTimeTooltip.style.left = `${leftPos}px`;
        els.expenseTimeTooltip.style.top = `${topPos}px`;
      });

      els.expenseTimeChart.addEventListener('mouseleave', () => {
        if (hoveredExpenseTimeIndex !== -1) {
          hoveredExpenseTimeIndex = -1;
          renderExpenseTimeChart(getMonthExpenses(getMonthKey(ui.expenseMonthDate || new Date())));
        }
        if (els.expenseTimeTooltip) els.expenseTimeTooltip.hidden = true;
      });
    }
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================

  function toggleTheme() {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
    if (ui.activeView === 'dashboard') {
      const periodShifts = getPeriodFilteredShifts();
      renderTrendChart(periodShifts);
      renderEmployerShiftsChart(periodShifts);
      renderDonutCharts(periodShifts);
    } else if (ui.activeView === 'expenses') {
      renderExpensesPage();
    }
  }

  function bindEvents() {
    // Sidebar navigation & mobile drawer
    els.navHomeBtn.addEventListener('click', () => setActiveView('home'));
    els.navDashboardBtn.addEventListener('click', () => setActiveView('dashboard'));
    if (els.navExpensesBtn) {
      els.navExpensesBtn.addEventListener('click', () => setActiveView('expenses'));
    }
    [els.tabShiftsBtn, els.mobileTabShiftsBtn].forEach((btn) => {
      if (btn) btn.addEventListener('click', () => setActiveView(ui.lastShiftsView || 'home'));
    });
    [els.tabExpensesBtn, els.mobileTabExpensesBtn].forEach((btn) => {
      if (btn) btn.addEventListener('click', () => setActiveView('expenses'));
    });
    els.exportMenuBtn.addEventListener('click', () => toggleExportSubmenu());
    els.mobileMenuBtn.addEventListener('click', openMobileSidebar);
    els.closeSidebarBtn.addEventListener('click', closeMobileSidebar);
    els.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    // Dashboard panel eye buttons
    els.hidePanelButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const panelId = btn.dataset.hidePanel;
        if (panelId) setPanelVisibility(panelId, false);
      });
    });

    // Theme toggles
    els.themeToggleBtn.addEventListener('click', toggleTheme);
    els.mobileThemeBtn.addEventListener('click', toggleTheme);

    // Sidebar export / import / settings
    els.exportCsvBtn.addEventListener('click', exportCSV);
    if (els.exportExpensesCsvBtn) {
      els.exportExpensesCsvBtn.addEventListener('click', exportExpensesCSV);
    }
    els.exportJsonBtn.addEventListener('click', exportJSON);
    els.importJsonBtn.addEventListener('click', () => {
      closeMobileSidebar();
      els.importJsonInput.click();
    });
    els.importJsonInput.addEventListener('change', (e) => handleImportJSON(e.target.files[0]));
    if (els.linkAutoFileBtn) {
      els.linkAutoFileBtn.addEventListener('click', linkAutoSaveFile);
    }

    els.openSettingsBtn.addEventListener('click', openSettingsModal);
    els.editGoalBtn.addEventListener('click', openSettingsModal);
    els.closeSettingsBtn.addEventListener('click', closeSettingsModal);
    els.settingsModal.addEventListener('click', (e) => {
      if (e.target === els.settingsModal) closeSettingsModal();
    });

    // Period & employer filters
    els.periodButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.periodType = btn.dataset.period;
        if (ui.periodType === 'week') {
          ui.granularity = 'day';
          ui.shiftsGranularity = 'day';
        } else if (ui.periodType === 'month') {
          ui.granularity = 'week';
          ui.shiftsGranularity = 'week';
        } else {
          ui.granularity = 'month';
          ui.shiftsGranularity = 'month';
        }
        saveState({ skipFileWrite: true });
        updateAll();
      });
    });

    els.prevPeriodBtn.addEventListener('click', () => {
      const a = ui.anchorDate;
      if (ui.periodType === 'week') ui.anchorDate = addDays(a, -7);
      else if (ui.periodType === 'month') ui.anchorDate = new Date(a.getFullYear(), a.getMonth() - 1, 1);
      else if (ui.periodType === 'year') ui.anchorDate = new Date(a.getFullYear() - 1, a.getMonth(), 1);
      saveState({ skipFileWrite: true });
      updateAll();
    });

    els.nextPeriodBtn.addEventListener('click', () => {
      const a = ui.anchorDate;
      if (ui.periodType === 'week') ui.anchorDate = addDays(a, 7);
      else if (ui.periodType === 'month') ui.anchorDate = new Date(a.getFullYear(), a.getMonth() + 1, 1);
      else if (ui.periodType === 'year') ui.anchorDate = new Date(a.getFullYear() + 1, a.getMonth(), 1);
      saveState({ skipFileWrite: true });
      updateAll();
    });

    els.todayPeriodBtn.addEventListener('click', () => {
      ui.anchorDate = new Date();
      saveState({ skipFileWrite: true });
      updateAll();
    });

    els.employerFilter.addEventListener('change', () => {
      ui.employerFilter = els.employerFilter.value;
      saveState({ skipFileWrite: true });
      updateAll();
    });

    // Quick shift entry form & live draft persistence
    els.shiftEmployer.addEventListener('change', () => {
      updateSelectedRatePill();
      updateLiveFormPreview();
      saveDraftFromForm();
    });

    [els.shiftDate, els.shiftStart, els.shiftEnd].forEach((input) => {
      input.addEventListener('input', () => {
        updateLiveFormPreview();
        saveDraftFromForm();
      });
    });

    els.shiftNotes.addEventListener('input', saveDraftFromForm);

    els.shiftForm.addEventListener('submit', handleFormSubmit);
    els.cancelEditBtn.addEventListener('click', () => resetFormToNew(true));

    // Quick add employer modal
    els.quickAddEmployerBtn.addEventListener('click', openQuickEmployerModal);
    els.closeQuickEmployerBtn.addEventListener('click', closeQuickEmployerModal);
    els.cancelQuickEmployerBtn.addEventListener('click', closeQuickEmployerModal);
    els.quickEmployerModal.addEventListener('click', (e) => {
      if (e.target === els.quickEmployerModal) closeQuickEmployerModal();
    });

    els.quickEmployerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = els.quickEmpName.value.trim();
      const rate = Number(els.quickEmpRate.value);
      const color = els.quickEmpColor.value || '#7C3AED';
      if (!name || !Number.isFinite(rate) || rate <= 0) return;

      const newEmp = { id: generateId('emp'), name, hourlyRate: rate, color };
      state.employers.push(newEmp);
      saveState();
      renderEmployerSelects();
      els.shiftEmployer.value = newEmp.id;
      updateSelectedRatePill();
      updateLiveFormPreview();
      updateAll();
      closeQuickEmployerModal();
      showToast(`Aggiunto ${newEmp.name} (${formatNumberIT(rate, 0)} ${state.settings.currency}/h).`);
    });

    // Monthly goal toggle
    els.goalTypeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.goalType = btn.dataset.goalType === 'hours' ? 'hours' : 'net';
        saveState();
        renderMonthlyGoal();
      });
    });

    // Chart granularity toggles
    els.granularityButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.granularity = btn.dataset.granularity;
        saveState({ skipFileWrite: true });
        renderTrendChart(getPeriodFilteredShifts());
      });
    });

    els.shiftsGranularityButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.shiftsGranularity = btn.dataset.shiftsGranularity;
        saveState({ skipFileWrite: true });
        renderEmployerShiftsChart(getPeriodFilteredShifts());
      });
    });

    // Table search, sort & row actions
    els.searchInput.addEventListener('input', () => {
      ui.searchQuery = els.searchInput.value;
      saveState({ skipFileWrite: true });
      renderShiftsTable(getPeriodFilteredShifts());
    });

    els.sortButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.sort;
        if (ui.sortKey === key) {
          ui.sortDir = ui.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          ui.sortKey = key;
          ui.sortDir = key === 'employer' ? 'asc' : 'desc';
        }
        saveState({ skipFileWrite: true });
        renderShiftsTable(getPeriodFilteredShifts());
      });
    });

    els.shiftsTableBody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      if (action === 'edit') startEditShift(id);
      else if (action === 'delete') deleteShiftById(id);
    });

    els.clearSamplesBtn.addEventListener('click', clearAllSampleShifts);

    // Settings modal actions
    els.saveGeneralSettingsBtn.addEventListener('click', () => {
      const cur = (els.settingCurrency.value || 'DKK').trim().toUpperCase();
      const taxRate = Math.min(80, Math.max(0, Number(els.settingTaxRate.value) || 0));
      const goalNet = Math.max(1, Number(els.settingGoalNet.value) || 12000);
      const goalHours = Math.max(1, Number(els.settingGoalHours.value) || 120);

      state.settings.currency = cur || 'DKK';
      state.settings.taxRate = taxRate;
      state.settings.goalNetAmount = goalNet;
      state.settings.goalHours = goalHours;

      saveState();
      updateAll();
      showToast('Impostazioni salvate.');
    });

    if (els.addPresetSettingsForm) {
      els.addPresetSettingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const startTime = els.newPresetStart.value;
        const endTime = els.newPresetEnd.value;
        if (!startTime || !endTime || startTime === endTime) {
          showToast('Inserisci orari di inizio e fine validi.', 'error');
          return;
        }
        const label = els.newPresetLabel.value.trim() || `${startTime.slice(0, 2)}-${endTime.slice(0, 2)}`;
        state.presets.push({ id: generateId('preset'), label, startTime, endTime });
        saveState();
        els.newPresetLabel.value = '';
        renderShiftPresets();
        renderSettingsPresets();
        showToast(`Preset "${label}" aggiunto.`);
      });
    }

    els.addEmployerSettingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = els.newEmployerName.value.trim();
      const rate = Number(els.newEmployerRate.value);
      const color = els.newEmployerColor.value || '#0D9488';

      if (!name || !Number.isFinite(rate) || rate <= 0) {
        showToast('Inserisci nome e tariffa oraria validi.', 'error');
        return;
      }

      state.employers.push({ id: generateId('emp'), name, hourlyRate: rate, color });
      saveState();
      els.newEmployerName.value = '';
      els.newEmployerRate.value = '';
      renderSettingsEmployers();
      updateAll();
      showToast(`Luogo di lavoro "${name}" aggiunto.`);
    });

    if (els.addCategorySettingsForm) {
      els.addCategorySettingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = els.newCategoryName.value.trim();
        const color = els.newCategoryColor.value || '#EC4899';
        if (!name) {
          showToast('Inserisci un nome categoria valido.', 'error');
          return;
        }
        if (state.expenseCategories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
          showToast(`La categoria "${name}" esiste già.`, 'error');
          return;
        }
        state.expenseCategories.push({ id: generateId('cat'), name, color });
        saveState();
        els.newCategoryName.value = '';
        renderSettingsCategories();
        updateAll();
        showToast(`Categoria "${name}" aggiunta.`);
      });
    }

    // Expenses page interactions
    if (els.prevExpenseMonthBtn) {
      els.prevExpenseMonthBtn.addEventListener('click', () => {
        const d = ui.expenseMonthDate || new Date();
        ui.expenseMonthDate = new Date(d.getFullYear(), d.getMonth() - 1, 1);
        renderExpensesPage();
      });
    }
    if (els.nextExpenseMonthBtn) {
      els.nextExpenseMonthBtn.addEventListener('click', () => {
        const d = ui.expenseMonthDate || new Date();
        ui.expenseMonthDate = new Date(d.getFullYear(), d.getMonth() + 1, 1);
        renderExpensesPage();
      });
    }
    if (els.todayExpenseMonthBtn) {
      els.todayExpenseMonthBtn.addEventListener('click', () => {
        ui.expenseMonthDate = new Date();
        renderExpensesPage();
      });
    }
    if (els.addExpenseBtn) {
      els.addExpenseBtn.addEventListener('click', () => openExpenseModal(null));
    }
    if (els.expenseCategoryFilter) {
      els.expenseCategoryFilter.addEventListener('change', () => {
        ui.expenseCategoryFilter = els.expenseCategoryFilter.value;
        saveState({ skipFileWrite: true });
        renderExpensesPage();
      });
    }
    els.expenseGranularityButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.expenseGranularity = btn.dataset.expenseGranularity;
        saveState({ skipFileWrite: true });
        renderExpensesCharts();
      });
    });
    if (els.expensesTableBody) {
      els.expensesTableBody.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-expense-action]');
        if (!btn) return;
        const action = btn.dataset.expenseAction;
        const id = btn.dataset.id;
        if (action === 'edit') {
          const exp = state.expenses.find((x) => x.id === id);
          if (exp) openExpenseModal(exp);
        } else if (action === 'delete') {
          deleteExpenseById(id);
        }
      });
    }

    // Expense modal & quick category inline creator
    if (els.closeExpenseModalBtn) els.closeExpenseModalBtn.addEventListener('click', closeExpenseModal);
    if (els.cancelExpenseBtn) els.cancelExpenseBtn.addEventListener('click', closeExpenseModal);
    if (els.expenseModal) {
      els.expenseModal.addEventListener('click', (e) => {
        if (e.target === els.expenseModal) closeExpenseModal();
      });
    }
    if (els.expenseForm) {
      els.expenseForm.addEventListener('submit', handleExpenseFormSubmit);
    }
    if (els.quickAddCategoryBtn) {
      els.quickAddCategoryBtn.addEventListener('click', () => {
        const nextHidden = !els.quickCategoryInlineBox.hidden;
        els.quickCategoryInlineBox.hidden = nextHidden;
        if (!nextHidden) {
          els.quickCatName.value = '';
          setTimeout(() => els.quickCatName.focus(), 20);
        }
      });
    }
    if (els.cancelQuickCatBtn) {
      els.cancelQuickCatBtn.addEventListener('click', () => {
        els.quickCategoryInlineBox.hidden = true;
        els.quickCatName.value = '';
      });
    }
    if (els.saveQuickCatBtn) {
      els.saveQuickCatBtn.addEventListener('click', handleQuickCreateCategory);
    }
    if (els.quickCatName) {
      els.quickCatName.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleQuickCreateCategory();
        }
      });
    }

    els.settingsRestoreSamplesBtn.addEventListener('click', () => {
      const existingIds = new Set(state.shifts.map((s) => s.id));
      const samples = buildSampleShiftsForCurrentMonth().filter((s) => !existingIds.has(s.id));
      state.shifts.push(...samples);
      saveState();
      updateAll();
      closeSettingsModal();
      showToast('Ripristinati i 3 turni di esempio.');
    });

    els.settingsClearAllBtn.addEventListener('click', () => {
      if (state.shifts.length === 0) {
        showToast('Il registro è già vuoto.');
        return;
      }
      const backup = [...state.shifts];
      state.shifts = [];
      resetFormToNew();
      saveState();
      updateAll();
      closeSettingsModal();
      showToast('Tutti i turni sono stati eliminati.', 'info', {
        label: 'Annulla',
        onClick: () => {
          state.shifts = backup;
          saveState();
          updateAll();
        }
      });
    });

    // Escape closes modals or mobile sidebar
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.settingsModal.hidden) closeSettingsModal();
        if (!els.quickEmployerModal.hidden) closeQuickEmployerModal();
        if (els.expenseModal && !els.expenseModal.hidden) closeExpenseModal();
        if (els.sidebar.classList.contains('open')) closeMobileSidebar();
      }
    });

    // ResizeObserver for crisp charts when Dashboard or Expenses is visible
    if (typeof ResizeObserver === 'function') {
      let resizeRaf = 0;
      const ro = new ResizeObserver(() => {
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => {
          resizeRaf = 0;
          if (ui.activeView === 'dashboard') {
            const periodShifts = getPeriodFilteredShifts();
            renderTrendChart(periodShifts);
            renderEmployerShiftsChart(periodShifts);
            renderDonutCharts(periodShifts);
          } else if (ui.activeView === 'expenses') {
            renderExpensesCharts();
          }
        });
      });
      ro.observe(els.chartsGrid);
      if (els.expensesChartsGrid) ro.observe(els.expensesChartsGrid);
    } else {
      window.addEventListener('resize', () => {
        if (ui.activeView === 'dashboard') {
          const periodShifts = getPeriodFilteredShifts();
          renderTrendChart(periodShifts);
          renderEmployerShiftsChart(periodShifts);
          renderDonutCharts(periodShifts);
        } else if (ui.activeView === 'expenses') {
          renderExpensesCharts();
        }
      });
    }

    // Guaranteed persistence when closing/hiding the tab or browser
    window.addEventListener('pagehide', flushAllBeforeClose);
    window.addEventListener('beforeunload', flushAllBeforeClose);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushAllBeforeClose();
      }
    });

    bindChartInteractions();
  }

  // =========================================================================
  // Auth, Cloud Migration & PWA Service Worker
  // =========================================================================

  function setAuthMode(mode) {
    authMode = mode === 'register' ? 'register' : 'login';
    const isReg = authMode === 'register';
    els.authTabLogin.classList.toggle('active', !isReg);
    els.authTabLogin.setAttribute('aria-selected', String(!isReg));
    els.authTabRegister.classList.toggle('active', isReg);
    els.authTabRegister.setAttribute('aria-selected', String(isReg));
    els.authSubmitBtn.textContent = isReg ? 'Crea account' : 'Accedi';
    els.authPassword.setAttribute('autocomplete', isReg ? 'new-password' : 'current-password');
    els.authErrorMsg.hidden = true;
  }

  function translateAuthError(code) {
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Email o password non corretti.';
      case 'auth/email-already-in-use':
        return 'Questa email è già registrata. Prova ad accedere.';
      case 'auth/weak-password':
        return 'La password deve contenere almeno 6 caratteri.';
      case 'auth/invalid-email':
        return 'Inserisci un indirizzo email valido.';
      case 'auth/network-request-failed':
        return 'Connessione assente. Controlla la rete e riprova.';
      case 'auth/too-many-requests':
        return 'Troppi tentativi. Attendi qualche istante e riprova.';
      default:
        return 'Accesso non riuscito. Verifica i dati e riprova.';
    }
  }

  function bindAuthAndMigrationEvents() {
    els.authTabLogin.addEventListener('click', () => setAuthMode('login'));
    els.authTabRegister.addEventListener('click', () => setAuthMode('register'));

    els.authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      els.authErrorMsg.hidden = true;

      const email = els.authEmail.value.trim();
      const password = els.authPassword.value;
      if (!email || !password) {
        els.authErrorMsg.textContent = 'Inserisci email e password.';
        els.authErrorMsg.hidden = false;
        return;
      }

      els.authSubmitBtn.disabled = true;
      const prevLabel = els.authSubmitBtn.textContent;
      els.authSubmitBtn.textContent = authMode === 'register' ? 'Registrazione...' : 'Accesso...';

      try {
        if (authMode === 'register') {
          await createUserWithEmailAndPassword(auth, email, password);
        } else {
          await signInWithEmailAndPassword(auth, email, password);
        }
        els.authForm.reset();
      } catch (err) {
        els.authErrorMsg.textContent = translateAuthError(err && err.code);
        els.authErrorMsg.hidden = false;
      } finally {
        els.authSubmitBtn.disabled = false;
        els.authSubmitBtn.textContent = prevLabel;
      }
    });

    els.logoutBtn.addEventListener('click', async () => {
      try {
        await signOut(auth);
        showToast('Sei uscito dal tuo account.');
      } catch (_) {
        showToast('Errore durante la disconnessione.', 'error');
      }
    });

    els.migrateCloudBtn.addEventListener('click', () => {
      if (!pendingMigrationData || !currentUser) return;
      applyParsedPayload(pendingMigrationData);
      pendingMigrationData = null;
      els.migrationBanner.hidden = true;
      renderEmployerSelects();
      restoreDraftToForm();
      updateAll();
      saveState();
      showToast(`Importati ${state.shifts.length} turni nel cloud!`);
    });

    els.dismissMigrationBtn.addEventListener('click', () => {
      pendingMigrationData = null;
      els.migrationBanner.hidden = true;
      resetInMemoryState();
      updateAll();
      saveState();
      showToast('Account cloud inizializzato da zero.');
    });

    window.addEventListener('online', () => {
      if (currentUser) setSyncStatus('synced');
    });
    window.addEventListener('offline', () => {
      if (currentUser) setSyncStatus('offline');
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const isSecure = window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    if (!isSecure) return;

    const register = () => {
      navigator.serviceWorker.register('./service-worker.js').catch((err) => {
        console.error('Registrazione Service Worker fallita:', err);
      });
    };

    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register);
    }
  }

  // =========================================================================
  // Initialization
  // =========================================================================

  function init() {
    applyTheme();
    bindEvents();
    bindAuthAndMigrationEvents();
    registerServiceWorker();

    idbGet(IDB_HANDLE_KEY).then((savedHandle) => {
      if (savedHandle) {
        autoFileHandle = savedHandle;
        if (els.linkAutoFileText) {
          els.linkAutoFileText.textContent = `File collegato: ${savedHandle.name}`;
        }
      }
    });

    onAuthStateChanged(auth, (user) => {
      if (els.authLoading) els.authLoading.hidden = true;

      if (!user) {
        currentUser = null;
        pendingMigrationData = null;
        if (unsubscribeSnapshot) {
          unsubscribeSnapshot();
          unsubscribeSnapshot = null;
        }
        resetInMemoryState();
        els.appLayout.hidden = true;
        els.migrationBanner.hidden = true;
        els.authOverlay.hidden = false;
        els.authCard.hidden = false;
        return;
      }

      currentUser = user;
      els.authOverlay.hidden = true;
      els.authCard.hidden = true;
      els.appLayout.hidden = false;

      if (els.userEmailChip) {
        els.userEmailChip.textContent = user.email || '';
        els.userEmailChip.hidden = !user.email;
      }

      loadUserLocalUiAndCache(user.uid);
      renderEmployerSelects();
      restoreDraftToForm();
      setActiveView(ui.activeView, false);
      updateAll();
      attachFirestoreListener(user.uid);
    });
  }

  init();
