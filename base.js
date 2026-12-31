"use strict";
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const L={},ORD=[]; BAIRROS.forEach(([b,cs],a)=>cs.forEach(([c,n,q,k,w])=>{L[c]={n,q,k,w,b,arq:a+1};ORD.push(c)}));
const VERSAO='2.0.0', NT=ORD.slice(39), TOTAL=1189, PPM=200;
const PLANOS={JOAO:['Começar por João','Conheça Jesus primeiro. Depois, o resto do Novo Testamento.',['JHN',...NT.filter(c=>c!='JHN')]],NT:['Novo Testamento','260 capítulos, de Mateus a Apocalipse.',NT],TUDO:['A Bíblia inteira','1.189 capítulos, de Gênesis a Apocalipse.',ORD]};
const TEMPOS=[[2,'pavio curto'],[5,'no ponto'],[10,'pavio longo']];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dia=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d,12)}, mais=(s,n)=>{const d=dia(s);d.setDate(d.getDate()+n);return iso(d)};
const novo=()=>({v:1,nome:'',plano:'JOAO',min:2,hora:'Depois do café',pronto:false,pos:null,dias:{},lidos:{},diario:[],marcas:{},fs:20,tema:'claro',lembrete:'',lendo:null,copia:'',meio:{},selos:{},fatos:{},som:true,vel:1});
const KEY='pavio-v1'; let S=novo(), tela='', ses=null, feito=null, instalar=null;
try{const x=JSON.parse(localStorage.getItem(KEY));if(valido(x))S=Object.assign(novo(),x)}catch{}
function valido(x){const o=v=>v&&typeof v=='object'&&!Array.isArray(v);return !!(o(x)&&x.v===1&&o(x.dias)&&o(x.lidos)&&o(x.marcas)&&Array.isArray(x.diario)&&Object.hasOwn(PLANOS,x.plano)&&(x.min===undefined||[2,5,10].includes(x.min))&&(x.fs===undefined||[17,20,24,28].includes(x.fs))&&(x.tema===undefined||['claro','sepia','esc'].includes(x.tema))&&(x.pos==null||L[x.pos.b]&&x.pos.c>=1&&x.pos.c<=L[x.pos.b].q&&x.pos.v>=1)&&Object.values(x.lidos).every(v=>typeof v=='string')&&(x.lembrete===undefined||/^(\d\d:\d\d)?$/.test(x.lembrete))&&(x.meio===undefined||o(x.meio)&&Object.entries(x.meio).every(([k,q])=>{const[b,c]=k.split('.');return L[b]&&+c>=1&&+c<=L[b].q&&q>0&&q<=1}))&&(x.selos===undefined||o(x.selos)&&Object.values(x.selos).every(d=>/^\d{4}-\d\d-\d\d$/.test(d)))&&(x.fatos===undefined||o(x.fatos))&&(x.vel===undefined||[.8,1,1.2].includes(x.vel))&&(x.copia===undefined||/^(\d{4}-\d\d-\d\d)?$/.test(x.copia))&&Object.entries(x.dias).every(([d,q])=>/^\d{4}-\d\d-\d\d$/.test(d)&&o(q)&&q.m>=0)&&[...Object.keys(x.lidos),...Object.keys(x.marcas)].every(k=>{const[b,c]=k.split('.');return L[b]&&+c>=1&&+c<=L[b].q})&&x.diario.every(e=>o(e)&&/^\d{4}-\d\d-\d\d$/.test(e.d)))}
const agora=()=>new Date(), hoje=()=>iso(agora());

/* ---- guardar no aparelho ---- */
function salvar(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{folha('',`<h2>Não consegui guardar</h2><p>O iPhone está sem espaço ou o Safari está em modo privado. Libere espaço para não perder a leitura.</p><button class="bt az" data-a="fecha">Entendi</button>`)}}
const instalado=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
const iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);

