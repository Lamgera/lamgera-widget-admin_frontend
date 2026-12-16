// ---------------------------------------------------------------------------
// Статистика дашборда
// ---------------------------------------------------------------------------
export const dashboardStats = [
  { label: "Всего аккаунтов", value: 246, note: "По рабочей БД crm82project" },
  { label: "Активных доступов", value: 46, note: "Платный период не истёк" },
  { label: "Тестовых периодов", value: 123, note: "Часть скоро потребует продления" },
  { label: "Неактивированных", value: 73, note: "Нужен отдельный follow-up" },
];

// ---------------------------------------------------------------------------
// Каталог виджетов (добавлены hide_fields и getcourse_webhooks)
// ---------------------------------------------------------------------------
export const widgetCatalog = [
  { id: "amodistribution", title: "AmoDistribution", installs: 155, active: 28, tests: 56, color: "brand" },
  { id: "antidouble", title: "AntiDouble", installs: 34, active: 8, tests: 13, color: "warning" },
  { id: "fields_customization", title: "Fields Customization", installs: 32, active: 1, tests: 23, color: "success" },
  { id: "client_time", title: "Client Time", installs: 18, active: 0, tests: 11, color: "warning" },
  { id: "color_leads", title: "Color Leads", installs: 17, active: 2, tests: 4, color: "danger" },
  { id: "whatsapp_link", title: "WhatsApp Link", installs: 14, active: 0, tests: 11, color: "success" },
  { id: "hide_fields", title: "Hide Fields", installs: 42, active: 15, tests: 18, color: "brand" },
  { id: "getcourse_webhooks", title: "GetCourse Webhooks", installs: 9, active: 3, tests: 4, color: "warning" },
];

// ---------------------------------------------------------------------------
// Список аккаунтов
// ---------------------------------------------------------------------------
export const accounts = [
  {
    id: "crm82",
    subdomain: "crm82",
    projectName: "CRM82 Demo",
    phone: "+7 999 123-45-67",
    installedWidgets: [
      "amodistribution", "antidouble", "fields_customization",
      "client_time", "color_leads", "whatsapp_link", "hide_fields",
    ],
    primaryStatus: "active",
    expiringLabel: "2 виджета истекают за 7 дней",
    installationDate: "2026-04-18",
    nextEndDate: "2026-07-03",
    authCount: 4,
  },
  {
    id: "distributioncrm82ru",
    subdomain: "distributioncrm82ru",
    projectName: "Distribution CRM82 RU",
    phone: "+7 901 000-00-01",
    installedWidgets: [
      "amodistribution", "antidouble", "fields_customization",
      "client_time", "color_leads", "whatsapp_link",
      "hide_fields", "getcourse_webhooks",
    ],
    primaryStatus: "test_period",
    expiringLabel: "Тест до 2026-06-29",
    installationDate: "2026-06-16",
    nextEndDate: "2026-06-29",
    authCount: 3,
  },
  {
    id: "contactdoubles",
    subdomain: "contactdoubles",
    projectName: "Contact Doubles",
    phone: "+7 901 000-00-02",
    installedWidgets: [
      "antidouble", "amodistribution", "hide_fields",
      "fields_customization", "whatsapp_link",
    ],
    primaryStatus: "inactive",
    expiringLabel: "Оплата истекла",
    installationDate: "2026-02-07",
    nextEndDate: "2026-06-12",
    authCount: 2,
  },
  {
    id: "timeclient",
    subdomain: "timeclient",
    projectName: "Time Client",
    phone: "+7 901 000-00-03",
    installedWidgets: ["client_time", "amodistribution"],
    primaryStatus: "unactivated",
    expiringLabel: "Не завершена активация",
    installationDate: "2026-06-20",
    nextEndDate: null,
    authCount: 1,
  },
  {
    id: "steptochinese",
    subdomain: "steptochinese",
    projectName: "Step To Chinese",
    phone: "+7 901 000-00-04",
    installedWidgets: ["fields_customization", "amodistribution"],
    primaryStatus: "test_period",
    expiringLabel: "Тест до 2026-07-01",
    installationDate: "2026-06-17",
    nextEndDate: "2026-07-01",
    authCount: 2,
  },
];

