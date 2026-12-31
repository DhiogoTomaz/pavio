"use strict";
/* ---- imagens, compartilhar, busca ---- */
async function carrega(u){const i=new Image();i.src=u;await i.decode();return i}
/* fundo comum das imagens de compartilhar */
async function fundo(m,y,mh){const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');await Promise.all([document.fonts.load('900 80px Nunito'),document.fonts.load('500 60px Literata')]);const fu=g.createLinearGradient(0,0,0,H);fu.addColorStop(0,'#0B1036');fu.addColorStop(1,'#2738B0');g.fillStyle=fu;g.fillRect(0,0,W,H);
  let r=11;for(let i=0;i<60;i++){r=(r*73+31)%997;g.fillStyle=`rgba(255,255,255,${.25+r%50/100})`;g.beginPath();g.arc(r*7%W,r*13%1000,1.5+r%3,0,7);g.fill()}
  const cy=y+mh*.45,lz=g.createRadialGradient(540,cy,0,540,cy,540);lz.addColorStop(0,'#FFB40070');lz.addColorStop(1,'#FFB40000');g.fillStyle=lz;g.fillRect(0,0,W,H);const im=await carrega('img/'+m+'.webp'),mw=mh*im.naturalWidth/im.naturalHeight;g.drawImage(im,540-mw/2,y,mw,mh);g.textAlign='center';
  const t=(s,y,z,cor,p=900,fo='Nunito, sans-serif')=>{g.font=`${p} ${z}px ${fo}`;g.fillStyle=cor;g.fillText(s,540,y,980)};t('Pavio',1800,64,'#fff');t('Um dia aceso de cada vez.',1856,36,'#DDE3FF',800);return{c,g,t}}
const blob=c=>new Promise(o=>c.toBlob(o,'image/png'));
async function imagemVerso(tx,ref){const{c,g,t}=await fundo('terno',230,430);let z=74,ln;const F='Literata, Georgia, serif';do{z-=2;g.font=`500 ${z}px ${F}`;ln=[''];for(const w of ('“'+tx+'”').split(' ')){const n=(ln.at(-1)+' '+w).trim();if(g.measureText(n).width>900)ln.push(w);else ln[ln.length-1]=n}}while(ln.length*z*1.42>760&&z>34);let y=800+(760-ln.length*z*1.42)/2;for(const l of ln){t(l,y+z,z,'#fff',500,F);y+=z*1.42}t(ref,Math.min(y+110,1690),48,'#FFC53D');return blob(c)}
async function imagem(){const x=resumo(),{c,g,t}=await fundo('radiante',150,560);
  t(f(x.dias),975,260,'#FFC53D');t(x.dias==1?'dia aceso':'dias acesos',1062,76,'#fff');t(`${pl(x.jan,'janela acesa','janelas acesas')} em ${x.a}`,1130,44,'#DDE3FF',800);
  const cs=[];for(const[i,b]of x.casas.entries()){const s=casa(b,i).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'),im=await carrega('data:image/svg+xml,'+encodeURIComponent(s));cs.push([im,+s.match(/width="([\d.]+)"/)[1],+s.match(/height="([\d.]+)"/)[1]])}
  let esc_=3.6,ln;const quebra=()=>{ln=[[]];let w=0;for(const k of cs){const lw=k[1]*esc_+16;if(w+lw>960&&ln.at(-1).length){ln.push([]);w=0}ln.at(-1).push(k);w+=lw}return ln.reduce((a,l)=>a+Math.max(0,...l.map(k=>k[2]))*esc_+18,0)};while(quebra()>520&&esc_>1)esc_-=.2;
  let y=1200;for(const l of ln){const h=Math.max(0,...l.map(k=>k[2]))*esc_,w=l.reduce((a,k)=>a+k[1]*esc_+16,-16);let px=540-w/2;for(const k of l){g.drawImage(k[0],px,y+h-k[2]*esc_,k[1]*esc_,k[2]*esc_);px+=k[1]*esc_+16}y+=h+18}
  return blob(c)}

async function manda(dados,nome){try{if(navigator.share&&(!dados.files||navigator.canShare?.(dados))){await navigator.share(dados);return true}}catch(e){if(e.name=='AbortError')return false}
  if(dados.files){const a=document.createElement('a');a.href=URL.createObjectURL(dados.files[0]);a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);return true}
  try{await navigator.clipboard.writeText(dados.text);folha('','<h2>Copiado</h2><p>Agora é só colar na conversa.</p><button class="bt az" data-a="fecha">Fechar</button>')}catch{}return true}
