import { getDaysUntilExpiry, pluralDays, statusLabel } from "../utils";

export function StatusChip({ status, children }) {
  return (
    <span className="status-chip" data-status={status}>
      {children ?? statusLabel(status)}
    </span>
  );
}

export function DateBadge({ value }) {
  if (!value) {
    return (
      <span className="date-badge date-none">
        <span className="date-value">Нет даты</span>
      </span>
    );
  }

  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    return (
      <span className="date-badge date-none">
        <span className="date-value">{value}</span>
      </span>
    );
  }

  const [, year, month, day] = match;
  const formatted = `${day}.${month}.${year}`;
  const days = getDaysUntilExpiry(value);

  let tone;
  let hint;
  if (days < 0) {
    tone = "expired";
    hint =
      days === -1 ? "истёк вчера" : `истёк ${-days} ${pluralDays(days)} назад`;
  } else if (days === 0) {
    tone = "warning";
    hint = "истекает сегодня";
  } else if (days === 1) {
    tone = "warning";
    hint = "завтра";
  } else if (days < 30) {
    tone = "warning";
    hint = `осталось ${days} ${pluralDays(days)}`;
  } else {
    tone = "ok";
    hint = `осталось ${days} ${pluralDays(days)}`;
  }

  return (
    <span className={`date-badge date-${tone}`}>
      <span className="date-value">{formatted}</span>
      <span className="date-hint">{hint}</span>
    </span>
  );
}

export function NoticeBanner({ notice, onClose }) {
  if (!notice) return null;
  return (
    <div className={`notice-banner notice-${notice.type} notice-banner-fixed`}>
      <span>{notice.text}</span>
      <button
        type="button"
        className="notice-close"
        onClick={onClose}
        aria-label="Закрыть уведомление"
      >
        ×
      </button>
    </div>
  );
}

export function FilterSelect({
  value,
  onChange,
  options,
  ariaLabel,
  id,
  className = "",
  ...rest
}) {
  return (
    <select
      id={id}
      className={`select-input ${className}`.trim()}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={ariaLabel}
      {...rest}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function widgetFilterOptions(
  widgets,
  { allValue = "all", allLabel = "Все виджеты" } = {},
) {
  return [
    { value: allValue, label: allLabel },
    ...widgets.map((widget) => ({ value: widget.id, label: widget.title })),
  ];
}

export function Pagination({
  pagination,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [25, 50, 100],
  label = "Пагинация",
}) {
  if (!pagination.total) return null;

  return (
    <div className="pagination" role="navigation" aria-label={label}>
      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-arrow"
          disabled={pagination.page <= 1}
          onClick={() => onPageChange(pagination.page - 1)}
          aria-label="Предыдущая страница"
        >
          ←
        </button>

        <label className="pagination-indicator">
          <input
            className="pagination-page-input"
            type="number"
            min="1"
            max={pagination.totalPages}
            value={pagination.page}
            onChange={(event) => onPageChange(event.target.value)}
            aria-label="Номер страницы"
          />
          <span>из {pagination.totalPages}</span>
        </label>

        <button
          type="button"
          className="pagination-arrow"
          disabled={pagination.page >= pagination.totalPages}
          onClick={() => onPageChange(pagination.page + 1)}
          aria-label="Следующая страница"
        >
          →
        </button>
      </div>

      <select
        className="select-input pagination-size-select"
        value={pageSize}
        onChange={(event) => onPageSizeChange(event.target.value)}
        aria-label="Количество элементов на странице"
      >
        {pageSizeOptions.map((size) => (
          <option key={size} value={size}>
            {size} / стр.
          </option>
        ))}
      </select>
    </div>
  );
}

export function ModeBanner({ mode }) {
  const isLive = mode === "live";
  return (
    <section className={`mode-banner ${isLive ? "mode-live" : "mode-demo"}`}>
      <div>
        <strong>{isLive ? "Live data mode" : "Demo mode"}</strong>
        <p>
          {isLive
            ? "Панель читает и изменяет данные через local internal API."
            : "Панель в демо-режиме. Backend не подключён, данные изменены не будут."}
        </p>
      </div>
      <span className="metric-chip">{isLive ? "local API" : "mock data"}</span>
    </section>
  );
}

export function HeroStats({ stats }) {
  return (
    <section className="hero-card">
      <div>
        <div className="soft-badge">Control Center</div>
        <h2>Единая панель доступа для всех твоих amoCRM-виджетов</h2>
        <p className="section-copy">
          Здесь удобно искать аккаунты, видеть установленные виджеты, быстро
          выдавать доступ сразу к нескольким продуктам и не трогать БД руками.
        </p>
      </div>
      <div className="hero-stats">
        {stats?.map((item, index) => (
          <div className="stat-card" key={item.label ?? index}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
            <span>{item.note}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
