from pathlib import Path
p=Path('src/screen/Pages/MintPOS.jsx');t=p.read_text();t=t.replace('<a href="#faq" onClick=', '<a href="#system-document" onClick={() => setMenu(false)}>Document</a><a href="#faq" onClick=',1).replace("['FAQs', '#faq']", "['Document', '#system-document'], ['FAQs', '#faq']");p.write_text(t)
p=Path('src/screen/Pages/SalonFlow.jsx');t=p.read_text().replace("['FAQs','#faq']", "['Document','#system-document'],['FAQs','#faq']");p.write_text(t)
