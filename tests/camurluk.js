()=>{mute=1;
 const run=(i,lvl)=>{start(i);let t=0,cr=0,hot=0,pd=0,po=0;while(live&&t<240){t+=1/60;for(const k of['L','R','A','B'])press(k,0);
  press('A',1);
  if(lvl>0&&cd<=0){const nm=mud.find(m=>m[1]>b.x),near=nm&&nm[0]-b.x<260;if(b.heat<(lvl>1?(near?95:86):60)&&!inM(b.x))press('B',1)}
  if(b.air&&lvl>0){let x=b.x,y=b.y,vy=b.vy,n=0;while(y<gy(x)&&n++<200){vy+=520/60;x+=b.vx/60;y+=vy/60}const s=atan2(sl(x),1),e=atan2(sin(s-b.a),cos(s-b.a))-b.w*.22;if(abs(e)>.08)press(e>0?'R':'L',1)}
  tick(1/60);if(b.down>0&&!pd)cr++;pd=b.down>0;if(b.off>0&&!po)hot++;po=b.off>0}
 return live?['takıldı',round(b.x),len]:[+tm.toFixed(1),cr,hot]};
 const iyi=[0,1,2,3,4,5].map(i=>run(i,2)),orta=[0,1,2,3,4,5].map(i=>run(i,1)),aci=[0,1,2,3,4,5].map(i=>run(i,0));
 return{ok:[...iyi,...orta,...aci].every(r=>r[0]!='takıldı')&&iyi.every((r,i)=>medal(i,r[0])==0)&&orta.every((r,i)=>medal(i,r[0])<3),iyi:JSON.stringify(iyi),orta:JSON.stringify(orta),sadeceGaz:JSON.stringify(aci)}}
