import { bulkActions } from "./mock-data.js";
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  useAdminState,
  getAccountsPagination,
  getSelectedAccount,
  getWidgetDays,
  getFilteredAuditEntries,
  getAuditPagination,
  getAuditMissingAccountIds,
  getVisibleAccountsForWidget,
} from "./useAdminState.js";
import { useIdleLogout } from "./useIdleLogout.js";
import {
  hasStoredToken,
  logoutAdmin,
  loginAdmin,
  loadDashboardData,
  loadAccountDetails,
  performAccessAction,
} from "./api.js";
import { pluralDays } from "./utils.js";
import { NoticeBanner, ModeBanner, HeroStats } from "./components/ui.jsx";
import { ConfirmModal } from "./components/ConfirmModal.jsx";
import { LoginScreen } from "./LoginScreen.jsx";
import { AccountsView } from "./AccountsView.jsx";
import { AccountDetail } from "./AccountDetail.jsx";
import { WidgetsView } from "./WidgetsView.jsx";
import { AuditView } from "./AuditView.jsx";
import { Sidebar } from "./components/Sidebar.jsx";

const BUTTON_CONFIRMATION_MS = 4000;

function warnIfInsecureProtocol(setNotice) {
  if (typeof window === "undefined") return;
  const { protocol, hostname } = window.location;
  if (protocol !== "http:") return;
  const isLocal = ["localhost", "127.0.0.1", "0.0.0.0"].includes(hostname);
  if (isLocal) return;
  setNotice(
    "danger",
    "Админка открыта по небезопасному протоколу. Открой её по https-адресу, иначе токен и данные передаются в открытом виде.",
  );
}

