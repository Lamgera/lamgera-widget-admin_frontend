import { useReducer, useEffect, useMemo } from "react";
import {
  accountDetails,
  accounts,
  dashboardStats,
  widgetCatalog,
} from "./mock-data.js";
import {
  getDaysUntilExpiry,
  matchesOauthFilter,
  matchesExpiringFilter,
  parseAuditDate,
  startOfDay,
  endOfDay,
  addDays,
} from "./utils.js";

// ---------- ключи и опции ----------

const FILTERS_STORAGE_KEY = "crm82-admin-filters-v1";
const AUDIT_FILTERS_STORAGE_KEY = "crm82-admin-audit-filters-v1";

const STATUS_OPTIONS = [
  "all",
  "active",
  "test_period",
  "inactive",
  "unactivated",
];
const OAUTH_OPTIONS = ["all", "authorized", "none"];
const EXPIRING_OPTIONS = ["all", "3", "7", "14", "30"];
const SORT_OPTIONS = [
  "default",
  "end-asc",
  "end-desc",
  "status",
  "widgets-desc",
  "widgets-asc",
];
export const PAGE_SIZE_OPTIONS = [25, 50, 100];

const AUDIT_SCOPE_OPTIONS = ["all", "account"];
const AUDIT_ACTION_OPTIONS = ["all", "extend", "trial", "deactivate", "other"];
const AUDIT_PERIOD_OPTIONS = [
  "all",
  "day",
  "this-month",
  "prev-month",
  "last7",
  "last30",
  "custom",
];
const AUDIT_SORT_OPTIONS = ["date-desc", "date-asc", "account"];

const STATUS_SORT_WEIGHT = {
  active: 0,
  test_period: 1,
  unactivated: 2,
  inactive: 3,
};