let volta=null;
async function exportar(){const n='pavio-'+hoje()+'.json';if(await manda({files:[new File([JSON.stringify(S)],n,{type:'application/json'})]},n)){S.copia=hoje();salvar();if(tela!='leitura')ir(tela)}}
function importar(){const i=$('#arq');i.value='';i.onchange=async()=>{const a=i.files[0];if(!a)return;try{const x=JSON.parse(await a.text());if(!valido(x))throw 0;volta=Object.assign(novo(),x);folha('',`<h2>Trazer esta cópia?</h2><p>Ela tem ${pl(Object.keys(x.dias).length,'dia aceso','dias acesos')} e ${pl(new Set([...Object.keys(x.lidos),...Object.keys(x.meio||{})]).size,'janela','janelas')}. ${S.pronto?'O que está neste aparelho agora será trocado por ela.':''}</p><button class="bt" data-a="trazer">Trazer</button><button class="bt fim" data-a="fecha">Cancelar</button>`)}catch{folha('','<h2>Esse arquivo não serve</h2><p>Escolha o arquivo que começa com pavio- e termina com .json.</p><button class="bt az" data-a="fecha">Fechar</button>')}};i.click()}

const limpa=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let bt;
async function buscar(q){const r=$('#res'),li=$('#lista');if(!r)return;q=limpa(q.trim());if(q.length<2){r.innerHTML='';li.hidden=false;return}li.hidden=true;
  const m=q.match(/^(\d?\s?[a-z ]+?)\s*(\d+)?(?:[.:,]\d+)?$/);let h='';if(m){const n=m[1].replace(/\s/g,''),bs=ORD.filter(b=>limpa(L[b].n).replace(/\s/g,'').startsWith(n)).slice(0,4);h=bs.map(b=>m[2]&&+m[2]>=1&&+m[2]<=L[b].q?`<button class="op" data-cap="${b}.${+m[2]}"><span class="x"><b>${L[b].n} ${+m[2]}</b></span>${ico('vai')}</button>`:`<button class="op" data-livro="${b}"><span class="x"><b>${L[b].n}</b></span>${ico('vai')}</button>`).join('')}
  r.innerHTML=h+(h?'':'<p class="sub">Procurando...</p>');if(q.length<3)return;try{for(let a=0;a<BAIRROS.length;a++)await livro(BAIRROS[a][1][0][0])}catch{r.innerHTML=h+'<p class="sub">Não consegui abrir todo o texto. Confira a internet.</p>';return}
  if($('#busca')?.value===undefined||limpa($('#busca').value.trim())!=q)return;const ac=[];let n=0;for(const b of ORD)cache[b].forEach((c,i)=>c.forEach((t,j)=>{if(limpa(t).includes(q)){n++;if(ac.length<60)ac.push([b,i+1,j+1,t])}}));
  r.innerHTML=h+`<p class="sub">${n?pl(n,'versículo','versículos')+(n>60?', mostrando os 60 primeiros':''):'Nenhum versículo com essas palavras.'}</p>`+ac.map(([b,c,v,t])=>`<button class="op" data-cap="${b}.${c}" data-ver="${v}"><span class="x"><b>${L[b].n} ${c}.${v}</b><small>${esc(t)}</small></span></button>`).join('')}

async function textos(){for(const p of document.querySelectorAll('.vers')){if(p.textContent)continue;const[b,c,v]=p.dataset.t.split('.');try{p.textContent=(await livro(b))[c-1][v-1]}catch{p.textContent='Texto indisponível agora.'}}}