/* ---- a chama: azeite cobre a falta; sem azeite vira brasa; nunca apaga ---- */
function chama(){const ds=Object.keys(S.dias).sort(),h=hoje();if(!ds.length)return{az:1,brasa:false,lidos:0,seg:0,cob:{}};
  let az=1,br=false,n=0,seg=0,cob={};for(let d=ds[0];d<=h;d=mais(d,1)){if(S.dias[d]){n++;seg++;br=false;if(n%3==0&&az<5)az++}else if(d<h){if(az>0&&!br){az--;cob[d]=1}else{br=true;seg=0}}}
  return{az,brasa:br,lidos:n,seg,cob}}
/* janela: 1 = capítulo inteiro; entre 0 e 1 = começou a acender */
const luz=k=>S.lidos[k]?1:S.meio[k]||0;
const nl=()=>new Set([...Object.keys(S.lidos),...Object.keys(S.meio)]).size, f=n=>n.toLocaleString('pt-BR');

/* ---- leitura ---- */
const cache={};async function livro(c){if(!cache[c]){const r=await fetch('texto/'+L[c].arq+'.json');if(!r.ok)throw 0;Object.assign(cache,await r.json())}return cache[c]}
/* o plano vem primeiro; quando ele acaba, segue o resto da Bíblia */
const ordem=()=>{const o=PLANOS[S.plano][2];return[...o,...ORD.filter(b=>!o.includes(b))]};
function proximo(){if(S.pos&&!S.lidos[S.pos.b+'.'+S.pos.c])return S.pos;for(const b of ordem())for(let c=1;c<=L[b].q;c++)if(!S.lidos[b+'.'+c])return{b,c,v:1};return{b:'JHN',c:1,v:1}}
async function monta(min){let p={...proximo()},alvo=min*PPM,soma=0,seg=[];const o=ordem();
  while(soma<alvo*.8&&seg.length<12){const t=(await livro(p.b))[p.c-1];let v=p.v;while(v<=t.length&&soma<alvo){soma+=t[v-1].split(' ').length;v++}
    const resto=t.slice(v-1).join(' ').split(' ').length;if(v<=t.length&&resto<alvo*.35){soma+=resto;v=t.length+1}
    seg.push({b:p.b,c:p.c,a:p.v,z:v-1,fim:v>t.length});if(v<=t.length){p={b:p.b,c:p.c,v};break}
    let c=p.c,b=p.b,n=0;do{c++;if(c>L[b].q){b=o[(o.indexOf(b)+1)%o.length];c=1}}while(S.lidos[b+'.'+c]&&++n<TOTAL);p={b,c,v:1}}
  return{seg,min:Math.max(1,Math.round(soma/PPM)),prox:p}}
async function capitulo(b,c){const t=(await livro(b))[c-1];return{seg:[{b,c,a:1,z:t.length,fim:true}],min:Math.max(1,Math.round(t.join(' ').split(' ').length/PPM)),solto:true}}
/* quanto falta no plano, no ritmo escolhido */
function fimPlano(k=S.plano,min=S.min){let w=0;for(const b of PLANOS[k][2])for(let c=1;c<=L[b].q;c++)if(!S.lidos[b+'.'+c])w+=L[b].w/L[b].q;return w?mais(hoje(),Math.ceil(w/PPM/min)):null}
const quando=(k,m)=>{const d=fimPlano(k,m);return d?`Com ${m||S.min} min por dia, termina em ${dia(d).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}.`:'Plano completo!'};
const nomeSeg=s=>s.seg.map(x=>L[x.b].n+' '+x.c+(x.fim&&x.a==1?'':'.'+x.a+'-'+x.z)).join(', ');
function conclui(){const novas=[],antes=luzes();ses.seg.forEach(s=>{const k=s.b+'.'+s.c,velha=luz(k);if(s.fim){if(!S.lidos[k])S.lidos[k]=hoje();delete S.meio[k]}else if(!S.lidos[k])S.meio[k]=Math.max(velha,s.z/cache[s.b][s.c-1].length);if(luz(k)>velha)novas.push([s.b,s.c,luz(k),velha])});
  const era=chama().brasa,d=S.dias[hoje()],h=agora().getHours();S.dias[hoje()]={m:(d?.m||0)+ses.min};if(era)S.fatos.voltou=1;if(h>=4&&h<7)S.fatos.cedo=1;if(!ses.solto)S.pos=ses.prox;S.lendo=null;feito={novas,era,ref:nomeSeg(ses),min:ses.min,abertas:luzes()-antes,selos:[]};confereSelos();salvar()}
