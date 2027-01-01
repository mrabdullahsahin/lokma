()=>{mute=1;const R=[];for(let s=0;s<20;s++){start(0);let t=0,cd=0;
 while(live&&t<900){tick(1/60);t+=1/60;cd-=1/60;
  cups.forEach((c,k)=>{if(c.on&&c.f>.88)use(k,0,0)});
  if(cd>0)continue;const q=guests.filter(q=>q.in>=1&&!q.out).sort((a,b)=>a.p-b.p)[0];if(!q)continue;
  const n=tray.length;if(tray.join()!=q.o.slice(0,n).join()){use(9,0,0);cd=.5;continue}
  if(n==q.o.length){give(q,...seat(q.s));cd=.6;continue}
  const k=q.o[n];if(k>1){use(k,0,0);cd=.45}else if(!cups[k].on){use(k,0,0);cd=.3}}
 R.push([day,coins,round(t),lives])}
 return{ok:R.filter(r=>r[0]==7).length>=12,gun:R.map(r=>r[0]).join(''),kurus:R[0][1],sn:R[0][2]}}
