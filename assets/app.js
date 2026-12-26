(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,calm=root.classList.contains('calm');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const rub=n=>n.toLocaleString('ru-RU').replace(/\s/g,'\u00a0')+'\u00a0₽';
let W=innerWidth,H=innerHeight,small=W<700,DPR=Math.min(devicePixelRatio||1,small?1.5:1.6);
const M={x:W*.6,y:H*.4,vx:0,vy:0,on:0,sx:W*.6,sy:H*.4};
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;M.x=e.clientX;M.y=e.clientY;M.on=1},{passive:true});

/* ============ ПЛЕЙЛИСТ: сюда добавлять треки владельца ============ */
const TRACKS=[{t:'Жук',f:'assets/music/zhuk.mp3'},{t:'Стежок',f:'assets/music/stezhok.mp3'}];

/* ============ товары ============ */
const COLOR={222607269973:'чёрный',752199173752:'чёрный',369419922123:'чёрный',437887651773:'камуфляж',657255555853:'чёрный',521737274972:'чёрный',510278584942:'белый',584503130483:'серебро',225538483093:'оранжевый',698706084282:'белый',727867381002:'белый',803604514112:'чёрный',166623901102:'белый',826854776322:'белый',135911686493:'бежевый',932497648073:'бордовый',150530141943:'чёрный',869951049172:'чёрный',402677824362:'серый',909828907442:'чёрный',109402290392:'белый',870476151352:'голубой',853848964922:'белый',437547883683:'чёрный',188295606042:'белый',764576276952:'чёрный',116375723932:'белый',144430291602:'чёрный'};
const HEX={'чёрный':'#1a1a1a','белый':'#fff','серый':'#b9b9b9','бежевый':'#d6c4a4','бордовый':'#77203a','оранжевый':'#f1561d','камуфляж':'linear-gradient(135deg,#8a6a35 50%,#4b3b1f 50%)','голубой':'#5b9ad8','серебро':'linear-gradient(135deg,#fff,#8d8d8d)'};
const ORDER=['XS','S','M','L','XL','XXL','XXXL','4XL','Без размера'];
const norm=s=>{s=s.toUpperCase();if(/ONE|ОДИН/.test(s))return['Без размера'];return s.split('-').map(x=>x==='2XL'?'XXL':x==='3XL'?'XXXL':x)};
const P=JUKE.map((p,i)=>({...p,i,t:p.t.replace(/'/g,'’'),d:p.d.replace(/\s[—-]\s/g,', ').replace(/ливня Модель/,'ливня. Модель').replace(/([а-я]) (?=(Рубашка из|Футболка ["К]|Шорты "|Базовая))/g,'$1. '),color:COLOR[p.id]||'',stock:p.s.reduce((a,x)=>a+x[1],0),z:p.s.map(x=>({n:/ONE|Один/i.test(x[0])?'Без размера':x[0],k:norm(x[0]),q:x[1]}))}));
const byId=id=>P.find(p=>p.id==id),img=(p,i,s='')=>`assets/p/${p.id}_${i}${s}.webp`;

/* ============ ткань (WebGL) ============ */
const Cloth=(()=>{
 const cv=$('#cloth'),gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
 if(!gl)return{draw(){},size(){},tex(){},ok:0};
 const vs='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
 const fs=`precision highp float;uniform vec2 uR,uM,uV;uniform float uT,uS,uOn,uK,uE;uniform vec4 uB;uniform sampler2D uX;
 float fold(vec2 p){float t=uT;vec2 q=p+vec2(.2*sin(p.y*1.7+t*.21),.15*sin(p.x*1.9-t*.17));
  return .105*sin(q.x*2.3+q.y*1.3+t*.23)+.055*sin(q.x*-1.7+q.y*3.4-t*.19)+.026*sin(q.x*6.1+q.y*2.7+t*.31)+.012*sin(q.y*9.-q.x*3.5+t*.27);}
 float hgt(vec2 p,vec2 o){float h=fold(p+o);vec2 d=p-uM;float r=dot(d,d);h-=.05*uOn*exp(-r*22.);h+=.55*dot(d,uV)*exp(-r*11.);return h;}
 float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 f=gl_FragCoord.xy,p=f/uR.y,o=vec2(0.,-uS);float e=.004;
  float h=hgt(p,o),hx=hgt(p+vec2(e,0.),o),hy=hgt(p+vec2(0.,e),o);
  vec3 n=normalize(vec3(-(hx-h)/e,-(hy-h)/e,.92));
  vec3 L=normalize(vec3(-.5,.62,.62));float df=max(dot(n,L),0.),rim=pow(1.-n.z,1.6);
  vec2 w=(f/uK+n.xy*3.5)/1.;w.y+=-uS*uR.y/uK;
  float tw=sin((w.x+w.y)*1.45),wf=sin((w.x-w.y)*2.9);
  float wv=.5+.5*tw*(.72+.28*wf);
  vec3 base=mix(vec3(.098,.092,.083),vec3(.205,.193,.174),wv);
  vec3 c=base*(.20+3.1*df*df*df)+vec3(.16,.142,.118)*rim*.75*(.6+.4*wv);
  if(uE>.001){vec2 q=(p-n.xy*.006-uB.xy)/uB.zw;q.y=1.-q.y;
   if(q.x>-.05&&q.x<1.05&&q.y>-.05&&q.y<1.05){vec2 sq=q+vec2(-.008,-.012);
    float sh=texture2D(uX,sq).a;c*=1.-.62*sh*uE;vec4 t=texture2D(uX,q);
    vec3 th=t.rgb/max(t.a,.001)*(.62+.62*df);c=mix(c,th,t.a*uE);}}
  vec2 v=f/uR-.5;c*=1.-dot(v,v)*.62;c+=(rnd(f+fract(uT))-.5)*.012;
  gl_FragColor=vec4(pow(c,vec3(.94)),1.);}`;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
 const u={};for(const k of['uR','uM','uV','uT','uS','uOn','uK','uE','uB','uX'])u[k]=gl.getUniformLocation(pr,k);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 let box=[0,0,1,1];
 return{ok:1,emb:0,
  size(){cv.width=W*DPR;cv.height=H*DPR;gl.viewport(0,0,cv.width,cv.height)},
  tex(c){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)},
  box(x,y,w,h){box=[x/H,(H-y-h)/H,w/H,h/H]},
  draw(t,s){gl.uniform2f(u.uR,cv.width,cv.height);gl.uniform2f(u.uM,M.sx/H,1-M.sy/H);gl.uniform2f(u.uV,clamp(M.vx*.02,-.6,.6),clamp(-M.vy*.02,-.6,.6));gl.uniform1f(u.uT,calm?4:t);gl.uniform1f(u.uS,s/H*.3);gl.uniform1f(u.uOn,M.on);gl.uniform1f(u.uK,DPR);gl.uniform1f(u.uE,this.emb);gl.uniform4f(u.uB,...box);gl.drawArrays(gl.TRIANGLES,0,3)}};
})();

/* ============ жук ============ */
const JN={l1:[262,700,1],l2:[262,1020,-1],l3:[270,1400,1],r1:[1416,700,-1],r2:[1416,1020,1],r3:[1410,1400,-1],a1:[566,170,1],a2:[1112,170,-1]};
const under='M'+LOGO.parts.body.split('M').filter(Boolean).sort((a,b)=>b.length-a.length).map(s=>s).find(s=>{const n=s.match(/[\d.]+/g).map(Number);let a=9e9,b=0;for(let i=0;i<n.length;i+=2){a=Math.min(a,n[i]);b=Math.max(b,n[i])}return b-a>1100});
$('#bug').innerHTML=`<svg viewBox="0 0 1680 1933"><path class="under" d="${under}"/>${Object.entries(LOGO.parts).map(([k,d])=>`<path data-k="${k}" d="${d}"/>`).join('')}</svg>`;
const Bug=(()=>{
 const el=$('#bug'),legs=Object.keys(JN).map(k=>[k,$(`[data-k=${k}]`,el),...JN[k]]);
 const b={x:W/2,y:H/2,a:0,s:.6,ph:0,st:'off',tx:0,ty:0,wait:0,v:0,tone:''};
 const tp=$('#trail path');let tr=[],cut=0;
 const size=()=>small?.32:.44;
 const pick=()=>{ // держится у краёв, чтобы не мешать
  const L=small?11:clamp(W*.017,16,28),r=Math.random(),dock=small?150:250;
  const lf=b.x<W/2;
  {const go=r<.1&&b.tone==='dark'&&scrollY>S.hero[1]?!lf:lf;b.tx=go?L:W-L;b.ty=mix(120,go?H-60:H-dock,Math.random())}};
 const set=()=>{el.style.transform=`translate(${b.x}px,${b.y}px) rotate(${b.a}rad) scale(${b.s})`;
  for(const[k,n,x,y,d]of legs){const an=k[0]==='a',g=an?Math.sin(b.ph*.35+d)*5+Music.bass*9*d:Math.sin(b.ph+(d>0?0:Math.PI))*13*Math.min(1,b.v/30);n.setAttribute('transform',`rotate(${g.toFixed(1)} ${x} ${y})`)}};
 return{b,el,set,start(){b.st='walk';pick()},
  step(dt,dy){if(b.st==='off')return;
   b.y-=dy*.06;for(const p of tr)p[1]-=dy;
   const dm=Math.hypot(M.x-b.x,M.y-b.y);
   if(M.on&&dm<110&&b.st!=='flee'){b.st='flee';const L=small?11:clamp(W*.017,16,28),up=b.y<M.y,room=up?b.y-120:H-60-b.y;b.tx=b.x<W/2?L:W-L;b.ty=clamp(b.y+(up===(room>140)?-340:340),120,b.x<W/2?H-60:H-(small?150:250))}
   if(b.y<104)b.y=104;if(b.y>H-26)b.y=H-26;
   const want=b.st==='flee'?330:b.st==='walk'?(Math.min(b.x,W-b.x)>70?130:42):0;b.v+=(want-b.v)*Math.min(1,dt*(b.st==='flee'?9:3));
   if(b.st==='idle'){b.wait-=dt;b.ph+=dt*4;if(b.wait<0){b.st='walk';pick()}}
   else{const dx=b.tx-b.x,dyy=b.ty-b.y,ds=Math.hypot(dx,dyy);
    let ta=Math.atan2(dyy,dx)+Math.PI/2+(b.st==='walk'?Math.sin(b.ph*.09)*.35:0),da=((ta-b.a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
    b.a+=da*Math.min(1,dt*(b.st==='flee'?10:2.6));b.x+=Math.sin(b.a)*b.v*dt;b.y-=Math.cos(b.a)*b.v*dt;b.ph+=b.v*dt*.34;
    if(ds<26){b.st='idle';b.wait=2+Math.random()*5}}
   b.s+=(size()-b.s)*Math.min(1,dt*2.2);
   // строчка за жуком
   const l=tr[tr.length-1];if(!l||Math.hypot(l[0]-b.x,l[1]-b.y)>7)tr.push([b.x,b.y,performance.now()]);
   while(tr.length>2&&(performance.now()-tr[0][2]>5200||tr.length>120)){cut+=Math.hypot(tr[1][0]-tr[0][0],tr[1][1]-tr[0][1]);tr.shift()}
   tp.setAttribute('d',tr.length>2?'M'+tr.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L'):'M0 0');tp.style.strokeDashoffset=(cut%14).toFixed(1);
   set()},
  tone(t){if(t!==b.tone){b.tone=t;el.className=t==='light'?'lt':t==='orange'?'orange':'';tp.style.stroke=t==='orange'?'#231a0c':''}}};
})();

/* ============ музыка ============ */
const Music=(()=>{
 const au=new Audio();au.preload='none';let i=0,ctx,an,buf,vol=+localStorage.jvol||35,off=sessionStorage.joff==='1',g=0,raf;
 const m={bass:0,playing:false,rot:0};
 const ui=()=>{root.classList.toggle('playing',m.playing);$('#track').textContent=TRACKS[i].t+(m.playing?'':off?', пауза':'');$('#deckhit').setAttribute('aria-label',m.playing?'Выключить музыку':'Включить музыку');$('#play').setAttribute('aria-label',m.playing?'Пауза':'Играть')};
 const load=n=>{i=(n+TRACKS.length)%TRACKS.length;au.src=TRACKS[i].f};
 const wire=()=>{if(an!==undefined)return;try{ctx=ctx||new(window.AudioContext||webkitAudioContext)();if(ctx.state!=='running'){ctx.resume().then(()=>{if(m.playing)wire()});return}an=ctx.createAnalyser();an.fftSize=256;an.smoothingTimeConstant=.6;ctx.createMediaElementSource(au).connect(an);an.connect(ctx.destination);buf=new Uint8Array(an.frequencyBinCount)}catch(e){an=null}};
 m.play=async()=>{if(!au.src)load(i);try{if(au.paused){g=0;au.volume=0}await au.play();m.playing=true;off=false;sessionStorage.joff='0';wire()}catch(e){m.playing=false}ui();return m.playing};
 m.stop=()=>{m.playing=false;off=true;sessionStorage.joff='1';au.pause();ui()};
 m.toggle=()=>m.playing?m.stop():m.play();
 m.go=d=>{load(i+d);m.play()};
 m.tick=dt=>{if(m.playing){g=Math.min(1,g+dt/1.6);au.volume=(vol/100)**1.6*g;if(an){an.getByteFrequencyData(buf);m.bass+=(clamp((buf[1]+buf[2]-300)/200)-m.bass)*.4}m.rot+=dt*150}else m.bass*=.9};
 au.addEventListener('ended',()=>m.go(1));
 $('#vol').value=vol;$('#vol').addEventListener('input',e=>{vol=+e.target.value;localStorage.jvol=vol;if(vol>0&&!m.playing)m.play();if(vol===0&&m.playing)m.stop()});
 $('#play').onclick=$('#deckhit').onclick=()=>m.toggle();$('#prev').onclick=()=>m.go(-1);$('#next').onclick=()=>m.go(1);
 // музыку включает ответ «Да» в заставке (клик нужен браузеру) или сам магнитофон
 m.ready=()=>{au.preload='auto';load(i)};m.no=()=>{off=true;sessionStorage.joff='1';ui()};
 let hide;const pl=$('#player'),dk=$('#deckhit'),show=()=>{clearTimeout(hide);if(!Deck.big)pl.classList.add('on')},later=()=>{clearTimeout(hide);hide=setTimeout(()=>pl.classList.remove('on'),small?4500:900)};
 for(const e of[pl,dk]){e.addEventListener('pointerenter',show);e.addEventListener('pointerleave',later);e.addEventListener('focusin',show);e.addEventListener('focusout',later);e.addEventListener('click',()=>{show();if(small)later()})}
 m.ui=ui;return m;
})();

/* магнитофон: внизу справа, а в «круге» выезжает в центр */
const Deck=(()=>{const el=$('#deck'),rs=$$('.reel',el),sp=$$('.spk',el);let bw=560,dock=210;
 return{big:false,size(){bw=Math.round(small?W*.8:Math.min(W*.35,H*.56));dock=small?112:Math.min(184,W*.14);el.style.setProperty('--dw',bw+'px');root.style.setProperty('--dock',dock+'px')},
 draw(k,sp2){const bh=bw*.84,s=mix(dock/bw,1,k),x0=W-dock-(small?8:18),y0=H-dock*.84-(small?8:12),x1=(W-bw)/2,y1=H-bh-H*(small?.05:.035);
  const x=mix(x0,x1,k),y=mix(y0,y1,k)-Math.sin(k*Math.PI)*H*.05,r=clamp(sp2*.012,-5,5)*k;
  el.style.transform=`translate(${x.toFixed(1)}px,${(y-Music.bass*3*s).toFixed(1)}px) scale(${s.toFixed(4)}) rotate(${r.toFixed(2)}deg)`;
  this.big=k>.4;if(this.big)$('#player').classList.remove('on');
  Music.rot+=sp2*.35*k;rs[0].style.transform=`rotate(${-Music.rot.toFixed(1)}deg)`;rs[1].style.transform=`rotate(${(-Music.rot*.86).toFixed(1)}deg)`;
  for(const q of sp)q.style.transform=`scale(${(1+Music.bass*.045).toFixed(3)})`}}})();

/* ============ волна ============ */
class Wave{constructor(cv,parts,dir){this.cv=cv;this.c=cv.getContext('2d');this.parts=parts;this.dir=dir;this.x=0;this.bug=new Path2D(Object.values(LOGO.parts).join(''))}
 size(){const r=this.cv.getBoundingClientRect();this.w=r.width;this.h=r.height;const d=Math.min(DPR,1.5);this.cv.width=this.w*d;this.cv.height=this.h*d;this.d=d;this.fs=Math.min(this.h*.40,this.w*(small?.17:.115));this.c.font=`800 ${this.fs}px Rubik`;this.gl=[];let x=0;
  for(const p of this.parts){for(const ch of p){const w=this.c.measureText(ch).width-this.fs*.02;this.gl.push([ch,x+w/2]);x+=w}x+=this.fs*.35;this.gl.push([null,x+this.fs*.38]);x+=this.fs*1.1}this.len=x}
 draw(t,vel){const c=this.c,r=this.cv.getBoundingClientRect();if(r.bottom<0||r.top>H)return;this.x+=(1.5+Math.min(26,Math.abs(vel)*.5))*this.dir*(calm?0:1);this.am=mix(this.am||.2,.23+Math.min(.1,Math.abs(vel)*.002),.08);
  c.setTransform(this.d,0,0,this.d,0,0);c.clearRect(0,0,this.w,this.h);c.font=`800 ${this.fs}px Rubik`;c.textAlign='center';c.textBaseline='middle';
  const A=this.h*this.am,k=2*Math.PI/Math.max(this.w*.62,this.fs*6),my=M.y-r.top,mx=M.x;
  const f=x=>this.h*.52+Math.sin(x*k+t*.9*this.dir)*A;
  let off=((-this.x)%this.len+this.len)%this.len-this.len;
  for(;off<this.w+this.fs;off+=this.len)for(const[ch,gx]of this.gl){const x=off+gx;if(x<-this.fs||x>this.w+this.fs)continue;
   let y=f(x);const a=Math.atan(Math.cos(x*k+t*.9*this.dir)*A*k),dx=x-mx,dy=y-my,q=M.on?Math.exp(-(dx*dx+dy*dy)/(this.fs*this.fs*1.6)):0;y+=Math.sign(dy||1)*q*this.fs*.34;
   c.save();c.translate(x,y);c.rotate(a+q*.12*Math.sign(dx));
   if(ch===null){const s=this.fs*.78/1933;c.rotate(Math.PI/2*this.dir);c.scale(s,s);c.translate(-840,-966);c.fillStyle='#ff5a1f';c.fill(this.bug)}else{c.fillStyle='#ece6da';c.fillText(ch,0,this.fs*.04)}
   c.restore()}}}
const waves=[new Wave($('#wave canvas'),['дропаем вещи','с авторскими принтами','санкт-петербург','с 2023'],1),new Wave($('.wave2'),['ползём дальше','до следующего дропа'],-1)];

/* ============ круг ============ */
const Orbit=(()=>{
 const L=[[437887651773,'Камыши','#d9d0bd','#5b4a2c',1.02],[225538483093,'Шоппер','#a9a59d','#fff',.80],[803604514112,'К’мон','#e6c94a','#3b3208',1.02],[932497648073,'Бургунди','#cdbfa6','#6b2233',1.02],[752199173752,'Business','#f1561d','#fff',.94],[521737274972,'Манжеты','#b8b4ab','#fff',1.02],[584503130483,'Булавка','#5d1f30','#fff',1.5]];
 const ring=$('#ring'),n=L.length,step=2*Math.PI/n;let its=[],R,D;
 const zig=(w,h,z)=>{const p=[],nx=Math.round(w/z),ny=Math.round(h/z),zx=w/nx,zy=h/ny,d=z*.5;for(let i=0;i<nx;i++)p.push([i*zx,0],[i*zx+zx/2,d]);for(let i=0;i<ny;i++)p.push([w,i*zy],[w-d,i*zy+zy/2]);for(let i=nx;i>0;i--)p.push([i*zx,h],[i*zx-zx/2,h-d]);for(let i=ny;i>0;i--)p.push([0,i*zy],[d,i*zy-zy/2]);return'polygon('+p.map(q=>q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px').join(',')+')'};
 L.forEach(([id,nm,c,l],i)=>{const p=byId(id);
  const w=document.createElement('div');w.className='it';w.innerHTML=`<span class="wd" aria-hidden="true">${nm}</span>`;ring.append(w);
  const e=document.createElement('div');e.className='it';e.innerHTML=`<button type="button" class="sw" style="--c:${c};--l:${l}" aria-label="${p.t}, ${rub(p.p)}"><span class="cap">${p.t}<em>${rub(p.p)}</em></span><span class="cut"></span><img src="assets/p/${id}_cut.webp" alt=""><span class="ref" aria-hidden="true"><span class="cut"></span><img src="assets/p/${id}_cut.webp" alt=""></span></button>`;
  e.firstChild.onclick=()=>openProduct(id);ring.append(e);its.push([w,i*step-step*.5,0],[e,i*step,1])});
 return{size(){R=small?W*1.9:Math.max(W*.88,820);D=small?W*1.5:W*.86;ring.parentNode.style.perspective=D+'px';
   L.forEach(([,,,,asp],i)=>{const h=Math.min(H*(small?.36:.45),W*(small?.8:.33)),wd=h*asp,s=$('.sw',its[i*2+1][0]);s.style.width=wd+'px';s.style.height=h+'px';const z=zig(wd,h,small?11:16);$$('.cut',s).forEach(c=>c.style.clipPath=z);const wl=$('.wd',its[i*2][0]);wl.style.fontSize='100px';const gap=(step*R-wd)*1.02;wl.style.fontSize=Math.min(small?W*.3:H*.34,gap/wl.offsetWidth*100)+'px'})},
  draw(p){if(calm)return;const rot=p*(2*Math.PI-step)+mix(-.42,0,ss(0,.05,p));
   for(const[e,a,isImg]of its){let th=a-rot;th=((th+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;const vis=Math.abs(th)<1.25;e.style.visibility=vis?'visible':'hidden';if(!vis)continue;
    const rr=isImg?R*.955:R;e.style.transform=`translateZ(${(D*.12+R*.86).toFixed(0)}px) rotateY(${(-th).toFixed(4)}rad) translateZ(${-rr.toFixed(0)}px)`;
    if(isImg)e.firstChild.style.filter=`brightness(${(1-.68*ss(.2,.9,Math.abs(th))).toFixed(2)})`;else e.style.opacity=mix(.96,.2,ss(.3,.95,Math.abs(th))).toFixed(3)}}}})();

/* ============ молния ============ */
const Zip=(()=>{const cv=$('#zip canvas'),c=cv.getContext('2d');let d=1,pat,bug=new Path2D(Object.values(LOGO.parts).join('')),sw=0,swv=0;
 let cur=0;return{in(x,y){return Math.abs(x-W/2)<cur(y)-14},size(){cur=()=>0;d=Math.min(DPR,1.5);cv.width=W*d;cv.height=H*d;const t=document.createElement('canvas');t.width=t.height=8;const x=t.getContext('2d');x.fillStyle='#1b1a18';x.fillRect(0,0,8,8);x.strokeStyle='#262420';x.lineWidth=1.6;for(let i=-8;i<16;i+=4){x.beginPath();x.moveTo(i,8);x.lineTo(i+8,0);x.stroke()}pat=c.createPattern(t,'repeat')},
 draw(p,vel){c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);if(p>=.995)return;
  const go=ss(0,.72,p),sy=mix(-40,H+130,go),ap=ss(.6,1,p)*W*.72,A=W*(small?.42:.30),z=small?12:15,tw=small?20:28;
  const o=y=>y<sy?A*Math.pow((sy-y)/H,1.45)+ap*(1-Math.exp(-(sy-y)/H*2.4)):0;
  cur=o;swv+=(vel*.0025-sw*.09-swv*.09);sw+=swv;
  for(const s of[-1,1]){
   const E=[];for(let y=-20;y<=H+20;y+=8)E.push([W/2+s*(o(y)+z*.36),y]);
   c.save();c.shadowColor='rgba(0,0,0,.42)';c.shadowBlur=34*d;c.beginPath();c.moveTo(s<0?-60:W+60,-20);for(const q of E)c.lineTo(q[0]+s*4,q[1]);c.lineTo(s<0?-60:W+60,H+20);c.closePath();c.fillStyle=pat;c.fill();c.shadowColor='transparent';const fg=c.createLinearGradient(W/2,0,s<0?0:W,H*.5);[[0,.34],[.18,.02],[.36,.3],[.55,.05],[.75,.36],[1,.1]].forEach(q=>fg.addColorStop(q[0],`rgba(8,7,6,${q[1]})`));c.fillStyle=fg;c.fill();c.restore();
   // тесьма и строчка
   c.lineWidth=tw;c.strokeStyle='#2b2925';c.beginPath();E.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0]+s*(tw/2+3),q[1]));c.stroke();
   c.lineWidth=2;c.setLineDash([9,6]);c.strokeStyle='#ff5a1f';for(const k of[tw+12]){c.beginPath();E.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0]+s*k,q[1]));c.stroke()}c.setLineDash([]);
   // зубцы
   for(let y=-20+(s>0?z/2:0);y<H+20;y+=z){const x=W/2+s*o(y),dx=(o(y+2)-o(y-2))/4*s,a=Math.atan(-dx);if(Math.abs(y-sy)<z*1.2)continue;c.save();c.translate(x,y);c.rotate(a);const g=c.createLinearGradient(0,-z*.3,0,z*.3);g.addColorStop(0,'#f2ece0');g.addColorStop(.5,'#b1aa9d');g.addColorStop(1,'#5f5a51');c.fillStyle=g;c.beginPath();c.roundRect(s<0?-z*.62:-z*.38,-z*.27,z,z*.54,z*.14);c.fill();c.restore()}}
  // бегунок
  const k=small?.8:1.1;c.save();c.translate(W/2,sy);c.scale(k,k);c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=18*d;c.shadowOffsetY=8*d;
  let g=c.createLinearGradient(-30,0,30,0);g.addColorStop(0,'#6e6a62');g.addColorStop(.3,'#f6f1e7');g.addColorStop(.62,'#a7a196');g.addColorStop(1,'#4d4942');c.fillStyle=g;c.beginPath();c.moveTo(-30,-26);c.quadraticCurveTo(0,-8,30,-26);c.lineTo(20,34);c.quadraticCurveTo(0,42,-20,34);c.closePath();c.fill();
  c.rotate(clamp(sw,-.8,.8));c.strokeStyle=g;c.lineWidth=7;c.beginPath();c.roundRect(-9,2,18,34,9);c.stroke();
  c.translate(0,30);c.fillStyle='#ff5a1f';c.beginPath();c.roundRect(-34,0,68,86,12);c.fill();c.shadowColor='transparent';c.strokeStyle='rgba(35,26,12,.45)';c.lineWidth=1.6;c.setLineDash([5,4]);c.beginPath();c.roundRect(-28,6,56,74,8);c.stroke();c.setLineDash([]);
  c.scale(.0262,.0262);c.translate(-840,-966+1640);c.fillStyle='#231a0c';c.fill(bug);c.restore()}}})();

/* ============ булавка: рисуем на холсте размером с экран, поэтому увеличение не ест видеопамять ============ */
const Pin=(()=>{const cv=$('#pin'),c=cv.getContext('2d'),im=new Image(),AR=515/1568,PAD=70;let d=1,w=0,h=0,sh=null,t0=0,clean=true;
 im.onload=()=>{const s=document.createElement('canvas');s.width=784+PAD*2;s.height=Math.round(784*AR)+PAD*2;const x=s.getContext('2d');x.filter='blur(5px)';x.drawImage(im,PAD,PAD,784,784*AR);x.filter='none';x.globalCompositeOperation='source-in';x.fillStyle='#000';x.fillRect(0,0,s.width,s.height);sh=s};im.src='assets/img/pin.webp';
 return{size(){w=cv.clientWidth;h=cv.clientHeight;d=DPR;cv.width=Math.round(w*d);cv.height=Math.round(h*d);clean=true},
 draw(p,now){if(!sh||root.classList.contains('intro')||p>=.87){if(!clean){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);clean=true}return}
  if(!t0)t0=now;clean=false;
  const e=calm||!Intro?1:clamp((now-t0)/1.05),q=e-1,ez=1+2.2*q*q*q+1.2*q*q,k=ss(.04,1,p),s=Math.exp(k*3.1),pw=small?w*1.12:Math.min(w*.88,h*1.5),ph=pw*AR;
  const A=small?-14:-4,ra=A*Math.PI/180,px=-.451*pw,py=-.075*pw,qx=px*Math.cos(ra)-py*Math.sin(ra),qy=px*Math.sin(ra)+py*Math.cos(ra),m=ss(0,.75,p);
  const x=w/2-qx*s*m,y=h*(small?.36:.41)+(-qy*s+h*.09)*m-(1-ez)*h*.34,z=s*(1+(1-ez)*.25),a=ra-(1-ez)*.26;
  const put=o=>{c.setTransform(d,0,0,d,0,0);c.translate(x+o*s,y+o*3*s);c.rotate(a);c.scale(z,z)},pin=()=>c.drawImage(im,-pw/2,-ph/2,pw,ph),r0=cv.getBoundingClientRect().top;
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,cv.width,cv.height);c.imageSmoothingQuality='high';
  const f=pw/784,shade=()=>{c.globalAlpha=.6;put(pw*.0075);c.drawImage(sh,-pw/2-PAD*f,-ph/2-PAD*f,sh.width*f,sh.height*f);c.globalAlpha=1};
  put(0);pin();c.globalCompositeOperation='source-atop';shade();
  c.setTransform(d,0,0,d,0,0);const R=w*.16*Math.sqrt(s),g=c.createRadialGradient(M.sx,M.sy-r0,0,M.sx,M.sy-r0,R);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.45,'rgba(255,176,130,.35)');g.addColorStop(.8,'rgba(255,176,130,0)');
  c.globalCompositeOperation='overlay';c.fillStyle=g;c.fillRect(0,0,w,h);c.globalCompositeOperation='destination-in';put(0);pin();
  c.globalCompositeOperation='destination-over';shade();
  c.globalCompositeOperation='source-over';cv.style.opacity=(Math.min(1,e*3)*(1-ss(.6,.86,p))).toFixed(3)}}})();