/* ---- voz do aparelho, versículo por versículo ---- */
const temVoz=()=>'speechSynthesis'in window;let falando=null,trava=null;
const vozPt=()=>{const v=speechSynthesis.getVoices().filter(v=>/^pt/i.test(v.lang));return v.find(v=>/BR/i.test(v.lang)&&/premium|enhanced|luciana|google/i.test(v.name+v.voiceURI))||v.find(v=>/BR/i.test(v.lang))||v[0]};
function calar(){falando=null;speechSynthesis?.cancel();trava?.release?.().catch(()=>{});trava=null;document.querySelector('.ouv')?.classList.remove('ouv');const b=$('#ouve');if(b){b.innerHTML=ico('som');b.classList.remove('on');b.setAttribute('aria-label','Ouvir')}}
function ouvir(){if(falando)return calar();const es=[...document.querySelectorAll('.txt [data-v]')],topo=$('.barra').getBoundingClientRect().bottom;let i=Math.max(0,es.findIndex(e=>e.getBoundingClientRect().bottom>topo+20));const id=falando={};const b=$('#ouve');b.innerHTML=ico('pausa');b.classList.add('on');b.setAttribute('aria-label','Parar de ouvir');navigator.wakeLock?.request('screen').then(t=>{falando==id?trava=t:t.release()}).catch(()=>{});
  const vai=()=>{if(falando!=id)return;document.querySelector('.ouv')?.classList.remove('ouv');const e=es[i++];if(!e)return calar();e.classList.add('ouv');const r=e.getBoundingClientRect();if(r.bottom>innerHeight*.8||r.top<topo)scrollTo({top:scrollY+r.top-innerHeight*.3,behavior:'smooth'});const u=new SpeechSynthesisUtterance(e.textContent.replace(/^\d+/,''));u.lang='pt-BR';const v=vozPt();if(v)u.voice=v;u.rate=S.vel;u.onend=vai;u.onerror=()=>{if(falando==id)calar()};falando.u=u;speechSynthesis.speak(u)};speechSynthesis.cancel();vai()}

/* ---- navegação: quem rola é a página inteira, até a borda de baixo do iPhone ---- */
const ABAS=[['hoje','Hoje'],['cidade','Cidade'],['biblia','Bíblia'],['diario','Diário'],['eu','Eu']];let des=null,pronta=null,cut=0;
const CEU={aurora:'#6C7BFF',dia:'#3F86FF',tarde:'#5A4FD8',noite:'#0B1036'};
function cores(t){const sol=t=='instala'||t=='inicio'&&[0,3].includes(passo),clara=t=='conta'||t=='inicio'&&!sol;const[a,b]=t=='hoje'?[CEU[fase()],'#E9EDFF']:t=='cidade'?['#0B1036','#1F5A54']:t=='leitura'?Array(2).fill({claro:'#FFFFFF',sepia:'#FBF1DC',esc:'#0E1230'}[S.tema]):sol?['#FFC93F','#FFAE1F']:clara?['#E9EDFF','#E9EDFF']:['festa','retro','desafio'].includes(t)?['#0B1036','#2738B0']:['#3355FF','#E9EDFF'];$('meta[name=theme-color]').content=a;document.documentElement.style.backgroundColor=b}
function ir(t){if(falando)calar();tela=t;fecha();const e=$('#tela'),ab=ABAS.some(a=>a[0]==t);e.className='t-'+t+(ab?' com-abas':'');e.innerHTML=T[t]();cores(t);scrollTo(0,0);
  $('#abas').hidden=!ab;$('#abas').innerHTML=ABAS.map(([k,n])=>`<button data-ir="${k}" class="${k==t?'on':''}"${k==t?' aria-current="page"':''}>${ico(k)}${n}</button>`).join('');
  if(t=='cidade'){const alvo=feito?.novas.length?feito.novas.at(-1)[0]:proximo().b,b=e.querySelector(`[data-livro="${alvo}"]`);if(b)scrollTo(0,Math.max(0,b.getBoundingClientRect().top+scrollY-innerHeight*.5))}else if(ab)feito=null;
  if(t=='diario')textos();if(t=='festa'){som('acende');if(feito.selos.length)som('selo')}if(t=='retro'){pronta=null;const p=imagem();pronta=p;p.catch(()=>{})}}
