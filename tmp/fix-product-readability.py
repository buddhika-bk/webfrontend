from pathlib import Path
import re
for name, product, file, pages, size in [('MintPOS','Mint POS','mint-pos-system-guide',14,'2.0 MB'),('SalonFlow','SalonFlow','salonflow-system-guide',13,'1.4 MB')]:
    p=Path('src/screen/Pages')/(name+'.jsx')
    text=p.read_text(encoding='utf-8-sig')
    text=text.replace("import MintGlassBackground from './MintGlassBackground';", "import MintGlassBackground from './MintGlassBackground';\nimport ProductDocument from '../../components/ProductDocument';")
    text=re.sub(r'<div className=\{s.previewCaption\}>.*?</div></section>', '</section>', text, count=1)
    marker='<section className={s.industryStrip}'
    text=text.replace(marker, f'<ProductDocument product="{product}" file="{file}" pages={{{pages}}} size="{size}"/>\n      '+marker, 1)
    if name=='MintPOS':
        text=text.replace('<a href="#faq">', '<a href="#system-document">Document</a><a href="#faq">',1)
    else:
        text=text.replace('<a href="#faq">', '<a href="#system-document">Document</a><a href="#faq">',1)
    p.write_text(text,encoding='utf-8')

# Darken secondary copy, retaining the existing light glass surfaces and product accents.
for name, root, muted, accent in [('MintPOS','mint-pos-page','#345c48','#24523d'),('SalonFlow','salonflow-page','#674634','#793a20')]:
    p=Path('src/screen/Pages')/(name+'.module.css')
    text=p.read_text(encoding='utf-8')
    text+='\n/* Readable secondary text on light glass, including moving background areas. */\n'
    groups=['.heroCopy>p','.sectionHeading>p','.centerHeading>p','.featureCard>p','.plan>p','.planFeatures li','.trialCopy>p','.step p','.faqList details p','.faqIntro p','.cloudBanner p']
    text+=','.join(f'.page:global(#{root}) {v}' for v in groups)+f' {{ color:{muted}!important; font-size:16px; line-height:1.75; }}\n'
    groups=['.eyebrow','.kicker','.lightKicker','.stepsLabel','.heroNotes','.sceneCoordinate','.sceneBottom','.sceneTag>span','.industryStrip','.industryStrip>span:first-child','.featureCard>small','.featureTop>span:last-child','.planTop','.planFeatures>span','.planAudience','.billingNote','.pricingFootnote','.trialMeta','.closing>span','.footer>div>p','.footerBottom','.byline']
    text+=','.join(f'.page:global(#{root}) {v}' for v in groups)+f' {{ color:{muted}!important; font-size:13px; line-height:1.6; }}\n'
    groups=['.nav a','.mobileNav a','.secondary','.footerLinks a','.footerBrand','.faqIntro a','.closing a','.cloudBanner a','.trialEmail','.motionButton']
    text+=','.join(f'.page:global(#{root}) {v}' for v in groups)+f' {{ color:{accent}!important; font-size:14px; }}\n'
    text+=f'.page:global(#{root}) .originalLogo>span {{ font-size:11px; line-height:1.4; white-space:normal; padding:8px 10px; color:{muted}!important; }}\n'
    text+=f'.page:global(#{root}) .navInner {{ gap:22px; }} .page:global(#{root}) .nav {{ gap:20px; }}\n'
    p.write_text(text,encoding='utf-8')

for name, root, muted, accent in [('MintWorkspace','mint-pos-page','#345c48','#24523d'),('SalonFlowWorkspace','salonflow-page','#674634','#793a20')]:
    p=Path('src/screen/Pages')/(name+'.module.css')
    text=p.read_text(encoding='utf-8')
    text+=f'\n:global(#{root}) .caption {{ display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px 24px; margin:18px 0 0; padding:15px 18px; min-height:64px; background:#fffffff0!important; border:1px solid #ffffff!important; border-radius:12px; color:{muted}!important; font-size:14px; line-height:1.6; }}\n'
    text+=f':global(#{root}) .caption>span {{ flex:1 1 260px; min-width:0; }} :global(#{root}) .caption button {{ color:{accent}!important; padding:8px 12px; font-size:14px; flex-shrink:0; white-space:nowrap; border:1px solid currentColor!important; border-radius:7px; min-height:40px; }}\n'
    text+=f':global(#{root}) .previewLabel,:global(#{root}) .previewHeading small {{ color:{muted}!important; font-size:13px; }}\n'
    text+=f'@media(max-width:760px) {{ :global(#{root}) .caption {{ align-items:start; }} :global(#{root}) .caption>span {{ flex-basis:auto; }} }}\n'
    p.write_text(text,encoding='utf-8')