export function App() {
  const { state, actions } = useAdminState();
  // Демо-режим: старт без сохранённого токена, пользователь проходит форму
  const [authenticated, setAuthenticated] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const confirmTimerRef = useRef(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  const pagination = useMemo(
    () => getAccountsPagination(state),
    [
      state.accounts,
      state.query,
      state.status,
      state.widgetFilter,
      state.oauth,
      state.expiring,
      state.sort,
      state.page,
      state.pageSize,
    ],
  );

  const selectedAccount = useMemo(
    () => getSelectedAccount(state),
    [state.accountDetails, state.selectedAccountId],
  );

  const auditEntries = useMemo(
    () => getFilteredAuditEntries(state),
    [
      state.accounts,
      state.accountDetails,
      state.audit,
      state.selectedAccountId,
      state.widgets,
    ],
  );

  const auditPagination = useMemo(
    () => getAuditPagination(state, auditEntries),
    [auditEntries, state.audit.page, state.audit.pageSize],
  );

  const missingIds = useMemo(
    () => getAuditMissingAccountIds(state),
    [state.accounts, state.accountDetails],
  );

  const clearConfirmTimer = useCallback(() => {
    if (confirmTimerRef.current) {
      clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearConfirmTimer();
  }, [clearConfirmTimer]);

  const handleLogout = useCallback(
    (message = "Сессия админки очищена. Для продолжения войди заново.") => {
      // Демо-режим: вызов logoutAdmin пропущен
      actions.resetLoginForm();
      actions.setNotice("warning", message);
      setAuthenticated(false);
      setIsBooting(true);
    },
    [actions],
  );

  const handleIdleLogout = useCallback(
    () =>
      handleLogout(
        "Сессия завершена автоматически из-за длительного бездействия.",
      ),
    [handleLogout],
  );
  useIdleLogout(authenticated, handleIdleLogout);

  const handleLoginSuccess = useCallback(() => {
    actions.clearNotice();
    setAuthenticated(true);
  }, [actions]);

  const handleLogin = useCallback(
    async (arg1, arg2) => {
      actions.setBusy("isLoggingIn", true);
      try {
        const payload =
          typeof arg1 === "string" ? { username: arg1, password: arg2 } : arg1;

        // Демо-режим: вызов loginAdmin пропущен, авторизация выполняется напрямую
        console.info("[demo] login accepted for", payload.username);
        handleLoginSuccess();
      } catch (err) {
        actions.setNotice("danger", err.message || "Ошибка входа");
      } finally {
        actions.setBusy("isLoggingIn", false);
      }
    },
    [actions, handleLoginSuccess],
  );

  const refreshDashboard = useCallback(async () => {
    const selectedId = stateRef.current.selectedAccountId;
    actions.setBusy("isRefreshing", true);
    try {
      const dashboard = await loadDashboardData();
      actions.setDashboardData(dashboard);
      if (selectedId) {
        const details = await loadAccountDetails(selectedId);
        if (details) {
          actions.setAccountDetailsSilent(selectedId, details);
        }
      }
    } catch (err) {
      actions.setNotice("danger", err.message || "Не удалось обновить данные");
    } finally {
      actions.setBusy("isRefreshing", false);
    }
  }, [actions]);

  const handleConfirmAction = useCallback(
    async (pending, extraComment) => {
      if (!pending) return;
      const accountExists =
        Boolean(pending.accountId) &&
        stateRef.current.accounts.some(
          (account) => account.id === pending.accountId,
        );

      actions.cancelConfirmation();
      clearConfirmTimer();

      if (!accountExists) {
        actions.setNotice(
          "danger",
          "Аккаунт для выполнения действия не найден. Обнови данные и попробуй снова.",
        );
        return;
      }

      actions.setPendingAction(pending.id);
      actions.setBusy("isRefreshing", true);
      try {
        const widgetNameUrls = pending.widgetIds ?? [];
        const apiAction =
          pending.action === "extend-custom" ? "extend" : pending.action;
        const daysText =
          apiAction === "extend" && pending.days
            ? ` на ${pending.days} ${pluralDays(pending.days)}`
            : "";

        const comment = `Triggered from admin UI via ${pending.label}${daysText}${
          extraComment ? `. Причина: ${extraComment}` : ""
        }`;

        await performAccessAction({
          subdomain: pending.accountId,
          widgetNameUrls,
          action: apiAction,
          days: pending.days,
          actor: "crm82-admin-ui",
          comment,
        });
        actions.resetBulkSelection();
        await refreshDashboard();
        actions.setNotice(
          "success",
          `Действие выполнено: ${pending.label}${daysText}.`,
        );
      } catch (err) {
        actions.setNotice(
          "danger",
          err.message || "Не удалось выполнить действие",
        );
      } finally {
        actions.setBusy("isRefreshing", false);
        actions.setPendingAction("");
      }
    },
    [actions, refreshDashboard, clearConfirmTimer],
  );

  const handleSelectAccount = useCallback(
    async (id) => {
      actions.setSelectedAccount(id);
      if (stateRef.current.accountDetails[id]) return;
      actions.setBusy("isLoadingAccount", true);
      try {
        const details = await loadAccountDetails(id);
        if (details) actions.setAccountDetails(id, details);
      } catch (err) {
        actions.setNotice(
          "danger",
          err.message || "Не удалось загрузить детали аккаунта",
        );
      } finally {
        actions.setBusy("isLoadingAccount", false);
      }
    },
    [actions],
  );

  const handleOpenWidgetAccounts = useCallback(
    (widgetId) => {
      actions.setView("accounts");
      actions.setQuery("");
      actions.setWidgetFilter(widgetId);
      const visible = getVisibleAccountsForWidget(stateRef.current, widgetId);
      if (visible.length > 0) {
        handleSelectAccount(visible[0].id);
      }
    },
    [actions, handleSelectAccount],
  );

  const handleWidgetAction = useCallback(
    (action, widgetId) => {
      const currentState = stateRef.current;
      const widget = currentState.widgets.find((w) => w.id === widgetId);
      if (!widget) return;

      const confirmationId = `${action}:${widgetId}`;
      if (currentState.pendingConfirmation?.id === confirmationId) {
        clearConfirmTimer();
        handleConfirmAction(currentState.pendingConfirmation);
        return;
      }

      const label =
        action === "trial"
          ? "Тест"
          : action === "deactivate"
            ? "Отключение"
            : "Продление";

      const payload = {
        id: confirmationId,
        action,
        widgetIds: [widgetId],
        accountId: currentState.selectedAccountId,
        days:
          action === "deactivate"
            ? null
            : getWidgetDays(currentState, widgetId),
        label,
      };

      clearConfirmTimer();

      if (action === "deactivate") {
        actions.requestConfirmation({ ...payload, kind: "modal" });
      } else {
        actions.requestConfirmation({
          ...payload,
          kind: "button",
          expiresAt: Date.now() + BUTTON_CONFIRMATION_MS,
        });
        confirmTimerRef.current = setTimeout(() => {
          const current = stateRef.current.pendingConfirmation;
          if (current?.id === confirmationId && current.kind === "button") {
            actions.cancelConfirmation();
          }
        }, BUTTON_CONFIRMATION_MS);
      }
    },
    [actions, clearConfirmTimer, handleConfirmAction],
  );

  const handleBulkAction = useCallback(
    (action) => {
      const currentState = stateRef.current;
      if (currentState.selectedWidgetIds.length === 0) return;
      clearConfirmTimer();
      const label =
        action === "trial"
          ? "Тест"
          : action === "deactivate"
            ? "Отключение"
            : "Продление";
      actions.requestConfirmation({
        id: `bulk:${action}`,
        kind: "modal",
        action,
        widgetIds: currentState.selectedWidgetIds,
        accountId: currentState.selectedAccountId,
        days: action === "deactivate" ? null : currentState.bulkDays,
        expiresAt: null,
        label,
      });
    },
    [actions, clearConfirmTimer],
  );

  const handlePaymentFlow = useCallback(() => {
    actions.setNotice(
      "warning",
      "Платёжный сценарий пока не реализован. Используйте ручное продление через панель.",
    );
  }, [actions]);

  const handleLoadAllAccounts = useCallback(async () => {
    const currentState = stateRef.current;
    if (missingIds.length === 0 || currentState.audit.isLoadingAll) return;
    actions.setAuditLoading({
      isLoadingAll: true,
      loadingDone: 0,
      loadingTotal: missingIds.length,
    });
    const chunkSize = 4;
    let failed = 0;
    for (let i = 0; i < missingIds.length; i += chunkSize) {
      const chunk = missingIds.slice(i, i + chunkSize);
      const results = await Promise.allSettled(
        chunk.map((id) => loadAccountDetails(id)),
      );
      results.forEach((result, index) => {
        const accountId = chunk[index];
        if (result.status === "rejected") {
          failed += 1;
          return;
        }
        actions.setAccountDetailsSilent(
          accountId,
          result.value ?? { timeline: [] },
        );
      });
      actions.setAuditLoading({
        loadingDone: Math.min(i + chunkSize, missingIds.length),
      });
    }
    actions.setAuditLoading({ isLoadingAll: false });
    if (failed > 0) {
      actions.setNotice(
        "warning",
        `Журнал: не удалось загрузить детали для ${failed} ${failed === 1 ? "аккаунта" : "аккаунтов"}.`,
      );
    } else {
      actions.setNotice(
        "success",
        "Журнал: детали всех аккаунтов загружены на фронте.",
      );
    }
  }, [actions, missingIds]);

  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;
    const controller = new AbortController();

    const init = async () => {
      warnIfInsecureProtocol(actions.setNotice);
      actions.setBusy("isRefreshing", true);
      setIsBooting(true);
      try {
        const dashboard = await loadDashboardData({
          signal: controller.signal,
        });
        if (cancelled) return;
        actions.setDashboardData(dashboard);

        if (dashboard.mode === "demo") {
          actions.setNotice(
            "warning",
            "Сейчас показаны демо-данные.",
          );
        }

        if (dashboard.accounts && dashboard.accounts.length > 0) {
          const firstId = dashboard.accounts[0].id;
          if (firstId && !dashboard.accountDetails[firstId]) {
            const details = await loadAccountDetails(firstId, {
              signal: controller.signal,
            });
            if (cancelled) return;
            actions.setAccountDetails(firstId, details ?? { timeline: [] });
          }
        }
      } catch (err) {
        if (!cancelled && err?.name !== "AbortError") {
          actions.setNotice(
            "danger",
            err.message || "Не удалось загрузить данные",
          );
        }
      } finally {
        if (!cancelled) {
          actions.setBusy("isRefreshing", false);
          setIsBooting(false);
        }
      }
    };

    init();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [authenticated, actions]);

  useEffect(() => {
    if (!authenticated) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && stateRef.current.pendingConfirmation) {
        clearConfirmTimer();
        actions.cancelConfirmation();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [authenticated, actions, clearConfirmTimer]);

  if (!authenticated) {
    return (
      <LoginScreen
        notice={state.notice}
        onDismissNotice={() => actions.clearNotice()}
        onLogin={handleLogin}
        isLoggingIn={state.isLoggingIn}
      />
    );
  }

  if (isBooting) {
    return (
      <div className="app-shell">
        <div className="login-shell">
          <div className="login-card">
            <div className="brand-badge">CRM82 Internal</div>
            <h1>Загружаем данные…</h1>
            <p className="section-copy">
              Панель получает данные из local internal API. Если бэкенд
              недоступен, автоматически включится demo-режим.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <NoticeBanner
        notice={state.notice}
        onClose={() => actions.clearNotice()}
      />
      <div className="dashboard-layout">
        <Sidebar
          view={state.view}
          dataMode={state.dataMode}
          onNavigate={actions.setView}
          onLogout={handleLogout}
        />
        <main className="main-panel">
          <ModeBanner mode={state.dataMode} />
          <HeroStats stats={state.stats} />
          {state.view === "accounts" && (
            <div className="content-grid">
              <AccountsView
                accounts={pagination.items}
                widgets={state.widgets}
                selectedAccountId={state.selectedAccountId}
                isLoadingAccount={state.isLoadingAccount}
                pagination={pagination}
                pageSize={state.pageSize}
                query={state.query}
                status={state.status}
                widgetFilter={state.widgetFilter}
                oauth={state.oauth}
                expiring={state.expiring}
                sort={state.sort}
                onQueryChange={actions.setQuery}
                onStatusChange={actions.setStatus}
                onWidgetFilterChange={actions.setWidgetFilter}
                onOauthChange={actions.setOauthFilter}
                onExpiringChange={actions.setExpiringFilter}
                onSortChange={actions.setSort}
                onResetFilters={actions.resetFilters}
                onPageChange={actions.setPage}
                onPageSizeChange={actions.setPageSize}
                onSelectAccount={handleSelectAccount}
                onNavigateWidgets={() => actions.setView("widgets")}
              />
              <AccountDetail
                bulkActions={bulkActions}
                account={selectedAccount}
                selectedAccountId={state.selectedAccountId}
                widgets={state.widgets}
                dataMode={state.dataMode}
                isLoadingAccount={state.isLoadingAccount}
                pendingAction={state.pendingAction}
                pendingConfirmation={state.pendingConfirmation}
                selectedWidgetIds={state.selectedWidgetIds}
                bulkDays={state.bulkDays}
                getWidgetDays={(widgetId) => getWidgetDays(state, widgetId)}
                onToggleWidget={actions.toggleWidgetSelection}
                onResetSelection={actions.resetBulkSelection}
                onBulkDaysChange={actions.setBulkDays}
                onWidgetDaysChange={actions.setWidgetDays}
                onWidgetAction={handleWidgetAction}
                onBulkAction={handleBulkAction}
                onPaymentFlow={handlePaymentFlow}
              />
            </div>
          )}
          {state.view === "widgets" && (
            <WidgetsView
              widgets={state.widgets}
              onOpenWidgetAccounts={handleOpenWidgetAccounts}
            />
          )}
          {state.view === "audit" && (
            <AuditView
              entries={auditEntries}
              pagination={auditPagination}
              pageSize={state.audit.pageSize}
              widgets={state.widgets}
              selectedAccount={selectedAccount}
              missingCount={missingIds.length}
              audit={state.audit}
              isLoadingAll={state.audit.isLoadingAll}
              loadingDone={state.audit.loadingDone}
              loadingTotal={state.audit.loadingTotal}
              onScopeChange={actions.setAuditScope}
              onQueryChange={actions.setAuditQuery}
              onStatusChange={actions.setAuditStatus}
              onWidgetFilterChange={actions.setAuditWidgetFilter}
              onOauthChange={actions.setAuditOauthFilter}
              onExpiringChange={actions.setAuditExpiringFilter}
              onActionChange={actions.setAuditAction}
              onPeriodChange={actions.setAuditPeriod}
              onDayChange={actions.setAuditDay}
              onDateFromChange={actions.setAuditDateFrom}
              onDateToChange={actions.setAuditDateTo}
              onSortChange={actions.setAuditSort}
              onPageChange={actions.setAuditPage}
              onPageSizeChange={actions.setAuditPageSize}
              onResetFilters={actions.resetAuditFilters}
              onCopyFilters={actions.copyAccountFiltersToAudit}
              onLoadAllAccounts={handleLoadAllAccounts}
            />
          )}
        </main>
      </div>
      <ConfirmModal
        pending={state.pendingConfirmation}
        account={selectedAccount}
        widgets={state.widgets}
        onCancel={actions.cancelConfirmation}
        onConfirm={(comment) =>
          handleConfirmAction(state.pendingConfirmation, comment)
        }
      />
    </div>
  );
}
