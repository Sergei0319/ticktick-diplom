# fileConfig подключает логирование так, как оно описано в alembic.ini
from logging.config import fileConfig

# context — текущий запуск миграции: онлайн к базе или офлайн в SQL-скрипт
from alembic import context
# engine_from_config собирает движок из секции alembic.ini, pool — пул соединений
from sqlalchemy import engine_from_config, pool

# Адрес базы берём из настроек приложения, а не из зашитой строки в ini
from app.config import settings
# Base.metadata — список таблиц, с которым Alembic сравнивает базу
from app.db import Base
# Импорт моделей регистрирует таблицы в metadata; сам модуль в коде ниже не используется
from app import models  # noqa: F401

# Конфиг этого запуска
config = context.config
# Подменяем sqlalchemy.url на актуальный адрес из .env
config.set_main_option("sqlalchemy.url", settings.database_url)

# Если запуск идёт с ini-файлом, настраиваем логи по нему
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Метаданные моделей — цель, к которой миграции приводят схему
target_metadata = Base.metadata


# Офлайн-режим: не подключается к базе, а печатает SQL
def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    # literal_binds вставляет значения в SQL буквально, чтобы скрипт можно было выполнить отдельно
    context.configure(url=url, target_metadata=target_metadata, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()


# Онлайн-режим: подключается к PostgreSQL и применяет миграции
def run_migrations_online() -> None:
    # NullPool — соединение одно и без пула, для короткого прогона миграций этого достаточно
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()


# Alembic сам сообщает, в каком режиме его вызвали
if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
