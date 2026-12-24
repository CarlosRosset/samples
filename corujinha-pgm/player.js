'use strict';
const $=id=>document.getElementById(id);
const manifest={
idle_01:{"files":["assets/idle_01_v02.part0","assets/idle_01_v02.part1","assets/idle_01_v02.part2","assets/idle_01_v02.part3","assets/idle_01_v02.part4","assets/idle_01_v02.part5","assets/idle_01_v02.part6","assets/idle_01_v02.part7"],"hash":"b851f00c9a57dfe18006ebdd37e1dd3be791a3e4d33157fed52e344f955eeea8","bytes":5762110},
idle_02:{"files":["assets/idle_02_v02.part0","assets/idle_02_v02.part1","assets/idle_02_v02.part2","assets/idle_02_v02.part3","assets/idle_02_v02.part4","assets/idle_02_v02.part5","assets/idle_02_v02.part6","assets/idle_02_v02.part7"],"hash":"d05f10bd61e19d375447876286ee0217dada386695bf7f9621a6815a221c445b","bytes":5759170},
idle_03:{"files":["assets/idle_03_v02.part0","assets/idle_03_v02.part1","assets/idle_03_v02.part2","assets/idle_03_v02.part3","assets/idle_03_v02.part4","assets/idle_03_v02.part5","assets/idle_03_v02.part6","assets/idle_03_v02.part7"],"hash":"c86bdb3a145ddfc054e0e4cc5fea7e144e719077e88d5e8ca0232d6775948b42","bytes":5776948},
speaking_01:{"files":["assets/speaking_01_v03.part0","assets/speaking_01_v03.part1","assets/speaking_01_v03.part2","assets/speaking_01_v03.part3","assets/speaking_01_v03.part4","assets/speaking_01_v03.part5","assets/speaking_01_v03.part6","assets/speaking_01_v03.part7"],"hash":"68889e49831183a9d84a10608d1927c85b1094dd6371407090b885fc3c04dfaf","bytes":5745072},
speaking_02:{"files":["assets/speaking_02_v02.part0","assets/speaking_02_v02.part1","assets/speaking_02_v02.part2","assets/speaking_02_v02.part3","assets/speaking_02_v02.part4","assets/speaking_02_v02.part5","assets/speaking_02_v02.part6","assets/speaking_02_v02.part7"],"hash":"13d69746241ffb9e08a46b194e85171ed65359e185e065af6898fb5e2b44a6bf","bytes":5754064},
speaking_03:{"files":["assets/speaking_03_v02.part0","assets/speaking_03_v02.part1","assets/speaking_03_v02.part2","assets/speaking_03_v02.part3","assets/speaking_03_v02.part4","assets/speaking_03_v02.part5","assets/speaking_03_v02.part6","assets/speaking_03_v02.part7"],"hash":"854549330d7fb15c9e74c8f222867c32851b37966183c6ddd00c6e12dab14ab8","bytes":5559984},
listening_01:{"files":["assets/listening_01.part0","assets/listening_01.part1","assets/listening_01.part2","assets/listening_01.part3","assets/listening_01.part4","assets/listening_01.part5","assets/listening_01.part6"],"hash":"86601fae0db80bea8d60a0f3a37440e7f3fce27e7ad32acca4258511da0380fc","bytes":4787006},
listening_02:{"files":["assets/listening_02.part0","assets/listening_02.part1","assets/listening_02.part2","assets/listening_02.part3","assets/listening_02.part4","assets/listening_02.part5","assets/listening_02.part6","assets/listening_02.part7"],"hash":"743dff60eedcbdd2010399338a34527b99e56e1c8bdb162d0f8cfac559c05512","bytes":5712336},
listening_03:{"files":["assets/listening_03.part0","assets/listening_03.part1","assets/listening_03.part2","assets/listening_03.part3","assets/listening_03.part4","assets/listening_03.part5","assets/listening_03.part6","assets/listening_03.part7","assets/listening_03.part8","assets/listening_03.part9"],"hash":"8e078aaffd20269e8505adc7d88776cb9781c9a2ef2720cefe84a33a569bd4c2","bytes":6901964}
};
const ctx=$('avatar').getContext('2d',{alpha:true});
const states=['idle','speaking','listening'];
const decoded={},bags={idle:[],speaking:[],listening:[]},last={idle:null,speaking:null,listening:null};
let requested='listening',active='listening',mode='02',current=null,index=-1,cycle=0,stateCycles=0,start=0,paused=false,pausedAt=0,ready=false;
const labels={idle:'Repouso',speaking:'Falando',listening:'Escutando'};
const label=s=>labels[s];
const blinkLabels={'01':'Repouso sereno · piscada simples','02':'Repouso espontâneo · piscadas distintas','03':'Repouso sustentado · sem piscada'};
const variantLabels={idle:blinkLabels,speaking:{'01':'Fala frontal acolhedora','02':'Fala explicativa','03':'Fala enfática e afirmativa'},listening:{'01':'Inclinação afirmativa A (14°)','02':'Inclinação afirmativa B (oposta)','03':'Concordância frontal'}};
const ascii=(u,p,n)=>String.fromCharCode(...u.subarray(p,p+n));
const u24=(u,p)=>u[p]|u[p+1]<<8|u[p+2]<<16;
async function imageFrom(blob){
 if(typeof createImageBitmap==='function'){try{return await createImageBitmap(blob)}catch(e){/* fallback */}}
 const url=URL.createObjectURL(blob);try{const img=new Image();img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}
}
async function loadAsset(name,m){
 const chunks=await Promise.all(m.files.map(async f=>{const r=await fetch(f);if(!r.ok)throw Error(f+' HTTP '+r.status);return new Uint8Array(await r.arrayBuffer())}));
 const u=new Uint8Array(chunks.reduce((s,b)=>s+b.length,0));let at=0;for(const b of chunks){u.set(b,at);at+=b.length}
 if(u.length!==m.bytes)throw Error(name+': tamanho divergente');
 if(!globalThis.crypto?.subtle)throw Error('Abra esta bancada por HTTPS ou localhost para verificar SHA-256.');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',u)),x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==m.hash)throw Error(name+': SHA-256 divergente');
 if(ascii(u,0,4)!=='RIFF'||ascii(u,8,4)!=='WEBP')throw Error(name+': WebP inválido');
 const dv=new DataView(u.buffer),frames=[];let total=0,w=0,h=0,loop=-1;
 for(let p=12;p+8<=u.length;){const tag=ascii(u,p,4),size=dv.getUint32(p+4,true),d=p+8,end=d+size;if(end>u.length)throw Error('Chunk truncado');
 if(tag==='VP8X'){w=u24(u,d+4)+1;h=u24(u,d+7)+1}
 if(tag==='ANIM'){loop=dv.getUint16(d+4,true)}
 if(tag==='ANMF'){
  if(size<24||(u[d+15]!==2&&u[d+15]!==3)||ascii(u,d+16,4)!=='VP8L')throw Error(name+': quadro não suportado nesta bancada lossless');
  const x=u24(u,d)*2,y=u24(u,d+3)*2,fw=u24(u,d+6)+1,fh=u24(u,d+9)+1,ms=u24(u,d+12);
  if(x+fw>512||y+fh>512||ms<1)throw Error('Geometria/duração inválida');
  const sub=u.subarray(d+16,end),riff=new Uint8Array(12+sub.length);riff.set([82,73,70,70],0);new DataView(riff.buffer).setUint32(4,4+sub.length,true);riff.set([87,69,66,80],8);riff.set(sub,12);
  const image=await imageFrom(new Blob([riff],{type:'image/webp'}));if(image.width!==fw||image.height!==fh)throw Error('Dimensão de subquadro divergente');
  frames.push({x,y,w:fw,h:fh,ms,end:total+ms,image,dispose:Boolean(u[d+15]&1)});total+=ms;
 }p=end+(size&1)}
 if(w!==512||h!==512||frames.length!==24||total!==2000||loop!==0)throw Error(name+': ficha técnica divergente');
 return {frames,total};
}
function shuffle(arr){for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
function pick(s){if(mode!=='random')return mode;let b=bags[s];if(!b.length){b=shuffle(['01','02','03']);if(b[0]===last[s])[b[0],b[1]]=[b[1],b[0]];bags[s]=b}if(b[0]===last[s]&&b.length>1)[b[0],b[1]]=[b[1],b[0]];if(b[0]===last[s]){bags[s]=shuffle(['01','02','03'].filter(n=>n!==last[s]));b=bags[s]}return b.shift()}
function drawFrame(n){if(n<index){ctx.clearRect(0,0,512,512);index=-1}for(let i=index+1;i<=n;i++){const frames=decoded[current].frames,f=frames[i];if(i>0&&frames[i-1].dispose){const prev=frames[i-1];ctx.clearRect(prev.x,prev.y,prev.w,prev.h)}ctx.clearRect(f.x,f.y,f.w,f.h);ctx.drawImage(f.image,f.x,f.y)}index=n;$('frame').textContent=String(n+1).padStart(2,'0')+'/24'}
function updateButtons(){for(const s of states){$(s).classList.toggle('active',requested===s);$(s).setAttribute('aria-pressed',requested===s)}for(const o of $('variant').options){if(o.value!=='random')o.textContent=o.value+' — '+variantLabels[requested][o.value]}$('variant').value=mode}
function log(reason){const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('small');a.textContent='#'+cycle+' · '+current;b.textContent=reason;li.append(a,b);$('log').prepend(li);while($('log').children.length>15)$('log').lastChild.remove()}
function begin(now,reason){if(active!==requested){active=requested;stateCycles=0}const variant=pick(active);last[active]=variant;current=active+'_'+variant;cycle++;stateCycles++;start=now;index=-1;ctx.clearRect(0,0,512,512);drawFrame(0);$('state').textContent=label(active);$('file').textContent=current+'.webp';$('behavior').textContent=variantLabels[active][variant];$('cycle').textContent=cycle;$('elapsed').textContent='0,00 s';$('progress').value=0;$('pending').textContent='';log(reason);updateButtons();if(paused)pausedAt=now}
function request(s){if(!ready)return;requested=s;updateButtons();if($('transition').value==='immediate')begin(performance.now(),'Troca imediata');else $('pending').textContent='Próximo ciclo: '+label(requested)+(mode==='random'?' · sorteio':' · '+mode)}
function tick(now){if(ready&&!paused){let elapsed=Math.max(0,now-start);if(elapsed>=2000){if($('auto').checked&&requested===active&&stateCycles>=3){requested=states[(states.indexOf(active)+1)%states.length];updateButtons()}begin(now,'Fim do ciclo');elapsed=0}const n=decoded[current].frames.findIndex(f=>elapsed<f.end);if(n>=0&&n!==index)drawFrame(n);$('elapsed').textContent=(elapsed/1000).toFixed(2).replace('.',',')+' s';$('progress').value=elapsed}requestAnimationFrame(tick)}
for(const s of states)$(s).onclick=()=>request(s);
$('variant').onchange=()=>{mode=$('variant').value;request(requested)};
$('next').onclick=()=>{if(ready)begin(performance.now(),'Avanço manual')};
$('pause').onclick=()=>{if(!ready)return;if(!paused){paused=true;pausedAt=performance.now();$('pause').textContent='Continuar'}else{start+=performance.now()-pausedAt;paused=false;$('pause').textContent='Pausar'}};
$('size').oninput=()=>{$('stage').style.setProperty('--avatar-size',$('size').value+'px');$('sizeText').textContent=$('size').value};
$('bg').onchange=()=>{$('stage').dataset.bg=$('bg').value};
$('theme').onclick=()=>document.body.classList.toggle('dark');
(async()=>{try{let n=0;const entries=Object.entries(manifest),total=entries.length;for(const [name,m] of entries){$('status').textContent='Verificando '+name+'… ('+n+'/'+total+')';decoded[name]=await loadAsset(name,m);n++}$('status').textContent=total+'/'+total+' arquivos verificados por SHA-256 · 24 quadros por animação';ready=true;for(const id of ['idle','speaking','listening','variant','auto','pause','next'])$(id).disabled=false;begin(performance.now(),'Início');requestAnimationFrame(tick)}catch(e){$('state').textContent='Falha de carregamento';$('status').textContent=e.message;console.error(e)}})();

