import {
  StatusChip,
  DateBadge,
  FilterSelect,
  Pagination,
  widgetFilterOptions,
} from "./components/ui";
import { formatInlineDates } from "./utils";

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "Все статусы" },
  { value: "active", label: "Активные" },
  { value: "test_period", label: "Тест" },
  { value: "inactive", label: "Истекшие" },
  { value: "unactivated", label: "Не активированы" },
];

const OAUTH_FILTER_OPTIONS = [
  { value: "all", label: "OAuth: не важно" },
  { value: "authorized", label: "OAuth авторизован" },
  { value: "none", label: "Без OAuth" },
];

const EXPIRING_FILTER_OPTIONS = [
  { value: "all", label: "Срок окончания: все" },
  { value: "3", label: "Истекает ≤ 3 дней" },
  { value: "7", label: "Истекает ≤ 7 дней" },
  { value: "14", label: "Истекает ≤ 14 дней" },
  { value: "30", label: "Истекает ≤ 30 дней" },
];

const SORT_OPTIONS = [
  { value: "default", label: "Сортировка: стандартная" },
  { value: "end-asc", label: "Окончание: сначала ближайшие" },
  { value: "end-desc", label: "Окончание: сначала дальние" },
  { value: "status", label: "По статусу" },
  { value: "widgets-desc", label: "Виджетов: сначала больше" },
  { value: "widgets-asc", label: "Виджетов: сначала меньше" },
];

export function AccountsView({
  accounts,
  widgets,
  selectedAccountId,
  isLoadingAccount,
  pagination,
  pageSize,
  query,
  status,
  widgetFilter, // string | null  (null = «все виджеты»)
  oauth,
  expiring,
  sort,
  onQueryChange,
  onStatusChange,
  onWidgetFilterChange, // принимает string | null
  onOauthChange,
  onExpiringChange,
  onSortChange,
  onResetFilters,
  onPageChange,
  onPageSizeChange,
  onSelectAccount,
  onNavigateWidgets,
}) {
  const widgetOptions = widgetFilterOptions(widgets);
  const effectiveWidgetFilter = widgetFilter ?? "all";

  return (
    <section className="panel-card">
      <div className="panel-head">
        <div>
          <h3 className="section-title">Аккаунты</h3>
          <p className="section-subtle">
            Список проектов, которые уже ставили твои виджеты.
          </p>
        </div>
        <div className="metric-chip">
          {isLoadingAccount
            ? "Загрузка..."
            : `${pagination.from}–${pagination.to} из ${pagination.total}`}
        </div>
      </div>

      <div className="toolbar">
        <div className="filters">
          <input
            className="search-input"
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Поиск по subdomain или названию"
          />

          <FilterSelect
            value={status}
            onChange={onStatusChange}
            options={STATUS_FILTER_OPTIONS}
            ariaLabel="Фильтр по статусу"
          />

          <FilterSelect
            value={effectiveWidgetFilter}
            onChange={(v) => onWidgetFilterChange(v === "all" ? null : v)}
            options={widgetOptions}
            ariaLabel="Фильтр по виджету"
          />

          <FilterSelect
            value={oauth}
            onChange={onOauthChange}
            options={OAUTH_FILTER_OPTIONS}
            ariaLabel="Фильтр по наличию OAuth"
          />

          <FilterSelect
            value={expiring}
            onChange={onExpiringChange}
            options={EXPIRING_FILTER_OPTIONS}
            ariaLabel="Фильтр по сроку окончания"
            title="Аккаунты в тестовом периоде в этот фильтр не попадают"
          />

          <FilterSelect
            value={sort}
            onChange={onSortChange}
            options={SORT_OPTIONS}
            ariaLabel="Сортировка списка"
          />

          <button
            className="ghost-button"
            type="button"
            onClick={onResetFilters}
          >
            Сбросить фильтры
          </button>
        </div>
      </div>

      {expiring !== "all" && (
        <p className="section-subtle filters-note">
          Фильтр по сроку окончания не учитывает аккаунты в тестовом периоде.
        </p>
      )}

      {accounts.length === 0 ? (
        <div className="empty-table-state">
          <strong>Совпадений не найдено</strong>
          <p>Попробуй очистить поиск или переключить фильтр статуса.</p>
        </div>
      ) : (
        <table className="account-table">
          <thead>
            <tr>
              <th>Аккаунт</th>
              <th>Статус</th>
              <th>Установленные виджеты</th>
              <th>Ближайшее окончание</th>
              <th>OAuth</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => (
              <AccountRow
                key={account.id}
                account={account}
                widgets={widgets}
                isSelected={selectedAccountId === account.id}
                isLoading={isLoadingAccount}
                onSelect={() => onSelectAccount(account.id)}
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
        label="Пагинация аккаунтов"
      />
    </section>
  );
}

function AccountRow({ account, widgets, isSelected, isLoading, onSelect }) {
  const widgetTitle = (id) => widgets.find((w) => w.id === id)?.title ?? id;

  return (
    <tr className={isSelected ? "is-selected" : ""}>
      <td>
        <button
          className="table-row-button"
          type="button"
          onClick={onSelect}
          disabled={isLoading}
        >
          <strong>{account.subdomain}</strong>
          <span>{account.projectName}</span>
        </button>
      </td>

      <td>
        <StatusChip status={account.primaryStatus} />
        <div className="section-subtle">
          {formatInlineDates(account.expiringLabel)}
        </div>
      </td>

      <td>
        <div className="tag-list">
          {account.installedWidgets.slice(0, 4).map((id) => (
            <span className="widget-chip" key={id}>
              {widgetTitle(id)}
            </span>
          ))}
          {account.installedWidgets.length > 4 && (
            <span className="widget-chip">
              +{account.installedWidgets.length - 4}
            </span>
          )}
        </div>
      </td>

      <td>
        <DateBadge value={account.nextEndDate} />
      </td>

      <td>{account.authCount}</td>
    </tr>
  );
}