async function ler(s,ver){if(falando)calar();const e=$('#tela');e.style.opacity=.6;try{ses=await s;for(const x of ses.seg)await livro(x.b);S.lendo={d:hoje(),s:ses,p:0};salvar();ir('leitura');if(ver)$(`[data-v$=".${ver}"]`)?.scrollIntoView({block:'center'})}catch{folha('','<h2>O texto não abriu</h2><p>Confira a internet e toque de novo.</p><button class="bt az" data-a="fecha">Fechar</button>')}e.style.opacity=1}
const alturaRol=()=>document.documentElement.scrollHeight-innerHeight;let rolo;
addEventListener('scroll',()=>{if(tela!='leitura')return;const x=alturaRol()>0?Math.min(1,Math.max(0,scrollY/alturaRol())):1,p=Math.max(2,x*100);$('#fi').style.width=p+'%';$('#ff').style.left=p+'%';if(S.lendo){S.lendo.p=x;clearTimeout(rolo);rolo=setTimeout(salvar,400)}},{passive:true});
/* versículo: mostra a imagem antes, já pronta para a folha do iPhone */
async function enviaVerso(k){const[b,c,v]=k.split('.'),ref=`${L[b].n} ${c}.${v}`;let tx;try{tx=VERSOS.find(x=>x[0]==k)?.[1]||(await livro(b))[c-1][v-1]}catch{return}const bl=await imagemVerso(tx,ref);pronta={bl,texto:`“${tx}”\n${ref}`};folha('',`<h2>Enviar versículo</h2><img class="previa" src="${URL.createObjectURL(bl)}" alt="Imagem com ${ref}"><button class="bt" data-a="mandaImg">Enviar imagem</button><button class="bt fim" data-a="mandaTxt">Enviar só o texto</button>`)}

document.addEventListener('click',e=>{const b=e.target.closest('button,[data-v]');if(!b){if(e.target.id=='folha')fecha();return}const d=b.dataset;
  if(d.ir){if(tela=='leitura'){S.lendo=null;salvar()}return ir(d.ir)}if(d.f)return folha(d.f);if(d.ler)return ler(monta(+d.ler));if(d.livro)return folhaLivro(d.livro);
  if(d.cap){const[x,c]=d.cap.split('.');return ler(capitulo(x,+c),d.ver)}
  if(d.manda)return enviaVerso(d.manda);
  if(d.selo){const x=SELOS.find(z=>z[0]==d.selo);return folha('',`<div class="gselo ${S.selos[x[0]]?'on':''}"><span>${S.selos[x[0]]?x[3]:ico('cadeado')}</span><h2>${x[1]}</h2><p>${S.selos[x[0]]?'Ganho em '+dataLonga(S.selos[x[0]])+'. ':''}${x[2]}.</p></div><button class="bt az" data-a="fecha">Fechar</button>`)}
  if(d.pal!=null){if(des.feito)return;des.feito=1;const ok=des.op[d.pal]==des.c;som(ok?'certo':'erro');if(ok)S.fatos.certas=(S.fatos.certas||0)+1;document.querySelectorAll('.pal').forEach((x,i)=>{x.disabled=true;if(des.op[i]==des.c)x.classList.add('ok');else if(x==b)x.classList.add('no')});const u=$('#buraco');u.textContent=des.c;u.classList.add('ok');$('#juiz').src=`img/${ok?'rindo':'terno'}.webp`;confereSelos();salvar();$('#segue').innerHTML=`<p class="dito">${ok?'Isso! Você leu com atenção.':'Quase. Agora você não esquece mais.'}</p><button class="bt" data-a="pulaDes">Continuar</button>`;return}
  if(d.nota){const n=S.diario.find(x=>x.id==d.nota);return folha('',`<h2>${esc(n.ref)}</h2><textarea id="nt" aria-label="Sua anotação">${esc(n.t)}</textarea><button class="bt az" data-a="notaok" data-id="${esc(n.id)}">Guardar</button><button class="bt fim" data-a="notafora" data-id="${esc(n.id)}">Apagar anotação</button>`)}
  if(d.min){S.min=+d.min;salvar();som('toque');document.querySelectorAll('.tempos button').forEach(x=>x.classList.toggle('on',x==b));$('.alto [data-ler]').dataset.ler=d.min;return}
  if(d.v){S.marcas[d.v]?delete S.marcas[d.v]:S.marcas[d.v]=1;b.classList.toggle('mk');return salvar()}
  if(d.fs||d.tema||d.vel){if(d.fs)S.fs=+d.fs;else if(d.vel)S.vel=+d.vel;else S.tema=d.tema;salvar();$('.ler').className='ler '+S.tema;$('.txt').style.fontSize=S.fs+'px';cores('leitura');return folha('letra')}
  if(d.plano||d.hora){if(d.plano){if(S.plano!=d.plano)S.pos=null;S.plano=d.plano}else S.hora=d.hora;salvar();if(tela=='inicio'){$('#tela').querySelectorAll('.op').forEach(x=>x.classList.toggle('on',x==b));return}return ir(tela)}
  const A={fecha,exportar,importar,ouvir,trazer(){S=volta;S.lendo=null;salvar();passo=0;ir('hoje')},aqui(){sessionStorage.setItem('aqui',1);ir(S.pronto?'hoje':'inicio')},
   cutuca(){const[m,t]=TOQUES[cut++%TOQUES.length];som('toque');$('.mov img').src=`img/${m}.webp`;$('.balao').textContent=t;b.classList.remove('pula');void b.offsetWidth;b.classList.add('pula')},
   sons(){S.som=!S.som;salvar();som('certo');b.setAttribute('aria-checked',S.som);b.querySelector('.chave').classList.toggle('on',S.som)},
   lembrar(){const h=$('#hl').value,u='lembretes/'+h.replace(':','')+'.ics';S.lembrete=h;salvar();window.open(u,'_blank');ir(tela);folha('',`<h2>Confirme no Calendário</h2><p>Toque em <b>Adicionar</b> na tela que abriu. O alarme das ${h} toca todo dia.</p><button class="bt az" data-a="fecha">Pronto</button>${iphone?`<a class="bt fim" href="x-safari-${new URL(u,location.href).href}">Não abriu? Tentar pelo Safari</a>`:''}`)},
   nome(){S.nome=$('#nome2').value.trim();salvar();ir(tela)},notaok(){const n=S.diario.find(x=>x.id==d.id);n.t=$('#nt').value.trim()||n.t;salvar();ir(tela)},notafora(){S.diario=S.diario.filter(x=>x.id!=d.id);salvar();ir(tela)},
   async imagem(){const v=b.textContent;b.textContent='Desenhando...';try{const n='meu-pavio.png';await manda({files:[new File([await pronta],n,{type:'image/png'})]},n)}catch{}b.textContent=v},
   mandaImg(){return manda({files:[new File([pronta.bl],'versiculo.png',{type:'image/png'})]},'versiculo.png')},mandaTxt(){return manda({text:pronta.texto})},
   av(){passo++;ir('inicio')},comecar(){S.nome=$('#nome').value.trim();S.pronto=true;salvar();ler(monta(S.min))},
   li(){conclui();des=desafio();ir(des?'desafio':'conta')},pulaDes(){ir('conta')},pular(){ir('festa')},guardar(){const t=$('#conta').value.trim();if(t){S.diario.unshift({id:Date.now(),d:hoje(),ref:feito.ref,t});confereSelos();salvar()}ir('festa')}};A[d.a]?.()});
