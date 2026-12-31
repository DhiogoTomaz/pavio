"""Gera o sw.js. Rode sempre que mudar qualquer arquivo do app: python3 ferramentas/gerar-sw.py"""
import glob,hashlib,json,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
arqs=sorted(['index.html','dados.js','base.js','desenho.js','telas.js','app.js','pavio.css','manifest.webmanifest']+[a.replace(os.sep,'/') for p in('img/*','texto/*','fontes/*','icones/*') for a in glob.glob(p)])
h=hashlib.sha256()
for a in arqs:h.update(a.encode()+open(a,'rb').read())
open('sw.js','w',newline='\n').write("""/* gerado por ferramentas/gerar-sw.py: não edite à mão */
const CACHE='pavio-%s',ARQS=%s;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./',...ARQS].map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('pavio-')&&k!=CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||u.pathname.endsWith('.ics'))return;
  e.respondWith(caches.open(CACHE).then(async c=>await c.match(e.request,{ignoreSearch:true})||(e.request.mode=='navigate'&&await c.match('./'))||fetch(e.request)))});
"""%(h.hexdigest()[:12],json.dumps(arqs)))
print(h.hexdigest()[:12],len(arqs))
