// ---------- ortak kit: metin, panel, döngü, girdi, ses. Oyuna gömülür, kullanılmayan kısmı paketlerken atılır ----------
const $=i=>document.getElementById(i),M=Math,{PI,min,max,abs,floor,round,hypot,sin,cos,random,sqrt,atan2,sign}=M,TAU=PI*2;
const clamp=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b=0)=>b+random()*(a-b),pick=a=>a[floor(random()*a.length)];
const store=(k,v)=>{try{k='lokma.'+k;if(v===undefined)return localStorage[k];localStorage[k]=v}catch(e){}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const KX={tr:{go:'Başla',again:'Tekrar oyna',menu:'Ana ekran',pause:'Duraklat',res:'Sürdür',best:'En iyi',on:'Sesi aç',off:'Sesi kapat',o:'English'},en:{go:'Start',again:'Play again',menu:'Main screen',pause:'Pause',res:'Resume',best:'Best',on:'Sound on',off:'Sound off',o:'Türkçe'}};
let lang=store('lang')||(/^tr/i.test(navigator.language)?'tr':'en'),mute=store('mute')==1,X,T=0,live=0,paused=0,modeWas,panelNow;
const setLang=()=>{X={...KX[lang],...TX[lang]};document.documentElement.lang=lang;document.title=X.t+(self.LOKMA?' · Lokma':'')};
document.body.insertAdjacentHTML('afterbegin','<canvas id="cv"></canvas><div id="hud" hidden><div id="hh"></div><button id="ps"></button></div><div id="msg" role="status" hidden></div><div id="pad" hidden></div><div id="pn"></div>');
const cv=$('cv'),g=cv.getContext('2d');

// görünüm: oyun W×H biriminde çizer; x0..x1, y0..y1 ekranda görünen bütün alandır (kenara taşan zemin için)
let W=320,H=180,S=1,D=1,ox=0,oy=0,x0=0,y0=0,x1=0,y1=0,padH=0;
const fit=()=>{
  const w=innerWidth,h=innerHeight,top=$('hud').hidden?0:$('hud').offsetHeight;
  D=min(2,devicePixelRatio||1);cv.width=w*D;cv.height=h*D;
  const b=$('pad').hidden?0:h>w?132:0;
  self.resize?.(w,h-top-b);
  S=min(w/W,(h-top-b)/H);ox=(w-W*S)/2;oy=top+(h-top-b-H*S)/2;
  x0=-ox/S;y0=-oy/S;x1=x0+w/S;y1=y0+h/S;
};
const vx=e=>(e.clientX-ox)/S,vy=e=>(e.clientY-oy)/S;

// ---------- panel ----------
const hudSet=h=>{if($('hh').h!=h)$('hh').innerHTML=$('hh').h=h};
let sayT,ov=0; // ov: oyun bitince hemen gelen tuş basışı düğmeyi tetiklemesin
const say=(t,s=3)=>{clearTimeout(sayT);$('msg').hidden=!t;$('msg').textContent=t||'';$('msg').style.setProperty('--mt',max(64,$('hud').offsetHeight+10)+'px');if(t&&s)sayT=setTimeout(say,s*1e3)};
const panel=(html,btns)=>{
  panelNow=()=>panel(html,btns);
  const p=$('pn');p.hidden=0;
  p.innerHTML=html()+'<div class="go">'+btns.map((b,i)=>`<button id="b${i}">${b[0]()}</button>`).join('')+`</div><div class="ft"><button id="bl">${X.o}</button><button id="bs">${mute?X.on:X.off}</button>${self.LOKMA||''}</div>`;
  btns.forEach((b,i)=>$('b'+i).onclick=e=>{audio();if(performance.now()-ov>500)b[1](e.target)});
  $('bl').onclick=()=>{lang=lang=='tr'?'en':'tr';store('lang',lang);setLang();panelNow()};
  $('bs').onclick=()=>{mute=!mute;store('mute',+mute);audio();if(out)out.gain.value=mute?0:.7;panelNow()};
  $('ps').textContent=X.pause;
  if(ac)$('b0').focus({preventScroll:true});
};
const title=()=>{
  live=paused=0;$('hud').hidden=$('pad').hidden=1;say();self.attract?.();fit();
  panel(()=>`<h1>${X.t}</h1><p>${X.p}</p><ul>${X.r.map(r=>`<li>${r}`).join('')}</ul>`,(self.MODES||[[()=>X.go,0]]).map(m=>[m[0],()=>start(m[1])]));
};
const start=m=>{
  modeWas=m;live=1;paused=0;$('pn').hidden=1;$('hud').hidden=0;$('pad').hidden=!self.PAD||!touch;for(const k in keys)keys[k]=hit[k]=0;
  begin(m);fit();$('ps').textContent=X.pause;
};
const best=(v,k='')=>{k=ID+'.best'+k;const b=+store(k)||0;if(v>b)store(k,v);return max(v,b)};
// bitiş ekranı: s=[[değer,etiket],...]
const over=(h,p,s,extra=[])=>{live=0;ov=performance.now();$('pad').hidden=1;say();panel(()=>`<h1>${h()}</h1>${p?`<p>${p()}</p>`:''}<dl>${s.map(([v,l])=>`<div><dt>${l()}</dt><dd>${v.call?v():v}</dd></div>`).join('')}</dl>`,[...extra,[()=>X.again,()=>start(modeWas)],[()=>X.menu,title]])};
const pause=v=>{
  if(!live||paused==v)return;paused=v;if(v)self.up?.(NaN,NaN);for(const k in keys)keys[k]=0;
  if(v)panel(()=>`<h1>${X.pause}</h1><ul>${X.r.map(r=>`<li>${r}`).join('')}</ul>`,[[()=>X.res,()=>pause(0)],[()=>X.menu,title]]);
  else $('pn').hidden=1;
};
$('ps').onclick=()=>{audio();pause(1)};

// ---------- girdi: L R U D yön, A B eylem ----------
let touch=matchMedia('(pointer:coarse)').matches;
const keys={},hit={},KM={ArrowRight:'R',KeyD:'R',ArrowLeft:'L',KeyA:'L',ArrowUp:'U',KeyW:'U',ArrowDown:'D',KeyS:'D',Space:'A',KeyZ:'A',KeyJ:'A',Enter:'A',KeyX:'B',KeyK:'B',ShiftLeft:'B',ShiftRight:'B'};
const press=(k,v)=>{if(v&&!keys[k])hit[k]=1;keys[k]=v};
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;if(!live&&e.repeat)e.preventDefault();
  const k=KM[e.code];
  if(e.code=='Escape'||e.code=='KeyP'){if(!e.repeat&&live)pause(paused?0:1)}
  else if(live&&!paused&&k&&e.target!=$('ps')){press(k,1);audio();e.preventDefault()}
});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)keys[k]=0});
addEventListener('blur',()=>pause(1));
document.addEventListener('visibilitychange',()=>document.hidden&&pause(1));
// yüzen çubuk: STICK açıksa dokunulan yer merkez olur; axis() tuşlardan ya da çubuktan yön verir
const stick={x:0,y:0};let sid;
const axis=()=>{let x=(keys.R|0)-(keys.L|0),y=(keys.D|0)-(keys.U|0);if(!x&&!y){x=stick.x;y=stick.y}const l=hypot(x,y);return l>1?[x/l,y/l]:[x,y]};
const stickEv=(e,t)=>{
  if(!self.STICK||e.pointerType=='mouse'&&!self.STICKM)return 0;const s=stick,x=e.clientX,y=e.clientY;
  if(t==1&&sid==null){sid=e.pointerId;s.ox=x;s.oy=y;s.x=s.y=0;return 1}
  if(e.pointerId!=sid)return 0;
  if(t==2){let a=x-s.ox,b=y-s.oy,l=hypot(a,b);if(l>44){s.ox+=a*(1-44/l);s.oy+=b*(1-44/l);a*=44/l;b*=44/l;l=44}s.x=l<7?0:a/44;s.y=l<7?0:b/44}
  if(!t){sid=null;s.x=s.y=0}
  return 1;
};
const drawStick=()=>{if(sid==null)return;const x=vx({clientX:stick.ox}),y=vy({clientY:stick.oy}),r=44/S;g.strokeStyle='#fff8';g.lineWidth=2/S;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();disc(x+stick.x*r,y+stick.y*r,r*.36,'#fffa')};
const ptr=f=>e=>{audio();if(e.pointerType=='touch'&&!touch){touch=1;if(live&&self.PAD){$('pad').hidden=0;fit()}}if(stickEv(e,f=='down'?1:0))return;if(live&&!paused)self[f]?.(vx(e),vy(e),e)};
cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}ptr('down')(e)};
cv.onpointermove=e=>{if(stickEv(e,2))return;if(live&&!paused)self.move?.(vx(e),vy(e),e)};
cv.onpointerup=cv.onpointercancel=ptr('up');
cv.oncontextmenu=e=>e.preventDefault();
// ekran tuşları: PAD='LR|BA' gibi; dört yön varsa haç olur
const pads=()=>{
  const I={L:'◀',R:'▶',U:'▲',D:'▼'};
  $('pad').innerHTML=PAD.split('|').map(s=>`<div class="${s.includes('U')&&s.includes('L')?'x':''}">${[...s].map(k=>`<b class="${k}" data-k="${k}">${I[k]||self.PADT?.[k]||k}</b>`).join('')}</div>`).join('');
  const at={};
  const set=(id,k)=>{if(at[id]==k)return;const o=at[id];at[id]=k;if(o&&!Object.values(at).includes(o)){keys[o]=0;$('pad').querySelector('.'+o).classList.remove('on')}if(k){press(k,1);$('pad').querySelector('.'+k).classList.add('on')}};
  $('pad').onpointerdown=e=>{audio();const b=e.target.closest('b');if(b){b.releasePointerCapture?.(e.pointerId);set(e.pointerId,b.dataset.k)}e.preventDefault()};
  addEventListener('pointermove',e=>{if(e.pointerId in at)set(e.pointerId,document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#pad b')?.dataset.k)});
  for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId in at){set(e.pointerId);delete at[e.pointerId]}});
};

