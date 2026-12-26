#!/usr/bin/env python3
"""Genera web/js/dibujos.js con solo los dibujos que usa la app.
Uso: npm pack @iconify-json/fluent-emoji-flat, descomprimir, y
     python3 scripts/dibujos.py ruta/package/icons.json
Dibujos: Fluent Emoji de Microsoft, licencia MIT."""
import json, re, sys, pathlib
web = pathlib.Path(__file__).parent.parent / 'web/js'
icons = json.load(open(sys.argv[1]))['icons']
curso = (web / 'curso.js').read_text()
quiero = set(re.findall(r"dibujo: '([\w-]+)'", curso)) | set(re.findall(r"\['[^']+', '[^']+', '([a-z-]+)', '[^']+'\]", curso))
quiero |= set("""fire gem-stone red-heart broken-heart trophy star high-voltage bullseye snowflake top-hat crown graduation-cap
locked wrapped-gift brain puzzle-piece microphone headphone speaker-high-volume balloon gear spiral-notepad
hundred-points world-map backpack shopping-cart person-raising-hand open-book books video-game turtle passport-control
clapper-board speech-balloon airplane seedling briefcase cloud calendar check-mark-button""".split())
falta = [q for q in quiero if q not in icons]
assert not falta, falta
out = {}
for i, k in enumerate(sorted(quiero)):
    b = icons[k]['body']                       # ids únicos para que los degradados no choquen
    for d in sorted(set(re.findall(r'id="([^"]+)"', b)), key=len, reverse=True):
        b = b.replace(f'id="{d}"', f'id="d{i}{d}"').replace(f'#{d})', f'#d{i}{d})').replace(f'"#{d}"', f'"#d{i}{d}"')
    out[k] = b
lines = ',\n'.join(f'{json.dumps(k)}:{json.dumps(v)}' for k, v in out.items())
(web / 'dibujos.js').write_text('/* Fluent Emoji (c) Microsoft Corporation, licencia MIT. Generado por scripts/dibujos.py */\nwindow.DIBUJOS = {\n' + lines + '\n};\n')
print(len(out), 'dibujos')
