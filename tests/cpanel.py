"""Verify the actual upload archive and run its PHP handler with a temporary hosting layout."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from urllib.parse import urlencode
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
        assert all(Path(n).suffix in ['', '.php', '.html', '.css', '.js', '.webp', '.svg', '.woff2', '.txt']
                   for n in archive.namelist())
        archive.extractall(site)
    assert {item.name for item in site.iterdir()} == {'index.html', 'inquiry.php', 'krinfud-assets'}
    html = (site / 'index.html').read_text()
    assert 'action="inquiry.php"' in html and 'budget' not in html.lower()
    assert all(value not in html for value in ['mailto:', 'tel:', 'hello@krinfud.example', '+251 900 000 000'])
    assert 'name="email"' in html and 'name="phone"' in html
    assets = site / 'krinfud-assets'
    for path in re.findall(r'(?:href|src|srcset|action)="([^"]+)"', html):
        if not path.startswith('#'):
            assert not path.startswith('/') and (site / path).is_file(), path
    for path in re.findall(r"url\(['\"]?([^'\")]+)", (assets/'styles.css').read_text()):
        assert not path.startswith('/') and (assets / path).is_file(), path
    private = home / 'krinfud-inquiries'

    def request(data, native=False, root=site, method='POST'):
        php = """
        $_SERVER['DOCUMENT_ROOT']=$argv[1];
        $_SERVER['REQUEST_METHOD']=$argv[2];
        $_SERVER['CONTENT_TYPE']=$argv[3];
        register_shutdown_function(fn()=>fwrite(STDERR, (string)http_response_code()));
        require 'inquiry.php';
        """
        content = 'application/x-www-form-urlencoded' if native else 'application/json'
        body = data if isinstance(data, str) else urlencode(data) if native else json.dumps(data)
        result = run(['php','-r',php,str(root),method,content],cwd=site,input=body,text=True,
                     capture_output=True,check=True)
        return int(result.stderr[-3:]),result.stdout if native else json.loads(result.stdout)

    assert request(example,method='GET')[0] == 405
    assert request('{')[0] == 400
    assert request('a'*33000)[0] == 413
    for field, val in [('name',' '),('email','x@'),('phone','abc'),('service','fake'),('message','short'),('company',[])]:
        status, response = request({**example,field:val})
        assert status == 422 and response['field'] == field, response
    assert not private.exists()
    assert request(example) == (201, {'saved':True})
    saved = list(private.glob('*.json'))
    assert len(saved)==1 and not list(public.rglob('*.json'))
    entry = json.loads(saved[0].read_text())
    assert entry['name']=='Sample Client' and entry['company']==example['company'] and 'budget' not in entry
    assert (saved[0].stat().st_mode & 0o077)==0
    status, receipt = request(example,native=True,root=public)
    assert status == 201 and 'received' in receipt
    assert 'href="krinfud-assets/styles.css"' in receipt
    for _ in range(8):
        assert request(example)[0] == 201
    assert request(example)[0] == 429
    private.rename(home / 'saved')
    private.touch()
    assert request(example)[0] == 503
    print('cPanel ZIP passed asset, PHP validation, submission, private storage, rate limit and storage failure checks.')
