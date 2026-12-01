from pathlib import Path
import re, colorsys, shutil
p=Path('src/screen/Pages/MintPOS.module.css');t=p.read_text(encoding='utf-8').replace('mint-pos-page','webpoint-one-page').replace('data-mint-page','data-one-page')
def recolor(m):
 c=m.group()[1:]
 if len(c) not in (6,8): return m.group()
 rgb=[int(c[i:i+2],16)/255 for i in (0,2,4)]; h,l,s=colorsys.rgb_to_hls(*rgb)
 if 75 <= h*360 <= 200:
  rgb=colorsys.hls_to_rgb(238/360,l,s)
  return '#'+''.join(f'{round(v*255):02x}' for v in rgb)+c[6:]
 return m.group()
t=re.sub(r'#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?\b',recolor,t)
Path('src/screen/Pages/WebpointOne.module.css').write_text(t,encoding='utf-8')
assets={
 'finance':'85aa1c63-7f3a-40c6-a1f7-1f4ba689aa18', 'manager-role':'84801d54-f3de-4625-93ff-92827b841b0a',
 'inventory':'e870a84f-b7c2-4b74-a380-c71a6c54efd6', 'crm':'372750df-f388-4ffa-a34c-bff249357324',
 'hr-administration':'4ddbd0a6-84d2-4227-8bfc-1a17a33c872c', 'hr-role':'dd6315b8-e939-47c3-a4b2-43c946aa37d9',
 'hr':'51fdc9ba-bad8-43e0-b217-488b23a0503d', 'purchasing':'22b9a743-36cd-44ac-955d-170632b134f0',
 'applications-light':'c14817a9-c9e8-4501-bffb-49e627378347', 'applications-dark':'2022180a-2c60-4bb3-93cb-09ea5f924299',
 'applications-light-full':'5330c508-d0b7-408c-be83-e662ca07d943','delivery':'adeb37eb-ddbd-476c-9ce5-1d3fc66ed360',
 'administration':'d2a4e6ed-3a37-4950-a91c-4ba74236f30e','cashier-role':'d0d5eaea-383c-4d98-8334-dff9d4e1c35e',
 'accountant-role':'f651d07f-ccc1-4c95-9af4-f66b4a47bf71','applications-dark-full':'d7944cbe-ddab-4a6d-8dda-90fd3f9ab93b'}
out=Path('public/images/webpoint-one');out.mkdir(parents=True,exist_ok=True)
for name,uid in assets.items():shutil.copyfile(Path('C:/Users/HP/AppData/Local/Temp')/f'codex-clipboard-{uid}.png',out/f'{name}.png')
p=Path('src/App.jsx');t=p.read_text(encoding='utf-8');t=t.replace("import SalonFlow from './screen/Pages/SalonFlow';", "import SalonFlow from './screen/Pages/SalonFlow';\nimport WebpointOne from './screen/Pages/WebpointOne';");t=t.replace("  '/salonflow',", "  '/salonflow',\n  '/webpoint-one',",1);t=t.replace('            path="/salonflow"','            path="/webpoint-one"\n            element={<WebpointOne />}\n          />\n\n          <Route\n            path="/salonflow"',1);p.write_text(t,encoding='utf-8')
p=Path('src/components/FeaturedSystems.jsx');t=p.read_text(encoding='utf-8').replace("image:'/images/showcase/erp.webp',href:'/contact',cta:'Book a demo'", "image:'/images/webpoint-one/applications-light.png',href:'/webpoint-one'");p.write_text(t,encoding='utf-8')
p=Path('src/screen/Pages/MintGlassBackground.jsx');t=p.read_text(encoding='utf-8').replace("variant === 'warm' ? 0xe6a270 : 0x3acf92", "variant === 'one' ? 0x8186ed : variant === 'warm' ? 0xe6a270 : 0x3acf92").replace("variant === 'warm' ? 0xf3c6a0 : 0x62e4ae", "variant === 'one' ? 0x90c5f4 : variant === 'warm' ? 0xf3c6a0 : 0x62e4ae");p.write_text(t,encoding='utf-8')