/* ============ заставка: вышивка ============ */
const Intro=(()=>{if(!root.classList.contains('intro'))return null;
 const ST=LOGO.st,tot=ST.reduce((a,r)=>a+r.length/4,0),K=2.2,cv=document.createElement('canvas');cv.width=420*K+20;cv.height=LOGO.h*K+20;const c=cv.getContext('2d');c.lineCap='round';c.translate(10,10);
 const flat=[];ST.forEach(r=>{for(let i=0;i<r.length;i+=4)flat.push([r[i]/10*K,r[i+1]/10*K,r[i+2]/10*K,r[i+3]/10*K])});
 let done=0,t0=0,phase=0,pr=0,pt=0,ans=false,end=false,bx,by,bw,bh;const T=3.0,nd=$('.ndl'),th=$('.thr path'),ct=$('#count');
 const place=()=>{bh=Math.min(H*(small?.52:.58),W*.82*1.15);bw=bh*cv.width/cv.height;bx=(W-bw)/2;by=(H-bh)/2-H*(small?.09:.07);Cloth.box(bx,by,bw,bh)};
 const stitch=i=>{const[a,b,x,y]=flat[i],g=c.createLinearGradient(a,b,x,y),v=(i%3)*5;g.addColorStop(0,`rgb(${150+v},${143+v},${130+v})`);g.addColorStop(.35,`rgb(${246-v},${240-v},${228-v})`);g.addColorStop(.7,`rgb(${226-v},${219-v},${205-v})`);g.addColorStop(1,'rgb(132,125,113)');c.strokeStyle=g;c.lineWidth=2.0*K;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()};
 const finish=fast=>{if(phase)return;phase=1;while(done<tot)stitch(done++);Cloth.tex(cv);t0=performance.now()/1000;const b=Bug.b;b.x=W/2;b.y=by+bh/2;b.s=bh*(1933/(1933+88))/115;b.a=0;b.ph=0;$('#needle').style.opacity=0;if(fast)t0-=.35};
 // пока не ответили на «Качаем бит?», сайт ждёт с готовой вышивкой; после ответа иголка дошивает быстро
 for(const e of [$('#top'),$('#main')])e.inert=true;
 const answer=yes=>{if(ans)return;ans=true;yes?Music.play():Music.no();$('#ask').classList.add('done')};
 $('#yes').onclick=()=>answer(true);$('#no').onclick=()=>answer(false);
 addEventListener('keydown',e=>{if(e.key==='Escape')answer(false)});
 return{place,get end(){return end},step(now){if(end)return;
  if(!t0)t0=now;const t=now-t0,b=Bug.b;
  if(!phase){Cloth.emb=1;pr=clamp(pr+Math.min(.05,now-(pt||now))/T*(ans?5:1));pt=now;const k=pr,n=Math.min(tot,Math.floor(tot*(k<.5?2*k*k*.9+k*.1:1-(1-k)*(1-k)*2*.9-(1-k)*.1)));if(n>done){while(done<n)stitch(done++);Cloth.tex(cv)}
   const q=flat[Math.max(0,done-1)],sd=done%2?0:2,nx=bx+(q[sd]+10)/cv.width*bw,ny=by+(q[sd+1]+10)/cv.height*bh,up=Math.abs(Math.sin(now*17))*26;
   nd.style.transform=`translate(${nx}px,${ny-up}px) rotate(24deg)`;const ex=nx+Math.sin(.42)*150,ey=ny-up-Math.cos(.42)*150;
   th.setAttribute('d',`M${ex} ${ey}C${ex+90} ${ey+130+Math.sin(now*3)*30} ${W*.86} ${ey+190} ${W+40} ${H*.18+Math.sin(now*2)*30}`);
   ct.textContent=done.toLocaleString('ru-RU')+' стежков';if(k>=1){$('#needle').style.opacity=0;if(ans)finish()}}
  else{ // ожил
   if(t<.45){Bug.el.style.opacity=ss(0,.2,t);Cloth.emb=1-ss(.05,.3,t);b.v=60;b.ph+=.5;b.a=Math.sin(t*34)*.035;Bug.set()}
   else{Cloth.emb=0;end=true;root.classList.remove('intro');for(const e of [$('#top'),$('#main')])e.inert=false;b.v=80;Bug.start();b.tx=small?20:36;b.ty=H*.5;setTimeout(reveal,200)}}}}})();
