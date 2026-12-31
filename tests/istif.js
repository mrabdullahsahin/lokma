()=>{mute=1;
 const plan=()=>{let bs=-1e9,b=0;const keep=B.map(r=>[...r]);for(let r=0;r<4;r++){let s=cur.s.map(p=>[...p]);for(let i=0;i<r;i++){const h=ht(s);s=s.map(([a,b])=>[h-1-b,a])}
   for(let x=0;x<=N-wd(s);x++){let y=-ht(s);if(bad(s,x,y))continue;while(!bad(s,x,y+1))y++;if(s.some(p=>y+p[1]<0))continue;for(const[a,c]of s)B[y+c][x+a]=cur.k;settle();
    let v=0;const G=groups();for(const q of G){v+=q.length*9;for(const[a,c]of q)B[c][a]=null}settle();
    let adj=0,top=0;for(let Y=0;Y<R;Y++)for(let X_=0;X_<N;X_++)if(B[Y][X_]!=null){top=max(top,R-Y);if(X_+1<N&&B[Y][X_+1]==B[Y][X_])adj++;if(Y+1<R&&B[Y+1][X_]==B[Y][X_])adj++}
    v+=adj*3-top*2.2-max(0,top-7)*8-abs(load())*.55-max(0,abs(load())-28)*4;B=keep.map(r=>[...r]);if(v>bs){bs=v;b=[r,x]}}}return b};
 const run=smart=>{start(0);let t=0,last_=0,p=0,cd=0;while(live&&t<1800){t+=1/60;cd-=1/60;if(cur&&cur!=last_){last_=cur;p=smart?plan():[0,floor(rnd(N))];cd=.25;if(p)for(let i=0;i<p[0];i++)turn()}
   if(cur&&p&&cd<0){cd=.07;const d=p[1]-cur.x;if(d&&shift(sign(d))){}else drop()}tick(1/60)}return[lv,score,round(t),live?'takıldı':$('pn').querySelector('h1').textContent]};
 const A=[...Array(8)].map(()=>run(1)),Z=[...Array(4)].map(()=>run(0));
 return{ok:A.filter(a=>a[0]==8).length>=5&&Z.every(z=>z[0]<4&&z[3]!='takıldı'),bot:A.map(a=>a[0]).join(''),ornek:A[0],rastgele:Z.map(z=>z.join(' '))}}
