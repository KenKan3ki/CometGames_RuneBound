"""python3 pack.py version: run every test, bump, copy the packs, drop extra PNG chunks (pixels untouched), zip, verify."""
import os,sys,re,json,struct,shutil,zipfile,collections;from pathlib import Path;from PIL import Image
R=Path(os.environ.get('RB_ROOT',Path(__file__).resolve().parent.parent));v=sys.argv[1];n=[int(x) for x in v.split('.')];old=[0,73,0]
import subprocess
if subprocess.run(['sh',str(R/'tools/runall.sh')]).returncode:sys.exit('NOT PACKED: a test failed (see above). Nothing was changed.')   # checks the screens' $variables too
KEEP={b'IHDR',b'PLTE',b'tRNS',b'IDAT',b'IEND',b'gAMA',b'sRGB',b'cHRM',b'sBIT',b'bKGD',b'pHYs'}
for p in('behavior_pack','resource_pack'):
    f=R/p/'manifest.json';s=f.read_text();s,k=re.subn(r'(\[\s*)%d,(\s*)%d,(\s*)%d(\s*\])'%tuple(old),lambda m:f'{m[1]}{n[0]},{m[2]}{n[1]},{m[3]}{n[2]}{m[4]}',s);json.loads(s);f.write_text(s);print(p,k)
D=Path('/tmp/w/rel');shutil.rmtree(D,ignore_errors=True)
for p in('behavior_pack','resource_pack'):shutil.copytree(R/p,D/p)
seen=collections.Counter();c=0
for f in D.rglob('*.png'):
    b=f.read_bytes();i=8;out=b[:8]
    while i<len(b):
        l,=struct.unpack('>I',b[i:i+4]);t=b[i+4:i+8];e=i+12+l
        if t in KEEP:out+=b[i:e]
        else:seen[t]+=1
        i=e
    if out!=b:
        x=Image.open(f).convert('RGBA').tobytes();f.write_bytes(out);assert Image.open(f).convert('RGBA').tobytes()==x;c+=1
print('cleaned',c,dict(seen))
z=Path(f'/tmp/w/Runebound-{v}.zip');z.unlink(missing_ok=True)
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as Z:
    for f in sorted(D.rglob('*')):
        if f.is_file():Z.write(f,f.relative_to(D))
Z=zipfile.ZipFile(z);assert Z.testzip() is None;print(z,z.stat().st_size,len(Z.namelist()),{n.split('/')[0] for n in Z.namelist()})
print('Now update HANDOFF.md and `old` in this file to',v+': runall.sh fails until the page says so')
