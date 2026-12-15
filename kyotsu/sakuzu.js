/* クロトレの共通部品：作図を指でかく（コンパスと定規）。2026-12-15 作成。
   正＝このファイル（kyotsu\sakuzu.js）。手で直すのはここだけ。作図の問題がある回を開いたときだけ読む（川上さん 12-15 04:57「Cア」＝toku_app.js には入れない）。
   もと＝モック\20261215_モック_作図を指でかく.html（11 版）。決まったこと（川上さん 12-15）：
     ・道具は［コンパス］［定規］。コンパスは 針を置く → 開きを決める → 弧をかく。手順ははしょらない。
     ・補助あり（guide＝手順ごとに判定して理由を出す）と、補助なし（free＝何も言わない。丸バツは外で judge を呼ぶ）。
     ・生徒がかいた図の色＝緑 正しくかけている線／赤の点線 ちがっている線／灰の点線 関係のない線。朱は「正しい作図」の図だけ。
   問題のデータ＝ぐるぐるの作図の図の設定（helpers.js の M1U6P1_SK.SAKU に渡している正解の図の設定）をそのまま渡す：
     {pts:[[名前,x,y,{dot,lab}]], segs, lines, rays, arcs, circs, rot, steps:[{k:'bis',a,b,id}|{k:'abis',o,a,b,id}|{k:'meet',a:[..],b:[..],nm}]}
   今できる型（12-15 Aア）＝bis 垂直二等分線・abis 角の二等分線・meet それらの交点。ほかの型は can() が false（＝6択のまま出す）。
   使い方：
     ktSakuzu.can(sk)                       … この部品でかける問題か
     ktSakuzu.mount(入れ物, sk, {mode:'free'|'guide', value:前にかいた線, fin:true で［できた］と結果を中に出す, onChange(v), onDone(結果)}) → {value(),judge(),reset()}
     ktSakuzu.judge(sk, v)                  … {ok, why:[ちがう所], mark}
     ktSakuzu.result(入れ物, sk, v, {kai:true})  … 丸バツ・ちがう所・生徒の図（色分け）・解説の正しい作図
     ktSakuzu.model(入れ物, sk)             … 正しい作図の図だけ
   かいた線 v＝文字列（弧 a中心x,中心y,半径,始めの角,終わりの角／直線 l x1,y1,x2,y2 を ; でつなぐ。図の座標 340×300） */
