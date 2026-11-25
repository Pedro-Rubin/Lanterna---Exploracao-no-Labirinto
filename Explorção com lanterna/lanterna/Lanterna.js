(function(){
function boardSize(){var desktop=window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;
return desktop?Math.max(360,Math.min(window.innerWidth-40,window.innerHeight-170,860)):Math.max(260,Math.min(window.innerWidth-30,window.innerHeight-300,560))}
var cv=document.getElementById("cv"),cx=cv.getContext("2d"),ov=document.getElementById("ov");
var MAX=10;
var DIFF={
 easy:{name:"Fácil",tip:"5 vidas, luz ampla e nenhum vigia nas duas primeiras fases.",lives:5,vision:5.5,enemies:0,speed:560,chase:0},
 normal:{name:"Normal",tip:"3 vidas e um vigia que persegue de perto.",lives:3,vision:4.2,enemies:1,speed:420,chase:5},
 hard:{name:"Difícil",tip:"2 vidas, pouca luz e vigias rápidos que perseguem de longe.",lives:2,vision:3.2,enemies:2,speed:320,chase:7}
};
var DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
var KEYMAP={ArrowUp:"up",w:"up",W:"up",ArrowDown:"down",s:"down",S:"down",ArrowLeft:"left",a:"left",A:"left",ArrowRight:"right",d:"right",D:"right"};
var dk="normal",ck="lia",g=null,held=[],lastMove=0,raf=0,last=0;
var CHARS={
 lia:{name:'Lia, a exploradora',short:'Lia',desc:'Equilibrada em tudo.',col:'#fff3c9',sides:0,vis:0,cd:125,life:0,stealth:1},
 rui:{name:'Rui, o batedor',short:'Rui',desc:'Muito rápido, mas enxerga menos.',col:'#6fe3e8',sides:3,vis:-.8,cd:88,life:0,stealth:1},
 mara:{name:'Mara, a faroleira',short:'Mara',desc:'Luz enorme, passos lentos.',col:'#ffb84d',sides:0,vis:1.6,cd:165,life:0,stealth:1},
 nox:{name:'Nox, a sombra',short:'Nox',desc:'Furtiva: os vigias só a notam de perto.',col:'#b48cff',sides:4,vis:-.3,cd:120,life:0,stealth:.45},
 bram:{name:'Bram, o guardião',short:'Bram',desc:'Resistente: 2 vidas extras, mas lento.',col:'#7ab8ff',sides:6,vis:-.2,cd:150,life:2,stealth:1}
};
var EX={
 lia:{role:'Cartógrafa curiosa',story:'Lia cresceu desenhando mapas das cavernas sob a vila de Brasa. Quando o poço secou e as luzes da cidade se apagaram, ela pegou o caderno e a velha lanterna do avô para descobrir o que há lá embaixo.',skill:'Faro de cartógrafa: já começa cada fase com a porta de saída marcada no mapa.',exitSeen:true,st:{vel:3,luz:3,fur:2,vid:3}},
 rui:{role:'Mensageiro veloz',story:'Rui entregava cartas entre as aldeias mais rápido que o vento, até um bilhete ficar preso nas catacumbas. Ele jura que volta antes do sino tocar de novo, mas costuma correr sem olhar onde pisa.',skill:'Mãos ligeiras: cada chave vale 150 pontos.',keyPts:150,st:{vel:5,luz:2,fur:2,vid:3}},
 mara:{role:'Guardiã do farol',story:'Mara cuidou do farol da costa por vinte anos e nunca deixou a chama se apagar. Agora leva essa mesma chama pelos corredores, devagar e sem pressa, porque sabe que a luz certa vale mais que a pressa.',skill:'Chama viva: o frasco de óleo dura 16 segundos.',oilT:16000,st:{vel:1,luz:5,fur:1,vid:3}},
 nox:{role:'Ladina das sombras',story:'Ninguém sabe o nome verdadeiro de Nox. Dizem que ela já viveu nas catacumbas e que os vigias a esqueceram de propósito. Ela só quer pegar de volta algo que é seu, sem ser vista.',skill:'Passos de sombra: os vigias só a percebem a menos da metade da distância normal.',st:{vel:3,luz:3,fur:5,vid:3}},
 bram:{role:'Cavaleiro aposentado',story:'Bram guardou as portas das catacumbas por trinta anos, até a armadura ficar pesada demais. Agora volta para fechar o que deixou aberto, aguentando cada golpe como já aguentou mil.',skill:'Casco duro: fica protegido por 3 segundos após ser atingido.',inv:3200,st:{vel:2,luz:3,fur:2,vid:5}}
};
Object.keys(EX).forEach(function(k){for(var p in EX[k])CHARS[k][p]=EX[k][p]});
function dots(n){return '●'.repeat(n)+'○'.repeat(5-n)}
function sprite(c,k,x,y,s,fl){
 var bob=Math.sin(performance.now()/170)*2.2;
 c.save();c.translate(x,y);c.scale((fl?-1:1)*s/100,s/100);
 function R(a,b,w,h,r,f){c.fillStyle=f;c.beginPath();if(c.roundRect)c.roundRect(a,b,w,h,r);else c.rect(a,b,w,h);c.fill()}
 function O(a,b,rx,ry,f){c.fillStyle=f;c.beginPath();c.ellipse(a,b,rx,ry,0,0,6.2832);c.fill()}
 function E(y){O(-9,y,3.6,4.2,'#1a1410');O(9,y,3.6,4.2,'#1a1410')}
 function M(y){c.strokeStyle='#7a3b2a';c.lineWidth=2.2;c.beginPath();c.arc(0,y,6,.25,2.9);c.stroke()}
 function cap(f){c.fillStyle=f;c.beginPath();c.arc(0,-14,25,Math.PI,0);c.fill()}
 var sk='#f1c9a0';
 O(0,44,28,7,'rgba(0,0,0,.35)');
 c.translate(0,bob);
 if(k=='lia'){
  R(-24,4,48,38,12,'#8a6a3b');R(-24,20,48,5,0,'#5e4626');
  O(0,-12,24,24,sk);cap('#5b3a22');R(-25,-16,8,22,4,'#5b3a22');R(17,-16,8,22,4,'#5b3a22');E(-8);M(-3);
  O(0,-33,38,8,'#c79a4b');R(-17,-52,34,22,10,'#d8ac5a');R(-17,-38,34,5,0,'#7a5a2a');
  R(27,14,12,18,3,'#3a2a14');O(33,23,5,7,'#ffd36b');
 }else if(k=='rui'){
  c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;[[-50,-4],[-54,12],[-48,28]].forEach(function(p){c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+16,p[1]);c.stroke()});
  R(-22,6,44,36,12,'#2a9aa6');R(-22,6,44,9,4,'#ff6a5a');
  O(0,-12,24,24,sk);cap('#6fe3e8');R(-26,-16,10,26,5,'#6fe3e8');R(16,-16,10,26,5,'#6fe3e8');E(-8);M(-3);
  c.fillStyle='#ff6a5a';c.beginPath();c.moveTo(14,-36);c.quadraticCurveTo(34,-64,42,-34);c.quadraticCurveTo(28,-44,14,-36);c.fill();
 }else if(k=='mara'){
  c.fillStyle='#ff9f3d';c.beginPath();c.moveTo(-14,4);c.lineTo(14,4);c.lineTo(32,42);c.lineTo(-32,42);c.closePath();c.fill();
  O(0,-12,24,24,sk);cap('#c0471f');O(0,-41,10,9,'#c0471f');E(-8);M(-3);
  var gr=c.createRadialGradient(40,10,2,40,10,28);gr.addColorStop(0,'rgba(255,220,120,.9)');gr.addColorStop(1,'rgba(255,220,120,0)');
  c.fillStyle=gr;c.beginPath();c.arc(40,10,28,0,7);c.fill();R(32,2,16,18,4,'#3a2a14');R(35,5,10,12,3,'#ffd36b');
 }else if(k=='nox'){
  c.fillStyle='#3b2670';c.beginPath();c.moveTo(-18,2);c.lineTo(18,2);c.lineTo(32,42);c.lineTo(-32,42);c.closePath();c.fill();
  c.fillStyle='#4a2f86';c.beginPath();c.moveTo(-14,-34);c.lineTo(0,-60);c.lineTo(16,-32);c.fill();
  O(0,-14,29,30,'#4a2f86');O(0,-10,19,18,'#1c1530');O(-8,-10,4,5,'#e3d1ff');O(8,-10,4,5,'#e3d1ff');
 }else if(k=='rainha'){
  c.fillStyle='#6ec6ff';c.beginPath();c.moveTo(-14,4);c.lineTo(14,4);c.lineTo(34,42);c.lineTo(-34,42);c.closePath();c.fill();
  R(-14,4,28,8,3,'#ffffff');
  O(0,-12,24,24,sk);cap('#e3b341');R(-27,-16,9,40,5,'#e3b341');R(18,-16,9,40,5,'#e3b341');E(-8);M(-3);
  c.fillStyle='#ffd34d';c.beginPath();c.moveTo(-16,-34);c.lineTo(-16,-52);c.lineTo(-8,-44);c.lineTo(0,-56);c.lineTo(8,-44);c.lineTo(16,-52);c.lineTo(16,-34);c.closePath();c.fill();O(0,-46,3,3,'#4fb4ff');
 }else if(k=='vigia'){
  R(38,-46,4,92,2,'#8a8f98');c.fillStyle='#cfd3da';c.beginPath();c.moveTo(34,-44);c.lineTo(40,-62);c.lineTo(46,-44);c.closePath();c.fill();
  R(-26,4,52,38,10,'#b3202f');R(-26,22,52,6,0,'#5a0f18');R(-4,6,8,34,3,'#7d1521');
  O(-26,8,11,9,'#d63447');O(26,8,11,9,'#d63447');O(0,-12,25,25,'#c4283a');
  c.fillStyle='#c4283a';c.beginPath();c.moveTo(-8,-34);c.lineTo(0,-58);c.lineTo(8,-34);c.closePath();c.fill();
  R(-17,-22,34,22,8,'#e8d5c8');O(-8,-12,5,6,'#000000');O(8,-12,5,6,'#000000');
  c.strokeStyle='#000000';c.lineWidth=3;c.beginPath();c.moveTo(-15,-22);c.lineTo(-3,-17);c.moveTo(15,-22);c.lineTo(3,-17);c.moveTo(-6,-3);c.lineTo(6,-3);c.stroke();
 }else{
  R(-24,4,48,38,10,'#5b86c9');R(-24,22,48,5,0,'#2f5aa3');
  O(0,-12,24,24,sk);cap('#9db7d8');R(-26,-16,52,9,3,'#9db7d8');R(-4,-54,8,18,4,'#e0453a');E(-2);M(5);
  R(-44,10,22,30,8,'#2f5aa3');R(-38,20,12,4,0,'#f2b632');R(-34,16,4,14,0,'#f2b632');
 }
 c.restore();
}
function CH(){return CHARS[ck]}
function vr(){return DIFF[dk].vision+CH().vis+(g.oil>0?2:0)}
var C={fog:"#070d0f",floor:"#24444c",wall:"#0f1d22",wallEdge:"#2d5560",key:"#f2b632",exit:"#4fd1a5",lock:"#7a8f92",foe:"#ff4f7b",me:"#fff3c9"};

function $(id){return document.getElementById(id)}
function rnd(n){return Math.floor(Math.random()*n)}

function gen(n){
 var w=2*n+1,m=new Uint8Array(w*w).fill(1),st=[[1,1]];m[w+1]=0;
 while(st.length){
  var c=st[st.length-1],o=[[2,0],[-2,0],[0,2],[0,-2]].filter(function(d){var x=c[0]+d[0],y=c[1]+d[1];return x>0&&y>0&&x<w-1&&y<w-1&&m[y*w+x]})
  if(!o.length){st.pop();continue}
  var d=o[rnd(o.length)],x=c[0]+d[0],y=c[1]+d[1];
  m[(c[1]+d[1]/2)*w+c[0]+d[0]/2]=0;m[y*w+x]=0;st.push([x,y]);
 }
 for(var k=0;k<n*n/3;k++){
  var x=1+rnd(w-2),y=1+rnd(w-2);
  if((x+y)%2==1)m[y*w+x]=0;
 }
 return {m:m,w:w};
}

function startLevel(lv,keep){
 var d=DIFF[dk],n=Math.min(4+lv,12),r=gen(n),w=r.w,m=r.m;
 var floors=[];for(var y=1;y<w-1;y++)for(var x=1;x<w-1;x++)if(!m[y*w+x])floors.push([x,y]);
 function far(min){var p;do{p=floors[rnd(floors.length)]}while(Math.abs(p[0]-1)+Math.abs(p[1]-1)<min);return p}
 var need=2+Math.floor(lv/2),keys=[];
 while(keys.length<need){var p=far(w/2);if(!keys.some(function(k){return k[0]==p[0]&&k[1]==p[1]}))keys.push(p)}
 var oils=[];for(var j=0;j<1+Math.floor(lv/3);j++)oils.push(far(w/3));
 var foes=[],cnt=Math.min(5,d.enemies+Math.floor((lv-1)/2));
 for(var i=0;i<cnt;i++){var q=far(w/2);foes.push({x:q[0],y:q[1],dir:"left"})}
 var size=boardSize(),t=Math.floor(size/w);
 cv.width=cv.height=t*w;
 g={lv:lv,w:w,m:m,t:t,px:1,py:1,keys:keys,got:0,need:need,foes:foes,seen:new Uint8Array(w*w),vis:new Uint8Array(w*w),
  inv:0,oils:oils,oil:0,paused:false,fx:w-2,fy:w-2,fspeed:Math.max(150,d.speed-lv*22),ft:0,
  lives:keep?g.lives:d.lives+CH().life,score:keep?g.score:0,over:false};
 ov.hidden=true;hud();look();if(CH().exitSeen)g.seen[g.fy*g.w+g.fx]=1;
 cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
}

function hud(){
 $("hLv").textContent=g.lv;$("hKey").textContent=g.got+"/"+g.need;$("hLife").textContent=g.lives;
 $("hScore").textContent=g.score;$("hDiff").textContent=CH().short+", "+DIFF[dk].name;
 var o=$("hOil");o.hidden=!(g.oil>0);if(g.oil>0)o.querySelector("b").textContent=Math.ceil(g.oil/1000)+"s";
}

function los(x0,y0,x1,y1){
 var dx=x1-x0,dy=y1-y0,s=Math.max(Math.abs(dx),Math.abs(dy));
 for(var i=1;i<s;i++){var x=Math.round(x0+dx*i/s),y=Math.round(y0+dy*i/s);if(g.m[y*g.w+x])return false}
 return true;
}
function look(){
 var r=vr(),w=g.w;g.vis.fill(0);
 for(var y=Math.max(0,Math.floor(g.py-r));y<=Math.min(w-1,Math.ceil(g.py+r));y++)
  for(var x=Math.max(0,Math.floor(g.px-r));x<=Math.min(w-1,Math.ceil(g.px+r));x++){
   if(Math.hypot(x-g.px,y-g.py)<=r&&los(g.px,g.py,x,y)){g.vis[y*w+x]=1;g.seen[y*w+x]=1}
  }
}

function free(x,y){return x>=0&&y>=0&&x<g.w&&y<g.w&&!g.m[y*g.w+x]}

function hit(){
 if(g.inv>0||g.over)return;
 for(var i=0;i<g.foes.length;i++){var f=g.foes[i];
  if(f.x==g.px&&f.y==g.py){
   g.lives--;g.inv=CH().inv||1600;g.px=1;g.py=1;hud();look();
   if(g.lives<=0){g.over=true;panel("Fim de jogo","Os vigias pegaram você na fase "+g.lv+". Pontos: "+g.score+".",[["Tentar de novo","main",function(){newGame(dk)}],["Mudar dificuldade","",menu]])}
   return;
  }}
}

function movePlayer(dir){
 var d=DIRS[dir],x=g.px+d[0],y=g.py+d[1];
 if(d[0])g.face=d[0];
 if(!free(x,y))return;
 g.px=x;g.py=y;
 for(var i=0;i<g.keys.length;i++){var k=g.keys[i];
  if(k[0]==x&&k[1]==y){g.keys.splice(i,1);g.got++;g.score+=CH().keyPts||100;break}}
 for(i=0;i<g.oils.length;i++){var o=g.oils[i];if(o[0]==x&&o[1]==y){g.oils.splice(i,1);g.oil=CH().oilT||10000;g.score+=50;break}}
 look();hud();hit();
 if(x==g.fx&&y==g.fy&&g.got>=g.need)win();
}

function win(){
 g.over=true;g.score+=200+g.lives*50;hud();
 if(g.lv>=MAX){setTimeout(function(){var qc=el('canvas');qc.width=qc.height=96;sprite(qc.getContext('2d'),'rainha',48,52,90,false);ov.insertBefore(qc,ov.children[1])},0);panel("Vitória! A rainha está livre!",'“O céu azul voltou a brilhar! '+CH().short+' libertou a rainha do Reino Azul Celeste e derrotou o Reino Vermelho.” Modo '+DIFF[dk].name+". Pontuação final: "+g.score+".",[["Jogar de novo","main",menu]]);return}
 panel("Fase "+g.lv+" concluída","Pontos: "+g.score+". "+(g.lv+1>=MAX?"A cela da rainha está logo adiante. Esta é a última fase!":"O próximo labirinto é mais difícil e tem mais vigias."),[["Fase "+(g.lv+1),"main",function(){startLevel(g.lv+1,true)}]]);
}

function moveFoes(){
 var d=DIFF[dk];
 g.foes.forEach(function(f){
  var opts=Object.keys(DIRS).filter(function(k){return free(f.x+DIRS[k][0],f.y+DIRS[k][1])});
  if(!opts.length)return;
  var dist=Math.abs(f.x-g.px)+Math.abs(f.y-g.py),pick;
  if(d.chase&&dist<=Math.round(d.chase*CH().stealth)&&los(f.x,f.y,g.px,g.py)){
   opts.sort(function(a,b){return (Math.abs(f.x+DIRS[a][0]-g.px)+Math.abs(f.y+DIRS[a][1]-g.py))-(Math.abs(f.x+DIRS[b][0]-g.px)+Math.abs(f.y+DIRS[b][1]-g.py))});
   pick=opts[0];
  }else{
   var back={up:"down",down:"up",left:"right",right:"left"}[f.dir];
   var fw=opts.filter(function(k){return k!=back});
   pick=(fw.indexOf(f.dir)>=0&&Math.random()<.75)?f.dir:(fw.length?fw[rnd(fw.length)]:back);
  }
  f.dir=pick;f.x+=DIRS[pick][0];f.y+=DIRS[pick][1];
 });
 hit();
}

function loop(now){
 var dt=now-last;last=now;
 if(!g.over&&!g.paused){
  if(held.length&&now-lastMove>CH().cd){lastMove=now;movePlayer(held[held.length-1])}
  g.ft+=dt;if(g.ft>=g.fspeed){g.ft=0;moveFoes()}
  if(g.inv>0)g.inv-=dt;
  if(g.oil>0){g.oil-=dt;if(g.oil<=0){g.oil=0;look()}hud()}
 }
 draw(now);raf=requestAnimationFrame(loop);
}

function shape(x,y,r,n){cx.beginPath();if(!n)cx.arc(x,y,r,0,7);else for(var i=0;i<n;i++){var a=-Math.PI/2+i*6.2832/n+(n==4?Math.PI/4:0);cx[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}cx.closePath();cx.fill()}
function draw(now){
 var t=g.t,w=g.w,i,x,y;
 cx.fillStyle=C.fog;cx.fillRect(0,0,cv.width,cv.height);
 for(y=0;y<w;y++)for(x=0;x<w;x++){
  i=y*w+x;if(!g.seen[i])continue;
  cx.fillStyle=g.m[i]?C.wall:C.floor;cx.fillRect(x*t,y*t,t,t);
  if(g.m[i]){cx.strokeStyle=C.wallEdge;cx.lineWidth=1;cx.strokeRect(x*t+.5,y*t+.5,t-1,t-1)}
  if(!g.vis[i]){cx.globalAlpha=.62;cx.fillStyle=C.fog;cx.fillRect(x*t,y*t,t,t);cx.globalAlpha=1}
 }
 var ready=g.got>=g.need,ei=g.fy*w+g.fx;
 if(g.seen[ei]&&g.lv>=MAX){sprite(cx,'rainha',g.fx*t+t/2,g.fy*t+t/2-t*.08,t*1.15,false);if(!ready){cx.fillStyle=C.lock;for(var b=0;b<5;b++)cx.fillRect(g.fx*t+t*(.1+.19*b),g.fy*t+t*.04,t*.06,t*.92)}}else if(g.seen[ei]){cx.fillStyle=ready?C.exit:C.lock;cx.fillRect(g.fx*t+t*.15,g.fy*t+t*.15,t*.7,t*.7);
  if(!ready){cx.fillStyle=C.fog;cx.fillRect(g.fx*t+t*.4,g.fy*t+t*.3,t*.2,t*.4)}}
 var pulse=1+Math.sin(now/260)*.12;
 g.keys.forEach(function(k){
  if(!g.seen[k[1]*w+k[0]])return;
  var px=k[0]*t+t/2,py=k[1]*t+t/2,r=t*.3*pulse;
  cx.fillStyle=C.key;cx.beginPath();cx.moveTo(px,py-r);cx.lineTo(px+r,py);cx.lineTo(px,py+r);cx.lineTo(px-r,py);cx.closePath();cx.fill();
 });
 g.oils.forEach(function(o){if(!g.seen[o[1]*w+o[0]])return;var px=o[0]*t+t/2,py=o[1]*t+t/2;cx.fillStyle='#5fd8ff';cx.beginPath();cx.arc(px,py,t*.2*pulse,0,7);cx.fill();cx.strokeStyle='#bdf0ff';cx.lineWidth=1.5;cx.beginPath();cx.arc(px,py,t*.32,0,7);cx.stroke()});
 g.foes.forEach(function(f){
  if(!g.vis[f.y*w+f.x])return;
  sprite(cx,'vigia',f.x*t+t/2,f.y*t+t/2-t*.08,t*1.15,f.x>g.px);
 });
 var cxp=g.px*t+t/2,cyp=g.py*t+t/2,R=vr()*t;
 var gr=cx.createRadialGradient(cxp,cyp,t*.2,cxp,cyp,R);
 gr.addColorStop(0,"rgba(255,214,120,.26)");gr.addColorStop(1,"rgba(255,214,120,0)");
 cx.fillStyle=gr;cx.fillRect(0,0,cv.width,cv.height);
 if(g.inv<=0||Math.floor(now/100)%2){sprite(cx,ck,cxp,cyp-t*.08,t*1.15,g.face<0)}
}

function panel(title,text,btns){
 ov.innerHTML="";
 var h=document.createElement("h2");h.textContent=title;ov.appendChild(h);
 if(text){var p=document.createElement("p");p.textContent=text;ov.appendChild(p)}
 var row=document.createElement("div");row.className="row";
 btns.forEach(function(b){var el=document.createElement("button");el.textContent=b[0];el.className=b[1];el.onclick=b[2];row.appendChild(el)});
 ov.appendChild(row);ov.hidden=false;
 var f=row.querySelector("button");if(f)f.focus();
}

function newGame(){held=[];g={lives:0,score:0};
 panel('A rainha foi capturada','A rainha do Reino Azul Celeste foi levada pelo Reino Vermelho e trancada nas catacumbas de Brasa. '+CH().short+' precisa descer, achar as chaves de cada fase e libertá-la na 10ª fase.',[['Começar','main',function(){startLevel(1,false)}],['Voltar','',menu]])}
function togglePause(){
 if(!g||g.over||!raf)return;
 if(g.paused){g.paused=false;ov.hidden=true;return}
 g.paused=true;held=[];
 panel('Pausa','',[['Continuar','main',togglePause],['Menu','',menu]]);
}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}
function fillHow(box){
 box.innerHTML='';
 var ul=el('ul');
 ['Objetivo: salve a rainha do Reino Azul Celeste, capturada pelo Reino Vermelho. Ela está presa na cela da 10ª fase.','Mova-se com as setas ou WASD (ou pelos botões na tela). A tecla P pausa o jogo.','Sua lanterna ilumina só um raio ao redor, e as paredes bloqueiam a luz. O que você já viu continua no mapa, mais escuro.','Pegue todas as chaves para destrancar a porta e chegue até ela. Na 10ª fase, a porta é a cela da rainha.','Vigias de armadura vermelha e olhos negros, soldados do Reino Vermelho, patrulham o labirinto. Se tocarem em você, perde uma vida e volta ao início, com alguns segundos de proteção.','Frascos de óleo dão luz extra por 10 segundos.','Pontos: 100 por chave, 50 por frasco e um bônus ao fechar a fase, maior quanto mais vidas sobrarem.'].forEach(function(s){ul.appendChild(el('li','',s))});
 box.appendChild(ul);
 var lg=el('ul','legend');
 [['#fff3c9','','Você (o formato muda com o personagem)'],[C.key,'d','Chave'],['#5fd8ff','','Frasco de óleo'],[C.foe,'','Vigia'],[C.lock,'s','Porta trancada'],[C.exit,'s','Porta aberta']].forEach(function(r){
  var li=el('li'),sw=el('span','sw');sw.style.background=r[0];if(r[1]=='d')sw.style.transform='rotate(45deg) scale(.8)';if(r[1]=='s')sw.style.borderRadius='3px';
  li.appendChild(sw);li.appendChild(el('span','',r[2]));lg.appendChild(li)});
 box.appendChild(lg);
}
function howPanel(){
 ov.innerHTML='';ov.appendChild(el('h2','','Como jogar'));var b=el('div');fillHow(b);ov.appendChild(b);
 var bk=el('button','main','Voltar');bk.onclick=menu;ov.appendChild(bk);ov.hidden=false;bk.focus();
}

function menu(){
 held=[];if(raf){cancelAnimationFrame(raf);raf=0}
 ov.innerHTML='';
 ov.appendChild(el('h2','','Lanterna'));
 ov.appendChild(el('p','','Escolha quem vai explorar e a dificuldade.'));
 ov.appendChild(el('h3','','Personagem'));
 var keys=Object.keys(CHARS),cg=el('div','chars');
 keys.forEach(function(k){var c=CHARS[k],b=el('button'),sw=el('span','sw');
  var pc=el('canvas');pc.width=pc.height=56;sprite(pc.getContext('2d'),k,28,30,54,false);pc.style.cssText='display:block;margin:0 auto 4px';
  b.appendChild(pc);b.appendChild(document.createTextNode(c.name));b.appendChild(el('small','',c.desc));
  b.setAttribute('aria-pressed',k==ck);
  b.onclick=function(){ck=k;info();Array.prototype.forEach.call(cg.children,function(x,i){x.setAttribute('aria-pressed',keys[i]==k)})};
  cg.appendChild(b)});
 ov.appendChild(cg);
 var inf=el('div','info');ov.appendChild(inf);
 function info(){var c=CHARS[ck],s=c.st;inf.innerHTML='';
  var pc=el('canvas');pc.width=pc.height=96;sprite(pc.getContext('2d'),ck,48,50,92,false);
  var tx=el('div');tx.appendChild(el('h3','',c.name+' – '+c.role));tx.appendChild(el('p','',c.story));
  tx.appendChild(el('p','skill','Habilidade: '+c.skill));
  tx.appendChild(el('p','stats','Velocidade '+dots(s.vel)+'  Luz '+dots(s.luz)+'  Furtividade '+dots(s.fur)+'  Vida '+dots(s.vid)));
  inf.appendChild(pc);inf.appendChild(tx)}
 info();
 ov.appendChild(el('h3','','Dificuldade'));
 var dks=Object.keys(DIFF),dg=el('div','diffs'),dd=el('p','',DIFF[dk].tip);
 dks.forEach(function(k){var b=el('button','',DIFF[k].name);b.setAttribute('aria-pressed',k==dk);
  b.onclick=function(){dk=k;dd.textContent=DIFF[k].tip;Array.prototype.forEach.call(dg.children,function(x,i){x.setAttribute('aria-pressed',dks[i]==k)})};
  dg.appendChild(b)});
 ov.appendChild(dg);ov.appendChild(dd);
 var row=el('div','row'),go=el('button','main','Jogar'),hw=el('button','','Como jogar');
 go.onclick=newGame;hw.onclick=howPanel;row.appendChild(go);row.appendChild(hw);ov.appendChild(row);
 ov.hidden=false;go.focus();
}

document.getElementById('bMenu').onclick=togglePause;
fillHow(document.getElementById('howBody'));
window.addEventListener("keydown",function(e){
 if(e.key=='p'||e.key=='P'||e.key=='Escape'){togglePause();return}
 var d=KEYMAP[e.key];if(!d)return;e.preventDefault();
 if(held.indexOf(d)<0){held.push(d);lastMove=0}
});
window.addEventListener("keyup",function(e){
 var d=KEYMAP[e.key];if(d)held=held.filter(function(x){return x!=d});
});
Array.prototype.forEach.call(document.querySelectorAll("#pad button"),function(b){
 var d=b.getAttribute("data-d");
 b.addEventListener("pointerdown",function(e){e.preventDefault();if(held.indexOf(d)<0){held.push(d);lastMove=0}});
 ["pointerup","pointerleave","pointercancel"].forEach(function(ev){b.addEventListener(ev,function(){held=held.filter(function(x){return x!=d})})});
});

g={lives:0,score:0,lv:1,w:9,m:new Uint8Array(81).fill(1),t:30,px:1,py:1,keys:[],got:0,need:0,foes:[],seen:new Uint8Array(81),vis:new Uint8Array(81),inv:0,fx:7,fy:7,fspeed:500,ft:0,over:true};
cv.width=cv.height=boardSize();
menu();
})();
