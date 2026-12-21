import concurrent.futures
import html
import json
import pathlib
import re
import sys
import urllib.request
from html.parser import HTMLParser

root = pathlib.Path(__file__).parent
health = '--health' in sys.argv
if health:
    request = urllib.request.Request('https://www.calculator.net/fitness-and-health-calculator.html', headers={'User-Agent': 'Mozilla/5.0'})
    sitemap = urllib.request.urlopen(request, timeout=30).read().decode('utf-8')
    section = sitemap.split('<h1>')[1].split('id="right"')[0]
else:
    sitemap = (root / 'sitemap-reference.html').read_text(encoding='utf-8-sig')
    section = sitemap.split('<div id="sl1">')[1].split('<h3>')[0]
links = re.findall(r'<a href="([^"]+)">([^<]+)</a>', section)
if health:
    links = list(dict( (path, name) for path, name in links if path.endswith('-calculator.html') and path != '/fitness-and-health-calculator.html').items())
out = root / ('reference/health' if health else 'reference')
out.mkdir(exist_ok=True, parents=True)

class Inspect(HTMLParser):
    def __init__(self):
        super().__init__(); self.inputs=[]; self.text=[]; self.skip=0
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag in ('script','style'): self.skip+=1
        if tag in ('input','select','option'):
            self.inputs.append({k:v for k,v in a.items() if k in ('name','value','type','selected','id')})
    def handle_endtag(self,tag):
        if tag in ('script','style'): self.skip=max(0,self.skip-1)
    def handle_data(self,data):
        if not self.skip and data.strip(): self.text.append(data.strip())

def fetch(item):
    path, name=item; slug=path[1:-5]; dest=out/(slug+'.html')
    try:
        if not dest.exists():
            request=urllib.request.Request('https://www.calculator.net'+path,headers={'User-Agent':'Mozilla/5.0'})
            dest.write_bytes(urllib.request.urlopen(request, timeout=30).read())
        try:
            source=dest.read_text(encoding='utf-8')
        except UnicodeDecodeError:
            source=dest.read_text(encoding='cp1252')
        source=source.split('<h1>')[1].split('id="right"')[0]
        parser=Inspect(); parser.feed(source)
        return {'slug':slug,'name':html.unescape(name),'url':'https://www.calculator.net'+path,'fields':parser.inputs,'text':' | '.join(parser.text)}
    except Exception as e: return {'slug':slug,'name':name,'error':str(e)}

with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    results=list(pool.map(fetch,links))
(out/'inventory.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps([{'slug':r['slug'],'fields':len(r.get('fields',[])),'error':r.get('error')} for r in results],indent=2))
