import {
  StatusChip,
  FilterSelect,
  Pagination,
  widgetFilterOptions,
} from "./components/ui";
import { auditActionLabel, auditActionTone } from "./utils";

const STATUS_FILTER_OPTIONS = [
  { value: "all ", label: "Все статусы " },
  { value: "active ", label: "Активные " },
  { value: "test_period ", label: "Тест " },
  { value: "inactive ", label: "Истекшие " },
  { value: "unactivated ", label: "Не активированы " },
];
const OAUTH_FILTER_OPTIONS = [
  { value: "all", label: "OAuth: не важно" },
  { value: "authorized", label: "OAuth авторизован" },
  { value: "none", label: "Без OAuth" },
];
const EXPIRING_FILTER_OPTIONS = [
  { value: "all ", label: "Срок окончания: все " },
  { value: "3 ", label: "Истекает ≤ 3 дней " },
  { value: "7 ", label: "Истекает ≤ 7 дней " },
  { value: "14 ", label: "Истекает ≤ 14 дней " },
  { value: "30 ", label: "Истекает ≤ 30 дней " },
];
const ACTION_OPTIONS = [
  { value: "all ", label: "Все действия " },
  { value: "extend ", label: "Продление " },
  { value: "trial ", label: "Тест " },
  { value: "deactivate ", label: "Отключение " },
  { value: "other ", label: "Другое " },
];
const PERIOD_OPTIONS = [
  { value: "all ", label: "Период: все " },
  { value: "day ", label: "Конкретный день " },
  { value: "this-month ", label: "Этот месяц " },
  { value: "prev-month ", label: "Прошлый месяц " },
  { value: "last7 ", label: "Последние 7 дней " },
  { value: "last30 ", label: "Последние 30 дней " },
  { value: "custom ", label: "Диапазон " },
];
const SORT_OPTIONS = [
  { value: "date-desc", label: "Сначала новые" },
  { value: "date-asc", label: "Сначала старые" },
  { value: "account", label: "По аккаунту" },
];
const SCOPE_OPTIONS = [
  { value: "all", label: "Все аккаунты" },
  { value: "account", label: "Текущий аккаунт" },
];

