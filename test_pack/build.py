"""The test pack: Runebound as it is in its zip + Fathom and the Shipwreck Tools + the test book. Nothing of the originals is changed on disk.
Usage: python3 build.py <Runebound-x.y.z.zip> <version, like 1.0.0> <out folder> [test ids, like bags,pouch,atlas: only these, in this order; none: all]   (the two small packs are read from PACKS=<folder>, by default packs/ beside this file)
"""
import json, os, re, shutil, sys, zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
RB, VERSION, OUT = Path(sys.argv[1]), [int(x) for x in sys.argv[2].split('.')], Path(sys.argv[3])
P = Path(os.environ.get('PACKS', HERE / 'packs'))
SMALL = [P / 'fathom_armor/FathomArmor_1.0.1.zip', P / 'shipwreck_tools/Shipwreck_Tools_1.0.0.zip']
D = OUT / 'pack'
shutil.rmtree(D, ignore_errors=True)
BP, RP = D / 'behavior_pack', D / 'resource_pack'
load = lambda f: json.loads(re.sub(r'^\s*//.*$', '', f.read_text('utf-8-sig'), flags=re.M))
def dump(f, d): f.parent.mkdir(parents=True, exist_ok=True); f.write_text(json.dumps(d, indent=1, ensure_ascii=False), 'utf-8')

with zipfile.ZipFile(RB) as z: z.extractall(D)
rb_version = '.'.join(map(str, load(BP / 'manifest.json')['header']['version']))

def merge(a, b, where):
    """b's keys into a. The same key with two different values is a clash: stop."""
    for k, v in b.items():
        if k not in a: a[k] = v
        elif isinstance(a[k], dict) and isinstance(v, dict): merge(a[k], v, f'{where}.{k}')
        elif a[k] != v and k not in ('resource_pack_name', 'format_version'): raise SystemExit(f'clash in {where}: {k}')
    return a
MERGED = {'sounds.json', 'textures/item_texture.json', 'textures/terrain_texture.json', 'sounds/sound_definitions.json', 'blocks.json'}
SKIP = {'manifest.json', 'pack_icon.png', 'texts/languages.json'}
for pack in SMALL:
    with zipfile.ZipFile(pack) as z:
        for n in z.namelist():
            if n.endswith('/'): continue
            side, rel = n.split('/', 1)
            to = D / side / rel
            if rel in SKIP: continue
            if rel.startswith('texts/'):
                # only English: Runebound has no other language, and a French file with three names in it would hide all of Runebound's
                if side == 'resource_pack' and rel in ('texts/en_US.lang', 'texts/en_GB.lang'): to.write_text(to.read_text('utf-8').rstrip('\n') + '\n' + z.read(n).decode('utf-8').strip() + '\n', 'utf-8')
                continue
            if rel == 'scripts/main.js': (BP / 'scripts/shipwreck.js').write_bytes(z.read(n)); continue
            if rel in MERGED and to.exists(): dump(to, merge(load(to), json.loads(z.read(n)), rel)); continue
            if to.exists(): raise SystemExit(f'{pack.name}: {n} is already there')
            to.parent.mkdir(parents=True, exist_ok=True); to.write_bytes(z.read(n))

# ---- the test book, the bags and their charms, and the dummy
shutil.copytree(HERE / 'src/scripts', BP / 'scripts', dirs_exist_ok=True)
def item(name, title, icon, version='1.21.130', **more):
    d = {'format_version': version, 'minecraft:item': {'description': {'identifier': f'rbtest:{name}', 'menu_category': {'category': 'items'}},
         'components': {'minecraft:icon': {'textures': {'default': icon} if isinstance(icon, str) else icon}, 'minecraft:display_name': {'value': title}, 'minecraft:max_stack_size': 1, **{f'minecraft:{k}': v for k, v in more.items()}}}}
    dump(BP / f'items/rbtest_{name}.json', d)
