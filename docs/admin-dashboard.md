# Рецепт: власна копія Medusa Admin у монорепо

Як замінити вбудовану адмінку Medusa (`<backend>/app`) на власну копію `@medusajs/dashboard`, яку
проєкт може вільно змінювати: макет, сторінки, меню, логіку. Документ самодостатній; позначки в
кутових дужках (`<version>`, `<scope>`) замініть значеннями свого проєкту.

---

## 1. Коли це потрібно

Вбудовану адмінку Medusa можна лише **розширювати** (віджети в зонах, UI-маршрути, i18n через
Admin SDK у `src/admin`). Власна копія потрібна, коли треба:

- змінити макет, сайдбар, сторінку входу, верхню панель;
- сховати чи переробити стандартні сторінки (Orders, Settings тощо);
- вбудувати свої сторінки як рівноправні, з тими самими таблицями, фільтрами і хлібними крихтами.

Ціна: копію треба оновлювати вручну разом із Medusa (розділ 8).

## 2. Результат

```text
apps/
├── backend/           # Medusa: admin.disable = true, CORS дозволяє origin адмінки
└── dashboard/         # копія packages/admin/dashboard, Vite + React, порт 5173
```

- Пакет `<scope>/dashboard`, окремий застосунок воркспейсу.
- Говорить із бекендом через Admin API (`/admin/*`), автентифікація сесією.
- Розширення з `apps/backend/src/admin` (віджети, UI-маршрути) і далі працюють у копії.

---

## 3. Копіювання upstream

1. Візьміть **ту саму версію**, що й `@medusajs/medusa` бекенду:

   ```bash
   git clone --depth 1 --branch v<version> --filter=blob:none --sparse https://github.com/medusajs/medusa.git medusa-upstream
   cd medusa-upstream && git sparse-checkout set packages/admin/dashboard
   ```

2. Скопіюйте вміст `packages/admin/dashboard` в `apps/dashboard`: `src`, `scripts`, `public`,
   `index.html`, `tailwind.config.*`, `postcss.config.*`, `tsconfig*.json`, `.prettierrc`,
   `LICENSE`. Не копіюйте build-вивід і `node_modules`.
3. Запишіть у `apps/dashboard/AGENTS.md` (або README), з якого тегу і шляху взято копію — це
   основа для майбутніх оновлень.

### 3.1 Прибрати Enterprise Edition

Частина upstream-адмінки не під MIT (див. `LICENSE` і `ENTERPRISE-LICENSE.md` в upstream).
Перевірте ці файли для своєї версії; станом на 2.21 це:

- `routes/roles`, `routes/policies` (RBAC-ролі і політики);
- `hooks/api/rbac-*`, `hooks/use-require-rbac-feature`, `lib/permissions`,
  `providers/permissions-provider`, `components/common/required-permissions-section`;
- `routes/login/components/sso-login` (SSO).

Видаліть їх і приберіть їхні маршрути з карти маршрутів. Компоненти, які викликаються по всьому
коду (`RoutePermissionGuard`, `PermissionGuard`, `useResourcePermissions`), замініть
**заглушками, що дозволяють усе**, з тим самим API — тоді місця виклику лишаються як в upstream і
оновлення простіші. Наслідок: кожен адмін, що увійшов, може все (як у стандартній адмінці без
прапорця RBAC). Ніколи не повертайте ці файли під час оновлень.

### 3.2 `package.json`

- `"name": "<scope>/dashboard"`, `"private": true`, `"license": "SEE LICENSE IN LICENSE"`.
- Скрипти: `dev` (`vite`), `build` (`vite build`), `preview`, `typecheck`
  (`tsc --noEmit -p tsconfig.typecheck.json`), `test` (`vitest --run`), плюс upstream-скрипти
  `i18n:*` і `generate:static`, якщо копіюєте `scripts/`.
- Залежності `workspace:*` з монорепо Medusa замініть точними версіями з npm:
  `@medusajs/admin-shared`, `@medusajs/icons`, `@medusajs/js-sdk`, `@medusajs/types`,
  `@medusajs/ui-preset`, `@medusajs/admin-vite-plugin` = `<version>`; `@medusajs/ui` — версія,
  яку тягне цей реліз.
- Решту версій беріть з upstream `package.json` і lockfile того тегу. Пакети, які upstream
  тестує на конкретній версії, закріпіть точно (наприклад `@ariakit/react`: новіші ламали тести
  combobox).