const luzes=nl;

/* ---- selos ---- */
const inteiro=cs=>cs.every(c=>{for(let i=1;i<=L[c].q;i++)if(!S.lidos[c+'.'+i])return false;return true}), nd=()=>Object.keys(S.dias).length;
const SELOS=[['faisca','Primeira faísca','Acender o primeiro dia','🔥',()=>nd()>=1],['tres','Três dias acesos','Três dias de leitura','✨',()=>nd()>=3],['conta','Contou pro Pavio','Escrever no diário','✍️',()=>S.diario.length>0],['volta','Brasa que volta','Reacender depois de parar','❤️‍🔥',()=>!!S.fatos.voltou],['palavra','Boa memória','Acertar 5 palavras','🧠',()=>S.fatos.certas>=5],['sete','Uma semana','Sete dias acesos','🌙',()=>nd()>=7],['cedo','Luz da manhã','Ler antes das 7 horas','🌅',()=>!!S.fatos.cedo],['casa','Casa cheia','Completar um livro','🏠',()=>ORD.some(c=>inteiro([c]))],['trinta','Um mês de luz','Trinta dias acesos','🌟',()=>nd()>=30],['levitico','Passei de Levítico','Ler Levítico inteiro','🏆',()=>inteiro(['LEV'])],['evang','Os quatro','Ler os quatro Evangelhos','🕊️',()=>inteiro(['MAT','MRK','LUK','JHN'])],['cem','Cem dias','Cem dias acesos','💯',()=>nd()>=100],['nt','Novo Testamento','260 janelas inteiras','⛵',()=>inteiro(NT)],['bairro','Metade da cidade','595 janelas acesas','🌆',()=>Object.keys(S.lidos).length>=595],['tudo','Cidade iluminada','A Bíblia inteira','👑',()=>Object.keys(S.lidos).length>=TOTAL]];
function confereSelos(){for(const[k,,,,t]of SELOS)if(!S.selos[k]&&t()){S.selos[k]=hoje();feito?.selos?.push(k)}}

/* ---- qual palavra falta: feito só com o trecho que a pessoa acabou de ler ---- */
function desafio(){const vs=[];ses.seg.forEach(s=>cache[s.b][s.c-1].slice(s.a-1,s.z).forEach((t,i)=>vs.push([t,`${L[s.b].n} ${s.c}.${s.a+i}`])));
  const pal=t=>[...new Set(t.match(/\p{L}{5,}/gu)||[])], todas=[...new Set(vs.flatMap(v=>pal(v[0])).map(p=>p.toLowerCase()))],bons=vs.filter(v=>v[0].length>=35&&v[0].length<=190&&pal(v[0]).length>=3);if(!bons.length||todas.length<8)return null;
  const [t,ref]=bons[Math.floor(Math.random()*bons.length)],un=pal(t).filter(p=>/^\p{Ll}/u.test(p)&&t.toLowerCase().split(/[^\p{L}]+/u).filter(x=>x==p).length==1);if(!un.length)return null;
  const c=un[Math.floor(Math.random()*un.length)],fim=c.slice(-1),fora=todas.filter(p=>p!=c&&!t.toLowerCase().includes(p)).sort((a,b)=>(Math.abs(a.length-c.length)+(a.slice(-1)!=fim)*3)-(Math.abs(b.length-c.length)+(b.slice(-1)!=fim)*3)).slice(0,6).sort(()=>Math.random()-.5).slice(0,2);if(fora.length<2)return null;
  const i=t.search(new RegExp('(?<!\\p{L})'+c+'(?!\\p{L})','u'));return{antes:t.slice(0,i),depois:t.slice(i+c.length),c,ref,op:[c,...fora].sort(()=>Math.random()-.5)}}
