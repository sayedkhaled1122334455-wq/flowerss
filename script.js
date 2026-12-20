(function(){
var cv=document.getElementById('c'),ctx=cv.getContext('2d'),btn=document.getElementById('again');
var W,H,U,dpr,bg,fg,flowers,stars,parts,T0,raf,BY,n,NS;
var PS=2.2,IV=.4,FL=1.8,ND=2.6;
function R(a,b){return a+Math.random()*(b-a)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function lerp(a,b,t){return a+(b-a)*t}
function ease(p){return p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function mk(){var c=document.createElement('canvas');c.width=W*dpr;c.height=H*dpr;var x=c.getContext('2d');x.scale(dpr,dpr);return [c,x]}

function hills(c,y,amp,col,alpha,seed){
  c.globalAlpha=alpha;c.fillStyle=col;c.beginPath();c.moveTo(0,y+H*.06);
  for(var x=0;x<=W;x+=14)c.lineTo(x,y-H*amp*(.5+.5*Math.sin(x/W*6+seed)+.3*Math.sin(x/W*15+seed*2)));
  c.lineTo(W,y+H*.06);c.fill();c.globalAlpha=1;
}
function tree(c,x,gy,h,haze){
  c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,gy,h*.34,h*.04,0,0,7);c.fill();
  var tw=h*.06;c.fillStyle=haze?'#6d6b58':'#57392a';
  c.beginPath();c.moveTo(x-tw,gy);c.quadraticCurveTo(x-tw*.5,gy-h*.4,x-tw*.4,gy-h*.62);c.lineTo(x+tw*.4,gy-h*.62);c.quadraticCurveTo(x+tw*.5,gy-h*.4,x+tw,gy);c.fill();
  var cy=gy-h*.72,rx=h*.37,ry=h*.3,m=haze?45:100;
  for(var i=0;i<m;i++){
    var a=R(0,6.283),r=Math.sqrt(Math.random()),px=x+Math.cos(a)*r*rx,py=cy+Math.sin(a)*r*ry,rad=h*R(.06,.13);
    var l=(haze?40:30)-(px-x)/rx*6-(py-cy)/ry*9+R(-5,8);
    c.fillStyle='hsl('+R(88,125)+','+(haze?24:44)+'%,'+l+'%)';c.globalAlpha=.93;
    c.beginPath();c.arc(px,py,rad,0,7);c.fill();
  }
  c.globalAlpha=1;
}
function buildBG(){
  var o=mk(),c=o[1],yH=H*.42,i,g;
  g=c.createLinearGradient(0,0,0,yH);g.addColorStop(0,'#6fb0e3');g.addColorStop(.6,'#cde6f4');g.addColorStop(1,'#fdf0d6');
  c.fillStyle=g;c.fillRect(0,0,W,yH+10);
  var sx=W*.78,sy=H*.15;g=c.createRadialGradient(sx,sy,0,sx,sy,H*.4);
  g.addColorStop(0,'rgba(255,252,230,1)');g.addColorStop(.1,'rgba(255,240,190,.85)');g.addColorStop(1,'rgba(255,240,190,0)');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  hills(c,yH,.05,'#a8c9a4',.7,1.3);hills(c,yH+H*.015,.04,'#85b182',.95,2.7);
  g=c.createLinearGradient(0,yH,0,H);g.addColorStop(0,'#82ba5a');g.addColorStop(.5,'#4f9137');g.addColorStop(1,'#2d6a24');
  c.fillStyle=g;c.fillRect(0,yH+H*.03,W,H);
  var T=[[.4,.45,.2,1],[.3,.445,.17,1],[.47,.45,.15,1],[.55,.44,.2,1],[.65,.45,.25,1],[.2,.5,.4,0],[.78,.5,.4,0],[.07,.57,.64,0],[.92,.56,.6,0]];
  T.forEach(function(t){tree(c,W*t[0],H*t[1],H*t[2],t[3])});
  for(i=0;i<2800;i++){
    var y=R(yH+H*.04,H),d=(y-yH)/(H-yH),x=R(0,W),len=(6+d*34)*U*1.1;
    c.strokeStyle='hsl('+R(78,115)+','+R(40,65)+'%,'+R(22,50)*(.85+d*.3)+'%)';c.lineWidth=.6+d*1.6;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+R(-4,4)*d*3,y-len*.5,x+R(-8,8)*d*2,y-len);c.stroke();
  }
  var cols=['#ffffff','#fde68a','#f9a8d4','#fef3c7'];
  for(i=0;i<260;i++){var yy=R(H*.5,H),dd=(yy-yH)/(H-yH);c.fillStyle=cols[i%4];c.globalAlpha=.85;c.beginPath();c.arc(R(0,W),yy,.8+dd*2,0,7);c.fill()}
  c.globalAlpha=.05;c.fillStyle='#fff';
  for(i=0;i<6;i++){c.beginPath();c.moveTo(sx,sy);c.lineTo(sx-W*(.2+i*.22),H);c.lineTo(sx-W*(.2+i*.22)+W*.1,H);c.fill()}
  c.globalAlpha=1;
  return o[0];
}
function buildFG(){
  var o=mk(),c=o[1];
  for(var i=0;i<750;i++){
    var x=R(0,W),y=R(H*.94,H*1.03),len=R(.03,.09)*H;
    c.strokeStyle='hsl('+R(92,118)+','+R(48,62)+'%,'+R(17,34)+'%)';c.lineWidth=R(1.5,3.2);
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+R(-8,8),y-len*.5,x+R(-22,22),y-len);c.stroke();
  }
  return o[0];
}
function ring(k,d,rx,ry,col,off){
  for(var pass=0;pass<2;pass++){
    ctx.fillStyle=pass?col:'rgba(0,0,0,.2)';var s=pass?1:1.08;
    for(var i=0;i<k;i++){ctx.save();ctx.rotate(off+i*6.2832/k);ctx.beginPath();ctx.ellipse(0,-d,rx*s,ry*s,0,0,7);ctx.fill();ctx.restore()}
  }
}
function disc(r,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill()}
var HEADS=[
 function(){ring(5,.5,.58,.62,'#c81e1e',.3);ring(5,.34,.4,.44,'#ef4444',.9);disc(.2,'#241616');ring(14,.26,.03,.05,'#fde047',0)},
 function(){ring(15,.62,.15,.4,'#fafafa',0);ring(15,.5,.11,.3,'#e8eef5',.21);disc(.24,'#f4b400');disc(.14,'#d99a00')},
 function(){ring(8,.55,.27,.46,'#ec6aa5',0);ring(8,.42,.2,.34,'#f8a8cf',.39);disc(.15,'#fbbf24')},
 function(){ring(20,.66,.12,.36,'#f2a900',0);ring(20,.56,.12,.32,'#fcc419',.157);disc(.4,'#5b3416');disc(.3,'#3f2410');ring(10,.18,.05,.05,'#7a4a20',0)},
 function(){ring(24,.62,.06,.38,'#7c3aed',0);ring(24,.5,.06,.3,'#a78bfa',.13);disc(.17,'#fde047')},
 function(){ring(10,.56,.3,.4,'#ea580c',0);ring(10,.42,.24,.32,'#fb923c',.31);ring(10,.28,.18,.22,'#fdba74',.1);disc(.08,'#9a3412')}
];
function pos(f,t){
  var e=ease(f.p),lift=-Math.sin(Math.PI*f.p)*H*.1,sw=Math.sin(t*1.3+f.ph)*7*U*f.s*(1-e);
  return {bx:lerp(f.x,f.bb.x,e),by:lerp(f.y,f.bb.y,e)+lift,hx:lerp(f.x,f.bh.x,e)+sw,hy:lerp(f.y-f.len,f.bh.y,e)+lift,sc:lerp(f.s,1.35,e),bend:lerp(f.bend,f.bb.bend,e)};
}
function stem(f,P){
  var dx=P.hx-P.bx,dy=P.hy-P.by,len=Math.hypot(dx,dy)||1,
      cx=(P.bx+P.hx)/2-dy/len*P.bend*len,cy=(P.by+P.hy)/2+dx/len*P.bend*len;
  ctx.lineCap='round';ctx.strokeStyle='#3a7a2a';ctx.lineWidth=3.2*U*P.sc;
  ctx.beginPath();ctx.moveTo(P.bx,P.by);ctx.quadraticCurveTo(cx,cy,P.hx,P.hy);ctx.stroke();
  [[.35,1],[.62,-1]].forEach(function(l){
    var u=l[0],v=1-u,x=v*v*P.bx+2*v*u*cx+u*u*P.hx,y=v*v*P.by+2*v*u*cy+u*u*P.hy,
        th=Math.atan2(2*v*(cy-P.by)+2*u*(P.hy-cy),2*v*(cx-P.bx)+2*u*(P.hx-cx));
    ctx.save();ctx.translate(x,y);ctx.rotate(th+l[1]*.85);
    ctx.fillStyle='#4f9d37';ctx.beginPath();ctx.ellipse(13*U*P.sc,0,13*U*P.sc,4.6*U*P.sc,0,0,7);ctx.fill();
    ctx.strokeStyle='#2f6b25';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(24*U*P.sc,0);ctx.stroke();
    ctx.restore();
  });
}
function headDraw(f,P){
  var r=20*U*P.sc*f.v;
  ctx.save();ctx.translate(P.hx,P.hy);ctx.rotate(f.spin);ctx.scale(r,r);HEADS[f.type]();ctx.restore();
}
function wrap(a){
  if(a<=0)return;
  var bx=W/2,h=H*.24,w=H*.14,y0=BY+H*.035,y1=BY-h;
  ctx.globalAlpha=a;
  var g=ctx.createLinearGradient(bx-w,0,bx+w,0);g.addColorStop(0,'#f8e0cf');g.addColorStop(1,'#e9b99d');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(bx,y0);ctx.lineTo(bx-w,y1);ctx.quadraticCurveTo(bx,y1-H*.04,bx+w,y1);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(190,110,90,.35)';ctx.beginPath();ctx.moveTo(bx,y0);ctx.lineTo(bx-w*.15,y1-H*.012);ctx.lineTo(bx+w,y1);ctx.closePath();ctx.fill();
  var y=BY-h*.42,hw=w*(y0-y)/(y0-y1);
  ctx.strokeStyle='#d6204a';ctx.lineWidth=7*U;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(bx-hw,y);ctx.lineTo(bx+hw,y);ctx.stroke();
  ctx.fillStyle='#e11d48';
  [-1,1].forEach(function(s){ctx.save();ctx.translate(bx,y);ctx.rotate(s*.45);ctx.beginPath();ctx.ellipse(s*20*U,0,22*U,10*U,0,0,7);ctx.fill();ctx.restore()});
  ctx.fillStyle='#be123c';ctx.beginPath();ctx.arc(bx,y,8*U,0,7);ctx.fill();
  ctx.globalAlpha=1;
}
function init(){
  W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2);
  cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  U=Math.min(W,H*1.15)/650;BY=H*.9;
  bg=buildBG();fg=buildFG();
  flowers=[];var tries=0,md=64*U,k;
  while(flowers.length<22&&tries++<4000){
    var x=R(W*.07,W*.93),y=R(H*.64,H*.93),ok=true;
    for(k=0;k<flowers.length;k++)if(Math.hypot(flowers[k].x-x,(flowers[k].y-y)*2.4)<md){ok=false;break}
    if(ok){var s=.55+(y/H-.64)/.29*.7;flowers.push({x:x,y:y,s:s,len:H*R(.12,.17)*(.7+.4*s),bend:R(-.25,.25),ph:R(0,6.28),spin:R(0,6.28),v:R(.9,1.15),type:0})}
  }
  flowers.sort(function(a,b){return a.y-b.y});
  n=flowers.length;
  var types=shuffle([0,1,2,3,4,5,0,1,2,3,4,5,0,1,2,3,4,5,0,1,2,3]),slots=shuffle(flowers.map(function(_,i){return i})),
      order=shuffle(flowers.map(function(_,i){return i}));
  var lf=Math.min(1,W*.4/(Math.sin(.725)*H*.36));
  flowers.forEach(function(f,i){
    f.type=types[i];f.pt=PS+order[i]*IV;f.p=0;
    var a=(slots[i]/(Math.max(n-1,1))-.5)*1.45,L=H*[.3,.24,.36][slots[i]%3]*(1+R(-.04,.04))*lf;
    f.L=L;f.bh={x:W/2+Math.sin(a)*L,y:BY-Math.cos(a)*L};f.bb={x:W/2+a*10*U,y:BY,bend:a*.15};
  });
  NS=PS+(n-1)*IV+FL+1;
  stars=[];for(k=0;k<170;k++)stars.push({x:R(0,W),y:R(0,H),r:R(.5,1.8),ph:R(0,6.28),sp:R(1,3)});
  parts=[];for(k=0;k<55;k++)parts.push({x:R(0,W),y:R(0,H),v:R(8,26),r:R(1,2.6)*U,ph:R(0,6.28)});
}
var last=0;
function frame(now){
  var t=(now-T0)/1000,dt=Math.min(.05,(now-last)/1000||.016);last=now;
  ctx.drawImage(bg,0,0,W,H);
  var picks=[],i,f,P;
  for(i=0;i<n;i++){
    f=flowers[i];f.p=clamp((t-f.pt)/FL,0,1);
    if(f.p>0)picks.push(f);else{P=pos(f,t);stem(f,P);headDraw(f,P)}
  }
  ctx.drawImage(fg,0,0,W,H);
  var na=clamp((t-NS)/ND,0,1),ne=ease(na);
  if(na>0){
    ctx.fillStyle='rgba(0,0,0,'+na+')';ctx.fillRect(0,0,W,H);
    stars.forEach(function(s){ctx.fillStyle='rgba(255,255,255,'+(na*(.3+.7*(.5+.5*Math.sin(t*s.sp+s.ph))))+')';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.fill()});
  }
  if(picks.length){
    picks.sort(function(a,b){return b.L-a.L});
    var Ps=picks.map(function(f){return pos(f,t)}),k=1+.12*ne;
    ctx.save();ctx.translate(W/2,BY-H*.04*ne);ctx.scale(k,k);ctx.translate(-W/2,-BY);
    picks.forEach(function(f,j){stem(f,Ps[j])});
    wrap(ne);
    picks.forEach(function(f,j){headDraw(f,Ps[j])});
    ctx.restore();
  }
  if(na>0){
    ctx.globalCompositeOperation='lighter';
    parts.forEach(function(p){
      p.y-=p.v*dt;if(p.y<-10){p.y=H+10;p.x=R(0,W)}
      ctx.fillStyle='rgba(255,226,150,'+(na*(.15+.4*(.5+.5*Math.sin(t*2+p.ph))))+')';
      ctx.beginPath();ctx.arc(p.x+Math.sin(t+p.ph)*8,p.y,p.r,0,7);ctx.fill();
    });
    ctx.globalCompositeOperation='source-over';
  }
  if(t<1.4){ctx.fillStyle='rgba(0,0,0,'+(1-t/1.4)+')';ctx.fillRect(0,0,W,H)}
  btn.style.opacity=t>NS+ND+1.5?1:0;
  raf=requestAnimationFrame(frame);
}
function start(){cancelAnimationFrame(raf);init();T0=performance.now();last=T0;raf=requestAnimationFrame(frame)}
btn.onclick=start;
addEventListener('resize',function(){if(innerWidth!==W)start()});
start();
})();