- Якщо збірка скаржиться на транзитивні пакети, яких в монорепо Medusa давав hoisting (наприклад
  `@tanstack/query-core`), додайте їх явно.

### 3.3 Що зазвичай треба виправити

- **Імпорти, доступні лише в монорепо Medusa** (з інших `packages/*`): замініть локальними
  копіями потрібних функцій.
- **Типи React.** Якщо в монорепо інший застосунок (наприклад Next.js-сторфронт) закріплює
  `@types/react` 19 через `overrides`, а копія на React 18 — дрібно виправте типи там, де tsc
  падає, або ізолюйте версію типів для цього застосунку.
- Запустіть `typecheck`, `test`, `build` і доведіть до зеленого **до** будь-яких змін під проєкт,
  окремим комітом.

---

## 4. Збірка: `vite.config.mts`

Upstream-адмінку збирає бандлер Medusa, який сам задає глобальні змінні. У копії їх задає Vite:

```ts
import inject from "@medusajs/admin-vite-plugin"
import react from "@vitejs/plugin-react"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig, loadEnv } from "vite"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())

  const BASE = env.VITE_MEDUSA_BASE || "/"
  const BACKEND_URL = env.VITE_MEDUSA_BACKEND_URL || "http://localhost:9000"
  const STOREFRONT_URL = env.VITE_MEDUSA_STOREFRONT_URL || "http://localhost:8000"
  const MAX_UPLOAD_FILE_SIZE = env.VITE_MEDUSA_MAX_UPLOAD_FILE_SIZE
    ? Number(env.VITE_MEDUSA_MAX_UPLOAD_FILE_SIZE)
    : undefined

  // Medusa project whose src/admin extensions are injected
  const MEDUSA_PROJECT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    env.VITE_MEDUSA_PROJECT || "../backend"
  )

  return {
    base: BASE,
    plugins: [
      react(),
      inject({ sources: [path.join(MEDUSA_PROJECT, "src", "admin")] }),
    ],
    define: {
      __BASE__: JSON.stringify(BASE),
      __BACKEND_URL__: JSON.stringify(BACKEND_URL),
      __STOREFRONT_URL__: JSON.stringify(STOREFRONT_URL),
      __AUTH_TYPE__: JSON.stringify("session"),
      __JWT_TOKEN_STORAGE_KEY__: JSON.stringify(""),
      __MAX_UPLOAD_FILE_SIZE__:
        MAX_UPLOAD_FILE_SIZE === undefined
          ? "undefined"
          : JSON.stringify(MAX_UPLOAD_FILE_SIZE),
    },
    server: { port: 5173, strictPort: true },
  }
})
```

- `@medusajs/admin-vite-plugin` створює віртуальні модулі `virtual:medusa/*`, з яких адмінка
  читає віджети, UI-маршрути, пункти меню та i18n розширень. Без нього копія не збереться.
- `strictPort: true` — бо саме цей origin дозволено в CORS бекенду.
- Перевірте в upstream-коді (`grep -r "__[A-Z_]*__" src`), чи для вашої версії не з'явилися нові
  глобальні змінні.

`apps/dashboard/.env.template`:

```env
# Backend the dashboard talks to (must list this origin in ADMIN_CORS and AUTH_CORS)
VITE_MEDUSA_BACKEND_URL=http://localhost:9000
# Storefront, used for links such as payment links of orders
VITE_MEDUSA_STOREFRONT_URL=http://localhost:8000
# Path the dashboard is served from
VITE_MEDUSA_BASE=/
# Medusa project whose src/admin extensions are loaded, relative to apps/dashboard
VITE_MEDUSA_PROJECT=../backend
```

---

## 5. Бекенд і монорепо

1. **Вимкнути вбудовану адмінку** в `apps/backend/medusa-config.ts`:

   ```ts
   module.exports = defineConfig({
     admin: {
       disable: true,
     },
     // ...
   })
   ```

2. **CORS:** додати `http://localhost:5173` (і продакшн-домен адмінки) в `ADMIN_CORS` і
   `AUTH_CORS` у `.env` бекенду та в `.env.template`.
