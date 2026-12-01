from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from pypdf import PdfReader
import pypdfium2 as pdfium

path=Path('public/documents/lms-sample-circles-worksheet.pdf')
path.parent.mkdir(parents=True,exist_ok=True)
c=canvas.Canvas(str(path),pagesize=A4)
c.setTitle('Webpoint LMS - Sample circles worksheet')
c.setAuthor('WebPoint.lk')
c.setFillColor(HexColor('#17294c')); c.rect(0,715,595,127,fill=1,stroke=0)
c.setFillColor(HexColor('#ffdc79'));c.setFont('Helvetica-Bold',12);c.drawString(42,798,'WEBPOINT LMS / INTERACTIVE PREVIEW')
c.setFillColor(HexColor('#ffffff'));c.setFont('Helvetica-Bold',25);c.drawString(42,755,'Circles: a little practice')
c.setFillColor(HexColor('#17294c'));c.setFont('Helvetica',12);c.drawString(42,680,'Sample worksheet - selected Grade 6 mathematics examples')
c.setFont('Helvetica',14)
questions=[('1. A circle has a radius of 4 cm. What is its diameter?',626),('2. A circle has a diameter of 12 cm. What is its radius?',524),('3. Explain the difference between a radius and a diameter.',422)]
for text,y in questions:
    c.drawString(42,y,text)
    c.setStrokeColor(HexColor('#ced8ea'))
    for offset in [28,52]:c.line(42,y-offset,550,y-offset)
c.setFillColor(HexColor('#fff2c8'));c.rect(32,139,531,140,fill=1,stroke=0)
c.setFillColor(HexColor('#17294c'));c.setFont('Helvetica-Bold',15);c.drawString(45,252,'Answer guide')
c.setFont('Helvetica',13)
for text,y in [('1. Diameter = 2 x radius = 8 cm.',226),('2. Radius = diameter / 2 = 6 cm.',202),('3. A radius joins the centre to the circle.',178),('   A diameter passes through the centre and is twice the radius.',158)]:c.drawString(45,y,text)
c.setFont('Helvetica',10);c.setFillColor(HexColor('#475c7b'))
c.drawString(42,83,'Illustrative demo material, not an official curriculum resource.')
c.drawString(42,65,'No student data, submission or teacher connection is included.')
c.drawRightString(550,38,'WebPoint.lk | Sample document | 1 / 1')
c.save()
assert len(PdfReader(path).pages)==1
assert 'Answer guide' in PdfReader(path).pages[0].extract_text()
Path('tmp/lms-qa').mkdir(parents=True,exist_ok=True)
doc=pdfium.PdfDocument(path)
doc[0].render(scale=1).to_pil().save('tmp/lms-qa/sample-worksheet.png')
print('Sample PDF verified: 1 page, exercises and answer guide present.')
