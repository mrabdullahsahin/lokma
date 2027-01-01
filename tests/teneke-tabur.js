()=>{mute=1;
 const run=(skill)=>{start(0);if(!skill)hurt=()=>{};let t=0,sx=0,st=0;while(live&&t<1500){t+=1/60;for(const k of['L','R','U','D'])press(k,0);
   const th=fo.find(f=>abs(f.x-P.x)<40&&f.y>P.y-14&&abs(f.y-P.y)<30&&(f.x-P.x)*f.vx<=0),e=es.filter(e=>abs(e.x-P.x)<150).sort((a,b)=>abs(a.x-P.x)-abs(b.x-P.x))[0],B=boss&&boss.on&&!winT;
   let go=1;if(P.z<25)P.rest=1;if(P.z>80)P.rest=0;
   if(P.rest&&!th)go=0;
   if(e&&abs(e.x-P.x)<150){go=abs(e.x-P.x)<70&&e.k!=2&&P.x>cam+30?(e.x>P.x?-1:1)*(P.cd>.05):0;if(e.x<P.x-4)go=P.d>0?-1:0;else if(P.d<0)go=1}
   if(B){const d=boss.x-P.x;go=abs(d)<75?(d>0?-1:1):P.d*d<0||abs(d)>150?sign(d):0;if(P.x<len-W+22)go=1}
   if(skill&&th&&random()<.8)press('B',1);else if(e&&(e.k==0||e.k==1)&&abs(e.x-P.x)<40&&random()<.4)press('B',1);else if(P.g)press('B',0);
   const wall=plats.some(p=>p.x>P.x&&p.x-P.x<26&&p.y<P.y+10);if(wall&&go>0&&P.g)press('B',1);
   if(abs(P.x-sx)>30){sx=P.x;st=t}if(!B&&t-st>5&&P.z>40){go=t-st>9?-1:1;if(P.g)press('B',1);if(t-st>10)st=t}
   if(go>0)press('R',1);if(go<0)press('L',1);
   const up=es.some(e=>e.k==2&&abs(e.x-P.x)<18);if(up)press('U',1);
   press('A',(e||B)&&!P.rest||up?1:0);tick(1/60)}
  return[lv,score,lives,round(t),live?'takıldı':$('pn').querySelector('h1').textContent]};
 const A=[...Array(10)].map(()=>run(1));
 return{ok:A.every(a=>a[4]!='takıldı')&&A.filter(a=>a[4]==X.win).length>=1&&A.reduce((s,a)=>s+a[0],0)/10>=2,gorev:A.map(a=>a[0]).join(''),biten:A.filter(a=>a[4]==X.win).length,ornek:A[0]}}
