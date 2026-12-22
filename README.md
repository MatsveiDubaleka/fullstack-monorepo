# Fullstack monorepo

Пример со списком заметок, который проходит через React, tRPC и PostgreSQL. Интерфейс доступен на русском и английском. Выбор языка сохраняется в cookie и учитывается при серверном рендеринге.

## Локальный запуск

Из корня монорепозитория запусти:

```sh
pnpm install --frozen-lockfile
pnpm dev:local
```

Команда `dev:local` поднимает PostgreSQL 17 на `127.0.0.1:5433`, применяет миграции и запускает оба приложения. База хранится в `.local/postgres` и сохраняется после остановки. pnpm 12 загружает версию Node.js, зафиксированную в проекте.

- Фронтенд — [127.0.0.1:3000](http://127.0.0.1:3000).
- NestJS / tRPC — `http://127.0.0.1:3001/api/trpc`.

При установке зависимостей автоматически генерируются дерево маршрутов TanStack и модули Paraglide. Если IDE показывает ошибки в этих импортах, генерацию можно повторить через `pnpm --filter @starter/frontend generate`.

### Запуск с Docker Compose

```sh
cp -n apps/backend/.env.example apps/backend/.env.local
pnpm db:up
pnpm db:migrate
pnpm dev
```

PostgreSQL в Docker доступна на `127.0.0.1:5434`, а `dev:local` использует порт `5433`. Если `.env.local` уже существует, проверь порт в `DATABASE_URL` перед запуском. Compose хранит данные в именованном томе. `pnpm db:stop` останавливает базу, сохраняя данные. Для уже запущенной PostgreSQL задай её `DATABASE_URL` в `apps/backend/.env.local` и переходи к миграциям.

## Приложения

| Путь | Стек |
| --- | --- |
| `apps/backend` | Node.js, NestJS (Express), tRPC, Zod, Drizzle ORM и PostgreSQL |
| `apps/frontend` | TanStack Start, Vite, React, TanStack Query, tRPC, Paraglide, shadcn/ui и Tailwind CSS 4 |

На фронтенде `AppRouter` импортируется через `import type` из `@starter/backend/contract`. Браузер обращается к `/api/trpc` на том же origin. Серверный маршрут TanStack Start пересылает запросы в NestJS по адресу `BACKEND_ORIGIN` (по умолчанию `http://127.0.0.1:3001`). Сервер рендерит оболочку страницы и metadata. Список заметок загружается в браузере.

Переводы лежат в `apps/frontend/messages`. Paraglide компилирует их при сборке, при запуске Vite и при проверке типов. Плагин формата сообщений устанавливается вместе с зависимостями.

## Команды

```sh
pnpm typecheck
pnpm build
pnpm db:generate
pnpm db:migrate
```

После изменения схемы в `apps/backend/src/db/schema.ts` сгенерируй миграцию через `pnpm db:generate` и проверь SQL перед применением.

Для запуска собранных приложений открой два терминала:

```sh
pnpm --filter @starter/backend start
```

```sh
HOST=127.0.0.1 PORT=3000 pnpm --filter @starter/frontend start
```

## Следующий шаг

Для публичного деплоя добавь серверную авторизацию и владение заметками. В демонстрации все посетители читают один список и могут добавлять в него записи. Для проверки основного сценария в CI подойдут Playwright и отдельная PostgreSQL.
