from pathlib import Path
import re
for name,root,muted,accent in [('MintPOS','mint-pos-page','#345c48','#24523d'),('SalonFlow','salonflow-page','#674634','#793a20')]:
 p=Path('src/screen/Pages')/(name+'.module.css');t=p.read_text(encoding='utf-8');t+=f'\n.page:global(#{root}) .menuButton,.page:global(#{root}) .navCta {{ color:{accent}!important; }}\n.page:global(#{root}) .originalLogo>span {{ font-size:12px; }}\n';p.write_text(t,encoding='utf-8')
for name in ['MintWorkspace','SalonFlowWorkspace']:
 p=Path('src/screen/Pages')/(name+'.module.css');t=p.read_text(encoding='utf-8');t=re.sub(r'font-size:(?:9|10|11)px', 'font-size:12px',t)
 if name=='MintWorkspace':t=t.replace('--muted:#647c70','--muted:#4c6658')
 else:
  for old,new in {'#a18470':'#76543d','#8f7766':'#705442','#aa7e5c':'#6a4938','#947258':'#6a4938','#a08067':'#6a4938','#a88972':'#6a4938','#a8876e':'#6a4938'}.items():t=t.replace(old,new)
 p.write_text(t,encoding='utf-8')
