from pathlib import Path
import shutil,re,colorsys
p=Path('src/screen/Pages/OneWorkspace.module.css');t=p.read_text(encoding='utf-8').replace('webpoint-one-page','webpoint-lms-page');Path('src/screen/Pages/LmsWorkspace.module.css').write_text(t,encoding='utf-8')
p=Path('src/screen/Pages/WebpointOne.module.css');t=p.read_text(encoding='utf-8').replace('webpoint-one-page','webpoint-lms-page').replace('data-one-page','data-lms-page');Path('src/screen/Pages/WebpointLMS.module.css').write_text(t,encoding='utf-8')
assets={'home-light':'f7abfd70-b92a-431a-a208-194158d1572f','lessons':'ddecafc8-616c-4371-bb72-283b651859b2','practice':'8413aa47-a0a7-4dff-b59e-3573e940b1e5','tutes':'ad8587a1-3581-49cc-8605-86733a140775','game':'33f43a6c-3293-4695-9a9a-b8542eb551cd','tutor':'26283ced-428a-4f9f-a81f-6cffd667d25f','messages':'250a959d-21c3-4ccc-9daa-862a934bbf82','messages-wide':'0eeb866b-ebf8-4a05-9050-f59d2108643c','progress':'c311c5e3-e254-4708-a669-1d630b48e7df','progress-details':'30835c60-cc01-4090-a37b-f7836f5c2e0e','home-dark':'b02aaded-c85a-4141-af0f-2747fbc5edfc'}
out=Path('public/images/webpoint-lms');out.mkdir(parents=True,exist_ok=True)
for name,uid in assets.items():shutil.copyfile(Path('C:/Users/HP/AppData/Local/Temp')/f'codex-clipboard-{uid}.png',out/f'{name}.png')
