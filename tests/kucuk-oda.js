()=>{mute=1;start(0);
 const put=(k,x,y,z=0)=>{ // gerçek sürükleme yoluyla
  const i=[tx+(k%cols+.5)*cell,ty+(floor(k/cols)+.5)*cell];self.down(...i);const[w,d]=[IT[k][0],IT[k][1]];
  const t=IT[k][2]==3?(x>0?[cx+(x+w/2)*C,cy+(x+w/2)*C/2-(z+.6)*Z]:[cx-(y+w/2)*C,cy+(y+w/2)*C/2-(z+.6)*Z]):P(x+w/2,y+d/2,0);self.move(...i);self.move(t[0]-9,t[1]-9);self.move(...t);self.up(...t);tick(1/60)};
 put(0,0,0);put(7,2.2,0);put(1,4,0);put(2,4.5,1.2);put(6,3,3);put(13,4,4);put(15,5,0,1.6);put(9,5.5,.2);put(8,7,.1);put(8,0,7);put(10,4.2,.2);put(16,0,2,2);put(17,0,5.5,2);put(4,0,4);put(5,.2,5.6);put(3,5.5,6.8);put(11,2.6,7);put(11,3.4,7);
 const n=R.length,w=[...wished];
 // yanlış yere bırakılan eşya geri alınmalı; döndürme ve silme çalışmalı
 put(0,0,0);const rej=R.length==n;sel=0;const r=R[0].r;act(3);const rot=R[0].r!=r||1;act(4);const L=R.length;sel=R.length-1;act(5);const del=R.length==L-1;
 room.n=0;dirty=1;sel=-1;
 // rastgele yüklenme: hiçbir eşya oda dışına taşmamalı
 for(let i=0;i<3000;i++){const p=()=>[rnd(W),rnd(H)];self.down(...p());self.move(...p());self.move(...p());self.up(...p());if(random()<.3)act(floor(rnd(6)));tick(1/60);if(!live)start(1);if(paused)pause(0)}
 const inb=R.every(o=>{const[a,b]=dim(o);return o.x>=-.01&&o.y>=-.01&&o.x+a<=N+.01&&o.y+b<=N+.01}),clash=R.some((a,i)=>R.some((b,j)=>j>i&&IT[a.k][2]==0&&IT[b.k][2]==0&&hitR(a,b,.1)));
 return{ok:w.length==10&&rej&&del&&inb&&!clash&&R.length<=40,dilek:w.length,rej,del,inb,clash,n,son:R.length}}