// ---------- ses ----------
let ac,out;
const audio=()=>{
  if(ac){if(ac.state=='suspended')ac.resume();return}
  try{ac=new(self.AudioContext||webkitAudioContext);out=ac.createGain();out.gain.value=mute?0:.7;const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination)}catch(e){ac=0}
};
// yarım ton (0 = La 220), ses, süre, dalga, gecikme, kayma
const tone=(n,v=.1,d=.2,t='square',w=0,sl=0)=>{
  if(!ac||mute)return;const o=ac.createOscillator(),a=ac.createGain(),s=ac.currentTime+w,f=220*2**(n/12);
  o.type=t;o.frequency.setValueAtTime(f,s);if(sl)o.frequency.exponentialRampToValueAtTime(f*2**(sl/12),s+d);
  a.gain.setValueAtTime(0,s);a.gain.linearRampToValueAtTime(v,s+.005);a.gain.exponentialRampToValueAtTime(1e-4,s+d);
  o.connect(a);a.connect(out);o.start(s);o.stop(s+d+.02);
};
let nb;
const noise=(v=.2,d=.2,f=1200,w=0,sl=0)=>{
  if(!ac||mute)return;
  if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const b=nb.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=random()*2-1}
  const o=ac.createBufferSource(),a=ac.createGain(),q=ac.createBiquadFilter(),s=ac.currentTime+w;
  o.buffer=nb;o.loop=true;q.type='lowpass';q.frequency.setValueAtTime(f,s);if(sl)q.frequency.exponentialRampToValueAtTime(max(40,f*sl),s+d);
  a.gain.setValueAtTime(v,s);a.gain.exponentialRampToValueAtTime(1e-4,s+d);o.connect(q);q.connect(a);a.connect(out);o.start(s,random()*.5);o.stop(s+d+.02);
};
// müzik: SONG={bpm,v:[[dalga,ses,süre,'nota dizisi'],...]}; dizi boşlukla ayrılmış yarım tonlar, '.' es
let beat=0,next=0;
const music=()=>{
  if(!ac||mute||!self.SONG)return;const q=15/(SONG.bpm*(self.tempo||1));if(next<ac.currentTime-.3)next=ac.currentTime+.05;
  while(next<ac.currentTime+.15){for(const v of SONG.v){v.n||=v[3].trim().split(/\s+/);const n=v.n[beat%v.n.length];if(n!='.')v[0]=='n'?noise(v[1],v[2],+n,next-ac.currentTime):tone(+n,v[1],v[2],v[0],next-ac.currentTime)}beat++;next+=q}
};

// ---------- döngü: sabit 1/60 adım ----------
let last=0,acc=0;
const tick=dt=>{T+=dt;update(dt);for(const k in hit)hit[k]=0};
const frame=t=>{
  acc+=min(.1,(t-last)/1e3||0);last=t;
  if(live&&!paused){while(acc>=1/60&&live&&!paused){tick(1/60);acc-=1/60}music()}
  else{acc=0;if(!paused){T+=1/60;self.idle?.(1/60)}}
  g.setTransform(D*S,0,0,D*S,ox*D,oy*D);draw();requestAnimationFrame(frame);
};
const boot=()=>{setLang();if(self.PAD)pads();addEventListener('resize',fit);title();requestAnimationFrame(frame)};

// ---------- çizim yardımcıları ----------
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,max(0,r),0,TAU);g.fill()};
const oval=(x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,max(0,a),max(0,b),r,0,TAU);g.fill()};
const box=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const poly=(p,c,w)=>{g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}};
const text=(s,x,y,z,c,a='center')=>{g.font=`700 ${z}px ${getFont()}`;g.textAlign=a;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};
let fontC;const getFont=()=>fontC||=getComputedStyle(document.body).fontFamily;