3. **Скрипти:** у кореневому `package.json`, наприклад
   `"dashboard:dev": "turbo dev --filter=<scope>/dashboard"`; задачі `build` / `dev` у
   `turbo.json` уже підхоплять новий застосунок (для нових задач оголосіть `outputs`, наприклад
   `dist/**`).
4. **Лінт:** кореневий ESLint з правилами бекенду Medusa має ігнорувати `apps/dashboard`.
   Форматування — власний `.prettierrc` копії (подвійні лапки, без крапок з комою,
   `trailingComma: es5`, Tailwind-плагін).
5. **Preview-сервер** (якщо використовуєте `.claude/launch.json` чи аналог): запис `dashboard` з
   портом 5173.
6. **Адмін-користувач:** `cd apps/backend && <pm> exec medusa user -e <email> -p <password>`.
7. **Документація:** `apps/dashboard/AGENTS.md` з тегом upstream, списком видалених EE-файлів,
   відхилень від upstream і правилами форматування; рядок про адмінку в кореневому `AGENTS.md`.

Запуск: бекенд на :9000, потім `<pm> run dashboard:dev` і http://localhost:5173.
Перевірки в `apps/dashboard`: `typecheck`, `test`, `build`.

---

## 6. Типові зміни під проєкт

Тримайте зміни якомога локальнішими: нові файли — у своїх папках, правки upstream-файлів —
мінімальні. Це головне, що робить оновлення можливими.

### 6.1 Нова сторінка (список + деталі)

**Бекенд:**

1. Маршрут `src/api/admin/<entity>/route.ts` і `[id]/route.ts` з `GET` / `POST`. Читання — через
   `query.graph`, дії — через workflow. Medusa сама автентифікує `/admin/*` для actor `user`,
   окремий `authenticate` не потрібен.
2. Zod-схема запиту (`q`, фільтри так/ні як `"true"`/`"false"`, `order` на кшталт
   `-created_at`, `limit` / `offset`) і middleware в `src/api/middlewares.ts`:
   `validateAndTransformQuery(schema, {})` для GET, `validateAndTransformBody(schema)` для POST.

**Адмінка:**

3. Типи і хуки в `src/hooks/api/<domain>.tsx`: ключі через `queryKeysFactory`, `useQuery` /
   `useMutation` через `sdk.client.fetch`, інвалідація ключів після мутацій.
4. Сторінки в `src/routes/<entity>/<entity>-list` і `<entity>-detail`. Кожна папка має
   `index.ts`, що експортує `Component` (і `Breadcrumb` для деталей). Збирайте з upstream-блоків:
   `SingleColumnPage` / `TwoColumnPage`, `_DataTable` + `useDataTable`, `useQueryParams`,
   компоненти `@medusajs/ui` (`Container`, `Heading`, `Text`, `StatusBadge`, `Prompt`).
5. Маршрут у `src/dashboard-app/routes/get-route.map.tsx`:

   ```tsx
   {
     path: "/<entity>",
     errorElement: <ErrorBoundary />,
     handle: { breadcrumb: () => t("<entity>.domain") },
     children: [
       { path: "", lazy: () => import("../../routes/<entity>/<entity>-list") },
       {
         path: ":id",
         lazy: async () => {
           const { Component, Breadcrumb } = await import(
             "../../routes/<entity>/<entity>-detail"
           )
           return {
             Component,
             handle: { breadcrumb: (match: UIMatch) => <Breadcrumb {...match} /> },
           }
         },
       },
     ],
   },
   ```

6. Пункт сайдбару в `useCoreRoutes` (`src/components/layout/main-layout/main-layout.tsx`):
   `{ icon: <Icon />, label: t("<entity>.domain"), to: "/<entity>" }`, іконка з `@medusajs/icons`.
7. Тексти: кожен новий ключ — **і** в `src/i18n/translations/en.json`, **і** в `$schema.json`
   (upstream-тест перекладів їх порівнює). Інші мови падають на англійську;
   `<pm> run i18n:sync missing` показує, чого бракує.

### 6.2 Сховати стандартні сторінки

Заведіть один список, наприклад `src/lib/hidden-pages.ts`:

```ts
export const HIDDEN_PAGES = ["/orders", "/inventory", "/settings/regions" /* ... */]
export const HIDDEN_SEARCH_ENTITIES = ["order", "inventory_item", "region" /* ... */]
export const isHiddenPage = (to?: string) =>
  !!to && HIDDEN_PAGES.some((p) => to === p || to.startsWith(`${p}/`))
```

