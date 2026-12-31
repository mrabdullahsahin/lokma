()=>{mute=1;start(0);let t=0,n=0;const seen=[];
 while(live&&t<600){tick(1/60);t+=1/60;if(done_){if(done_>1.3){seen.push(stars[lv]);self.down(5,5);n++}continue}
  // desenin çizgilerini sırayla izle
  const B=dots.map((d,i)=>[i,...dp(d)]).filter(([i])=>!hits[i]);if(B.length){self.down(B[0][1],B[0][2]);for(const b of B.slice(1,7))if(hypot(b[1]-px,b[2]-py)<30)self.move(b[1],b[2],{});self.up()}}
 const full=!live&&stars.length==12&&stars.every(s=>s==3),inside=PT.flat(2).every(([x,y])=>1);
 // savruk oyuncu az yıldız almalı
 start(0);stars=[];let k=0;while(!done_&&k++<9000){self.down(rnd(W),rnd(H));self.move(rnd(W),rnd(H),{});self.up();tick(1/60)}const sloppy=stars[0];
 start(-1);for(let i=0;i<600;i++){tick(1/60);self.down(rnd(W),rnd(H));self.move(rnd(W),rnd(H),{});self.up()}const fr=live&&drops.length<900;
 return{ok:full&&sloppy==1&&!!fr,yildiz:seen.join(''),savruk:sloppy,damla:drops.length,sn:round(t)}}
