"""Verify the actual upload archive and run its PHP handler with a temporary hosting layout."""
from email import policy
from email.parser import BytesParser
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from urllib.parse import urlencode
from xml.etree import ElementTree
from zipfile import ZipFile
import json
import re

example = dict(name='  Sample Client  ', email='sample@example.org', phone='+251 900 000 000',
               company='ምሳሌ', service='web', message='Our new website brief.', budget='Discarded')
with TemporaryDirectory() as temp:
    home = Path(temp)
    public = home / 'public_html'
    site = public / 'studio'
    with ZipFile('dist/krinfud-cpanel.zip') as archive:
        assert not archive.testzip()
        assert all(Path(n).suffix in ['', '.php', '.html', '.css', '.js', '.webp', '.svg', '.png', '.ico', '.woff2', '.txt', '.jpg', '.xml']
                   for n in archive.namelist())
        for item in archive.infolist():
            if not item.is_dir():
                assert Path(item.filename).read_bytes() == archive.read(item), item.filename
        archive.extractall(site)
    assert {item.name for item in site.iterdir()} == {'index.html', 'inquiry.php', 'krinfud-assets', 'robots.txt', 'sitemap.xml', 'favicon.ico'}
    html = (site / 'index.html').read_text()
    assert 'rel="icon" href="krinfud-assets/favicon.png" type="image/png" sizes="192x192"' in html
    assert (site/'krinfud-assets/favicon.png').read_bytes() in (site/'favicon.ico').read_bytes()
    assert 'action="inquiry.php"' in html and 'budget' not in html.lower()
    assert 'hello@krinfud.example' not in html and '+251 900 000 000' not in html
    assert 'href="mailto:contact@krinfud.com">contact@krinfud.com' in html
    assert 'href="tel:+251932263940">+251 932 263 940' in html
    assert 'Tier Service' not in html
    assert 'krinfud production' not in html.lower() and 'krinfud-production.svg' not in html
    assert 'alt="Sabi Media Production"' in html
    portfolio = html.split('<section id="work"',1)[1].split('</section>',1)[0]
    assert 'Marketing projects' in portfolio and 'data-filter="advertising"' in portfolio
    assert not re.search(r'events|awards|adey|nubia',portfolio,re.I)
    assert not any(re.search(r'work-(awards|adey|zte)-',p.name) for p in (site/'krinfud-assets/images').iterdir())
    assert (site/'krinfud-assets/sabi-media-production.png').is_file()
    assert re.findall(r'<optgroup label="([^"]+)">', html) == ['360° Marketing', 'Digital Marketing']
    assert '<option value="ttl">TTL Marketing</option>' in html
    assert 'name="email"' in html and 'name="phone"' in html
    company_urls = {'https://events.kirunfud.com/', 'https://sabi.kirunfud.com/'}
    assert set(re.findall(r'<a href="(https://[^"]+)"', html)) == company_urls
    home_url = 'https://krinfud.com/'
    assert f'rel="canonical" href="{home_url}"' in html
    assert f'Sitemap: {home_url}sitemap.xml' in (site/'robots.txt').read_text()
    sitemap = ElementTree.parse(site/'sitemap.xml')
    assert [loc.text for loc in sitemap.findall('.//{*}loc')] == [home_url]
    meta = dict(re.findall(r'<meta (?:name|property)="([^"]+)" content="([^"]+)"',html))
    assert meta['og:url'] == home_url and 'max-image-preview:large' in meta['robots']
    assert meta['og:image'] == meta['twitter:image'] and meta['twitter:card'] == 'summary_large_image'
    assert meta['og:description'] == meta['description'] == meta['twitter:description']
    schema = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',html).group(1))
    nodes = {node['@type']:node for node in schema['@graph']}
    assert nodes['WebSite']['name'] == meta['og:site_name'] == 'Krinfud Digitals'
    assert nodes['Organization']['email'] == 'contact@krinfud.com'
    assert nodes['WebPage']['url'] == home_url
    for url in [meta['og:image'],nodes['Organization']['logo'],nodes['WebPage']['primaryImageOfPage']]:
        assert url.startswith(home_url) and (site/url[len(home_url):]).is_file(), url
    assets = site / 'krinfud-assets'
    assert meta['og:image'] == home_url + 'krinfud-assets/images/krinfud-logo.png'
    assert (assets/'images/krinfud-icon.png').read_bytes() == (assets/'images/krinfud-logo.png').read_bytes()
    assert (assets/'images/krinfud-digitals.jpg').is_file()
    for path in re.findall(r'(?:href|src|srcset|action)="([^"]+)"', html):
        if path not in (home_url, meta['og:image']) and path not in company_urls and not path.startswith(('#', 'mailto:', 'tel:')):
            assert not path.startswith('/') and (site / path).is_file(), path
    for path in re.findall(r"url\(['\"]?([^'\")]+)", (assets/'styles.css').read_text()):
        if path.startswith('#'):
            assert f'id="{path[1:]}"' in html, path
        else:
            assert not path.startswith('/') and (assets / path).is_file(), path
    private = home / 'krinfud-inquiries'

    # Capture PHP's output locally even if this machine has a working mail server.
    outbox = home / 'notification.eml'
    handler = site / 'inquiry.php'
    source = handler.read_text()
    def configure(recipient, sender):
        code = re.sub(r"const INQUIRY_TO = '.*?';", f"const INQUIRY_TO = '{recipient}';", source)
        handler.write_text(re.sub(r"const INQUIRY_FROM = [^;]*;", f"const INQUIRY_FROM = '{sender}';", code))

    def request(data, native=False, root=site, method='POST', mail_ok=True):
        php = """
        $_SERVER['DOCUMENT_ROOT']=$argv[1];
        $_SERVER['REQUEST_METHOD']=$argv[2];
        $_SERVER['CONTENT_TYPE']=$argv[3];
        register_shutdown_function(fn()=>fwrite(STDERR, (string)http_response_code()));
        require 'inquiry.php';
        """
        content = 'application/x-www-form-urlencoded' if native else 'application/json'
        body = data if isinstance(data, str) else urlencode(data) if native else json.dumps(data)
        transport = 'cat > ../../notification.eml' if mail_ok else '/bin/false'
        result = run(['php','-d','sendmail_path='+transport,'-r',php,str(root),method,content],cwd=site,input=body,text=True,
                     capture_output=True,check=True)
        return int(result.stderr[-3:]),result.stdout if native else json.loads(result.stdout)

    assert request(example,method='GET')[0] == 405
    assert request('{')[0] == 400
    assert request('a'*33000)[0] == 413
    for field, val in [('name',' '),('email','x@'),('phone','abc'),('service','fake'),('message','short'),('company',[])]:
        status, response = request({**example,field:val})
        assert status == 422 and response['field'] == field, response
    assert request({**example,'email':'sample@example.org\r\nBcc: test@example.org'})[0] == 422
    assert not private.exists() and not outbox.exists()
    assert request({**example,'to':'other@example.org'}) == (201, {'saved':True})
    notification = BytesParser(policy=policy.default).parsebytes(outbox.read_bytes())
    assert notification['To'] == 'contact@krinfud.com' and 'Bcc' not in notification
    assert notification['From'].addresses[0].addr_spec == 'contact@krinfud.com'
    assert notification['Reply-To'] == example['email']
    body = notification.get_content()
    for value in ['Sample Client', example['email'], example['phone'], example['company'],
                  'Web Design & Development', example['message']]:
        assert value in body, body
    saved = list(private.glob('*.json'))
    assert len(saved)==1 and not list(public.rglob('*.json'))
    entry = json.loads(saved[0].read_text())
    assert entry['name']=='Sample Client' and entry['company']==example['company'] and 'budget' not in entry
    assert (saved[0].stat().st_mode & 0o077)==0
    status, receipt = request({**example, 'service':'ttl'},native=True,root=public)
    assert status == 201 and 'received' in receipt
    assert 'href="krinfud-assets/styles.css"' in receipt
    assert 'TTL Marketing' in BytesParser(policy=policy.default).parsebytes(outbox.read_bytes()).get_content()
    assert request(example,mail_ok=False) == (201, {'saved':True})
    assert len(list(private.glob('*.mail-failed.json'))) == 1
    outbox.unlink()
    configure('', '')
    assert request(example) == (201, {'saved':True}) and not outbox.exists()
    assert len(list(private.glob('*.mail-failed.json'))) == 2
    configure('team@example.org', '')
    for _ in range(6):
        assert request(example)[0] == 201
    outbox.unlink()
    assert request(example)[0] == 429
    private.rename(home / 'saved')
    private.touch()
    assert request(example)[0] == 503
    assert not outbox.exists()
    print('cPanel ZIP passed search metadata, sitemap, asset, validation, storage, email, rate limit and failure checks.')
