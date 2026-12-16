import { StatusChip } from "./components/ui";

export function WidgetsView({ widgets, onOpenWidgetAccounts }) {
  if (!widgets?.length) {
    return (
      <section className="panel-card empty-state">
        <strong>Каталог пуст</strong>
        <p>Виджеты не найдены. Проверь подключение к данным.</p>
      </section>
    );
  }

  return (
    <section className="panel-card">
      <div className="panel-head">
        <div>
          <h3 className="section-title">Каталог виджетов</h3>
          <p className="section-subtle">
            Сводка по установкам и активным доступам по всем продуктам.
          </p>
        </div>
      </div>

      <div className="widget-catalog">
        {widgets.map((widget) => (
          <article className="widget-item" key={widget.id}>
            <div className="widget-item-head">
              <div>
                <h4>{widget.title}</h4>
                <p>{widget.id}</p>
              </div>
              <span className="metric-chip">{widget.installs} установок</span>
            </div>

            <div className="widget-item-footer">
              <div className="chip-row">
                <StatusChip status="active">{widget.active} active</StatusChip>
                <StatusChip status="test_period">
                  {widget.tests} test
                </StatusChip>
              </div>

              <button
                className="ghost-button"
                type="button"
                onClick={() => onOpenWidgetAccounts(widget.id)}
              >
                Открыть аккаунты
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