item('book', 'Test Book', 'book_enchanted', glint=True)
CHARMS = {'red': ('Red Charm', 'mcrpg_blood_chalice'), 'blue': ('Blue Charm', 'mcrpg_storm_jar'), 'gold': ('Gold Charm', 'mcrpg_evoker_signet')}
for k, (title, icon) in CHARMS.items(): item(f'charm_{k}', title, icon, storage_weight_modifier={'weight_in_storage_item': 16})   # an item that doesn't stack weighs 64 otherwise: the whole pouch
item('charm_plain', 'Plain Charm', 'mcrpg_boars_tusk')
item('charm_stack', 'Small Charm', CHARMS['gold'][1], max_stack_size=16)
# the bags of ../docs/plans/trinket-pouch.md: A is Mojang's bundle.json with another id, B to E change one value each, F is the pouch of 1.0.8, G has no bundle parts at all
def bag(letter, color, slots=64, nested=True, view=12, allowed=False, weight=True):
    storage = {'max_slots': slots, 'allow_nested_storage_items': nested, **({'allowed_items': [f'rbtest:charm_{k}' for k in CHARMS]} if allowed else {'banned_items': ['minecraft:shulker_box', 'minecraft:undyed_shulker_box']})}
    item(f'bag_{letter.lower()}', f'Bag {letter}', {'default': f'bundle_{color}', 'bundle_open_back': f'bundle_{color}_open_back', 'bundle_open_front': f'bundle_{color}_open_front'}, storage_item=storage,
         storage_weight_limit={'max_weight_limit': 64}, bundle_interaction={'num_viewable_slots': view}, **({'storage_weight_modifier': {'weight_in_storage_item': 4}} if weight else {}))
bag('A', 'red'); bag('B', 'blue', slots=3); bag('C', 'green', allowed=True); bag('D', 'yellow', nested=False); bag('E', 'purple', view=3); bag('F', 'white', 3, False, 3, True, False)
item('bag_g', 'Bag G', 'bundle_black')
# byhand: the bag screen counts 64 / max_stack_size for each item, a script the modifier. pouch_48 with charms that stack to 4 (16 each), pouch_3 with charms that stack to 64 (1 each)
ART = {'red': 'mcrpg_blood_chalice', 'blue': 'mcrpg_storm_jar', 'gold': 'mcrpg_evoker_signet', 'green': 'mcrpg_vine_hook'}
KINDS = {'four': ('Charm', 4), 'small': ('Small Charm', 64)}
for kind, (word, most) in KINDS.items():
    for c, icon in ART.items(): item(f'{kind}_{c}', f'{c.title()} {word}', icon, max_stack_size=most)
# a charm that doesn't stack but is a storage item too (without bundle_interaction, so nothing goes into it by hand): as a bundle in a bundle it may count by its modifier on the screen as well
for name, title, icon, more in (('bar', 'Big Charm', ART['gold'], {'durability': {'max_durability': 100, 'damage_chance': {'min': 0, 'max': 0}}}), ('plain', 'Plain Big Charm', ART['red'], {})):
    item(f'big_{name}', title, icon, storage_item={'max_slots': 1, 'allow_nested_storage_items': False}, storage_weight_limit={'max_weight_limit': 1}, storage_weight_modifier={'weight_in_storage_item': 16}, **more)
for limit, title, color, inside in ((48, 'Pouch A', 'cyan', [f'rbtest:four_{c}' for c in ART] + ['rbtest:big_bar', 'rbtest:big_plain']), (3, 'Pouch B', 'purple', [f'rbtest:small_{c}' for c in ART])):
    item(f'pouch_{limit}', title, {'default': f'bundle_{color}', 'bundle_open_back': f'bundle_{color}_open_back', 'bundle_open_front': f'bundle_{color}_open_front'}, storage_item={'max_slots': 64, 'allow_nested_storage_items': True, 'allowed_items': inside},
         storage_weight_limit={'max_weight_limit': limit}, storage_weight_modifier={'weight_in_storage_item': 4}, bundle_interaction={'num_viewable_slots': 12})
item('pouch_free', 'Pouch C', {'default': 'bundle_white', 'bundle_open_back': 'bundle_white_open_back', 'bundle_open_front': 'bundle_white_open_front'}, storage_item={'max_slots': 3, 'allow_nested_storage_items': True, 'allowed_items': ['rbtest:charm_plain']},
     storage_weight_modifier={'weight_in_storage_item': 4}, bundle_interaction={'num_viewable_slots': 12})   # no weight limit: three slots