export function AuditView({
  widgets,
  entries,
  pagination,
  pageSize,
  selectedAccount,
  missingCount,
  isLoadingAll,
  loadingDone,
  loadingTotal,
  audit,
  onScopeChange,
  onQueryChange,
  onStatusChange,
  onWidgetFilterChange, // принимает строку: "all" | widgetId
  onOauthChange,
  onExpiringChange,
  onActionChange,
  onPeriodChange,
  onDayChange,
  onDateFromChange,
  onDateToChange,
  onSortChange,
  onPageChange,
  onPageSizeChange,
  onCopyFilters,
  onResetFilters,
  onLoadAllAccounts,
}) {
  const isAccountScope = audit.scope === "account";
  const showDayInput = audit.period === "day";
  const showRangeInputs = audit.period === "custom";

  if (isAccountScope && !selectedAccount) {
    return (
      <section className="panel-card empty-state ">
        <strong>Журнал пока не к чему привязать </strong>
        <p>
          Открой аккаунт во вкладке «Аккаунты» или переключи журнал на все
          аккаунты.
        </p>
      </section>
    );
  }

  const widgetOptions = widgetFilterOptions(widgets);
  const widgetTitle = (id) => widgets.find((w) => w.id === id)?.title ?? id;

  return (
    <section className="panel-card ">
      <div className="panel-head ">
        <div>
          <h3 className="section-title ">Журнал действий </h3>
          <p className="section-subtle ">
            {audit.scope === "all "
              ? "Общая история по всем аккаунтам. Данные собираются из уже загруженных карточек аккаунтов. "
              : `История по выбранному аккаунту ${selectedAccount?.subdomain ?? ""}.`}
          </p>
        </div>
        <div className="filters">
          <FilterSelect
            value={audit.scope}
            onChange={onScopeChange}
            options={SCOPE_OPTIONS}
            ariaLabel="Область журнала"
          />
          <button
            className="ghost-button"
            type="button"
            onClick={onCopyFilters}
          >
            Скопировать фильтры аккаунтов
          </button>
          <button
            className="ghost-button"
            type="button"
            onClick={onResetFilters}
          >
            Сбросить журнал
          </button>
        </div>
      </div>

      {audit.scope === "all" && missingCount > 0 && (
        <div className="notice-banner notice-warning audit-load-note">
          <span>
            Сейчас журнал собран только по загруженным аккаунтам. Не загружено
            аккаунтов: {missingCount}.
          </span>
          <button
            className="primary-button"
            type="button"
            disabled={isLoadingAll}
            onClick={onLoadAllAccounts}
          >
            {isLoadingAll
              ? `Загрузка ${loadingDone}/${loadingTotal}`
              : "Загрузить все аккаунты"}
          </button>
        </div>
      )}

      <div className="toolbar">
        <div className="filters">
          <input
            className="search-input"
            type="search"
            value={audit.query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Поиск: аккаунт, проект, текст, виджет"
          />
          <FilterSelect
            value={audit.status}
            onChange={onStatusChange}
            options={STATUS_FILTER_OPTIONS}
            ariaLabel="Фильтр по статусу аккаунта"
          />
          <FilterSelect
            value={audit.widgetFilter}
            onChange={onWidgetFilterChange}
            options={widgetOptions}
            ariaLabel="Фильтр по виджету"
          />
          <FilterSelect
            value={audit.oauth}
            onChange={onOauthChange}
            options={OAUTH_FILTER_OPTIONS}
            ariaLabel="Фильтр по наличию OAuth"
          />
          <FilterSelect
            value={audit.expiring}
            onChange={onExpiringChange}
            options={EXPIRING_FILTER_OPTIONS}
            ariaLabel="Фильтр по сроку окончания"
            title="Аккаунты в тестовом периоде в этот фильтр не попадают"
          />
          <FilterSelect
            value={audit.action}
            onChange={onActionChange}
            options={ACTION_OPTIONS}
            ariaLabel="Фильтр по действию"
          />
          <FilterSelect
            value={audit.period}
            onChange={onPeriodChange}
            options={PERIOD_OPTIONS}
            ariaLabel="Фильтр по периоду"
          />
          {showDayInput && (
            <input
              className="date-input"
              type="date"
              value={audit.day}
              onChange={(e) => onDayChange(e.target.value)}
              aria-label="Дата для фильтра по одному дню"
            />
          )}
          {showRangeInputs && (
            <>
              <input
                className="date-input"
                type="date"
                value={audit.dateFrom}
                onChange={(e) => onDateFromChange(e.target.value)}
                aria-label="Дата начала периода"
              />
              <input
                className="date-input"
                type="date"
                value={audit.dateTo}
                onChange={(e) => onDateToChange(e.target.value)}
                aria-label="Дата окончания периода"
              />
            </>
          )}
          <FilterSelect
            value={audit.sort}
            onChange={onSortChange}
            options={SORT_OPTIONS}
            ariaLabel="Сортировка журнала"
          />
        </div>
      </div>

      <div className="panel-head audit-results-head">
        <div className="metric-chip">
          {pagination.total
            ? `${pagination.from}–${pagination.to} из ${pagination.total}`
            : "0 записей"}
        </div>
        {audit.period !== "all" && (
          <span className="section-subtle">
            Записи без даты скрыты при активном фильтре периода.
          </span>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="empty-table-state">
          <strong>Записей не найдено</strong>
          <p>
            Попробуй очистить фильтры, расширить период или загрузить
            недостающие аккаунты.
          </p>
        </div>
      ) : (
        <table className="account-table audit-table">
          <thead>
            <tr>
              <th>Дата</th>
              <th>Аккаунт</th>
              <th>Виджет</th>
              <th>Действие</th>
              <th>Событие</th>
            </tr>
          </thead>
          <tbody>
            {pagination.items.map((entry) => (
              <AuditRow
                key={entry.id}
                entry={entry}
                widgetTitle={widgetTitle}
              />
            ))}
          </tbody>
        </table>
      )}

      <Pagination
        pagination={pagination}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        label="Пагинация журнала"
      />
    </section>
  );
}

function AuditDate({ date }) {
  if (!date) return <span className="metric-chip">Без даты</span>;
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return (
    <span className="date-badge date-ok ">
      <span className="date-value ">
        {day}.{month}.{date.getFullYear()}
      </span>
    </span>
  );
}

function AuditRow({ entry, widgetTitle }) {
  return (
    <tr>
      <td>
        <AuditDate date={entry.date} />
      </td>
      <td>
        <strong>{entry.subdomain}</strong>
        <span className="section-subtle">{entry.projectName}</span>
      </td>
      <td>
        {entry.widgetId ? (
          <span className="widget-chip">{widgetTitle(entry.widgetId)}</span>
        ) : (
          <span className="metric-chip">—</span>
        )}
      </td>
      <td>
        <StatusChip status={auditActionTone(entry.action)}>
          {auditActionLabel(entry.action)}
        </StatusChip>
      </td>
      <td>
        <strong>{entry.title}</strong>
        <div className="section-subtle">{entry.description}</div>
      </td>
    </tr>
  );
}
