()=>{mute=1;const out=[];
 // her bölüm: gerçek fizik adımıyla ileri bakan arama, bölümün bitirilebildiğini kanıtlar
 for(let n=1;n<=6;n++){start(0);lv=n-1;next_();T=0;let t=0,guard=0,ok=0,cand=[];cand=[{p:{...P},t:0,h:null,k:0}];const seen=new Set;let bestX=0;const D_=1/60,F=8;
  const heap=[[0,cand[0]]];let it=0;
  while(heap.length&&it++<60000){let bi=0;for(let i=1;i<heap.length;i++)if(heap[i][0]>heap[bi][0])bi=i;const[,s]=heap.splice(bi,1)[0];
   for(const[r,l,j]of[[1,0,0],[1,0,1],[0,0,0],[0,1,0]]){const p={...s.p};let q=s.t,dead=0;for(let i=0;i<F;i++){const e=step(p,l,r,j,j&&!s.k&&i==0,q,D_);q+=D_;if(e>7){dead=1;break}if(p.x>end_.x-6&&p.g){ok=q;break}}
    if(ok)break;if(dead)continue;const key=[round(p.x/6),round(p.y/6),round(p.vy/70),p.g,j,round(q*2)].join();if(seen.has(key))continue;seen.add(key);bestX=max(bestX,p.x);heap.push([p.x-q*22-(p.y>250?200:0),{p,t:q,k:j}])}
   if(ok)break;if(heap.length>1500){heap.sort((a,b)=>b[0]-a[0]);heap.length=700}}
  out.push(ok?+ok.toFixed(1):'X'+round(bestX)+'/'+round(end_.x))}
 // can ve bitiş akışı
 start(0);let z=0;while(live&&z++<9000){press('R',1);tick(1/60)}keys.R=0;const died=!live;
 return{ok:out.every(o=>typeof o=='number')&&died,saniye:out,durmadan:lv+'. çarşıda yandı'}}
