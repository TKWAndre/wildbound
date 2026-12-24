# Rigenera js/artlist.js (quali illustrazioni esistono) e la lista di file del service worker.
import os, re, glob
npcs = sorted(os.path.basename(f)[:-9] for f in glob.glob('assets/npc/*_face.png'))
heroes = sorted(os.path.basename(f)[:-4] for f in glob.glob('assets/hero/*.png'))
fulls = sorted(os.path.basename(f)[:-9] for f in glob.glob('assets/npc/*_full.png'))
names = sorted(os.path.basename(f)[:-4] for f in glob.glob('assets/mons/*.png'))
open('js/artlist.js', 'w').write("'use strict';\n// generato da tools/build_assets.py\nconst ART_MANIFEST = " + repr(names).replace("'", '"') + ";\nconst NPC_FACES = " + repr(npcs).replace("'", '"') + ";\nconst NPC_FULL = " + repr(fulls).replace("'", '"') + ";\nconst HERO_FILES = " + repr(heroes).replace("'", '"') + ";\n")
js = ['js/' + n for n in ['data.js', 'roster.js', 'artlist.js', 'art.js', 'core.js', 'ui.js', 'hero.js', 'people.js', 'world.js', 'world2.js', 'tiles3.js', 'maps2.js', 'battle.js', 'canto.js', 'story.js', 'story2.js', 'quests.js', 'isola.js', 'salva.js', 'title3.js']]
extra = sorted(f for d in ['assets/hero', 'assets/npc'] for f in glob.glob(d + '/*.png'))
assets = ['./', 'index.html', 'style.css'] + js + ['manifest.webmanifest'] + [f'assets/mons/{n}.png' for n in names] + extra + ['icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png']
sw = open('sw.js').read()
v = int(re.search(r"wildbound-v(\d+)", sw).group(1)) + 1
sw = re.sub(r"const CACHE = '[^']*';", f"const CACHE = 'wildbound-v{v}';", sw)
sw = re.sub(r"const ASSETS = \[.*?\];", 'const ASSETS = ' + repr(assets) + ';', sw, flags=re.S)
open('sw.js', 'w').write(sw)
print(len(names), 'illustrazioni, cache v%d' % v)
