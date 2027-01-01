()=>{mute=1;
 const run=(sk)=>{start(0);let t=0;const hp=[];let r0=0,by={};const h0=0;while(live&&t<1500){t+=1/60;for(const k of['L','R','U','D','A','B'])press(k,0);
  if(rn!=r0){r0=rn;hp.push(round(P.hp))}
  let vx=0,vy=0,dash=0;const E=es.filter(e=>!(e.in>0)),n=E.slice().sort((a,b)=>hypot(a.x-P.x,a.y-P.y)-hypot(b.x-P.x,b.y-P.y))[0];
  if(mode==1){const p=ped[floor(T*0)+ (rn%3)];vx=p.x-P.x;vy=p.y-P.y;const d=hypot(vx,vy);if(d<6)vx=vy=0;else if(t%2.3<.7){const a=floor(t/2.3)*2.4;vx=cos(a);vy=sin(a)}}
  else if(n){const dx=n.x-P.x,dy=n.y-P.y,d=hypot(dx,dy);const u=d<n.r+22?-.4:1;vx=dx/d*u;vy=dy/d*u;if(d<n.r+40)press('A',1);
   for(const e of E){const ex_=P.x-e.x,ey=P.y-e.y,q=hypot(ex_,ey)||1;const dangerous=(e.k==2&&e.s==1&&q<58)||((e.k==0||e.k==1||e.k>3)&&(e.s==1||e.s==2)&&q<(e.k>3?120:46));if(dangerous&&sk){const s=e.k==2?[ex_/q,ey/q]:[-sin(e.a),cos(e.a)].map(v=>v*(sign(-sin(e.a)*ex_+cos(e.a)*ey)||1));vx=s[0]*3;vy=s[1]*3;if(e.s==2&&q<(e.k>3?75:36)||e.k==2&&e.t>.5)dash=random()<sk}}
   for(const o of ob)if(!o.fr){const ex_=P.x-o.x,ey=P.y-o.y,q=hypot(ex_,ey);if(q<34&&ex_*o.vx+ey*o.vy>0){const s=sign(-o.vy*ex_+o.vx*ey)||1,v=hypot(o.vx,o.vy);vx+=-o.vy/v*s*1.6;vy+=o.vx/v*s*1.6;if(q<18)dash=dash||random()<sk*.5}}
   if(P.x<34)vx+=.8;if(P.x>W-34)vx-=.8;if(P.y<44)vy+=.8;if(P.y>H-34)vy-=.8}
  else{const h=hrt.find(h=>!h.l);if(h&&!mode){vx=h.x-P.x;vy=h.y-P.y;if(hypot(vx,vy)<40)press('A',1)}}
  const m=hypot(vx,vy)||1;vx/=m;vy/=m;if(vx>.38)press('R',1);if(vx<-.38)press('L',1);if(vy>.38)press('D',1);if(vy<-.38)press('U',1);if(dash&&P.dc<=0)press('B',1);
  tick(1/60)}return[min(rn,12),kills,round(t),live?'takıldı':$('pn').querySelector('h1').textContent,hp.join()]};
 const A=[...Array(16)].map(()=>run(.35)),w=A.filter(a=>a[3]==X.win).length,k=[1,2,3,4,5,6].map(()=>run(0));
 return{ok:A.every(a=>a[3]!='takıldı')&&w>=3&&k.some(a=>a[3]!=X.win),oda:A.map(a=>a[0]).join(),biten:w,ornek:A.slice(0,3),acemi:k}}
