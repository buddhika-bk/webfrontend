"""Point product-page 'Try' and 'Choose plan' buttons to the on-site checkout (/order)."""
import re

def sub_once(s, pat, rep, label, flags=0):
    new, n = re.subn(pat, rep, s, count=1, flags=flags)
    assert n == 1, f'{label}: {n} matches'
    return new

# ── Mint POS ──
p = 'src/screen/Pages/MintPOS.jsx'
s = open(p, encoding='utf-8').read()
s = sub_once(s, r'<a className=\{s\.navCta\} href=\{tryUrl\} target="_blank" rel="noopener noreferrer">Try Mint POS <FiArrowUpRight /></a>',
             '<Link className={s.navCta} to="/order?product=mint-pos">Try Mint POS free <FiArrowUpRight /></Link>', 'mint nav')
s = sub_once(s, r'<a className=\{s\.primary\} href=\{tryUrl\} target="_blank" rel="noopener noreferrer">Try Mint POS <FiArrowUpRight /></a>',
             '<Link className={s.primary} to="/order?product=mint-pos">Start 14-day free trial <FiArrowUpRight /></Link>', 'mint hero')
s = sub_once(s, r'<a href=\{enquiryUrl\(`Mint POS — \$\{plan\.name\} \$\{billing\} subscription`.*?className=\{plan\.featured \? s\.primary : s\.planButton\}>Choose \{plan\.name\} <FiArrowUpRight /></a>',
             '<Link to={`/order?product=mint-pos&plan=${plan.name}`} className={plan.featured ? s.primary : s.planButton}>Start free trial · {plan.name} <FiArrowUpRight /></Link>', 'mint plans', re.S)
s = sub_once(s, r'(<h2>Make every workday work better\.</h2>)<a href=\{tryUrl\} target="_blank" rel="noopener noreferrer">Let’s get started <FiArrowUpRight /></a>',
             r'\1<Link to="/order?product=mint-pos">Start your free trial <FiArrowUpRight /></Link>', 'mint closing')
open(p, 'w', encoding='utf-8').write(s)

# ── SalonFlow ──
p = 'src/screen/Pages/SalonFlow.jsx'
s = open(p, encoding='utf-8').read()
s = sub_once(s, r'<a className=\{s\.navCta\} href=\{demoUrl\} target="_blank" rel="noopener noreferrer">Try SalonFlow<FiArrowUpRight/></a>',
             '<Link className={s.navCta} to="/order?product=salonflow">Try SalonFlow free<FiArrowUpRight/></Link>', 'salon nav')
s = sub_once(s, r'<a className=\{s\.primary\} href=\{demoUrl\} target="_blank" rel="noopener noreferrer">Try SalonFlow<FiArrowUpRight/></a>',
             '<Link className={s.primary} to="/order?product=salonflow">Start 14-day free trial<FiArrowUpRight/></Link>', 'salon hero')
s = sub_once(s, r'<a className=\{plan\.featured\?s\.primary:s\.planButton\} href=\{whatsappUrl\(.*?\)\} target="_blank" rel="noopener noreferrer">Choose \{plan\.name\}<FiArrowUpRight/></a>',
             '<Link className={plan.featured?s.primary:s.planButton} to={`/order?product=salonflow&plan=${plan.name}`}>Start free trial · {plan.name}<FiArrowUpRight/></Link>', 'salon plans', re.S)
s = sub_once(s, r'(<h2>Make space for your best work\.</h2>)<a href=\{demoUrl\} target="_blank" rel="noopener noreferrer">Let’s get started<FiArrowUpRight/></a>',
             r'\1<Link to="/order?product=salonflow">Start your free trial<FiArrowUpRight/></Link>', 'salon closing')
open(p, 'w', encoding='utf-8').write(s)

# ── RestoMaster ──
p = 'src/screen/Pages/RestoMaster.jsx'
s = open(p, encoding='utf-8').read()
s = sub_once(s, r'<a className=\{s\.navCta\} href=\{demoUrl\} target="_blank" rel="noopener noreferrer">\s*Try RestoMaster\s*<FiArrowUpRight />\s*</a>',
             '<Link className={s.navCta} to="/order?product=restomaster">\n            Try RestoMaster free\n            <FiArrowUpRight />\n          </Link>', 'resto nav')
s = sub_once(s, r'<a className=\{s\.primary\} href=\{demoUrl\} target="_blank" rel="noopener noreferrer">\s*Try RestoMaster\s*<FiArrowUpRight />\s*</a>',
             '<Link className={s.primary} to="/order?product=restomaster">\n                  Start 14-day free trial\n                  <FiArrowUpRight />\n                </Link>', 'resto hero')
s = sub_once(s, r'<a\s+className=\{plan\.featured \? s\.primary : s\.planButton\}\s+href=\{whatsappUrl\(.*?\)\}\s+target="_blank"\s+rel="noopener noreferrer"\s*>\s*Choose \{plan\.name\}\s*<FiArrowUpRight />\s*</a>',
             '<Link\n                    className={plan.featured ? s.primary : s.planButton}\n                    to={`/order?product=restomaster&plan=${plan.name}&billing=${billing}`}\n                  >\n                    Start free trial · {plan.name}\n                    <FiArrowUpRight />\n                  </Link>', 'resto plans', re.S)
s = sub_once(s, r'(<h2>Make every service run smoother\.</h2>\s*)<a href=\{demoUrl\} target="_blank" rel="noopener noreferrer">\s*Let’s get started\s*<FiArrowUpRight />\s*</a>',
             r'\1<Link to="/order?product=restomaster">\n            Start your free trial\n            <FiArrowUpRight />\n          </Link>', 'resto closing')
open(p, 'w', encoding='utf-8').write(s)

# ── FeaturedSystems: ERP / LMS go to checkout ──
p = 'src/components/FeaturedSystems.jsx'
s = open(p, encoding='utf-8').read()
assert s.count("href:'/contact',cta:'Book a demo'") == 2
s = s.replace("name:'Webpoint One',type:'ERP · BUSINESS SUITE'", "name:'Webpoint One',type:'ERP · BUSINESS SUITE'")
s = s.replace("image:'/images/showcase/erp.webp',href:'/contact',cta:'Book a demo'", "image:'/images/showcase/erp.webp',href:'/order?product=webpoint-one',cta:'Start free trial'")
s = s.replace("image:'/images/showcase/lms.webp',href:'/contact',cta:'Book a demo'", "image:'/images/showcase/lms.webp',href:'/order?product=webpoint-lms',cta:'Start free trial'")
open(p, 'w', encoding='utf-8').write(s)

# ── route ──
p = 'src/App.jsx'
s = open(p, encoding='utf-8').read()
s = s.replace("import RestoMaster from './screen/Pages/RestoMaster';", "import RestoMaster from './screen/Pages/RestoMaster';\nimport OrderCheckout from './screen/Pages/order/OrderCheckout';", 1)
m = re.search(r'\n(\s*)<Route\s*\n\s*path="/contact"', s)
assert m
ind = m.group(1)
s = s[:m.start()] + f'\n{ind}<Route\n{ind}  path="/order"\n{ind}  element={{<OrderCheckout />}}\n{ind}/>\n' + s[m.start():]
open(p, 'w', encoding='utf-8').write(s)
print('patched')
