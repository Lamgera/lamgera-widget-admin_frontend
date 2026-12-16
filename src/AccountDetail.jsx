import { StatusChip, DateBadge } from "./components/ui";

export function AccountDetail({
  account,
  selectedAccountId,  
  widgets,
  dataMode,
  isLoadingAccount,
  pendingAction,
  pendingConfirmation,
  selectedWidgetIds,
  bulkDays,
  bulkActions,
  getWidgetDays,
  onToggleWidget,
  onResetSelection,
  onBulkDaysChange,
  onWidgetDaysChange,
  onWidgetAction,
  onBulkAction,
  onPaymentFlow,
}) {
  if (!account) {
    // Аккаунт выбран, но данные не получены
    if (selectedAccountId) {
      return (
        <section className="detail-card empty-state">
          {isLoadingAccount ? (
            <div className="inline-loading">Загружаем данные аккаунта...</div>
          ) : (
            <>
              <strong>Не удалось получить данные аккаунта</strong>
              <p>
                Аккаунт <code>{selectedAccountId}</code> выбран, но детали не
                загрузились. Попробуй выбрать его ещё раз или обновить данные.
              </p>
            </>
          )}
        </section>
      );
    }
    return (
      <section className="detail-card empty-state">
        <strong>Аккаунт не выбран</strong>
        <p>
          Выбери проект слева в таблице, чтобы открыть его карточку и выдать
          доступ сразу к нескольким виджетам.
        </p>
      </section>
    );
  }

  const widgetTitle = (id) => widgets.find((w) => w.id === id)?.title ?? id;

  return (
    <section className="detail-card">
      <div className="detail-head">
        <div>
          <div className="soft-badge">Account Details</div>
          <h3 className="section-title">{account.subdomain}</h3>
          <p className="section-copy">{account.description}</p>
        </div>
        <button
          className="primary-button"
          type="button"
          onClick={onPaymentFlow}
          disabled={!!pendingAction}
        >
          Открыть сценарий оплаты
        </button>
      </div>

      {isLoadingAccount && (
        <div className="inline-loading">Загружаем данные аккаунта...</div>
      )}

      <div className="account-meta" style={{ marginTop: 18 }}>
        {account.metrics?.map((m, i) => (
          <div className="meta-card" key={i}>
            <span>{m.label}</span>
            <strong>{m.value}</strong>
          </div>
        ))}
      </div>

      <div className="insight-card">
        <div>
          <strong>Что можно сделать отсюда</strong>
          <p>
            Выбери один или несколько виджетов, укажи срок в днях и сразу выдай
            доступ. История последних действий ниже и во вкладке «Журнал».
          </p>
        </div>
        <span className="metric-chip">
          {dataMode === "live"
            ? "Изменения попадут в local DB"
            : "Только демонстрация"}
        </span>
      </div>

      <div style={{ marginTop: 22 }}>
        <div className="panel-head">
          <div>
            <h4 className="widget-table-title">Виджеты аккаунта</h4>
            <p className="section-subtle">
              Можно выбрать сразу несколько и применить одно действие.
            </p>
          </div>
          <button
            className="ghost-button"
            type="button"
            onClick={onResetSelection}
          >
            Сбросить выбор
          </button>
        </div>

        <div className="widget-grid" style={{ marginTop: 16 }}>
          {account.widgets?.map((widget) => (
            <WidgetCard
              key={widget.id}
              widget={widget}
              isChecked={selectedWidgetIds.includes(widget.id)}
              days={getWidgetDays(widget.id)}
              pendingAction={pendingAction}
              pendingConfirmation={pendingConfirmation}
              onToggle={() => onToggleWidget(widget.id)}
              onDaysChange={(v) => onWidgetDaysChange(widget.id, v)}
              onAction={(action) => onWidgetAction(action, widget.id)}
            />
          ))}
        </div>

        {selectedWidgetIds.length > 0 && (
          <div className="bulk-bar">
            <div>
              <strong>Выбрано виджетов: {selectedWidgetIds.length}</strong>
              <div className="section-subtle">
                {selectedWidgetIds.map(widgetTitle).join(", ")}
              </div>
            </div>
            <div className="action-row">
              <input
                className="days-input"
                type="number"
                min="1"
                value={bulkDays}
                onChange={(e) => onBulkDaysChange(e.target.value)}
                aria-label="Количество дней для массового продления"
              />
              {bulkActions.map((action) => (
                <button
                  key={action.id}
                  className={
                    action.id === "deactivate"
                      ? "danger-button"
                      : "primary-button"
                  }
                  type="button"
                  disabled={!!pendingAction}
                  onClick={() => onBulkAction(action.id)}
                >
                  {pendingAction === `bulk:${action.id}`
                    ? "Сохраняем..."
                    : action.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: 24 }}>
        <h4 className="widget-table-title">Последние изменения</h4>
        <div className="timeline">
          {account.timeline?.map((entry, i) => (
            <div className="timeline-item" key={i}>
              <strong>{entry.title}</strong>
              <span>{entry.description}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WidgetCard({
  widget,
  isChecked,
  days,
  pendingAction,
  pendingConfirmation,
  onToggle,
  onDaysChange,
  onAction,
}) {
  const trialArmed =
    pendingConfirmation?.kind === "button" &&
    pendingConfirmation.id === `trial:${widget.id}`;

  const extendArmed =
    pendingConfirmation?.kind === "button" &&
    pendingConfirmation.id === `extend-custom:${widget.id}`;

  const isDisabled = !!pendingAction;

  return (
    <article className="widget-item">
      <div className="widget-item-head">
        <div>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
            }}
          >
            <input type="checkbox" checked={isChecked} onChange={onToggle} />
            <div>
              <h4>{widget.title}</h4>
            </div>
          </label>
          <p>{widget.note}</p>
        </div>
        <StatusChip status={widget.status} />
      </div>

      <div className="widget-item-footer">
        <div className="chip-row">
          {widget.endsAt ? (
            <DateBadge value={widget.endsAt} />
          ) : (
            <span className="metric-chip">Срок не задан</span>
          )}
          <span className="metric-chip">
            {widget.hasAuth ? "OAuth есть" : "OAuth не нужен"}
          </span>
        </div>

        <div className="action-row">
          <button
            className={trialArmed ? "armed-button" : "ghost-button"}
            type="button"
            disabled={isDisabled}
            onClick={() => onAction("trial")}
          >
            {trialArmed ? "Точно?" : "Тест"}
          </button>

          <input
            className="days-input"
            type="number"
            min="1"
            value={days}
            onChange={(e) => onDaysChange(e.target.value)}
            aria-label={`Количество дней для ${widget.title}`}
          />

          <button
            className={extendArmed ? "armed-button" : "primary-button"}
            type="button"
            disabled={isDisabled}
            onClick={() => onAction("extend-custom")}
          >
            {pendingAction === `extend-custom:${widget.id}`
              ? "Сохраняем..."
              : extendArmed
                ? "Точно?"
                : `Продлить на ${days} дн.`}
          </button>
        </div>
      </div>
    </article>
  );
}