if(Intro)Bug.el.style.opacity=0;

/* ============ каталог ============ */
const F={stock:false,cat:'Все',min:0,max:0,size:new Set,color:new Set,sort:'def'};
const PMIN=Math.floor(Math.min(...P.map(p=>p.p))/500)*500,PMAX=Math.ceil(Math.max(...P.map(p=>p.p))/500)*500;F.min=PMIN;F.max=PMAX;
const cats=['Все','Футболки','Лонгсливы','Рубашки','Толстовки','Куртки','Шорты','Аксессуары','Последний шанс'].filter(c=>c==='Все'||P.some(p=>p.c.includes(c)));
const card=p=>{const o=!p.stock,av=p.z.filter(z=>z.q>0);return`<article class="card${o?' out':''}" data-id="${p.id}"><span class="ph"><img loading="lazy" src="${img(p,0,'s')}" alt="${p.t}"><img loading="lazy" src="${img(p,Math.min(1,p.n-1),'s')}" alt="">${o||p.m?`<b class="tag">${o?'Нет в наличии':/штук/.test(p.m)?(p.stock<6?'Осталось '+p.stock:'Серебро 925'):p.m.replace('!!','!')}</b>`:''}<svg class="st" aria-hidden="true"><rect/></svg></span><h3><button type="button" data-go="${p.id}">${p.t}</button></h3><p class="price">${p.old>p.p?`<span class="sale">${rub(p.p)}</span><s>${rub(p.old)}</s>`:rub(p.p)}</p>${o?'':`<div class="quick">${av.map(z=>`<button type="button" data-add="${p.id}" data-z="${z.n}" aria-label="В корзину, ${z.n}">${z.n==='Без размера'?'В корзину':z.n}</button>`).join('')}</div>`}</article>`};
const match=(p,skip)=>(!F.stock||p.stock>0)&&(skip==='cat'||F.cat==='Все'||p.c.includes(F.cat))&&p.p>=F.min&&p.p<=F.max&&(!F.size.size||p.z.some(z=>(!F.stock||z.q>0)&&z.k.some(k=>F.size.has(k))))&&(!F.color.size||F.color.has(p.color));
const word=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
const grid=$('#grid');grid.innerHTML=P.map(card).join('');const cards=new Map($$('.card',grid).map(e=>[+e.dataset.id,e]));
function apply(anim=true){
 const old=new Map;if(anim&&!calm)for(const[id,e]of cards)if(!e.hidden)old.set(id,e.getBoundingClientRect());
 const by={def:(a,b)=>(b.stock>0)-(a.stock>0)||a.i-b.i,asc:(a,b)=>a.p-b.p,desc:(a,b)=>b.p-a.p,name:(a,b)=>a.t.localeCompare(b.t,'ru')}[F.sort];
 const L=P.filter(p=>match(p)).sort(by),on=new Set(L.map(p=>p.id));
 for(const[id,e]of cards)e.hidden=!on.has(id);for(const p of L)grid.append(cards.get(p.id));
 for(const id of on){const e=cards.get(id),a=old.get(id),b=e.getBoundingClientRect();if(!anim||calm||b.top>H*1.5)continue;
  if(a){if(a.left!==b.left||a.top!==b.top)e.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'})}
  else e.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})}
 $('#found').textContent=L.length+' '+word(L.length,'вещь','вещи','вещей');$('#empty').hidden=!!L.length;$('#fapply').textContent=L.length?'Показать '+L.length:'Ничего не нашлось';
 const n=(F.stock?1:0)+(F.cat!=='Все'?1:0)+(F.min>PMIN||F.max<PMAX?1:0)+F.size.size+F.color.size;$('#fcount').textContent=n?'('+n+')':'';$('#freset').style.visibility=n?'visible':'hidden';
 $('#fcat').innerHTML=cats.map(c=>`<button type="button" data-v="${c}" aria-pressed="${F.cat===c}">${c}<sup>${P.filter(p=>match(p,'cat')&&(c==='Все'||p.c.includes(c))).length}</sup></button>`).join('');
 $$('#fsize button').forEach(b=>b.setAttribute('aria-pressed',F.size.has(b.dataset.v)));$$('#fcolor button').forEach(b=>b.setAttribute('aria-pressed',F.color.has(b.dataset.v)));
 $('#pmin').value=F.min;$('#pmax').value=F.max;$('#fstock').checked=F.stock;$('#vmin').textContent='от '+rub(F.min);$('#vmax').textContent='до '+rub(F.max);
 $('#range').style.setProperty('--a',(F.min-PMIN)/(PMAX-PMIN)*100+'%');$('#range').style.setProperty('--b',(PMAX-F.max)/(PMAX-PMIN)*100+'%');measure()}
