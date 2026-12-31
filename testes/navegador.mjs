// Uso de vários dias, sem internet, num iPhone simulado. node testes/navegador.mjs [pasta das capturas]
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import assert from 'assert';import {fileURLToPath} from 'url';
const {chromium,devices}=createRequire(process.env.PW||import.meta.url)('playwright');
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),OUT=process.argv[2],T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.ics':'text/calendar','.webmanifest':'application/manifest+json'};
let ligado=true;const srv=http.createServer((q,s)=>{if(!ligado)return q.socket.destroy();let p=decodeURIComponent(q.url.split('?')[0]).replace(/^\/pavio/,'');if(p=='/')p='/index.html';const f=path.join(R,p);if(!f.startsWith(R)||!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});s.end(fs.readFileSync(f))}).listen(0);
const URL_=`http://localhost:${srv.address().port}/pavio/`,b=await chromium.launch(),{defaultBrowserType,...ip}=devices['iPhone 15'];
const cx=await b.newContext({...ip,locale:'pt-BR',timezoneId:'America/Sao_Paulo',acceptDownloads:true}),p=await cx.newPage(),erros=[];p.on('pageerror',e=>erros.push(e.message));p.on('console',m=>m.type()=='error'&&erros.push(m.text()));
let n=0;const foto=async k=>{if(OUT){await p.waitForTimeout(900);await p.screenshot({path:`${OUT}/${String(++n).padStart(2,'0')}-${k}.png`})}};
const tx=()=>p.locator('#tela').innerText(),est=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pavio-v1'))),cl=s=>p.locator(s).first().click();
const lerDia=async()=>{await cl('[data-ler]');await p.waitForSelector('.txt');await cl('[data-a=li]');await cl('[data-a=pular]');await cl('[data-ir=hoje]')};
await p.clock.install({time:new Date('2027-01-01T08:00:00-03:00')});
await p.goto(URL_);assert.match(await tx(),/tela inicial/);await foto('instalar');
await cl('[data-a=aqui]');assert.match(await tx(),/Eu sou o Pavio/);await cl('[data-a=av]');await foto('plano');await cl('[data-plano=JOAO]');await cl('[data-a=av]');await cl('[data-a=av]');await p.fill('#nome','Teste');await cl('[data-a=comecar]');
await p.waitForSelector('.txt');assert.match(await tx(),/João 1/);await cl('[data-v="JHN.1.5"]');await foto('leitura');
// fechar no meio e reabrir: volta para o mesmo trecho e ponto
await p.evaluate(()=>{const e=document.querySelector('#tela');e.scrollTop=(e.scrollHeight-e.clientHeight)*.5});await new Promise(r=>setTimeout(r,300));await p.clock.runFor(1000);await p.reload();await p.waitForSelector('.txt');await p.waitForTimeout(400);{const r=await p.evaluate(()=>{const e=document.querySelector('#tela');return[e.scrollTop/(e.scrollHeight-e.clientHeight),JSON.parse(localStorage.getItem('pavio-v1')).lendo.p]});assert(Math.abs(r[0]-.5)<.05,'não voltou ao ponto '+r)}
await cl('[data-a=li]');await p.fill('#conta','A luz brilha <b>nas trevas</b>');await cl('[data-a=guardar]');await foto('festa');await cl('[data-ir=hoje]');assert.match(await tx(),/1 dia aceso/);await foto('hoje-lido');
// sem internet daqui em diante
await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>navigator.serviceWorker.controller);ligado=false;srv.closeAllConnections();
await p.reload();await p.waitForSelector('#abas .on');assert.match(await tx(),/1 dia aceso/);
for(const d of['02','03']){await p.clock.setFixedTime(new Date(`2027-01-${d}T08:00:00-03:00`));await p.reload();await p.waitForSelector('[data-ler]');await lerDia()}
assert.equal(Object.keys((await est()).dias).length,3);
// o app fica aberto e o dia vira
await p.clock.setFixedTime(new Date('2027-01-04T08:00:00-03:00'));await p.evaluate(()=>dispatchEvent(new Event('visibilitychange')));assert.match(await tx(),/Acender hoje/);await foto('hoje');
// falta: o azeite segura dois dias, no terceiro vira brasa, e ler reacende
await p.clock.setFixedTime(new Date('2027-01-06T08:00:00-03:00'));await p.reload();await p.waitForSelector('[data-ler]');assert.doesNotMatch(await tx(),/brasa/);
await p.clock.setFixedTime(new Date('2027-01-07T08:00:00-03:00'));await p.reload();await p.waitForSelector('[data-ler]');assert.match(await tx(),/Virei brasa/);await foto('brasa');await cl('[data-ler]');await p.waitForSelector('.txt');await cl('[data-a=li]');await cl('[data-a=pular]');assert.match(await tx(),/Reacendeu/);await cl('[data-ir=cidade]');await foto('cidade');
// leitura solta, busca, diário
await cl('#abas [data-ir=biblia]');await foto('biblia');await p.fill('#busca','joao 3');await p.waitForSelector('[data-cap="JHN.3"]');await p.fill('#busca','esperança');await p.waitForSelector('[data-ver]',{timeout:15000});await foto('busca');await cl('[data-ver]');await p.waitForSelector('.txt');await cl('.barra [data-ir]');assert.equal((await est()).lendo,null);
await p.fill('#busca','judas');await cl('[data-livro=JUD]');await cl('[data-cap="JUD.1"]');await p.waitForSelector('.txt');await cl('[data-a=li]');await cl('[data-a=pular]');assert((await est()).lidos['JUD.1']);await cl('[data-ir=hoje]');
await cl('#abas [data-ir=diario]');await p.waitForFunction(()=>document.querySelector('.vers').textContent.includes('trevas'));assert.match(await tx(),/<b>nas trevas<\/b>/);await foto('diario');await cl('[data-nota]');await p.fill('#nt','Editado');await cl('[data-a=notaok]');assert.match(await tx(),/Editado/);
// eu, lembrete, retrospectiva, cópia
await cl('#abas [data-ir=eu]');await foto('eu');await cl('[data-ir=retro]');await foto('retro');
const baixa=async a=>{const[d]=await Promise.all([p.waitForEvent('download'),a()]);return d.path()};await p.evaluate(()=>{navigator.share=undefined});
const png=await baixa(()=>cl('[data-a=imagem]'));if(OUT)fs.copyFileSync(png,OUT+'/99-imagem.png');assert.equal(fs.readFileSync(png).readUInt32BE(16),1080);
await cl('[data-ir=eu]');await cl('[data-f=copia]');const cop=await baixa(()=>cl('[data-a=exportar]')),antes=await est();fs.copyFileSync(cop,'/tmp/copia-pavio.json');assert((await est()).copia);
await cl('[data-f=lembrete]');await foto('lembrete');assert.equal(await p.inputValue('#hl'),'07:30');
ligado=true;await p.click('[data-a=lembrar]');assert.equal((await est()).lembrete,'07:30');await foto('lembrete2');const ics=await (await fetch(URL_+'lembretes/0730.ics')).text();assert.match(ics,/DTSTART:20270101T073000\r\n/);
// aparelho novo: traz a cópia
const c2=await b.newContext({...ip,locale:'pt-BR'}),q=await c2.newPage();q.on('pageerror',e=>erros.push(e.message));await q.goto(URL_);await q.click('[data-a=aqui]');
fs.writeFileSync('/tmp/ruim.json','{"v":1,"dias":{"<img>":{}}}');let [fc]=await Promise.all([q.waitForEvent('filechooser'),q.click('[data-a=importar]')]);await fc.setFiles('/tmp/ruim.json');await q.waitForSelector('text=não serve');await q.click('[data-a=fecha]');
[fc]=await Promise.all([q.waitForEvent('filechooser'),q.click('[data-a=importar]')]);await fc.setFiles('/tmp/copia-pavio.json');await q.click('[data-a=trazer]');const dep=await q.evaluate(()=>JSON.parse(localStorage.getItem('pavio-v1')));assert.deepEqual(dep.lidos,antes.lidos);assert.deepEqual(dep.dias,antes.dias);
// plano terminado segue para o resto da Bíblia
await q.evaluate(()=>{const s=JSON.parse(localStorage.getItem('pavio-v1'));for(const[,cs]of BAIRROS.slice(4))for(const c of cs)for(let i=1;i<=c[2];i++)s.lidos[c[0]+'.'+i]='2027-01-08';localStorage.setItem('pavio-v1',JSON.stringify(s))});await q.reload();await q.waitForSelector('[data-ler]');assert.match(await q.locator('#tela').innerText(),/Gênesis 1/);
// iPhone pequeno e computador: nada escapa da largura
const c3=await b.newContext({viewport:{width:320,height:568},storageState:await c2.storageState()}),w=await c3.newPage();await w.goto(URL_);for(const a of['hoje','cidade','biblia','diario','eu']){await w.waitForSelector('#abas .on');await w.click(`#abas [data-ir=${a}]`);assert(await w.evaluate(()=>document.querySelector('#tela').scrollWidth<=320),'largura '+a)}
if(OUT){await w.setViewportSize({width:1300,height:850});await w.click('#abas [data-ir=hoje]');await w.waitForTimeout(500);await w.screenshot({path:OUT+'/98-pc.png'})}
assert.deepEqual(erros.filter(e=>!/ERR_|Failed to load/.test(e)),[]);console.log('tudo certo');await b.close();srv.close();srv.closeAllConnections();process.exit(0);
