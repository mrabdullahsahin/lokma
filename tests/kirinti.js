()=>{mute=1;const res=[],why={};const H_=hurt;hurt=m=>{if(inv<=0)why[m]=(why[m]||0)+1;H_(m)};
 // yol bulan bot: ızgarada en yakın güvenli hedefe gider
 const C_=10,path=(gx,gy)=>{const w=W/C_|0,h=H/C_|0,S_=[clamp(ant.x/C_|0,0,w-1),clamp(ant.y/C_|0,0,h-1)],G_=[clamp(gx/C_|0,0,w-1),clamp(gy/C_|0,0,h-1)],q=[G_[0]+G_[1]*w],d={[q[0]]:0};
  for(const u of q){if(u==S_[0]+S_[1]*w)break;const x=u%w,y=u/w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X_=x+a,Y=y+b,k=X_+Y*w;if(X_<0||Y<0||X_>=w||Y>=h||k in d)continue;const px=(X_+.5)*C_,py=(Y+.5)*C_;if(blocked(px,py,4.5)&&k!=S_[0]+S_[1]*w)continue;if(!light&&vacs.some(v=>hypot(v.x-px,v.y-py)<30)&&hypot(px-ant.x,py-ant.y)>12)continue;d[k]=d[u]+1;q.push(k)}}
  const x=S_[0],y=S_[1];let b=d[x+y*w]??1e9,t=null;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=x+a+(y+c)*w;if(d[k]<b){b=d[k];t=[(x+a+.5)*C_,(y+c+.5)*C_]}}return t};
 for(let r=0;r<14;r++){start(0);let t=0,f=0;while(live&&t<1500){if(f++%4==0){let G_=0;
   const flee=vacs.map(v=>[hypot(v.x-ant.x,v.y-ant.y),v]).sort((a,b)=>a[0]-b[0])[0];
   if(light&&light<3.3&&!under(ant)){const s=[[nest.x-8,nest.y-8],...shade.map(s=>[clamp(ant.x,s.x+16,s.x+s.w-16),clamp(ant.y,s.y+16,s.y+s.h-16)])].sort((a,b)=>hypot(a[0]-ant.x,a[1]-ant.y)-hypot(b[0]-ant.x,b[1]-ant.y))[0];G_=s}
   else if(light&&light<3.3)G_=[ant.x,ant.y];
   else if(ant.c.length>3||!crumbs.length||home+ant.c.length>=need)G_=[nest.x-8,nest.y-8];
   else{const c=crumbs.slice().sort((a,b)=>hypot(a.x-ant.x,a.y-ant.y)-hypot(b.x-ant.x,b.y-ant.y)).find(c=>!vacs.some(v=>hypot(v.x-c.x,v.y-c.y)<40));G_=c?[c.x,c.y]:[nest.x-8,nest.y-8]}
   let p=path(...G_)||(hypot(G_[0]-ant.x,G_[1]-ant.y)>4?G_:0),x=p?p[0]-ant.x:0,y=p?p[1]-ant.y:0;
   if(flee[0]<46&&inv<0&&!light){const k=60/flee[0];x-=(flee[1].x-ant.x)*k*.35;y-=(flee[1].y-ant.y)*k*.35}
   const l=hypot(x,y)||1;stick.x=x/l;stick.y=y/l}
  tick(1/60);t+=1/60}stick.x=stick.y=0;res.push([n,total,lives,round(t)])}
 // çubuksuz bekleyen oyuncu sonunda yenilmeli, oyun takılmamalı
 start(0);n=5;load();let z=0;while(live&&z++<60*400)tick(1/60);
 return{ok:res.filter(r=>r[2]>0).length>=1&&res.reduce((a,r)=>a+r[0],0)/14>=5&&!live,gece:res.map(r=>r[0]).join(''),neden:why,ornek:res[0],bosta:z/60|0}}
