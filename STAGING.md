# Тестовая среда Tank Farm

Эта ветка `staging` предназначена **только для проверки обновлений**.

- Боевой сайт: `https://tankfarm.cvote3.workers.dev` (ветка `main`, текущий Worker `tankfarm`).
- Тестовый Worker: `tankfarm-staging` (публикуется отдельно, после настройки).
- Тестовая D1: `tankfarm-staging-db` (обязательно новая база; нельзя использовать боевую D1).
- Тестовые аккаунты/сохранения не пересекаются с боевыми.
- Ветку `staging` нельзя автоматически сливать в `main` без проверки.

## Первый запуск тестового сервера

1. Cloudflare → Storage & Databases → D1 → Create database: `tankfarm-staging-db`.
2. В файле `wrangler.jsonc` **этой ветки** заменить `REPLACE_WITH_STAGING_D1_DATABASE_ID` на UUID созданной тестовой D1.
3. Cloudflare → Workers & Pages → Create → Import GitHub repository `Darsi0White/TankFarm`, **Branch `staging`**, Worker name `tankfarm-staging`.
4. Build command: `npm install`.
5. Deploy command: `npx wrangler d1 migrations apply DB --remote && npx wrangler deploy`.
6. Включить production workers.dev для нового Worker. Получится примерно `https://tankfarm-staging.cvote3.workers.dev`.
7. Проверить `/api/health`, регистрацию тестового пользователя, усадьбу, сохранение, вход с телефона и компьютера.

Если Cloudflare предлагает синхронизировать настройки с GitHub, следите, чтобы публикация тестового проекта работала **только** с `staging`, а не с `main`.

## Выпуск обновления

1. Вносить изменения **в ветку `staging`**.
2. Проверять на тестовом сайте, не используя настоящие игровые аккаунты.
3. Проверить миграции и совместимость сохранений на копии тестовых данных.
4. После одобрения создавать PR `staging → main`, проверять изменения и объединять.
5. Cloudflare автоматически публикует обновлённый `main` на боевом сайте.
6. **Не объединять** `wrangler.jsonc` из staging в main без восстановления имени и ID боевой базы: иначе развертывание основного сайта переключится на тестовую базу.

Важно: текущая онлайн-игра остаётся прототипом, сервер пока не проверяет честность начисления игрового прогресса.
