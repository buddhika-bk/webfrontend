from pathlib import Path
for name,root,muted,accent in [('MintPOS','mint-pos-page','#345c48','#24523d'),('SalonFlow','salonflow-page','#674634','#793a20')]:
 p=Path('src/screen/Pages')/(name+'.module.css');t=p.read_text(encoding='utf-8');t+=f'\n.page:global(#{root}) .centerHeading h2>span,.page:global(#{root}) .industryStrip b,.page:global(#{root}) .planTop b,.page:global(#{root}) .planButton {{ color:{accent}!important; }}\n.page:global(#{root}) .actualPrice>span,.page:global(#{root}) .actualPrice>small {{ color:{muted}!important; font-size:14px; }}\n';p.write_text(t,encoding='utf-8')
p=Path('src/screen/Pages/SalonFlowWorkspace.module.css');t=p.read_text(encoding='utf-8').replace('font-size:8px','font-size:12px');p.write_text(t,encoding='utf-8')
