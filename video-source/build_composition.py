"""Builds composition.html (the animated collage that is rendered to video).

Phone screens and icons are taken from the landing page, so the video always matches it.
Run: python build_composition.py   then: node render.js
"""
import io
import os
import re

here = os.path.dirname(os.path.abspath(__file__))
page = io.open(os.path.join(here, "..", "mobile-app-landing", "index.html"), encoding="utf-8").read().replace("\r\n", "\n")
A = "../mobile-app-landing/assets/img/"

symbols = page[page.index('<svg width="0" height="0"'):page.index("\n</svg>", page.index('<svg width="0" height="0"')) + 7]


def phone(screen_class):
    """Returns the full markup of one phone of the page, found by the class of its screen."""
    s = page.index('screen %s"' % screen_class)
    a = page.rindex('<div class="phone"', 0, s)
    depth = 0
    for m in re.finditer(r"<div\b|</div>", page[a:]):
        depth += 1 if m.group(0) != "</div>" else -1
        if depth == 0:
            return page[a:a + m.end()].replace('src="assets/', 'src="../mobile-app-landing/assets/').replace(' loading="lazy"', "")
    raise ValueError(screen_class)


P = {k: phone(c) for k, c in {
    "welcome": "bk bk-welcome", "dash": "bk bk-dash", "card": "bk bk-card",
    "hotel": "s-hotel s-shot", "immo": "s-immo", "ecole": "s-ecole", "serv": "s-serv s-pharma"}.items()}


def at(key, x, y, scale=1.0, rot=0, extra=""):
    """A phone placed with its centre at (x, y) inside the panel's design box."""
    return (f'<div class="ph" style="left:{x - 142}px;top:{y - 288}px;scale:{scale};rotate:{rot}deg">'
            f'<div class="move" {extra}>{P[key]}</div></div>')


def move(dx=0, dy=0, rot=0, zoom=0):
    """Slow movement per second, applied by the player."""
    return f'data-dx="{dx}" data-dy="{dy}" data-rot="{rot}" data-zoom="{zoom}"'


def photo(name, pos="50% 50%", zoom=0.035):
    return f'<img class="photo" src="{A}{name}" style="object-position:{pos}" {move(zoom=zoom)}>'


def note(title, text, colour, x, y, w=300, extra=""):
    return (f'<div class="note move" style="left:{x}px;top:{y}px;width:{w}px" {extra}><i style="background:{colour}"></i>'
            f'<span><b>{title}</b><small>{text}</small></span></div>')


def sticker(text, colour, ink, x, y, size, spin):
    return (f'<div class="sticker move" style="left:{x}px;top:{y}px;width:{size}px;height:{size}px;background:{colour};color:{ink}" '
            f'{move(rot=spin, dy=-5)}><b>{text}</b></div>')


# ---------- the panels: (design width, design height, background, content) ----------
S = {}
S["brand"] = (800, 570, "linear-gradient(135deg,#022134 35%,#0b72b5)",
              f'<img class="abs" src="{A}logo-monarkit-blanc.svg" style="left:48px;top:46px;width:330px">'
              f'<img class="abs move" src="{A}app-domy-iphone.webp" style="left:150px;top:120px;width:560px" {move(dx=-7, dy=-16, zoom=0.012)}>')
S["alert"] = (400, 570, "#f27a9e",
              note("Réservation confirmée", "à l'instant", "#32a3e4", 44, 120, 312, move(dy=-9))
              + note("Paiement reçu", "5 550 DH", "#fe9103", 70, 212, 300, move(dy=-14))
              + '<p class="say" style="left:44px;bottom:60px;width:320px">Chaque réservation, en direct.</p>')
S["workshop"] = (400, 570, "#222", photo("atelier-monarkit.webp", "38% 50%")
                 + f'<div class="icon move" style="left:236px;top:230px" {move(rot=7, dy=-10)}><img src="{A}favicon.png"></div>')
