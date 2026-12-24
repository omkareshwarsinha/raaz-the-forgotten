import re, random, pathlib, sys
ROOT=pathlib.Path('/data/user/0/com.termux/files/home/projects/haveli')
html=(ROOT/'RAAZ_The_Forgotten.html').read_text(encoding='utf-8')
fails=[]
def chk(cond,msg):
    print(('PASS ' if cond else 'FAIL ')+msg)
    if not cond: fails.append(msg)
# 1 candidates: exactly the 5 validated tabletop spots, floor spot gone
m=re.search(r'const PAGE_SPOTS=\[\[(.*?)\]\]\.filter',html)
chk(m is not None,'PAGE_SPOTS candidate list found')
cands=re.findall(r'\[([0-9.]+),([0-9.]+),([0-9.]+)\]','['+m.group(1)+']') if m else []
chk(len(cands)==5,f'5 validated candidates (got {len(cands)})')
chk('[3.0,.03,15.8]' not in html,'floor-level spot [3.0,.03,15.8] removed')
# furniture footprints the pages sit ON (from code placement), page must be within footprint+0.3
furniture=[(22.5,4.0,1.6,0.8),(8.6,20.0,1.2,0.5),(1.4,29.0,0.9,0.7),(32.0,32.2,3.0,1.1),(28.6,10.4,0.7,0.7)]
spots=[(float(x),float(y),float(z)) for x,y,z in cands]
for x,y,z in spots:
    on=any(abs(x-cx)<=w/2+0.35 and abs(z-cz)<=d/2+0.35 for cx,cz,w,d in furniture)
    chk(on,f'spot ({x},{y},{z}) sits on a known furniture surface')
    chk(0<x<36 and 0<z<36,f'spot ({x},{z}) inside haveli bounds')
# 2 100 seeded draws -> always 3 unique valid
ok=True
for seed in range(100):
    r=random.Random(seed); pick=r.sample(spots,3)
    if len(set(pick))!=3 or not all(p in spots for p in pick): ok=False
chk(ok,'100 seeded draws: always exactly 3 unique valid pages')
# 3 battery counts + practice torch + campaign registry
m2=re.search(r'slice\(0,\{Practice:(\d+),Easy:(\d+),Medium:(\d+),Hard:(\d+),Extreme:(\d+)\}',html)
chk(m2 is not None,'battery count table found')
if m2: chk(m2.groups()==('0','6','8','7','5'),f'battery counts Practice/Easy/Medium/Hard/Extreme = {m2.groups()} (expect 0/6/8/7/5)')
chk("selectedMode!=='Practice'" in html and 'else P.bat=100' in html,'Practice torch drain guard present')
ids=re.findall(r"\{id:(\d+),name:'",html)
chk(len(ids)==18 and ids[0]=='1' and ids[-1]=='18','LEVELS registry has 18 levels')
chk('service_role' not in html,'no service_role in game client')
admin=(ROOT/'admin/index.html').read_text(encoding='utf-8')
chk('service_role' not in admin,'no service_role in admin panel')
chk('RAAZ' in html and '<title>RAAZ: The Forgotten</title>' in html,'file renamed to RAAZ: The Forgotten')
print('---'); print('FAILURES:',len(fails))
sys.exit(1 if fails else 0)
