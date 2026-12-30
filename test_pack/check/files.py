"""Checks the files the test pack adds, and that Runebound's own files are untouched. Usage: python3 -I files.py <built pack> <Runebound zip> <Mojang/bedrock-samples folder>"""
import json, sys, zipfile, re, glob
from pathlib import Path
D, RB, BS = Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3]); bad = []
load = lambda f: json.loads(re.sub(r'^\s*//.*$', '', open(f, encoding='utf-8-sig').read(), flags=re.M))
for f in D.rglob('*.json'):
    try: load(f)
    except Exception as e: bad.append(f'{f}: {e}')
changed = {'manifest.json', 'sounds/sound_definitions.json', 'ui/server_form.json', 'textures/item_texture.json', 'texts/en_US.lang', 'texts/en_GB.lang', 'sounds.json'}
# Runebound as it is in its zip
with zipfile.ZipFile(RB) as z:
    for n in z.namelist():
        if not n.endswith('/') and n.split('/', 1)[1] not in changed and (D / n).read_bytes() != z.read(n): bad.append(f'changed: {n}')
# identifiers: one file each; textures and texture keys exist
ids = {}
for side, pat, key in (('behavior_pack', 'items/*.json', 'minecraft:item'), ('behavior_pack', 'entities/*.json', 'minecraft:entity'), ('behavior_pack', 'blocks/*.json', 'minecraft:block'), ('resource_pack', 'entity/*.json', 'minecraft:client_entity'), ('resource_pack', 'attachables/*.json', 'minecraft:attachable')):
    for f in glob.glob(str(D / side / pat)):
        i = load(f)[key]['description']['identifier']; k = (key, i)
        if k in ids and key != 'minecraft:attachable': bad.append(f'{i} twice: {f} {ids[k]}')
        ids[k] = f
tex = load(D / 'resource_pack/textures/item_texture.json')['texture_data']; van = load(BS / 'resource_pack/textures/item_texture.json')['texture_data']
def exists(t): return any((D / 'resource_pack' / (t + e)).exists() or (BS / 'resource_pack' / (t + e)).exists() for e in ('.png', '.tga'))
for f in glob.glob(str(D / 'behavior_pack/items/*.json')):
    ic = load(f)['minecraft:item']['components'].get('minecraft:icon')
    for k in ([ic] if isinstance(ic, str) else list((ic or {}).get('textures', {}).values())):
        if k not in tex and k not in van: bad.append(f'{f}: no texture {k}')
for k, v in tex.items():
    t = v['textures']; t = t if isinstance(t, str) else t[0] if isinstance(t[0], str) else t[0]['path']
    if not exists(t): bad.append(f'{k}: no file {t}')
e = load(D / 'resource_pack/entity/rbtest_dummy.entity.json')['minecraft:client_entity']['description']
if not exists(e['textures']['default']): bad.append('dummy texture')
# Mojang's own schema for each component the pack adds
S = BS / 'metadata/json_schemas/server/item'
def newest(name): 
    c = sorted(S.glob(f'1.*/minecraft_{name}.json'), key=lambda p: [int(x) for x in p.parent.name.split('.')]); return load(c[-1]) if c else None
types = {'integer': int, 'number': (int, float), 'boolean': bool, 'array': list, 'string': str}
n = 0
for f in glob.glob(str(D / 'behavior_pack/items/rbtest_*.json')):
    for k, v in load(f)['minecraft:item']['components'].items():
        s = newest(k.replace('minecraft:', ''))
        if s is None: print('no schema of its own:', k); continue
        n += 1
        if isinstance(v, dict) and 'properties' in s:
            for a, b in v.items():
                p = s['properties'].get(a)
                if p is None: bad.append(f'{f} {k}: no field {a}'); continue
                if p.get('type') in types and not isinstance(b, types[p['type']]): bad.append(f'{f} {k}.{a}: {b}')
                if isinstance(b, (int, float)) and not isinstance(b, bool) and not p.get('minimum', b) <= b <= p.get('maximum', b): bad.append(f'{f} {k}.{a}: {b} out of range')
u = set()
for side in ('behavior_pack', 'resource_pack'):
    m = load(D / side / 'manifest.json'); u |= {m['header']['uuid'], *(x['uuid'] for x in m['modules'])}
with zipfile.ZipFile(RB) as z: old = z.read('behavior_pack/manifest.json').decode() + z.read('resource_pack/manifest.json').decode()
if len(u) != 5 or any(x in old for x in u): bad.append('uuids')
print(len(ids), 'identifiers,', n, 'components checked,', len(tex), 'item textures'); print('\n'.join(bad) or 'files good'); sys.exit(bool(bad))