S["chellal"] = (800, 570, "#eef2f6",
                f'<img class="abs move" src="{A}projet-chellal.webp" style="left:20px;top:10px;width:790px;mix-blend-mode:multiply" {move(dx=-12, zoom=0.025)}>'
                '<span class="pill" style="left:44px;top:40px">Chellal · santé et pharmacie</span>')
S["team"] = (500, 570, "#111", photo("equipe-monarkit.webp", "52% 55%"))
S["marks"] = (300, 570, "#fff",
              f'<div class="abs" style="left:0;top:0;width:300px;height:285px;background:#5bc2d7"></div>'
              f'<div class="icon move" style="left:92px;top:84px" {move(rot=-9)}><img src="{A}favicon.png"></div>'
              '<div class="swatches move" data-dy="-12"><i style="background:#022134"></i><i style="background:#32a3e4"></i><i style="background:#f27a9e"></i><i style="background:#fe9103"></i></div>')
S["type"] = (800, 570, "#f4f8fc",
             '<p class="caps move" data-dy="-5">Une application claire, rapide et pensée pour vos utilisateurs</p>'
             f'<b class="giant move" {move(dy=-34)}>Aa</b>'
             f'<i class="shape move" style="left:110px;top:270px" {move(rot=30, dy=-8)}></i><i class="shape move" style="left:620px;top:420px" {move(rot=-24, dy=-14)}></i>')
S["hotel"] = (800, 570, "radial-gradient(circle at 70% 20%,#2b333c,#0b0e12 70%)",
              at("hotel", 430, 420, 1.45, 17, move(dy=-26, rot=-1.2)))
S["wallet"] = (800, 570, "#e9eef4",
               at("welcome", 150, 330, 0.8, 0, move(dy=-20)) + at("dash", 400, 300, 0.88, 0, move(dy=-8)) + at("card", 650, 340, 0.8, 0, move(dy=-26)))
S["poster"] = (400, 570, "#fff",
               '<p class="poster move" data-dy="-8">Votre<br>idée,<br>dans leur<br>poche.</p>'
               + sticker("iOS", "#32a3e4", "#022134", 228, 40, 112, 16) + sticker("Android", "#f27a9e", "#022134", 250, 366, 130, -14))
S["sectors"] = (400, 570, "#fe9103",
                sticker("Hôtellerie", "#fff", "#022134", 40, 60, 176, 10) + sticker("Immobilier", "#022134", "#fff", 190, 190, 188, -12)
                + sticker("Éducation", "#5bc2d7", "#022134", 34, 296, 168, 14) + sticker("Services", "#f27a9e", "#022134", 196, 396, 160, -9))
cards = "".join(f'<figure><img src="{A}{img}"><figcaption><b>{name}</b>{kind}</figcaption></figure>' for img, name, kind in [
    ("projet-domy.webp", "Domy", "Services à domicile"), ("projet-chellal.webp", "Chellal", "Santé et pharmacie"),
    ("projet-maison-sucree.webp", "Maison Sucrée", "Caisse tactile")])
S["feed"] = (800, 570, "#f6f7f9",
             '<span class="pill" style="left:44px;top:42px">Réalisations</span>'
             f'<div class="feed move" {move(dx=-52)}>{cards}</div>')
S["property"] = (800, 570, "#d7e6df", at("immo", 400, 470, 1.55, 0, move(dy=-30, zoom=0.012)))
S["people"] = (800, 570, "#222", photo("atelier-monarkit.webp", "62% 40%", 0.05))
S["wall"] = (800, 570, "#0b72b5",
             '<div class="abs move" style="left:0;top:0;width:800px;height:570px;rotate:-16deg" data-dx="-20" data-dy="-12">'
             + at("ecole", 150, 250, 0.78) + at("serv", 390, 390, 0.78) + at("hotel", 630, 190, 0.78) + at("dash", 870, 330, 0.78) + "</div>")
