#!/bin/sh
# Checks every call of the test book against Mojang's own typings of @minecraft/server 2.4.0. Needs a folder with node_modules (typescript, @minecraft/server@2.4.0, @minecraft/server-ui@2.0.0).
# Usage: sh typecheck.sh <built pack folder> <folder with node_modules>
cd "$2" && rm -rf s && cp -r "$1/behavior_pack/scripts" s && python3 - <<'P'
import re,glob
T='/** @type {import("./kit.js").T & Record<"done"|"save"|"ask"|"pick", any> & { [k: string]: any }} */ t'
EV={'use':'ItemUseAfterEvent','beforeUse':'ItemUseBeforeEvent','startUse':'ItemStartUseAfterEvent','hit':'EntityHitEntityAfterEvent','hurt':'EntityHurtAfterEvent','spawned':'EntitySpawnAfterEvent','died':'EntityDieAfterEvent','bagged':'PlayerInventoryItemChangeAfterEvent'}
for f in glob.glob('s/tests/*.js'):
    if f.endswith(('kit.js','detect.js')): continue
    s=open(f).read()
    s=re.sub(r'^(  )(\w+)\(t, ev\) \{',lambda m:f'{m[1]}{m[2]}({T}, /** @type {{import("@minecraft/server").{EV[m[2]]}}} */ ev) {{',s,flags=re.M)
    s=re.sub(r'(function \w+\(|^  \w+\()t(?=[,)])',lambda m:m[1]+T,s,flags=re.M)
    s=re.sub(r'(?<![\w.])\(t\) =>',f'({T}) =>',s)
    open(f,'w').write(s)
P
cat > tsconfig.json <<'J'
{"compilerOptions":{"allowJs":true,"checkJs":true,"noEmit":true,"target":"es2022","module":"es2022","moduleResolution":"bundler","strict":false,"skipLibCheck":true,"lib":["es2022","dom"],"types":[]},"files":["s/test_main.js"]}
J
npx tsc -p . | grep "s/tests/"
echo "typecheck done"
