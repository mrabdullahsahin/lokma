()=>{mute=1;
 // hata: vuruş sapması (vuruş cinsinden), kaçırma olasılığı
 const run=(j,miss)=>{start(0);let t=0;const log=[];let s0=-1;while(live&&t<900){t+=1/60;
  if(st!=s0){s0=st;log.push(round(ap))}
  if(ac_==0){const o=obs.find(o=>!o.d);for(const k of['A','D'])press(k,0);if(o){o.e??=random()<miss?9:rnd(j,-j);const n=o.b-.5+o.e;if(o.k==0&&bt>=n&&bt<n+.2&&!o.p){o.p=1;press('A',1)}if(o.k==1&&bt>=n&&jh(bt)<8)press('D',1)}}
  if(ac_==1){let q=0;for(const b of birds)if(!b.d&&bt>b.b+j&&bt<b.b+b.l)q+=b.s;const w=-(lean*1.6+lv_*.9+q*.42);press('L',w<-.08?1:0);press('R',w>.08?1:0)}
  if(ac_==2){press('A',0);if(rel<0&&bt>0&&fall<=0){const c=ceil_((bt-hp-1.45)/4),n=hp+1+max(0,c)*4;if(self.hk!=n+st*100){self.hk=n+st*100;self.he=random()<miss?.7:rnd(j,-j)}if(bt>=n+self.he&&bt<n+self.he+.05)press('A',1)}}
  tick(1/60)}return[st,pts,round(perf/tot*100),round(t),live?'takıldı':$('pn').querySelector('h1').textContent,log.join()]};
 const iyi=run(.05,0),orta=[1,2,3,4,5,6].map(()=>run(.24,.05)),kotu=[1,2,3,4,5,6,7,8,9].map(()=>run(.5,.35));
 start(0);let t=0;while(live&&t<300){t+=1/60;tick(1/60)}const bos=!live;
 return{ok:iyi[4]==X.win&&iyi[2]>85&&orta.some(o=>o[4]==X.win)&&kotu.filter(o=>o[4]==X.lost).length>5&&bos,iyi,orta,kotu,bos}}
