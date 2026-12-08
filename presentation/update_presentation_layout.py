"""Таблица компонентов на слайде Frontend и перенос демо на предпоследний слайд."""

from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.util import Inches, Pt

ROOT = Path(__file__).resolve().parent
PPTX = ROOT / "Презентация_TickTick_диплом.pptx"
FRONTEND_SLIDE = 6
DEMO_SLIDE_OLD = 7
DEMO_SLIDE_NEW = 9

TABLE_ROWS = [
    ("AppLayout, SideMenu", "App.jsx", "Каркас приложения: меню и область страниц"),
    ("ProtectedRoute, AdminRoute", "App.jsx", "Доступ по JWT и роли administrator"),
    ("AuthLayout", "/auth/login, /auth/register", "Оболочка страниц входа и регистрации"),
    ("PageTitle, Loader, ErrorMessage", "все основные страницы", "Заголовок, индикатор загрузки, ошибки API"),
    ("NoteList, NoteCard", "/notes", "Список и карточка заметки"),
    ("SearchBar, TagChips, TrashDrawer", "/notes", "Поиск, фильтр по тегам, корзина"),
    ("NoteWikiLinks", "/notes/:id", "Вики-ссылки [[название]], backlinks"),
    ("TodoCreateForm, TodoItem", "/todos, /overdue", "Создание задачи, строка списка"),
    ("EventCreateForm, EventItem", "/calendar, /overdue", "Создание и отображение событий"),
    ("ProfileCard", "/profile", "Данные пользователя в личном кабинете"),
    ("AdminUserTable", "/admin", "Список пользователей и смена ролей"),
    ("EmptyPlaceholder", "NoteList, /overdue", "Заглушка при пустом списке"),
]


def _set_cell(cell, text: str, *, bold: bool = False, size: int = 10) -> None:
    cell.text = text
    tf = cell.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = Pt(4)
    tf.margin_top = tf.margin_bottom = Pt(2)
    for p in tf.paragraphs:
        p.font.size = Pt(size)
        p.font.name = "Calibri"
        p.font.bold = bold
        p.font.color.rgb = RGBColor(0x33, 0x33, 0x33)


def _style_table(table) -> None:
    col_w = [Inches(3.4), Inches(3.6), Inches(5.2)]
    for i, w in enumerate(col_w):
        table.columns[i].width = w
    for c in range(3):
        cell = table.cell(0, c)
        _set_cell(cell, ["Компонент", "Где используется", "Назначение"][c], bold=True, size=11)
        cell.fill.solid()
        cell.fill.fore_color.rgb = RGBColor(0xD6, 0xE4, 0xF0)
    for r, row in enumerate(TABLE_ROWS, start=1):
        for c, val in enumerate(row):
            _set_cell(table.cell(r, c), val, size=9)
            if r % 2 == 0:
                table.cell(r, c).fill.solid()
                table.cell(r, c).fill.fore_color.rgb = RGBColor(0xF7, 0xF9, 0xFB)


def update_frontend_slide(prs: Presentation) -> None:
    slide = prs.slides[FRONTEND_SLIDE]
    for sh in slide.shapes:
        if sh.name == "TextBox 2" and sh.has_text_frame:
            sh.text_frame.clear()
            p = sh.text_frame.paragraphs[0]
            p.text = (
                "Маршрутизация React Router: /, /notes, /notes/:id, /todos, /overdue, /calendar, "
                "/profile, /admin · Zustand (authStore) + Axios с refresh при 401"
            )
            p.font.size = Pt(14)
            p.font.name = "Calibri"
            sh.top = Inches(0.85)
            sh.height = Inches(0.45)
            sh.width = Inches(12.2)
            sh.left = Inches(0.55)
            break

    nrows = len(TABLE_ROWS) + 1
    graphic = slide.shapes.add_table(
        nrows,
        3,
        Inches(0.55),
        Inches(1.35),
        Inches(12.2),
        Inches(4.95),
    )
    _style_table(graphic.table)


def move_slide(prs: Presentation, old_index: int, new_index: int) -> None:
    sld_id_lst = prs.slides._sldIdLst
    ids = list(sld_id_lst)
    el = ids[old_index]
    sld_id_lst.remove(el)
    sld_id_lst.insert(new_index, el)


def main() -> None:
    prs = Presentation(PPTX)
    update_frontend_slide(prs)
    move_slide(prs, DEMO_SLIDE_OLD, DEMO_SLIDE_NEW)
    prs.save(PPTX)
    print("Saved:", PPTX)


if __name__ == "__main__":
    main()