і застосуйте його в усіх місцях, де сторінка доступна з інтерфейсу:

- головний сайдбар (фільтр у `useCoreRoutes`) і settings-сайдбар (побудова пунктів меню; не
  малюйте групу, що стала порожньою);
- гарячі клавіші "G then ..." (`useGlobalShortcuts` у `providers/keybind-provider`);
- палітра пошуку (реєстр сутностей у `lib/search/search-entities.ts`).

Маршрути лишаються в карті і відкриваються за URL — так менше правок upstream. Якщо ховаєте
Orders, змініть стартову сторінку: редирект з `/`, після входу і посилання "назад" з налаштувань.

### 6.3 Змінити наявну сторінку

Правте upstream-компонент на місці, але винесіть свою логіку в окремий файл поруч (наприклад
`routes/store/common/<feature>.ts`), щоб у самому upstream-файлі залишилося кілька рядків. Поля,
що не мають своїх колонок, зручно тримати в `metadata` сутності: читайте й пишіть лише свої
ключі, решту metadata зберігайте.

### 6.4 Сторінка входу і оболонка

- Вхід: `src/routes/login` — замініть макет, залишивши `email-pass-login` і MFA-форму (MFA можна
  показати в тій самій картці). Покажіть зрозуміле повідомлення на 401.
- Верхня панель: `src/components/layout/shell` — тут прибирають непотрібні меню (кастомізація
  макета, дзвіночок сповіщень); зони віджетів залиште, щоб розширення рендерились.
- Favicon і назва вкладки: `index.html` і `public/`.

### 6.5 Дрібні розширення

Віджет або UI-маршрут в `apps/backend/src/admin` (Admin SDK: `defineWidgetConfig`,
`defineRouteConfig`) теж з'явиться в копії через `admin-vite-plugin`. Для дрібниць це дешевше,
ніж правити копію, але вбудувати такий код у макет так само гнучко не вийде.

---

## 7. Правила форматування і перевірки

- Форматуйте **лише свої файли** prettier-ом копії:
  `node_modules/.bin/prettier --write <files>` з `apps/dashboard`. Не запускайте його на папку
  чи upstream-файли: Tailwind-плагін може сортувати класи інакше, ніж в upstream, і перепише
  чужий код, роздуваючи diff і ускладнюючи оновлення.
- Після змін: `typecheck`, `test` (зокрема тест перекладів), відкрити сторінку в браузері.

---

## 8. Оновлення до нової версії Medusa

Не копіюйте нову версію поверх. Замість цього:

1. Отримайте різницю upstream між тегами:

   ```bash
   git diff v<old>..v<new> -- packages/admin/dashboard > dashboard.diff
   ```

2. Застосуйте її до `apps/dashboard` (`git apply --3way --directory=...` з відповідним
   `-p`, або вручну), розв'язуючи конфлікти у файлах, які ви змінили.
3. Збережіть: відсутність EE-файлів (зміни в них просто відкиньте), заглушки прав доступу,
   відхилення з розділу 3.3 і свої зміни з розділу 6.
4. Підніміть версії `@medusajs/*` у `apps/dashboard/package.json` разом із бекендом; звірте
   інші залежності з upstream `package.json` нового тегу.
5. Перевірте нові глобальні змінні бандлера (розділ 4), `typecheck`, `test`, `build`.
6. Оновіть тег upstream у `apps/dashboard/AGENTS.md`.

---

## 9. Чекліст

- [ ] Копія `packages/admin/dashboard` тієї ж версії, що й бекенд; тег записано
- [ ] EE-файли видалено, guards замінено заглушками
- [ ] `package.json` без `workspace:*`, версії `@medusajs/*` = версія бекенду
- [ ] `vite.config.mts` з глобальними змінними і `admin-vite-plugin`; `.env.template`
- [ ] `typecheck`, `test`, `build` зелені до змін під проєкт
- [ ] `admin.disable: true` у `medusa-config.ts`, origin адмінки в `ADMIN_CORS` і `AUTH_CORS`
- [ ] Скрипт запуску, ESLint ігнорує копію, свій prettier
- [ ] Адмін-користувач створений, вхід працює
- [ ] `apps/dashboard/AGENTS.md` описує походження копії, видалене і відхилення