WHICH = sys.argv[4].split(',') if len(sys.argv) > 4 else None
(BP / 'scripts/tests/which.js').write_text(f'// Written by build.py: the version, and the tests in this pack (null: all of them).\nexport const PACK = {json.dumps(sys.argv[2])}, WHICH = {json.dumps(WHICH)};\n', 'utf-8')
dump(BP / 'entities/rbtest_dummy.json', {'format_version': '1.21.60', 'minecraft:entity': {'description': {'identifier': 'rbtest:dummy', 'is_spawnable': False, 'is_summonable': True}, 'components': {
    'minecraft:type_family': {'family': ['monster', 'rbtest_dummy', 'mob']}, 'minecraft:health': {'value': 10000, 'max': 10000}, 'minecraft:collision_box': {'width': 0.8, 'height': 1.98},
    'minecraft:knockback_resistance': {'value': 1.0}, 'minecraft:movement': {'value': 0}, 'minecraft:physics': {}, 'minecraft:pushable': {'is_pushable': False, 'is_pushable_by_piston': False}, 'minecraft:nameable': {}}}})
dump(RP / 'entity/rbtest_dummy.entity.json', {'format_version': '1.10.0', 'minecraft:client_entity': {'description': {'identifier': 'rbtest:dummy', 'materials': {'default': 'armor_stand'},
    'textures': {'default': 'textures/entity/armor_stand'}, 'geometry': {'default': 'geometry.armor_stand'}, 'render_controllers': ['controller.render.default']}}})
for f in ('en_US', 'en_GB'):
    t = RP / f'texts/{f}.lang'; t.write_text(t.read_text('utf-8').rstrip('\n') + '\nentity.rbtest:dummy.name=Test Dummy\n', 'utf-8')

# ---- the results page: the game's own page, but as wide as the screen, so all 17 results fit in one picture
FLAG = '§r§b§t§r'
f = RP / 'ui/server_form.json'; ui = load(f); form = ui['spellbook_long_form']['controls']
vanilla = next(c['vanilla'] for c in form if 'vanilla' in c)
vanilla['bindings'][0]['source_property_name'] += f" and ((#title_text - '{FLAG}') = #title_text)"
form.append({'results': {'type': 'panel', 'size': ['100%', '100%'], 'bindings': [{'binding_type': 'view', 'source_control_name': 'spellbook_long_form', 'source_property_name': f"(not ((#title_text - '{FLAG}') = #title_text))", 'target_property_name': '#visible'}],
    'controls': [{'form@server_form.rbtest_wide_form': {}}]}})
ui['rbtest_wide_form@server_form.long_form'] = {'size': ['96%', '94%']}
dump(f, ui)

# ---- its own name, ids and start
IDS = {'behavior_pack': ('4f0c1b0e-6a39-4f7e-9d0f-0b1f6f1f5a01', ['4f0c1b0e-6a39-4f7e-9d0f-0b1f6f1f5a02', '4f0c1b0e-6a39-4f7e-9d0f-0b1f6f1f5a03']), 'resource_pack': ('4f0c1b0e-6a39-4f7e-9d0f-0b1f6f1f5a11', ['4f0c1b0e-6a39-4f7e-9d0f-0b1f6f1f5a12'])}
old = {side: load(D / side / 'manifest.json')['header']['uuid'] for side in IDS}
for side, (head, mods) in IDS.items():
    f = D / side / 'manifest.json'; m = load(f)
    m['header'].update(uuid=head, version=VERSION, name='Runebound TEST PACK', description=f'Runebound {rb_version}, Fathom and Shipwreck Tools with the test book. Use it alone, in a new world.')
    assert len(m['modules']) == len(mods)
    for x, u in zip(m['modules'], mods):
        x.update(uuid=u, version=VERSION)
        if x['type'] == 'script': assert x['entry'] == 'scripts/main.js'; x['entry'] = 'scripts/test_main.js'
    for x in m.get('dependencies', []):
        if 'uuid' in x: x.update(uuid=IDS[next(s for s in old if old[s] == x['uuid'])][0], version=VERSION)
    dump(f, m)

out = OUT / f"Runebound-Test-Pack-{'.'.join(map(str, VERSION))}.zip"; out.unlink(missing_ok=True)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(D.rglob('*')):
        if f.is_file(): z.write(f, f.relative_to(D))
with zipfile.ZipFile(out) as z: assert z.testzip() is None and {n.split('/')[0] for n in z.namelist()} == set(IDS)
print(out, out.stat().st_size, 'from Runebound', rb_version)
