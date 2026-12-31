()=>{mute=1;const run=e=>{start(0);let t=0,a=0,tgt=0,bk=0;while(live&&t<400){t+=1/60;
 if(ph=='m'){if(pour<0){const[x,y]=jars[R()[1][i][0]];self.down(x,y);tgt=goal()+rnd(e,-e)*.12;}else if(lvl>=tgt)self.up()}
 else if(ph=='s'){a+=.25;self.move(bowl[0]+cos(a)*30,bowl[1]-18+sin(a)*20,{buttons:1});bk=R()[2]+rnd(e,-e)*.2}
 else if(ph=='b'&&heat>=bk)self.down(...oven);tick(1/60)}return[n,stars,round(t)]};
 const p=run(0),m=run(1),k=run(3);
 // klavyeyle de bitmeli
 start(0);let t=0;while(live&&t<400){t+=1/60;if(ph=='m')press('A',lvl<goal()?1:0);else if(ph=='s'){press('L',floor(t*20)%2)}else if(ph=='b')press('A',heat>R()[2]?1:0);else press('A',0);tick(1/60)}const kb=[n,stars];
 return{ok:p[0]==8&&p[1]==24&&m[0]==8&&m[1]<24&&kb[0]==8&&kb[1]>18,usta:p,orta:m,acemi:k,klavye:kb}}
