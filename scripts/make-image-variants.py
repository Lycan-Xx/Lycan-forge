"""Write smaller copies of the project screenshots for phones and slow networks.

For every public/projects/**/NAME.jpg this writes NAME-640.jpg and NAME-960.jpg next to it
(skipping files that are already variants). `imageVariant()` in src/constants.ts picks them.
Run after adding or replacing a screenshot:  python scripts/make-image-variants.py
"""

import pathlib
import re
import sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent / "public" / "projects"
WIDTHS = (640, 960)
VARIANT = re.compile(r"-(\d+)$")


def main() -> int:
    written = 0
    for source in sorted(ROOT.rglob("*.jpg")):
        if VARIANT.search(source.stem):
            continue
        with Image.open(source) as image:
            image = image.convert("RGB")
            for width in WIDTHS:
                target = source.with_name(f"{source.stem}-{width}.jpg")
                if target.exists() and target.stat().st_mtime >= source.stat().st_mtime:
                    continue
                height = round(image.height * width / image.width)
                image.resize((width, height), Image.LANCZOS).save(
                    target, "JPEG", quality=78, optimize=True, progressive=True
                )
                written += 1
                print(f"{target.relative_to(ROOT.parent.parent)}  {target.stat().st_size // 1024} KB")
    print(f"{written} variant(s) written")
    return 0


if __name__ == "__main__":
    sys.exit(main())
