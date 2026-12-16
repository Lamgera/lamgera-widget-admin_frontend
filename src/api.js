import {
  accounts as mockAccounts,
  accountDetails as mockAccountDetails,
  dashboardStats as mockStats,
  widgetCatalog as mockWidgets,
} from "./mock-data.js";

// ---------------------------------------------------------------------------
// Аутентификация
// ---------------------------------------------------------------------------

/**
 * В демо-режиме сохранённый токен отсутствует,
 * форма логина отображается при каждом старте.
 */
export function hasStoredToken() {
  return false;
}

/**
 * Мгновенный успех без обращения к серверу.
 * Возвращаемый объект повторяет структуру реального ответа.
 */
export async function loginAdmin({ username }) {
  return { token: "demo-token", username };
}

/**
 * Очистка сессии в демо-режиме не выполняется.
 * Сигнатура сохранена для совместимости с App.jsx и useIdleLogout.js.
 */
export function logoutAdmin() {
  // no-op
}

// ---------------------------------------------------------------------------
// Загрузка данных панели
// ---------------------------------------------------------------------------

/**
 * Возвращает полный набор данных дашборда из мок-хранилища.
 * Параметр signal принят для совместимости сигнатуры, но не используется.
 */
export async function loadDashboardData({ signal } = {}) {
  return {
    mode: "demo",
    stats: mockStats,
    widgets: mockWidgets,
    accounts: mockAccounts,
    accountDetails: mockAccountDetails,
  };
}

/**
 * Возвращает детали конкретного аккаунта по сабдомену.
 */
export async function loadAccountDetails(subdomain, { signal } = {}) {
  return mockAccountDetails[subdomain] ?? null;
}

// ---------------------------------------------------------------------------
// Административные действия
// ---------------------------------------------------------------------------

/**
 * Имитация выполнения действия (выдача / отзыв доступа).
 * Реальный запрос к серверу не выполняется.
 */
export async function performAccessAction({
  subdomain,
  widgetNameUrls,
  action,
  days,
  actor,
  comment,
}) {
  console.info("[demo] action:", { subdomain, action, days, actor });
  return { ok: true };
}