for(const e of[$('#pmin'),$('#pmax')]){e.min=PMIN;e.max=PMAX;e.step=100}
$('#fsize').innerHTML=ORDER.filter(s=>P.some(p=>p.z.some(z=>z.k.includes(s)))).map(s=>`<button type="button" data-v="${s}">${s}</button>`).join('');
$('#fcolor').innerHTML=[...new Set(P.map(p=>p.color))].filter(Boolean).map(s=>`<button type="button" data-v="${s}"><i style="--c:${HEX[s]}"></i>${s}</button>`).join('');
$('#fstock').onchange=e=>{F.stock=e.target.checked;apply()};
$('#fcat').onclick=e=>{const b=e.target.closest('button');if(b){const v=b.dataset.v;F.cat=v;apply();$(`#fcat [data-v="${v}"]`).focus({preventScroll:true})}};
for(const[id,s]of[['#fsize',F.size],['#fcolor',F.color]])$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;s.has(v)?s.delete(v):s.add(v);apply()};
$('#pmin').oninput=e=>{F.min=Math.min(+e.target.value,F.max-100);apply()};$('#pmax').oninput=e=>{F.max=Math.max(+e.target.value,F.min+100);apply()};
$('#sort').onchange=e=>{F.sort=e.target.value;apply()};
$('#freset').onclick=$('#ereset').onclick=()=>{F.stock=false;F.cat='Все';F.min=PMIN;F.max=PMAX;F.size.clear();F.color.clear();apply()};
const fl=$('#filters'),ft=v=>{fl.classList.toggle('on',v);if(v)$('#fclose').focus();else $('#fopen').focus({preventScroll:true})};$('#fopen').onclick=()=>ft(true);$('#fclose').onclick=$('#fapply').onclick=()=>ft(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&fl.classList.contains('on'))ft(false)});
document.addEventListener('pointerdown',e=>{if(fl.classList.contains('on')&&!fl.contains(e.target))ft(false)});
grid.onclick=e=>{const a=e.target.closest('[data-add]'),g=e.target.closest('[data-go]');if(a)add(+a.dataset.add,a.dataset.z,a);else if(g)openProduct(+g.dataset.go)};

