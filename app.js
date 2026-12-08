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
    { id: 'kpiHours', label: 'Ore totali lavorate', labelEn: 'Total hours worked', shortLabel: 'Ore totali', shortLabelEn: 'Total hours' },
    { id: 'kpiGross', label: 'Guadagno lordo', labelEn: 'Gross pay', shortLabel: 'Guadagno lordo', shortLabelEn: 'Gross pay' },
    { id: 'kpiNet', label: 'Netto stimato', labelEn: 'Estimated net', shortLabel: 'Netto stimato', shortLabelEn: 'Estimated net' },
    { id: 'kpiRate', label: 'Tariffa media oraria', labelEn: 'Average hourly rate', shortLabel: 'Tariffa media', shortLabelEn: 'Avg rate' },
    { id: 'goal', label: 'Obiettivo mensile', labelEn: 'Monthly goal', shortLabel: 'Obiettivo mensile', shortLabelEn: 'Monthly goal' },
    { id: 'trendChart', label: 'Andamento guadagni e ore', labelEn: 'Earnings & hours trend', shortLabel: 'Andamento', shortLabelEn: 'Trend' },
    { id: 'employerShiftsChart', label: 'Turni per posto di lavoro', labelEn: 'Shifts by workplace', shortLabel: 'Turni per posto', shortLabelEn: 'Shifts/place' },
    { id: 'employerDonuts', label: 'Divisione per posto di lavoro', labelEn: 'Workplace breakdown', shortLabel: 'Divisione locali', shortLabelEn: 'Breakdown' }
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
    { id: 'cat_housing', name: 'Casa / Affitto', nameIt: 'Casa / Affitto', nameEn: 'Housing', color: '#2563EB' },
    { id: 'cat_groceries', name: 'Spesa / Cibo', nameIt: 'Spesa / Cibo', nameEn: 'Groceries', color: '#10B981' },
    { id: 'cat_transport', name: 'Trasporti', nameIt: 'Trasporti', nameEn: 'Transport', color: '#F59E0B' },
    { id: 'cat_dining', name: 'Ristoranti e Caffè', nameIt: 'Ristoranti e Caffè', nameEn: 'Dining & Coffee', color: '#EC4899' },
    { id: 'cat_utilities', name: 'Bollette', nameIt: 'Bollette', nameEn: 'Utilities', color: '#8B5CF6' },
    { id: 'cat_leisure', name: 'Svago', nameIt: 'Svago', nameEn: 'Leisure', color: '#06B6D4' },
    { id: 'cat_other', name: 'Altro', nameIt: 'Altro', nameEn: 'Other', color: '#64748B' }
  ];

  const DEFAULT_SUMMARY_ROWS = [
    { id: 'days', labelIt: 'Giorni', labelEn: 'Days', section: 'main', kind: 'auto', visible: true },
    { id: 'hours', labelIt: 'Ore', labelEn: 'Hours', section: 'main', kind: 'auto', visible: true },
    { id: 'gross_hour', labelIt: 'Lordo/ora', labelEn: 'Gross/hour', section: 'main', kind: 'auto', visible: true },
    { id: 'tips', labelIt: 'Mance', labelEn: 'Tips', section: 'main', kind: 'manual', unit: 'currency', visible: true },
    { id: 'total_gross', labelIt: 'Lordo totale', labelEn: 'Total gross', section: 'main', kind: 'auto', emphasis: true, visible: true },
    { id: 'am_rate', labelIt: 'Aliquota AM-Bidrag', labelEn: 'AM-Bidrag rate', section: 'main', kind: 'auto', visible: true },
    { id: 'am_amount', labelIt: 'Importo AM-Bidrag', labelEn: 'AM-Bidrag amount', section: 'main', kind: 'auto', visible: true },
    { id: 'pre_tax', labelIt: 'Reddito pre-tasse', labelEn: 'Pre-tax income', section: 'main', kind: 'auto', visible: true },
    { id: 'exemption', labelIt: 'Esenzione', labelEn: 'Exemption', section: 'main', kind: 'manual', unit: 'currency', visible: true },
    { id: 'taxable', labelIt: 'Imponibile', labelEn: 'Taxable', section: 'main', kind: 'auto', visible: true },
    { id: 'tax_rate', labelIt: 'Aliquota tasse', labelEn: 'Rate', section: 'main', kind: 'auto', visible: true },
    { id: 'tax_paid', labelIt: 'Tasse pagate', labelEn: 'Tax paid', section: 'main', kind: 'auto', visible: true },
    { id: 'net', labelIt: 'Netto', labelEn: 'Net', section: 'main', kind: 'auto', isNet: true, visible: true },
    { id: 'net_eur', labelIt: 'In Euro', labelEn: 'In Euros', section: 'main', kind: 'auto', italic: true, visible: true },
    { id: 'net_hour', labelIt: 'Netto/ora', labelEn: 'Net/hour', section: 'main', kind: 'auto', visible: true },
    { id: 'net_hour_eur', labelIt: 'In Euro', labelEn: 'In Euros', section: 'main', kind: 'auto', italic: true, visible: true },
    { id: 'expected_net', labelIt: 'Netto previsto', labelEn: 'Expected net', section: 'compare', kind: 'auto', emphasis: true, visible: true },
    { id: 'real_net', labelIt: 'Netto reale', labelEn: 'Real net', section: 'compare', kind: 'manual', unit: 'currency', visible: true },
    { id: 'difference', labelIt: 'Differenza', labelEn: 'Difference', section: 'compare', kind: 'auto', visible: true },
    { id: 'diff_pct', labelIt: '%', labelEn: '%', section: 'compare', kind: 'auto', visible: true }
  ];

  const DEFAULT_SETTINGS = {
    language: 'it',
    currency: 'DKK',
    taxRate: 38,
    amBidragRate: 8,
    goalType: 'net',
    goalNetAmount: 12000,
    goalHours: 120,
    theme: 'light',
    visiblePanels: { ...DEFAULT_VISIBLE_PANELS }
  };

  const MONTH_NAMES_BY_LANG = {
    it: ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  };

  const MONTH_SHORT_BY_LANG = {
    it: ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  };

  const WEEKDAY_SHORT_BY_LANG = {
    it: ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'],
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  };

  const I18N = {
    it: {
      'auth.checking': 'Verifica accesso...',
      'auth.loginTab': 'Accedi',
      'auth.registerTab': 'Registrati',
      'auth.email': 'Email',
      'auth.emailPlaceholder': 'nome@esempio.com',
      'auth.password': 'Password',
      'auth.passwordPlaceholder': 'Almeno 6 caratteri',
      'auth.loginBtn': 'Accedi',
      'auth.registerBtn': 'Crea account',
      'auth.loggingIn': 'Accesso...',
      'auth.registering': 'Registrazione...',
      'nav.home': 'Shifts',
      'nav.dashboard': 'Dashboard',
      'nav.summary': 'Resoconto',
      'nav.expenses': 'Spese',
      'nav.export': 'Esporta',
      'nav.exportShiftsCsv': 'Esporta CSV (Excel)',
      'nav.exportShiftsCsvTitle': 'Esporta i turni in formato CSV per Excel',
      'nav.exportExpensesCsv': 'Esporta Spese CSV (Excel)',
      'nav.exportExpensesCsvTitle': 'Esporta le spese in formato CSV per Excel',
      'nav.exportJson': 'Esporta backup JSON',
      'nav.exportJsonTitle': 'Scarica backup completo in JSON',
      'nav.importJson': 'Importa backup JSON',
      'nav.importJsonTitle': 'Ripristina backup da file JSON',
      'nav.autoFile': 'Salvataggio su file (.json)',
      'nav.autoFileTitle': 'Collega un file JSON sul computer per salvare automaticamente anche su disco',
      'nav.settings': 'Impostazioni',
      'nav.settingsTitle': 'Impostazioni datori, lingua, valuta e pannelli',
      'theme.dark': 'Tema scuro',
      'theme.light': 'Tema chiaro',
      'sync.synced': 'Sincronizzato',
      'sync.syncing': 'Sincronizzazione...',
      'sync.offline': 'Offline',
      'sync.error': 'Errore sync',
      'sync.badgeOffline': 'Offline · salvato in locale',
      'sync.badgeError': 'Errore sincronizzazione cloud',
      'sync.badgeSyncing': 'Sincronizzazione cloud...',
      'sync.badgeSynced': 'Cloud sincronizzato ({time})',
      'header.logout': 'Esci',
      'header.logoutTitle': "Esci dall'account",
      'period.week': 'Settimana',
      'period.month': 'Mese',
      'period.year': 'Anno',
      'period.all': 'Tutto',
      'period.allLabel': 'Tutti i periodi',
      'period.prev': 'Periodo precedente',
      'period.next': 'Periodo successivo',
      'period.today': 'Oggi',
      'period.todayTitle': 'Torna al periodo corrente',
      'filter.workplace': 'Luogo di lavoro',
      'filter.allEmployers': 'Tutti i datori',
      'migration.import': 'Importa nel cloud',
      'migration.dismiss': 'Inizia da zero',
      'shiftForm.newTitle': 'Nuovo turno',
      'shiftForm.editTitle': 'Modifica turno',
      'shiftForm.workplace': 'Luogo di lavoro',
      'shiftForm.addWorkplaceTitle': 'Aggiungi un nuovo datore di lavoro',
      'shiftForm.date': 'Data turno',
      'shiftForm.presets': 'Turni pre-settati',
      'shiftForm.noPresets': 'Nessun preset (aggiungili in Impostazioni)',
      'shiftForm.start': 'Inizio',
      'shiftForm.end': 'Fine',
      'shiftForm.overnight': '+1g',
      'shiftForm.notes': 'Note sul turno',
      'shiftForm.notesPlaceholder': 'Es. servizio serale, inventario, sostituzione...',
      'shiftForm.submitNew': 'Registra turno',
      'shiftForm.submitEdit': 'Salva modifiche',
      'shiftForm.cancelEdit': 'Annulla modifica',
      'shiftsLog.title': 'Registro turni',
      'shiftsLog.searchPlaceholder': 'Cerca note, luogo o data...',
      'shiftsLog.sampleBadge': 'Esempio',
      'shiftsLog.clearSamples': 'Elimina tutti i turni di esempio',
      'shiftsLog.empty': 'Nessun turno trovato',
      'table.date': 'Data',
      'table.workplace': 'Luogo',
      'table.time': 'Orario',
      'table.hours': 'Ore',
      'table.gross': 'Lordo',
      'table.net': 'Netto',
      'table.notes': 'Note',
      'table.actions': 'Azioni',
      'kpi.totalHours': 'Ore totali lavorate',
      'kpi.grossPay': 'Guadagno lordo',
      'kpi.avgPerShift': 'Media per turno: {val}',
      'kpi.netEstimated': 'Netto stimato (-{tax}%)',
      'kpi.taxesEstimated': 'Tasse stimate: {val}',
      'kpi.avgRate': 'Tariffa media oraria',
      'kpi.rateSub': 'Netto: {rate}/h · {hrs} h/turno',
      'goal.title': 'Obiettivo mensile',
      'goal.netBtn': 'Netto',
      'goal.hoursBtn': 'Ore (h)',
      'goal.editBtn': 'Modifica obiettivo',
      'goal.of': '{achieved} su {target}',
      'goal.remaining': 'Mancano {val}',
      'goal.exceeded': 'Obiettivo superato di {val}!',
      'charts.trendTitle': 'Andamento guadagni e ore',
      'charts.shiftsByEmpTitle': 'Turni per posto di lavoro',
      'charts.splitTitle': 'Divisione per posto di lavoro',
      'charts.byHours': 'Per ore lavorate',
      'charts.totalHoursLbl': 'Totale ore',
      'charts.byCurrencyPrefix': 'Per',
      'charts.grossLower': 'lordo',
      'charts.totalGrossLbl': 'Totale lordo',
      'charts.gross': 'Lordo',
      'charts.net': 'Netto stimato',
      'charts.hours': 'Ore lavorate',
      'charts.emptyShifts': 'Nessun turno nel periodo selezionato',
      'charts.noData': 'Nessun dato',
      'granularity.days': 'Giorni',
      'granularity.weeks': 'Settimane',
      'granularity.months': 'Mesi',
      'granularity.day': 'Giorno',
      'granularity.week': 'Settimana',
      'granularity.month': 'Mese',
      'dock.label': 'Pannelli nascosti (clicca per ripristinare):',
      'expenses.addBtn': '+ Aggiungi spesa',
      'expenses.totalMonthly': 'Spese mensili totali',
      'expenses.monthlyNetIncome': 'Netto mensile',
      'expenses.pctSpent': '% del netto speso',
      'expenses.remaining': 'Saldo rimanente',
      'expenses.categoryBreakdown': 'Ripartizione per categoria',
      'expenses.overTime': 'Andamento spese',
      'expenses.noDataChart': 'Nessuna spesa da mostrare.',
      'expenses.listTitle': 'Spese del mese',
      'expenses.category': 'Categoria',
      'expenses.allCategories': 'Tutte le categorie',
      'expenses.colTitle': 'Titolo',
      'expenses.colCategory': 'Categoria',
      'expenses.colAmount': 'Importo',
      'expenses.colPctNet': '% Netto mensile',
      'expenses.emptyList': 'Nessuna spesa registrata per questo periodo.',
      'expenses.monthlyTotalLbl': 'Totale mese',
      'settings.title': 'Impostazioni',
      'settings.generalHeading': 'Parametri generali e obiettivo',
      'settings.language': 'Lingua',
      'settings.currency': 'Valuta principale',
      'settings.taxRate': 'Trattenute / Tasse stimate (%)',
      'settings.amBidragRate': 'AM-Bidrag (%)',
      'settings.goalNet': 'Obiettivo mensile netto',
      'settings.goalHours': 'Obiettivo mensile ore (h)',
      'settings.eurHint': 'Tasso di conversione EUR predefinito: 1 EUR = 7,47 DKK.',
      'settings.saveParams': 'Salva parametri',
      'settings.panelsHeading': 'Pannelli visibili nella Dashboard',
      'settings.presetsHeading': 'Turni pre-settati (orari rapidi)',
      'settings.presetLabelPlaceholder': 'Etichetta (es. 17-23)',
      'settings.employersHeading': 'Luoghi di lavoro e tariffe base',
      'settings.newEmployerPlaceholder': 'Nuovo datore (es. Café)',
      'settings.ratePlaceholder': 'Tariffa/h',
      'settings.categoriesHeading': 'Categorie spese',
      'settings.newCategoryPlaceholder': 'Nuova categoria (es. Scarpe)',
      'settings.summaryRowsHeading': 'Voci tabella Resoconto',
      'settings.summaryRowItPlaceholder': 'Voce IT (es. Bonus)',
      'settings.summarySectionMain': 'Tabella principale',
      'settings.summarySectionCompare': 'Confronto netto',
      'summary.editBtn': 'Modifica nomi voci',
      'summary.totalCol': 'TOTALE',
      'summary.grossSu': 'gross SU',
      'summary.suTax': 'SU tax',
      'summary.netSu': 'net SU',
      'summary.totalNetTitle': 'Netto totale',
      'settings.dataHeading': 'Dati e backup locale',
      'settings.restoreSamples': 'Ripristina 3 turni di esempio',
      'settings.clearAll': 'Svuota tutti i turni',
      'quickEmp.title': 'Nuovo luogo di lavoro',
      'quickEmp.name': 'Nome datore / locale',
      'quickEmp.namePlaceholder': 'Es. Osteria Nord',
      'quickEmp.rate': 'Tariffa base',
      'quickEmp.saveSelect': 'Salva e seleziona',
      'expenseModal.addTitle': 'Aggiungi spesa',
      'expenseModal.editTitle': 'Modifica spesa',
      'expenseModal.titlePlaceholder': 'Es. Spesa supermercato',
      'expenseModal.newCatBtn': '+ Nuova',
      'expenseModal.newCatPlaceholder': 'Nome categoria',
      'expenseModal.saveNew': 'Salva spesa',
      'expenseModal.saveEdit': 'Salva modifiche',
      'common.add': 'Aggiungi',
      'common.save': 'Salva',
      'common.delete': 'Elimina',
      'common.cancel': 'Annulla',
      'common.undo': 'Annulla',
      'common.color': 'Colore',
      'common.hourUnit': 'ora',
      'common.translationAuto': 'Traduzione EN (auto)',
      'common.translationLabel': 'Traduzione EN (auto se vuoto)',
      'common.total': 'Totale'
    },
    en: {
      'auth.checking': 'Checking sign-in...',
      'auth.loginTab': 'Sign in',
      'auth.registerTab': 'Register',
      'auth.email': 'Email',
      'auth.emailPlaceholder': 'name@example.com',
      'auth.password': 'Password',
      'auth.passwordPlaceholder': 'At least 6 characters',
      'auth.loginBtn': 'Sign in',
      'auth.registerBtn': 'Create account',
      'auth.loggingIn': 'Signing in...',
      'auth.registering': 'Creating account...',
      'nav.home': 'Shifts',
      'nav.dashboard': 'Dashboard',
      'nav.summary': 'Summary',
      'nav.expenses': 'Expenses',
      'nav.export': 'Export',
      'nav.exportShiftsCsv': 'Export Shifts CSV (Excel)',
      'nav.exportShiftsCsvTitle': 'Export shifts in CSV format for Excel',
      'nav.exportExpensesCsv': 'Export Expenses CSV (Excel)',
      'nav.exportExpensesCsvTitle': 'Export expenses in CSV format for Excel',
      'nav.exportJson': 'Export JSON backup',
      'nav.exportJsonTitle': 'Download full JSON backup',
      'nav.importJson': 'Import JSON backup',
      'nav.importJsonTitle': 'Restore backup from JSON file',
      'nav.autoFile': 'Auto-save to file (.json)',
      'nav.autoFileTitle': 'Link a local JSON file on your computer to auto-save to disk',
      'nav.settings': 'Settings',
      'nav.settingsTitle': 'Settings for workplaces, language, currency, and panels',
      'theme.dark': 'Dark theme',
      'theme.light': 'Light theme',
      'sync.synced': 'Synced',
      'sync.syncing': 'Syncing...',
      'sync.offline': 'Offline',
      'sync.error': 'Sync error',
      'sync.badgeOffline': 'Offline · saved locally',
      'sync.badgeError': 'Cloud sync error',
      'sync.badgeSyncing': 'Syncing to cloud...',
      'sync.badgeSynced': 'Cloud synced ({time})',
      'header.logout': 'Sign out',
      'header.logoutTitle': 'Sign out of account',
      'period.week': 'Week',
      'period.month': 'Month',
      'period.year': 'Year',
      'period.all': 'All',
      'period.allLabel': 'All periods',
      'period.prev': 'Previous period',
      'period.next': 'Next period',
      'period.today': 'Today',
      'period.todayTitle': 'Jump to current period',
      'filter.workplace': 'Workplace',
      'filter.allEmployers': 'All workplaces',
      'migration.import': 'Import to cloud',
      'migration.dismiss': 'Start fresh',
      'shiftForm.newTitle': 'New shift',
      'shiftForm.editTitle': 'Edit shift',
      'shiftForm.workplace': 'Workplace',
      'shiftForm.addWorkplaceTitle': 'Add a new workplace',
      'shiftForm.date': 'Shift date',
      'shiftForm.presets': 'Shift presets',
      'shiftForm.noPresets': 'No presets (add them in Settings)',
      'shiftForm.start': 'Start',
      'shiftForm.end': 'End',
      'shiftForm.overnight': '+1d',
      'shiftForm.notes': 'Shift notes',
      'shiftForm.notesPlaceholder': 'e.g. evening service, inventory, cover...',
      'shiftForm.submitNew': 'Log shift',
      'shiftForm.submitEdit': 'Save changes',
      'shiftForm.cancelEdit': 'Cancel edit',
      'shiftsLog.title': 'Shift Log',
      'shiftsLog.searchPlaceholder': 'Search notes, workplace or date...',
      'shiftsLog.sampleBadge': 'Sample',
      'shiftsLog.clearSamples': 'Delete all sample shifts',
      'shiftsLog.empty': 'No shifts found',
      'table.date': 'Date',
      'table.workplace': 'Workplace',
      'table.time': 'Time',
      'table.hours': 'Hours',
      'table.gross': 'Gross',
      'table.net': 'Net',
      'table.notes': 'Notes',
      'table.actions': 'Actions',
      'kpi.totalHours': 'Total hours worked',
      'kpi.grossPay': 'Gross pay',
      'kpi.avgPerShift': 'Average per shift: {val}',
      'kpi.netEstimated': 'Estimated net (-{tax}%)',
      'kpi.taxesEstimated': 'Estimated tax: {val}',
      'kpi.avgRate': 'Average hourly rate',
      'kpi.rateSub': 'Net: {rate}/h · {hrs} h/shift',
      'goal.title': 'Monthly goal',
      'goal.netBtn': 'Net',
      'goal.hoursBtn': 'Hours (h)',
      'goal.editBtn': 'Edit goal',
      'goal.of': '{achieved} of {target}',
      'goal.remaining': '{val} remaining',
      'goal.exceeded': 'Goal exceeded by {val}!',
      'charts.trendTitle': 'Earnings & hours trend',
      'charts.shiftsByEmpTitle': 'Shifts by workplace',
      'charts.splitTitle': 'Workplace breakdown',
      'charts.byHours': 'By hours worked',
      'charts.totalHoursLbl': 'Total hours',
      'charts.byCurrencyPrefix': 'By',
      'charts.grossLower': 'gross',
      'charts.totalGrossLbl': 'Total gross',
      'charts.gross': 'Gross',
      'charts.net': 'Estimated net',
      'charts.hours': 'Hours worked',
      'charts.emptyShifts': 'No shifts in selected period',
      'charts.noData': 'No data',
      'granularity.days': 'Days',
      'granularity.weeks': 'Weeks',
      'granularity.months': 'Months',
      'granularity.day': 'Day',
      'granularity.week': 'Week',
      'granularity.month': 'Month',
      'dock.label': 'Hidden panels (click to restore):',
      'expenses.addBtn': '+ Add Expense',
      'expenses.totalMonthly': 'Total Monthly Expenses',
      'expenses.monthlyNetIncome': 'Monthly Net Income',
      'expenses.pctSpent': '% of Net Income Spent',
      'expenses.remaining': 'Remaining Balance',
      'expenses.categoryBreakdown': 'Category Breakdown',
      'expenses.overTime': 'Expenses Over Time',
      'expenses.noDataChart': 'No expenses to display.',
      'expenses.listTitle': 'Monthly Expenses',
      'expenses.category': 'Category',
      'expenses.allCategories': 'All Categories',
      'expenses.colTitle': 'Title',
      'expenses.colCategory': 'Category',
      'expenses.colAmount': 'Amount',
      'expenses.colPctNet': '% of Monthly Net Income',
      'expenses.emptyList': 'No expenses logged for this period.',
      'expenses.monthlyTotalLbl': 'Monthly total',
      'settings.title': 'Settings',
      'settings.generalHeading': 'General parameters & goal',
      'settings.language': 'Language',
      'settings.currency': 'Primary currency',
      'settings.taxRate': 'Estimated tax / deductions (%)',
      'settings.amBidragRate': 'AM-Bidrag (%)',
      'settings.goalNet': 'Monthly net goal',
      'settings.goalHours': 'Monthly hours goal (h)',
      'settings.eurHint': 'Default EUR exchange rate: 1 EUR = 7.47 DKK.',
      'settings.saveParams': 'Save parameters',
      'settings.panelsHeading': 'Visible Dashboard panels',
      'settings.presetsHeading': 'Shift presets (quick hours)',
      'settings.presetLabelPlaceholder': 'Label (e.g. 17-23)',
      'settings.employersHeading': 'Workplaces & base hourly rates',
      'settings.newEmployerPlaceholder': 'New workplace (e.g. Café)',
      'settings.ratePlaceholder': 'Rate/h',
      'settings.categoriesHeading': 'Expense categories',
      'settings.newCategoryPlaceholder': 'New category (e.g. Shoes)',
      'settings.summaryRowsHeading': 'Summary table row names',
      'settings.summaryRowItPlaceholder': 'IT label (e.g. Bonus)',
      'settings.summarySectionMain': 'Main table',
      'settings.summarySectionCompare': 'Net comparison',
      'summary.editBtn': 'Edit row names',
      'summary.totalCol': 'TOTAL',
      'summary.grossSu': 'gross SU',
      'summary.suTax': 'SU tax',
      'summary.netSu': 'net SU',
      'summary.totalNetTitle': 'Total net',
      'settings.dataHeading': 'Data & local backup',
      'settings.restoreSamples': 'Restore 3 sample shifts',
      'settings.clearAll': 'Clear all shifts',
      'quickEmp.title': 'New workplace',
      'quickEmp.name': 'Workplace name',
      'quickEmp.namePlaceholder': 'e.g. Osteria Nord',
      'quickEmp.rate': 'Base rate',
      'quickEmp.saveSelect': 'Save and select',
      'expenseModal.addTitle': 'Add Expense',
      'expenseModal.editTitle': 'Edit Expense',
      'expenseModal.titlePlaceholder': 'e.g. Netto groceries',
      'expenseModal.newCatBtn': '+ New',
      'expenseModal.newCatPlaceholder': 'Category name',
      'expenseModal.saveNew': 'Save Expense',
      'expenseModal.saveEdit': 'Save Changes',
      'common.add': 'Add',
      'common.save': 'Save',
      'common.delete': 'Delete',
      'common.cancel': 'Cancel',
      'common.undo': 'Undo',
      'common.color': 'Color',
      'common.hourUnit': 'hour',
      'common.translationAuto': 'IT translation (auto)',
      'common.translationLabel': 'IT translation (auto if blank)',
      'common.total': 'Total'
    }
  };

  const IT_TO_EN_DICT = {
    'scarpe': 'shoes', 'vestiti': 'clothes', 'abbigliamento': 'clothing', 'giacca': 'jacket',
    'maglietta': 't-shirt', 'pantaloni': 'pants', 'affitto': 'rent', 'casa': 'housing',
    'bollette': 'utilities', 'luce': 'electricity', 'elettricita': 'electricity', 'acqua': 'water',
    'gas': 'gas', 'spesa': 'groceries', 'supermercato': 'supermarket', 'cibo': 'food',
    'trasporti': 'transport', 'treno': 'train', 'autobus': 'bus', 'bus': 'bus', 'metro': 'metro',
    'benzina': 'fuel', 'carburante': 'fuel', 'parcheggio': 'parking', 'biglietto': 'ticket',
    'palestra': 'gym', 'sport': 'sports', 'salute': 'health', 'farmacia': 'pharmacy',
    'medico': 'doctor', 'dentista': 'dentist', 'caffe': 'coffee', 'bar': 'cafe',
    'colazione': 'breakfast', 'pranzo': 'lunch', 'cena': 'dinner', 'ristorante': 'restaurant',
    'ristoranti': 'restaurants', 'pizza': 'pizza', 'birra': 'beer', 'vino': 'wine', 'gelato': 'ice cream',
    'pane': 'bread', 'latte': 'milk', 'telefono': 'phone', 'internet': 'internet',
    'viaggi': 'travel', 'viaggio': 'trip', 'vacanza': 'vacation', 'hotel': 'hotel',
    'regali': 'gifts', 'regalo': 'gift', 'animali': 'pets', 'libri': 'books', 'libro': 'book',
    'musica': 'music', 'cinema': 'cinema', 'svago': 'leisure', 'abbonamenti': 'subscriptions',
    'abbonamento': 'subscription', 'tasse': 'taxes', 'assicurazione': 'insurance', 'banca': 'bank',
    'lavoro': 'work', 'pulizie': 'cleaning', 'parrucchiere': 'hairdresser', 'bici': 'bicycle',
    'bicicletta': 'bicycle', 'auto': 'car', 'macchina': 'car', 'tecnologia': 'tech',
    'elettronica': 'electronics', 'arredamento': 'furniture', 'giardino': 'garden', 'altro': 'other'
  };

  const EN_TO_IT_DICT = Object.entries(IT_TO_EN_DICT).reduce((acc, [it, en]) => {
    if (!acc[en]) acc[en] = it;
    return acc;
  }, {});

  function getLang() {
    return state.settings && state.settings.language === 'en' ? 'en' : 'it';
  }

  function t(key, vars = null) {
    const lang = getLang();
    let str = (I18N[lang] && I18N[lang][key]) || I18N.it[key] || key;
    if (vars && typeof vars === 'object') {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replaceAll(`{${k}}`, String(v));
      }
    }
    return str;
  }

  function matchCase(source, target) {
    if (!source || !target) return target;
    if (source[0] === source[0].toUpperCase() && source[0] !== source[0].toLowerCase()) {
      return target.charAt(0).toUpperCase() + target.slice(1);
    }
    return target;
  }

  function lookupOfflineTranslation(text, fromLang, toLang) {
    const clean = String(text || '').trim();
    if (!clean || fromLang === toLang) return '';
    const norm = clean.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const dict = fromLang === 'it' ? IT_TO_EN_DICT : EN_TO_IT_DICT;
    if (dict[norm]) {
      return matchCase(clean, dict[norm]);
    }
    return '';
  }

  async function autoTranslateText(text, fromLang, toLang) {
    const clean = String(text || '').trim();
    if (!clean || fromLang === toLang) return clean;

    const offline = lookupOfflineTranslation(clean, fromLang, toLang);
    if (offline) return offline;

    if (!navigator.onLine) return '';
    try {
      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 2500) : null;
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=${fromLang}|${toLang}`;
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (timer) clearTimeout(timer);
      if (!res.ok) return '';
      const data = await res.json();
      const translated = data && data.responseData && typeof data.responseData.translatedText === 'string'
        ? data.responseData.translatedText.trim()
        : '';
      if (!translated || translated.toUpperCase().includes('MYMEMORY WARNING')) {
        return '';
      }
      return matchCase(clean, translated);
    } catch (_) {
      return '';
    }
  }

  function applyStaticTranslations() {
    const lang = getLang();
    document.documentElement.setAttribute('lang', lang);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', t(key));
    });
  }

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
    const wd = WEEKDAY_SHORT_BY_LANG[getLang()][d.getDay()];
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
    summaryConfig: { rows: [], values: {}, su: {} },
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
  let summaryDonutSlices = [];
  let hoveredSummaryDonutSlice = -1;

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
    if (['home', 'dashboard', 'summary', 'expenses'].includes(savedUi.activeView)) {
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
      language: rawSettings.language === 'en' ? 'en' : 'it',
      currency: String(rawSettings.currency || DEFAULT_SETTINGS.currency),
      taxRate: Number.isFinite(Number(rawSettings.taxRate)) ? Number(rawSettings.taxRate) : DEFAULT_SETTINGS.taxRate,
      amBidragRate: Number.isFinite(Number(rawSettings.amBidragRate)) ? Number(rawSettings.amBidragRate) : DEFAULT_SETTINGS.amBidragRate,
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
    state.summaryConfig = normalizeSummaryConfig(parsed.summaryConfig);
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
      summaryConfig: normalizeSummaryConfig(null),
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
    const rawId = String(c.id || generateId('cat'));
    const rawName = String(c.name || c.nameIt || c.nameEn || 'Altro').trim() || 'Altro';
    const defMatch = DEFAULT_EXPENSE_CATEGORIES.find((d) =>
      d.id === rawId ||
      d.nameIt.toLowerCase() === rawName.toLowerCase() ||
      d.nameEn.toLowerCase() === rawName.toLowerCase()
    );
    const nameIt = String(c.nameIt || (defMatch ? defMatch.nameIt : rawName)).trim();
    const nameEn = String(c.nameEn || (defMatch ? defMatch.nameEn : lookupOfflineTranslation(nameIt, 'it', 'en'))).trim();
    return {
      id: rawId,
      name: rawName,
      nameIt,
      nameEn,
      color: typeof c.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(c.color) ? c.color : '#64748B'
    };
  }

  function normalizeExpense(e) {
    const rawDate = String(e.date || '');
    const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : toISODate(new Date());
    const amountNum = Number(e.amount);
    const rawTitle = String(e.title || e.titleIt || e.titleEn || 'Expense').trim() || 'Expense';
    return {
      id: String(e.id || generateId('exp')),
      title: rawTitle,
      titleIt: String(e.titleIt || rawTitle).trim(),
      titleEn: String(e.titleEn || '').trim(),
      amount: Number.isFinite(amountNum) && amountNum > 0 ? amountNum : 0,
      categoryId: e.categoryId ? String(e.categoryId) : '',
      category: String(e.category || 'Other').trim() || 'Other',
      date: safeDate
    };
  }

  function normalizeSummaryConfig(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    let rows = [];
    if (Array.isArray(src.rows) && src.rows.length > 0) {
      rows = src.rows.map((r) => {
        const def = DEFAULT_SUMMARY_ROWS.find((d) => d.id === r.id);
        return {
          id: String(r.id || generateId('srow')),
          labelIt: String(r.labelIt || (def ? def.labelIt : r.labelEn || 'Voce')).trim(),
          labelEn: String(r.labelEn || (def ? def.labelEn : r.labelIt || 'Row')).trim(),
          section: r.section === 'compare' ? 'compare' : 'main',
          kind: def ? def.kind : (r.kind === 'manual' ? 'manual' : 'custom'),
          unit: def ? (def.unit || '') : (r.unit || 'currency'),
          emphasis: Boolean(def ? def.emphasis : r.emphasis),
          isNet: Boolean(def ? def.isNet : r.isNet),
          italic: Boolean(def ? def.italic : r.italic),
          visible: r.visible !== false
        };
      });
    } else {
      rows = DEFAULT_SUMMARY_ROWS.map((r) => ({ ...r }));
    }

    const values = src.values && typeof src.values === 'object' && !Array.isArray(src.values)
      ? JSON.parse(JSON.stringify(src.values))
      : {};
    const su = src.su && typeof src.su === 'object' && !Array.isArray(src.su)
      ? JSON.parse(JSON.stringify(src.su))
      : {};

    return { rows, values, su };
  }

  function setSyncStatus(mode, customText) {
    if (els.syncStatusPill && els.syncStatusText) {
      els.syncStatusPill.classList.remove('is-synced', 'is-syncing', 'is-offline', 'is-error');
      const labels = {
        synced: t('sync.synced'),
        syncing: t('sync.syncing'),
        offline: t('sync.offline'),
        error: t('sync.error')
      };
      const cls = `is-${mode || 'synced'}`;
      els.syncStatusPill.classList.add(cls);
      els.syncStatusText.textContent = customText || labels[mode] || t('sync.synced');
    }

    if (els.saveStatusBadge && els.saveStatusText) {
      els.saveStatusBadge.classList.toggle('is-warning', mode === 'offline' || mode === 'error');
      if (mode === 'offline') {
        els.saveStatusText.textContent = t('sync.badgeOffline');
      } else if (mode === 'error') {
        els.saveStatusText.textContent = t('sync.badgeError');
      } else if (mode === 'syncing') {
        els.saveStatusText.textContent = t('sync.badgeSyncing');
      } else {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        els.saveStatusText.textContent = t('sync.badgeSynced', { time: `${hh}:${mm}` });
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
        summaryConfig: state.summaryConfig,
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
      summaryConfig: state.summaryConfig,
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
    navHomeBtn: document.getElementById('navHomeBtn'),
    navDashboardBtn: document.getElementById('navDashboardBtn'),
    navSummaryBtn: document.getElementById('navSummaryBtn'),
    navExpensesBtn: document.getElementById('navExpensesBtn'),
    exportMenuBtn: document.getElementById('exportMenuBtn'),
    exportSubmenu: document.getElementById('exportSubmenu'),
    pageTitle: document.getElementById('pageTitle'),
    shiftsFilterBar: document.getElementById('shiftsFilterBar'),
    employerFilterWrap: document.getElementById('employerFilterWrap'),
    homeView: document.getElementById('homeView'),
    dashboardView: document.getElementById('dashboardView'),
    summaryView: document.getElementById('summaryView'),
    expensesView: document.getElementById('expensesView'),

    summaryPeriodBadge: document.getElementById('summaryPeriodBadge'),
    editSummaryValuesBtn: document.getElementById('editSummaryValuesBtn'),
    summaryMainHead: document.getElementById('summaryMainHead'),
    summaryMainBody: document.getElementById('summaryMainBody'),
    summaryCompareCard: document.getElementById('summaryCompareCard'),
    summaryCompareBody: document.getElementById('summaryCompareBody'),
    summaryBottomGrid: document.getElementById('summaryBottomGrid'),
    suGrossInput: document.getElementById('suGrossInput'),
    suTaxInput: document.getElementById('suTaxInput'),
    suNetValue: document.getElementById('suNetValue'),
    summaryGrandNetValue: document.getElementById('summaryGrandNetValue'),
    summaryGrandNetEur: document.getElementById('summaryGrandNetEur'),
    summaryNetDonut: document.getElementById('summaryNetDonut'),
    summaryNetCenter: document.getElementById('summaryNetCenter'),
    summaryNetLegend: document.getElementById('summaryNetLegend'),
    summaryDonutTooltip: document.getElementById('summaryDonutTooltip'),

    settingsSummarySection: document.getElementById('settingsSummarySection'),
    settingsSummaryRowsList: document.getElementById('settingsSummaryRowsList'),
    addSummaryRowSettingsForm: document.getElementById('addSummaryRowSettingsForm'),
    newSummaryRowIt: document.getElementById('newSummaryRowIt'),
    newSummaryRowEn: document.getElementById('newSummaryRowEn'),
    newSummaryRowSection: document.getElementById('newSummaryRowSection'),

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
    settingLanguage: document.getElementById('settingLanguage'),
    settingCurrency: document.getElementById('settingCurrency'),
    settingTaxRate: document.getElementById('settingTaxRate'),
    settingAmBidragRate: document.getElementById('settingAmBidragRate'),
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
    newCategoryTranslation: document.getElementById('newCategoryTranslation'),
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
    expKpiNetIncome: document.getElementById('expKpiNetIncome'),
    expKpiNetIncomeEur: document.getElementById('expKpiNetIncomeEur'),
    expKpiPctSpent: document.getElementById('expKpiPctSpent'),
    expPctBarFill: document.getElementById('expPctBarFill'),
    expKpiRemaining: document.getElementById('expKpiRemaining'),
    expKpiRemainingEur: document.getElementById('expKpiRemainingEur'),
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
    expenseTitleTranslation: document.getElementById('expenseTitleTranslation'),
    expenseTitleTransLabel: document.getElementById('expenseTitleTransLabel'),
    expenseAmount: document.getElementById('expenseAmount'),
    expenseDate: document.getElementById('expenseDate'),
    expenseCategory: document.getElementById('expenseCategory'),
    quickAddCategoryBtn: document.getElementById('quickAddCategoryBtn'),
    quickCategoryInlineBox: document.getElementById('quickCategoryInlineBox'),
    quickCatName: document.getElementById('quickCatName'),
    quickCatTranslation: document.getElementById('quickCatTranslation'),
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
    } else if (view === 'summary') {
      ui.activeView = 'summary';
    } else if (view === 'dashboard') {
      ui.activeView = 'dashboard';
      ui.lastShiftsView = 'dashboard';
    } else {
      ui.activeView = 'home';
      ui.lastShiftsView = 'home';
    }

    const isDash = ui.activeView === 'dashboard';
    const isSummary = ui.activeView === 'summary';
    const isExp = ui.activeView === 'expenses';
    const isHome = ui.activeView === 'home';

    els.homeView.hidden = !isHome;
    els.dashboardView.hidden = !isDash;
    if (els.summaryView) els.summaryView.hidden = !isSummary;
    if (els.expensesView) els.expensesView.hidden = !isExp;
    if (els.shiftsFilterBar) els.shiftsFilterBar.hidden = isExp;
    if (els.employerFilterWrap) els.employerFilterWrap.hidden = isSummary;

    els.navHomeBtn.classList.toggle('active', isHome);
    els.navDashboardBtn.classList.toggle('active', isDash);
    if (els.navSummaryBtn) els.navSummaryBtn.classList.toggle('active', isSummary);
    if (els.navExpensesBtn) els.navExpensesBtn.classList.toggle('active', isExp);

    const label = isExp
      ? t('nav.expenses')
      : (isSummary ? t('nav.summary') : (isDash ? t('nav.dashboard') : t('nav.home')));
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
    } else if (isSummary) {
      renderSummaryView();
      requestAnimationFrame(() => {
        renderSummaryDonut(computeSummaryMatrix());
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
      const pLabel = getLang() === 'en' ? (p.labelEn || p.label) : p.label;
      const pShort = getLang() === 'en' ? (p.shortLabelEn || p.shortLabel) : p.shortLabel;
      btn.title = getLang() === 'en' ? `Show ${pLabel} panel` : `Mostra pannello ${pLabel}`;
      btn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
          <line x1="1" y1="1" x2="23" y2="23"></line>
        </svg>
        <span>${escapeHtml(pShort)}</span>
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
      els.themeToggleText.textContent = theme === 'dark' ? t('theme.light') : t('theme.dark');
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
    els.employerFilter.innerHTML = `<option value="all">${escapeHtml(t('filter.allEmployers'))}</option>`;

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
      hint.textContent = t('shiftForm.noPresets');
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
      els.currentPeriodLabel.textContent = t('period.allLabel');
      return;
    }

    els.periodStepper.classList.remove('disabled');
    const range = getPeriodRange();
    const lang = getLang();
    const mShort = MONTH_SHORT_BY_LANG[lang];
    const mNames = MONTH_NAMES_BY_LANG[lang];

    if (ui.periodType === 'week') {
      const s = range.startDate;
      const e = range.endDate;
      const sText = `${String(s.getDate()).padStart(2, '0')} ${mShort[s.getMonth()]}`;
      const eText = `${String(e.getDate()).padStart(2, '0')} ${mShort[e.getMonth()]} ${e.getFullYear()}`;
      els.currentPeriodLabel.textContent = `${sText} – ${eText}`;
    } else if (ui.periodType === 'month') {
      els.currentPeriodLabel.textContent = `${mNames[ui.anchorDate.getMonth()]} ${ui.anchorDate.getFullYear()}`;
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

    const shiftWord = getLang() === 'en' ? (sum.count === 1 ? 'shift' : 'shifts') : (sum.count === 1 ? 'turno' : 'turni');
    els.kpiShiftCountBadge.textContent = `${sum.count} ${shiftWord}`;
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
    els.kpiGrossSub.textContent = t('kpi.avgPerShift', { val: formatCurrency(sum.avgGrossPerShift, cur) });

    const taxPctStr = formatNumberIT(state.settings.taxRate, state.settings.taxRate % 1 === 0 ? 0 : 1);
    els.kpiNetLabel.textContent = t('kpi.netEstimated', { tax: taxPctStr });
    els.kpiNet.textContent = formatCurrency(sum.netPay, cur);
    els.kpiNetEur.textContent = formatEur(sum.netPay);
    els.kpiNetEur.hidden = !showEur;
    els.kpiNetSub.textContent = t('kpi.taxesEstimated', { val: formatCurrency(sum.taxAmount, cur) });

    els.kpiEffectiveRate.textContent = `${formatNumberIT(sum.avgHourlyGross, 2)} ${cur}/h`;
    els.kpiEffectiveRateEur.textContent = formatEurRate(sum.avgHourlyGross);
    els.kpiEffectiveRateEur.hidden = !showEur;
    els.kpiEffectiveRateSub.textContent = t('kpi.rateSub', {
      rate: `${formatNumberIT(sum.avgHourlyNet, 2)} ${cur}`,
      hrs: formatNumberIT(sum.avgHoursPerShift, 2)
    });
  }

  function renderMonthlyGoal() {
    const cur = state.settings.currency;
    const showEur = isDkkCurrency();
    const goalDate = ui.anchorDate;
    const monthStart = toISODate(new Date(goalDate.getFullYear(), goalDate.getMonth(), 1));
    const monthEnd = toISODate(new Date(goalDate.getFullYear(), goalDate.getMonth() + 1, 0));

    els.goalMonthLabel.textContent = `${MONTH_NAMES_BY_LANG[getLang()][goalDate.getMonth()]} ${goalDate.getFullYear()}`;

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
      els.goalStatsText.textContent = t('goal.of', { achieved: formatHours(achieved), target: formatHours(target) });
      els.goalStatsEur.hidden = true;
      els.goalRemainingText.textContent = remaining > 0
        ? t('goal.remaining', { val: formatHours(remaining) })
        : t('goal.exceeded', { val: formatHours(achieved - target) });
      els.goalRemainingEur.hidden = true;
    } else {
      els.goalStatsText.textContent = t('goal.of', { achieved: formatCurrency(achieved, cur), target: formatCurrency(target, cur) });
      els.goalStatsEur.hidden = !showEur;
      if (showEur) {
        els.goalStatsEur.textContent = t('goal.of', { achieved: formatEur(achieved), target: `${formatNumberIT(dkkToEur(target), 2)} €` });
      }
      els.goalRemainingText.textContent = remaining > 0
        ? t('goal.remaining', { val: formatCurrency(remaining, cur) })
        : t('goal.exceeded', { val: formatCurrency(achieved - target, cur) });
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
        label = `${getLang() === 'en' ? 'W' : 'Sett '}${getISOWeekNumber(d)}`;
      } else {
        key = s.date.slice(0, 7);
        label = `${MONTH_SHORT_BY_LANG[getLang()][d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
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
        label = `${getLang() === 'en' ? 'W' : 'Sett '}${getISOWeekNumber(d)}`;
      } else {
        key = s.date.slice(0, 7);
        label = `${MONTH_SHORT_BY_LANG[getLang()][d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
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
      li.innerHTML = `<span class="donut-legend-left" style="color:var(--text-muted)">${escapeHtml(t('charts.noData'))}</span>`;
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
      t('charts.totalHoursLbl'),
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
        extra: `${t('charts.net')}: ${formatCurrency(e.netPay, cur)}${showEur ? ` (${formatEur(e.netPay)})` : ''}`,
        color: e.color,
        hovered: idx === hoveredEmployerPaySlice
      }));

    employerPaySlices = renderDonut(
      els.employerPayDonut,
      els.employerPayCenter,
      els.employerPayLegend,
      paySlicesRaw,
      `${formatNumberIT(sum.grossPay, 0)} ${cur}`,
      showEur ? formatEur(sum.grossPay, 0) : t('charts.totalGrossLbl'),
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
    if (getLang() === 'en') {
      els.sampleBannerCountText.textContent = sampleShifts.length === 1
        ? '1 sample shift is marked. You can delete it in one click.'
        : `${sampleShifts.length} sample shifts are marked. You can delete them all in one click.`;
    } else {
      els.sampleBannerCountText.textContent = sampleShifts.length === 1
        ? 'È presente 1 turno di esempio contrassegnato. Puoi eliminarlo con un clic.'
        : `Sono presenti ${sampleShifts.length} turni di esempio contrassegnati. Puoi eliminarli tutti con un clic.`;
    }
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
    const shiftWord = getLang() === 'en' ? (rows.length === 1 ? 'shift' : 'shifts') : (rows.length === 1 ? 'turno' : 'turni');
    els.shiftCountBadge.textContent = `${rows.length} ${shiftWord}`;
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
      <td colspan="3">${escapeHtml(t('common.total'))} (${rows.length} ${shiftWord})</td>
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
    applyStaticTranslations();
    applyTheme();
    updateCurrencyUnits();
    if (els.formTitle && els.submitShiftBtn) {
      els.formTitle.textContent = ui.editingId ? t('shiftForm.editTitle') : t('shiftForm.newTitle');
      els.submitShiftBtn.textContent = ui.editingId ? t('shiftForm.submitEdit') : t('shiftForm.submitNew');
    }
    renderEmployerSelects();
    renderExpenseCategorySelects();
    renderPeriodHeader();
    updateLiveFormPreview();
    applyPanelVisibility();
    setActiveView(ui.activeView, false);

    const periodShifts = getPeriodFilteredShifts();
    renderShiftsTable(periodShifts);
    renderKPIs(periodShifts);
    renderMonthlyGoal();
    renderSummaryView();
    renderExpensesPage();
    if (ui.activeView === 'dashboard') {
      renderTrendChart(periodShifts);
      renderEmployerShiftsChart(periodShifts);
      renderDonutCharts(periodShifts);
    }
  }

  // =========================================================================
  // Summary View (Resoconto / Summary Sheet Table)
  // =========================================================================

  function getActivePeriodKey() {
    const a = ui.anchorDate || new Date();
    if (ui.periodType === 'week') {
      return `week:${toISODate(getMondayOfWeek(a))}`;
    }
    if (ui.periodType === 'month') {
      return `month:${getMonthKey(a)}`;
    }
    if (ui.periodType === 'year') {
      return `year:${a.getFullYear()}`;
    }
    return 'all';
  }

  function getSummaryRowLabel(row) {
    if (!row) return '';
    return getLang() === 'en' ? (row.labelEn || row.labelIt) : (row.labelIt || row.labelEn);
  }

  function getManualSummaryRaw(periodKey, rowId, empId) {
    const vals = state.summaryConfig && state.summaryConfig.values;
    if (!vals || !vals[periodKey] || !vals[periodKey][rowId]) return '';
    const v = vals[periodKey][rowId][empId];
    return v === undefined || v === null ? '' : String(v);
  }

  function parseLooseDecimal(rawStr) {
    const cleaned = String(rawStr || '').trim().replace(/[%a-zA-Z\s]/g, '').replace(',', '.');
    if (cleaned === '') return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }

  function getManualSummaryNum(periodKey, rowId, empId) {
    return parseLooseDecimal(getManualSummaryRaw(periodKey, rowId, empId));
  }

  function getSuRaw(periodKey, field) {
    const su = state.summaryConfig && state.summaryConfig.su;
    if (!su || !su[periodKey]) return '';
    const v = su[periodKey][field];
    return v === undefined || v === null ? '' : String(v);
  }

  function getSuNum(periodKey, field) {
    return parseLooseDecimal(getSuRaw(periodKey, field));
  }

  function getPeriodMonthWeights(periodType, anchorDate) {
    const a = anchorDate || new Date();
    if (periodType === 'month') {
      return [{ monthKey: `month:${getMonthKey(a)}`, weight: 1 }];
    }
    if (periodType === 'week') {
      const mon = getMondayOfWeek(a);
      const map = new Map();
      for (let i = 0; i < 7; i++) {
        const d = addDays(mon, i);
        const mk = `month:${getMonthKey(d)}`;
        const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
        map.set(mk, (map.get(mk) || 0) + (1 / daysInMonth));
      }
      return Array.from(map.entries()).map(([monthKey, weight]) => ({ monthKey, weight }));
    }
    if (periodType === 'year') {
      const y = a.getFullYear();
      const out = [];
      for (let m = 1; m <= 12; m++) {
        out.push({ monthKey: `month:${y}-${String(m).padStart(2, '0')}`, weight: 1 });
      }
      return out;
    }
    // 'all': sum across all stored monthly keys
    const keys = new Set();
    const vals = state.summaryConfig && state.summaryConfig.values ? state.summaryConfig.values : {};
    const su = state.summaryConfig && state.summaryConfig.su ? state.summaryConfig.su : {};
    Object.keys(vals).forEach((k) => { if (k.startsWith('month:')) keys.add(k); });
    Object.keys(su).forEach((k) => { if (k.startsWith('month:')) keys.add(k); });
    return Array.from(keys).sort().map((monthKey) => ({ monthKey, weight: 1 }));
  }

  function getAggregatedManualNum(weights, rowId, empId) {
    let sum = 0;
    let hasAny = false;
    for (const { monthKey, weight } of weights) {
      const val = getManualSummaryNum(monthKey, rowId, empId);
      if (val !== null) {
        sum += val * weight;
        hasAny = true;
      }
    }
    return hasAny ? sum : null;
  }

  function getAggregatedSuNum(weights, field) {
    let sum = 0;
    let hasAny = false;
    for (const { monthKey, weight } of weights) {
      const val = getSuNum(monthKey, field);
      if (val !== null) {
        sum += val * weight;
        hasAny = true;
      }
    }
    return hasAny ? sum : null;
  }

  function computeSummaryMatrixForPeriod(periodType, anchorDate, range) {
    const periodShiftsAll = state.shifts.filter((s) => {
      if (range && (s.date < range.start || s.date > range.end)) return false;
      return true;
    });
    const employers = state.employers.length > 0 ? state.employers : DEFAULT_EMPLOYERS;
    const taxRate = Number.isFinite(Number(state.settings.taxRate)) ? Number(state.settings.taxRate) : 38;
    const amRate = Number.isFinite(Number(state.settings.amBidragRate)) ? Number(state.settings.amBidragRate) : 8;
    const weights = getPeriodMonthWeights(periodType, anchorDate);
    const periodKey = periodType === 'month' ? `month:${getMonthKey(anchorDate || new Date())}` : getActivePeriodKey();
    const isEditable = periodType === 'month';

    const perEmp = new Map();
    const allWorkedDays = new Set();

    for (const emp of employers) {
      const empShifts = periodShiftsAll.filter((s) => s.employerId === emp.id);
      const daySet = new Set();
      let hours = 0;
      let shiftsGross = 0;

      for (const s of empShifts) {
        daySet.add(s.date);
        allWorkedDays.add(s.date);
        const m = computeShiftMetrics(s);
        hours += m.hours;
        shiftsGross += m.grossPay;
      }

      const days = daySet.size;
      const grossHour = hours > 0 ? shiftsGross / hours : emp.hourlyRate;
      const tips = getAggregatedManualNum(weights, 'tips', emp.id);
      const totalGross = shiftsGross + (tips !== null ? tips : 0);
      const amAmount = totalGross * (amRate / 100);
      const preTax = totalGross - amAmount;
      const exemption = getAggregatedManualNum(weights, 'exemption', emp.id);
      const taxable = Math.max(0, preTax - (exemption !== null ? exemption : 0));
      const taxPaid = taxable * (taxRate / 100);
      const net = preTax - taxPaid;
      const netEur = net / EUR_RATE;
      const netHour = hours > 0 ? net / hours : null;
      const netHourEur = netHour !== null ? netHour / EUR_RATE : null;
      const expectedNet = net;
      const realNet = getAggregatedManualNum(weights, 'real_net', emp.id);
      const effectiveNet = realNet !== null ? realNet : expectedNet;
      const difference = realNet !== null ? realNet - expectedNet : null;
      const diffPct = (difference !== null && expectedNet > 0) ? (difference / expectedNet) * 100 : null;

      perEmp.set(emp.id, {
        days,
        hours,
        shiftsGross,
        grossHour,
        tips,
        totalGross,
        amRate,
        amAmount,
        preTax,
        exemption,
        taxable,
        taxRate,
        taxPaid,
        net,
        netEur,
        netHour,
        netHourEur,
        expectedNet,
        realNet,
        effectiveNet,
        difference,
        diffPct
      });
    }

    const list = Array.from(perEmp.values());
    const sumField = (key) => list.reduce((acc, item) => acc + (item[key] || 0), 0);
    const sumNullable = (key) => {
      const present = list.filter((item) => item[key] !== null && item[key] !== undefined);
      if (present.length === 0) return null;
      return present.reduce((acc, item) => acc + item[key], 0);
    };

    const totalHours = sumField('hours');
    const totalShiftsGross = sumField('shiftsGross');
    const totalGross = sumField('totalGross');
    const totalNet = sumField('net');
    const totalExpectedNet = sumField('expectedNet');
    const totalRealNet = sumNullable('realNet');
    const workplacesEffectiveNet = sumField('effectiveNet');
    const totalDiff = totalRealNet !== null ? totalRealNet - totalExpectedNet : null;
    const totalDiffPct = (totalDiff !== null && totalExpectedNet > 0) ? (totalDiff / totalExpectedNet) * 100 : null;

    const suGross = getAggregatedSuNum(weights, 'gross');
    const suTax = getAggregatedSuNum(weights, 'tax');
    const netSu = (suGross !== null || suTax !== null) ? ((suGross || 0) - (suTax || 0)) : 0;
    const grandTotalNet = workplacesEffectiveNet + netSu;

    const total = {
      days: allWorkedDays.size,
      hours: totalHours,
      grossHour: totalHours > 0 ? totalShiftsGross / totalHours : null,
      tips: sumNullable('tips'),
      totalGross,
      amRate,
      amAmount: sumField('amAmount'),
      preTax: sumField('preTax'),
      exemption: sumNullable('exemption'),
      taxable: sumField('taxable'),
      taxRate,
      taxPaid: sumField('taxPaid'),
      net: totalNet,
      netEur: totalNet / EUR_RATE,
      netHour: totalHours > 0 ? totalNet / totalHours : null,
      netHourEur: totalHours > 0 ? (totalNet / totalHours) / EUR_RATE : null,
      expectedNet: totalExpectedNet,
      realNet: totalRealNet,
      effectiveNet: workplacesEffectiveNet,
      difference: totalDiff,
      diffPct: totalDiffPct
    };

    return {
      employers,
      perEmp,
      total,
      periodKey,
      weights,
      isEditable,
      shiftCount: periodShiftsAll.length,
      suGross,
      suTax,
      netSu,
      grandTotalNet
    };
  }

  function computeSummaryMatrix() {
    return computeSummaryMatrixForPeriod(ui.periodType, ui.anchorDate, getPeriodRange());
  }

  function formatSummaryCell(row, empId, data, periodKey, weights = null) {
    const cur = state.settings.currency;
    if (!data) return { text: '', cls: '' };

    if (row.kind === 'custom') {
      const activeWeights = weights || [{ monthKey: periodKey, weight: 1 }];
      if (empId === '__total__') {
        let sum = 0;
        let hasAny = false;
        for (const emp of state.employers) {
          const n = getAggregatedManualNum(activeWeights, row.id, emp.id);
          if (n !== null) {
            sum += n;
            hasAny = true;
          }
        }
        return { text: hasAny ? formatCurrency(sum, cur) : '', cls: '' };
      }
      const n = getAggregatedManualNum(activeWeights, row.id, empId);
      if (n !== null) return { text: formatCurrency(n, cur), cls: '' };
      if (activeWeights.length === 1 && activeWeights[0].weight === 1) {
        const raw = getManualSummaryRaw(activeWeights[0].monthKey, row.id, empId).trim();
        return { text: raw, cls: '' };
      }
      return { text: '', cls: '' };
    }

    switch (row.id) {
      case 'days':
        return { text: String(data.days), cls: '' };
      case 'hours':
        return { text: formatHours(data.hours), cls: '' };
      case 'gross_hour':
        return { text: data.grossHour !== null ? `${formatNumberIT(data.grossHour, 2)} ${cur}` : '', cls: '' };
      case 'tips':
        return { text: data.tips !== null ? formatCurrency(data.tips, cur) : '', cls: '' };
      case 'total_gross':
        return { text: formatCurrency(data.totalGross, cur), cls: '' };
      case 'am_rate':
        return { text: data.amRate !== null ? `${formatNumberIT(data.amRate, data.amRate % 1 === 0 ? 0 : 1)}%` : '', cls: '' };
      case 'am_amount':
        return { text: data.amAmount !== null ? formatCurrency(data.amAmount, cur) : '', cls: '' };
      case 'pre_tax':
        return { text: data.preTax !== null ? formatCurrency(data.preTax, cur) : '', cls: '' };
      case 'exemption':
        return { text: data.exemption !== null ? formatCurrency(data.exemption, cur) : '', cls: '' };
      case 'taxable':
        return { text: data.taxable !== null ? formatCurrency(data.taxable, cur) : '', cls: '' };
      case 'tax_rate':
        return { text: `${formatNumberIT(data.taxRate, data.taxRate % 1 === 0 ? 0 : 1)}%`, cls: '' };
      case 'tax_paid':
        return { text: formatCurrency(data.taxPaid, cur), cls: '' };
      case 'net':
        return { text: formatCurrency(data.net, cur), cls: '' };
      case 'net_eur':
        return { text: isDkkCurrency() ? `${formatNumberIT(data.netEur, 2)} €` : '', cls: '' };
      case 'net_hour':
        return { text: data.netHour !== null ? `${formatNumberIT(data.netHour, 2)} ${cur}` : '', cls: '' };
      case 'net_hour_eur':
        return { text: (isDkkCurrency() && data.netHourEur !== null) ? `${formatNumberIT(data.netHourEur, 2)} €` : '', cls: '' };
      case 'expected_net':
        return { text: formatCurrency(data.expectedNet, cur), cls: '' };
      case 'real_net':
        return { text: data.realNet !== null ? formatCurrency(data.realNet, cur) : '', cls: '' };
      case 'difference': {
        if (data.difference === null) return { text: '', cls: '' };
        const sign = data.difference > 0 ? '+' : '';
        return {
          text: `${sign}${formatCurrency(data.difference, cur)}`,
          cls: data.difference >= 0 ? 'summary-diff-pos' : 'summary-diff-neg'
        };
      }
      case 'diff_pct': {
        if (data.diffPct === null) return { text: '', cls: '' };
        const sign = data.diffPct > 0 ? '+' : '';
        return {
          text: `${sign}${formatNumberIT(data.diffPct, 1)}%`,
          cls: data.diffPct >= 0 ? 'summary-diff-pos' : 'summary-diff-neg'
        };
      }
      default:
        return { text: '', cls: '' };
    }
  }

  function getEmpColStyle(hex) {
    const { r, g, b } = hexToRgb(hex);
    const isDark = state.settings.theme === 'dark';
    const bg = `rgba(${r}, ${g}, ${b}, ${isDark ? 0.16 : 0.10})`;
    const headBg = `rgba(${r}, ${g}, ${b}, ${isDark ? 0.28 : 0.18})`;
    return `--emp-col-bg:${bg};--emp-col-head-bg:${headBg};`;
  }

  function renderSummaryDonut(matrixOverride) {
    if (ui.activeView !== 'summary' || !els.summaryNetDonut) return;
    const matrix = matrixOverride || computeSummaryMatrix();
    const cur = state.settings.currency;
    const showEur = isDkkCurrency();

    const slicesRaw = [];
    for (const emp of matrix.employers) {
      const empData = matrix.perEmp.get(emp.id);
      const val = empData ? Math.max(0, empData.effectiveNet) : 0;
      if (val > 0) {
        slicesRaw.push({
          label: emp.name,
          value: val,
          color: emp.color,
          extra: showEur ? formatEur(val) : ''
        });
      }
    }
    if (matrix.netSu > 0) {
      slicesRaw.push({
        label: 'SU',
        value: matrix.netSu,
        color: '#EAB308',
        extra: showEur ? formatEur(matrix.netSu) : ''
      });
    }

    slicesRaw.sort((a, b) => b.value - a.value);
    const indexedSlices = slicesRaw.map((s, idx) => ({
      ...s,
      hovered: idx === hoveredSummaryDonutSlice
    }));

    summaryDonutSlices = renderDonut(
      els.summaryNetDonut,
      els.summaryNetCenter,
      els.summaryNetLegend,
      indexedSlices,
      `${formatNumberIT(matrix.grandTotalNet, 0)} ${cur}`,
      showEur ? formatEur(matrix.grandTotalNet, 0) : t('summary.totalNetTitle'),
      (v) => `${formatNumberIT(v, 2)} ${cur}`,
      showEur ? (v) => formatEur(v, 2) : null
    );
  }

  function renderSummaryView() {
    if (!els.summaryView || !els.summaryMainHead || !els.summaryMainBody) return;

    const periodLabel = els.currentPeriodLabel ? els.currentPeriodLabel.textContent : '';
    if (els.summaryPeriodBadge) {
      els.summaryPeriodBadge.textContent = periodLabel;
    }

    const matrix = computeSummaryMatrix();
    const { employers, perEmp, total, periodKey, weights, isEditable } = matrix;
    const cur = state.settings.currency;
    const showEur = isDkkCurrency();
    const rows = (state.summaryConfig && Array.isArray(state.summaryConfig.rows) && state.summaryConfig.rows.length > 0)
      ? state.summaryConfig.rows
      : DEFAULT_SUMMARY_ROWS;

    // Header row with colored workplace columns + green total column
    const empHeadersHtml = employers.map((emp) => `
      <th class="summary-emp-col" style="${getEmpColStyle(emp.color)}">
        <span class="summary-emp-head">
          <span class="emp-dot" style="background:${emp.color}"></span>
          <span>${escapeHtml(emp.name)}</span>
        </span>
      </th>
    `).join('');

    els.summaryMainHead.innerHTML = `
      <tr>
        <th>${escapeHtml(periodLabel)}</th>
        ${empHeadersHtml}
        <th class="summary-total-col">${escapeHtml(t('summary.totalCol'))}</th>
      </tr>
    `;

    const buildRowsHtml = (sectionRows) => sectionRows
      .filter((r) => r.visible !== false)
      .map((row) => {
        const trClasses = [];
        if (row.emphasis) trClasses.push('is-emphasis');
        if (row.isNet) trClasses.push('is-net-row');
        if (row.italic) trClasses.push('is-italic-row');

        const canEditRow = isEditable && (row.kind === 'manual' || row.kind === 'custom');
        const empCells = employers.map((emp) => {
          const styleAttr = `style="${getEmpColStyle(emp.color)}"`;
          if (canEditRow) {
            const rawVal = getManualSummaryRaw(periodKey, row.id, emp.id);
            return `
              <td class="summary-val-col summary-emp-col" ${styleAttr}>
                <input
                  type="text"
                  inputmode="decimal"
                  class="summary-inline-input"
                  data-summary-row="${escapeHtml(row.id)}"
                  data-summary-emp="${escapeHtml(emp.id)}"
                  value="${escapeHtml(rawVal)}"
                  placeholder="—"
                  aria-label="${escapeHtml(getSummaryRowLabel(row))} - ${escapeHtml(emp.name)}"
                />
              </td>
            `;
          }
          const cell = formatSummaryCell(row, emp.id, perEmp.get(emp.id), periodKey, weights);
          return `<td class="summary-val-col summary-emp-col ${cell.cls}" data-cell-row="${escapeHtml(row.id)}" data-cell-emp="${escapeHtml(emp.id)}" ${styleAttr}>${escapeHtml(cell.text)}</td>`;
        }).join('');

        const totCell = formatSummaryCell(row, '__total__', total, periodKey, weights);
        return `
          <tr class="${trClasses.join(' ')}">
            <td>${escapeHtml(getSummaryRowLabel(row))}</td>
            ${empCells}
            <td class="summary-val-col summary-total-col ${totCell.cls}" data-cell-row="${escapeHtml(row.id)}" data-cell-emp="__total__">${escapeHtml(totCell.text)}</td>
          </tr>
        `;
      }).join('');

    const mainRows = rows.filter((r) => r.section !== 'compare');
    const compareRows = rows.filter((r) => r.section === 'compare');

    els.summaryMainBody.innerHTML = buildRowsHtml(mainRows);
    const compareHtml = buildRowsHtml(compareRows);
    if (els.summaryCompareBody) els.summaryCompareBody.innerHTML = compareHtml;
    if (els.summaryCompareCard) els.summaryCompareCard.hidden = !compareHtml.trim();

    // Update SU mini table (editable only in monthly view; prorated/summed read-only otherwise)
    if (els.suGrossInput) {
      els.suGrossInput.readOnly = !isEditable;
      els.suGrossInput.value = isEditable
        ? getSuRaw(periodKey, 'gross')
        : (matrix.suGross !== null ? formatCurrency(matrix.suGross, cur) : '—');
    }
    if (els.suTaxInput) {
      els.suTaxInput.readOnly = !isEditable;
      els.suTaxInput.value = isEditable
        ? getSuRaw(periodKey, 'tax')
        : (matrix.suTax !== null ? formatCurrency(matrix.suTax, cur) : '—');
    }
    if (els.suNetValue) els.suNetValue.textContent = formatCurrency(matrix.netSu, cur);
    if (els.summaryGrandNetValue) els.summaryGrandNetValue.textContent = formatCurrency(matrix.grandTotalNet, cur);
    if (els.summaryGrandNetEur) {
      els.summaryGrandNetEur.textContent = formatEur(matrix.grandTotalNet);
      els.summaryGrandNetEur.hidden = !showEur;
    }

    if (ui.activeView === 'summary') {
      renderSummaryDonut(matrix);
    }
  }

  function refreshSummaryComputedCells() {
    const matrix = computeSummaryMatrix();
    const { perEmp, total, periodKey, weights } = matrix;
    const cur = state.settings.currency;
    const showEur = isDkkCurrency();
    const rows = (state.summaryConfig && Array.isArray(state.summaryConfig.rows) && state.summaryConfig.rows.length > 0)
      ? state.summaryConfig.rows
      : DEFAULT_SUMMARY_ROWS;
    const rowMap = new Map(rows.map((r) => [r.id, r]));

    [els.summaryMainBody, els.summaryCompareBody].forEach((tbody) => {
      if (!tbody) return;
      tbody.querySelectorAll('td[data-cell-row]').forEach((td) => {
        const row = rowMap.get(td.dataset.cellRow);
        const empId = td.dataset.cellEmp;
        if (!row || !empId) return;
        const data = empId === '__total__' ? total : perEmp.get(empId);
        const cell = formatSummaryCell(row, empId, data, periodKey, weights);
        td.textContent = cell.text;
        td.classList.remove('summary-diff-pos', 'summary-diff-neg');
        if (cell.cls) td.classList.add(cell.cls);
      });
    });

    if (els.suNetValue) els.suNetValue.textContent = formatCurrency(matrix.netSu, cur);
    if (els.summaryGrandNetValue) els.summaryGrandNetValue.textContent = formatCurrency(matrix.grandTotalNet, cur);
    if (els.summaryGrandNetEur) {
      els.summaryGrandNetEur.textContent = formatEur(matrix.grandTotalNet);
      els.summaryGrandNetEur.hidden = !showEur;
    }

    if (ui.activeView === 'summary') {
      renderSummaryDonut(matrix);
    }
    renderExpensesPage();
  }

  // =========================================================================
  // Expenses: Bilingual Helpers, Calculations, Rendering, Charts & Modal
  // =========================================================================

  function getMonthKey(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  function getLocalizedCategoryName(cat) {
    if (!cat) return getLang() === 'en' ? 'Other' : 'Altro';
    if (getLang() === 'en') {
      return cat.nameEn || cat.nameIt || cat.name || 'Other';
    }
    return cat.nameIt || cat.nameEn || cat.name || 'Altro';
  }

  function getLocalizedExpenseTitle(exp) {
    if (!exp) return '';
    if (getLang() === 'en') {
      return exp.titleEn || exp.titleIt || exp.title || '';
    }
    return exp.titleIt || exp.titleEn || exp.title || '';
  }

  function getCategoryForExpense(expOrName) {
    if (expOrName && typeof expOrName === 'object') {
      if (expOrName.categoryId) {
        const byId = state.expenseCategories.find((c) => c.id === expOrName.categoryId);
        if (byId) return byId;
      }
      const clean = String(expOrName.category || '').trim().toLowerCase();
      const match = state.expenseCategories.find((c) =>
        c.name.toLowerCase() === clean ||
        (c.nameIt && c.nameIt.toLowerCase() === clean) ||
        (c.nameEn && c.nameEn.toLowerCase() === clean)
      );
      return match || { id: 'custom', name: String(expOrName.category || 'Altro').trim() || 'Altro', color: '#64748B' };
    }
    const clean = String(expOrName || '').trim().toLowerCase();
    const match = state.expenseCategories.find((c) =>
      c.id.toLowerCase() === clean ||
      c.name.toLowerCase() === clean ||
      (c.nameIt && c.nameIt.toLowerCase() === clean) ||
      (c.nameEn && c.nameEn.toLowerCase() === clean)
    );
    return match || { id: 'custom', name: String(expOrName || 'Altro').trim() || 'Altro', color: '#64748B' };
  }

  async function ensureMissingTranslations() {
    const targetLang = getLang();
    const sourceLang = targetLang === 'en' ? 'it' : 'en';
    let changed = false;

    for (const cat of state.expenseCategories) {
      const targetVal = targetLang === 'en' ? cat.nameEn : cat.nameIt;
      const sourceVal = targetLang === 'en' ? (cat.nameIt || cat.name) : (cat.nameEn || cat.name);
      if (!targetVal && sourceVal) {
        const translated = await autoTranslateText(sourceVal, sourceLang, targetLang);
        if (translated) {
          if (targetLang === 'en') cat.nameEn = translated;
          else cat.nameIt = translated;
          changed = true;
        }
      }
    }

    for (const exp of state.expenses) {
      const targetVal = targetLang === 'en' ? exp.titleEn : exp.titleIt;
      const sourceVal = targetLang === 'en' ? (exp.titleIt || exp.title) : (exp.titleEn || exp.title);
      if (!targetVal && sourceVal) {
        const translated = await autoTranslateText(sourceVal, sourceLang, targetLang);
        if (translated) {
          if (targetLang === 'en') exp.titleEn = translated;
          else exp.titleIt = translated;
          changed = true;
        }
      }
    }

    if (changed) {
      saveState();
      updateAll();
      if (!els.settingsModal.hidden) renderSettingsCategories();
    }
  }

  function getMonthlyNetIncomeForMonthKey(monthKey) {
    const [y, m] = String(monthKey).split('-').map(Number);
    const startDate = new Date(y, (m || 1) - 1, 1);
    const endDate = new Date(y, (m || 1), 0);
    const range = { start: toISODate(startDate), end: toISODate(endDate), startDate, endDate };
    const matrix = computeSummaryMatrixForPeriod('month', startDate, range);
    return { netIncome: matrix.grandTotalNet, shiftCount: matrix.shiftCount };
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

    if (els.expenseCategoryFilter) {
      const prevFilter = ui.expenseCategoryFilter || els.expenseCategoryFilter.value || 'all';
      els.expenseCategoryFilter.innerHTML = `<option value="all">${escapeHtml(t('expenses.allCategories'))}</option>`;
      for (const cat of state.expenseCategories) {
        const opt = document.createElement('option');
        opt.value = cat.id;
        opt.textContent = getLocalizedCategoryName(cat);
        els.expenseCategoryFilter.appendChild(opt);
      }
      if (prevFilter === 'all' || state.expenseCategories.some((c) => c.id === prevFilter)) {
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
        opt.value = cat.id;
        opt.textContent = getLocalizedCategoryName(cat);
        els.expenseCategory.appendChild(opt);
      }
      if (prevCat && state.expenseCategories.some((c) => c.id === prevCat)) {
        els.expenseCategory.value = prevCat;
      } else if (els.expenseCategory.options.length > 0) {
        els.expenseCategory.selectedIndex = 0;
      }
    }
  }

  function buildCategoryBadgeHtml(expOrName) {
    const cat = getCategoryForExpense(expOrName);
    const label = getLocalizedCategoryName(cat);
    const { r, g, b } = hexToRgb(cat.color);
    const isDark = state.settings.theme === 'dark';
    const bg = `rgba(${r}, ${g}, ${b}, ${isDark ? 0.2 : 0.12})`;
    const border = `rgba(${r}, ${g}, ${b}, ${isDark ? 0.42 : 0.3})`;
    const style = `--cat-bg:${bg};--cat-border:${border};--cat-color:${cat.color};`;
    return `<span class="expense-category-badge" style="${style}"><span class="emp-dot" style="background:${cat.color}"></span><span>${escapeHtml(label)}</span></span>`;
  }

  function renderExpensesPage() {
    if (!els.expensesView) return;

    const cur = state.settings.currency;
    const showEur = isDkkCurrency();
    const mDate = ui.expenseMonthDate || new Date();
    const monthKey = getMonthKey(mDate);

    if (els.currentExpenseMonthLabel) {
      els.currentExpenseMonthLabel.textContent = `${MONTH_NAMES_BY_LANG[getLang()][mDate.getMonth()]} ${mDate.getFullYear()}`;
    }

    const monthExpenses = getMonthExpenses(monthKey);
    const totalExpenses = monthExpenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
    const { netIncome } = getMonthlyNetIncomeForMonthKey(monthKey);
    const remaining = netIncome - totalExpenses;

    // Summary Strip
    const expWord = getLang() === 'en'
      ? (monthExpenses.length === 1 ? 'expense' : 'expenses')
      : (monthExpenses.length === 1 ? 'spesa' : 'spese');
    els.expKpiCountBadge.textContent = `${monthExpenses.length} ${expWord}`;
    els.expKpiTotal.textContent = formatCurrency(totalExpenses, cur);
    els.expKpiTotalEur.textContent = formatEur(totalExpenses);
    els.expKpiTotalEur.hidden = !showEur;

    els.expKpiNetIncome.textContent = formatCurrency(netIncome, cur);
    els.expKpiNetIncomeEur.textContent = formatEur(netIncome);
    els.expKpiNetIncomeEur.hidden = !showEur;

    const pctText = formatPercentOfNet(totalExpenses, netIncome);
    els.expKpiPctSpent.textContent = pctText;
    const hasNet = Number.isFinite(netIncome) && netIncome > 0;
    const rawPct = hasNet ? (totalExpenses / netIncome) * 100 : 0;
    const clampedPct = Math.min(100, Math.max(0, rawPct));
    els.expPctBarFill.style.width = `${clampedPct.toFixed(1)}%`;
    els.expPctBarFill.classList.toggle('is-warn', hasNet && rawPct >= 60 && rawPct < 90);
    els.expPctBarFill.classList.toggle('is-danger', hasNet && rawPct >= 90);
    els.expKpiPctSpent.classList.toggle('accent-red', hasNet && rawPct >= 100);

    els.expKpiRemaining.textContent = formatCurrency(remaining, cur);
    els.expKpiRemaining.classList.toggle('accent-green', remaining >= 0 && netIncome > 0);
    els.expKpiRemaining.classList.toggle('accent-red', remaining < 0);
    els.expKpiRemainingEur.textContent = formatEur(remaining);
    els.expKpiRemainingEur.hidden = !showEur;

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
      .filter((e) => {
        if (filterVal === 'all') return true;
        const cat = getCategoryForExpense(e);
        return cat.id === filterVal || e.category.toLowerCase() === filterVal.toLowerCase();
      })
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
      const displayTitle = getLocalizedExpenseTitle(exp);
      const editTitle = getLang() === 'en' ? 'Edit expense' : 'Modifica spesa';
      const delTitle = getLang() === 'en' ? 'Delete expense' : 'Elimina spesa';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="expense-title-cell">${escapeHtml(displayTitle)}</td>
        <td>
          <div class="date-cell">
            <span class="date-main">${disp.dateStr}</span>
            <span class="date-sub">${disp.weekday}</span>
          </div>
        </td>
        <td>${buildCategoryBadgeHtml(exp)}</td>
        <td class="num-col">
          <div><strong>${formatCurrency(amount, cur)}</strong></div>
          ${showEur ? `<div class="eur-sub">${escapeHtml(formatEur(amount))}</div>` : ''}
        </td>
        <td class="num-col">${escapeHtml(pctStr)}</td>
        <td class="actions-col">
          <div class="row-actions">
            <button type="button" class="btn-row-action edit" data-expense-action="edit" data-id="${escapeHtml(exp.id)}" title="${editTitle}" aria-label="${editTitle}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button type="button" class="btn-row-action delete" data-expense-action="delete" data-id="${escapeHtml(exp.id)}" title="${delTitle}" aria-label="${delTitle}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </td>
      `;
      els.expensesTableBody.appendChild(tr);
    }

    const totalPctStr = formatPercentOfNet(filteredTotal, netIncome);
    const expWord = getLang() === 'en'
      ? (filtered.length === 1 ? 'expense' : 'expenses')
      : (filtered.length === 1 ? 'spesa' : 'spese');
    const footTr = document.createElement('tr');
    footTr.innerHTML = `
      <td colspan="3">${escapeHtml(t('common.total'))} (${filtered.length} ${expWord})</td>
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
      const cat = getCategoryForExpense(exp);
      const label = getLocalizedCategoryName(cat);
      const amount = Number(exp.amount) || 0;
      total += amount;
      const key = cat.id !== 'custom' ? cat.id : label.toLowerCase();
      const prev = byCat.get(key) || { name: label, color: cat.color, total: 0, count: 0 };
      prev.total += amount;
      prev.count += 1;
      byCat.set(key, prev);
    }

    const slicesRaw = Array.from(byCat.values())
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total)
      .map((c, idx) => {
        const expWord = getLang() === 'en'
          ? (c.count === 1 ? 'expense' : 'expenses')
          : (c.count === 1 ? 'spesa' : 'spese');
        return {
          label: c.name,
          value: c.total,
          extra: `${c.count} ${expWord}`,
          color: c.color,
          hovered: idx === hoveredExpenseDonutSlice
        };
      });

    expenseDonutSlices = renderDonut(
      els.expenseCategoryDonut,
      els.expenseCategoryCenter,
      els.expenseCategoryLegend,
      slicesRaw,
      `${formatNumberIT(total, 0)} ${cur}`,
      showEur ? formatEur(total, 0) : t('expenses.monthlyTotalLbl'),
      (v) => `${formatNumberIT(v, 2)} ${cur}`,
      showEur ? (v) => formatEur(v, 2) : null
    );
  }

  function buildExpenseTimeBuckets(monthExpenses) {
    const map = new Map();
    const gran = ui.expenseGranularity || 'day';
    const sourceList = gran === 'month' ? state.expenses : monthExpenses;
    const lang = getLang();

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
        label = `${lang === 'en' ? 'W' : 'S'}${getISOWeekNumber(d)}`;
      } else {
        key = exp.date.slice(0, 7);
        label = `${MONTH_SHORT_BY_LANG[lang][d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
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
    if (els.quickCatTranslation) els.quickCatTranslation.value = '';

    const lang = getLang();
    if (els.expenseTitleTransLabel) {
      els.expenseTitleTransLabel.textContent = t('common.translationLabel');
    }

    if (expenseToEdit) {
      ui.editingExpenseId = expenseToEdit.id;
      els.editingExpenseId.value = expenseToEdit.id;
      els.expenseModalTitle.textContent = t('expenseModal.editTitle');
      els.submitExpenseBtn.textContent = t('expenseModal.saveEdit');
      els.expenseTitle.value = getLocalizedExpenseTitle(expenseToEdit);
      if (els.expenseTitleTranslation) {
        els.expenseTitleTranslation.value = lang === 'en' ? (expenseToEdit.titleIt || '') : (expenseToEdit.titleEn || '');
      }
      els.expenseAmount.value = String(expenseToEdit.amount);
      els.expenseDate.value = expenseToEdit.date;
      const cat = getCategoryForExpense(expenseToEdit);
      if (cat && Array.from(els.expenseCategory.options).some((o) => o.value === cat.id)) {
        els.expenseCategory.value = cat.id;
      }
    } else {
      ui.editingExpenseId = null;
      els.editingExpenseId.value = '';
      els.expenseModalTitle.textContent = t('expenseModal.addTitle');
      els.submitExpenseBtn.textContent = t('expenseModal.saveNew');
      els.expenseTitle.value = '';
      if (els.expenseTitleTranslation) els.expenseTitleTranslation.value = '';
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

  async function handleQuickCreateCategory() {
    const rawName = els.quickCatName.value.trim();
    const manualTrans = els.quickCatTranslation ? els.quickCatTranslation.value.trim() : '';
    const color = els.quickCatColor.value || '#EC4899';
    if (!rawName) {
      showToast(getLang() === 'en' ? 'Enter a category name.' : 'Inserisci il nome della categoria.', 'error');
      els.quickCatName.focus();
      return;
    }

    const existing = state.expenseCategories.find((c) =>
      c.name.toLowerCase() === rawName.toLowerCase() ||
      (c.nameIt && c.nameIt.toLowerCase() === rawName.toLowerCase()) ||
      (c.nameEn && c.nameEn.toLowerCase() === rawName.toLowerCase())
    );
    if (existing) {
      els.expenseCategory.value = existing.id;
      els.quickCategoryInlineBox.hidden = true;
      els.quickCatName.value = '';
      if (els.quickCatTranslation) els.quickCatTranslation.value = '';
      showToast(getLang() === 'en'
        ? `Category "${getLocalizedCategoryName(existing)}" already exists and was selected.`
        : `La categoria "${getLocalizedCategoryName(existing)}" esiste già ed è stata selezionata.`);
      return;
    }

    const lang = getLang();
    const otherLang = lang === 'en' ? 'it' : 'en';
    const instantTrans = manualTrans || lookupOfflineTranslation(rawName, lang, otherLang);
    const nameIt = lang === 'it' ? rawName : (instantTrans || '');
    const nameEn = lang === 'en' ? rawName : (instantTrans || '');

    const newCat = { id: generateId('cat'), name: rawName, nameIt, nameEn, color };
    state.expenseCategories.push(newCat);
    saveState();
    renderExpenseCategorySelects();
    els.expenseCategory.value = newCat.id;
    els.quickCategoryInlineBox.hidden = true;
    els.quickCatName.value = '';
    if (els.quickCatTranslation) els.quickCatTranslation.value = '';
    if (!els.settingsModal.hidden) renderSettingsCategories();
    showToast(getLang() === 'en' ? `Category "${rawName}" added.` : `Categoria "${rawName}" aggiunta.`);

    if (!instantTrans) {
      const apiTrans = await autoTranslateText(rawName, lang, otherLang);
      if (apiTrans) {
        if (otherLang === 'en') newCat.nameEn = apiTrans;
        else newCat.nameIt = apiTrans;
        saveState();
        renderExpenseCategorySelects();
        if (!els.settingsModal.hidden) renderSettingsCategories();
      }
    }
  }

  async function handleExpenseFormSubmit(e) {
    e.preventDefault();
    els.expenseFormErrorMsg.hidden = true;

    const lang = getLang();
    const otherLang = lang === 'en' ? 'it' : 'en';
    const title = els.expenseTitle.value.trim();
    const manualTrans = els.expenseTitleTranslation ? els.expenseTitleTranslation.value.trim() : '';
    const amount = Number(els.expenseAmount.value);
    const categoryId = els.expenseCategory.value.trim();
    const selectedCat = state.expenseCategories.find((c) => c.id === categoryId) || getCategoryForExpense(categoryId);
    const categoryName = getLocalizedCategoryName(selectedCat);
    const date = els.expenseDate.value;

    if (!title) {
      els.expenseFormErrorMsg.textContent = lang === 'en' ? 'Please enter a title.' : 'Inserisci un titolo.';
      els.expenseFormErrorMsg.hidden = false;
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      els.expenseFormErrorMsg.textContent = lang === 'en' ? 'Please enter an amount greater than 0.' : 'Inserisci un importo maggiore di 0.';
      els.expenseFormErrorMsg.hidden = false;
      return;
    }
    if (!categoryId) {
      els.expenseFormErrorMsg.textContent = lang === 'en' ? 'Please choose a category.' : 'Seleziona una categoria.';
      els.expenseFormErrorMsg.hidden = false;
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      els.expenseFormErrorMsg.textContent = lang === 'en' ? 'Please select a valid date.' : 'Seleziona una data valida.';
      els.expenseFormErrorMsg.hidden = false;
      return;
    }

    const instantTrans = manualTrans || lookupOfflineTranslation(title, lang, otherLang);
    const titleIt = lang === 'it' ? title : (instantTrans || '');
    const titleEn = lang === 'en' ? title : (instantTrans || '');

    let targetExpense = null;
    if (ui.editingExpenseId) {
      const idx = state.expenses.findIndex((exp) => exp.id === ui.editingExpenseId);
      if (idx !== -1) {
        const prev = state.expenses[idx];
        state.expenses[idx] = {
          ...prev,
          title,
          titleIt: lang === 'it' ? title : (manualTrans || prev.titleIt || instantTrans || ''),
          titleEn: lang === 'en' ? title : (manualTrans || prev.titleEn || instantTrans || ''),
          amount,
          categoryId: selectedCat.id,
          category: categoryName,
          date
        };
        targetExpense = state.expenses[idx];
        ui.expenseMonthDate = parseISODate(date);
        saveState();
        closeExpenseModal();
        updateAll();
        showToast(lang === 'en' ? `Expense "${title}" updated.` : `Spesa "${title}" aggiornata.`);
      }
    } else {
      targetExpense = {
        id: generateId('exp'),
        title,
        titleIt,
        titleEn,
        amount,
        categoryId: selectedCat.id,
        category: categoryName,
        date
      };
      state.expenses.push(targetExpense);
      ui.expenseMonthDate = parseISODate(date);
      saveState();
      closeExpenseModal();
      updateAll();
      showToast(lang === 'en'
        ? `Expense "${title}" added (${formatCurrency(amount, state.settings.currency)}).`
        : `Spesa "${title}" aggiunta (${formatCurrency(amount, state.settings.currency)}).`);
    }

    if (targetExpense && !manualTrans && !instantTrans) {
      const apiTrans = await autoTranslateText(title, lang, otherLang);
      if (apiTrans) {
        if (otherLang === 'en') targetExpense.titleEn = apiTrans;
        else targetExpense.titleIt = apiTrans;
        saveState();
        updateAll();
      }
    }
  }

  function deleteExpenseById(id) {
    const idx = state.expenses.findIndex((e) => e.id === id);
    if (idx === -1) return;

    const removed = state.expenses[idx];
    state.expenses.splice(idx, 1);
    saveState();
    updateAll();

    showToast(getLang() === 'en' ? 'Expense deleted.' : 'Spesa eliminata.', 'info', {
      label: t('common.undo'),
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
    els.formTitle.textContent = t('shiftForm.newTitle');
    els.submitShiftBtn.textContent = t('shiftForm.submitNew');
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
    els.formTitle.textContent = t('shiftForm.editTitle');
    els.submitShiftBtn.textContent = t('shiftForm.submitEdit');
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
          language: rawSettings.language === 'en' ? 'en' : 'it',
          currency: String(rawSettings.currency || DEFAULT_SETTINGS.currency),
          taxRate: Number.isFinite(Number(rawSettings.taxRate)) ? Number(rawSettings.taxRate) : DEFAULT_SETTINGS.taxRate,
          amBidragRate: Number.isFinite(Number(rawSettings.amBidragRate)) ? Number(rawSettings.amBidragRate) : DEFAULT_SETTINGS.amBidragRate,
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
        state.summaryConfig = normalizeSummaryConfig(payload.summaryConfig);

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
    if (els.settingLanguage) els.settingLanguage.value = getLang();
    els.settingCurrency.value = state.settings.currency;
    els.settingTaxRate.value = String(state.settings.taxRate);
    if (els.settingAmBidragRate) {
      els.settingAmBidragRate.value = String(Number.isFinite(Number(state.settings.amBidragRate)) ? state.settings.amBidragRate : 8);
    }
    els.settingGoalNet.value = String(state.settings.goalNetAmount);
    els.settingGoalHours.value = String(state.settings.goalHours);

    renderSettingsPanels();
    renderSettingsPresets();
    renderSettingsEmployers();
    renderSettingsCategories();
    renderSettingsSummaryRows();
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
      text.textContent = getLang() === 'en' ? (panel.labelEn || panel.label) : panel.label;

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

    const lang = getLang();
    for (const cat of state.expenseCategories) {
      const row = document.createElement('div');
      row.className = 'category-setting-row';

      const colorInput = document.createElement('input');
      colorInput.type = 'color';
      colorInput.className = 'color-input';
      colorInput.value = cat.color;
      colorInput.title = t('common.color');

      const itInput = document.createElement('input');
      itInput.type = 'text';
      itInput.className = 'text-input compact';
      itInput.value = cat.nameIt || cat.name || '';
      itInput.placeholder = 'IT';
      itInput.maxLength = 30;

      const enInput = document.createElement('input');
      enInput.type = 'text';
      enInput.className = 'text-input compact';
      enInput.value = cat.nameEn || '';
      enInput.placeholder = 'EN';
      enInput.maxLength = 30;

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn btn-outline btn-sm';
      saveBtn.textContent = t('common.save');
      saveBtn.addEventListener('click', async () => {
        const valIt = itInput.value.trim();
        const valEn = enInput.value.trim();
        if (!valIt && !valEn) {
          showToast(lang === 'en' ? 'Enter a valid category name.' : 'Inserisci un nome categoria valido.', 'error');
          return;
        }
        const finalIt = valIt || (await autoTranslateText(valEn, 'en', 'it')) || valEn;
        const finalEn = valEn || (await autoTranslateText(valIt, 'it', 'en')) || '';

        cat.nameIt = finalIt;
        cat.nameEn = finalEn;
        cat.name = lang === 'en' ? (finalEn || finalIt) : finalIt;
        cat.color = colorInput.value;

        saveState();
        updateAll();
        renderSettingsCategories();
        showToast(lang === 'en' ? `Category "${getLocalizedCategoryName(cat)}" updated.` : `Categoria "${getLocalizedCategoryName(cat)}" aggiornata.`);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger-soft btn-sm';
      delBtn.textContent = t('common.delete');
      delBtn.disabled = state.expenseCategories.length <= 1;
      delBtn.title = state.expenseCategories.length <= 1
        ? (lang === 'en' ? 'At least one category must remain' : 'Deve rimanere almeno una categoria')
        : (lang === 'en' ? 'Delete category' : 'Elimina categoria');
      delBtn.addEventListener('click', () => {
        if (state.expenseCategories.length <= 1) return;
        const label = getLocalizedCategoryName(cat);
        state.expenseCategories = state.expenseCategories.filter((c) => c.id !== cat.id);
        saveState();
        updateAll();
        renderSettingsCategories();
        showToast(lang === 'en' ? `Category "${label}" deleted.` : `Categoria "${label}" eliminata.`);
      });

      row.appendChild(colorInput);
      row.appendChild(itInput);
      row.appendChild(enInput);
      row.appendChild(saveBtn);
      row.appendChild(delBtn);
      els.settingsCategoriesList.appendChild(row);
    }
  }

  function renderSettingsSummaryRows() {
    if (!els.settingsSummaryRowsList) return;
    els.settingsSummaryRowsList.innerHTML = '';

    const lang = getLang();
    const rows = (state.summaryConfig && Array.isArray(state.summaryConfig.rows))
      ? state.summaryConfig.rows
      : DEFAULT_SUMMARY_ROWS;

    for (const row of rows) {
      const elRow = document.createElement('div');
      elRow.className = 'summary-row-setting';

      const visCheck = document.createElement('input');
      visCheck.type = 'checkbox';
      visCheck.checked = row.visible !== false;
      visCheck.title = lang === 'en' ? 'Show/hide row' : 'Mostra/nascondi voce';
      visCheck.addEventListener('change', () => {
        row.visible = visCheck.checked;
        saveState();
        renderSummaryView();
      });

      const itInput = document.createElement('input');
      itInput.type = 'text';
      itInput.className = 'text-input compact';
      itInput.value = row.labelIt || '';
      itInput.placeholder = 'IT';
      itInput.maxLength = 36;

      const enInput = document.createElement('input');
      enInput.type = 'text';
      enInput.className = 'text-input compact';
      enInput.value = row.labelEn || '';
      enInput.placeholder = 'EN';
      enInput.maxLength = 36;

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn btn-outline btn-sm';
      saveBtn.textContent = t('common.save');
      saveBtn.addEventListener('click', () => {
        const nextIt = itInput.value.trim();
        const nextEn = enInput.value.trim();
        if (!nextIt && !nextEn) return;
        row.labelIt = nextIt || nextEn;
        row.labelEn = nextEn || nextIt;
        saveState();
        renderSummaryView();
        showToast(lang === 'en' ? 'Row updated.' : 'Voce aggiornata.');
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger-soft btn-sm';
      delBtn.textContent = t('common.delete');
      const isBuiltIn = row.kind !== 'custom';
      delBtn.disabled = isBuiltIn;
      delBtn.title = isBuiltIn
        ? (lang === 'en' ? 'Uncheck to hide built-in row' : 'Deseleziona per nascondere una voce predefinita')
        : (lang === 'en' ? 'Delete custom row' : 'Elimina voce personalizzata');
      delBtn.addEventListener('click', () => {
        if (isBuiltIn) return;
        state.summaryConfig.rows = state.summaryConfig.rows.filter((r) => r.id !== row.id);
        saveState();
        renderSummaryView();
        renderSettingsSummaryRows();
        showToast(lang === 'en' ? 'Row deleted.' : 'Voce eliminata.');
      });

      elRow.appendChild(visCheck);
      elRow.appendChild(itInput);
      elRow.appendChild(enInput);
      elRow.appendChild(saveBtn);
      elRow.appendChild(delBtn);
      els.settingsSummaryRowsList.appendChild(elRow);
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

    if (els.summaryNetDonut) {
      els.summaryNetDonut.addEventListener('mousemove', (ev) => {
        const showEur = isDkkCurrency();
        updateDonutTooltipDynamic(
          els.summaryNetDonut,
          summaryDonutSlices,
          ev,
          (v) => `${formatCurrency(v, state.settings.currency)}${showEur ? ` (${formatEur(v)})` : ''}`,
          (idx) => {
            if (hoveredSummaryDonutSlice !== idx) {
              hoveredSummaryDonutSlice = idx;
              renderSummaryDonut(computeSummaryMatrix());
            }
          },
          els.summaryDonutTooltip
        );
      });

      els.summaryNetDonut.addEventListener('mouseleave', () => {
        if (hoveredSummaryDonutSlice !== -1) {
          hoveredSummaryDonutSlice = -1;
          renderSummaryDonut(computeSummaryMatrix());
        }
        if (els.summaryDonutTooltip) els.summaryDonutTooltip.hidden = true;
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
    } else if (ui.activeView === 'summary') {
      renderSummaryView();
    } else if (ui.activeView === 'expenses') {
      renderExpensesPage();
    }
  }

  function bindEvents() {
    // Sidebar navigation & mobile drawer
    els.navHomeBtn.addEventListener('click', () => setActiveView('home'));
    els.navDashboardBtn.addEventListener('click', () => setActiveView('dashboard'));
    if (els.navSummaryBtn) {
      els.navSummaryBtn.addEventListener('click', () => setActiveView('summary'));
    }
    if (els.navExpensesBtn) {
      els.navExpensesBtn.addEventListener('click', () => setActiveView('expenses'));
    }
    // Inline Summary table editing & SU mini table editing (monthly view ONLY)
    const applySummaryCellDraft = (inp) => {
      if (ui.periodType !== 'month') return;
      const rowId = inp.dataset.summaryRow;
      const empId = inp.dataset.summaryEmp;
      if (!rowId || !empId) return;
      const periodKey = `month:${getMonthKey(ui.anchorDate || new Date())}`;
      if (!state.summaryConfig || typeof state.summaryConfig !== 'object') {
        state.summaryConfig = normalizeSummaryConfig(null);
      }
      if (!state.summaryConfig.values[periodKey]) state.summaryConfig.values[periodKey] = {};
      if (!state.summaryConfig.values[periodKey][rowId]) state.summaryConfig.values[periodKey][rowId] = {};
      const val = inp.value.trim();
      if (val === '') {
        delete state.summaryConfig.values[periodKey][rowId][empId];
      } else {
        state.summaryConfig.values[periodKey][rowId][empId] = val;
      }
    };

    [els.summaryMainBody, els.summaryCompareBody].forEach((tbody) => {
      if (!tbody) return;
      tbody.addEventListener('input', (e) => {
        const inp = e.target.closest('input[data-summary-row]');
        if (!inp || ui.periodType !== 'month') return;
        applySummaryCellDraft(inp);
        refreshSummaryComputedCells();
      });
      tbody.addEventListener('change', (e) => {
        const inp = e.target.closest('input[data-summary-row]');
        if (!inp || ui.periodType !== 'month') return;
        applySummaryCellDraft(inp);
        saveState();
        refreshSummaryComputedCells();
      });
      tbody.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.matches('input[data-summary-row]')) {
          e.preventDefault();
          e.target.blur();
        }
      });
    });

    const applySuDraft = (field, inp) => {
      if (ui.periodType !== 'month') return;
      const periodKey = `month:${getMonthKey(ui.anchorDate || new Date())}`;
      if (!state.summaryConfig || typeof state.summaryConfig !== 'object') {
        state.summaryConfig = normalizeSummaryConfig(null);
      }
      if (!state.summaryConfig.su) state.summaryConfig.su = {};
      if (!state.summaryConfig.su[periodKey]) state.summaryConfig.su[periodKey] = {};
      const val = inp.value.trim();
      if (val === '') {
        delete state.summaryConfig.su[periodKey][field];
      } else {
        state.summaryConfig.su[periodKey][field] = val;
      }
    };

    if (els.suGrossInput) {
      els.suGrossInput.addEventListener('input', () => {
        if (ui.periodType !== 'month') return;
        applySuDraft('gross', els.suGrossInput);
        refreshSummaryComputedCells();
      });
      els.suGrossInput.addEventListener('change', () => {
        if (ui.periodType !== 'month') return;
        applySuDraft('gross', els.suGrossInput);
        saveState();
        refreshSummaryComputedCells();
      });
      els.suGrossInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); els.suGrossInput.blur(); }
      });
    }
    if (els.suTaxInput) {
      els.suTaxInput.addEventListener('input', () => {
        if (ui.periodType !== 'month') return;
        applySuDraft('tax', els.suTaxInput);
        refreshSummaryComputedCells();
      });
      els.suTaxInput.addEventListener('change', () => {
        if (ui.periodType !== 'month') return;
        applySuDraft('tax', els.suTaxInput);
        saveState();
        refreshSummaryComputedCells();
      });
      els.suTaxInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); els.suTaxInput.blur(); }
      });
    }

    if (els.editSummaryValuesBtn) {
      els.editSummaryValuesBtn.addEventListener('click', () => {
        openSettingsModal();
        if (els.settingsSummarySection) {
          setTimeout(() => els.settingsSummarySection.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
        }
      });
    }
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
    if (els.settingLanguage) {
      els.settingLanguage.addEventListener('change', () => {
        const nextLang = els.settingLanguage.value === 'en' ? 'en' : 'it';
        if (state.settings.language === nextLang) return;
        state.settings.language = nextLang;
        saveState();
        updateAll();
        renderSettingsPanels();
        renderSettingsPresets();
        renderSettingsEmployers();
        renderSettingsCategories();
        renderSettingsSummaryRows();
        ensureMissingTranslations();
        showToast(nextLang === 'en' ? 'Language set to English.' : 'Lingua impostata su Italiano.');
      });
    }

    els.saveGeneralSettingsBtn.addEventListener('click', () => {
      const nextLang = els.settingLanguage ? (els.settingLanguage.value === 'en' ? 'en' : 'it') : getLang();
      const langChanged = state.settings.language !== nextLang;
      const cur = (els.settingCurrency.value || 'DKK').trim().toUpperCase();
      const taxRate = Math.min(80, Math.max(0, Number(els.settingTaxRate.value) || 0));
      const amBidragRate = els.settingAmBidragRate
        ? Math.min(50, Math.max(0, Number(els.settingAmBidragRate.value) || 0))
        : (Number.isFinite(Number(state.settings.amBidragRate)) ? state.settings.amBidragRate : 8);
      const goalNet = Math.max(1, Number(els.settingGoalNet.value) || 12000);
      const goalHours = Math.max(1, Number(els.settingGoalHours.value) || 120);

      state.settings.language = nextLang;
      state.settings.currency = cur || 'DKK';
      state.settings.taxRate = taxRate;
      state.settings.amBidragRate = amBidragRate;
      state.settings.goalNetAmount = goalNet;
      state.settings.goalHours = goalHours;

      saveState();
      updateAll();
      if (langChanged) {
        renderSettingsPanels();
        renderSettingsPresets();
        renderSettingsEmployers();
        renderSettingsCategories();
        ensureMissingTranslations();
      }
      showToast(getLang() === 'en' ? 'Settings saved.' : 'Impostazioni salvate.');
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
      els.addCategorySettingsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const lang = getLang();
        const otherLang = lang === 'en' ? 'it' : 'en';
        const rawName = els.newCategoryName.value.trim();
        const manualTrans = els.newCategoryTranslation ? els.newCategoryTranslation.value.trim() : '';
        const color = els.newCategoryColor.value || '#EC4899';
        if (!rawName) {
          showToast(lang === 'en' ? 'Enter a valid category name.' : 'Inserisci un nome categoria valido.', 'error');
          return;
        }
        if (state.expenseCategories.some((c) =>
          c.name.toLowerCase() === rawName.toLowerCase() ||
          (c.nameIt && c.nameIt.toLowerCase() === rawName.toLowerCase()) ||
          (c.nameEn && c.nameEn.toLowerCase() === rawName.toLowerCase())
        )) {
          showToast(lang === 'en' ? `Category "${rawName}" already exists.` : `La categoria "${rawName}" esiste già.`, 'error');
          return;
        }
        const instantTrans = manualTrans || lookupOfflineTranslation(rawName, lang, otherLang);
        const nameIt = lang === 'it' ? rawName : (instantTrans || '');
        const nameEn = lang === 'en' ? rawName : (instantTrans || '');
        const newCat = { id: generateId('cat'), name: rawName, nameIt, nameEn, color };
        state.expenseCategories.push(newCat);
        saveState();
        els.newCategoryName.value = '';
        if (els.newCategoryTranslation) els.newCategoryTranslation.value = '';
        renderSettingsCategories();
        updateAll();
        showToast(lang === 'en' ? `Category "${rawName}" added.` : `Categoria "${rawName}" aggiunta.`);

        if (!instantTrans) {
          const apiTrans = await autoTranslateText(rawName, lang, otherLang);
          if (apiTrans) {
            if (otherLang === 'en') newCat.nameEn = apiTrans;
            else newCat.nameIt = apiTrans;
            saveState();
            renderSettingsCategories();
            updateAll();
          }
        }
      });
    }

    if (els.addSummaryRowSettingsForm) {
      els.addSummaryRowSettingsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const lang = getLang();
        const rawIt = els.newSummaryRowIt.value.trim();
        const rawEn = els.newSummaryRowEn ? els.newSummaryRowEn.value.trim() : '';
        const section = els.newSummaryRowSection ? els.newSummaryRowSection.value : 'main';
        if (!rawIt && !rawEn) return;

        const labelIt = rawIt || (await autoTranslateText(rawEn, 'en', 'it')) || rawEn;
        const labelEn = rawEn || (await autoTranslateText(rawIt, 'it', 'en')) || rawIt;
        const newRow = {
          id: generateId('srow'),
          labelIt,
          labelEn,
          section: section === 'compare' ? 'compare' : 'main',
          kind: 'custom',
          unit: 'currency',
          visible: true
        };
        if (!state.summaryConfig || !Array.isArray(state.summaryConfig.rows)) {
          state.summaryConfig = normalizeSummaryConfig(null);
        }
        state.summaryConfig.rows.push(newRow);
        saveState();
        els.newSummaryRowIt.value = '';
        if (els.newSummaryRowEn) els.newSummaryRowEn.value = '';
        renderSettingsSummaryRows();
        renderSummaryView();
        showToast(lang === 'en' ? `Row "${labelEn}" added.` : `Voce "${labelIt}" aggiunta.`);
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
          } else if (ui.activeView === 'summary') {
            renderSummaryDonut(computeSummaryMatrix());
          } else if (ui.activeView === 'expenses') {
            renderExpensesCharts();
          }
        });
      });
      ro.observe(els.chartsGrid);
      if (els.summaryBottomGrid) ro.observe(els.summaryBottomGrid);
      if (els.expensesChartsGrid) ro.observe(els.expensesChartsGrid);
    } else {
      window.addEventListener('resize', () => {
        if (ui.activeView === 'dashboard') {
          const periodShifts = getPeriodFilteredShifts();
          renderTrendChart(periodShifts);
          renderEmployerShiftsChart(periodShifts);
          renderDonutCharts(periodShifts);
        } else if (ui.activeView === 'summary') {
          renderSummaryDonut(computeSummaryMatrix());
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
    els.authSubmitBtn.textContent = isReg ? t('auth.registerBtn') : t('auth.loginBtn');
    els.authPassword.setAttribute('autocomplete', isReg ? 'new-password' : 'current-password');
    els.authErrorMsg.hidden = true;
  }

  function translateAuthError(code) {
    const en = getLang() === 'en';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return en ? 'Incorrect email or password.' : 'Email o password non corretti.';
      case 'auth/email-already-in-use':
        return en ? 'This email is already registered. Try signing in.' : 'Questa email è già registrata. Prova ad accedere.';
      case 'auth/weak-password':
        return en ? 'Password must be at least 6 characters.' : 'La password deve contenere almeno 6 caratteri.';
      case 'auth/invalid-email':
        return en ? 'Enter a valid email address.' : 'Inserisci un indirizzo email valido.';
      case 'auth/network-request-failed':
        return en ? 'No internet connection. Check your network and retry.' : 'Connessione assente. Controlla la rete e riprova.';
      case 'auth/too-many-requests':
        return en ? 'Too many attempts. Please wait a moment and retry.' : 'Troppi tentativi. Attendi qualche istante e riprova.';
      default:
        return en ? 'Sign-in failed. Check your details and retry.' : 'Accesso non riuscito. Verifica i dati e riprova.';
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
