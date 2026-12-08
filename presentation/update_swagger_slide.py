"""Заменяет скрин Swagger на слайде 6 с сохранением пропорций."""

from pathlib import Path

from PIL import Image
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE

ROOT = Path(__file__).resolve().parent
PPTX = ROOT / "Презентация_TickTick_диплом.pptx"
IMG = ROOT / "swagger_api.png"
SLIDE_INDEX = 5  # «Реализация Backend API»


def main() -> None:
    with Image.open(IMG) as im:
        aspect = im.width / im.height

    prs = Presentation(PPTX)
    slide = prs.slides[SLIDE_INDEX]

    for shape in list(slide.shapes):
        if shape.shape_type != MSO_SHAPE_TYPE.PICTURE:
            continue
        left, top = shape.left, shape.top
        shape._element.getparent().remove(shape._element)
        height = 3_800_000
        width = int(height * aspect)
        slide.shapes.add_picture(str(IMG), left, top, width=width, height=height)
        break
    else:
        raise RuntimeError("На слайде не найден рисунок")

    prs.save(PPTX)
    print(f"OK: {PPTX}")


if __name__ == "__main__":
    main()