/* ============ товар ============ */
const pd=$('#product'),cd=$('#cart');
function openProduct(id){const p=byId(id),av=p.z.filter(z=>z.q>0);let z=av.length===1?av[0]:null;
 $('#pbody').innerHTML=`<div class="x"><button type="button" data-x>Закрыть</button></div><div class="pv"><div class="gal">${Array.from({length:p.n},(_,i)=>`<img src="${img(p,i)}" alt="${p.t}, фото ${i+1}" ${i>1?'loading="lazy"':''}>`).join('')}</div><div class="pinfo"><h2>${p.t}</h2><p class="price">${p.old>p.p?`<span class="sale">${rub(p.p)}</span><s>${rub(p.old)}</s>`:rub(p.p)}</p><div class="sizes" role="group" aria-label="Размер">${p.z.map(x=>`<button type="button" data-s="${x.n}" ${x.q?'':'disabled'} aria-pressed="${z===x}">${x.n}</button>`).join('')}</div><p class="left"></p>${p.stock?'<button type="button" class="btn" id="padd"></button>':'<a class="btn" href="https://t.me/juke_brand" rel="noopener">Следить за дропами в Telegram</a>'}<div class="ds"><p>${DESC[p.id]||p.d}</p><p>СДЭК до пункта выдачи 500 ₽. По Петербургу 1–⁠2 дня, по России от 2 до 5 рабочих дней. Обмен и возврат 14 дней.</p></div></div></div>`;
 const up=()=>{const b=$('#padd'),l=$('.left',pd);if(b)b.textContent=z?'В корзину за '+rub(p.p):'Выберите размер';l.textContent=!p.stock?'Сейчас нет в наличии':z?(z.q<4?`Осталось ${z.q}`:'В наличии'):'';$$('.sizes button',pd).forEach(b=>b.setAttribute('aria-pressed',!!z&&b.dataset.s===z.n))};up();
 $('.sizes',pd).onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){z=p.z.find(x=>x.n===b.dataset.s);up()}};
 if($('#padd'))$('#padd').onclick=()=>{if(!z){$('.sizes button:not([disabled])',pd).focus();return}add(p.id,z.n);pd.close();openCart()};
 pd.showModal();pd.scrollTop=0}
