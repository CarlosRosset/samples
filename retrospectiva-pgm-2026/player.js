"use strict";
const $=id=>document.getElementById(id);
const a=$("audio"),img=$("slide"),seek=$("seek"),play=$("play"),prev=$("prev"),next=$("next"),auto=$("auto"),manual=$("manual"),jump=$("jump"),status=$("status");
let slides=[],i=0,automatic=false,requested=false,finished=false,epoch=0,ready=false,scriptOpen=false,scriptAbort=null;
let total=0, allAudio=false;
const clock=s=>{s=Math.max(0,Math.round(Number(s)||0));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const pad=n=>String(n).padStart(2,"0");
const message=t=>{status.textContent=t};
function duration(){return Number.isFinite(a.duration)&&a.duration>0?a.duration:(slides[i]?.duracao||0)}
function renderProgress(){if(!ready)return;const d=duration(),t=Number.isFinite(a.currentTime)?a.currentTime:0;seek.value=d?Math.round(Math.min(1,t/d)*1000):0;$("elapsed").textContent=clock(t);$("duration").textContent=clock(d);const prior=slides.slice(0,i).reduce((s,x)=>s+x.duracao,0);const overall=finished?total:prior+Math.min(slides[i].duracao,t);$("totalTime").textContent=allAudio?clock(overall)+" / "+clock(total):"Narração indisponível";$("overallBar").style.width=(allAudio&&total?100*overall/total:100*(i+1)/slides.length)+"%"}
function renderButtons(){const hasAudio=ready&&slides[i].audioPronto;play.disabled=!hasAudio;auto.disabled=!allAudio;$("modeLabel").disabled=!allAudio;seek.disabled=!hasAudio;$("speed").disabled=!hasAudio;play.textContent=!hasAudio?"Narração indisponível":requested?"Ⅱ Pausar":finished?"↻ Recomeçar":a.currentTime>0&&!a.ended?"▶ Continuar":"▶ Reproduzir";play.setAttribute("aria-label",requested?"Pausar":finished?"Recomeçar":a.currentTime>0&&!a.ended?"Continuar":"Reproduzir");prev.disabled=!ready||i===0;next.disabled=!ready||i===slides.length-1;auto.setAttribute("aria-pressed",String(automatic));manual.setAttribute("aria-pressed",String(!automatic));$("modeLabel").textContent=automatic?"AUTO: LIGADO":"AUTO: DESLIGADO";$("modeLabel").setAttribute("aria-pressed",String(automatic))}
function stop(){requested=false;a.pause();renderButtons()}
async function start(){if(!ready||!slides[i].audioPronto)return;if(finished){load(0,false);finished=false}if(a.ended)a.currentTime=0;const token=epoch;requested=true;renderButtons();message("Iniciando narração…");try{await a.play();if(token===epoch&&requested)message("Reproduzindo narração")}catch(e){if(token!==epoch||!requested)return;requested=false;renderButtons();message(e.name==="NotAllowedError"?"Toque em Reproduzir para liberar o áudio.":"Não foi possível reproduzir. Tente novamente.")}}
function loadScript(){if(scriptAbort)scriptAbort.abort();if(!scriptOpen||!ready)return;if(!slides[i].roteiroPronto){$("scriptText").textContent="Roteiro deste slide ainda não produzido.";return}const c=new AbortController();scriptAbort=c;const token=epoch;$("scriptText").textContent="Carregando roteiro…";fetch(slides[i].roteiro,{signal:c.signal}).then(r=>{if(!r.ok)throw Error(r.status);return r.text()}).then(t=>{if(token===epoch&&scriptOpen)$("scriptText").textContent=t}).catch(e=>{if(e.name!=="AbortError"&&token===epoch)$("scriptText").textContent="Não foi possível carregar o roteiro."})}
function load(n,resume){if(!ready||n<0||n>=slides.length)return;epoch++;requested=false;a.pause();finished=false;i=n;const s=slides[i];img.src=s.imagem;img.alt="Slide "+s.numero+" — "+s.titulo;$("number").textContent=pad(s.numero)+" / "+pad(slides.length);$("slideTitle").textContent=s.titulo;jump.value=String(i);if(s.audioPronto){a.src=s.audio;a.load()}else if(a.hasAttribute("src")){a.removeAttribute("src");a.load()}a.playbackRate=Number($("speed").value);try{const u=new URL(location.href);u.searchParams.delete("v");u.searchParams.set("slide",String(i+1));history.replaceState(null,"",u)}catch{}renderButtons();renderProgress();message(s.audioPronto?"Pronto para reproduzir":s.roteiroPronto?"Roteiro disponível · áudio indisponível":"Roteiro e áudio indisponíveis");loadScript();if(i+1<slides.length){const preload=new Image();preload.src=slides[i+1].imagem}if(resume)void start()}
function navigate(n){const wasPlaying=requested;load(n,wasPlaying)}
function toggle(){if(!ready)return;if(requested){stop();message("Pausado")}else void start()}
a.addEventListener("ended",()=>{if(!ready||!a.ended)return;const advance=automatic&&requested;requested=false;if(advance&&i<slides.length-1){load(i+1,true);return}finished=i===slides.length-1;renderButtons();renderProgress();message(finished?"Apresentação concluída.":"Narração concluída. Selecione o próximo slide.")});
a.addEventListener("timeupdate",renderProgress);a.addEventListener("loadedmetadata",renderProgress);a.addEventListener("durationchange",renderProgress);
a.addEventListener("error",()=>{if(!ready||!slides[i].audioPronto)return;requested=false;renderButtons();message("Áudio indisponível. Verifique a conexão e tente novamente.")});
a.addEventListener("waiting",()=>{if(requested)message("Carregando áudio…")});a.addEventListener("playing",()=>{if(requested)message("Reproduzindo narração");else a.pause()});
seek.addEventListener("input",()=>{if(!ready||!Number.isFinite(a.duration)||a.duration<=0)return;a.currentTime=Number(seek.value)/1000*a.duration;renderProgress()});
play.addEventListener("click",toggle);prev.addEventListener("click",()=>navigate(i-1));next.addEventListener("click",()=>navigate(i+1));jump.addEventListener("change",()=>navigate(Number(jump.value)));
auto.addEventListener("click",()=>{if(!allAudio)return;automatic=true;renderButtons();if(!requested)void start()});
manual.addEventListener("click",()=>{automatic=false;renderButtons();message(requested?"Reproduzindo · modo manual":"Modo manual selecionado")});
$("modeLabel").addEventListener("click",()=>{if(automatic)manual.click();else auto.click()});
$("speed").addEventListener("change",()=>{a.playbackRate=Number($("speed").value)});
$("scriptButton").addEventListener("click",()=>{scriptOpen=!scriptOpen;$("transcript").hidden=!scriptOpen;$("scriptButton").setAttribute("aria-expanded",String(scriptOpen));loadScript()});
const app=$("app");let immersive=false;function setFull(v){immersive=v;app.classList.toggle("immersive",v);$("fullButton").setAttribute("aria-pressed",String(v));$("fullButton").textContent=v?"⛶ Sair":"⛶ Tela cheia";showControls()}
$("fullButton").addEventListener("click",async()=>{if(immersive){if(document.fullscreenElement&&document.exitFullscreen)await document.exitFullscreen().catch(()=>{});setFull(false)}else{setFull(true);if(app.requestFullscreen)try{await app.requestFullscreen()}catch{}}});
document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement)setFull(false)});
document.addEventListener("keydown",e=>{if(e.target.closest("button,input,select,textarea")||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key===" "){e.preventDefault();toggle()}else if(e.key==="ArrowLeft"){e.preventDefault();navigate(i-1)}else if(e.key==="ArrowRight"){e.preventDefault();navigate(i+1)}else if(e.key==="Escape"&&immersive&&!document.fullscreenElement)setFull(false)});
async function init(){try{const r=await fetch("manifest.json",{cache:"no-cache"});if(!r.ok)throw Error(r.status);const data=await r.json();if(!Array.isArray(data.slides)||data.slides.length!==7||!data.slides.every((s,k)=>s.numero===k+1&&s.imagem&&s.audio&&s.roteiro&&Number.isFinite(s.duracao)&&s.duracao>=0&&typeof s.audioPronto==="boolean"&&typeof s.roteiroPronto==="boolean"&&(!s.audioPronto||s.duracao>0)))throw Error("Manifesto inválido");slides=data.slides;allAudio=slides.every(s=>s.audioPronto);total=slides.reduce((sum,s)=>sum+s.duracao,0);for(const [k,s]of slides.entries()){const opt=document.createElement("option");opt.value=String(k);opt.textContent=pad(s.numero)+" — "+s.titulo;jump.append(opt)}ready=true;const n=Number(new URLSearchParams(location.search).get("slide")||1);load(Number.isInteger(n)&&n>=1&&n<=slides.length?n-1:0,false)}catch(e){message("Não foi possível carregar a apresentação. Atualize a página.");play.disabled=auto.disabled=manual.disabled=prev.disabled=next.disabled=jump.disabled=true}}