(function(root){
'use strict';
var W=340,H=300,INK='#005AFF',RED='#FF4B00',GRAY='#6b7280',GREEN='#178050',NGC='#d13a22',SHU='#FF4B00';
function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}
function ang(a,b){return Math.atan2(b[1]-a[1],b[0]-a[0]);}
function nd(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;}
function cc(c1,r1,c2,r2){var d=dist(c1,c2);if(d>r1+r2||d<Math.abs(r1-r2)||!d)return [];var a=(r1*r1-r2*r2+d*d)/(2*d),h=Math.sqrt(Math.max(0,r1*r1-a*a)),x=c1[0]+a*(c2[0]-c1[0])/d,y=c1[1]+a*(c2[1]-c1[1])/d,ux=-(c2[1]-c1[1])/d,uy=(c2[0]-c1[0])/d;return [[x+h*ux,y+h*uy],[x-h*ux,y-h*uy]];}
/* 弧 A が向き th を通るか。m＞0＝その向きを m ラジアン通りこしている・m＜0＝少し手前でもよい */
function has(A,th,m){if(A.a1-A.a0>=Math.PI*2-0.01)return true;var d=nd(th-A.a0);if(d<0)d+=2*Math.PI;return d>=m&&d<=(A.a1-A.a0)-m;}
function same(p,q){return dist(p,q)<3;}
function arcsOf(S,c,r){return S.acts.filter(function(a){return a.t==='arc'&&same(a.c,c)&&(r==null||Math.abs(a.r-r)<0.6);});}
function arcsIdx(S,c,r){var o=[];S.acts.forEach(function(a,i){if(a.t==='arc'&&same(a.c,c)&&(r==null||Math.abs(a.r-r)<0.6))o.push(i);});return o;}
function pick(S,I){return I.map(function(i){return S.acts[i];});}
function covers(L,c,th,m){return L.some(function(a){return has(a,th,m);});}
function segCirc(p,q,c,r){var dx=q[0]-p[0],dy=q[1]-p[1],fx=p[0]-c[0],fy=p[1]-c[1],a=dx*dx+dy*dy,b=2*(fx*dx+fy*dy),k=fx*fx+fy*fy-r*r,D=b*b-4*a*k,o=[];if(D<0||!a)return o;D=Math.sqrt(D);[(-b-D)/(2*a),(-b+D)/(2*a)].forEach(function(t){if(t>=-0.001&&t<=1.001)o.push([p[0]+dx*t,p[1]+dy*t]);});return o;}
function onLine(L,x,tol){var d=dist(L.p,L.q);if(d<1)return false;var ux=(L.q[0]-L.p[0])/d,uy=(L.q[1]-L.p[1])/d,px=x[0]-L.p[0],py=x[1]-L.p[1],t=px*ux+py*uy;return Math.abs(px*uy-py*ux)<tol&&t>=-10&&t<=d+10;}
function inf(L,x){var d=dist(L.p,L.q);if(d<30)return false;return Math.abs((x[0]-L.p[0])*(L.q[1]-L.p[1])-(x[1]-L.p[1])*(L.q[0]-L.p[0]))/d<11;}
function ext(p,q,e){var d=dist(p,q)||1,u=[(q[0]-p[0])/d,(q[1]-p[1])/d];return [[p[0]-u[0]*e,p[1]-u[1]*e],[q[0]+u[0]*e,q[1]+u[1]*e]];}
function arcAt(c,o,r,half){var t=ang(c,o);return {t:'arc',c:c,r:r,a0:t-half,a1:t+half};}
function isect(l1,l2){var x1=l1[0][0],y1=l1[0][1],x2=l1[1][0],y2=l1[1][1],x3=l2[0][0],y3=l2[0][1],x4=l2[1][0],y4=l2[1][1],d=(x1-x2)*(y3-y4)-(y1-y2)*(x3-x4);if(Math.abs(d)<1e-9)return null;var a=x1*y2-y1*x2,b=x3*y4-y3*x4;return [(a*(x3-x4)-(x1-x2)*b)/d,(a*(y3-y4)-(y1-y2)*b)/d];}
function key2(u,w){return u<w?u+'|'+w:w+'|'+u;}
function unit2(a,b){var d=dist(a,b)||1;return [(b[0]-a[0])/d,(b[1]-a[1])/d];}
/* 画面の上向き（y が小さい側）の法線。縦の線なら右向き */
function upN(u){var n=[u[1],-u[0]];if(n[1]>1e-9||(Math.abs(n[1])<=1e-9&&n[0]<0))n=[-n[0],-n[1]];return n;}
function rotv(u,t){return [u[0]*Math.cos(t)-u[1]*Math.sin(t),u[0]*Math.sin(t)+u[1]*Math.cos(t)];}
function foot(p,a,b){var u=unit2(a,b),t=(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1];return [a[0]+u[0]*t,a[1]+u[1]*t];}
function lineCirc(a,b,c,r){var u=unit2(a,b),f=foot(c,a,b),h=dist(c,f);if(h>=r)return [];var w=Math.sqrt(r*r-h*h);return [[f[0]-u[0]*w,f[1]-u[1]*w],[f[0]+u[0]*w,f[1]+u[1]*w]];}
function inBox(p,m){m=m||6;return p[0]>=m&&p[0]<=W-m&&p[1]>=m&&p[1]<=H-m;}
function gpt(P,n){return P.pts[n]||(P.rx&&P.rx[n])||null;}

/* ---- 問題：図の設定 → 画面の座標・かく線の目標 ---- */
var CACHE={};
function prob(sk){var id;try{id=JSON.stringify(sk);}catch(e){return null;}if(id in CACHE)return CACHE[id];var P=prob0(sk);CACHE[id]=P;return P;}
function prob0(sk){if(!sk||!Array.isArray(sk.pts)||!Array.isArray(sk.steps))return null;
  var rot=(sk.rot||0)*Math.PI/180,raw={},lab={},names=[],x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,P={pts:{},lab:lab,base:[],figs:[],goals:[],meet:null,tri:null};
  function inc(x,y){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  sk.pts.forEach(function(q){var x=q[1]*Math.cos(rot)-q[2]*Math.sin(rot),y=q[1]*Math.sin(rot)+q[2]*Math.cos(rot),o=q[3]||{};raw[q[0]]=[x,y];names.push(q[0]);lab[q[0]]={dot:o.dot!==false,t:o.lab!=null?o.lab:q[0]};inc(x,y);});
  var AR=[];(sk.arcs||[]).forEach(function(q){AR.push([q[0],q[1],q[2],q[3]]);});(sk.circs||[]).forEach(function(q){if(typeof q[1]==='number')AR.push([q[0],q[1],0,360]);});
  for(var i=0;i<AR.length;i++){var c0=raw[AR[i][0]];if(!c0)return null;inc(c0[0]-AR[i][1],c0[1]-AR[i][1]);inc(c0[0]+AR[i][1],c0[1]+AR[i][1]);}
  var bw=x1-x0,bh=y1-y0,dg=Math.hypot(bw,bh)||1,k=Math.min(250/(bw||1e-9),190/(bh||1e-9),225/dg),cx=(x0+x1)/2,cy=(y0+y1)/2;
  /* 2026-12-15 図が横1本の線だけ（垂線・60°・角を組み合わせる問題）：作図は線の上側にのびるので、線を下に寄せる */
  var upOnly=bh<=Math.max(bw,1e-9)*0.15&&sk.steps.some(function(z){return z.k==='pon'||z.k==='ponw'||z.k==='a60'||z.k==='a60w';})&&!sk.steps.some(function(z){return z.k==='pext'||z.k==='bis'||z.k==='meet';}),dy=upOnly?70:0;
  function T(p){return [W/2+(p[0]-cx)*k,H/2-(p[1]-cy)*k+dy];}
  names.forEach(function(n){P.pts[n]=T(raw[n]);});P.k=k;
  var bad=false;function pp(n){if(!P.pts[n])bad=true;return P.pts[n]||[0,0];}
  (sk.segs||[]).forEach(function(q){P.base.push({p:pp(q[0]),q:pp(q[1]),thin:q[2]&&q[2].w==='c'});});
  (sk.lines||[]).forEach(function(q){var e=ext(pp(q[0]),pp(q[1]),600);P.base.push({p:e[0],q:e[1],thin:q[2]&&q[2].w==='c'});});
  (sk.rays||[]).forEach(function(q){var e=ext(pp(q[0]),pp(q[1]),600);P.base.push({p:pp(q[0]),q:e[1]});});
  AR.forEach(function(q){P.figs.push({c:pp(q[0]),r:q[1]*k,a0:-q[3]*Math.PI/180,a1:-q[2]*Math.PI/180});});
  if(bad)return null;
  for(i=0;i<sk.steps.length;i++){var s=sk.steps[i];
    if(s.k==='bis'){if(!P.pts[s.a]||!P.pts[s.b]||s.ca||s.cb||s.rb||(s.draw&&s.draw!=='XY'))return null;P.goals.push({k:'bis',a:s.a,b:s.b,id:String(s.id||''),title:'線分 '+s.a+s.b+' の垂直二等分線'});}
    else if(s.k==='abis'){var rf=function(n){return !!P.pts[n]||(/^_X(\w*)$/.test(n)&&P.goals.some(function(g){return '_X'+g.id===n&&(g.k==='perp'||g.k==='a60');}));};if(!P.pts[s.o]||!rf(s.a)||!rf(s.b)||(s.mode&&s.mode!=='ok'))return null;var isR=/^_X/.test(s.a)||/^_X/.test(s.b);P.goals.push({k:'abis',o:s.o,a:s.a,b:s.b,lab:s.lab||'',id:String(s.id||''),title:isR?'角の二等分線':'∠'+s.a+s.o+s.b+' の二等分線'});}
    else if(s.k==='meet'){if(P.meet)return null;P.meet={a:s.a,b:s.b,nm:s.nm||'P'};}
    /* 2026-12-15 10:0x 川上さん 09:53「どんどん広げていきましょう」：垂線（直線上の点・直線外の点）・60°・直線を引く・作図を組み合わせた角（30°・45°・75°） */
    else if(s.k==='pon'||s.k==='ponw'){if(!P.pts[s.p]||!P.pts[s.l[0]]||!P.pts[s.l[1]]||(s.mode&&s.mode!=='ok')||s.draw)return null;P.goals.push({k:'perp',on:true,p:s.p,l:s.l,sg:s.sgn<0?-1:1,id:String(s.id||''),title:'点 '+s.p+' を通る垂線'});}
    else if(s.k==='pext'){if(!P.pts[s.p]||!P.pts[s.l[0]]||!P.pts[s.l[1]]||s.c1||s.r1d||s.dv||s.c2||s.r2b||(s.draw&&s.draw!=='PX'))return null;P.goals.push({k:'perp',on:false,p:s.p,l:s.l,sg:1,id:String(s.id||''),title:'点 '+s.p+' を通る垂線'});}
    else if(s.k==='a60'||s.k==='a60w'){if(!P.pts[s.o]||!P.pts[s.b]||(s.mode&&s.mode!=='ok')||(s.draw&&s.draw!=='OX')||(s.r2&&s.r&&Math.abs(s.r2-s.r)>1e-9))return null;P.goals.push({k:'a60',o:s.o,b:s.b,sg:s.sgn<0?-1:1,lab:s.lab||'',id:String(s.id||''),title:'60° の角'});}
    else if(s.k==='ln'){if(!P.pts[s.a]||!P.pts[s.b]||s.seg)return null;P.goals.push({k:'ln',a:s.a,b:s.b,id:String(s.id||''),title:'直線 '+s.a+s.b});}
    else return null;}
  if(!P.goals.length||P.goals.length>3)return null;
  /* 作図を2つ以上使う問題：2本の線の交点（meet）／組み合わせた角（最後が、前の作図でできた半直線を使う角の二等分線）／直線を引いてからの垂線（接線） */
  var lastG=P.goals[P.goals.length-1];P.combo=P.goals.length>1&&!P.meet&&lastG.k==='abis'&&(/^_X/.test(lastG.a)||/^_X/.test(lastG.b));
  P.lnFirst=P.goals.length===2&&!P.meet&&P.goals[0].k==='ln'&&lastG.k==='perp';
  if(P.goals.length>1&&!P.meet&&!P.combo&&!P.lnFirst)return null;
  if(P.meet&&P.goals.length>2)return null;
  /* 目標の線（正しい線） */
  P.rx={};
  P.goals.forEach(function(g){if(g.k==='bis'){var A=P.pts[g.a],B=P.pts[g.b],m=[(A[0]+B[0])/2,(A[1]+B[1])/2];g.line=[m,[m[0]-(B[1]-A[1]),m[1]+(B[0]-A[0])]];}
    else if(g.k==='perp'){var Pp=P.pts[g.p],u=unit2(P.pts[g.l[0]],P.pts[g.l[1]]),n=upN(u);if(!g.on){var Hf=foot(Pp,P.pts[g.l[0]],P.pts[g.l[1]]);if(dist(Pp,Hf)<3)bad=true;n=unit2(Pp,Hf);}else if(g.sg<0)n=[-n[0],-n[1]];g.u=u;g.n=n;g.line=[Pp,[Pp[0]+n[0]*100,Pp[1]+n[1]*100]];P.rx['_X'+g.id]=[Pp[0]+n[0]*150,Pp[1]+n[1]*150];g.mir=[Pp[0]-n[0]*150,Pp[1]-n[1]*150];}
    else if(g.k==='a60'){var O=P.pts[g.o],u2=unit2(O,P.pts[g.b]),X6=rotv(u2,-Math.PI/3*g.sg),X6m=rotv(u2,Math.PI/3*g.sg);g.u=u2;g.line=[O,[O[0]+X6[0]*100,O[1]+X6[1]*100]];P.rx['_X'+g.id]=[O[0]+X6[0]*150,O[1]+X6[1]*150];g.mir=[O[0]+X6m[0]*150,O[1]+X6m[1]*150];}
    else if(g.k==='ln'){g.line=[P.pts[g.a],P.pts[g.b]];}
    else{var O2=P.pts[g.o];g.A=gpt(P,g.a);g.B=gpt(P,g.b);var t=bisDir(O2,g.A,g.B);g.line=[O2,[O2[0]+100*Math.cos(t),O2[1]+100*Math.sin(t)]];}});
  if(bad)return null;
  /* 2026-12-15 垂線の相手の直線が線分だけ（鈍角三角形の高さなど）：のばした所を細い点線でかく（紙なら定規でのばす所。弧との交点に針を置ける） */
  P.goals.forEach(function(g){if(g.k!=='perp')return;var a=P.pts[g.l[0]],b=P.pts[g.l[1]],isLine=(sk.lines||[]).some(function(q){return (q[0]===g.l[0]&&q[1]===g.l[1])||(q[0]===g.l[1]&&q[1]===g.l[0]);});if(isLine)return;var e=ext(a,b,600);P.base.unshift({p:e[0],q:e[1],thin:true,dash:true});});
  /* 組み合わせた角：できあがる角（∠ の大きさ）＝最後の半直線と、もとの半直線 O→B（B が無ければ L1 の反対）のつくる角 */
  if(P.combo){var g3=P.goals[P.goals.length-1],O3=P.pts[g3.o],Bp=P.pts.B||null;if(!Bp)return null;P.angRef=Bp;P.angT=Math.round(Math.abs(nd(ang(O3,g3.line[1])-ang(O3,Bp)))*180/Math.PI);}
  if(P.meet){var L=[P.meet.a,P.meet.b].map(function(r){var gi=-1;r.forEach(function(n){var m=/^_[XY](.*)$/.exec(n);if(m)P.goals.forEach(function(g,j){if(g.id===m[1])gi=j;});});
      if(gi>=0)return {g:gi,l:P.goals[gi].line};if(P.pts[r[0]]&&P.pts[r[1]])return {g:-1,l:[P.pts[r[0]],P.pts[r[1]]]};return null;});
    if(!L[0]||!L[1])return null;var used={};L.forEach(function(x){if(x.g>=0)used[x.g]=1;});if(Object.keys(used).length!==P.goals.length)return null;
    P.pt=isect(L[0].l,L[1].l);if(!P.pt||P.pt[0]<8||P.pt[0]>W-8||P.pt[1]<8||P.pt[1]>H-8)return null;P.ptn=P.meet.nm;}
  /* 2本の垂直二等分線が3点で決まるとき（円の中心など）＝3つの組のうち、どの2つでかいても正しい */
  if(P.goals.length===2&&P.goals[0].k==='bis'&&P.goals[1].k==='bis'){var u={};P.goals.forEach(function(g){u[g.a]=1;u[g.b]=1;});var N=Object.keys(u);if(N.length===3)P.tri=N;}
  /* 字を置く向き＝点の集まりの中心から外へ */
  var gx=0,gy=0,n=0;names.forEach(function(nm){if(lab[nm].dot){gx+=P.pts[nm][0];gy+=P.pts[nm][1];n++;}});gx/=n||1;gy/=n||1;
  names.forEach(function(nm){var p=P.pts[nm],d=dist(p,[gx,gy]);lab[nm].off=d<2?[11,-12]:[(p[0]-gx)/d*15,(p[1]-gy)/d*15];});
  P.steps=mkSteps(P);P.kai=mkKai(P);return P;}
function bisDir(O,A,B){var a=ang(O,A),b=ang(O,B);return a+nd(b-a)/2;}
function pairsOf(P,gi){if(P.tri){var N=P.tri;return [[N[0],N[1]],[N[1],N[2]],[N[2],N[0]]];}var g=P.goals[gi];return [[g.a,g.b]];}
function mkSteps(P){var o=[];P.goals.forEach(function(g,gi){var rd=gi>0,L;
    if(g.k==='bis')L=[['針を置く',rd?'2本目にうつる。コンパスの針を置く点を押す。':'コンパスの針を置く点を押す。'],[rd?'開き':'開きを決める',rd?'開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。':'針の点から指を動かして、開きを決める。'],['弧をかく','指を動かして、弧をかく（2点を結ぶ線の両側に出るように）。'],['針を置く','次に針を置く点を押す。'],['弧をかく','開きを変えずに、弧をかく（両側に）。'],['直線を引く','定規にかえて、2つの弧の交点を通る直線を引く。']];
    else if(g.k==='perp')L=[['針を置く',(rd?'次の作図にうつる。':'')+'コンパスの針を、点 '+g.p+' に置く。'],[rd?'開き':'開きを決める',rd?'開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。':'針の点から指を動かして、開きを決める。'],['弧をかく',g.on?'指を動かして、直線と '+g.p+' の両側で交わる弧をかく。':'指を動かして、直線と2か所で交わる弧をかく。'],['針を置く','弧と直線が交わった点の1つに、針を置く。'],['開き',g.on?'［開きを決める］を押して、さっきより大きく開く。':'開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。'],['弧をかく',g.on?'弧をかく。':'直線をはさんで '+g.p+' と反対の側に、弧をかく。'],['針を置く','弧と直線が交わった、もう1つの点に針を置く。'],['弧をかく','開きを変えずに、弧をかく（さっきの弧と交わるように）。'],['直線を引く','定規にかえて、'+g.p+' と2つの弧の交点を通る直線を引く。']];
    else if(g.k==='a60')L=[['針を置く',(rd?'次の作図にうつる。':'')+'コンパスの針を、点 '+g.o+' に置く。'],[rd?'開き':'開きを決める',rd?'開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。':'針の点から指を動かして、開きを決める。'],['弧をかく','半直線 '+g.o+g.b+' と交わり、その上へ大きくのびる弧をかく。'],['針を置く','弧と半直線 '+g.o+g.b+' が交わった点に、針を置く。'],['弧をかく','開きを変えずに、さっきの弧と交わる弧をかく。'],['半直線を引く','定規にかえて、'+g.o+' から2つの弧の交点を通る半直線を引く。']];
    else if(g.k==='ln')L=[['直線を引く','定規で、点 '+g.a+' と点 '+g.b+' を通る直線を引く。']];
    else L=[['針を置く',rd?'次の作図にうつる。コンパスの針を置く点を押す。':'最初にコンパスの針を置く点を押す。'],[rd?'開き':'開きを決める',rd?'開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。':'針の点から指を動かして、開きを決める。'],['弧をかく','指を動かして、角をつくる2本の線の両方に交わる弧をかく。'],['針を置く','次に針を置く点を押す。'],['開き','開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。'],['弧をかく','角の内側に弧をかく。'],['針を置く','次に針を置く点を押す。'],['弧をかく','開きを変えずに、角の内側に弧をかく。'],['半直線を引く','定規にかえて、'+g.o+' から2つの弧の交点を通る半直線を引く。']];
    L.forEach(function(x,j){o.push({g:gi,j:j,name:x[0],doing:x[1]});});});return o;}
function kai1(g){if(g.k==='bis')return ['点 '+g.a+'、'+g.b+' を中心として、同じ半径の円をかく（半径は '+g.a+g.b+' の半分より長く）','2つの円の交点を通る直線を引く'];
  if(g.k==='perp')return g.on?['点 '+g.p+' を中心として円をかき、直線との交点を C、D とする','C、D を中心として、同じ半径の円をかく（半径は 1 つ目より大きく）','その交点と '+g.p+' を通る直線を引く']:['点 '+g.p+' を中心として円をかき、直線との交点を C、D とする','C、D を中心として、同じ半径の円をかく','その交点と '+g.p+' を通る直線を引く'];
  if(g.k==='a60')return ['点 '+g.o+' を中心として円をかき、半直線 '+g.o+g.b+' との交点を C とする','C を中心として、同じ半径の円をかく','2つの円の交点と '+g.o+' を通る半直線を引く（正三角形の角は 60°）'];
  if(g.k==='ln')return ['点 '+g.a+' と点 '+g.b+' を通る直線を引く'];
  return ['点 '+g.o+' を中心として円をかき、角の2つの辺と交わらせる','その2つの交点を中心として、同じ半径の円をかく','その交点と点 '+g.o+' を通る半直線を引く'];}
function mkKai(P){var o=[];if(P.goals.length===1)o=kai1(P.goals[0]);
  else if(P.lnFirst){o=kai1(P.goals[0]).concat(['接線は、接点を通る半径に垂直。'+kai1(P.goals[1])[0]].concat(kai1(P.goals[1]).slice(1)));}
  else P.goals.forEach(function(g,i){o.push(g.title+'を作図する'+(P.combo&&i===P.goals.length-1?'（前の作図でできた角を二等分する）':''));});
  if(P.combo){var gl=P.goals[P.goals.length-1];o.push('できた半直線が '+gl.o+(gl.lab||'A')+'（∠'+(gl.lab||'A')+gl.o+'B＝'+P.angT+'°）');}
  if(P.pt)o.push((P.goals.length===1?'その線と、もとの図の線の交点が ':'2本の線の交点が ')+P.ptn);return o;}

/* ---- 判定 ---- */
/* 2点の垂直二等分線を、どこまで正しくかけているか。used＝正しくかけている線・wrong＝ちがっている線・why＝ちがう所。stage 5＝弧はよく、直線だけ無い */
function dBis(S,A,B,na,nb){var d=dist(A,B),IA=arcsIdx(S,A),IB=arcsIdx(S,B),R={ok:false,stage:0,used:[],wrong:[],ans:null,why:[],X:null,ls:5,lw:'直線が、2つの弧の交点（2つ）を通っていない。'},best=null,rs=[];
  if(!IA.length&&!IB.length){R.why=['点 '+na+'、'+nb+' を中心にした弧がない。'];return R;}
  if(!IA.length||!IB.length){R.stage=1;IA.concat(IB).forEach(function(i){(S.acts[i].r>d/2?R.used:R.wrong).push(i);});R.why=['点 '+(IA.length?nb:na)+' を中心にした弧がない。'];if(R.wrong.length)R.why.push('開きがせまい。'+na+nb+' の半分より長くする。');return R;}
  IA.forEach(function(i){var r=S.acts[i].r;if(arcsIdx(S,B,r).length&&!rs.some(function(q){return Math.abs(q-r)<0.6;}))rs.push(r);});
  if(!rs.length){R.stage=2;R.wrong=IA.concat(IB);R.why=['点 '+na+' と点 '+nb+' を中心にした弧の開きがちがう。開きを変えずに、同じ開きでかく。'];return R;}
  rs.forEach(function(r){var c={ok:false,stage:0,used:[],wrong:[],ans:null,why:[],X:null,ls:5,lw:R.lw},ia=arcsIdx(S,A,r),ib=arcsIdx(S,B,r),all=ia.concat(ib),X,LA,LB,li=-1;
    if(r<=d/2){c.stage=3;c.wrong=all;c.why=['開きがせまく、2つの弧が交わらない。'+na+nb+' の半分より長くする。'];}
    else{X=cc(A,r,B,r);LA=pick(S,ia);LB=pick(S,ib);
      if(!(X.length===2&&X.every(function(x){return covers(LA,A,ang(A,x),0.02)&&covers(LB,B,ang(B,x),0.02);}))){c.stage=4;c.wrong=all;c.why=['点 '+na+'、'+nb+' を中心にした2つの弧が、2か所で交わっていない。弧を長くかく。'];}
      else{c.used=all;c.X=X;S.acts.forEach(function(l,i){if(li<0&&l.t==='line'&&inf(l,X[0])&&inf(l,X[1]))li=i;});
        if(li>=0){c.stage=6;c.ok=true;c.ans=li;}else{c.stage=5;c.why=['2つの弧の交点（2つ）を通る直線がない。'];}}}
    if(!best||c.stage>best.stage)best=c;});
  return best;}
function abisGeo(O,A,B){var tA=ang(O,A),tB=ang(O,B);return {tA:tA,tB:tB,lim:Math.min(dist(O,A),dist(O,B))-8,
  cd:function(r){return [[O[0]+r*Math.cos(tA),O[1]+r*Math.sin(tA)],[O[0]+r*Math.cos(tB),O[1]+r*Math.sin(tB)]];},
  far:function(C,D,r){var X=cc(C,r,D,r);if(X.length<2)return null;X.sort(function(a,b){return dist(b,O)-dist(a,O);});return X[0];}};}
/* 角の二等分線。stage 6＝弧はよく、半直線だけ無い */
function dAbis(S,O,A,B,no,na,nb){var G=abisGeo(O,A,B),IO=arcsIdx(S,O),lw='半直線が、'+no+' と2つの弧の交点を通っていない。',R={ok:false,stage:0,used:[],wrong:[],ans:null,why:['頂点 '+no+' を中心にした弧がない。'],X:null,ls:6,lw:lw},best=null,r1s=[];
  if(!IO.length)return R;
  IO.forEach(function(i){var r=S.acts[i].r,L=pick(S,arcsIdx(S,O,r));if(r<G.lim&&covers(L,O,G.tA,0.02)&&covers(L,O,G.tB,0.02)&&!r1s.some(function(q){return Math.abs(q-r)<0.6;}))r1s.push(r);});
  if(!r1s.length){R.stage=1;R.wrong=IO;R.why=[(na&&nb)?no+' を中心にした弧が、辺 '+no+na+' と辺 '+no+nb+' の両方に交わっていない。':no+' を中心にした弧が、角をつくる2本の線の両方に交わっていない。'];return R;}
  r1s.forEach(function(r1){var c={ok:false,stage:2,used:arcsIdx(S,O,r1),wrong:[],ans:null,why:[],X:null,ls:6,lw:lw},CD=G.cd(r1),C=CD[0],D=CD[1],IC=arcsIdx(S,C),ID=arcsIdx(S,D),rs=[],b2=null;
    if(!IC.length||!ID.length){c.why=[(!IC.length&&!ID.length)?no+' を中心にした弧と辺が交わった2点を中心にして、弧をかいていない。':'弧と辺が交わった点のうち、片方にしか弧をかいていない。'];c.used=c.used.concat(IC,ID);}
    else{IC.forEach(function(i){var r=S.acts[i].r;if(arcsIdx(S,D,r).length&&!rs.some(function(q){return Math.abs(q-r)<0.6;}))rs.push(r);});
      if(!rs.length){c.stage=3;c.wrong=IC.concat(ID);c.why=['弧と辺が交わった2点を中心にした弧の開きがちがう。開きを変えずに、同じ開きでかく。'];}
      else rs.forEach(function(r){var e={stage:4,used:[],wrong:[],ans:null,why:[],X:null,ok:false},ic=arcsIdx(S,C,r),id=arcsIdx(S,D,r),X=G.far(C,D,r),li=-1;
        if(!X){e.wrong=ic.concat(id);e.why=['開きがせまく、2つの弧が交わらない。'];}
        else if(!(covers(pick(S,ic),C,ang(C,X),0.02)&&covers(pick(S,id),D,ang(D,X),0.02))){e.stage=5;e.wrong=ic.concat(id);e.why=['2つの弧が、角の内側で交わっていない。弧を長くかく。'];}
        else{e.used=ic.concat(id);S.acts.forEach(function(l,i){if(li<0&&l.t==='line'&&inf(l,O)&&inf(l,X))li=i;});
          if(li>=0){e.stage=7;e.ok=true;e.ans=li;e.X=[O,X];}else{e.stage=6;e.why=[no+' と、2つの弧の交点を通る半直線がない。'];}}
        if(!b2||e.stage>b2.stage)b2=e;});
      if(b2){c.stage=b2.stage;c.used=c.used.concat(b2.used);c.wrong=b2.wrong;c.ans=b2.ans;c.why=b2.why;c.X=b2.X;c.ok=b2.ok;}}
    if(!best||c.stage>best.stage)best=c;});
  return best;}

/* 垂線（点 P を通る、直線 l1l2 の垂線）。on＝P が直線の上。P を中心に弧 → 直線との2つの交点 C・D → C・D を中心に同じ開きの弧 → その交点 X と P を通る直線。stage 6＝弧はよく、直線だけ無い */
function perpCD(P0,l1,l2,on,r){if(on){var u=unit2(l1,l2);return [[P0[0]-u[0]*r,P0[1]-u[1]*r],[P0[0]+u[0]*r,P0[1]+u[1]*r]];}return lineCirc(l1,l2,P0,r);}
function perpX(P0,C,D,r){return cc(C,r,D,r).filter(function(x){return dist(x,P0)>12;});}
function dPerp(S,P0,l1,l2,on,np){var IP=arcsIdx(S,P0),lw='直線が、点 '+np+' と2つの弧の交点を通っていない。',R={ok:false,stage:0,used:[],wrong:[],ans:null,why:['点 '+np+' を中心にした弧がない。'],X:null,pX:null,ls:6,lw:lw},best=null,r1s=[];
  if(!IP.length)return R;
  IP.forEach(function(i){var r=S.acts[i].r,CD=perpCD(P0,l1,l2,on,r),L=pick(S,arcsIdx(S,P0,r));if(CD.length===2&&covers(L,P0,ang(P0,CD[0]),0.02)&&covers(L,P0,ang(P0,CD[1]),0.02)&&!r1s.some(function(q){return Math.abs(q-r)<0.6;}))r1s.push(r);});
  if(!r1s.length){R.stage=1;R.wrong=IP;R.why=[on?'点 '+np+' を中心にした弧が、直線と '+np+' の両側で交わっていない。':'点 '+np+' を中心にした弧が、直線と2か所で交わっていない。開きを大きくして、弧を長くかく。'];return R;}
  r1s.forEach(function(r1){var c={ok:false,stage:2,used:arcsIdx(S,P0,r1),wrong:[],ans:null,why:[],X:null,pX:null,ls:6,lw:lw},CD=perpCD(P0,l1,l2,on,r1),C=CD[0],D=CD[1],IC=arcsIdx(S,C),ID=arcsIdx(S,D),rs=[],b2=null;
    if(!IC.length||!ID.length){c.why=[(!IC.length&&!ID.length)?'弧と直線が交わった2点を中心にして、弧をかいていない。':'弧と直線が交わった点のうち、片方にしか弧をかいていない。'];c.used=c.used.concat(IC,ID);}
    else{IC.forEach(function(i){var r=S.acts[i].r;if(arcsIdx(S,D,r).length&&!rs.some(function(q){return Math.abs(q-r)<0.6;}))rs.push(r);});
      if(!rs.length){c.stage=3;c.wrong=IC.concat(ID);c.why=['弧と直線が交わった2点を中心にした弧の開きがちがう。開きを変えずに、同じ開きでかく。'];}
      else rs.forEach(function(r){var e={stage:4,used:[],wrong:[],ans:null,why:[],X:null,pX:null,ok:false},ic=arcsIdx(S,C,r),id=arcsIdx(S,D,r),Xs=perpX(P0,C,D,r),li=-1,X=null;
        if(!Xs.length){e.wrong=ic.concat(id);e.why=[on?'開きがせまく、2つの弧が交わらない。2つ目の弧は、1つ目より開きを大きくする。':'開きがせまく、2つの弧が交わらない。'];}
        else{Xs.forEach(function(x){if(!X&&covers(pick(S,ic),C,ang(C,x),0.02)&&covers(pick(S,id),D,ang(D,x),0.02))X=x;});
          if(!X){e.stage=5;e.wrong=ic.concat(id);e.why=['2つの弧が交わっていない。弧を長くかく。'];}
          else{e.used=ic.concat(id);S.acts.forEach(function(l,i){if(li<0&&l.t==='line'&&inf(l,P0)&&inf(l,X))li=i;});
            if(li>=0){e.stage=7;e.ok=true;e.ans=li;e.X=[P0,X];e.pX=X;}else{e.stage=6;e.pX=X;e.why=['点 '+np+' と、2つの弧の交点を通る直線がない。'];}}}
        if(!b2||e.stage>b2.stage)b2=e;});
      if(b2){c.stage=b2.stage;c.used=c.used.concat(b2.used);c.wrong=b2.wrong;c.ans=b2.ans;c.why=b2.why;c.X=b2.X;c.pX=b2.pX;c.ok=b2.ok;}}
    if(!best||c.stage>best.stage)best=c;});
  return best;}
/* 60° の角：O を中心に弧（OB と交わる C）→ C を中心に同じ開きの弧 → 2つの弧の交点 X と O を通る半直線。どちらの側でもよい。stage 5＝弧はよく、半直線だけ無い */
function dA60(S,O,B,no,nb){var u=unit2(O,B),IO=arcsIdx(S,O),lw='半直線が、'+no+' と2つの弧の交点を通っていない。',R={ok:false,stage:0,used:[],wrong:[],ans:null,why:['点 '+no+' を中心にした弧がない。'],X:null,pX:null,ls:5,lw:lw},best=null,rs=[];
  if(!IO.length)return R;
  IO.forEach(function(i){var r=S.acts[i].r,L=pick(S,arcsIdx(S,O,r));if(covers(L,O,ang(O,B),0.02)&&!rs.some(function(q){return Math.abs(q-r)<0.6;}))rs.push(r);});
  if(!rs.length){R.stage=1;R.wrong=IO;R.why=['点 '+no+' を中心にした弧が、半直線 '+no+nb+' と交わっていない。'];return R;}
  rs.forEach(function(r){var C=[O[0]+u[0]*r,O[1]+u[1]*r],LO=arcsIdx(S,O,r),IC=arcsIdx(S,C),IC2=arcsIdx(S,C,r),c={ok:false,stage:2,used:LO,wrong:[],ans:null,why:[],X:null,pX:null,ls:5,lw:lw},X=null,li=-1;
    if(!IC.length){c.why=['弧と半直線 '+no+nb+' の交点を中心にした弧がない。'];}
    else if(!IC2.length){c.stage=3;c.wrong=IC;c.why=['2つ目の弧の開きが、1つ目とちがう。開きを変えずにかく。'];}
    else{[-1,1].forEach(function(sg){var x=rotv(u,sg*Math.PI/3);x=[O[0]+x[0]*r,O[1]+x[1]*r];if(!X&&covers(pick(S,LO),O,ang(O,x),0.02)&&covers(pick(S,IC2),C,ang(C,x),0.02))X=x;});
      if(!X){c.stage=4;c.wrong=IC2;c.why=['2つの弧が交わっていない。'+no+' を中心にした弧と、もう1つの弧を長くかく。'];}
      else{c.used=LO.concat(IC2);S.acts.forEach(function(l,i){if(li<0&&l.t==='line'&&inf(l,O)&&inf(l,X))li=i;});
        if(li>=0){c.stage=6;c.ok=true;c.ans=li;c.X=[O,X];c.pX=X;}else{c.stage=5;c.pX=X;c.why=[no+' と、2つの弧の交点を通る半直線がない。'];}}}
    if(!best||c.stage>best.stage)best=c;});
  return best;}
/* 直線を引く（2点を通る直線） */
function dLn(S,A,B,na,nb){var li=-1,lw='点 '+na+' と点 '+nb+' を通る直線がない。';S.acts.forEach(function(l,i){if(li<0&&l.t==='line'&&inf(l,A)&&inf(l,B))li=i;});
  return li>=0?{ok:true,stage:1,used:[],wrong:[],ans:li,why:[],X:[A,B],pX:B,ls:0,lw:lw}:{ok:false,stage:0,used:[],wrong:[],ans:null,why:[lw],X:null,pX:null,ls:0,lw:lw};}
/* 前の作図でできた点（_X1 など）：生徒がかいた交点があればそれ、無ければ見本とその反対側 */
function refC(P,Ds,n){var m=/^_X(\w*)$/.exec(n);if(!m)return [P.pts[n]];var gi=-1;P.goals.forEach(function(g,j){if(g.id===m[1])gi=j;});var g=P.goals[gi],o=[];
  var D=Ds[gi];if(D&&D.pX){var c=g.k==='perp'?P.pts[g.p]:P.pts[g.o],d=unit2(c,D.pX);o.push([c[0]+d[0]*150,c[1]+d[1]*150]);}
  o.push(P.rx[n]);if(g.mir)o.push(g.mir);return o;}
function dGoal(P,S,g,Ds){var V=P.pts;
  if(g.k==='bis')return dBis(S,V[g.a],V[g.b],g.a,g.b);
  if(g.k==='perp')return dPerp(S,V[g.p],V[g.l[0]],V[g.l[1]],g.on,g.p);
  if(g.k==='a60')return dA60(S,V[g.o],V[g.b],g.o,g.b);
  if(g.k==='ln')return dLn(S,V[g.a],V[g.b],g.a,g.b);
  var CA=refC(P,Ds,g.a),CB=refC(P,Ds,g.b),best=null,na=/^_X/.test(g.a)?'':g.a,nb=/^_X/.test(g.b)?'':g.b;
  CA.forEach(function(A){CB.forEach(function(B){if(dist(A,B)<3)return;var d=dAbis(S,V[g.o],A,B,g.o,na,nb);if(!best||d.stage>best.stage)best=d;});});
  return best;}
function diag(P,S){var V=P.pts,R={ok:false,used:[],wrong:[],ans:[],why:[],pt:null},Ds,okD,ng,taken={},extra=[],fails,multi=P.goals.length>1;
  function add(L,i){if(L.indexOf(i)<0)L.push(i);}
  if(!S.acts.length){R.why=['まだ何もかいていない。'];return R;}
  if(P.tri){Ds=pairsOf(P,0).map(function(e){var d=dBis(S,V[e[0]],V[e[1]],e[0],e[1]);d.e=e;return d;});okD=Ds.filter(function(d){return d.ok;});R.ok=okD.length>=2;
    okD.forEach(function(d){d.used.forEach(function(i){add(R.used,i);});add(R.ans,d.ans);taken[d.ans]=1;});
    if(!R.ok){R.why=[okD.length?'垂直二等分線が1本しかかけていない。'+P.ptn+' を決めるには、別の2点でもう1本かく。':P.ptn+' は、2本の垂直二等分線が交わる点。垂直二等分線が、まだ1本もかけていない。'];
      ng=Ds.filter(function(d){return !d.ok&&d.stage>=2;}).sort(function(a,b){return b.stage-a.stage;})[0];if(!ng&&!okD.length)ng=Ds.filter(function(d){return d.stage===1;})[0];
      if(ng){R.why.push(ng.e.join('')+'：'+ng.why.join(' '));ng.used.forEach(function(i){add(R.used,i);});ng.wrong.forEach(function(i){if(R.used.indexOf(i)<0)add(R.wrong,i);});}}}
  else{Ds=[];var prevU={};P.goals.forEach(function(g,gi){var d=dGoal(P,S,g,Ds);/* 2026-12-15 10:29 川上さん「75と書くやつの直しは推奨で」：前の作図でかいた弧しか見つからない作図は、まだ手をつけていない（75° で垂線だけかいた所で、垂線の弧を 60° の弧と読んで「開きがちがう」と出ていた） */if(gi>0&&!d.ok&&d.stage>0){var mine=d.used.concat(d.wrong).filter(function(q){return S.acts[q]&&S.acts[q].t==='arc';});if(mine.length&&mine.every(function(q){return prevU[q];})){d.stage=0;d.used=[];d.wrong=[];d.why=['まだかけていない。'];d.lw=d.why[0];}}d.used.forEach(function(q){prevU[q]=1;});Ds.push(d);});
    /* 組み合わせた角：できた角の大きさを見る（前の作図と反対の側に二等分線をかくと、ちがう角になる） */
    if(P.combo){var dl=Ds[Ds.length-1],gl=P.goals[P.goals.length-1];if(dl.ok){var O4=V[gl.o],a4=Math.round(Math.abs(nd(ang(O4,dl.X[1])-ang(O4,P.angRef)))*180/Math.PI);if(Math.abs(a4-P.angT)>3){dl.ok=false;dl.stage=dl.ls;dl.wrong=[dl.ans];dl.ans=null;dl.why=['できた角が '+P.angT+'° になっていない（いまは約 '+a4+'°）。前の作図でできた半直線と、もとの半直線 '+gl.o+'B のつくる角を二等分する。'];dl.lw=dl.why[0];}}}
    Ds.forEach(function(d){d.used.forEach(function(i){add(R.used,i);});if(d.ans!=null){add(R.ans,d.ans);taken[d.ans]=1;}});
    fails=[];Ds.forEach(function(d,i){if(!d.ok)fails.push(i);});R.ok=!fails.length;
    S.acts.forEach(function(l,i){if(l.t==='line'&&!taken[i]&&R.used.indexOf(i)<0)extra.push(i);});
    fails.forEach(function(fi,n){var d=Ds[fi],pre=multi?P.goals[fi].title+'：':'';d.wrong.forEach(function(i){if(R.used.indexOf(i)<0)add(R.wrong,i);});
      if(n>0&&d.stage===0){R.why.push(P.goals[fi].title+'が、まだかけていない。');return;}
      if(extra.length&&n===0){extra.forEach(function(i){add(R.wrong,i);});if(d.stage===d.ls)R.why.push(pre+d.lw);else{d.why.forEach(function(w){R.why.push(pre+w);});R.why.push('2つの弧の交点が決まる前に、直線を引いている。直線は、交点が決まってから引く。');}}
      else d.why.forEach(function(w){R.why.push(pre+w);});});}
  if(R.ok&&P.pt)R.pt=P.pt;return R;}

/* ---- 補助あり：1手ごとの判定 ---- */
function yes(n,set){return {ok:true,adv:n==null?1:n,set:set};}function wait(m){return {ok:true,adv:0,msg:m};}function skip(m){return {ok:true,adv:1,msg:m};}function no(m){return {ok:false,msg:m};}
function coach(P,S,a){var st=P.steps[S.k],g=P.goals[st.g];return g.k==='bis'?coachBis(P,S,st,a):g.k==='perp'?coachPerp(P,S,st,g,a):g.k==='a60'?coachA60(P,S,st,g,a):g.k==='ln'?coachLn(P,S,st,g,a):coachAbis(P,S,st,g,a);}
function coachLn(P,S,st,g,a){var V=P.pts;if(a.t!=='line')return no('ここは、定規で直線を引く。');return (onLine(a,V[g.a],11)&&onLine(a,V[g.b],11))||(inf(a,V[g.a])&&inf(a,V[g.b]))?yes():no('引く場所がちがう。点 '+g.a+' と点 '+g.b+' を通る直線を引く。');}
function coachPerp(P,S,st,g,a){var V=P.pts,P0=V[g.p],l1=V[g.l[0]],l2=V[g.l[1]],j=st.j,rd=st.g>0,m=S.m,hd=g.on?0:dist(P0,foot(P0,l1,l2)),CD,C,D,dd,X,c,L;
  function r1ok(r){var cd=perpCD(P0,l1,l2,g.on,r);return r>(g.on?24:hd*1.12)&&cd.length===2&&inBox(cd[0],10)&&inBox(cd[1],10);}
  function xs(r){return perpX(P0,C,D,r).filter(function(x){return inBox(x,4);});}
  if(j===0){if(a.t!=='needle')return no(rd?'次の作図にうつる。コンパスで、針を置く点を押す。':'最初は、コンパスで針を置く点を押す。');return same(a.p,P0)?yes():no('最初に針を置くのは、点 '+g.p+'。');}
  if(j===1){if(a.t==='open')return r1ok(a.r)?yes():no(g.on?(a.r<=24?'開きがせまい。もう少し広げる。':'開きが広すぎる。弧と直線の交点が図の外に出てしまう。'):(a.r<=hd*1.12?'開きがせまい。弧が直線と2か所で交わるように広げる。':'開きが広すぎる。弧と直線の交点が図の外に出てしまう。'));
    if(rd&&a.t==='arc'){if(!r1ok(a.r))return no('今の開きでは、うまくかけない。［開きを決める］を押して決め直す。');CD=perpCD(P0,l1,l2,g.on,a.r);return (has(a,ang(P0,CD[0]),0.04)&&has(a,ang(P0,CD[1]),0.04))?yes(2,{r1:a.r}):skip(g.on?'弧が足りない。直線と '+g.p+' の両側ではっきり交わる所までのばす。':'弧が足りない。直線と2か所ではっきり交わる所までのばす。');}
    return no(rd?'ここは、開きを決め直すか、今の開きのまま弧をかく。':'先に、コンパスの開きを決める（針の点から指を動かす）。');}
  if(j===2){if(a.t!=='arc')return no('ここは、コンパスで弧をかく。');CD=perpCD(P0,l1,l2,g.on,a.r);L=arcsOf(S,P0,a.r).concat([a]);return (CD.length===2&&covers(L,P0,ang(P0,CD[0]),0.04)&&covers(L,P0,ang(P0,CD[1]),0.04))?yes(1,{r1:a.r}):wait(g.on?'弧が足りない。直線と '+g.p+' の両側ではっきり交わる所までのばす。':'弧が足りない。直線と2か所ではっきり交わる所までのばす。');}
  CD=perpCD(P0,l1,l2,g.on,m.r1);C=CD[0];D=CD[1];dd=dist(C,D);
  if(j===3){if(a.t!=='needle')return no('次は、針を置く点を押す。');if(same(a.p,P0))return no(g.p+' にはもう針を置いた。次は、弧と直線が交わった点。');return (same(a.p,C)||same(a.p,D))?yes():no('針を置くのは、弧と直線が交わった点。');}
  if(j===4){if(a.t==='open'){if(a.r<=dd*0.56)return no(g.on?'開きがせまい。1つ目の弧より大きく開く。':'開きがせまい。2つの弧が交わらない。');if(!xs(a.r).length)return no('開きが広すぎる。弧の交点が図の外に出てしまう。');return yes();}
    if(a.t==='arc'&&a.r>dd*0.56&&xs(a.r).length){c=S.needle;X=xs(a.r).filter(function(x){return has(a,ang(c,x),0.04);})[0];return X?yes(2,{X:X}):skip('弧が足りない。もう1つの弧とはっきり交わる所までのばす。');}
    return no(a.t==='arc'?(g.on?'今の開きでは、2つの弧が交わらない。［開きを決める］を押して、1つ目の弧より大きく開く。':'今の開きでは、うまく交わらない。［開きを決める］を押して決め直す。'):'ここは、開きを決め直すか、今の開きのまま弧をかく。');}
  if(j===5){if(a.t==='open')return no('開きは変えない。同じ開きのまま弧をかく。');if(a.t!=='arc')return no('ここは、コンパスで弧をかく。');c=S.needle;X=xs(a.r).filter(function(x){return covers(arcsOf(S,c,a.r).concat([a]),c,ang(c,x),0.04);})[0];return X?yes(1,{X:X}):wait('弧が足りない。もう1つの弧とはっきり交わる所までのばす。');}
  if(j===6){if(a.t==='open')return no('開きは変えない。そのまま、次に針を置く点を押す。');if(a.t!=='needle')return no('次は、針を置く点を押す。');c=same(S.needle,C)?D:C;return same(a.p,c)?yes():no('その点ではない。まだ弧をかいていないほうの、弧と直線が交わった点に針を置く。');}
  if(j===7){if(a.t==='open')return no('開きは変えない。同じ開きのまま弧をかく。');if(a.t!=='arc')return no('ここは、コンパスで弧をかく。');c=S.needle;X=m.X;L=arcsOf(S,c,a.r).concat([a]);return (X&&Math.abs(a.r-dist(c,X))<1.5&&covers(L,c,ang(c,X),0.04))?yes():wait('弧が足りない。さっきの弧とはっきり交わる所までのばす。');}
  if(a.t!=='line')return no('ここは、定規で直線を引く。');X=m.X;return (X&&onLine(a,P0,11)&&onLine(a,X,11))||(X&&inf(a,P0)&&inf(a,X))?yes():no('引く場所がちがう。'+g.p+' と、2つの弧が交わった点を通る直線を引く。');}
function coachA60(P,S,st,g,a){var V=P.pts,O=V[g.o],B=V[g.b],u=unit2(O,B),j=st.j,rd=st.g>0,m=S.m,C,X,c,L;
  function xs(r){return [-1,1].map(function(sg){var x=rotv(u,sg*Math.PI/3);return [O[0]+x[0]*r,O[1]+x[1]*r];}).filter(function(x){return inBox(x,6);});}
  function rok(r){var Cc=[O[0]+u[0]*r,O[1]+u[1]*r];return r>24&&inBox(Cc,8)&&xs(r).length>0;}
  if(j===0){if(a.t!=='needle')return no(rd?'次の作図にうつる。コンパスで、針を置く点を押す。':'最初は、コンパスで針を置く点を押す。');return same(a.p,O)?yes():no('最初に針を置くのは、点 '+g.o+'。');}
  if(j===1){if(a.t==='open')return rok(a.r)?yes():no(a.r<=24?'開きがせまい。もう少し広げる。':'開きが広すぎる。弧が図の外に出てしまう。');
    if(rd&&a.t==='arc'){if(!rok(a.r))return no('今の開きでは、うまくかけない。［開きを決める］を押して決め直す。');X=xs(a.r).filter(function(x){return has(a,ang(O,x),0.04);})[0];return (has(a,ang(O,B),0.04)&&X)?yes(2,{r1:a.r,X:X}):skip('弧が足りない。半直線 '+g.o+g.b+' と交わり、上へ大きくのびる弧にする。');}
    return no(rd?'ここは、開きを決め直すか、今の開きのまま弧をかく。':'先に、コンパスの開きを決める（針の点から指を動かす）。');}
  if(j===2){if(a.t==='open')return no('開きは変えない。同じ開きのまま弧をかく。');if(a.t!=='arc')return no('ここは、コンパスで弧をかく。');L=arcsOf(S,O,a.r).concat([a]);X=xs(a.r).filter(function(x){return covers(L,O,ang(O,x),0.04);})[0];return (covers(L,O,ang(O,B),0.04)&&X)?yes(1,{r1:a.r,X:X}):wait('弧が足りない。半直線 '+g.o+g.b+' と交わり、上へ大きくのびる弧にする。');}
  C=[O[0]+u[0]*m.r1,O[1]+u[1]*m.r1];
  if(j===3){if(a.t==='open')return no('開きは変えない。そのまま、次に針を置く点を押す。');if(a.t!=='needle')return no('次は、針を置く点を押す。');return same(a.p,C)?yes():no('針を置くのは、弧と半直線 '+g.o+g.b+' が交わった点。');}
  if(j===4){if(a.t==='open')return no('開きは変えない。同じ開きのまま弧をかく（同じ長さで、正三角形をつくる）。');if(a.t!=='arc')return no('ここは、コンパスで弧をかく。');c=S.needle;X=xs(a.r).filter(function(x){return covers(arcsOf(S,O,a.r),O,ang(O,x),0.02)&&covers(arcsOf(S,c,a.r).concat([a]),c,ang(c,x),0.04);})[0];return X?yes(1,{X:X}):wait('弧が足りない。'+g.o+' を中心にした弧とはっきり交わる所までのばす。');}
  if(a.t!=='line')return no('ここは、定規で半直線を引く。');X=m.X;return (X&&(onLine(a,O,11)&&onLine(a,X,11)||inf(a,O)&&inf(a,X)))?yes():no('引く場所がちがう。'+g.o+' から、2つの弧が交わった点を通る半直線を引く。');}
function coachBis(P,S,st,a){var V=P.pts,m=S.m,j=st.j,rd=st.g>0,dn=m.done||[],C=pairsOf(P,st.g).filter(function(c){return dn.indexOf(key2(c[0],c[1]))<0;}),N=[],multi=C.length>1,U=m.U,Wn=m.V,X;
  C.forEach(function(c){c.forEach(function(n){if(N.indexOf(n)<0)N.push(n);});});
  function pr(u,w){return C.some(function(c){return key2(c[0],c[1])===key2(u,w);});}
  function oth(u){return N.filter(function(n){return n!==u&&pr(u,n);});}
  function okR(u,w,r){var d=dist(V[u],V[w]);return r>d*0.56&&r<=d*(multi?0.85:1.15);}
  function cov(u,w,r,ex){var d=dist(V[u],V[w]),x=Math.acos(Math.min(1,(d/2)/r)),L=arcsOf(S,V[u],r).concat(ex||[]),t=ang(V[u],V[w]);return covers(L,V[u],t-x,0.04)&&covers(L,V[u],t+x,0.04);}
  function badOpen(r){return oth(U).some(function(w){return r>dist(V[U],V[w])*0.56;})?'開きが広すぎる。弧の交点が図の外に出てしまう。':'開きがせまい。2点の間の半分より長くしないと、2つの弧が交わらない。';}
  if(j===0){if(a.t!=='needle')return no(rd?'次の線にうつる。コンパスで、針を置く点を押す。':'最初は、コンパスで針を置く点を押す。');if(N.indexOf(a.n)<0)return no('針を置くのは、点 '+N.join('、')+(N.length>2?' のどれか。':' のどちらか。'));return yes(1,{U:a.n,V:null});}
  if(j===1){if(a.t==='needle'&&N.indexOf(a.n)>=0)return {ok:true,adv:0,set:{U:a.n}};if(a.t==='open')return oth(U).some(function(w){return okR(U,w,a.r);})?yes():no(badOpen(a.r));
    if(rd&&a.t==='arc'){if(!oth(U).some(function(w){return okR(U,w,a.r);}))return no('今の開きでは、うまく交わらない。［開きを決める］を押して決め直す。');return oth(U).some(function(w){return okR(U,w,a.r)&&cov(U,w,a.r,[a]);})?yes(2):skip('弧が足りない。2点を結ぶ線の両側に、はっきり出る所までのばす。');}
    return no(rd?'ここは、開きを決め直すか、今の開きのまま弧をかく。':'先に、コンパスの開きを決める（針の点から指を動かす）。');}
  if(j===2){if(a.t==='open')return no('開きは変えない。同じ開きのまま弧をかく。');if(a.t!=='arc')return no('ここは、コンパスで弧をかく。');
    return oth(U).some(function(w){return okR(U,w,a.r)&&cov(U,w,a.r,[a]);})?yes():wait('弧が足りない。2点を結ぶ線の両側に、はっきり出る所までのばす。');}
  if(j===3){if(a.t==='open')return no('開きは変えない。そのまま、次に針を置く点を押す。');if(a.t!=='needle')return no('次は、針を置く点を押す。');X=a.n;
    if(!X||X===U||!pr(U,X))return no('その点ではない。弧をかいた点と組になる、もう一方の点に針を置く。');
    if(!okR(U,X,S.r))return no('その点とでは、今の開きで弧がうまく交わらない。もう一方の点に針を置く。');if(!cov(U,X,S.r))return no('その点の側には、さっきの弧がとどいていない。もう一方の点に針を置く。');return yes(1,{V:X});}
  if(j===4){if(a.t==='open')return no('開きは変えない。同じ開きのまま弧をかく。');if(a.t!=='arc')return no('ここは、コンパスで弧をかく。');return cov(Wn,U,a.r,[a])?yes():wait('弧が足りない。両側で、2つの弧がはっきり交わる所までのばす。');}
  if(a.t!=='line')return no('ここは、定規で直線を引く。');X=cc(V[U],S.r,V[Wn],S.r);return (X.length===2&&onLine(a,X[0],11)&&onLine(a,X[1],11))?yes(1,{done:dn.concat([key2(U,Wn)])}):no('引く場所がちがう。2つの弧が交わった2点を通る直線を引く。');}
function abisAB(P,S,g){var Ds=[],k=P.goals.indexOf(g);for(var i=0;i<k;i++)Ds.push(dGoal(P,S,P.goals[i],Ds));return [refC(P,Ds,g.a)[0],refC(P,Ds,g.b)[0]];}
function coachAbis(P,S,st,g,a){var V=P.pts,O=V[g.o],AB=abisAB(P,S,g),G=abisGeo(O,AB[0],AB[1]),j=st.j,rd=st.g>0,m=S.m,CD,C,D,X,c,L,dd;
  var rLo=(/^_X/.test(g.a)||/^_X/.test(g.b))?24:G.lim*0.26;function r1ok(r){return r>rLo&&r<G.lim*0.9;}
  if(j===0){if(a.t!=='needle')return no(rd?'次の作図にうつる。コンパスで、針を置く点を押す。':'最初は、コンパスで針を置く点を押す。');return same(a.p,O)?yes():no('ここで針を置くのは、角の頂点 '+g.o+'。');}
  if(j===1){if(a.t==='open'){if(a.r<=rLo)return no('開きがせまい。もう少し広げる。');if(a.r>=G.lim*0.9)return no('開きが広すぎる。弧が角の2つの辺の両方と交わるようにする。');return yes();}
    if(rd&&a.t==='arc'){if(!r1ok(a.r))return no('今の開きでは、うまくかけない。［開きを決める］を押して決め直す。');return (has(a,G.tA,0.04)&&has(a,G.tB,0.04))?yes(2,{r1:a.r}):skip('弧が足りない。角の2つの辺の両方を、はっきり横切る所までのばす。');}
    return no(rd?'ここは、開きを決め直すか、今の開きのまま弧をかく。':'先に、コンパスの開きを決める（針の点から指を動かす）。');}
  if(j===2){if(a.t!=='arc')return no('ここは、コンパスで弧をかく。');L=arcsOf(S,O,a.r).concat([a]);return (covers(L,O,G.tA,0.04)&&covers(L,O,G.tB,0.04))?yes(1,{r1:a.r}):wait('弧が足りない。角の2つの辺の両方を、はっきり横切る所までのばす。');}
  CD=G.cd(m.r1);C=CD[0];D=CD[1];dd=dist(C,D);
  if(j===3){if(a.t!=='needle')return no('次は、針を置く点を押す。');if(same(a.p,O))return no(g.o+' にはもう針を置いた。次は、弧と辺が交わった点。');return (same(a.p,C)||same(a.p,D))?yes():no('針を置くのは、弧と角の辺が交わった点。');}
  if(j===4){if(a.t==='open'){if(a.r<=dd*0.56)return no('開きがせまい。2つの弧が交わらない。');if(a.r>dd*1.6)return no('開きが広すぎる。');return yes();}
    if(a.t==='arc'&&a.r>dd*0.56&&a.r<=dd*1.6){X=G.far(C,D,a.r);c=S.needle;return has(a,ang(c,X),0.04)?yes(2):skip('弧が足りない。角の内側で、もう1つの弧とはっきり交わる所までのばす。');}
    return no(a.t==='arc'?'今の開きでは、2つの弧が交わらない。［開きを決める］を押して決め直す。':'ここは、開きを決め直すか、今の開きのまま弧をかく。');}
  if(j===5||j===7){if(a.t==='open')return no('開きは変えない。同じ開きのまま弧をかく。');if(a.t!=='arc')return no('ここは、コンパスで弧をかく。');c=S.needle;X=G.far(C,D,a.r);if(!X)return no('今の開きでは、2つの弧が交わらない。');L=arcsOf(S,c,a.r).concat([a]);
    return covers(L,c,ang(c,X),0.04)?yes():wait('弧が足りない。角の内側で、もう1つの弧とはっきり交わる所までのばす。');}
  if(j===6){if(a.t==='open')return no('開きは変えない。そのまま、次に針を置く点を押す。');if(a.t!=='needle')return no('次は、針を置く点を押す。');c=same(S.needle,C)?D:C;return same(a.p,c)?yes():no('その点ではない。まだ弧をかいていないほうの、弧と辺が交わった点に針を置く。');}
  if(a.t!=='line')return no('ここは、定規で半直線を引く。');X=G.far(C,D,S.r);return (X&&onLine(a,O,11)&&onLine(a,X,11))?yes():no('引く場所がちがう。'+g.o+' から、2つの弧が交わった点を通る半直線を引く。');}

/* ---- かいた線 ⇔ 文字列 ---- */
function f1(x){return String(Math.round(x*10)/10);}function f3(x){return String(Math.round(x*1000)/1000);}
function ser(acts){return acts.map(function(a){return a.t==='arc'?'a'+[f1(a.c[0]),f1(a.c[1]),f1(a.r),f3(a.a0),f3(a.a1)].join(','):'l'+[f1(a.p[0]),f1(a.p[1]),f1(a.q[0]),f1(a.q[1])].join(',');}).join(';');}
function parse(v){var o=[];String(v||'').split(';').forEach(function(s){var t=s.charAt(0),n=s.slice(1).split(',').map(Number);if(n.some(function(x){return !isFinite(x);}))return;
    if(t==='a'&&n.length===5&&n[2]>0)o.push({t:'arc',c:[n[0],n[1]],r:n[2],a0:n[3],a1:Math.max(n[3],n[4]),cur:n[4]});else if(t==='l'&&n.length===4)o.push({t:'line',p:[n[0],n[1]],q:[n[2],n[3]]});});return o.slice(0,60);}
function judge(sk,v){var P=prob(sk);if(!P)return {ok:false,why:[],mark:null,bad:true};var S={acts:parse(v)},D=diag(P,S);return {ok:D.ok,why:D.why,mark:{used:D.used,wrong:D.wrong,ans:D.ans},pt:D.pt,n:S.acts.length};}

/* ---- 絵 ---- */
function pen(g){return {a:function(a,col,w,dash){g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.arc(a.c[0],a.c[1],a.r,a.a0,a.a1);g.stroke();g.setLineDash([]);},
  l:function(p,q,col,w,dash){g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();g.setLineDash([]);},
  d:function(p,r,col){g.fillStyle=col;g.beginPath();g.arc(p[0],p[1],r,0,7);g.fill();},
  t:function(s,x,y,sz,col){g.font='bold '+sz+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.strokeStyle='#fff';g.strokeText(s,x,y);g.fillStyle=col||'#111';g.fillText(s,x,y);}};}
function drawBase(P,K){P.base.forEach(function(b){K.l(b.p,b.q,b.dash?'#9ca3af':'#111',b.thin?1.1:2,b.dash?[5,5]:null);});P.figs.forEach(function(f){K.a(f,'#111',2);});}
function drawLabels(P,K,pt,ptc){var n;for(n in P.pts){var p=P.pts[n],L=P.lab[n];if(L.dot)K.d(p,3.6,'#111');if(L.t)K.t(L.t,Math.max(12,Math.min(W-12,p[0]+L.off[0])),Math.max(12,Math.min(H-12,p[1]+L.off[1])),15);}
  if(pt){K.d(pt,5.5,ptc);K.t(P.ptn,Math.min(W-12,pt[0]+13),Math.max(12,pt[1]-11),16);}}
function drawActs(P,K,acts,mark){acts.forEach(function(a,i){var col=a.t==='arc'?GRAY:'#1f2937',w=a.t==='arc'?1.7:2,ds=null;
    if(mark){if(mark.ans.indexOf(i)>=0){col=GREEN;w=3.2;}else if(mark.used.indexOf(i)>=0){col=GREEN;w=2.6;}else if(mark.wrong.indexOf(i)>=0){col=NGC;w=2.2;ds=[7,5];}else{col='#9ca3af';w=1.3;ds=[2,5];}}
    if(a.t==='arc')K.a(a,col,w,ds);else K.l(a.p,a.q,col,w,ds);});}
function modelOf(P){var o={arcs:[],sub:[],line:null,pt:P.pt||null,lab:null},multi=P.goals.length>1||!!P.pt,MX={};
  P.goals.forEach(function(g,gi){var V=P.pts,L,last=gi===P.goals.length-1;
    if(g.k==='perp'){var P0=V[g.p],l1=V[g.l[0]],l2=V[g.l[1]],hd=g.on?0:dist(P0,foot(P0,l1,l2)),r1=g.on?Math.min(48,P.k*0.9):hd*1.45,CD=perpCD(P0,l1,l2,g.on,r1);if(!g.on&&(!inBox(CD[0],12)||!inBox(CD[1],12))){r1=hd*1.2;CD=perpCD(P0,l1,l2,g.on,r1);}
      var dd=dist(CD[0],CD[1]),r2=g.on?r1*1.6:dd*0.75,Xs=perpX(P0,CD[0],CD[1],r2),pr=function(x){return (x[0]-P0[0])*g.n[0]+(x[1]-P0[1])*g.n[1];},X=g.on?Xs.sort(function(a,b){return pr(b)-pr(a);})[0]:Xs.sort(function(a,b){return dist(b,P0)-dist(a,P0);})[0];
      /* 直線外の点：交点 X が図の外に出るときは、開きを小さくするか、P の側の交点にする（解説の図で弧が切れないように） */
      if(!g.on&&!inBox(X,10)){var fx=null;[0.68,0.62,0.57].some(function(k2){var xs=perpX(P0,CD[0],CD[1],dd*k2).filter(function(x){return inBox(x,10);});if(xs.length){r2=dd*k2;fx=xs.sort(function(a,b){return dist(b,P0)-dist(a,P0);})[0];return true;}return false;});if(fx)X=fx;}
      var tn=ang(P0,g.on?[P0[0]+g.n[0],P0[1]+g.n[1]]:foot(P0,l1,l2)),hw=g.on?Math.PI/2+0.25:Math.abs(nd(ang(P0,CD[0])-tn))+0.25;o.arcs.push({t:'arc',c:P0,r:r1,a0:tn-hw,a1:tn+hw},arcAt(CD[0],X,r2,0.4),arcAt(CD[1],X,r2,0.4));
      L=ext(P0,X,28);if(g.on)L=[[P0[0]-g.n[0]*28,P0[1]-g.n[1]*28],ext(P0,X,28)[1]];MX['_X'+g.id]=X;}
    else if(g.k==='a60'){var O6=V[g.o],u6=unit2(O6,V[g.b]),r6=Math.min(dist(O6,V[g.b])*0.6,95),X6=rotv(u6,-Math.PI/3*g.sg);X6=[O6[0]+X6[0]*r6,O6[1]+X6[1]*r6];var C6=[O6[0]+u6[0]*r6,O6[1]+u6[1]*r6],t0=ang(O6,V[g.b]),t1=ang(O6,X6);
      o.arcs.push({t:'arc',c:O6,r:r6,a0:Math.min(t0,t0+nd(t1-t0))-0.2,a1:Math.max(t0,t0+nd(t1-t0))+0.3},arcAt(C6,X6,r6,0.4));L=[O6,ext(O6,X6,60)[1]];MX['_X'+g.id]=X6;if(g.lab&&last)o.lab=[ext(O6,X6,52)[1],g.lab];}
    else if(g.k==='ln'){L=ext(V[g.a],V[g.b],40);}
    else if(g.k==='abis'&&(/^_X/.test(g.a)||/^_X/.test(g.b))){var Oa=V[g.o],A2=MX[g.a]||gpt(P,g.a),B2=MX[g.b]||gpt(P,g.b),Ga=abisGeo(Oa,A2,B2),ra=Math.min(Ga.lim*0.75,dist(Oa,A2)*0.9,dist(Oa,B2)*0.9,80),CDa=Ga.cd(ra),r2a=dist(CDa[0],CDa[1])*0.9,Xa=Ga.far(CDa[0],CDa[1],r2a),loa=Math.min(Ga.tA,Ga.tB),hia=Math.max(Ga.tA,Ga.tB);if(hia-loa>Math.PI){var tt=loa;loa=hia;hia=tt+2*Math.PI;}
      o.arcs.push({t:'arc',c:Oa,r:ra,a0:loa-0.15,a1:hia+0.15},arcAt(CDa[0],Xa,r2a,0.4),arcAt(CDa[1],Xa,r2a,0.4));L=[Oa,ext(Oa,Xa,70)[1]];if(g.lab)o.lab=[ext(Oa,Xa,62)[1],g.lab];}
    if(g.k==='perp'||g.k==='a60'||g.k==='ln'||(g.k==='abis'&&(/^_X/.test(g.a)||/^_X/.test(g.b)))){if(multi&&!(last&&!P.pt))o.sub.push(L);else o.line=L;return;}if(g.k==='bis'){var A=V[g.a],B=V[g.b],r=dist(A,B)*(multi?0.62:0.66),X=cc(A,r,B,r);o.arcs.push(arcAt(A,B,r,1.2),arcAt(B,A,r,1.2));L=ext(X[0],X[1],multi?16:22);if(P.pt&&!P.tri){var e=ext(X[0],X[1],400);L=[dist(P.pt,X[0])<dist(P.pt,X[1])?X[1]:X[0],P.pt];L=ext(L[0],L[1],16);}}
    else{var O=V[g.o],G=abisGeo(O,V[g.a],V[g.b]),r1=G.lim*0.5,CD=G.cd(r1),r2=dist(CD[0],CD[1])*0.8,Xp=G.far(CD[0],CD[1],r2),lo=Math.min(G.tA,G.tB),hi=Math.max(G.tA,G.tB);if(hi-lo>Math.PI){var t=lo;lo=hi;hi=t+2*Math.PI;}
      o.arcs.push({t:'arc',c:O,r:r1,a0:lo-0.22,a1:hi+0.22},arcAt(CD[0],Xp,r2,0.45),arcAt(CD[1],Xp,r2,0.45));L=[O,ext(O,P.pt&&dist(O,P.pt)>dist(O,Xp)?P.pt:Xp,40)[1]];}
    if(multi)o.sub.push(L);else o.line=L;});return o;}
function cvFit(c,w){var d=(root.devicePixelRatio||1),g=c.getContext('2d');c.width=Math.round(w*d);c.height=Math.round(w*H/W*d);g.setTransform(d*w/W,0,0,d*w/W,0,0);g.lineCap='round';g.lineJoin='round';return g;}
function drawModel(c,P){var w=c.getBoundingClientRect().width||300,g=cvFit(c,w),K=pen(g),M=modelOf(P);g.clearRect(0,0,W,H);drawBase(P,K);M.arcs.forEach(function(a){K.a(a,GRAY,1.6);});M.sub.forEach(function(l){K.l(l[0],l[1],GRAY,1.8);});if(M.line)K.l(M.line[0],M.line[1],SHU,3);if(M.lab)K.t(M.lab[1],Math.max(12,Math.min(W-12,M.lab[0][0])),Math.max(12,Math.min(H-12,M.lab[0][1])),15,SHU);drawLabels(P,K,M.pt,SHU);}
function drawMine(c,P,acts,mark,pt){var w=c.getBoundingClientRect().width||300,g=cvFit(c,w),K=pen(g);g.clearRect(0,0,W,H);drawBase(P,K);drawActs(P,K,acts,mark);drawLabels(P,K,pt,GREEN);}

/* ---- 見た目 ---- */
var CSS='.skz{touch-action:pan-y pinch-zoom;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;color:var(--ink,#111827);font-size:15px;line-height:1.6;text-align:left}'
+'.skz button{touch-action:manipulation;font:inherit;cursor:pointer;color:inherit}'
+'.skz-steps{display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap}.skz-steps span{flex:none;white-space:nowrap;font-size:12px;border:1px solid var(--dash,#d1d5db);border-radius:999px;padding:2px 9px;color:var(--sub,#6b7280)}'
+'.skz-steps span.gk{flex-basis:100%;border:0;padding:0;color:var(--ink,#111827);font-weight:700;font-size:13px}.skz-steps span.now{border-color:var(--accent,#005AFF);color:var(--accent,#005AFF);font-weight:700}.skz-steps span.ok{border-color:var(--ok,#178050);color:var(--ok,#178050)}.skz-steps span.ng{border-color:var(--ng,#d13a22);color:var(--ng,#d13a22)}'
+'.skz-do{font-weight:700;margin:2px 0;min-height:3.2em}.skz-msg{min-height:1.6em;font-size:14px;color:var(--ng,#d13a22);margin-bottom:4px}.skz.guide .skz-msg{min-height:4.8em}'
+'.skz.free .skz-steps,.skz.free .skz-do{display:none}'
+'.skz-tools{display:flex;gap:8px;margin-bottom:6px}.skz-tools button{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:8px 6px;border:2px solid var(--dash,#d1d5db);background:var(--surface,#fff);border-radius:12px;font-weight:700;font-size:16px;color:var(--sub,#6b7280)}'
+'.skz-tools button svg{flex:none}.skz-tools button.on{border-color:var(--accent,#005AFF);background:var(--accent-soft,#eff6ff);color:var(--ink,#111827)}'
+'.skz-sub{display:flex;gap:6px;align-items:center;margin-bottom:6px;min-height:40px}.skz-sub button{flex:1;padding:7px 2px;border:1px solid var(--dash,#d1d5db);background:var(--surface,#fff);border-radius:999px;font-size:13px;color:var(--sub,#6b7280)}'
+'.skz-sub button.on{background:var(--accent,#005AFF);border-color:var(--accent,#005AFF);color:#fff;font-weight:700}.skz-sub .ar{flex:none;color:var(--sub,#9ca3af);font-size:12px}'
+'.skz-now{background:#111827;color:#fff;border-radius:10px;padding:8px 12px;margin-bottom:8px;font-size:14px;line-height:1.5;min-height:58px;display:flex;align-items:center;gap:8px}.skz-now b{flex:none;background:#fff;color:#111827;border-radius:6px;padding:1px 8px;font-size:13px}'
+'.skz-cvw{position:relative;width:100%;max-width:520px;margin:0 auto;aspect-ratio:340/300;border:1px solid #d1d5db;border-radius:10px;background:#fff;touch-action:pinch-zoom;overflow:hidden}.skz-cvw canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pinch-zoom}'
+'.skz-row{display:flex;gap:8px;margin-top:10px}.skz-row button{flex:1;padding:10px 4px;font-size:14px;border:1px solid var(--dash,#d1d5db);background:var(--surface,#fff);border-radius:10px}.skz-row button.go{background:var(--ink,#111827);color:var(--surface,#fff);border-color:var(--ink,#111827);font-weight:700}'
+'.skz-res{font-size:14px;color:var(--ink,#111827);text-align:left}.skz-res .mk{font-size:26px;font-weight:800;line-height:1.3}.skz-res .mk.o{color:var(--ok,#178050)}.skz-res .mk.x{color:var(--ng,#d13a22)}'
+'.skz-res canvas{display:block;width:100%;max-width:300px;aspect-ratio:340/300;border:1px solid #d1d5db;border-radius:8px;background:#fff;margin:6px 0}'
+'.skz-res .why{margin:4px 0 0;padding-left:1.3em}.skz-res ol{margin:6px 0 0;padding-left:1.4em}.skz-res .h{font-weight:700;margin-top:6px}'
+'.skz-leg{margin-top:4px;font-size:13px;line-height:1.9}.skz-leg i{display:inline-block;width:26px;height:0;border-top:3px solid;vertical-align:middle;margin-right:6px}'
+'.skz-kz{margin-top:10px;border-top:1px solid var(--dash,#e5e7eb);padding-top:8px}';
/* 見た目は、部品を置いた入れ物と同じ所（切り離した画面＝shadowRoot の中・ふつうのページは head）に1回だけ入れる */
function css(el){var d=root.document;if(!d)return;var r=el&&el.getRootNode?el.getRootNode():d,host=(r&&r!==d&&r.appendChild)?r:d.head;if(!host||(host.querySelector&&host.querySelector('style[data-skz]')))return;var s=d.createElement('style');s.setAttribute('data-skz','1');s.textContent=CSS;host.appendChild(s);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function legHtml(mark,n){var un=0,i,h='';for(i=0;i<n;i++)if(mark.ans.indexOf(i)<0&&mark.used.indexOf(i)<0&&mark.wrong.indexOf(i)<0)un++;
  if(mark.used.length||mark.ans.length)h+='<div><i style="border-color:'+GREEN+'"></i>正しくかけている線</div>';
  if(mark.wrong.length)h+='<div><i style="border-color:'+NGC+';border-top-style:dashed"></i>ちがっている線</div>';
  if(un)h+='<div><i style="border-color:#9ca3af;border-top-style:dotted"></i>作図に関係のない線</div>';return h?'<div class="skz-leg">'+h+'</div>':'';}
function kaiHtml(P){return '<div class="skz-kz"><div class="h" style="margin-top:0">解説：正しい作図</div><canvas class="skz-kc"></canvas><div class="skz-leg"><div><i style="border-color:'+SHU+'"></i>答え</div><div><i style="border-color:'+GRAY+'"></i>作図の線</div></div><ol>'+P.kai.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol></div>';}
/* 結果：丸バツ・ちがう所・生徒の図（色分け）・解説の正しい作図。o＝{kai:false で解説を出さない, mk:false で丸バツの字を出さない} */
function result(el,sk,v,o){css(el);o=o||{};var P=prob(sk);if(!P){el.innerHTML='';return null;}var J=judge(sk,v),acts=parse(v);
  el.innerHTML='<div class="skz-res">'+(o.mk===false?'':'<div class="mk '+(J.ok?'o':'x')+'">'+(J.ok?'◯ 正解':'✕ 不正解')+'</div>')+(J.ok?'':'<div class="h">ちがう所</div><ul class="why">'+J.why.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>')
    +(acts.length?'<canvas class="skz-mc"></canvas>'+legHtml(J.mark,acts.length):'')+(o.kai===false?'':kaiHtml(P))+'</div>';
  var paint=function(){var c=el.querySelector('.skz-mc');if(c)drawMine(c,P,acts,J.mark,J.pt);c=el.querySelector('.skz-kc');if(c)drawModel(c,P);};paint();if(root.requestAnimationFrame)root.requestAnimationFrame(paint);return J;}
function model(el,sk){css(el);var P=prob(sk);if(!P){el.innerHTML='';return;}el.innerHTML='<div class="skz-res">'+kaiHtml(P)+'</div>';var c=el.querySelector('.skz-kc'),f=function(){drawModel(c,P);};f();if(root.requestAnimationFrame)root.requestAnimationFrame(f);}

/* ---- かく画面 ---- */
var IC_C='<svg width="26" height="30" viewBox="0 0 30 34" aria-hidden="true"><circle cx="15" cy="5" r="3" fill="currentColor"/><path d="M15 7 L5 30 M15 7 L25 30" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M5 30 l-1 3" stroke="currentColor" stroke-width="1.6"/><circle cx="25" cy="31" r="2" fill="#005AFF"/></svg>';
var IC_R='<svg width="34" height="22" viewBox="0 0 34 22" aria-hidden="true"><rect x="1.5" y="5" width="31" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 5v5M12 5v3.5M17 5v5M22 5v3.5M27 5v5" stroke="currentColor" stroke-width="1.6"/></svg>';
function newState(P,v){var S={k:0,miss:[],acts:parse(v),needle:null,r:null,cm:'n',la:-0.8,m:{},tool:'c',done:false,bad:null,mark:null,pt:null};P.steps.forEach(function(){S.miss.push(0);});return S;}
/* 針を置ける点＝図の点と、かいた弧がもとの図の線や弧と交わった所 */
function spots(P,S){var o=[],n,A=S.acts.filter(function(a){return a.t==='arc';});for(n in P.pts)if(P.lab[n].dot)o.push({p:P.pts[n],n:n});
  A.forEach(function(a){P.base.forEach(function(s){segCirc(s.p,s.q,a.c,a.r).forEach(function(x){if(has(a,ang(a.c,x),-0.03))o.push({p:x});});});
    /* 2026-12-15 生徒が引いた直線（接線の前の直線 OT・角の二等分線の前の垂線や 60° の半直線）と弧の交点にも針を置ける */
    S.acts.forEach(function(l){if(l.t!=='line')return;var e=ext(l.p,l.q,600);segCirc(e[0],e[1],a.c,a.r).forEach(function(x){if(has(a,ang(a.c,x),-0.03))o.push({p:x});});});});
  for(var i=0;i<A.length;i++)for(var j=i+1;j<A.length;j++){if(same(A[i].c,A[j].c))continue;cc(A[i].c,A[i].r,A[j].c,A[j].r).forEach(function(x){if(has(A[i],ang(A[i].c,x),-0.03)&&has(A[j],ang(A[j].c,x),-0.03))o.push({p:x});});}
  return o;}
function nearSpot(P,S,p,lim){var best=null,bd=lim;spots(P,S).forEach(function(s){var d=dist(s.p,p);if(d<bd){bd=d;best=s;}});return best;}
/* 1手を入れる（画面なしでも動く＝点検の道具から呼べる）。返り値＝coach の結果（free は {ok:true}） */
function step(P,S,mode,a,hist){if(S.done)return null;
  function commit(){if(hist)hist.push(JSON.stringify(S));S.bad=null;if(a.t==='needle'){S.needle=a.p;S.cm=(S.r==null)?'o':'a';}else if(a.t==='open'){S.r=a.r;S.cm='a';}else{S.acts.push(a);if(a.t==='arc')S.la=a.cur;}}
  if(mode!=='guide'){commit();return {ok:true};}
  var v=coach(P,S,a),z;
  if(!v.ok){S.miss[S.k]++;S.bad=a;if(a.t==='open'&&S.r!=null&&/^開きは変えない/.test(v.msg))S.cm='a';return v;}
  commit();if(v.set)for(z in v.set)S.m[z]=v.set[z];S.k+=v.adv;if(a.t==='line'&&S.k<P.steps.length){S.tool='c';S.cm='n';}
  if(S.k>=P.steps.length){S.done=true;var D=diag(P,S);S.mark={used:D.used,wrong:D.wrong,ans:D.ans};S.pt=D.pt;}
  return v;}
function mount(el,sk,opt){css(el);opt=opt||{};var P=prob(sk);if(!P){el.innerHTML='';return null;}var d=root.document,mode=opt.mode==='guide'?'guide':'free',S,hist,pv=null,sc=1,g,K;
  el.innerHTML='<div class="skz '+mode+'"><div class="skz-steps"></div><div class="skz-do"></div><div class="skz-msg"></div>'
   +'<div class="skz-tools"><button type="button" class="skz-tc">'+IC_C+'コンパス</button><button type="button" class="skz-tr">'+IC_R+'定規</button></div>'
   +'<div class="skz-sub"><button type="button" data-c="n">針を置く</button><span class="ar">▶</span><button type="button" data-c="o">開きを決める</button><span class="ar">▶</span><button type="button" data-c="a">弧をかく</button></div>'
   +'<div class="skz-now"></div><div class="skz-cvw"><canvas></canvas></div>'
   +'<div class="skz-row"><button type="button" class="skz-undo">← 1つ戻す</button><button type="button" class="skz-redo">最初から</button>'+(opt.fin&&mode==='free'?'<button type="button" class="skz-fin go">できた</button>':'')+'</div><div class="skz-out"></div></div>';
  var $=function(q){return el.querySelector(q);},cv=$('canvas');
  function say(t){$('.skz-msg').textContent=t||'';}
  function out(){if(opt.onChange)try{opt.onChange(ser(S.acts),S);}catch(e){}}
  function fit(){var r=cv.parentNode.getBoundingClientRect();if(!r.width)return;sc=r.width/W;g=cvFit(cv,r.width);K=pen(g);draw();}
  function ui(){var h='';if(mode==='guide'){var gk=S.done?P.steps[P.steps.length-1].g:P.steps[S.k].g,ng=P.goals.length,nn=0;
      /* 2026-12-15 作図を2つ以上使う問題は、いまの作図の手順だけを出す（全部を並べると 24 個になり、図が下に押し出される） */
      if(ng>1)h+='<span class="gk">作図 '+(gk+1)+'／'+ng+'：'+esc(P.goals[gk].title)+'</span>';
      P.steps.forEach(function(s,i){if(s.g!==gk)return;nn++;h+='<span class="'+(S.done||i<S.k?(S.miss[i]?'ng':'ok'):i===S.k?'now':'')+'">'+nn+' '+s.name+'</span>';});$('.skz-steps').innerHTML=h;$('.skz-do').textContent=S.done?'できあがり。':P.steps[S.k].doing;}
    $('.skz-tc').className='skz-tc'+(S.tool==='c'?' on':'');$('.skz-tr').className='skz-tr'+(S.tool==='r'?' on':'');var c=S.tool==='c';
    [].forEach.call(el.querySelectorAll('.skz-sub button'),function(b){b.className=(c&&S.cm===b.getAttribute('data-c')&&!S.done)?'on':'';b.style.visibility=c?'':'hidden';});[].forEach.call(el.querySelectorAll('.skz-sub .ar'),function(x){x.style.visibility=c?'':'hidden';});
    var t=!c?['直線を引く','指を動かして線を引く。']:S.cm==='n'?['針を置く','図の点か、線が交わった所を押す。']:S.cm==='o'?['開きを決める','針の点から指を動かす。指をはなした所までが開き。']:['弧をかく','指を動かす。開きは今のまま。'];
    $('.skz-now').innerHTML='<b>今：'+t[0]+'</b><span>'+t[1]+'</span>';$('.skz-now').style.visibility=S.done?'hidden':'';}
  function draw(){if(!g)return;g.clearRect(0,0,W,H);drawBase(P,K);drawActs(P,K,S.acts,S.mark);
    if(S.bad){if(S.bad.t==='arc')K.a(S.bad,RED,2,[6,6]);else if(S.bad.t==='line')K.l(S.bad.p,S.bad.q,RED,2,[6,6]);else if(S.bad.t==='open'&&S.needle)K.a({c:S.needle,r:S.bad.r,a0:0,a1:Math.PI*2},RED,1.2,[4,6]);}
    if(pv){if(pv.t==='arc')K.a(pv,INK,3);else if(pv.t==='line')K.l(pv.p,pv.q,INK,3);else if(pv.t==='open'){K.l(pv.c,pv.p,INK,2,[5,5]);K.d(pv.p,4,INK);}}
    if(S.needle&&S.r!=null&&!S.done&&S.tool==='c'&&S.cm!=='o'&&!(pv&&pv.t==='open')){var la=(pv&&pv.t==='arc')?pv.cur:S.la,q=[S.needle[0]+S.r*Math.cos(la),S.needle[1]+S.r*Math.sin(la)];K.l(S.needle,q,'rgba(0,90,255,.45)',1.4,[3,5]);K.d(q,3.2,INK);}
    if(S.needle&&!S.done){g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(S.needle[0],S.needle[1],8,0,7);g.stroke();}
    drawLabels(P,K,S.pt,GREEN);}
  function start(v){S=newState(P,v);hist=[];$('.skz-out').innerHTML='';say('');ui();draw();}
  function act(a){var v=step(P,S,mode,a,hist);if(!v)return;say(v.msg||'');if(v.ok)out();
    if(S.done&&mode==='guide'){var n=S.miss.filter(function(m){return !m;}).length;if(opt.onDone)try{opt.onDone({ok:true,value:ser(S.acts),clean:n,steps:P.steps.length,miss:S.miss.slice()});}catch(e){}}
    ui();draw();}
  function undo(){if(!hist.length){say('');return;}var m=S.miss;S=JSON.parse(hist.pop());S.miss=m;S.done=false;S.bad=null;S.mark=null;S.pt=null;$('.skz-out').innerHTML='';say('');out();ui();draw();}
  function check(){if(S.done)return;hist.push(JSON.stringify(S));S.done=true;var J=result($('.skz-out'),sk,ser(S.acts));S.mark=J.mark;S.pt=J.pt;if(opt.onDone)try{opt.onDone({ok:J.ok,value:ser(S.acts),why:J.why});}catch(e){}ui();draw();}
  /* 指 */
  function pos(e){var r=cv.getBoundingClientRect();return [(e.clientX-r.left)/sc,(e.clientY-r.top)/sc];}
  var dn=null,pid=null,moved=false,lastA=0;
  function snapEnd(p){var s=nearSpot(P,S,p,14);return s?s.p.slice():p;}
  function onDown(e){if(S.done||dn)return;if(!g)fit();dn=pos(e);pid=e.pointerId;moved=false;pv=null;S.bad=null;try{cv.setPointerCapture(e.pointerId);}catch(x){}if(e.cancelable)e.preventDefault();
    if(S.tool==='c'&&S.needle&&S.cm==='a'&&S.r!=null){lastA=ang(S.needle,dn);pv={t:'arc',c:S.needle,r:S.r,a0:lastA,a1:lastA,cur:lastA};}draw();}
  function onMove(e){if(!dn||e.pointerId!==pid)return;if(e.cancelable)e.preventDefault();var p=pos(e);if(dist(p,dn)>7)moved=true;if(!moved)return;
    if(S.tool==='r'){pv={t:'line',p:snapEnd(dn),q:p};}else if(!S.needle){pv=null;}else if(S.cm==='o'){pv={t:'open',c:S.needle,p:p,r:dist(S.needle,p)};}
    else if(pv&&pv.t==='arc'){var a=ang(S.needle,p);pv.cur+=nd(a-lastA);lastA=a;if(pv.cur<pv.a0)pv.a0=pv.cur;if(pv.cur>pv.a1)pv.a1=pv.cur;if(pv.a1-pv.a0>Math.PI*2){pv.a1=pv.a0+Math.PI*2;}}
    draw();}
  function onUp(e){if(!dn)return;if(e&&e.pointerId!==undefined&&e.pointerId!==pid)return;var p=(e&&e.type!=='pointercancel'&&e.clientX!==undefined)?pos(e):dn,v=pv;dn=null;pid=null;pv=null;
    if(!moved){if(S.tool==='c'){var s=nearSpot(P,S,p,26);if(s)act({t:'needle',p:s.p.slice(),n:s.n||''});else say('図の点か、線が交わった所を押す。');}else say('定規は、指を動かして線を引く。');draw();return;}
    if(S.tool==='r'){if(v&&v.t==='line'){v.q=snapEnd(v.q);if(dist(v.p,v.q)<20)say('線が短い。');else act({t:'line',p:v.p,q:v.q});}}
    else if(!S.needle)say('先に、針を置く点を押す。');
    else if(v&&v.t==='open'){if(v.r<10)say('針の点から指を動かして、開きを決める。');else act({t:'open',r:v.r});}
    else if(v&&v.t==='arc'){if(v.a1-v.a0<0.12)say('弧が短い。もっと長くかく。');else act({t:'arc',c:v.c.slice(),r:v.r,a0:v.a0,a1:v.a1,cur:v.cur});}
    else if(S.cm==='n')say('針を置くときは、指を動かさずに点を押す。');
    draw();}
  cv.addEventListener('pointerdown',onDown);cv.addEventListener('pointermove',onMove);cv.addEventListener('pointerup',onUp);cv.addEventListener('pointercancel',onUp);
  ['touchstart','touchmove','touchend'].forEach(function(t){cv.addEventListener(t,function(e){if(e.cancelable&&(!e.touches||e.touches.length<2))e.preventDefault();},{passive:false});});
  cv.addEventListener('touchstart',function(e){if(e.touches&&e.touches.length>1){dn=null;pid=null;pv=null;draw();}},{passive:false});   /* 2本目の指＝拡大の動き。かきかけは捨てる */
  cv.addEventListener('contextmenu',function(e){e.preventDefault();});
  $('.skz-tc').onclick=function(){S.tool='c';say('');ui();draw();};$('.skz-tr').onclick=function(){S.tool='r';say('');ui();draw();};
  [].forEach.call(el.querySelectorAll('.skz-sub button'),function(b){b.onclick=function(){if(S.done)return;var k=b.getAttribute('data-c');if(k!=='n'&&!S.needle){say('先に、針を置く点を押す。');return;}if(k==='a'&&S.r==null){S.cm='o';say('先に、開きを決める。');ui();return;}S.cm=k;say('');ui();draw();};});
  $('.skz-undo').onclick=undo;$('.skz-redo').onclick=function(){start('');out();};var fb=$('.skz-fin');if(fb)fb.onclick=check;
  var onRs=function(){if(!cv.isConnected){root.removeEventListener('resize',onRs);return;}fit();};root.addEventListener('resize',onRs);
  start(mode==='guide'?'':opt.value);fit();if(root.requestAnimationFrame)root.requestAnimationFrame(function(){if(!g)fit();});
  return {value:function(){return ser(S.acts);},judge:function(){return judge(sk,ser(S.acts));},reset:function(){start('');out();},state:function(){return S;},fit:fit};}

/* 紙に刷る図（もとの図だけ・かく画面と同じ置き方 340×300）。書き出しのときに作って、問題の skz に入れる（紙の解答欄に本物のコンパスと定規でかく＝川上さん 12-15 04:44） */
function svg(sk,o){o=o||{};var P=prob(sk);if(!P)return '';var r=function(x){return Math.round(x*10)/10;},h='',n;
  P.base.forEach(function(b){h+='<line x1="'+r(b.p[0])+'" y1="'+r(b.p[1])+'" x2="'+r(b.q[0])+'" y2="'+r(b.q[1])+'" stroke="'+(b.dash?'#888':'#111')+'" stroke-width="'+(b.thin?1.1:2)+'"'+(b.dash?' stroke-dasharray="4 4"':' stroke-linecap="round"')+'/>';});
  P.figs.forEach(function(f){var x0=f.c[0]+f.r*Math.cos(f.a0),y0=f.c[1]+f.r*Math.sin(f.a0),x1=f.c[0]+f.r*Math.cos(f.a1),y1=f.c[1]+f.r*Math.sin(f.a1),big=(f.a1-f.a0)>Math.PI?1:0;
    h+=(f.a1-f.a0>=Math.PI*2-0.02)?'<circle cx="'+r(f.c[0])+'" cy="'+r(f.c[1])+'" r="'+r(f.r)+'" fill="none" stroke="#111" stroke-width="2"/>':'<path d="M'+r(x0)+' '+r(y0)+' A'+r(f.r)+' '+r(f.r)+' 0 '+big+' 1 '+r(x1)+' '+r(y1)+'" fill="none" stroke="#111" stroke-width="2"/>';});
  for(n in P.pts){var p=P.pts[n],L=P.lab[n];if(L.dot)h+='<circle cx="'+r(p[0])+'" cy="'+r(p[1])+'" r="3.4" fill="#111"/>';
    if(L.t)h+='<text x="'+r(Math.max(12,Math.min(W-12,p[0]+L.off[0])))+'" y="'+r(Math.max(12,Math.min(H-12,p[1]+L.off[1]))+5)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#111">'+esc(L.t)+'</text>';}
  return '<svg class="'+(o.cls||'skzp')+'" viewBox="0 0 '+W+' '+H+'" width="'+(o.w||W)+'" height="'+r((o.w||W)*H/W)+'" role="img" aria-label="作図する図">'+h+'</svg>';}
var API={V:'20261215c',svg:svg,can:function(sk){return !!prob(sk);},mount:mount,judge:judge,result:result,model:model,
  _t:{prob:prob,diag:diag,step:step,newState:newState,ser:ser,parse:parse,modelOf:modelOf,cc:cc,ang:ang,dist:dist,arcAt:arcAt,abisGeo:abisGeo,perpCD:perpCD,nearSpot:nearSpot,inBox:inBox,unit2:unit2,rot:rotv,gpt:gpt}};
root.ktSakuzu=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