// в исходном каталоге цвет в описании этих вещей не совпадает с фото
const DESC={222607269973:'Оверсайз футболка чёрного цвета с принтом на спине и на груди.',166623901102:'Оверсайз футболка белого цвета с объёмным принтом на груди и на спине.'};
for(const d of[pd,cd])d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()});

/* ============ корзина ============ */
let C=[];try{C=JSON.parse(localStorage.jcart||'[]').filter(x=>byId(x.id)?.z.some(z=>z.n===x.z&&z.q>0))}catch(e){}
const GIFT=7000,SHIP=500,qmax=x=>byId(x.id).z.find(z=>z.n===x.z).q;
function save(hit){localStorage.jcart=JSON.stringify(C);const n=C.reduce((a,x)=>a+x.q,0);$$('[data-count]').forEach(b=>{b.textContent=n;if(hit){b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}})}
function add(id,z,btn){const x=C.find(c=>c.id===id&&c.z===z);if(x)x.q=Math.min(x.q+1,qmax(x));else C.push({id,z,q:1});save(true);$('#top').classList.remove('hide');if(btn){const t=btn.textContent;btn.textContent='Есть';setTimeout(()=>btn.textContent=t,900)}}
function openCart(step=1){const b=$('#cbody'),sum=C.reduce((a,x)=>a+x.q*byId(x.id).p,0),X='<div class="x"><button type="button" data-x>Закрыть</button></div>';
 if(!C.length)b.innerHTML=X+'<div class="cv"><h2>Корзина</h2><p>Пока пусто. Жук ждёт.</p><button type="button" class="btn" data-x>К вещам</button></div>';
 else if(step===1)b.innerHTML=X+`<div class="cv"><h2>Корзина</h2>${C.map((x,i)=>{const p=byId(x.id);return`<div class="ci"><img src="${img(p,0,'s')}" alt=""><div><b>${p.t}</b><p>${x.z}, ${rub(p.p)}</p></div><div class="qty"><button type="button" data-q="${i},-1" aria-label="Меньше">−</button><span>${x.q}</span><button type="button" data-q="${i},1" aria-label="Больше" ${x.q>=qmax(x)?'disabled style="opacity:.35"':''}>+</button></div></div>`}).join('')}<div class="gp" style="--w:${Math.min(100,sum/GIFT*100)}%">${sum>=GIFT?'Шоппер едет к вам в подарок':'До шоппера в подарок '+rub(GIFT-sum)}<div><i></i></div></div><div class="sum"><div><span>Вещи</span><span>${rub(sum)}</span></div><div><span>СДЭК до пункта выдачи</span><span>${rub(SHIP)}</span></div><div class="tot"><span>Итого</span><span>${rub(sum+SHIP)}</span></div></div><button type="button" class="btn" data-step="2">Оформить</button></div>`;
 else b.innerHTML=X+`<div class="cv"><h2>Оформление</h2><button type="button" class="back" data-step="1">Вернуться в корзину</button><form class="form"><label>Имя и фамилия<input type="text" name="n" autocomplete="name" required></label><label>Телефон<input type="tel" name="p" autocomplete="tel" placeholder="+7" required></label><label>Почта для чека и трек-номера<input type="email" name="e" autocomplete="email" required></label><label>Город и пункт выдачи СДЭК<input type="text" name="c" autocomplete="address-level2" required></label><fieldset class="pay"><legend>Оплата</legend><label><input type="radio" name="pay" checked>СБП, через приложение банка</label><label><input type="radio" name="pay">T-Pay</label><label><input type="radio" name="pay">Карта</label><label><input type="radio" name="pay">Долями, частями</label></fieldset><label class="ok"><input type="checkbox" required><span>Согласен на обработку <a href="https://juke-brand.ru/privacy">персональных данных</a> и с <a href="https://juke-brand.ru/offer">офертой</a></span></label><button class="btn">Оплатить ${rub(sum+SHIP)}</button><p class="note">Это макет: деньги не спишутся, данные никуда не уйдут.</p></form></div>`;
 if(!cd.open)cd.showModal();cd.scrollTop=0;
 const f=$('form',b);if(f)f.onsubmit=e=>{e.preventDefault();b.innerHTML=X+'<div class="cv"><h2>Макет сработал</h2><p>Здесь откроется страница оплаты Т-Банка. Сейчас заказ никуда не отправлен, корзина на месте.</p><button type="button" class="btn" data-x>Вернуться на сайт</button></div>'}}