// ---------------------------------------------------------------------------
// Детали аккаунтов (заполнены для всех пяти аккаунтов)
// ---------------------------------------------------------------------------
export const accountDetails = {
  crm82: {
    subdomain: "crm82",
    projectName: "CRM82 Demo",
    phone: "+7 999 123-45-67",
    description:
      "Внутренний тестовый аккаунт, на котором установлено несколько виджетов и удобно проверять массовые действия.",
    metrics: [
      { label: "Установлено виджетов", value: "7" },
      { label: "Активных OAuth", value: "4" },
      { label: "Ближайшее окончание", value: "03.07.2026" },
      { label: "Последняя установка", value: "18.04.2026" },
    ],
    widgets: [
      {
        id: "amodistribution",
        title: "AmoDistribution",
        status: "active",
        endsAt: "2026-07-03",
        hasAuth: true,
        note: "Основной виджет распределения. Локальная схема по нему опережает production.",
      },
      {
        id: "antidouble",
        title: "AntiDouble",
        status: "test_period",
        endsAt: "2026-06-29",
        hasAuth: true,
        note: "Удобный кандидат для пакетного продления вместе с amodistribution.",
      },
      {
        id: "fields_customization",
        title: "Fields Customization",
        status: "active",
        endsAt: "2026-07-21",
        hasAuth: false,
        note: "Можно продлевать без привязки к OAuth.",
      },
      {
        id: "client_time",
        title: "Client Time",
        status: "inactive",
        endsAt: "2026-06-12",
        hasAuth: false,
        note: "Типичный кейс истёкшего доступа.",
      },
      {
        id: "color_leads",
        title: "Color Leads",
        status: "active",
        endsAt: "2026-08-15",
        hasAuth: true,
        note: "Стабильная работа, продление не требуется.",
      },
      {
        id: "whatsapp_link",
        title: "WhatsApp Link",
        status: "test_period",
        endsAt: "2026-07-01",
        hasAuth: false,
        note: "Тестовый период, клиент рассматривает покупку.",
      },
      {
        id: "hide_fields",
        title: "Hide Fields",
        status: "active",
        endsAt: "2026-09-01",
        hasAuth: true,
        note: "Скрытие полей настроено под бизнес-процесс клиента.",
      },
    ],
    timeline: [
      {
        title: "Продлён доступ к AmoDistribution на 30 дней",
        description:
          "23.06.2026, admin@crm82.ru. Старый статус: test_period, новый статус: active.",
      },
      {
        title: "Добавлен AntiDouble в пакетную продажу",
        description:
          "23.06.2026, admin@crm82.ru. Один платёж покрывает два виджета сразу.",
      },
      {
        title: "Установлен Fields Customization",
        description:
          "18.04.2026. Виджет поставлен клиентом самостоятельно.",
      },
    ],
  },

  distributioncrm82ru: {
    subdomain: "distributioncrm82ru",
    projectName: "Distribution CRM82 RU",
    phone: "+7 901 000-00-01",
    description:
      "Крупный аккаунт с максимальным набором виджетов. Используется для нагрузочного тестирования пакетных операций.",
    metrics: [
      { label: "Установлено виджетов", value: "8" },
      { label: "Активных OAuth", value: "3" },
      { label: "Ближайшее окончание", value: "29.06.2026" },
      { label: "Последняя установка", value: "16.06.2026" },
    ],
    widgets: [
      {
        id: "amodistribution",
        title: "AmoDistribution",
        status: "test_period",
        endsAt: "2026-06-29",
        hasAuth: true,
        note: "Тестовый период, ожидается переход на платную подписку.",
      },
      {
        id: "antidouble",
        title: "AntiDouble",
        status: "test_period",
        endsAt: "2026-06-29",
        hasAuth: true,
        note: "Установлен в пакете с amodistribution.",
      },
      {
        id: "fields_customization",
        title: "Fields Customization",
        status: "test_period",
        endsAt: "2026-06-29",
        hasAuth: false,
        note: "Настройка полей в процессе согласования.",
      },
      {
        id: "client_time",
        title: "Client Time",
        status: "test_period",
        endsAt: "2026-06-29",
        hasAuth: false,
        note: "Тестирование учёта рабочего времени.",
      },
      {
        id: "color_leads",
        title: "Color Leads",
        status: "test_period",
        endsAt: "2026-06-29",
        hasAuth: true,
        note: "Цветовая маркировка лидов на этапе пилота.",
      },
      {
        id: "whatsapp_link",
        title: "WhatsApp Link",
        status: "test_period",
        endsAt: "2026-06-29",
        hasAuth: false,
        note: "Интеграция с WhatsApp в тестовом режиме.",
      },
      {
        id: "hide_fields",
        title: "Hide Fields",
        status: "test_period",
        endsAt: "2026-06-29",
        hasAuth: false,
        note: "Скрытие чувствительных полей для роли менеджера.",
      },
      {
        id: "getcourse_webhooks",
        title: "GetCourse Webhooks",
        status: "test_period",
        endsAt: "2026-06-29",
        hasAuth: false,
        note: "Вебхуки для синхронизации с GetCourse.",
      },
    ],
    timeline: [
      {
        title: "Выдан тестовый период на 14 дней для всех виджетов",
        description:
          "16.06.2026, admin@crm82.ru. Пакетная выдача доступа по 8 виджетам.",
      },
      {
        title: "Установлен GetCourse Webhooks",
        description:
          "16.06.2026. Виджет добавлен для интеграции с платформой GetCourse.",
      },
    ],
  },

  contactdoubles: {
    subdomain: "contactdoubles",
    projectName: "Contact Doubles",
    phone: "+7 901 000-00-02",
    description:
      "Аккаунт с истёкшей оплатой. Все виджеты переведены в статус inactive. Кандидат на повторное продление.",
    metrics: [
      { label: "Установлено виджетов", value: "5" },
      { label: "Активных OAuth", value: "2" },
      { label: "Ближайшее окончание", value: "12.06.2026" },
      { label: "Последняя установка", value: "07.02.2026" },
    ],
    widgets: [
      {
        id: "antidouble",
        title: "AntiDouble",
        status: "inactive",
        endsAt: "2026-06-12",
        hasAuth: true,
        note: "Доступ истёк. Клиент запрашивал продление.",
      },
      {
        id: "amodistribution",
        title: "AmoDistribution",
        status: "inactive",
        endsAt: "2026-06-12",
        hasAuth: true,
        note: "Доступ истёк одновременно с antidouble.",
      },
      {
        id: "hide_fields",
        title: "Hide Fields",
        status: "inactive",
        endsAt: "2026-06-12",
        hasAuth: false,
        note: "Истёк в рамках общего пакета.",
      },
      {
        id: "fields_customization",
        title: "Fields Customization",
        status: "inactive",
        endsAt: "2026-06-12",
        hasAuth: false,
        note: "Настройки полей сохранены, возможна реактивация.",
      },
      {
        id: "whatsapp_link",
        title: "WhatsApp Link",
        status: "inactive",
        endsAt: "2026-06-12",
        hasAuth: false,
        note: "Интеграция приостановлена.",
      },
    ],
    timeline: [
      {
        title: "Доступ отключён по истечении оплаты",
        description:
          "12.06.2026, system. Все 5 виджетов переведены в inactive.",
      },
      {
        title: "Продлён доступ к AntiDouble на 30 дней",
        description:
          "12.05.2026, admin@crm82.ru. Продление по запросу клиента.",
      },
      {
        title: "Установлен WhatsApp Link",
        description:
          "07.02.2026. Самостоятельная установка клиентом.",
      },
    ],
  },

  timeclient: {
    subdomain: "timeclient",
    projectName: "Time Client",
    phone: "+7 901 000-00-03",
    description:
      "Аккаунт на этапе активации. Клиент начал установку, но не завершил настройку OAuth. Требуется follow-up.",
    metrics: [
      { label: "Установлено виджетов", value: "2" },
      { label: "Активных OAuth", value: "1" },
      { label: "Ближайшее окончание", value: "—" },
      { label: "Последняя установка", value: "20.06.2026" },
    ],
    widgets: [
      {
        id: "client_time",
        title: "Client Time",
        status: "unactivated",
        endsAt: null,
        hasAuth: false,
        note: "Активация не завершена. Клиент не подтвердил установку.",
      },
      {
        id: "amodistribution",
        title: "AmoDistribution",
        status: "unactivated",
        endsAt: null,
        hasAuth: true,
        note: "OAuth получен, но виджет не активирован.",
      },
    ],
    timeline: [
      {
        title: "Начата установка Client Time",
        description:
          "20.06.2026. Клиент инициировал установку из маркетплейса.",
      },
    ],
  },

  steptochinese: {
    subdomain: "steptochinese",
    projectName: "Step To Chinese",
    phone: "+7 901 000-00-04",
    description:
      "Аккаунт в тестовом периоде. Два виджета на этапе пилота, ожидается решение о покупке до 01.07.2026.",
    metrics: [
      { label: "Установлено виджетов", value: "2" },
      { label: "Активных OAuth", value: "2" },
      { label: "Ближайшее окончание", value: "01.07.2026" },
      { label: "Последняя установка", value: "17.06.2026" },
    ],
    widgets: [
      {
        id: "fields_customization",
        title: "Fields Customization",
        status: "test_period",
        endsAt: "2026-07-01",
        hasAuth: true,
        note: "Настройка дополнительных полей для карточки ученика.",
      },
      {
        id: "amodistribution",
        title: "AmoDistribution",
        status: "test_period",
        endsAt: "2026-07-01",
        hasAuth: true,
        note: "Распределение лидов по менеджерам в тестовом режиме.",
      },
    ],
    timeline: [
      {
        title: "Выдан тестовый период на 14 дней",
        description:
          "17.06.2026, admin@crm82.ru. Тест по двум виджетам.",
      },
      {
        title: "Установлен Fields Customization",
        description:
          "17.06.2026. Клиент запросил кастомные поля для учебного процесса.",
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Массовые действия
// ---------------------------------------------------------------------------
export const bulkActions = [
  { id: "trial-7", label: "Выдать тест 7 дней" },
  { id: "extend-custom", label: "Продлить на указанное число дней" },
  { id: "deactivate", label: "Отключить доступ" },
];