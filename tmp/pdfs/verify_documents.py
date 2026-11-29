from pathlib import Path
import pypdfium2 as pdfium
from pypdf import PdfReader
from PIL import Image, ImageOps, ImageDraw

images = []
for path in Path('public/documents').glob('*.pdf'):
    document = pdfium.PdfDocument(path)
    reader = PdfReader(path)
    assert len(document) == len(reader.pages)
    assert all(page.extract_text().strip() for page in reader.pages)
    print(path.name, len(document), 'pages; all pages contain text')
    for index in range(len(document)):
        image = document[index].render(scale=.4).to_pil().convert('RGB')
        images.append((path.stem, index, image))
        if index == 0:
            image.save(path.with_suffix('.jpg'), quality=88)

canvas = Image.new('RGB', (1200, ((len(images)+3)//4)*210), '#ddd')
draw = ImageDraw.Draw(canvas)
for n, (name, index, image) in enumerate(images):
    x, y = (n%4)*300, (n//4)*210
    canvas.paste(ImageOps.contain(image, (290,175)), (x,y))
    draw.text((x+4,y+177), f'{name} {index+1}', fill='black')
canvas.save('tmp/pdfs/pdf-contact-sheet.png')