cd.addEventListener('click',e=>{const q=e.target.closest('[data-q]'),s=e.target.closest('[data-step]');if(q){const[i,d]=q.dataset.q.split(',').map(Number);C[i].q=Math.min(C[i].q+d,qmax(C[i]));if(C[i].q<1)C.splice(i,1);save();openCart()}else if(s)openCart(+s.dataset.step)});
$('[data-open=cart]').onclick=()=>openCart();save();

/* ============ появление и прокрутка ============ */
const io=new IntersectionObserver(es=>{for(const e of es){if(root.classList.contains('intro'))continue;if(e.isIntersecting)e.target.classList.add('in');else if(e.boundingClientRect.top>H)e.target.classList.remove('in')}},{threshold:0,rootMargin:'0px 0px -8% 0px'});
$$('.rv').forEach((e,i)=>io.observe(e));function reveal(){$$('.rv').forEach(e=>{if(e.getBoundingClientRect().top<H)e.classList.add('in')})}
const S={},ids=['hero','wave','orbit','zip','catalog'],tones=$$('[data-tone]'),pars=$$('[data-par]');
function measure(){const y=scrollY;for(const i of ids){const r=$('#'+i).getBoundingClientRect();S[i]=[r.top+y,r.height]}S.tones=tones.map(e=>{const r=e.getBoundingClientRect();return[r.top+y,r.bottom+y,e.dataset.tone]})}
function resize(){W=innerWidth;H=innerHeight;small=W<700;DPR=Math.min(devicePixelRatio||1,small?1.5:1.6);Cloth.size();Deck.size();Orbit.size();Zip.size();Pin.size();waves.forEach(w=>w.size());if(Intro&&!Intro.end)Intro.place();measure()}
let rw=W;addEventListener('resize',()=>{if(small&&innerWidth===rw&&Math.abs(innerHeight-H)<140)return;rw=innerWidth;resize()});
const toneAt=y=>{for(const[a,b,t]of S.tones)if(y>=a&&y<b)return t;return'dark'};
const top=$('#top'),htxt=$('.herotext');
let sy=scrollY,ly=scrollY,vel=0,last=performance.now(),dir=0,lastMode;
function frame(ms){const dt=Math.min(.05,(ms-last)/1000),now=ms/1000;last=ms;const y=scrollY,dy=y-ly;ly=y;
 sy=calm?y:sy+(y-sy)*(1-Math.pow(.86,dt*60));if(Math.abs(y-sy)<.3)sy=y;vel+=(dy-vel)*.14;
 const ox=M.sx,oy=M.sy;M.sx+=(M.x-M.sx)*Math.min(1,dt*9);M.sy+=(M.y-M.sy)*Math.min(1,dt*9);M.vx=M.sx-ox;M.vy=M.sy-oy;
 if(Intro&&!Intro.end)Intro.step(now);
 const zp=(S.zip[0]),zq=clamp((sy-zp)/(S.zip[1]-H));
 if(sy<zp+2)Cloth.draw(now,sy);
 // первый экран: пролёт сквозь кольцо булавки
 if(sy<S.hero[0]+S.hero[1]){const p=calm?0:clamp(sy/Math.max(1,S.hero[1]-H));Pin.draw(p,now);
  htxt.style.transform=`translateY(${(-p*H*.35).toFixed(1)}px)`;htxt.style.opacity=(1-ss(.08,.38,p)).toFixed(3);}
 for(const w of waves)w.draw(now,vel);
 const oa=S.orbit[0],ol=S.orbit[1]-H,op=clamp((sy-oa)/ol);if(sy>oa-H&&sy<oa+ol+H)Orbit.draw(op);
 const dk=calm?0:ss(oa-H*.45,oa+H*.1,sy)*(1-ss(oa+ol-H*.15,oa+ol+H*.35,sy));
 Music.tick(dt);Deck.draw(dk,calm?0:sy-(frame.ps??sy));frame.ps=sy;
 if(!calm&&sy>zp-H&&sy<zp+S.zip[1])Zip.draw(zq,vel);
 if(!Intro||Intro.end)Bug.step(dt,dy);
 const lt=t=>t==='dark'&&y+40>zp+(S.zip[1]-H)*.45&&y+40<S.zip[0]+S.zip[1];
 let bt=toneAt(y+Bug.b.y);if(y+Bug.b.y>=zp&&y+Bug.b.y<zp+S.zip[1]&&(zq>.99||Zip.in(Bug.b.x,Bug.b.y)))bt='light';Bug.tone(bt);
 let tt=toneAt(y+34);if(!calm&&tt==='dark'&&zq>.6&&y<S.zip[0]+S.zip[1])tt='light';top.classList.toggle('lt',tt==='light');top.style.color=tt==='orange'?'var(--ink)':'';
 if(dy>3)dir=Math.min(20,dir+1);else if(dy<-3)dir=0;top.classList.toggle('hide',(dir>8&&y>H&&!(y>oa-H&&y<zp))||(zq>.04&&zq<.62));
 if(!calm)for(const e of pars){const r=e.getBoundingClientRect();if(r.bottom>-200&&r.top<H+200)e.style.transform=`translateY(${((r.top+r.height/2-H/2)*+e.dataset.par).toFixed(1)}px)`}
 requestAnimationFrame(frame)}
async function boot(){try{await Promise.race([document.fonts.load('800 80px Rubik','Каталог Juke'),new Promise(r=>setTimeout(r,1500))])}catch(e){}
 if(!location.hash)scrollTo(0,0);resize();apply(false);Music.ui();if(Intro)Music.ready();if(!Intro&&!calm){Bug.b.x=40;Bug.b.y=H*.5;Bug.start()}
 requestAnimationFrame(frame);document.fonts.ready.then(()=>{waves.forEach(w=>w.size());measure()});new ResizeObserver(()=>measure()).observe(document.body)}
addEventListener('load',()=>{if(!location.hash)scrollTo(0,0);measure()});boot();
window.__juke={Music,Bug,F,S};
})();
