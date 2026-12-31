()=>{mute=1;
 const run=(careful)=>{start(0);let t=0,deaths={};const per=[];let tl0=0;while(live&&t<1400){t+=1/60;for(const k of['L','R','U','D','A'])press(k,0);
  const cx=round(P.x),cy=round(P.y),n=C*R,dg=Array(n).fill(9);
  const cross=(k,f)=>{const x=round(k.x),y=round(k.y);f(I(x,y));for(const[a,b]of D4)for(let q=1;q<=P.r;q++){const X_=x+a*q,Y=y+b*q;if(!inn(X_,Y)||gr[I(X_,Y)])break;f(I(X_,Y))}};
  for(const k of ks)cross(k,i=>dg[i]=min(dg[i],k.t));for(let i=0;i<n;i++)if(hot[i]>0)dg[i]=0;
  const near=(x,y,r)=>en.some(e=>!(e.a>.3)&&hypot(e.x-x,e.y-y)<r);
  const bfs=(D)=>{const ds=Array(n).fill(-1),fr=Array(n).fill(-1),Q=[I(cx,cy)];ds[Q[0]]=0;for(let h=0;h<Q.length;h++){const c=Q[h],x=c%C,y=floor(c/C);for(const[a,b]of D4){if(!free(x+a,y+b))continue;const j=I(x+a,y+b);if(ds[j]>=0||kAt(x+a,y+b))continue;const at=(ds[c]+1)/4.1;if(D[j]<9&&D[j]>at-.35&&D[j]<at+.7)continue;if(near(x+a,y+b,1.5))continue;ds[j]=ds[c]+1;fr[j]=c;Q.push(j)}}return[ds,fr,Q]};
  let tgt=-1,drop=0;const[ds,fr,Q]=bfs(dg),me=I(cx,cy),val=c=>{const x=c%C,y=floor(c/C);let v=0;for(const[a,b]of D4)for(let q=1;q<=P.r;q++){if(!inn(x+a*q,y+b*q))break;const i=I(x+a*q,y+b*q);if(gr[i]==1)break;if(gr[i]==2){v+=5;break}if(!pc[i])v+=1;if(en.some(e=>round(e.x)==x+a*q&&round(e.y)==y+b*q))v+=5}return v};
  if(dg[me]<9||near(P.x,P.y,1.7)){tgt=Q.filter(c=>dg[c]==9&&!near(c%C,floor(c/C),2)).sort((a,b)=>ds[a]-ds[b])[0]??-1}
  else{const pcs=Q.filter(c=>pc[c]&&dg[c]==9).sort((a,b)=>ds[a]-ds[b]);
   if(ks.length<P.n){const D2=dg.slice();cross({x:cx,y:cy},i=>D2[i]=min(D2[i],2.2));const[d3,,q3]=bfs(D2);const esc=q3.some(c=>D2[c]==9&&d3[c]>0&&d3[c]<6);if(esc&&val(me)>=(pcs.length&&ds[pcs[0]]<3?6:4)&&!pc[me])drop=1}
   if(!drop){if(pcs.length)tgt=pcs[0];else{tgt=Q.filter(c=>dg[c]==9).sort((a,b)=>(val(b)*2-ds[b])-(val(a)*2-ds[a]))[0]??-1;if(tgt==me)tgt=-1}}}
  if(drop)press('A',1);
  if(tgt>=0&&tgt!=me){let c=tgt;while(fr[c]!=me&&fr[c]>=0)c=fr[c];const x=c%C,y=floor(c/C);press(x>cx?'R':x<cx?'L':y>cy?'D':'U',1)}
  else{const ex=cx-P.x,ey=cy-P.y;if(abs(ex)>.12)press(ex>0?'R':'L',1);else if(abs(ey)>.12)press(ey>0?'D':'U',1)}
  const l0=lv,b4=lives;tl0=tl;tick(1/60);if(lives<b4)deaths[l0+(tl0<.1?'süre':hot[I(P.x,P.y)]>0?'patlama':'düşman')]=1+(deaths[l0+(tl0<.1?'süre':hot[I(P.x,P.y)]>0?'patlama':'düşman')]||0);if(lv>l0||!live)per.push(round(tl0))}
 return[lv,total,lives,round(t),live?'takıldı':$('pn').querySelector('h1').textContent,JSON.stringify(deaths),per.join()]};
 const A=[...Array(24)].map(()=>run(1)),w=A.filter(a=>a[4]==X.win).length;
 return{ok:A.every(a=>a[4]!='takıldı')&&w>=1&&A.reduce((s,a)=>s+a[0],0)/24>=5,film:A.map(a=>a[0]).join(''),biten:w,ornek:A.slice(0,2)}}