// ---------- вспомогательные функции ----------

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function loadStoredJson(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveJson(key, payload) {
  try {
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {}
}

// ---------- начальное состояние ----------

function createInitialState() {
  const storedFilters = loadStoredJson(FILTERS_STORAGE_KEY);
  const storedAuditFilters = loadStoredJson(AUDIT_FILTERS_STORAGE_KEY);

  return {
    view: "accounts",
    query: typeof storedFilters.query === "string" ? storedFilters.query : "",
    status: pick(storedFilters.status, STATUS_OPTIONS, "all"),
    widgetFilter:
      typeof storedFilters.widgetFilter === "string"
        ? storedFilters.widgetFilter
        : null,
    oauth: pick(storedFilters.oauth, OAUTH_OPTIONS, "all"),
    expiring: pick(storedFilters.expiring, EXPIRING_OPTIONS, "all"),
    sort: pick(storedFilters.sort, SORT_OPTIONS, "default"),
    page: 1,
    pageSize: pick(storedFilters.pageSize, PAGE_SIZE_OPTIONS, 25),

    audit: {
      scope: pick(storedAuditFilters.scope, AUDIT_SCOPE_OPTIONS, "all"),
      query:
        typeof storedAuditFilters.query === "string"
          ? storedAuditFilters.query
          : "",
      status: pick(storedAuditFilters.status, STATUS_OPTIONS, "all"),
      widgetFilter:
        typeof storedAuditFilters.widgetFilter === "string"
          ? storedAuditFilters.widgetFilter
          : "all",
      oauth: pick(storedAuditFilters.oauth, OAUTH_OPTIONS, "all"),
      expiring: pick(storedAuditFilters.expiring, EXPIRING_OPTIONS, "all"),
      action: pick(storedAuditFilters.action, AUDIT_ACTION_OPTIONS, "all"),
      period: pick(storedAuditFilters.period, AUDIT_PERIOD_OPTIONS, "all"),
      day:
        typeof storedAuditFilters.day === "string"
          ? storedAuditFilters.day
          : "",
      dateFrom:
        typeof storedAuditFilters.dateFrom === "string"
          ? storedAuditFilters.dateFrom
          : "",
      dateTo:
        typeof storedAuditFilters.dateTo === "string"
          ? storedAuditFilters.dateTo
          : "",
      sort: pick(storedAuditFilters.sort, AUDIT_SORT_OPTIONS, "date-desc"),
      page: 1,
      pageSize: pick(storedAuditFilters.pageSize, PAGE_SIZE_OPTIONS, 25),
      isLoadingAll: false,
      loadingDone: 0,
      loadingTotal: 0,
    },

    notice: null,
    isLoggingIn: false,
    isRefreshing: false,
    isLoadingAccount: false,
    pendingAction: "",
    pendingConfirmation: null,
    selectedAccountId: accounts[0]?.id ?? null,
    selectedWidgetIds: [],
    bulkDays: 30,
    widgetDays: {},
    dataMode: "demo",
    stats: dashboardStats,
    widgets: widgetCatalog,
    accounts,
    accountDetails,
    loginForm: { username: "", password: "" },
  };
}

// ---------- валидация фильтра виджетов (чистая) ----------

function validateWidgetFilterState(state) {
  let next = state;
  if (
    state.widgetFilter &&
    !state.widgets.some((w) => w.id === state.widgetFilter)
  ) {
    next = { ...next, widgetFilter: null };
  }
  if (
    state.audit.widgetFilter !== "all" &&
    !state.widgets.some((w) => w.id === state.audit.widgetFilter)
  ) {
    next = { ...next, audit: { ...next.audit, widgetFilter: "all" } };
  }
  return next;
}

// ---------- reducer ----------

function reducer(state, action) {
  switch (action.type) {
    // --- view ---
    case "SET_VIEW":
      return { ...state, view: action.payload };

    // --- фильтры аккаунтов (каждый сбрасывает page) ---
    case "SET_QUERY":
      return { ...state, query: String(action.payload ?? ""), page: 1 };
    case "SET_STATUS":
      return {
        ...state,
        status: pick(action.payload, STATUS_OPTIONS, "all"),
        page: 1,
      };
    case "SET_WIDGET_FILTER":
      return { ...state, widgetFilter: action.payload || null, page: 1 };
    case "SET_OAUTH_FILTER":
      return {
        ...state,
        oauth: pick(action.payload, OAUTH_OPTIONS, "all"),
        page: 1,
      };
    case "SET_EXPIRING_FILTER":
      return {
        ...state,
        expiring: pick(action.payload, EXPIRING_OPTIONS, "all"),
        page: 1,
      };
    case "SET_SORT":
      return {
        ...state,
        sort: pick(action.payload, SORT_OPTIONS, "default"),
        page: 1,
      };
    case "RESET_FILTERS":
      return {
        ...state,
        query: "",
        status: "all",
        widgetFilter: null,
        oauth: "all",
        expiring: "all",
        sort: "default",
        page: 1,
      };
    case "SET_PAGE": {
      const parsed = Number.parseInt(String(action.payload), 10);
      return {
        ...state,
        page: Number.isInteger(parsed) && parsed > 0 ? parsed : 1,
      };
    }
    case "SET_PAGE_SIZE": {
      const parsed = Number.parseInt(String(action.payload), 10);
      return {
        ...state,
        pageSize: PAGE_SIZE_OPTIONS.includes(parsed) ? parsed : 25,
        page: 1,
      };
    }

    // --- выбор аккаунта и виджетов ---
    case "SET_SELECTED_ACCOUNT":
      return {
        ...state,
        selectedAccountId: action.payload,
        selectedWidgetIds: [],
      };
    case "TOGGLE_WIDGET_SELECTION": {
      const id = action.payload;
      const selected = state.selectedWidgetIds.includes(id)
        ? state.selectedWidgetIds.filter((w) => w !== id)
        : [...state.selectedWidgetIds, id];
      return { ...state, selectedWidgetIds: selected };
    }
    case "RESET_BULK_SELECTION":
      return { ...state, selectedWidgetIds: [] };
    case "SET_BULK_DAYS": {
      const parsed = Number.parseInt(String(action.payload), 10);
      return {
        ...state,
        bulkDays: Number.isInteger(parsed) && parsed > 0 ? parsed : 1,
      };
    }
    case "SET_WIDGET_DAYS": {
      const { widgetId, value } = action.payload;
      const parsed = Number.parseInt(String(value), 10);
      const days = Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
      return {
        ...state,
        widgetDays: { ...state.widgetDays, [widgetId]: days },
      };
    }

    // --- подтверждение и текущее действие ---
    case "SET_PENDING_ACTION":
      return { ...state, pendingAction: action.payload };
    case "REQUEST_CONFIRMATION":
      return { ...state, pendingConfirmation: action.payload };
    case "CANCEL_CONFIRMATION":
      return { ...state, pendingConfirmation: null };

    // --- notice и busy ---
    case "SET_NOTICE":
      return {
        ...state,
        notice: { type: action.payload.type, text: action.payload.text },
      };
    case "CLEAR_NOTICE":
      return { ...state, notice: null };
    case "SET_BUSY":
      return { ...state, [action.payload.key]: Boolean(action.payload.value) };

    // --- данные ---
    case "SET_DASHBOARD_DATA": {
      const p = action.payload;
      const preservedAccountId =
        state.selectedAccountId &&
        p.accounts.some((item) => item.id === state.selectedAccountId)
          ? state.selectedAccountId
          : (p.accounts[0]?.id ?? null);
      const next = {
        ...state,
        dataMode: p.mode,
        stats: p.stats,
        widgets: p.widgets,
        accounts: p.accounts,
        accountDetails: p.accountDetails,
        selectedAccountId: preservedAccountId,
      };
      return validateWidgetFilterState(next);
    }
    case "SET_ACCOUNT_DETAILS": {
      const { subdomain, payload } = action.payload;
      if (!payload) return state;
      return {
        ...state,
        accountDetails: { ...state.accountDetails, [subdomain]: payload },
        selectedAccountId: subdomain,
      };
    }
    case "SET_ACCOUNT_DETAILS_SILENT": {
      const { subdomain, payload } = action.payload;
      if (!payload) return state;
      return {
        ...state,
        accountDetails: { ...state.accountDetails, [subdomain]: payload },
      };
    }
    case "RESET_LOGIN_FORM":
      return { ...state, loginForm: { username: "", password: "" } };

    // --- аудит (каждый сбрасывает audit.page) ---
    case "SET_AUDIT_SCOPE":
      return {
        ...state,
        audit: {
          ...state.audit,
          scope: pick(action.payload, AUDIT_SCOPE_OPTIONS, "all"),
          page: 1,
        },
      };
    case "SET_AUDIT_QUERY":
      return {
        ...state,
        audit: { ...state.audit, query: String(action.payload ?? ""), page: 1 },
      };
    case "SET_AUDIT_STATUS":
      return {
        ...state,
        audit: {
          ...state.audit,
          status: pick(action.payload, STATUS_OPTIONS, "all"),
          page: 1,
        },
      };
    case "SET_AUDIT_WIDGET_FILTER": {
      const v = action.payload;
      return {
        ...state,
        audit: {
          ...state.audit,
          widgetFilter: v && v !== "all" ? v : "all",
          page: 1,
        },
      };
    }
    case "SET_AUDIT_OAUTH_FILTER":
      return {
        ...state,
        audit: {
          ...state.audit,
          oauth: pick(action.payload, OAUTH_OPTIONS, "all"),
          page: 1,
        },
      };
    case "SET_AUDIT_EXPIRING_FILTER":
      return {
        ...state,
        audit: {
          ...state.audit,
          expiring: pick(action.payload, EXPIRING_OPTIONS, "all"),
          page: 1,
        },
      };
    case "SET_AUDIT_ACTION":
      return {
        ...state,
        audit: {
          ...state.audit,
          action: pick(action.payload, AUDIT_ACTION_OPTIONS, "all"),
          page: 1,
        },
      };
    case "SET_AUDIT_PERIOD":
      return {
        ...state,
        audit: {
          ...state.audit,
          period: pick(action.payload, AUDIT_PERIOD_OPTIONS, "all"),
          page: 1,
        },
      };
    case "SET_AUDIT_DAY":
      return {
        ...state,
        audit: { ...state.audit, day: String(action.payload ?? ""), page: 1 },
      };
    case "SET_AUDIT_DATE_FROM":
      return {
        ...state,
        audit: {
          ...state.audit,
          dateFrom: String(action.payload ?? ""),
          page: 1,
        },
      };
    case "SET_AUDIT_DATE_TO":
      return {
        ...state,
        audit: {
          ...state.audit,
          dateTo: String(action.payload ?? ""),
          page: 1,
        },
      };
    case "SET_AUDIT_SORT":
      return {
        ...state,
        audit: {
          ...state.audit,
          sort: pick(action.payload, AUDIT_SORT_OPTIONS, "date-desc"),
          page: 1,
        },
      };
    case "SET_AUDIT_PAGE": {
      const parsed = Number.parseInt(String(action.payload), 10);
      return {
        ...state,
        audit: {
          ...state.audit,
          page: Number.isInteger(parsed) && parsed > 0 ? parsed : 1,
        },
      };
    }
    case "SET_AUDIT_PAGE_SIZE": {
      const parsed = Number.parseInt(String(action.payload), 10);
      return {
        ...state,
        audit: {
          ...state.audit,
          pageSize: PAGE_SIZE_OPTIONS.includes(parsed) ? parsed : 25,
          page: 1,
        },
      };
    }
    case "RESET_AUDIT_FILTERS":
      return {
        ...state,
        audit: {
          ...state.audit,
          scope: "all",
          query: "",
          status: "all",
          widgetFilter: "all",
          oauth: "all",
          expiring: "all",
          action: "all",
          period: "all",
          day: "",
          dateFrom: "",
          dateTo: "",
          sort: "date-desc",
          page: 1,
        },
      };
    case "COPY_ACCOUNT_FILTERS_TO_AUDIT":
      return {
        ...state,
        audit: {
          ...state.audit,
          query: state.query,
          status: state.status,
          widgetFilter: state.widgetFilter ?? "all",
          oauth: state.oauth,
          expiring: state.expiring,
          page: 1,
        },
      };
    case "SET_AUDIT_LOADING": {
      const { isLoadingAll, loadingDone, loadingTotal } = action.payload;
      return {
        ...state,
        audit: {
          ...state.audit,
          isLoadingAll: isLoadingAll ?? state.audit.isLoadingAll,
          loadingDone: loadingDone ?? state.audit.loadingDone,
          loadingTotal: loadingTotal ?? state.audit.loadingTotal,
        },
      };
    }

    default:
      return state;
  }
}

// ---------- селекторы аккаунтов ----------

function compareByEndDate(a, b, direction) {
  const left = getDaysUntilExpiry(a.nextEndDate);
  const right = getDaysUntilExpiry(b.nextEndDate);
  if (left === null && right === null)
    return a.subdomain.localeCompare(b.subdomain);
  if (left === null) return 1;
  if (right === null) return -1;
  const diff = (left - right) * direction;
  return diff !== 0 ? diff : a.subdomain.localeCompare(b.subdomain);
}

function sortAccounts(state, list) {
  if (state.sort === "default") return list;
  const sorted = [...list];
  switch (state.sort) {
    case "end-asc":
      sorted.sort((a, b) => compareByEndDate(a, b, 1));
      break;
    case "end-desc":
      sorted.sort((a, b) => compareByEndDate(a, b, -1));
      break;
    case "status":
      sorted.sort((a, b) => {
        const diff =
          (STATUS_SORT_WEIGHT[a.primaryStatus] ?? 99) -
          (STATUS_SORT_WEIGHT[b.primaryStatus] ?? 99);
        return diff !== 0 ? diff : a.subdomain.localeCompare(b.subdomain);
      });
      break;
    case "widgets-desc":
      sorted.sort(
        (a, b) =>
          b.installedWidgets.length - a.installedWidgets.length ||
          a.subdomain.localeCompare(b.subdomain),
      );
      break;
    case "widgets-asc":
      sorted.sort(
        (a, b) =>
          a.installedWidgets.length - b.installedWidgets.length ||
          a.subdomain.localeCompare(b.subdomain),
      );
      break;
    default:
      break;
  }
  return sorted;
}

export function getVisibleAccounts(state) {
  const filtered = state.accounts.filter((account) => {
    const query = state.query.trim().toLowerCase();
    const matchesQuery =
      query === "" ||
      account.subdomain.toLowerCase().includes(query) ||
      account.projectName.toLowerCase().includes(query);
    const matchesStatus =
      state.status === "all" || account.primaryStatus === state.status;
    const matchesWidget =
      !state.widgetFilter ||
      account.installedWidgets.includes(state.widgetFilter);
    return (
      matchesQuery &&
      matchesStatus &&
      matchesWidget &&
      matchesOauthFilter(account, state.oauth) &&
      matchesExpiringFilter(account, state.expiring)
    );
  });
  return sortAccounts(state, filtered);
}

export function getAccountsPagination(state) {
  const visible = getVisibleAccounts(state);
  const totalPages = Math.max(1, Math.ceil(visible.length / state.pageSize));
  const page = Math.min(Math.max(1, state.page), totalPages);
  const start = (page - 1) * state.pageSize;
  const end = Math.min(start + state.pageSize, visible.length);
  return {
    items: visible.slice(start, end),
    total: visible.length,
    totalPages,
    page,
    from: visible.length ? start + 1 : 0,
    to: end,
  };
}

export function getSelectedAccount(state) {
  return state.accountDetails[state.selectedAccountId] ?? null;
}

export function getWidgetDays(state, widgetId) {
  return state.widgetDays[widgetId] ?? 30;
}

export function getVisibleAccountsForWidget(state, widgetId) {
  return getVisibleAccounts({ ...state, widgetFilter: widgetId, query: "" });
}

// ---------- селекторы аудита ----------

function extractAuditDateFromText(text) {
  const isoMatch = text.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch)
    return parseAuditDate(`${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`);
  const ruMatch = text.match(/(\d{2}).(\d{2}).(\d{4})/);
  if (ruMatch)
    return parseAuditDate(`${ruMatch[1]}.${ruMatch[2]}.${ruMatch[3]}`);
  return null;
}

function normalizeAuditAction(entry, lowerText) {
  const raw = String(
    entry.action ?? entry.type ?? entry.kind ?? "",
  ).toLowerCase();
  if (raw) {
    if (
      raw.includes("deactiv") ||
      raw.includes("disable") ||
      raw.includes("off")
    )
      return "deactivate";
    if (raw.includes("trial") || raw.includes("test")) return "trial";
    if (
      raw.includes("extend") ||
      raw.includes("prolong") ||
      raw.includes("pay")
    )
      return "extend";
  }
  if (lowerText.includes("отключ") || lowerText.includes("deactivate"))
    return "deactivate";
  if (lowerText.includes("тест") || lowerText.includes("trial")) return "trial";
  if (
    lowerText.includes("продл") ||
    lowerText.includes("extend") ||
    lowerText.includes("оплат") ||
    lowerText.includes("выдач") ||
    lowerText.includes("доступ")
  )
    return "extend";
  return "other";
}

function normalizeAuditWidgetId(state, entry, lowerText) {
  const direct =
    entry.widgetId ??
    entry.widget_id ??
    entry.widget ??
    entry.widgetNameUrl ??
    null;
  if (direct) {
    const directString = String(direct);
    const exact = state.widgets.find(
      (w) => w.id === directString || w.title === directString,
    );
    if (exact) return exact.id;
  }
  const found = state.widgets.find(
    (w) =>
      lowerText.includes(String(w.id).toLowerCase()) ||
      lowerText.includes(String(w.title).toLowerCase()),
  );
  return found?.id ?? null;
}

function normalizeAuditEntry(state, account, entry, index) {
  const title =
    typeof entry.title === "string" ? entry.title : String(entry.title ?? "");
  const description =
    typeof entry.description === "string"
      ? entry.description
      : String(entry.description ?? "");
  const fullText = `${title} ${description}`;
  const lowerText = fullText.toLowerCase();
  const rawDate =
    entry.date ??
    entry.dateISO ??
    entry.createdAt ??
    entry.created_at ??
    entry.at ??
    entry.timestamp ??
    null;
  const date = parseAuditDate(rawDate) ?? extractAuditDateFromText(fullText);
  return {
    id: entry.id ?? `${account.id}:${index}:${title}`,
    accountId: account.id,
    subdomain: account.subdomain,
    projectName: account.projectName ?? "",
    date,
    widgetId: normalizeAuditWidgetId(state, entry, lowerText),
    action: normalizeAuditAction(entry, lowerText),
    title,
    description,
  };
}

export function getAuditEntries(state) {
  const entries = [];
  for (const account of state.accounts) {
    if (
      state.audit.scope === "account" &&
      account.id !== state.selectedAccountId
    )
      continue;
    const details = state.accountDetails[account.id];
    const timeline = Array.isArray(details?.timeline) ? details.timeline : [];
    timeline.forEach((entry, index) => {
      entries.push(normalizeAuditEntry(state, account, entry, index));
    });
  }
  return entries;
}

export function getAuditPeriodRange(state) {
  const audit = state.audit;
  const now = new Date();
  const today = startOfDay(now);

  switch (audit.period) {
    case "day": {
      const day = parseAuditDate(audit.day) ?? today;
      return { from: startOfDay(day), to: endOfDay(day) };
    }
    case "this-month": {
      const from = new Date(now.getFullYear(), now.getMonth(), 1);
      const to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return { from: startOfDay(from), to: endOfDay(to) };
    }
    case "prev-month": {
      const from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const to = new Date(now.getFullYear(), now.getMonth(), 0);
      return { from: startOfDay(from), to: endOfDay(to) };
    }
    case "last7":
      return { from: startOfDay(addDays(today, -6)), to: endOfDay(today) };
    case "last30":
      return { from: startOfDay(addDays(today, -29)), to: endOfDay(today) };
    case "custom": {
      let from = parseAuditDate(audit.dateFrom);
      let to = parseAuditDate(audit.dateTo);
      if (!from && !to) return { from: null, to: null };
      if (from && !to) return { from: startOfDay(from), to: endOfDay(from) };
      if (!from && to) return { from: startOfDay(to), to: endOfDay(to) };
      if (from > to) {
        const tmp = from;
        from = to;
        to = tmp;
      }
      return { from: startOfDay(from), to: endOfDay(to) };
    }
    default:
      return { from: null, to: null };
  }
}

function compareAuditByDate(a, b, direction) {
  if (!a.date && !b.date) return 0;
  if (!a.date) return 1;
  if (!b.date) return -1;
  return (a.date.getTime() - b.date.getTime()) * direction;
}

function sortAuditEntries(list, sort) {
  const sorted = [...list];
  if (sort === "account") {
    sorted.sort(
      (a, b) =>
        a.subdomain.localeCompare(b.subdomain) ||
        (b.date?.getTime() ?? -1) - (a.date?.getTime() ?? -1),
    );
    return sorted;
  }
  const direction = sort === "date-asc" ? 1 : -1;
  sorted.sort((a, b) => compareAuditByDate(a, b, direction));
  return sorted;
}

export function getFilteredAuditEntries(state) {
  const entries = getAuditEntries(state);
  const accountMap = new Map(state.accounts.map((a) => [a.id, a]));
  const { from, to } = getAuditPeriodRange(state);
  const audit = state.audit;
  const query = audit.query.trim().toLowerCase();

  const filtered = entries.filter((entry) => {
    const account = accountMap.get(entry.accountId) ?? {};
    if (query) {
      const widgetTitle = entry.widgetId
        ? (state.widgets.find((w) => w.id === entry.widgetId)?.title ??
          entry.widgetId)
        : "";
      const haystack = [
        entry.title,
        entry.description,
        entry.subdomain,
        account.projectName,
        widgetTitle,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (audit.status !== "all" && account.primaryStatus !== audit.status)
      return false;
    if (audit.widgetFilter !== "all" && entry.widgetId !== audit.widgetFilter)
      return false;
    if (!matchesOauthFilter(account, audit.oauth)) return false;
    if (!matchesExpiringFilter(account, audit.expiring)) return false;
    if (audit.action !== "all" && entry.action !== audit.action) return false;
    if (from || to) {
      if (!entry.date) return false;
      if (from && entry.date < from) return false;
      if (to && entry.date > to) return false;
    }
    return true;
  });

  return sortAuditEntries(filtered, audit.sort);
}

export function getAuditPagination(state, precomputedEntries) {
  const visible = precomputedEntries ?? getFilteredAuditEntries(state);
  const totalPages = Math.max(
    1,
    Math.ceil(visible.length / state.audit.pageSize),
  );
  const page = Math.min(Math.max(1, state.audit.page), totalPages);
  const start = (page - 1) * state.audit.pageSize;
  const end = Math.min(start + state.audit.pageSize, visible.length);
  return {
    items: visible.slice(start, end),
    total: visible.length,
    totalPages,
    page,
    from: visible.length ? start + 1 : 0,
    to: end,
  };
}

export function getAuditMissingAccountIds(state) {
  return state.accounts
    .filter((account) => !state.accountDetails[account.id])
    .map((account) => account.id);
}

// ---------- хук ----------

export function useAdminState() {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);

  // Персистентность фильтров аккаунтов
  const accountFiltersKey = JSON.stringify([
    state.query,
    state.status,
    state.widgetFilter,
    state.oauth,
    state.expiring,
    state.sort,
    state.pageSize,
  ]);
  useEffect(() => {
    saveJson(FILTERS_STORAGE_KEY, {
      query: state.query,
      status: state.status,
      widgetFilter: state.widgetFilter,
      oauth: state.oauth,
      expiring: state.expiring,
      sort: state.sort,
      pageSize: state.pageSize,
    });
  }, [accountFiltersKey]);

  // Персистентность фильтров аудита
  const auditFiltersKey = JSON.stringify([
    state.audit.scope,
    state.audit.query,
    state.audit.status,
    state.audit.widgetFilter,
    state.audit.oauth,
    state.audit.expiring,
    state.audit.action,
    state.audit.period,
    state.audit.day,
    state.audit.dateFrom,
    state.audit.dateTo,
    state.audit.sort,
    state.audit.pageSize,
  ]);
  useEffect(() => {
    saveJson(AUDIT_FILTERS_STORAGE_KEY, {
      scope: state.audit.scope,
      query: state.audit.query,
      status: state.audit.status,
      widgetFilter: state.audit.widgetFilter,
      oauth: state.audit.oauth,
      expiring: state.audit.expiring,
      action: state.audit.action,
      period: state.audit.period,
      day: state.audit.day,
      dateFrom: state.audit.dateFrom,
      dateTo: state.audit.dateTo,
      sort: state.audit.sort,
      pageSize: state.audit.pageSize,
    });
  }, [auditFiltersKey]);

  const actions = useMemo(
    () => ({
      // view
      setView: (view) => dispatch({ type: "SET_VIEW", payload: view }),

      // аккаунты
      setQuery: (v) => dispatch({ type: "SET_QUERY", payload: v }),
      setStatus: (v) => dispatch({ type: "SET_STATUS", payload: v }),
      setWidgetFilter: (v) =>
        dispatch({ type: "SET_WIDGET_FILTER", payload: v }),
      setOauthFilter: (v) => dispatch({ type: "SET_OAUTH_FILTER", payload: v }),
      setExpiringFilter: (v) =>
        dispatch({ type: "SET_EXPIRING_FILTER", payload: v }),
      setSort: (v) => dispatch({ type: "SET_SORT", payload: v }),
      resetFilters: () => dispatch({ type: "RESET_FILTERS" }),
      setPage: (v) => dispatch({ type: "SET_PAGE", payload: v }),
      setPageSize: (v) => dispatch({ type: "SET_PAGE_SIZE", payload: v }),

      // выбор
      setSelectedAccount: (id) =>
        dispatch({ type: "SET_SELECTED_ACCOUNT", payload: id }),
      toggleWidgetSelection: (id) =>
        dispatch({ type: "TOGGLE_WIDGET_SELECTION", payload: id }),
      resetBulkSelection: () => dispatch({ type: "RESET_BULK_SELECTION" }),
      setBulkDays: (v) => dispatch({ type: "SET_BULK_DAYS", payload: v }),
      setWidgetDays: (widgetId, v) =>
        dispatch({ type: "SET_WIDGET_DAYS", payload: { widgetId, value: v } }),

      // подтверждение
      setPendingAction: (v) =>
        dispatch({ type: "SET_PENDING_ACTION", payload: v }),
      requestConfirmation: (payload) =>
        dispatch({ type: "REQUEST_CONFIRMATION", payload }),
      cancelConfirmation: () => dispatch({ type: "CANCEL_CONFIRMATION" }),

      // notice / busy
      setNotice: (type, text) =>
        dispatch({ type: "SET_NOTICE", payload: { type, text } }),
      clearNotice: () => dispatch({ type: "CLEAR_NOTICE" }),
      setBusy: (key, value) =>
        dispatch({ type: "SET_BUSY", payload: { key, value } }),

      // данные
      setDashboardData: (payload) =>
        dispatch({ type: "SET_DASHBOARD_DATA", payload }),
      setAccountDetails: (subdomain, payload) =>
        dispatch({
          type: "SET_ACCOUNT_DETAILS",
          payload: { subdomain, payload },
        }),
      setAccountDetailsSilent: (subdomain, payload) =>
        dispatch({
          type: "SET_ACCOUNT_DETAILS_SILENT",
          payload: { subdomain, payload },
        }),
      resetLoginForm: () => dispatch({ type: "RESET_LOGIN_FORM" }),

      // аудит
      setAuditScope: (v) => dispatch({ type: "SET_AUDIT_SCOPE", payload: v }),
      setAuditQuery: (v) => dispatch({ type: "SET_AUDIT_QUERY", payload: v }),
      setAuditStatus: (v) => dispatch({ type: "SET_AUDIT_STATUS", payload: v }),
      setAuditWidgetFilter: (v) =>
        dispatch({ type: "SET_AUDIT_WIDGET_FILTER", payload: v }),
      setAuditOauthFilter: (v) =>
        dispatch({ type: "SET_AUDIT_OAUTH_FILTER", payload: v }),
      setAuditExpiringFilter: (v) =>
        dispatch({ type: "SET_AUDIT_EXPIRING_FILTER", payload: v }),
      setAuditAction: (v) => dispatch({ type: "SET_AUDIT_ACTION", payload: v }),
      setAuditPeriod: (v) => dispatch({ type: "SET_AUDIT_PERIOD", payload: v }),
      setAuditDay: (v) => dispatch({ type: "SET_AUDIT_DAY", payload: v }),
      setAuditDateFrom: (v) =>
        dispatch({ type: "SET_AUDIT_DATE_FROM", payload: v }),
      setAuditDateTo: (v) =>
        dispatch({ type: "SET_AUDIT_DATE_TO", payload: v }),
      setAuditSort: (v) => dispatch({ type: "SET_AUDIT_SORT", payload: v }),
      setAuditPage: (v) => dispatch({ type: "SET_AUDIT_PAGE", payload: v }),
      setAuditPageSize: (v) =>
        dispatch({ type: "SET_AUDIT_PAGE_SIZE", payload: v }),
      resetAuditFilters: () => dispatch({ type: "RESET_AUDIT_FILTERS" }),
      copyAccountFiltersToAudit: () =>
        dispatch({ type: "COPY_ACCOUNT_FILTERS_TO_AUDIT" }),
      setAuditLoading: (payload) =>
        dispatch({ type: "SET_AUDIT_LOADING", payload }),
    }),
    [dispatch],
  );

  return { state, actions };
}
