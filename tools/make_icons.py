"""Generate the Stats Quest PWA icons.

Run: python tools/make_icons.py    (writes the PNGs into the project root)

WHY A DRAWN MARK AND NOT ART (2026-08-28)
Blipwork's icons come from Megan's own "SL Blip Icon.png" — house rule, her
art is used as-is and never redrawn (see maths-homework-quest/tools/
make_icons.py). Stats Quest has no source art, and inventing a character for
her app would break that rule from the other side.

So this draws a plain typographic mark instead: three bars of a histogram in
the app's own palette on the app's own dark card. No character, no
illustration — just the app's colours in a shape a Grade 9 recognises. If she
ever drops artwork in, point ART at it and the rest of the script (sizes,
maskable inset, apple-touch) stays exactly the same.

Sizes follow the house pattern used by Blipwork, Circle Quest and Maths Quest
Gr 7: icon-192, icon-512, icon-512-maskable, apple-touch-icon, favicon-32.

The maskable one is inset to 0.66 because Android crops a maskable icon to a
circle or squircle inside an 80% safe zone — a full-bleed mark loses its edges.
"""
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))

BG     = (7, 11, 22)        # --bg      #070b16, the app's own background
CARD   = (10, 16, 32)       # --bg2     #0a1020
ACCENT = (58, 160, 255)     # --accent  #3aa0ff
GOOD   = (52, 211, 153)     # --good    #34d399
WARN   = (252, 211, 77)     # --warn    #fcd34d
AXIS   = (67, 96, 140)      # --faint   #43608c

ART = None                  # point at a PNG if Megan ever draws one


def mark(size, bg=CARD):
    """The histogram mark on its card, drawn at `size` px square.

    On an inset (maskable) icon the card must be the SAME colour as the canvas
    behind it — CARD on BG leaves a faint square seam where the inset ends, and
    that seam is exactly the visible box Blipwork's script warns about. """
    img = Image.new("RGBA", (size, size), bg + (255,))
    d = ImageDraw.Draw(img)
    u = size / 100.0                      # work in percent, scale at the end

    # the axis: left upright + baseline, the way the app draws its graphs
    lw = max(1, round(3.5 * u))
    d.line([(15 * u, 12 * u), (15 * u, 85 * u), (89 * u, 85 * u)], fill=AXIS, width=lw)

    # three bars, short-tall-medium so the shape reads as data, not as an "E"
    bars = [(25, 55, ACCENT), (47, 20, GOOD), (69, 38, WARN)]
    bw = 17 * u
    r = max(1, round(3 * u))
    for x, top, colour in bars:
        d.rounded_rectangle([x * u, top * u, x * u + bw, 85 * u], radius=r, fill=colour)
    return img


def make(size, name, *, maskable=False, inset=1.0):
    canvas = Image.new("RGBA", (size, size), BG + (255,))
    inner = max(1, int(round(size * (inset if maskable else 1.0))))
    art = (Image.open(ART).convert("RGBA") if ART
           else mark(inner, BG if inner != size else CARD)).resize(
        (inner, inner), Image.LANCZOS)
    off = (size - inner) // 2
    canvas.paste(art, (off, off), art)
    out = os.path.join(ROOT, name)
    canvas.convert("RGB").save(out)
    print(f"  {name}  {size}x{size}")
    return out


if __name__ == "__main__":
    print("Stats Quest icons:")
    make(192, "icon-192.png")
    make(512, "icon-512.png")
    make(512, "icon-512-maskable.png", maskable=True, inset=0.66)
    make(180, "apple-touch-icon.png", maskable=True, inset=0.78)
    make(32, "favicon-32.png")
    print("done")
