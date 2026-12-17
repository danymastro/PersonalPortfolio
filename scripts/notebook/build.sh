#!/bin/bash
# Rigenera sticker e texture del quaderno (public/notebook) partendo dalle foto in public/.
# Richiede macOS 14+, Xcode CLT, ffmpeg e python3 con pillow, numpy, scipy.
#   bash scripts/notebook/build.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir "$T/cut" "$T/src"
python3 - "$T/src" <<'P'
import sys
from PIL import Image
S = sys.argv[1] + '/'; P = 'public/'
def crop(f, box, size, out): Image.open(P + f).convert('RGB').crop(box).resize(size, 3).save(S + out + '.png')
crop('projects/vibesout.webp', (330, 320, 700, 640), (1480, 1280), 'phone')
crop('projects/budokan.webp', (480, 90, 900, 480), (1260, 1170), 'fist')
crop('projects/tropicalontour.webp', (0, 200, 240, 640), (720, 1320), 'palm')
crop('projects/tropicalontour.webp', (370, 260, 650, 580), (1120, 1280), 'trop')
Image.open(P + 'danilo-photo-2.jpg').convert('RGB').rotate(90, expand=True).save(S + 'badge.png')
P
ffmpeg -loglevel error -y -ss 8.5 -i public/MascotteAnimata_VibesOut.mp4 -frames:v 1 "$T/src/masc1.png"
ffmpeg -loglevel error -y -ss 2.2 -i public/MascotteAnimata_VibesOut.mp4 -frames:v 1 "$T/src/masc2.png"
swiftc -O scripts/notebook/cutout.swift -o "$T/cutout"
for f in danilo-websummit danilo-profile budokan-hero; do "$T/cutout" "public/$f.jpg" "$T/cut/$f.png"; done
for f in phone fist palm trop badge; do "$T/cutout" "$T/src/$f.png" "$T/cut/$f.png"; done
mkdir "$T/svg"; swiftc -O scripts/notebook/rasterize.swift -o "$T/rast"
for f in scripts/notebook/svg/*.svg; do "$T/rast" "$f" "$T/svg/$(basename "$f" .svg).png" 700; done
# SHOTS=cartella con le schermate (python3 scripts/notebook/mobile-shots.py <cartella>) per rigenerare le anteprime mobile
python3 scripts/notebook/bake.py "$T/cut" "$T/src" "$T/svg" "${SHOTS:-}"