S["cards"] = (800, 570, "#05080f",
              note("Nouvelle réservation", "Suite Jardin · 3 nuits", "#5bc2d7", 90, 110, 340, move(dy=-14, rot=-1))
              + note("Demande de visite", "Samedi à 11:00", "#f27a9e", 360, 235, 340, move(dy=-24, rot=1))
              + note("Rendez-vous confirmé", "Mercredi à 14:00", "#fe9103", 130, 360, 340, move(dy=-34, rot=-1)))
S["smiles"] = (800, 570, "#111", photo("equipe-monarkit.webp", "50% 62%", 0.06))
S["features"] = (800, 570, "#fff",
                 '<ul class="list move" data-dy="-16"><li>Notifications</li><li>Paiement en ligne</li><li>Géolocalisation</li><li>Chat intégré</li><li>Connexion sécurisée</li></ul>'
                 + at("serv", 640, 390, 0.95, 6, move(dy=-18)))
S["duo"] = (800, 570, "#123a8c", at("ecole", 265, 360, 0.98, -4, move(dy=-22)) + at("serv", 545, 420, 0.98, 4, move(dy=-34)))
S["room"] = (560, 570, "#222", photo("atelier-monarkit.webp", "20% 50%"))
S["night"] = (400, 570, "#0d1116", at("immo", 200, 340, 0.88, 0, move(dy=-14)))
S["domy"] = (640, 570, "linear-gradient(150deg,#7a3d8c,#f27a9e)",
             f'<img class="abs move" src="{A}app-domy-iphone.webp" style="left:20px;top:40px;width:600px" {move(dy=-14, rot=-1.5, zoom=0.02)}>')

# ---------- timeline: (start in s, panel, x from, x to in %, enters from) ----------
FIRST = [("brand", 0, 50), ("alert", 50, 75), ("workshop", 75, 100)]
LINE = [(-0.65, n, a, b, "right") for n, a, b in FIRST] + [
    (1.15, "chellal", 0, 50, "right"), (1.35, "team", 50, 82, "right"), (1.55, "marks", 82, 100, "down"),
    (2.45, "type", 0, 50, "up"), (3.05, "hotel", 50, 100, "left"),
    (4.00, "wallet", 0, 50, "right"), (4.15, "poster", 50, 75, "up"), (4.30, "sectors", 75, 100, "down"),
    (5.70, "feed", 50, 100, "right"), (6.00, "property", 0, 50, "up"),
    (7.10, "people", 0, 50, "right"), (7.95, "wall", 50, 100, "up"),
    (8.95, "cards", 0, 50, "down"), (9.15, "smiles", 50, 100, "right"),
    (10.25, "features", 0, 50, "left"), (11.15, "duo", 50, 100, "up"),
    (12.15, "room", 0, 35, "right"), (12.35, "night", 35, 60, "up"), (12.55, "domy", 60, 100, "right"),
] + [(14.35, n, a, b, "right") for n, a, b in FIRST]   # same pictures again, so that the loop is seamless

panels = "\n".join(
    f'<section class="panel" data-start="{t}" data-a="{a}" data-b="{b}" data-from="{d}">'
    f'<div class="slide" style="background:{S[n][2]}"><div class="box" data-w="{S[n][0]}" data-h="{S[n][1]}" style="width:{S[n][0]}px;height:{S[n][1]}px">{S[n][3]}</div></div></section>'
    for t, n, a, b, d in LINE)
# photographs fill their panel directly
html = f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="../mobile-app-landing/styles.css">
<link rel="stylesheet" href="composition.css">
</head>
<body>
{symbols}
<div id="stage">
{panels}
<div id="title"><h1>Parlons de votre<br>prochain projet…</h1><span><svg class="ico"><use href="#i-arrow"/></svg></span></div>
</div>
<script src="player.js"></script>
</body>
</html>
'''
io.open(os.path.join(here, "composition.html"), "w", encoding="utf-8", newline="\n").write(html)
print("composition.html:", len(LINE), "panels")
