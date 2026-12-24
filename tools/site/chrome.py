#!/usr/bin/env python3
"""TheDayZero · one header, one footer, one head block for every page.

Run from the repo root after changing the header, footer or icons:

    python3 tools/site/chrome.py

It rewrites the blocks between <!--tdz:head-->, <!--tdz:nav--> and <!--tdz:foot-->
markers in each page (adding them the first time). Safe to run again and again.
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]

# page -> (skin, show shared header + footer, header button)
PAGES = {
    'index.html':                         (None,   True,  'coach'),
    'weekend-founder/index.html':         (None,   True,  'one'),
    'weekend-founder/book/index.html':    ('book', True,  'wa'),
    'weekend-founder/live/booked/index.html': ('book', True, 'wapay'),
    'weekend-founder/free-website/index.html': ('tool', True, 'coach'),
    'weekend-founder/read/index.html':    ('read', False, None),
    'about/index.html':                   (None,   True,  'coach'),
    'noor/index.html':                    (None,   True,  'coach'),
    'privacy.html':                       ('legal', True, 'coach'),
    'terms.html':                         ('legal', True, 'coach'),
    'thank-you.html':                     (None,   False, None),
}

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..600'
         '&family=Inter:wght@300..700&display=swap">')

HEAD = '''<!--tdz:head-->
<script>document.documentElement.classList.add('js')</script>
<link rel="icon" href="/assets/brand/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/brand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#FFFFFF">
{fonts}
<link rel="stylesheet" href="/assets/tdz.css?v=10">
<script src="/assets/tdz.js?v=12"></script>
<script src="/assets/tdz-voice.js?v=8" defer></script>
<!--/tdz:head-->'''

CTA = {
    'coach':    ('/#slots', 'Book 1:1', 'nav_coach'),
    'one':      ('#slots', 'Book 1:1', 'nav_1on1'),
    'wa':       ('https://wa.me/919629843122?text=Hi%20Noor%2C%20I%20need%20help%20booking%20my%201%3A1%20sessions', 'Help on WhatsApp', 'nav_wa'),
    'wapay':    ('https://wa.me/919629843122?text=Hi%20Noor%2C%20I%20need%20help%20with%20a%20payment', 'Help on WhatsApp', 'nav_wa'),
}

LINKS = [('/', 'Home'), ('/#sessions', 'The four sessions'), ('/#work', 'Work'), ('/#slots', 'Open slots'), ('/about/', 'About'), ('/about/#contact', 'Contact')]

LINKS = [('/', 'Home'), ('/#sessions', 'The four sessions'), ('/#work', 'Work'), ('/#slots', 'Open slots'), ('/about/', 'About'), ('/about/#contact', 'Contact')]

def nav(cta):
    href, label, key = CTA[cta]
    ext = ' target="_blank" rel="noopener"' if href.startswith('https://wa.me') else ''
    links = '\n'.join(f'      <a href="{h}">{t}</a>' for h, t in LINKS)
    sheet = '\n'.join(f'  <a href="{h}">{t}</a>' for h, t in LINKS)
    return f'''<!--tdz:nav-->
<header class="tdz-nav" id="tdzNav">
  <div class="tdz-w">
    <a class="tdz-brand" href="/" aria-label="TheDayZero home">TheDayZero<i aria-hidden="true"></i></a>
    <nav class="tdz-links" aria-label="Main">
{links}
    </nav>
    <div class="tdz-end">
      <a class="tdz-btn tdz-desk" href="{href}" data-cta="{key}"{ext}>{label}</a>
      <button class="tdz-menu" id="tdzMenu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="tdzSheet"><span></span></button>
    </div>
  </div>
</header>
<div class="tdz-sheet" id="tdzSheet">
{sheet}
  <a class="tdz-btn" href="{href}" data-cta="{key}_menu"{ext}>{label}</a>
</div>
<!--/tdz:nav-->'''

FOOT = '''<!--tdz:foot-->
<footer class="tdz-foot">
  <div class="tdz-w">
    <div class="tdz-foot-top">
      <div>
        <a class="tdz-brand" href="/" aria-label="TheDayZero home">TheDayZero<i aria-hidden="true"></i></a>
        <p class="tdz-foot-pitch">One to one AI coaching with Noor Mohammed J. Live on Google Meet, every weekend, from Coimbatore to anywhere.</p>
        <p class="tdz-foot-pitch">Training for a college, company or NGO? <a href="/about/#contact" data-cta="foot_b2b">Write to Noor</a>.</p>
      </div>
      <div>
        <h3>Coaching</h3>
        <ul>
          <li><a href="/weekend-founder/">One to one</a></li>
          <li><a href="/#sessions">The four sessions</a></li>
          <li><a href="/#slots">Open slots</a></li>
          <li><a href="/about/">About</a></li>
        </ul>
      </div>
      <div>
        <h3>Say hello</h3>
        <ul>
          <li><a href="https://wa.me/919629843122?text=Hi%20Noor%2C%20I%20saw%20thedayzero.in" target="_blank" rel="noopener" data-cta="foot_wa">WhatsApp</a></li>
          <li><a href="/about/#contact" data-cta="foot_email">Email</a></li>
          <li><a href="https://www.instagram.com/thedayzero.in/" target="_blank" rel="noopener">Instagram</a></li>
          <li><a href="/privacy.html">Privacy</a></li>
          <li><a href="/terms.html">Terms</a></li>
        </ul>
      </div>
    </div>
    <div class="tdz-foot-bottom">
      <span>© 2026 TheDayZero, Coimbatore, India</span>
      <span class="tdz-cur" data-keep-inr>Prices in Indian rupees (₹)</span>
    </div>
  </div>
</footer>
<!--/tdz:foot-->'''

def put(html, tag, block, where):
    rx = re.compile(r'<!--tdz:%s-->.*?<!--/tdz:%s-->\n?' % (tag, tag), re.S)
    if rx.search(html):
        return rx.sub(lambda m: block + '\n', html, count=1)
    return where(html, block)

def before_head_end(html, block):
    i = html.lower().rfind('</head>')
    return html[:i] + block + '\n' + html[i:]

def after_body(html, block):
    m = re.search(r'<body[^>]*>\s*(<!-- Google Tag Manager \(noscript\) -->.*?<!-- End Google Tag Manager \(noscript\) -->\s*|<noscript><iframe[^<]*</iframe></noscript>\s*)?', html, re.S | re.I)
    return html[:m.end()] + block + '\n' + html[m.end():]

def before_body_end(html, block):
    i = html.lower().rfind('</body>')
    return html[:i] + block + '\n' + html[i:]

for rel, (skin, chrome, cta) in PAGES.items():
    p = ROOT / rel
    html = p.read_text(encoding='utf-8')
    # old icon / theme lines: the head block carries the new ones
    html = re.sub(r'[ \t]*<link rel="(?:icon|apple-touch-icon|shortcut icon)"[^>]*>\n?', '', html)
    html = re.sub(r'[ \t]*<meta name="theme-color"[^>]*>\n?', '', html)
    if skin:
        html = re.sub(r'<html([^>]*?)(\sdata-skin="[^"]*")?>', lambda m: '<html%s data-skin="%s">' % (m.group(1), skin), html, count=1)
    # old webfont links: the head block carries the current pair
    pre, sep, post = html.partition('<!--tdz:head-->')
    pre = re.sub(r'[ \t]*<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?', '', pre)
    html = pre + sep + post
    html = put(html, 'head', HEAD.format(fonts=FONTS), before_head_end)
    if chrome:
        html = put(html, 'nav', nav(cta), after_body)
        html = put(html, 'foot', FOOT, before_body_end)
    p.write_text(html, encoding='utf-8')
    print('ok', rel)
