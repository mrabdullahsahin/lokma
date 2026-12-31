()=>{mute=1;let t=0,end=0;start(0);
 while(!won&&t<3600){tick(1/60);t+=1/60;if(round(t*60)%20)continue;
  G.forEach((c,i)=>{const[x,y]=cell(i),even=(i%4+(i>>2))%2==0;
   if(!c&&even){sel=known.length>3&&random()<.7?known[known.length-1-floor(rnd(3))]:pick(known);self.down(x,y)}
   else if(c&&c.g<3&&c.w<=0)self.down(x,y);
   else if(c&&c.g>=3&&(!even||random()<.05))self.down(x,y)})}
 return{ok:won==1&&known.length==24,dk:+(t/60).toFixed(1),tur:known.length,toplanan:picked}}
