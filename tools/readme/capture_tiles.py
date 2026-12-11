"""Makes the README's tiles and the strip at its foot: docs/media/tile-*.webp, docs/media/foot.webp.

  py -3.13 -B capture_tiles.py            run facts.py first: every number and every window in the tiles comes from its files
  py -3.13 -B capture_tiles.py --look     also save one picture of the whole page, to look at; it goes to the folder it prints
  py -3.13 -B capture_tiles.py --no-foot  leave the globe out of the foot strip: quick, for working on the tiles

Every tile in tiles.html is photographed at 2x on a transparent page, so the rounded corners stay rounded on GitHub's light theme.
The licence tile shows lines of the LICENSE file: this script reads the file and hands them to the page.
The little globe at the foot is one moment of the moving picture (hero.js), drawn in software.
"""
import base64
import io
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

from render_hero import HERE, MEDIA, ORIGIN, WORK, quiet, serve_from

FONTS = ['700 35px "Cinzel Decorative"', '400 11px "DM Mono"', '500 13px "DM Mono"']


def scene(browser, phase):
    """Globe, hat and orbits at one moment, cut out and cropped to what is there."""
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    page.set_default_timeout(300_000)
    serve_from(page)
    page.goto(f"{ORIGIN}/hero.html?w=1200&h=630")
    page.wait_for_function("document.body.dataset.ready === '1' || !!document.body.dataset.error")
    if err := page.evaluate("document.body.dataset.error || ''"):
        sys.exit("the page says: " + err)
    url = page.evaluate(f"renderFrame({phase}, 'solid')")
    page.close()
    cut = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1]))).convert("RGBA")
    cut = cut.crop(cut.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox())
    out = io.BytesIO()
    cut.save(out, "PNG")
    return "data:image/png;base64," + base64.b64encode(out.getvalue()).decode()


def main():
    quiet()
    for needed in ("facts.json", "facts-run.txt", "sql-run.txt", "points.json"):
        if not (HERE / "data" / needed).exists():
            sys.exit(f"run facts.py first: data/{needed} is missing")
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 1240, "height": 900}, device_scale_factor=2)
        page.set_default_timeout(120_000)
        serve_from(page)
        page.goto(f"{ORIGIN}/tiles.html")
        page.add_style_tag(content="body { background: transparent !important }")
        page.wait_for_function("document.body.dataset.ready === '1'")
        page.evaluate("text => licence(text)", (HERE.parents[1] / "LICENSE").read_text(encoding="utf-8"))
        page.evaluate("document.fonts.ready")
        if not page.evaluate("fonts => fonts.every(f => document.fonts.check(f))", FONTS):
            sys.exit("a font is missing")
        if cut := page.evaluate("tooBig()"):
            sys.exit("cut off: " + "; ".join(cut))
        if "--no-foot" not in sys.argv:                                        # the slow part: the globe, drawn in software
            page.evaluate("b => { document.getElementById('cut').src = b; }", scene(browser, 0.0))
            page.wait_for_function("[...document.images].every(i => i.complete && i.naturalWidth)")
        if "--look" in sys.argv:
            WORK.mkdir(parents=True, exist_ok=True)
            page.add_style_tag(content="body { background: #0d1117 !important }")
            page.screenshot(path=WORK / "tiles.png", full_page=True)
            print(WORK / "tiles.png")
            page.add_style_tag(content="body { background: transparent !important }")
        MEDIA.mkdir(parents=True, exist_ok=True)
        for name in page.evaluate("[...document.querySelectorAll('.tile, .foot')].map(t => t.id)"):
            png = page.locator("#" + name).screenshot(omit_background=True)
            file = MEDIA / f"{name}.webp"
            Image.open(io.BytesIO(png)).save(file, quality=84, method=6)
            print(f"{file.name}: {file.stat().st_size // 1024} KB")
        browser.close()


if __name__ == "__main__":
    main()
