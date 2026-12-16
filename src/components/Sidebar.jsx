import React from "react";

const NAV_ITEMS = [
  {
    id: "accounts",
    title: "Аккаунты",
    description: "Поиск клиентов и выдача доступов",
  },
  {
    id: "widgets",
    title: "Виджеты",
    description: "Сводка по установкам и статусам",
  },
  {
    id: "audit",
    title: "Журнал",
    description: "История ручных продлений и отключений",
  },
];

export function Sidebar({ view, onNavigate, dataMode, onLogout }) {
  return (
    <aside className="sidebar">
      <div>
        <div className="brand-badge">CRM82 Internal</div>
        <h1>Admin</h1>
        <p className="sidebar-copy">
          Одна внутренняя панель для управления доступами ко всем виджетам и
          аккаунтам amoCRM.
        </p>
      </div>
      <div className="nav-list">
        {NAV_ITEMS.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`nav-button ${view === item.id ? "is-active" : ""}`}
            onClick={() => onNavigate(item.id)}
          >
            <strong>{item.title}</strong>
            <span>{item.description}</span>
          </button>
        ))}
      </div>
      <div className="sidebar-footer">
        <div className="soft-badge">MVP Direction</div>
        <p>
          Сначала UI и сценарии работы, затем подключение internal API и живых
          действий над таблицей amocrm_project_widgets.
        </p>
        <p style={{ marginTop: "10px" }}>
          {dataMode === "live"
            ? "Режим: live data через internal API."
            : "Режим: demo data. Добавь token и apiBase в URL или localStorage."}
        </p>
        <button
          type="button"
          className="ghost-button sidebar-logout"
          onClick={onLogout}
        >
          Выйти
        </button>
      </div>
    </aside>
  );
}