// Controles da apresentação em tela cheia.
let hideTimer=null, keyboardUI=false, pointerOverControls=false;
const controlPanel=app.querySelector(".controls"),headPanel=app.querySelector(".head-actions");
function scheduleControls(){
  clearTimeout(hideTimer);
  if(!immersive||a.paused||a.ended||!requested||scriptOpen||pointerOverControls||(keyboardUI&&app.contains(document.activeElement)&&document.activeElement!==document.body))return;
  hideTimer=setTimeout(()=>{
    if(immersive&&!a.paused&&!a.ended&&requested&&!scriptOpen&&!pointerOverControls&&!(keyboardUI&&app.contains(document.activeElement)&&document.activeElement!==document.body))app.classList.add("controls-hidden");
  },3000);
}
function showControls(){app.classList.remove("controls-hidden");scheduleControls()}
app.addEventListener("pointermove",e=>{if(immersive&&e.pointerType==="mouse"){keyboardUI=false;showControls()}});
app.addEventListener("pointerdown",()=>{keyboardUI=false;showControls()});
for(const panel of [controlPanel,headPanel]){
  panel.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){pointerOverControls=true;showControls()}});
  panel.addEventListener("pointerleave",()=>{pointerOverControls=false;scheduleControls()});
}
document.addEventListener("keydown",()=>{keyboardUI=true;showControls()},true);
app.addEventListener("focusin",showControls);
app.addEventListener("focusout",()=>{queueMicrotask(scheduleControls)});
for(const event of ["playing","pause","ended","error","waiting"])a.addEventListener(event,showControls);
$("scriptButton").addEventListener("click",showControls);
document.addEventListener("visibilitychange",showControls);

void init();