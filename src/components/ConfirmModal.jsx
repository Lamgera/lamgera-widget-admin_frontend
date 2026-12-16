import { useEffect, useState } from "react";
import { pluralDays } from "../utils";

export function ConfirmModal({ pending, account, widgets, onCancel, onConfirm }) {
  const [comment, setComment] = useState("");
  const pendingId = pending?.id ?? null;

  useEffect(() => {
    setComment("");
  }, [pendingId]);

  if (!pending || pending.kind !== "modal" || !account) return null;

  const formatWidgetTitle = (widgetId) =>
    widgets.find((widget) => widget.id === widgetId)?.title ?? widgetId;

  const widgetTitles = pending.widgetIds.map(formatWidgetTitle).join(", ");
  const isDeactivate = pending.action === "deactivate";
  const isTrial = pending.action === "trial";

  const title = isDeactivate
    ? "Отключить доступ?"
    : isTrial
      ? "Выдать тестовый период?"
      : "Продлить доступ?";

  let description = `Аккаунт: ${account.subdomain}. Виджеты: ${widgetTitles}.`;
  if (!isDeactivate && pending.days) {
    description += ` Срок: ${pending.days} ${pluralDays(pending.days)}.`;
  }
  if (isDeactivate) {
    description += " Доступ будет остановлен. Действие попадает в журнал.";
  }

  const handleOverlayClick = (event) => {
    if (event.target === event.currentTarget) onCancel();
  };

  return (
    <div className="confirm-overlay" onClick={handleOverlayClick}>
      <div
        className="confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <h3 id="confirm-modal-title">{title}</h3>
        <p>{description}</p>

        {isDeactivate && (
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Причина отключения (опционально)"
          />
        )}

        <div className="confirm-modal-actions">
          <button type="button" className="ghost-button" onClick={onCancel}>
            Отмена
          </button>
          <button
            type="button"
            className={isDeactivate ? "danger-button" : "primary-button"}
            onClick={() => onConfirm(comment.trim())}
          >
            Подтвердить
          </button>
        </div>
      </div>
    </div>
  );
}