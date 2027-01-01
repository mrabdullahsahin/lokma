()=>{mute=1;
 // hedefin nereye gideceğini kestirip atan bot; hata payıyla
 const run=(e,obey)=>{start(0);let t=0,cd=0;while(live&&t<600){t+=1/60;cd-=1/60;
  if(cd<0&&(tc==0&&(tt>.05)||!obey)){const b=birds.filter(b=>!b.dead&&b.k<4&&b.x>10&&b.x<W-10)[0];if(b){
    let bestE=1e9,bd=0;for(let a=-1.4;a<1.4;a+=.05)for(const p of[60,75,90]){let x=base[0],y=base[1]-14,vx_=sin(a)*p*7.4,vy_=-cos(a)*p*7.4,q=0,Y=b.y,bt=b.t;for(let i=0;i<40;i++){q+=.02;x+=vx_*.02;y+=vy_*.02;vy_+=6;const X_=b.x+b.v*b.d*q,d=hypot(X_-x,Y-y);if(d<bestE){bestE=d;bd=[a,p]}}}
    const a=bd[0]+rnd(e,-e),p=bd[1];self.down(100,100);self.move(100-sin(a)*p,100+cos(a)*p);self.up();cd=.55}}
  tick(1/60)}return[L,score,warn,round(t),live?'takıldı':'']};
 const A=[...Array(8)].map(()=>run(.03,1)),B=[...Array(4)].map(()=>run(.25,1)),C=run(.03,0);
 return{ok:A.filter(r=>r[2]<3).length>=6&&C[2]==3&&![...A,...B,C].some(r=>r[4]),usta:A.map(r=>r[0]+'/'+r[2]).join(' '),puan:A[0][1],acemi:B.map(r=>r[0]).join(''),kuralsiz:C}}
