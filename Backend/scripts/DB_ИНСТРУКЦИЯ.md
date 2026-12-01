# База TickTick — пересоздание и как пользоваться

## Сейчас у вас

- **Новая пустая** база `ticktick_db` в Docker (PostgreSQL 15).
- Старая копия (если была): папка `Backend/backups/`, последний файл с датой в имени.
- Пользователи в приложении **сброшены** — нужна новая регистрация.

---

## 1. Запуск всего проекта

1. Включите **Docker Desktop**.
2. Из корня `!!!Диплом!!!`:

```powershell
docker compose up -d
```

| Что | Адрес |
|-----|--------|
| Сайт | http://localhost:3000 |
| API (Swagger) | http://localhost:8000/docs |
| Postgres снаружи | `localhost:5434` |

Проверка БД без pgAdmin:

```powershell
docker compose -p ticktick exec -T db psql -U ticktick_user -d ticktick_db -c "\dt"
```

---

## 2. Подключение в pgAdmin (важно)

**Не используйте** сервер «PostgreSQL 16» и пользователя `postgres` — это **другая** установка на Windows.  
Для диплома база только в **Docker**.

### Создайте отдельный сервер

1. ПКМ на **Servers** → **Register → Server…**
2. Вкладка **General**: имя, например `TickTick Docker`
3. Вкладка **Connection**:

| Поле | Значение |
|------|----------|
| Host | `localhost` |
| Port | **5434** |
| Maintenance database | `ticktick_db` |
| Username | `ticktick_user` |
| Password | **`TickTickPg2026`** (после смены пароля — обнови это поле в pgAdmin вручную)

Если пароль в БД ещё старый (`ticktick_user`), после запуска Docker один раз:

```powershell
powershell -File Backend\scripts\apply_db_password.ps1
```
| Save password | по желанию |

4. **Save** → подключиться.

Если снова `access violation` — pgAdmin глючит на вашей системе. Работайте через:

- команды выше (`docker compose exec … psql`), или
- **DBeaver** с теми же host/port/login.

---

## 3. Как пользоваться приложением

1. Откройте http://localhost:3000
2. **Регистрация** — создайте аккаунт (данные попадут в таблицу `users`).
3. Войдите и пользуйтесь: заметки, задачи, календарь, профиль.

### Сделать себя администратором

После регистрации в pgAdmin / psql:

```sql
UPDATE users SET role = 'admin' WHERE email = 'ваш@email.com';
```

Перелогиньтесь в браузере — откроется раздел админа.

### Полезные запросы в Query Tool

```sql
SELECT id, email, role, created_at FROM users;

SELECT id, title, updated_at FROM notes ORDER BY updated_at DESC LIMIT 20;

SELECT id, title, is_done FROM todos ORDER BY id DESC LIMIT 20;
```

---

## 4. Локальный запуск API без Docker-контейнера api

БД в Docker может остаться (порт **5434**). В `Backend/.env` уже:

`DATABASE_URL=...@localhost:5434/ticktick_db`

```powershell
cd Backend
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Фронт для разработки:

```powershell
cd Front
npm install
npm run dev
```

→ http://localhost:5173

---

## 5. Пересоздать БД с нуля (бэкап + удаление)

```powershell
powershell -ExecutionPolicy Bypass -File Backend\scripts\reset_db.ps1
```

1. Сохраняет SQL в `Backend/backups/ticktick_db_YYYYMMDD_HHMMSS.sql`
2. Удаляет volume со старой БД
3. Создаёт новую со схемой и миграциями

Без бэкапа: добавьте `-SkipBackup`.

### Восстановить старые данные из файла

```powershell
Get-Content Backend\backups\ИМЯ_ФАЙЛА.sql -Raw |
  docker compose -p ticktick exec -T db psql -U ticktick_user -d ticktick_db
docker compose -p ticktick restart api
```

---

## 6. Таблицы в базе

| Таблица | Назначение |
|---------|------------|
| `users` | аккаунты, роли |
| `notes` | заметки |
| `note_links`, `note_attachments` | wiki-ссылки и файлы |
| `todos` | задачи |
| `calendar_events` | события календаря |
| `refresh_tokens` | JWT refresh |
| `sync_checkpoints` | синхронизация |

Схема: `Backend/ticktick_schema.sql`.