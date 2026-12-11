// PAE: single canonical renderer. Shader source preserved from approved V03.
export const STATE_LABELS=Object.freeze({"idle":"Repouso","listening":"Escutando","thinking":"Raciocinando","speaking":"Falando","error":"Falha","offline":"Desconectado"});
export const FIELDS=Object.freeze([["rate","Velocidade",0.1,2.5,0.05,"×"],["hue","Matiz",-180,180,1,"°"],["sat","Saturação",0,200,1,"%"],["bright","Luminosidade",10,180,1,"%"],["glow","Halo",0,100,1,"%"],["scale","Escala",85,110,1,"%"],["radius","Raio do halo",30,49,0.5,"%"],["feather","Suavidade da borda",0.5,10,0.5,"%"],["depth","Densidade volumétrica",20,160,5,"%"],["filament","Microfilamentos",0,160,5,"%"],["glass","Vidro e iridescência",0,160,5,"%"],["quality","Amostras em profundidade",12,36,4,""],["smoke","Fumaça volumétrica",0,100,1,"%"],["swirl","Redemoinhos",0,100,1,"%"],["turb","Turbulência",0,100,1,"%"],["wave","Ondas e marés",0,100,1,"%"],["vortex","Vórtices",0,100,1,"%"],["converge","Convergência",0,100,1,"%"]].map(Object.freeze));
const KEYS=Object.keys(STATE_LABELS);
const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function number(v,min,max,name){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw new Error('Parâmetro inválido: '+name);return v;}
function object(v,name){if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('Objeto inválido: '+name);return v;}
function boolean(v,name){if(typeof v!=='boolean')throw new Error('Booleano inválido: '+name);return v;}
function stateKey(s){if(typeof s!=='string'||!KEYS.includes(s.toLowerCase()))throw new Error('Estado inválido: '+s);return s.toLowerCase();}
function params(input,partial=false){object(input,'parâmetros');const out={};for(const k of Object.keys(input))if(!FIELDS.some(f=>f[0]===k))throw new Error('Parâmetro desconhecido: '+k);for(const [k,,min,max] of FIELDS){if(partial&&!own(input,k))continue;out[k]=number(input[k],min,max,k);}return out;}
export function validateConfig(input){
 object(input,'config');if(input.schemaVersion!=='1.0.0')throw new Error('schemaVersion não suportada');
 const r=object(input.render,'render'),tr=object(input.transition,'transition'),a=object(input.audio,'audio'),s=object(input.states,'states');
 if(Object.keys(s).length!==KEYS.length||!KEYS.every(k=>own(s,k)))throw new Error('Os seis estados são obrigatórios');
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>120)throw new Error('Nome inválido');
 return {schemaVersion:'1.0.0',name:input.name,initialState:stateKey(input.initialState),render:{maxResolution:Math.round(number(r.maxResolution,96,2160,'maxResolution')),maxDpr:number(r.maxDpr,.5,3,'maxDpr'),adaptive:boolean(r.adaptive,'adaptive'),targetFps:number(r.targetFps,15,60,'targetFps')},transition:{timeConstantMs:number(tr.timeConstantMs,0,2000,'timeConstantMs')},audio:{enabled:boolean(a.enabled,'audio.enabled'),scaleGain:number(a.scaleGain,0,10,'scaleGain'),glowGain:number(a.glowGain,0,50,'glowGain'),brightnessGain:number(a.brightnessGain,0,50,'brightnessGain')},states:Object.fromEntries(KEYS.map(k=>[k,params(s[k])]))};
}
export async function fetchConfig(url=new URL('./plasma-avatar.json',import.meta.url)){const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw new Error('Config HTTP '+r.status);return validateConfig(await r.json());}
const vert='attribute vec2 p; varying vec2 uv; void main(){uv=(p+1.0)*0.5;gl_Position=vec4(p,0.0,1.0);}';
const frag=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;
uniform float t,hue,sat,bright,glow,scale,radius,feather,depth,filament,glass,quality,smoke,swirl,turb,wave,vortex,converge;
vec3 palette(float a){return .53+.47*cos(6.2831853*(a+vec3(0.0,.33,.67)));}
vec3 hueShift(vec3 c,float a){vec3 k=vec3(.57735027);return c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.0-cos(a));}
// All animated inputs are periodic; there is no random state between frames.
vec3 spectral(vec3 q,float t){
 float warm=smoothstep(-.08,.85,q.x-.36*q.y+.20*q.z+.08*sin(t+q.z));
 float violet=smoothstep(-.65,.60,-q.y+.32*q.z+.12*cos(t));
 vec3 cyan=vec3(.015,.68,1.0),purple=vec3(.29,.035,1.0);
 vec3 pink=vec3(1.0,.035,.43),gold=vec3(1.0,.44,.025);
 return mix(mix(cyan,purple,violet*.83),mix(pink,gold,smoothstep(.22,.85,q.x-.40*q.y)),warm);
}
// Analytic flow warp: counter-rotating local vortices and periodic waves.
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash3(vec3 p){p=fract(p*.3183099+vec3(.13,.37,.71));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float mistField(vec3 p){return .65*noise3(p)+.25*noise3(p*2.07+3.1)+.10*noise3(p*4.19-1.7);}
vec3 flow(vec3 p,float t){
 vec3 q=p;vec2 a=q.xy-vec2(-.32,.22),b=q.xy-vec2(.36,-.24);
 float va=exp(-dot(a,a)*2.8),vb=exp(-dot(b,b)*3.6);
 q.xy+=vortex*(va*(rot(1.8+.55*sin(t+q.z))*a-a)+vb*(rot(-1.7+.42*cos(t-q.z))*b-b));
 q.xz=rot(swirl*(.75*sin(2.6*q.y+t)+.35*cos(q.z*3.0-2.0*t)))*q.xz;
 q.yz=rot(swirl*.42*sin(3.0*q.x-t))*q.yz;
 q.xy*=1.0-converge*.12*(.5+.5*cos(t+q.z*2.0));
 q.x+=wave*.20*sin(q.y*4.0+q.z*2.7+t);
 q.y+=wave*.22*cos(q.x*3.0-q.z*3.4-t);
 q.z+=wave*.12*sin(q.x*3.2+q.y*4.0+2.0*t);
 q+=turb*.18*vec3(sin(8.0*q.y+4.0*q.z+t),cos(7.0*q.z+4.0*q.x-t),sin(6.0*q.x-5.0*q.y+2.0*t));
 return q;
}
vec3 plasma(vec3 q,float t,out float density){
 q=flow(q,t);
 // Smooth 3D warping, using only periodic functions of time.
 vec3 w=q;
 w.x+=.16*sin(3.8*q.y+2.1*q.z+t)+.09*cos(7.0*q.z-t);
 w.y+=.18*sin(3.2*q.x-2.6*q.z-t)+.07*sin(8.0*q.x+2.0*t);
 w.z+=.09*sin(5.0*q.x+3.0*q.y+t);
 float s=w.y+.31*sin(3.9*w.x+1.9*w.z+.45*sin(t))-.20*w.z;
 float b=w.y-.30*sin(4.4*w.x-2.6*w.z-.48*cos(t))+.28*w.z+.26;
 float d1=abs(s),d2=abs(b);
 float ribbon1=exp(-d1*12.0),ribbon2=exp(-d2*15.0);
 float striation=.5+.5*sin(25.0*w.x+12.0*w.z+4.0*sin(5.0*w.y+t));
 float threads=(exp(-d1*72.0)+.72*exp(-d2*78.0))*(.45+.55*striation);
 float fine=pow(.5+.5*sin(53.0*w.y+9.0*sin(5.0*w.x+3.0*w.z+t)),18.0);
 float mist=.5+.5*sin(4.3*w.x+2.0*sin(4.5*w.y)+3.0*w.z+.35*cos(t));
 float fog=mistField(w*3.2+vec3(.45*cos(t),.45*sin(t),.25*cos(2.0*t)));
 float billow=smoothstep(.24,.76,fog);
 float curl=mistField(w*5.4+vec3(.25*sin(t),.30*cos(t),.24*sin(2.0*t)));
 density=(.08+.16*mist+.70*(ribbon1+ribbon2)+smoke*.52*billow)*depth;
 vec3 color=spectral(q,t);
 vec3 c=color*(.05*mist+(.72*ribbon1+.55*ribbon2)*(.70+.30*striation));
 c+=color*(.6*threads+.13*fine*(ribbon1+ribbon2))*filament;
 c+=vec3(.72,.86,1.0)*threads*.14*filament;
 c+=color*smoke*(.33*billow+.16*curl)*(.55+.45*mist);
 c+=color*smoke*.18*exp(-abs(fog-.52)*18.0)*curl;
 return c;
}
void main(){
vec2 p=(uv-.5)/scale;float r=length(p);
vec3 c;float alpha;
{
 float ang=atan(p.y,p.x+0.000001);
 float rr=.40*(1.0+.009*sin(t)+.006*sin(3.0*ang-t));
 vec2 q=p/rr;float r2=dot(q,q);float z=sqrt(max(0.0,1.0-r2));
 c=vec3(0.0);alpha=1.0-smoothstep(rr-.0015,rr+.0025,r);
 if(r2<1.0){
  // Front-to-back integration through the sphere: 12–36 samples.
  float count=clamp(floor(quality+.5),12.0,36.0);
  float ds=2.0*z/count;
  float transmission=1.0;vec3 accum=vec3(0.0);
  for(int i=0;i<36;i++){
   if(float(i)>=count)break;
   float zz=z-(float(i)+.5)*ds;
   vec3 pos=vec3(q,zz);
   // Approximate refraction: compress and bend the interior view near the shell.
   pos.xy*=.88+.10*zz*zz;
   float density=0.0;
   vec3 emission=plasma(pos,t,density);
   accum+=transmission*emission*ds*2.9;
   transmission*=exp(-density*ds*.90);
  }
  vec3 n=normalize(vec3(q,z));
  float fresnel=pow(1.0-max(0.0,n.z),3.4);
  float rim=exp(-abs(sqrt(r2)-.987)*135.0);
  vec3 film=.52+.48*cos(6.2831853*(vec3(0.0,.33,.67)+.37*fresnel+.23*ang/3.14159265+.09*sin(t)));
  float spec1=pow(max(0.0,dot(n,normalize(vec3(-.45,.67,.59)))),70.0);
  float spec2=pow(max(0.0,dot(n,normalize(vec3(.55,-.44,.75)))),32.0);
  float arc=exp(-pow(abs(q.y-.57-.21*sin(2.4*q.x))/.035,2.0))*smoothstep(.12,.55,-q.x+.4)*(1.0-smoothstep(.76,.96,sqrt(r2)));
  c=accum+vec3(.007,.010,.024)*(1.0-transmission);
  c+=glass*(film*(.42*fresnel+.44*rim)+vec3(.86,.96,1.0)*(.58*spec1+.16*arc)+vec3(1.0,.68,.35)*.36*spec2);
  c*=.985+.015*sin(t);
  c=1.0-exp(-c*1.35);
  c=pow(clamp(c,0.0,1.0),vec3(.82));
 }
}
float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),hueShift(c,hue),sat)*bright;
c=clamp(c,0.0,1.0);
float halo=exp(-max(0.0,r-radius)*55.0)*smoothstep(radius-feather,radius+.005,r)*glow*.28*(1.0-smoothstep(.47,.5,r));
vec3 haloColor=clamp(hueShift(vec3(.22,.39,.8),hue),0.0,1.0);
float outA=alpha+halo*(1.0-alpha);
vec3 outC=(c*alpha+haloColor*halo*(1.0-alpha))/max(outA,.0001);
gl_FragColor=vec4(outC,outA);
}`;
export class PlasmaAvatar extends EventTarget{
 constructor(target){
  super();const el=typeof target==='string'?document.querySelector(target):target;if(!el)throw new Error('Contêiner não encontrado');
  this.owned=!(el instanceof HTMLCanvasElement);this.canvas=this.owned?document.createElement('canvas'):el;if(this.owned){el.append(this.canvas);this.canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain;';}
  this.gl=this.canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});if(!this.gl){if(this.owned)this.canvas.remove();throw new Error('WebGL indisponível');}
  this.config=null;this.state=null;this.values={};this.current={};this.phase=0;this.audioLevel=0;this.audioCurrent=0;this.paused=false;this.dead=false;this.lost=false;this.raf=0;this.last=0;this.fps=0;this.frames=0;this.measureStart=0;this.factor=1;this.lastAdapt=0;
  this.frame=this.frame.bind(this);this.onLost=e=>{e.preventDefault();this.lost=true;this.stop();this.emit('error',{message:'Contexto WebGL perdido'});};this.onRestored=()=>{if(this.dead)return;try{this.build();this.lost=false;this.schedule();}catch(e){this.emit('error',{message:e.message});}};this.onVisibility=()=>{if(document.hidden)this.stop();else this.schedule();};
  try{this.build();}catch(e){if(this.owned)this.canvas.remove();throw e;}
  this.canvas.addEventListener('webglcontextlost',this.onLost);this.canvas.addEventListener('webglcontextrestored',this.onRestored);document.addEventListener('visibilitychange',this.onVisibility);
 }
 emit(name,detail){this.dispatchEvent(new CustomEvent(name,{detail}));}
 build(){const gl=this.gl;const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(s);gl.deleteShader(s);throw new Error(msg);}return s;};
 let vs,fs,p,b;try{vs=compile(gl.VERTEX_SHADER,vert);fs=compile(gl.FRAGMENT_SHADER,frag);p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));gl.useProgram(p);b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);this.program=p;this.buffer=b;this.uniforms=Object.fromEntries(['t',...FIELDS.map(f=>f[0]).filter(k=>k!=='rate')].map(k=>[k,gl.getUniformLocation(p,k)]));}catch(e){if(b)gl.deleteBuffer(b);if(p)gl.deleteProgram(p);throw e;}finally{if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);}
 }
 async init(config){return this.loadConfig(config);}
 async loadConfig(source){const c=source==null?await fetchConfig():typeof source==='string'||source instanceof URL?await fetchConfig(source):validateConfig(source);return this.applyConfig(c);}
 applyConfig(input){if(this.dead)throw new Error('Avatar destruído');const c=validateConfig(input);this.config=c;this.factor=1;this.state=c.initialState;this.values=clone(c.states[this.state]);this.current=clone(this.values);this.audioLevel=0;this.audioCurrent=0;this.emit('statechange',{state:this.state});this.schedule();return this;}
 ensure(){if(this.dead||!this.config)throw new Error('Avatar não inicializado ou destruído');}
 setState(s){this.ensure();const k=stateKey(s);this.state=k;this.values=clone(this.config.states[k]);this.emit('statechange',{state:k});this.schedule();return this;}
 getState(){return this.state;}
 setParameters(p,{persist=false}={}){this.ensure();const next=params(p,true);Object.assign(this.values,next);if(persist)Object.assign(this.config.states[this.state],next);this.emit('parameterschange',{parameters:this.getParameters()});this.schedule();return this;}
 getParameters(){return clone(this.values);}
 exportConfig(){this.ensure();return clone(this.config);}
 setAudioLevel(v){this.ensure();this.audioLevel=number(v,0,1,'audioLevel');this.schedule();return this;}
 reset(){this.ensure();this.values=clone(this.config.states[this.state]);this.audioLevel=0;this.schedule();return this;}
 pause(){this.paused=true;this.stop();this.renderOnce();return this;}
 resume(){this.paused=false;this.schedule();return this;}
 stop(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;this.last=0;this.measureStart=0;this.frames=0;}
 schedule(){if(this.dead||this.lost||!this.config||document.hidden)return;if(this.paused){this.renderOnce();return;}if(!this.raf)this.raf=requestAnimationFrame(this.frame);}
 renderOnce(){if(this.dead||this.lost||!this.config||document.hidden)return;this.current=clone(this.values);this.audioCurrent=this.audioLevel;this.draw();}
 frame(now){this.raf=0;if(this.dead||this.lost||this.paused||document.hidden)return;const dt=this.last?Math.min(.05,(now-this.last)/1000):0;this.last=now;const tau=this.config.transition.timeConstantMs/1000,s=tau?1-Math.exp(-dt/tau):1;for(const k in this.current)this.current[k]+=(this.values[k]-this.current[k])*s;this.audioCurrent+=(this.audioLevel-this.audioCurrent)*s;this.phase=(this.phase+dt*this.current.rate*Math.PI/4)%(Math.PI*2);
 if(!this.measureStart)this.measureStart=now;this.frames++;if(now-this.measureStart>=1000){this.fps=this.frames*1000/(now-this.measureStart);this.frames=0;this.measureStart=now;const r=this.config.render;if(r.adaptive&&now-this.lastAdapt>2500){if(this.fps<r.targetFps*.85)this.factor=Math.max(.35,this.factor*.85);else if(this.fps>r.targetFps*1.15)this.factor=Math.min(1,this.factor*1.1);this.lastAdapt=now;}this.emit('metrics',this.getMetrics());}
 this.draw();this.schedule();}
 draw(){const gl=this.gl,c=this.canvas,r=this.config.render;const size=Math.max(1,Math.min(r.maxResolution,Math.round(Math.min(c.clientWidth,c.clientHeight)*Math.min(devicePixelRatio||1,r.maxDpr)*this.factor)));if(c.width!==size||c.height!==size){c.width=size;c.height=size;}gl.viewport(0,0,size,size);gl.useProgram(this.program);
 const p={...this.current};const a=this.config.audio;if(a.enabled&&this.state==='speaking'){p.scale=clamp(p.scale+this.audioCurrent*a.scaleGain,85,110);p.glow=clamp(p.glow+this.audioCurrent*a.glowGain,0,100);p.bright=clamp(p.bright+this.audioCurrent*a.brightnessGain,10,180);}
 const u={t:this.phase,hue:p.hue*Math.PI/180,quality:p.quality};for(const [k] of FIELDS)if(!['rate','hue','quality'].includes(k))u[k]=p[k]/100;
 for(const k in u)gl.uniform1f(this.uniforms[k],u[k]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }
 getMetrics(){return {fps:this.fps,width:this.canvas.width,height:this.canvas.height,phase:this.phase,paused:this.paused,adaptiveFactor:this.factor};}
 destroy(){if(this.dead)return;this.dead=true;this.stop();document.removeEventListener('visibilitychange',this.onVisibility);this.canvas.removeEventListener('webglcontextlost',this.onLost);this.canvas.removeEventListener('webglcontextrestored',this.onRestored);if(!this.lost){this.gl.deleteBuffer(this.buffer);this.gl.deleteProgram(this.program);}if(this.owned)this.canvas.remove();}
}
