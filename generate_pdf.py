from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.units import mm

src = Path('EduSpace_Project_Report.md')
dst = Path('EduSpace_Project_Report.pdf')
text = src.read_text(encoding='utf-8')

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='CustomHeading1', fontSize=18, leading=22, spaceAfter=10, spaceBefore=10, fontName='Helvetica-Bold'))
styles.add(ParagraphStyle(name='CustomHeading2', fontSize=14, leading=18, spaceAfter=8, spaceBefore=8, fontName='Helvetica-Bold'))
styles.add(ParagraphStyle(name='CustomBody', fontSize=10.5, leading=14, spaceAfter=6, fontName='Helvetica'))
styles.add(ParagraphStyle(name='CustomCode', fontName='Courier', fontSize=9, leading=12, spaceAfter=6, backColor='#f5f5f5'))
styles.add(ParagraphStyle(name='CustomBullet', fontSize=10.5, leading=14, leftIndent=12, bulletIndent=0, spaceAfter=4))

story = []
inside_code = False
for line in text.splitlines():
    if line.startswith('```'):
        inside_code = not inside_code
        continue
    if inside_code:
        story.append(Paragraph(line.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;'), styles['CustomCode']))
        continue

    if line.startswith('### '):
        story.append(Paragraph(line[4:], styles['CustomHeading2']))
    elif line.startswith('## '):
        story.append(Paragraph(line[3:], styles['CustomHeading1']))
    elif line.startswith('> '):
        story.append(Paragraph(line[2:], styles['CustomBody']))
    elif line.startswith('- '):
        story.append(Paragraph(line[2:], styles['CustomBullet'], bulletText='•'))
    elif line.startswith('|') and '---' in line:
        continue
    elif line.startswith('|'):
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        story.append(Paragraph('   '.join(cells), styles['CustomBody']))
    elif line.strip() == '':
        story.append(Spacer(1, 4 * mm))
    else:
        story.append(Paragraph(line.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;'), styles['CustomBody']))

SimpleDocTemplate(str(dst), pagesize=A4, rightMargin=20*mm, leftMargin=20*mm, topMargin=20*mm, bottomMargin=20*mm).build(story)
print(f'Generated PDF: {dst.resolve()}')
