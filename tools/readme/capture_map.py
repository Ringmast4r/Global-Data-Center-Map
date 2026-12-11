"""Films the dataset on a flat map for the README: docs/media/demo.webp, 1000 x 550, 10 pictures a second.

  py -3.13 -B capture_map.py            run facts.py first: the map draws data/points.json
  py -3.13 -B capture_map.py --still 4.6   one moment only, to look at; it goes to the folder it prints

map.html draws every place in the dataset that has coordinates and flies over them: the whole world, North America, Europe,
East Asia, and back. This script asks for t = 0, 0.1, 0.2 ... to the end of the flight and photographs each moment
(at 1200 x 660, scaled down to 1000 x 550: finer dots, a smaller file).
The numbers in the corner of each picture are counted by the page from the points that are inside it.
"""
import io
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

from render_hero import HERE, MEDIA, ORIGIN, WORK, quiet, serve_from

STEP, SIZE, LARGEST = 0.1, (1000, 550), 4_600_000
FONTS = ['700 23px "Cinzel Decorative"', '400 13px "DM Mono"', '500 13px "DM Mono"']


def main():
    quiet()
    if not (HERE / "data" / "points.json").exists():
        sys.exit("run facts.py first: the map draws data/points.json")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1200, "height": 660})
        page.set_default_timeout(120_000)
        serve_from(page)
        page.goto(f"{ORIGIN}/map.html")
        page.wait_for_function("document.body.dataset.ready === '1'")
        page.evaluate("document.fonts.ready")
        if not page.evaluate("fonts => fonts.every(f => document.fonts.check(f))", FONTS):
            sys.exit("a font is missing")
        if "--still" in sys.argv:
            t = float(sys.argv[sys.argv.index("--still") + 1])
            page.evaluate(f"show({t:.2f})")
            WORK.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=WORK / f"map-{t:.1f}.png")
            print(WORK / f"map-{t:.1f}.png")
            browser.close()
            return
        length = page.evaluate("window.length")
        frames, t = [], 0.0
        while t <= length + 1e-6:
            page.evaluate(f"show({t:.2f})")
            frames.append(Image.open(io.BytesIO(page.screenshot())).convert("RGB").resize(SIZE, Image.LANCZOS))
            t += STEP
        browser.close()
    MEDIA.mkdir(parents=True, exist_ok=True)
    file, quality = MEDIA / "demo.webp", 70
    while True:
        frames[0].save(file, save_all=True, append_images=frames[1:], duration=round(STEP * 1000), loop=0, quality=quality, method=4, minimize_size=True)
        print(f"{file.name}: {len(frames)} pictures, {len(frames) * STEP:.0f} seconds, {file.stat().st_size // 1024} KB at quality {quality}", flush=True)
        if file.stat().st_size <= LARGEST or quality <= 30:
            break
        quality -= 10


if __name__ == "__main__":
    main()
