// ---------- служебные даты ----------

export function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function endOfDay(date) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    23,
    59,
    59,
    999,
  );
}

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// ---------- сроки ----------

export function getDaysUntilExpiry(value) {
  if (!value) {
    return null;
  }
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    return null;
  }
  const [, year, month, day] = match;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round(
    (new Date(Number(year), Number(month) - 1, Number(day)) - today) /
      86_400_000,
  );
}

// ---------- фильтры аккаунтов (чистые предикаты) ----------

export function matchesOauthFilter(account, oauthFilter) {
  if (oauthFilter === "all") {
    return true;
  }
  const authCount = account.authCount ?? 0;
  return oauthFilter === "authorized" ? authCount > 0 : authCount === 0;
}

export function matchesExpiringFilter(account, expiringFilter) {
  if (expiringFilter === "all") {
    return true;
  }
  if (account.primaryStatus === "test_period") {
    return false;
  }
  const days = getDaysUntilExpiry(account.nextEndDate);
  return days !== null && days >= 0 && days <= Number(expiringFilter);
}

// ---------- даты журнала ----------

export function parseAuditDate(value) {
  if (!value && value !== 0) {
    return null;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : startOfDay(value);
  }
  if (typeof value === "number") {
    const ms = value < 1_000_000_000_000 ? value * 1000 : value;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? null : startOfDay(date);
  }
  const str = String(value).trim();
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const date = new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3]),
    );
    return Number.isNaN(date.getTime()) ? null : startOfDay(date);
  }
  const ruMatch = str.match(/^(\d{2}).(\d{2}).(\d{4})/);
  if (ruMatch) {
    const date = new Date(
      Number(ruMatch[3]),
      Number(ruMatch[2]) - 1,
      Number(ruMatch[1]),
    );
    return Number.isNaN(date.getTime()) ? null : startOfDay(date);
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : startOfDay(parsed);
}

export function formatInlineDates(text) {
  return String(text ?? "").replace(
    /(\d{4})-(\d{2})-(\d{2})/g,
    (_iso, year, month, day) => `${day}.${month}.${year}`,
  );
}

// ---------- подписи и тон (перенесено из render.js) ----------

export function pluralDays(count) {
  const m10 = Math.abs(count) % 10;
  const m100 = Math.abs(count) % 100;
  if (m100 > 10 && m100 < 20) return "дней";
  if (m10 === 1) return "день";
  if (m10 >= 2 && m10 <= 4) return "дня";
  return "дней";
}

export function statusLabel(status) {
  return (
    {
      active: "Активен",
      test_period: "Тест",
      inactive: "Истек",
      unactivated: "Не активирован",
    }[status] ?? status
  );
}

export function auditActionLabel(action) {
  return (
    {
      extend: "Продление",
      trial: "Тест",
      deactivate: "Отключение",
      other: "Другое",
    }[action] ?? action
  );
}

export function auditActionTone(action) {
  return (
    {
      extend: "active",
      trial: "test_period",
      deactivate: "inactive",
      other: "unactivated",
    }[action] ?? "unactivated"
  );
}

export function formatISO(value) {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, "0");
    const d = String(value.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
}
