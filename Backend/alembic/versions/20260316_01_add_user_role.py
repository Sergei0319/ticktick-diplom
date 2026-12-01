"""add user role column

Revision ID: 20260316_01
Revises:
Create Date: 2026-03-16
"""

# Sequence и Union описывают типы полей ревизии Alembic
from typing import Sequence, Union

# sa — конструкторы колонок и инспектор схемы
import sqlalchemy as sa
# op — операции миграции: добавить или удалить колонку
from alembic import op

# Идентификатор этой ревизии
revision: str = "20260316_01"
# Предыдущей ревизии нет: это первая миграция в цепочке
down_revision: Union[str, None] = None
# Ветка и зависимости не используются
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


# Накат: добавляет пользователям колонку role, если таблица есть, а колонки ещё нет
def upgrade() -> None:
    # Соединение, на котором выполняется миграция
    bind = op.get_bind()
    # Инспектор смотрит реальную схему, а не модели
    insp = sa.inspect(bind)
    # Таблицы users нет — выходим, нечего менять
    if not insp.has_table("users"):
        return
    # Колонка role уже есть — повторный накат ничего не делает
    if any(c["name"] == "role" for c in insp.get_columns("users")):
        return
    # Строковая роль, по умолчанию user, пустой быть не может
    op.add_column("users", sa.Column("role", sa.String(length=20), server_default="user", nullable=False))


# Откат: удаляет колонку role
def downgrade() -> None:
    op.drop_column("users", "role")