addEventListener('keydown',e=>{if(e.key=='Escape')fecha()});
document.addEventListener('input',e=>{if(e.target.id=='busca'){clearTimeout(bt);bt=setTimeout(()=>buscar(e.target.value),280)}});
/* o iPhone deixa o app dormindo: ao voltar em outro dia, a tela se atualiza */
let ultimo=hoje(),tela_h=agora().getHours();addEventListener('visibilitychange',()=>{if(document.hidden){if(falando)calar();if(S.lendo)salvar();return}if((ultimo!=hoje()||tela_h!=agora().getHours())&&['hoje','eu'].includes(tela)&&$('#folha').hidden)ir(tela);ultimo=hoje();tela_h=agora().getHours()});
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)){const tinha=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(r=>addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
  /* versão nova: troca sozinha, mas nunca no meio de uma leitura ou de um texto */
  let nova=false;const troca=()=>{if(nova&&tela=='hoje'&&$('#folha').hidden)location.reload()};navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tinha){nova=true;troca()}});addEventListener('visibilitychange',troca)}
/* começo: acerta dados antigos e retoma a leitura do dia no ponto em que parou */
(async()=>{if(iphone&&!instalado()&&!S.pronto&&!sessionStorage.getItem('aqui'))return ir('instala');if(!S.pronto)return ir('inicio');
  const p=S.pos;if(p&&p.v>1&&!luz(p.b+'.'+p.c)){try{S.meio[p.b+'.'+p.c]=Math.min(1,(p.v-1)/(await livro(p.b))[p.c-1].length)}catch{}}confereSelos();salvar();
  const l=S.lendo;if(l&&l.d==hoje()&&l.s?.seg?.length){try{ses=l.s;for(const x of ses.seg)await livro(x.b);const p=l.p;ir('leitura');await document.fonts.ready;scrollTo(0,p*alturaRol());return}catch{}}ir('hoje')})();
