"""Puts the approved held weapons in mcrpg/src: the staging resource pack, the item tags and the swing times. Safe to run again."""
import json,shutil;from pathlib import Path
R=Path('.');P=R/'weapons_v1/pack';S=R/'src';n=0
for f in (P/'resource_pack').rglob('*'):
    if f.is_file():t=S/'resource_pack'/f.relative_to(P/'resource_pack');t.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(f,t);n+=1
T=json.load(open(P/'tags.json'));m=0
for i,t in T.items():
    f=S/f'behavior_pack/items/{i}.json';d=json.load(open(f));c=d['minecraft:item']['components']
    g=c.setdefault('minecraft:tags',{'tags':[]})['tags'];'mcrpg:'+t in g or g.append('mcrpg:'+t)
    if t in('two_handed','reverse_grip'):       # John, Dec 24: "a short cooldown between hits like the spear": the vanilla spear's own way, swing and wait equally long
        w=.7 if t=='two_handed' else .5;d['format_version']='1.21.130';c['minecraft:swing_duration']={'value':w};c['minecraft:cooldown']={'category':'mcrpg_scythe' if t=='two_handed' else 'mcrpg_dagger','duration':w,'type':'attack'}
    if 'minecraft:use_modifiers' in c:c['minecraft:use_modifiers']['use_duration']=72000   # as long as the vanilla spear's: the rounds of a held cast are main.js's
    f.write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n');m+=1
print(n,'pack files,',m,'items')
