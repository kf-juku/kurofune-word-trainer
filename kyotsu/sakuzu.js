/* クロトレの共通部品：作図を指でかく（コンパスと定規）。2026-12-15 作成。
   正＝このファイル（kyotsu\sakuzu.js）。手で直すのはここだけ。作図の問題がある回を開いたときだけ読む（川上さん 12-15 04:57「Cア」＝toku_app.js には入れない）。
   もと＝モック\20261215_モック_作図を指でかく.html（11 版）。決まったこと（川上さん 12-15）：
     ・道具は［コンパス］［定規］。コンパスは 針を置く → 開きを決める → 弧をかく。手順ははしょらない。
     ・補助あり（guide＝手順ごとに判定して理由を出す）と、補助なし（free＝何も言わない。丸バツは外で judge を呼ぶ）。
     ・生徒がかいた図の色＝緑 正しくかけている線／赤の点線 ちがっている線／灰の点線 関係のない線。「正しい作図」の図の答えは緑の太い線（2026-12-22 23:13 川上さん「Kア」。前は朱＝ちがっている線の赤とほとんど同じ色で、意味が反対だった。変数の名前 SHU はそのまま）。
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
var W=340,H=300,INK='#005AFF',RED='#d13a22',GRAY='#6b7280',GREEN='#178050',NGC='#d13a22',SHU='#178050';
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
/* 2026-12-16 20:26 川上さん「線分ACとか線分BDが図にない」→エ：手順で使う線分が問題の図に無いときは、解説で先に2点を結ぶ（点線・手順の文にも「結ぶ」） */
function segHas(sk,a,b){var E=[].concat(sk.segs||[],sk.lines||[]);(sk.polys||[]).forEach(function(q){var v=q[0];if(Array.isArray(v))for(var j=0;j<v.length;j++)E.push([v[j],v[(j+1)%v.length]]);});return E.some(function(q){return (q[0]===a&&q[1]===b)||(q[0]===b&&q[1]===a);});}
function prob(sk){var id;try{id=JSON.stringify(sk);}catch(e){return null;}if(id in CACHE)return CACHE[id];var P=prob0(sk);CACHE[id]=P;return P;}
function prob0(sk){if(!sk||!Array.isArray(sk.pts)||!Array.isArray(sk.steps))return null;
  var rot=(sk.rot||0)*Math.PI/180,raw={},lab={},names=[],x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,P={sk:sk,pts:{},lab:lab,base:[],figs:[],goals:[],meet:null,tri:null};
  function inc(x,y){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  sk.pts.forEach(function(q){var x=q[1]*Math.cos(rot)-q[2]*Math.sin(rot),y=q[1]*Math.sin(rot)+q[2]*Math.cos(rot),o=q[3]||{};raw[q[0]]=[x,y];names.push(q[0]);lab[q[0]]={dot:o.dot!==false,t:o.lab!=null?o.lab:q[0]};inc(x,y);});
  var AR=[];(sk.arcs||[]).forEach(function(q){AR.push([q[0],q[1],q[2],q[3]]);});(sk.circs||[]).forEach(function(q){if(typeof q[1]==='number')AR.push([q[0],q[1],0,360]);});
  /* 2026-12-16 21:27 川上さん イ：円の一部（arcs）は、かく所（弧の範囲）と中心だけで図の大きさを決める（前は円全体で決めていたので、円の下半分だけの図が下に寄って小さかった）。円全体（circs）は今までどおり */
  for(var i=0;i<AR.length;i++){var c0=raw[AR[i][0]];if(!c0)return null;var R0=AR[i][1];if(AR[i][3]-AR[i][2]>=359){inc(c0[0]-R0,c0[1]-R0);inc(c0[0]+R0,c0[1]+R0);continue;}inc(c0[0],c0[1]);for(var dg=AR[i][2];dg<=AR[i][3]+0.01;dg+=5){var th=dg*Math.PI/180,ax=R0*Math.cos(th),ay=R0*Math.sin(th);inc(c0[0]+ax*Math.cos(rot)-ay*Math.sin(rot),c0[1]+ax*Math.sin(rot)+ay*Math.cos(rot));}}
  var bw=x1-x0,bh=y1-y0,dg=Math.hypot(bw,bh)||1,k=Math.min(250/(bw||1e-9),190/(bh||1e-9),225/dg),cx=(x0+x1)/2,cy=(y0+y1)/2;
  /* 2026-12-15 図が横1本の線だけ（垂線・60°・角を組み合わせる問題）：作図は線の上側にのびるので、線を下に寄せる */
  var upOnly=bh<=Math.max(bw,1e-9)*0.15&&sk.steps.some(function(z){return z.k==='pon'||z.k==='ponw'||z.k==='a60'||z.k==='a60w';})&&!sk.steps.some(function(z){return z.k==='pext'||z.k==='bis'||z.k==='meet';}),dy=upOnly?70:0;
  function T(p){return [W/2+(p[0]-cx)*k,H/2-(p[1]-cy)*k+dy];}
  names.forEach(function(n){P.pts[n]=T(raw[n]);});P.k=k;
  var bad=false;function pp(n){if(!P.pts[n])bad=true;return P.pts[n]||[0,0];}
  (sk.segs||[]).forEach(function(q){P.base.push({p:pp(q[0]),q:pp(q[1]),thin:q[2]&&q[2].w==='c'});});
  /* 2026-12-16 20:4x 三角形（polys・点の名前の形）を問題の図にかく。かいていなかったので「△ABC」が点だけになっていた（対称の軸の作図 5 問） */
  (sk.polys||[]).forEach(function(q){var v=q[0];if(!Array.isArray(v)||!v.every(function(n){return typeof n==='string';}))return;for(var j=0;j<v.length;j++)P.base.push({p:pp(v[j]),q:pp(v[(j+1)%v.length])});});
  (sk.lines||[]).forEach(function(q){var e=ext(pp(q[0]),pp(q[1]),600);P.base.push({p:e[0],q:e[1],thin:q[2]&&q[2].w==='c'});});
  (sk.rays||[]).forEach(function(q){var e=ext(pp(q[0]),pp(q[1]),600);P.base.push({p:pp(q[0]),q:e[1]});});
  AR.forEach(function(q){P.figs.push({c:pp(q[0]),r:q[1]*k,a0:-q[3]*Math.PI/180,a1:-q[2]*Math.PI/180});});
  if(bad)return null;
  for(i=0;i<sk.steps.length;i++){var s=sk.steps[i];
    if(s.k==='bis'){if(!P.pts[s.a]||!P.pts[s.b]||s.ca||s.cb||s.rb||(s.draw&&s.draw!=='XY'))return null;P.goals.push({k:'bis',a:s.a,b:s.b,id:String(s.id||''),title:'線分 '+s.a+s.b+' の垂直二等分線',join:!segHas(sk,s.a,s.b)});}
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
/* 2026-12-23 21:20 川上さん「Aア　再生する動画も合わせて」：垂直二等分線は、手の動き＝「弧をかく」・できる形＝「ラグビーボールの形を作る」。かく画面（mkSteps）・手順の表（kai1・mkKai）・解説の再生（kaiOps）・使い方（howto）・解説の文（シートの w）で同じ言葉 */
function mkSteps(P){var o=[];P.goals.forEach(function(g,gi){var rd=gi>0,L;
    if(g.k==='bis')L=[['針を置く',rd?'2本目にうつる。コンパスの針を置く点を押す。':'コンパスの針を置く点を押す。'],[rd?'開き':'開きを決める',rd?'開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。':'針の点から指を動かして、開きを決める。'],['弧をかく','指を動かして、弧をかく。これがラグビーボールの片側（2点を結ぶ線の両側に出るように）。'],['針を置く','次に針を置く点を押す。'],['弧をかく','開きを変えずに弧をかいて、ラグビーボールの形を作る。'],['直線を引く','定規にかえて、2つの弧の交点を通る直線を引く。']];
    else if(g.k==='perp')L=[['針を置く',(rd?'次の作図にうつる。':'')+'コンパスの針を、点 '+g.p+' に置く。'],[rd?'開き':'開きを決める',rd?'開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。':'針の点から指を動かして、開きを決める。'],['弧をかく',g.on?'指を動かして、直線と '+g.p+' の両側で交わる弧をかく。':'指を動かして、直線と2か所で交わる弧をかく。'],['針を置く','弧と直線が交わった点の1つに、針を置く。'],['開き',g.on?'［開きを決める］を押して、さっきより大きく開く。':'開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。'],['弧をかく',g.on?'弧をかく。':'直線をはさんで '+g.p+' と反対の側に、弧をかく。'],['針を置く','弧と直線が交わった、もう1つの点に針を置く。'],['弧をかく','開きを変えずに、弧をかく（さっきの弧と交わるように）。'],['直線を引く','定規にかえて、'+g.p+' と2つの弧の交点を通る直線を引く。']];
    else if(g.k==='a60')L=[['針を置く',(rd?'次の作図にうつる。':'')+'コンパスの針を、点 '+g.o+' に置く。'],[rd?'開き':'開きを決める',rd?'開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。':'針の点から指を動かして、開きを決める。'],['弧をかく','半直線 '+g.o+g.b+' と交わり、その上へ大きくのびる弧をかく。'],['針を置く','弧と半直線 '+g.o+g.b+' が交わった点に、針を置く。'],['弧をかく','開きを変えずに、さっきの弧と交わる弧をかく。'],['半直線を引く','定規にかえて、'+g.o+' から2つの弧の交点を通る半直線を引く。']];
    else if(g.k==='ln')L=[['直線を引く','定規で、点 '+g.a+' と点 '+g.b+' を通る直線を引く。']];
    else L=[['針を置く',rd?'次の作図にうつる。コンパスの針を置く点を押す。':'最初にコンパスの針を置く点を押す。'],[rd?'開き':'開きを決める',rd?'開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。':'針の点から指を動かして、開きを決める。'],['弧をかく','指を動かして、角をつくる2本の線の両方に交わる弧をかく。'],['針を置く','次に針を置く点を押す。'],['開き','開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。'],['弧をかく','角の内側に弧をかく。'],['針を置く','次に針を置く点を押す。'],['弧をかく','開きを変えずに、角の内側に弧をかく。'],['半直線を引く','定規にかえて、'+g.o+' から2つの弧の交点を通る半直線を引く。']];
    L.forEach(function(x,j){o.push({g:gi,j:j,name:x[0],doing:x[1]});});});return o;}
function kai1(g){if(g.k==='bis')return ['❶ 線分の両端の点 '+g.a+'、'+g.b+' をそれぞれ中心として、等しい半径の弧をかき、'+g.a+g.b+' をはさむラグビーボールの形を作る。','❷ ❶ の2つの弧の交点を通る直線をひく。'];
  if(g.k==='perp')return ['❶ 点 '+g.p+' を中心とする円をかく。','❷ ❶でかいた円と直線との交点をそれぞれ中心として、等しい半径の円をかく。','❸ ❷でかいた2つの円の交点と '+g.p+' を通る直線をひく。'];
  if(g.k==='a60')return ['❶ 点 '+g.o+' を中心とした円をかく。','❷ ❶でかいた円と直線との交点を中心とし、半径が❶の円と等しい円をかく。','❸ ❶と❷でかいた2つの円の交点を通る '+g.o+' を端とした半直線をひく。'];
  if(g.k==='ln')return ['❶ 点 '+g.a+' と点 '+g.b+' を通る直線をひく。'];
  return ['❶ 角の頂点 '+g.o+' を中心とする円をかく。','❷ ❶でかいた円と角をつくる2直線との交点をそれぞれ中心として、等しい半径の円をかく。','❸ ❷でかいた2つの円の交点を通る '+g.o+' を端とした半直線をひく。'];}
function mkKai(P){var o=[];if(P.goals.length===1){o=kai1(P.goals[0]);var g1=P.goals[0];if(g1.k==='bis'&&g1.join)o[0]='❶ 点 '+g1.a+' と点 '+g1.b+' を結んで線分 '+g1.a+g1.b+' をつくる。その両端の点 '+g1.a+'、'+g1.b+' をそれぞれ中心として、等しい半径の弧をかき、ラグビーボールの形を作る。';}
  else if(P.meet&&P.goals.every(function(g){return g.k==='ln';})){o=P.goals.map(function(g){return '対応する点 '+g.a+' と '+g.b+' を結ぶ直線を引く';});}
  else if(P.lnFirst){var g2=P.goals[1];o=['❶ 点 '+P.goals[0].a+' と点 '+P.goals[0].b+' を通る直線をひく。','❷ 接線は、接点を通る半径に垂直。点 '+g2.p+' を中心とする円をかく。','❸ ❷でかいた円と直線との交点をそれぞれ中心として、等しい半径の円をかく。','❹ ❸でかいた2つの円の交点と '+g2.p+' を通る直線をひく。'];}
  else P.goals.forEach(function(g,i){o.push((g.k==='bis'&&g.join?'点 '+g.a+' と点 '+g.b+' を結び、':'')+g.title+'を作図する'+(P.combo&&i===P.goals.length-1?'（前の作図でできた角を二等分する）':''));});
  if(P.combo){var gl=P.goals[P.goals.length-1];o.push('できた半直線が '+gl.o+(gl.lab||'A')+'（∠'+(gl.lab||'A')+gl.o+'B＝'+P.angT+'°）');}
  if(P.pt)o.push((P.goals.length===1?'その線と、もとの図の線の交点が ':'2本の線の交点が ')+P.ptn+(P.goals.every(function(g){return g.k==='ln';})?'（対称の中心）':''));return o;}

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
  else{Ds=[];var prevU={};P.goals.forEach(function(g,gi){var d=dGoal(P,S,g,Ds);/* 2026-12-15 モック：前の作図でかいた弧しか見つからない作図は、まだ手をつけていない（75° で垂線だけかいた所で、垂線の弧を 60° の弧と読んで「開きがちがう」と出ていた） */if(gi>0&&!d.ok&&d.stage>0){var mine=d.used.concat(d.wrong).filter(function(q){return S.acts[q]&&S.acts[q].t==='arc';});if(mine.length&&mine.every(function(q){return prevU[q];})){d.stage=0;d.used=[];d.wrong=[];d.why=['まだかけていない。'];d.lw=d.why[0];}}d.used.forEach(function(q){prevU[q]=1;});Ds.push(d);});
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
/* 2026-12-15 モック：組み合わせた角（30°・45°・75°・105°）の解説は、1つ目の作図を内側・2つ目を外側・最後の角の二等分線をその間にかく（川上さん 10:42「最後に書くやつは、今まで書いたのと重ならないように」） */
function layC(P){var g0=P.goals[0],O=P.pts[g0.k==='perp'?g0.p:g0.o],A=Math.max(90,Math.min(170,O[1]-15)),n=P.goals.length,r=[A*0.3];if(n===3)r.push(A*(P.goals[1].b==='B'?0.84:0.76));return {r:r,ra:A*(n===3?0.57:0.6)};}
/* 2026-12-15 解説の図は、空いている所いっぱいに大きくかく（川上さん 11:14「こんなこじんまり書く理由ない」）。p から向き u へ、図の外まであとどれだけあるか */
function room(p,u){var t=1e9;if(u[0]>1e-6)t=Math.min(t,(W-10-p[0])/u[0]);if(u[0]<-1e-6)t=Math.min(t,(10-p[0])/u[0]);if(u[1]>1e-6)t=Math.min(t,(H-10-p[1])/u[1]);if(u[1]<-1e-6)t=Math.min(t,(10-p[1])/u[1]);return t;}
/* 交わる所（弧の交点）が、答えの点・前の作図の線・前の交わる所に近づかない開きを選ぶ */
function dSeg(p,a,b){var dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L));return dist(p,[a[0]+dx*t,a[1]+dy*t]);}
function lnD(p,L){var u=unit2(L[0],L[1]);return Math.abs((p[0]-L[0][0])*u[1]-(p[1]-L[0][1])*u[0]);}
function farOK(P,o,MKS,x,g){return inBox(x,12)&&(!P.pt||dist(x,P.pt)>=26)&&o.seq.every(function(e){return (e.t!=='line'&&e.t!=='seg')||dSeg(x,e.l[0],e.l[1])>=14;})&&P.goals.every(function(h){return h===g||!h.line||lnD(x,h.line)>=14;})&&MKS.every(function(m){return dist(m,x)>=22;});}
function arcFree(o,a){for(var k=0;k<=6;k++){var t=a.a0+(a.a1-a.a0)*k/6,p=[a.c[0]+a.r*Math.cos(t),a.c[1]+a.r*Math.sin(t)];if(o.seq.some(function(e){return e.t==='arc'&&Math.abs(dist(p,e.a.c)-e.a.r)<5&&has(e.a,ang(e.a.c,p),0);}))return false;}return true;}
function scoreX(P,o,MKS,x,g){if(!inBox(x,12))return -1;var v=9;if(P.pt)v=Math.min(v,dist(x,P.pt)/26);o.seq.forEach(function(e){if(e.t==='line'||e.t==='seg')v=Math.min(v,dSeg(x,e.l[0],e.l[1])/14);});P.goals.forEach(function(h){if(h!==g&&h.line)v=Math.min(v,lnD(x,h.line)/14);});MKS.forEach(function(m){v=Math.min(v,dist(m,x)/22);});return v;}
/* 2026-12-16 20:45 川上さん 重なりア：開きを細かく広く探し、交わる所が答えの点・ほかの線から十分はなれる（scoreX 1.6 以上）開きを先に選ぶ。無ければいちばんはなれる開き */
function pickBisR(P,o,A,B,MKS,g){var d=dist(A,B),F=[0.85,1.0,0.72,1.15,0.62,1.3,0.57],i,X,ok,best=null,bs=-1;for(var f=0.6;f<=2.6;f+=0.05)F.push(Math.round(f*100)/100);for(i=0;i<F.length;i++){X=cc(A,d*F[i],B,d*F[i]);if(X.length!==2)continue;var sc=Math.min(scoreX(P,o,MKS,X[0],g),scoreX(P,o,MKS,X[1],g))*(X.every(function(x){return [A,B].every(function(c){return arcFree(o,arcAt(c,x,d*F[i],0.3));});})?1:0.5);if(sc>bs){bs=sc;best=d*F[i];}ok=sc>=1.6&&X.every(function(x){return farOK(P,o,MKS,x,g);})&&X.every(function(x){return [A,B].every(function(c){return arcFree(o,arcAt(c,x,d*F[i],0.3));});});if(ok)return d*F[i];}return best;}
function modelOf(P){var LA=P.combo?layC(P):null,MKS=[];var o={arcs:[],sub:[],joins:[],line:null,pt:P.pt||null,lab:null,seq:[]},CG=0,PA=function(){for(var q=0;q<arguments.length;q++){o.arcs.push(arguments[q]);o.seq.push({t:'arc',a:arguments[q],g:CG});}},multi=P.goals.length>1||!!P.pt,MX={};
  P.goals.forEach(function(g,gi){CG=gi;var V=P.pts,L,last=gi===P.goals.length-1;
    if(g.k==='perp'){var P0=V[g.p],l1=V[g.l[0]],l2=V[g.l[1]],hd=g.on?0:dist(P0,foot(P0,l1,l2)),r1=g.on?(LA?LA.r[gi]:Math.min(room(P0,g.n)*0.45,Math.min(room(P0,g.u),room(P0,[-g.u[0],-g.u[1]]))*0.85,multi?62:999)):hd*1.45,CD=perpCD(P0,l1,l2,g.on,r1);if(!g.on&&(!inBox(CD[0],12)||!inBox(CD[1],12))){r1=hd*1.2;CD=perpCD(P0,l1,l2,g.on,r1);}
      var dd=dist(CD[0],CD[1]),r2=g.on?r1*1.6:dd*0.75,Xs=perpX(P0,CD[0],CD[1],r2),pr=function(x){return (x[0]-P0[0])*g.n[0]+(x[1]-P0[1])*g.n[1];},X=g.on?Xs.sort(function(a,b){return pr(b)-pr(a);})[0]:Xs.sort(function(a,b){return dist(b,P0)-dist(a,P0);})[0];
      /* 直線外の点：交点 X が図の外に出るときは、開きを小さくするか、P の側の交点にする（解説の図で弧が切れないように） */
      if(!g.on&&!inBox(X,10)){var fx=null;[0.68,0.62,0.57].some(function(k2){var xs=perpX(P0,CD[0],CD[1],dd*k2).filter(function(x){return inBox(x,10);});if(xs.length){r2=dd*k2;fx=xs.sort(function(a,b){return dist(b,P0)-dist(a,P0);})[0];return true;}return false;});if(fx)X=fx;}
      /* 2026-12-16 重なりア：直線上の点の垂線で、答えの点（O）があるときは、2つの弧の交わる所を O・ほかの作図の線からはなす */
      if(g.on&&P.pt&&!LA){var bx=X,bv=scoreX(P,o,MKS,X,g),bk=1.6;[1.3,2.0,2.4,1.2,2.8,3.2,1.45,1.8].forEach(function(k3){var xs=perpX(P0,CD[0],CD[1],r1*k3);if(!xs.length)return;var x=xs.sort(function(a,b){return pr(b)-pr(a);})[0],v=scoreX(P,o,MKS,x,g);if(v>bv+0.05){bv=v;bx=x;bk=k3;}});X=bx;r2=r1*bk;}
      var tn=ang(P0,g.on?[P0[0]+g.n[0],P0[1]+g.n[1]]:foot(P0,l1,l2)),hw=g.on?Math.PI/2+0.25:Math.abs(nd(ang(P0,CD[0])-tn))+0.25;PA({t:'arc',c:P0,r:r1,a0:tn-hw,a1:tn+hw},arcAt(CD[0],X,r2,0.4),arcAt(CD[1],X,r2,0.4));
      L=ext(P0,X,28);if(g.on)L=[[P0[0]-g.n[0]*28,P0[1]-g.n[1]*28],ext(P0,X,28)[1]];if(LA&&g.on)L=[L[0],[P0[0]+g.n[0]*(LA.ra+45),P0[1]+g.n[1]*(LA.ra+45)]];MX['_X'+g.id]=X;}
    else if(g.k==='a60'){var O6=V[g.o],u6=unit2(O6,V[g.b]),r6=LA?LA.r[gi]:Math.min(dist(O6,V[g.b])*0.8,room(O6,u6)*0.85,130),X6=rotv(u6,-Math.PI/3*g.sg);X6=[O6[0]+X6[0]*r6,O6[1]+X6[1]*r6];var C6=[O6[0]+u6[0]*r6,O6[1]+u6[1]*r6],t0=ang(O6,V[g.b]),t1=ang(O6,X6);
      PA({t:'arc',c:O6,r:r6,a0:Math.min(t0,t0+nd(t1-t0))-0.2,a1:Math.max(t0,t0+nd(t1-t0))+0.3},arcAt(C6,X6,r6,0.4));L=[O6,ext(O6,X6,60)[1]];MX['_X'+g.id]=X6;if(g.lab&&last)o.lab=[ext(O6,X6,52)[1],g.lab];}
    else if(g.k==='ln'){L=ext(V[g.a],V[g.b],40);}
    else if(g.k==='abis'&&(/^_X/.test(g.a)||/^_X/.test(g.b))){var Oa=V[g.o],A2=MX[g.a]||gpt(P,g.a),B2=MX[g.b]||gpt(P,g.b),Ga=abisGeo(Oa,A2,B2),ra=LA?LA.ra:Math.min(Ga.lim*0.75,dist(Oa,A2)*0.9,dist(Oa,B2)*0.9,80),CDa=Ga.cd(ra),r2a=dist(CDa[0],CDa[1])*0.9,Xa=Ga.far(CDa[0],CDa[1],r2a),loa=Math.min(Ga.tA,Ga.tB),hia=Math.max(Ga.tA,Ga.tB);if(hia-loa>Math.PI){var tt=loa;loa=hia;hia=tt+2*Math.PI;}
      PA({t:'arc',c:Oa,r:ra,a0:loa-0.15,a1:hia+0.15},arcAt(CDa[0],Xa,r2a,0.4),arcAt(CDa[1],Xa,r2a,0.4));L=[Oa,ext(Oa,Xa,70)[1]];if(g.lab)o.lab=[ext(Oa,Xa,62)[1],g.lab];}
    if(g.k==='perp'||g.k==='a60'||g.k==='ln'||(g.k==='abis'&&(/^_X/.test(g.a)||/^_X/.test(g.b)))){if(multi&&!(last&&!P.pt))(o.sub.push(L),o.seq.push({t:'line',l:L,g:gi,ans:false}));else (o.line=L,o.seq.push({t:'line',l:L,g:gi,ans:true}));return;}if(g.k==='bis'){var A=V[g.a],B=V[g.b];if(g.join){o.joins.push([A,B]);o.seq.push({t:'seg',l:[A,B],g:gi,nm:[g.a,g.b]});}var r=dist(A,B)*(multi?0.62:0.66),X=cc(A,r,B,r);if(multi){var rr0=pickBisR(P,o,A,B,MKS,g);if(rr0){r=rr0;X=cc(A,r,B,r);}MKS.push(X[0],X[1]);}/* 2026-12-15 モック：垂直二等分線を2本使う問題は、弧を交わる所だけ短くかく（長い弧が重なって見づらい＝川上さん 10:42） */if(multi&&X.length===2&&dist(X[0],X[1])>=60){PA(arcAt(A,X[0],r,0.3),arcAt(A,X[1],r,0.3),arcAt(B,X[0],r,0.3),arcAt(B,X[1],r,0.3));}/* 2026-12-16 重なりア：2つの交わる所が近いときは、短い弧を4本にせず、各点から1本の弧で2つの交わる所を通す（短い弧が束になって見づらい） */else if(multi&&X.length===2){var sp=function(c){var t0=ang(c,X[0]),d0=nd(ang(c,X[1])-t0),lo=Math.min(0,d0),hi=Math.max(0,d0);return {t:'arc',c:c,r:r,a0:t0+lo-0.22,a1:t0+hi+0.22};};PA(sp(A),sp(B));}else PA(arcAt(A,B,r,1.2),arcAt(B,A,r,1.2));L=ext(X[0],X[1],multi?16:22);/* 2026-12-16 20:41 川上さん「青い線の長さ足りてなくない？2点をしっかり通ることがわからない」→ 線は2つの弧の交点と答えの点の3つを全部通る長さにする（前は遠い交点から答えの点まで＝近い交点が答えの点の先にあると線が届かなかった） */if(P.pt){var u0=unit2(X[0],X[1]),tt=[X[0],X[1],P.pt].map(function(q){return (q[0]-X[0][0])*u0[0]+(q[1]-X[0][1])*u0[1];}),t0=Math.min.apply(null,tt),t1=Math.max.apply(null,tt);L=ext([X[0][0]+u0[0]*t0,X[0][1]+u0[1]*t0],[X[0][0]+u0[0]*t1,X[0][1]+u0[1]*t1],16);}}
    else{var O=V[g.o],G=abisGeo(O,V[g.a],V[g.b]),r1=G.lim*0.5,CD=G.cd(r1),r2=dist(CD[0],CD[1])*0.8,Xp=G.far(CD[0],CD[1],r2);if(multi){var ok3=[0.5,0.42,0.6,0.35,0.7].some(function(f){var c1=G.cd(G.lim*f),c2=dist(c1[0],c1[1])*0.8,x=G.far(c1[0],c1[1],c2);if(x&&farOK(P,o,MKS,x,g)&&scoreX(P,o,MKS,x,g)>=1.6){r1=G.lim*f;CD=c1;r2=c2;Xp=x;return true;}return false;});
      /* 2026-12-16 重なりア：どれも近いときは、開きと2つ目の開きを広く探して、いちばんはなれる所にする */if(!ok3){var bv3=Xp?scoreX(P,o,MKS,Xp,g):-1;[0.25,0.3,0.35,0.42,0.5,0.6,0.7,0.8,0.9].forEach(function(f){[0.7,0.8,0.95,1.1].forEach(function(m){var c1=G.cd(G.lim*f),c2=dist(c1[0],c1[1])*m,x=G.far(c1[0],c1[1],c2);if(!x)return;var v=scoreX(P,o,MKS,x,g);if(v>bv3+0.05){bv3=v;r1=G.lim*f;CD=c1;r2=c2;Xp=x;}});});}MKS.push(Xp);}var lo=Math.min(G.tA,G.tB),hi=Math.max(G.tA,G.tB);if(hi-lo>Math.PI){var t=lo;lo=hi;hi=t+2*Math.PI;}
      PA({t:'arc',c:O,r:r1,a0:lo-0.22,a1:hi+0.22},arcAt(CD[0],Xp,r2,0.45),arcAt(CD[1],Xp,r2,0.45));L=[O,ext(O,P.pt&&dist(O,P.pt)>dist(O,Xp)?P.pt:Xp,40)[1]];}
    if(multi)(o.sub.push(L),o.seq.push({t:'line',l:L,g:gi,ans:false}));else (o.line=L,o.seq.push({t:'line',l:L,g:gi,ans:true}));});return o;}
var JOINC='#9ca3af';
function cvFit(c,w){var d=(root.devicePixelRatio||1),g=c.getContext('2d');c.width=Math.round(w*d);c.height=Math.round(w*H/W*d);g.setTransform(d*w/W,0,0,d*w/W,0,0);g.lineCap='round';g.lineJoin='round';return g;}
function drawModel(c,P){var w=c.getBoundingClientRect().width||300,g=cvFit(c,w),K=pen(g),M=modelOf(P);g.clearRect(0,0,W,H);drawBase(P,K);M.joins.forEach(function(l){K.l(l[0],l[1],JOINC,1.5,[4,4]);});M.arcs.forEach(function(a){K.a(a,GRAY,1.6);});M.sub.forEach(function(l){K.l(l[0],l[1],GRAY,1.8);});if(M.line)K.l(M.line[0],M.line[1],SHU,4.2);if(M.lab)K.t(M.lab[1],Math.max(12,Math.min(W-12,M.lab[0][0])),Math.max(12,Math.min(H-12,M.lab[0][1])),15,SHU);drawLabels(P,K,M.pt,SHU);}
function drawMine(c,P,acts,mark,pt){var w=c.getBoundingClientRect().width||300,g=cvFit(c,w),K=pen(g);g.clearRect(0,0,W,H);drawBase(P,K);drawActs(P,K,acts,mark);drawLabels(P,K,pt,GREEN);}

/* ---- 見た目 ---- */
var CSS='.skz{touch-action:pan-y pinch-zoom;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;color:var(--ink,#111827);font-size:15px;line-height:1.6;text-align:left}'
+'.skz button{touch-action:manipulation;font:inherit;cursor:pointer;color:inherit}'
+'.skz-steps{display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap}.skz-steps span{flex:none;white-space:nowrap;font-size:12px;border:1px solid var(--dash,#d1d5db);border-radius:999px;padding:2px 9px;color:var(--sub,#6b7280)}'
+'.skz-steps span.gk{flex-basis:100%;border:0;padding:0;color:var(--ink,#111827);font-weight:700;font-size:13px}.skz-steps span.now{border-color:var(--accent,#005AFF);color:var(--accent,#005AFF);font-weight:700}.skz-steps span.ok{border-color:var(--ok,#178050);color:var(--ok,#178050)}.skz-steps span.ng{border-color:var(--ng,#d13a22);color:var(--ng,#d13a22)}'
+'.skz-do{font-weight:700;margin:2px 0;min-height:3.2em}.skz-msg{min-height:1.6em;font-size:14px;color:var(--ng,#d13a22);margin-bottom:4px}.skz.guide .skz-msg{min-height:4.8em}'
+'.skz.free .skz-steps,.skz.free .skz-do{display:none}'
+'.skz.skg .skz-do{display:none}.skz.skg.guide .skz-msg{min-height:3.2em}'
+'.skz-tools{display:flex;gap:8px;margin-bottom:6px}.skz-tools button{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:8px 6px;border:2px solid var(--dash,#d1d5db);background:var(--surface,#fff);border-radius:12px;font-weight:700;font-size:16px;color:var(--sub,#6b7280)}'
+'.skz-tools button svg{flex:none}.skz-tools button.on{border-color:var(--accent,#005AFF);background:var(--accent-soft,#eff6ff);color:var(--ink,#111827)}'
+'.skz-sub{display:flex;gap:6px;align-items:center;margin-bottom:6px;min-height:40px}.skz-sub button{flex:1;padding:7px 2px;border:1px solid var(--dash,#d1d5db);background:var(--surface,#fff);border-radius:999px;font-size:13px;color:var(--sub,#6b7280)}'
+'.skz-sub button.go{background:#111827;border-color:#111827;color:#fff;font-weight:700}'
+'.skz-sub button.on{background:var(--accent,#005AFF);border-color:var(--accent,#005AFF);color:#fff;font-weight:700}.skz-sub .ar{flex:none;color:var(--sub,#9ca3af);font-size:12px}'
+'.skz-now{background:#111827;color:#fff;border-radius:10px;padding:8px 12px;margin-bottom:8px;font-size:14px;line-height:1.5;min-height:58px;display:flex;align-items:center;gap:8px}.skz-now b{flex:none;background:#fff;color:#111827;border-radius:6px;padding:1px 8px;font-size:13px}'
+'.skz-cvw{position:relative;width:100%;max-width:min(520px,max(200px,calc((100vh - 490px) * 340 / 300)));max-width:min(520px,max(200px,calc((100dvh - 490px) * 340 / 300)));margin:0 auto;aspect-ratio:340/300;border:1px solid #d1d5db;border-radius:10px;background:#fff;touch-action:pinch-zoom;overflow:hidden}.skz-cvw canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pinch-zoom}'
+'.skz-row{display:flex;gap:8px;margin-top:10px}.skz-row button{flex:1;padding:10px 4px;font-size:14px;border:1px solid var(--dash,#d1d5db);background:var(--surface,#fff);border-radius:10px}.skz-row button.go{background:var(--ink,#111827);color:var(--surface,#fff);border-color:var(--ink,#111827);font-weight:700}'
+'.skz-res{font-size:14px;color:var(--ink,#111827);text-align:left}.skz-res .mk{font-size:26px;font-weight:800;line-height:1.3}.skz-res .mk.o{color:var(--ok,#178050)}.skz-res .mk.x{color:var(--ng,#d13a22)}'
+'.skz-res canvas{display:block;width:100%;max-width:300px;aspect-ratio:340/300;border:1px solid #d1d5db;border-radius:8px;background:#fff;margin:6px 0}'
+'.skz-res .why{margin:4px 0 0;padding-left:1.3em}.skz-res ol{margin:6px 0 0;padding-left:1.4em}.skz-res .h{font-weight:700;margin-top:6px}'
+'.skz-leg{margin-top:4px;font-size:13px;line-height:1.9}.skz-leg i{display:inline-block;width:26px;height:0;border-top:3px solid;vertical-align:middle;margin-right:6px}'
+'.skz-kz{margin-top:10px;border-top:1px solid var(--dash,#e5e7eb);padding-top:8px}'
+'.skz.lay{display:flex;flex-direction:column}.skz.lay>.skz-hw{order:0}.skz.lay>.skz-cvw{order:1}.skz.lay>.skz-now{order:2;margin:8px 0 6px;min-height:0;padding:6px 12px}.skz.lay>.skz-steps{order:3}.skz.lay>.skz-do{order:4}.skz.lay>.skz-tools{order:5}.skz.lay>.skz-sub{order:6}.skz.lay>.skz-msg{order:7}.skz.lay>.skz-row{order:8}.skz.lay>.skz-out{order:9}'
+'.skz-howb{position:absolute;top:6px;right:6px;z-index:2;padding:3px 10px;border:1.5px solid #005AFF;color:#005AFF;background:rgba(239,246,255,.95);border-radius:999px;font-weight:700;font-size:13px}'
/* 2026-12-22 川上さん 20:32（中1の3名の平面図形・知らせ「横向き 画面せまい」）：iPad の横向き（1024×665）で図の幅が 200px まで小さくなり、［← 1つ戻す］が画面の下に出ていた（12-21 19:5x に図の大きさを画面の高さ−490px で決めたため。測ったのは縦向きだけだった）。
   横向きで高さが 900px までの画面は、図を左・道具を右に並べる。図の高さ＝画面の高さ−250px（340/300 倍が幅・下限 240px・上限 520px・入れ物の幅の 60% まで） */
+'@media (orientation:landscape) and (min-width:700px) and (max-height:900px){.skz.lay{display:grid;grid-template-columns:min(60%,min(520px,max(240px,calc((100vh - 250px) * 340 / 300)))) minmax(0,1fr);grid-template-columns:min(60%,min(520px,max(240px,calc((100dvh - 250px) * 340 / 300)))) minmax(0,1fr);column-gap:14px;grid-template-rows:auto auto auto auto auto auto auto auto 1fr auto}.skz.lay>*{grid-column:2}.skz.lay>.skz-hw{grid-column:1/-1;grid-row:1}.skz.lay>.skz-cvw{grid-column:1;grid-row:2/10;max-width:none;align-self:start}.skz.lay>.skz-now{grid-row:2;margin-top:0}.skz.lay>.skz-steps{grid-row:3}.skz.lay>.skz-do{grid-row:4}.skz.lay>.skz-tools{grid-row:5}.skz.lay>.skz-sub{grid-row:6}.skz.lay>.skz-msg{grid-row:7}.skz.lay>.skz-row{grid-row:8;flex-wrap:wrap}.skz.lay>.skz-out{grid-column:1/-1;grid-row:10}}'
+'.skz-howbox{border:2px solid #005AFF;border-radius:14px;padding:10px;margin-bottom:10px;background:#fff}.skz-howbox .hh{display:flex;justify-content:space-between;align-items:center;font-weight:700;margin-bottom:6px}.skz-howbox .hh button{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:4px 10px}';
/* 見た目は、部品を置いた入れ物と同じ所（切り離した画面＝shadowRoot の中・ふつうのページは head）に1回だけ入れる */
function css(el){var d=root.document;if(!d)return;var r=el&&el.getRootNode?el.getRootNode():d,host=(r&&r!==d&&r.appendChild)?r:d.head;if(!host||(host.querySelector&&host.querySelector('style[data-skz]')))return;var s=d.createElement('style');s.setAttribute('data-skz','1');s.textContent=CSS;host.appendChild(s);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function legHtml(mark,n){var un=0,i,h='';for(i=0;i<n;i++)if(mark.ans.indexOf(i)<0&&mark.used.indexOf(i)<0&&mark.wrong.indexOf(i)<0)un++;
  if(mark.used.length||mark.ans.length)h+='<div><i style="border-color:'+GREEN+'"></i>正しくかけている線</div>';
  if(mark.wrong.length)h+='<div><i style="border-color:'+NGC+';border-top-style:dashed"></i>ちがっている線</div>';
  if(un)h+='<div><i style="border-color:#9ca3af;border-top-style:dotted"></i>作図に関係のない線</div>';return h?'<div class="skz-leg">'+h+'</div>':'';}
function kaiHtml(P){return '<div class="skz-kz"><div class="h" style="margin-top:0">解説：正しい作図</div><div class="skz-kp"></div><div class="skz-leg"><div><i style="border-color:'+SHU+'"></i>答え</div><div><i style="border-color:'+GRAY+'"></i>作図の線</div>'+(P.goals.some(function(g){return g.join;})&&!(P.goals.length>1)?'<div><i style="border-color:'+JOINC+';border-top-style:dashed"></i>2点を結んだ線</div>':'')+'</div></div>';}
/* 結果：丸バツ・ちがう所・生徒の図（色分け）・解説の正しい作図。o＝{kai:false で解説を出さない, mk:false で丸バツの字を出さない} */
/* 2026-12-22 21:31 川上さん「Cア」：「ちがう所」は、いちばん初めの原因を1つだけ出す（弧が足りないと「交点が決まる前に直線を引いている」もつられて出て、直す所が分かりにくかった）。
   3点から等しい点の作図（P.tri）は、1つ目が「1本しかかけていない」・2つ目がそのわけなので、わけがあればわけを出す。方眼（gResult）は点ごとの別々のまちがいなので全部出す。判定と J.why の中身は変えない */
function whyOne_(P,w){w=w||[];return w.length<2?w:[P&&P.tri?w[1]:w[0]];}
function result(el,sk,v,o){css(el);o=o||{};var P=prob(sk);if(!P){el.innerHTML='';return null;}var J=judge(sk,v),acts=parse(v);
  el.innerHTML='<div class="skz-res">'+(o.mk===false?'':'<div class="mk '+(J.ok?'o':'x')+'">'+(J.ok?'◯ 正解':'✕ 不正解')+'</div>')+(J.ok?'':'<div class="h">ちがう所</div><ul class="why">'+whyOne_(P,J.why).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>')
    +(acts.length?'<canvas class="skz-mc"></canvas>'+legHtml(J.mark,acts.length):'')+(o.kai===false?'':kaiHtml(P))+'</div>';
  var paint=function(){var c=el.querySelector('.skz-mc');if(c)drawMine(c,P,acts,J.mark,J.pt);};paint();var kp=el.querySelector('.skz-kp');if(kp)player(kp,kaiOps(P,o.w));if(root.requestAnimationFrame)root.requestAnimationFrame(paint);return J;}
function model(el,sk){css(el);var P=prob(sk);if(!P){el.innerHTML='';return;}el.innerHTML='<div class="skz-res">'+kaiHtml(P)+'</div>';player(el.querySelector('.skz-kp'),kaiOps(P,(arguments[2]||{}).w));}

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
/* 補助ありで同じ手順を2回まちがえたら、その手順でかく場所を光らせる（川上さん 12-15 12:24「Bア」）。正しくなる手を、図の点・交点・開き・弧で試して探す（試すだけで、かいた線は変えない） */
function hintOf(P,S){if(S.done)return null;var sp=spots(P,S),i,j,v,o=[],r;
  sp.forEach(function(q){v=coach(P,S,{t:'needle',p:q.p.slice(),n:q.n||''});if(v&&v.ok&&v.adv!==0)o.push(q.p);});if(o.length)return {pts:o};
  for(i=0;i<sp.length;i++)for(j=i+1;j<sp.length;j++){v=coach(P,S,{t:'line',p:sp[i].p,q:sp[j].p});if(v&&v.ok)return {pts:[sp[i].p,sp[j].p]};}
  if(S.needle){var ok=[];for(r=12;r<=330;r+=3){v=coach(P,S,{t:'open',r:r});if(v&&v.ok&&v.adv!==0)ok.push(r);}if(ok.length)return {pts:[S.needle],circ:{c:S.needle,r:ok[Math.floor(ok.length/2)]}};
    if(S.r!=null){v=coach(P,S,{t:'arc',c:S.needle,r:S.r,a0:-Math.PI,a1:Math.PI,cur:Math.PI});if(v&&v.ok)return {pts:[S.needle],circ:{c:S.needle,r:S.r}};}}
  return null;}
/* 2026-12-22 21:17 川上さん「Dア」：［← 1つ戻す］［最初から］を押した回数を記録する（どの問題で止まったかを見るため）。opt.onUndo('u'|'r') で外へ知らせる */
function __udOn(el,opt){if(!opt||!opt.onUndo)return;[['.skz-undo','u'],['.skz-redo','r']].forEach(function(x){var b=el.querySelector(x[0]);if(b)b.addEventListener('click',function(){try{opt.onUndo(x[1]);}catch(e){}});});}
/* ---- 定規（コンパスと定規・平行の作図で同じもの）。2026-12-22 23:13 川上さん（22:39「定規が使いづらいっていうのが生徒から多数相談」）
   目的＝狙った所に線を引ける。今の手段＝①定規を当てる（通したい2点を順に押す・指を動かして当ててもよい。当てた定規は、真ん中を持つと平行に動き、端を持つと向きが変わる）→ ②［線を引く］。
   12-23 00:18 川上さん「定規を当てるにズレ直すもいれたら？３段にする必要ない気がする」「定規の中央付近をドラッグしたら並行移動するし、端をドラッグしたら今みたいになる」で3段から2段に。
   前は、指をはなすと線が決まった・点に合うのは線の両端だけ・縦に近い線で定規の絵が左右に入れかわった。
   ［1つ戻す］は1手ずつ：直す前の場所 → 定規を当てる前。線を引いたあとは、定規が当たっている所に戻る（23:13「１つ戻るで定規を置くところからになる」）
   c＝{spots():点と交点, say(字), upd():かき直す} */
var RUL_SUB='<div class="skz-sub skz-rs"><button type="button" data-r="p">定規を当てる</button><span class="ar">▶</span><button type="button" data-r="l">線を引く</button></div>';
/* 定規の体を線のどちら側に出すか：横向きは線の下。縦に近い間は前の側のまま（はじめは左） */
function rulN(p,q,pre){var u=unit2(p,q),n=[-u[1],u[0]],r=pre||[-1,0];if(Math.abs(u[0])>0.35?n[1]<0:n[0]*r[0]+n[1]*r[1]<0)n=[-n[0],-n[1]];return n;}
/* 線の近く（10 以内。採点のゆるしは 11）の点・交点2つに、線ごと合わせる。keep＝もう合わせてある点 */
function rulFit(sp,p,q,keep){var u=unit2(p,q),L=dist(p,q),c=[],A,B;if(L<30)return {p:p,q:q,on:[]};
  sp.forEach(function(s){var v=[s.p[0]-p[0],s.p[1]-p[1]],t=v[0]*u[0]+v[1]*u[1],h=Math.abs(v[0]*u[1]-v[1]*u[0]);if(h<10&&t>-14&&t<L+14&&!c.some(function(k){return dist(k.p,s.p)<4;}))c.push({p:s.p,t:t,h:h});});
  c.sort(function(a,b){return a.t-b.t;});var no={p:p,q:q,on:c.filter(function(k){return k.h<0.6;}).map(function(k){return k.p;})};
  if(keep){var z=c.filter(function(k){return dist(k.p,keep)>25;}).sort(function(a,b){return a.h-b.h;})[0];if(!z)return no;A=keep;B=z.p;}
  else{var bs=1e9;c.forEach(function(x,i){c.slice(i+1).forEach(function(y){var g0=y.t-x.t,z=x.h+y.h-g0*0.02;if(g0>=25&&z<bs){bs=z;A=x.p;B=y.p;}});});if(!A)return no;}
  var w=unit2(A,B),pr=function(x){var t=(x[0]-A[0])*w[0]+(x[1]-A[1])*w[1];return [A[0]+w[0]*t,A[1]+w[1]*t];};return {p:pr(p),q:pr(q),on:[A,B]};}
function rulKnobs(v){var u=unit2(v.p,v.q),f=function(x,k){var y=[x[0]+u[0]*26*k,x[1]+u[1]*26*k];return inBox(y,12)?y:x;};return [f(v.p,-1),f(v.q,1)];}
function rulDraw(g,K,v,o){o=o||{};drawRuler(g,v.p,v.q,{n:v.n});K.l(v.p,v.q,INK,2.4,[7,5]);g.setLineDash([]);
  (v.on||[]).forEach(function(x){g.strokeStyle='#111827';g.lineWidth=2.5;g.beginPath();g.arc(x[0],x[1],8,0,7);g.stroke();});
  if(o.knob)rulGrip(g,v);if(o.knob)rulKnobs(v).forEach(function(x){g.fillStyle='rgba(0,90,255,.16)';g.beginPath();g.arc(x[0],x[1],15,0,7);g.fill();g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.arc(x[0],x[1],8,0,7);g.fill();g.stroke();});}
/* 持った所：'p'・'q'＝端（青い丸か、定規の端から 22%）、'm'＝真ん中、''＝定規の外 */
function rulHit(v,p){var k=rulKnobs(v),a=dist(p,k[0]),b=dist(p,k[1]);if(Math.min(a,b)<30)return a<=b?'p':'q';var u=unit2(v.p,v.q),L=dist(v.p,v.q)+48,x=p[0]-v.p[0],y=p[1]-v.p[1],t=x*u[0]+y*u[1]+24,h=x*v.n[0]+y*v.n[1];if(t<0||t>L||h<-14||h>34)return '';return t<L*0.22?'p':t>L*0.78?'q':'m';}
/* 向きを変えずに動かす。線のそば 8 以内に点があれば、その点を通る所に合わせる */
function rulShift(sp,v,d){var p=[v.p[0]+d[0],v.p[1]+d[1]],q=[v.q[0]+d[0],v.q[1]+d[1]],u=unit2(p,q),L=dist(p,q),m=[-u[1],u[0]],bs=8,o=0;
  var at=function(s){var x=s.p[0]-p[0],y=s.p[1]-p[1];return [x*u[0]+y*u[1],x*m[0]+y*m[1]];};
  sp.forEach(function(s){var z=at(s);if(z[0]>-14&&z[0]<L+14&&Math.abs(z[1])<bs){bs=Math.abs(z[1]);o=z[1];}});p=[p[0]+m[0]*o,p[1]+m[1]*o];q=[q[0]+m[0]*o,q[1]+m[1]*o];
  /* もう1つの点も 5 以内なら、2つの点にぴったり合わせる */
  var z2=sp.filter(function(s){var z=at(s);return z[0]>-14&&z[0]<L+14&&Math.abs(z[1])<5;}),f=z2.length>1?rulFit(z2,p,q):null;if(f&&f.on.length>1)return {p:f.p,q:f.q,n:rulN(f.p,f.q,v.n),on:f.on};
  return {p:p,q:q,n:v.n,on:sp.filter(function(s){var z=at(s);return z[0]>-14&&z[0]<L+14&&Math.abs(z[1])<0.6;}).map(function(s){return s.p.slice();})};}
/* 真ん中を持てるしるし（平行に動かす矢印） */
function rulGrip(g,v){var c=[(v.p[0]+v.q[0])/2+v.n[0]*11,(v.p[1]+v.q[1])/2+v.n[1]*11],i,a,x,y;g.save();g.setLineDash([]);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=1.8;g.beginPath();g.arc(c[0],c[1],10,0,7);g.fill();g.stroke();g.lineCap='round';
  for(i=0;i<4;i++){a=Math.PI/2*i;x=Math.cos(a);y=Math.sin(a);g.beginPath();g.moveTo(c[0],c[1]);g.lineTo(c[0]+x*6,c[1]+y*6);g.moveTo(c[0]+x*3.6-y*2.2,c[1]+y*3.6+x*2.2);g.lineTo(c[0]+x*6,c[1]+y*6);g.lineTo(c[0]+x*3.6+y*2.2,c[1]+y*3.6-x*2.2);g.stroke();}g.restore();}
function rulPlace(a,b){var e=ext(a,b,26);return {p:inBox(e[0],4)?e[0]:a.slice(),q:inBox(e[1],4)?e[1]:b.slice(),on:[a.slice(),b.slice()],n:rulN(a,b)};}
function Rul(c){var R={v:null,tp:null,h:[]},dn=null,pv=null,gr=null,mv=false;
  function near(p,lim){var b=null,d=lim;c.spots().forEach(function(s){var x=dist(s.p,p);if(x<d){d=x;b=s.p;}});return b?b.slice():null;}
  R.clear=function(){R.v=null;R.tp=null;R.h=[];dn=pv=gr=null;};
  R.busy=function(){return !!(R.v||R.tp);};
  R.save=function(){return {v:R.v,h:R.h};};R.load=function(o){R.v=o.v;R.h=o.h||[];R.tp=null;dn=pv=gr=null;};
  R.cancel=function(){dn=pv=gr=null;};
  R.down=function(p){dn=p;pv=null;mv=false;gr=null;if(R.v){var w=rulHit(R.v,p);if(w)gr={w:w,o:w==='m'?null:[R.v[w][0]-p[0],R.v[w][1]-p[1]]};}};
  R.move=function(p){if(!dn)return;if(dist(p,dn)>7)mv=true;if(!mv)return;if(gr&&gr.w==='m'){pv=rulShift(c.spots(),R.v,[p[0]-dn[0],p[1]-dn[1]]);return;}var a,b,k=null,pre=(pv||R.v||{}).n,V=R.v;
    if(gr){var x=[p[0]+gr.o[0],p[1]+gr.o[1]],y=gr.w==='p'?V.q:V.p;k=(V.on||[]).filter(function(z){return dist(z,x)>40;}).sort(function(m,n){return dist(n,x)-dist(m,x);})[0]||null;
      if(k){var u=unit2(x,k),d=dist(y,k);y=[k[0]+u[0]*d,k[1]+u[1]*d];}a=gr.w==='p'?x:y;b=gr.w==='p'?y:x;}
    else{a=dn;b=p;}
    /* なぞった線のそばに点が2つあれば、その2つに合わせる。無ければ、両端を近くの点に合わせる */
    var f=rulFit(c.spots(),a,b,k);if(!gr&&f.on.length<2){var s0=near(dn,14);f=rulFit(c.spots(),s0||dn,near(p,14)||p,s0);}pv={p:f.p,q:f.q,on:f.on,n:dist(f.p,f.q)>14?rulN(f.p,f.q,pre):(pre||[-1,0])};};
  R.up=function(p){if(!dn)return;var v=pv,g0=gr;dn=pv=gr=null;
    if(!mv){if(g0){c.say('');return;}var s=near(p,26);if(!s)c.say('図の点か、線が交わった所を押す。');else if(!R.tp||dist(R.tp,s)<4){if(R.v)R.h.push(R.v);R.v=null;R.tp=s;c.say('');}else{R.v=rulPlace(R.tp,s);R.tp=null;c.say('');}return;}
    if(!v)return;if(dist(v.p,v.q)<20){c.say('線が短い。');return;}if(R.v)R.h.push(R.v);R.v=v;R.tp=null;c.say('');};
  R.undo=function(){if(!R.busy())return false;R.tp=null;R.v=R.h.pop()||null;return true;};
  R.draw=function(g,K){var v=pv||R.v;if(v)rulDraw(g,K,v,{knob:!pv||!!gr});if(R.tp){g.setLineDash([]);g.strokeStyle='#111827';g.lineWidth=2.5;g.beginPath();g.arc(R.tp[0],R.tp[1],8,0,7);g.stroke();}};
  R.txt=function(){return R.v?['定規を当てる','真ん中を持つと動き、端を持つと傾く。']:R.tp?['定規を当てる','通したい点を、もう1つ押す。']:['定規を当てる','通したい2つの点を、順に押す。'];};
  R.ui=function(el,on){var x=el.querySelector('.skz-rs');[].forEach.call(x.querySelectorAll('button'),function(b){var k=b.getAttribute('data-r');b.className=!on?'':k==='p'?'on':(R.v?'go':'');b.style.opacity=(on&&!R.v&&k!=='p')?0.45:1;});};
  R.wire=function(el,fire,ok){[].forEach.call(el.querySelectorAll('.skz-rs button'),function(b){b.onclick=function(){if(!ok())return;var k=b.getAttribute('data-r');
    if(k==='p')c.say('');else if(!R.v)c.say('先に、定規を当てる。');else{fire(R.v);return;}c.upd();};});};
  return R;}
function mount(el,sk,opt){css(el);opt=opt||{};var P=prob(sk);if(!P){el.innerHTML='';return null;}var d=root.document,mode=opt.mode==='guide'?'guide':'free',S,hist,pv=null,sc=1,g,K,drop=0,hint=null,hraf=null;
  el.innerHTML='<div class="skz lay '+mode+'"><div class="skz-hw"></div><div class="skz-steps"></div><div class="skz-do"></div><div class="skz-msg"></div>'
   +'<div class="skz-tools"><button type="button" class="skz-tc">'+IC_C+'コンパス</button><button type="button" class="skz-tr">'+IC_R+'定規</button></div>'
   +'<div class="skz-sub"><button type="button" data-c="n">針を置く</button><span class="ar">▶</span><button type="button" data-c="o">開きを決める</button><span class="ar">▶</span><button type="button" data-c="a">弧をかく</button></div>'+RUL_SUB
   +'<div class="skz-now"></div><div class="skz-cvw"><canvas></canvas>'+(opt.how===false?'':'<button type="button" class="skz-howb">？ 使い方</button>')+'</div>'
   +'<div class="skz-row"><button type="button" class="skz-undo">← 1つ戻す</button><button type="button" class="skz-redo">最初から</button>'+(opt.fin&&mode==='free'?'<button type="button" class="skz-fin go">できた</button>':'')+'</div><div class="skz-out"></div></div>';
  var $=function(q){return el.querySelector(q);},cv=$('canvas');__udOn(el,opt);
  function say(t){$('.skz-msg').textContent=t||'';}
  var RL=Rul({spots:function(){return spots(P,S);},say:say,upd:function(){out();ui();draw();}});
  function vals(){var v=mode==='free'&&S.tool==='r'&&RL.v;return ser(v?S.acts.concat([{t:'line',p:v.p,q:v.q}]):S.acts);}
  function out(){if(opt.onChange)try{opt.onChange(vals(),S);}catch(e){}}
  function fit(){var r=cv.parentNode.getBoundingClientRect();if(!r.width)return;sc=r.width/W;g=cvFit(cv,r.width);K=pen(g);draw();}
  function ui(){var h='';if(mode==='guide'){var gk=S.done?P.steps[P.steps.length-1].g:P.steps[S.k].g,ng=P.goals.length,nn=0;
      /* 2026-12-15 作図を2つ以上使う問題は、いまの作図の手順だけを出す（全部を並べると 24 個になり、図が下に押し出される） */
      if(ng>1)h+='<span class="gk">作図 '+(gk+1)+'／'+ng+'：'+esc(P.goals[gk].title)+'</span>';
      P.steps.forEach(function(s,i){if(s.g!==gk)return;nn++;h+='<span class="'+(S.done||i<S.k?(S.miss[i]?'ng':'ok'):i===S.k?'now':'')+'">'+nn+' '+s.name+'</span>';});$('.skz-steps').innerHTML=h;$('.skz-do').textContent=S.done?'できあがり。':P.steps[S.k].doing;}
    $('.skz-tc').className='skz-tc'+(S.tool==='c'?' on':'');$('.skz-tr').className='skz-tr'+(S.tool==='r'?' on':'');var c=S.tool==='c';
    [].forEach.call(el.querySelectorAll('.skz-sub'),function(x){x.style.display=(x.className.indexOf('skz-rs')>=0)===!c?'':'none';});[].forEach.call(el.querySelectorAll('.skz-sub button[data-c]'),function(b){b.className=(S.cm===b.getAttribute('data-c')&&!S.done)?'on':'';});RL.ui(el,!S.done);
    var t=!c?RL.txt():S.cm==='n'?['針を置く','図の点か、線が交わった所を押す。']:S.cm==='o'?['開きを決める','針の点から指を動かす。指をはなした所までが開き。']:['弧をかく','指を動かす。開きは今のまま。'];
    $('.skz-now').innerHTML='<b>今：'+t[0]+'</b><span>'+t[1]+'</span>';$('.skz-now').style.visibility=S.done?'hidden':'';}
  function draw(){if(!g)return;g.clearRect(0,0,W,H);drawBase(P,K);drawActs(P,K,S.acts,S.mark);
    if(S.bad){if(S.bad.t==='arc')K.a(S.bad,RED,2,[6,6]);else if(S.bad.t==='line')K.l(S.bad.p,S.bad.q,RED,2,[6,6]);else if(S.bad.t==='open'&&S.needle)K.a({c:S.needle,r:S.bad.r,a0:0,a1:Math.PI*2},RED,1.2,[4,6]);}
    if(pv){if(pv.t==='arc')K.a(pv,INK,3);else if(pv.t==='open'){K.l(pv.c,pv.p,INK,2,[5,5]);K.d(pv.p,4,INK);}}
    if(S.tool==='r'&&!S.done)RL.draw(g,K);
    if(S.needle&&S.r!=null&&!S.done&&S.tool==='c'&&S.cm!=='o'&&!(pv&&pv.t==='open')){var la=(pv&&pv.t==='arc')?pv.cur:S.la,q=[S.needle[0]+S.r*Math.cos(la),S.needle[1]+S.r*Math.sin(la)];K.l(S.needle,q,'rgba(0,90,255,.45)',1.4,[3,5]);K.d(q,3.2,INK);}
    if(S.needle&&!S.done){g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(S.needle[0],S.needle[1],8,0,7);g.stroke();}
    /* 2026-12-15 モック：コンパスの絵（針を刺した所・開き・弧をかく鉛筆の先）。針を置いた直後は、刺さる動きを 0.35 秒 */
    if(S.needle&&!S.done&&S.tool==='c'){var cQ=pv&&pv.t==='open'?pv.p:(pv&&pv.t==='arc')?[S.needle[0]+S.r*Math.cos(pv.cur),S.needle[1]+S.r*Math.sin(pv.cur)]:S.r!=null?[S.needle[0]+S.r*Math.cos(S.la),S.needle[1]+S.r*Math.sin(S.la)]:[S.needle[0]+12,S.needle[1]],dt=drop?(root.performance.now()-drop)/350:2;
      drawCompass(g,S.needle,cQ,{drop:dt<1?dt:0,alpha:S.cm==='n'&&S.r!=null?0.55:0.9});if(dt<1)root.requestAnimationFrame(draw);}
    drawLabels(P,K,S.pt,GREEN);
    if(hint&&!S.done){blink(g,K,hint.pts,hint.circ);if(!hraf&&root.requestAnimationFrame)hraf=root.requestAnimationFrame(function(){hraf=null;if(cv.isConnected&&hint)draw();});}}
  function start(v){hint=null;RL.clear();S=newState(P,v);hist=[];$('.skz-out').innerHTML='';say('');ui();draw();}
  function act(a){var v=step(P,S,mode,a,hist);if(!v)return;hint=null;if(mode==='guide'&&!v.ok&&S.miss[S.k]>=2){hint=hintOf(P,S);if(hint)v={ok:false,msg:(v.msg||'')+' 光っている所を見る。'};}say(v.msg||'');if(v.ok)out();if(v.ok&&a.t==='needle')drop=root.performance.now();
    if(S.done&&mode==='guide'){var n=S.miss.filter(function(m){return !m;}).length;if(opt.onDone)try{opt.onDone({ok:true,value:ser(S.acts),clean:n,steps:P.steps.length,miss:S.miss.slice()});}catch(e){}}
    ui();draw();}
  /* 線を引く：引く前の定規を1手の控え（S.rl）に入れておき、［1つ戻す］で定規が当たっている所に戻す。ちがう線で断られたときは、定規を残す */
  function rulFire(v){var o=RL.save(),n=S.acts.length;S.rl=o;RL.clear();act({t:'line',p:v.p.slice(),q:v.q.slice()});if(S.acts.length===n)RL.load(o);S.rl=null;ui();draw();}
  function undo(){hint=null;if(S.tool==='r'&&!S.done&&RL.undo()){S.bad=null;say('');out();ui();draw();return;}if(!hist.length){say('');return;}var m=S.miss;S=JSON.parse(hist.pop());S.miss=m;RL.clear();if(S.rl){RL.load(S.rl);S.tool='r';S.rl=null;}S.done=false;S.bad=null;S.mark=null;S.pt=null;$('.skz-out').innerHTML='';say('');out();ui();draw();}
  function check(){if(S.done)return;if(S.tool==='r'&&RL.v){say('まだ線を引いていない。［線を引く］を押す。');return;}hist.push(JSON.stringify(S));S.done=true;var J=result($('.skz-out'),sk,ser(S.acts),{w:opt.w});S.mark=J.mark;S.pt=J.pt;if(opt.onDone)try{opt.onDone({ok:J.ok,value:ser(S.acts),why:J.why});}catch(e){}ui();draw();}
  /* 指 */
  function pos(e){var r=cv.getBoundingClientRect();return [(e.clientX-r.left)/sc,(e.clientY-r.top)/sc];}
  var dn=null,pid=null,moved=false,lastA=0;
  function onDown(e){if(S.done||dn)return;if(!g)fit();dn=pos(e);pid=e.pointerId;moved=false;pv=null;S.bad=null;try{cv.setPointerCapture(e.pointerId);}catch(x){}if(e.cancelable)e.preventDefault();if(S.tool==='r')RL.down(dn);
    if(S.tool==='c'&&S.needle&&S.cm==='a'&&S.r!=null){lastA=ang(S.needle,dn);pv={t:'arc',c:S.needle,r:S.r,a0:lastA,a1:lastA,cur:lastA};}draw();}
  function onMove(e){if(!dn||e.pointerId!==pid)return;if(e.cancelable)e.preventDefault();var p=pos(e);if(S.tool==='r'){RL.move(p);draw();return;}if(dist(p,dn)>7)moved=true;if(!moved)return;
    if(!S.needle){pv=null;}else if(S.cm==='o'){pv={t:'open',c:S.needle,p:p,r:dist(S.needle,p)};}
    else if(pv&&pv.t==='arc'){var a=ang(S.needle,p);pv.cur+=nd(a-lastA);lastA=a;if(pv.cur<pv.a0)pv.a0=pv.cur;if(pv.cur>pv.a1)pv.a1=pv.cur;if(pv.a1-pv.a0>Math.PI*2){pv.a1=pv.a0+Math.PI*2;}}
    draw();}
  function onUp(e){if(!dn)return;if(e&&e.pointerId!==undefined&&e.pointerId!==pid)return;var p=(e&&e.type!=='pointercancel'&&e.clientX!==undefined)?pos(e):dn,v=pv;dn=null;pid=null;pv=null;
    if(S.tool==='r'){if(e&&e.type==='pointercancel')RL.cancel();else RL.up(p);out();ui();draw();return;}
    if(!moved){var s=nearSpot(P,S,p,26);if(s)act({t:'needle',p:s.p.slice(),n:s.n||''});else say('図の点か、線が交わった所を押す。');draw();return;}
    if(!S.needle)say('先に、針を置く点を押す。');
    else if(v&&v.t==='open'){if(v.r<10)say('針の点から指を動かして、開きを決める。');else act({t:'open',r:v.r});}
    else if(v&&v.t==='arc'){if(v.a1-v.a0<0.12)say('弧が短い。もっと長くかく。');else act({t:'arc',c:v.c.slice(),r:v.r,a0:v.a0,a1:v.a1,cur:v.cur});}
    else if(S.cm==='n')say('針を置くときは、指を動かさずに点を押す。');
    draw();}
  cv.addEventListener('pointerdown',onDown);cv.addEventListener('pointermove',onMove);cv.addEventListener('pointerup',onUp);cv.addEventListener('pointercancel',onUp);
  ['touchstart','touchmove','touchend'].forEach(function(t){cv.addEventListener(t,function(e){if(e.cancelable&&(!e.touches||e.touches.length<2))e.preventDefault();},{passive:false});});
  cv.addEventListener('touchstart',function(e){if(e.touches&&e.touches.length>1){dn=null;pid=null;pv=null;RL.cancel();draw();}},{passive:false});   /* 2本目の指＝拡大の動き。かきかけは捨てる */
  cv.addEventListener('contextmenu',function(e){e.preventDefault();});
  RL.wire(el,rulFire,function(){return !S.done;});$('.skz-tc').onclick=function(){S.tool='c';RL.clear();out();say('');ui();draw();};$('.skz-tr').onclick=function(){S.tool='r';say('');ui();draw();};
  [].forEach.call(el.querySelectorAll('.skz-sub button[data-c]'),function(b){b.onclick=function(){if(S.done)return;var k=b.getAttribute('data-c');if(k!=='n'&&!S.needle){say('先に、針を置く点を押す。');return;}if(k==='a'&&S.r==null){S.cm='o';say('先に、開きを決める。');ui();return;}S.cm=k;say('');ui();draw();};});
  $('.skz-undo').onclick=undo;$('.skz-redo').onclick=function(){start('');out();};var fb=$('.skz-fin');if(fb)fb.onclick=check;
  var onRs=function(){if(!cv.isConnected){root.removeEventListener('resize',onRs);return;}fit();};root.addEventListener('resize',onRs);try{if(root.ResizeObserver){var _ro=new root.ResizeObserver(function(){if(!cv.isConnected){_ro.disconnect();return;}fit();});_ro.observe(cv.parentNode);}}catch(eRo){}   /* 2026-12-21 19:29 川上さん（解き直しの作図の画面が白いまま・写真）：幅0のときに置かれた画面は window の resize が来るまで描かれなかった。入れ物の大きさが変わったら描く */
  start(mode==='guide'?'':opt.value);fit();
  /* ［？ 使い方］：その問題で使わない作図で、指の動きを見せる。初めての1回は自動で開く（この端末に印を残す） */
  var hb=$('.skz-howb');function howOpen(){var w=$('.skz-hw');w.innerHTML='<div class="skz-howbox"><div class="hh"><span>作図の使い方</span><button type="button">とじる</button></div><div class="hwp"></div></div>';w.querySelector('.hh button').onclick=function(){w.innerHTML='';};howto(w.querySelector('.hwp'),sk);try{root.localStorage.setItem('ktSkzHow1','1');}catch(e){}}
  if(hb){hb.onclick=howOpen;var seen='1';try{seen=root.localStorage.getItem('ktSkzHow1');}catch(e){}if(!seen&&opt.howAuto!==false)howOpen();}if(root.requestAnimationFrame)root.requestAnimationFrame(function(){if(!g)fit();});
  return {value:vals,judge:function(){return judge(sk,vals());},reset:function(){start('');out();},state:function(){return S;},fit:fit};}

/* 紙に刷る図（もとの図だけ・かく画面と同じ置き方 340×300）。書き出しのときに作って、問題の skz に入れる（紙の解答欄に本物のコンパスと定規でかく＝川上さん 12-15 04:44） */
function svg(sk,o){o=o||{};var P=prob(sk);if(!P)return '';var r=function(x){return Math.round(x*10)/10;},h='',n;
  P.base.forEach(function(b){h+='<line x1="'+r(b.p[0])+'" y1="'+r(b.p[1])+'" x2="'+r(b.q[0])+'" y2="'+r(b.q[1])+'" stroke="'+(b.dash?'#888':'#111')+'" stroke-width="'+(b.thin?1.1:2)+'"'+(b.dash?' stroke-dasharray="4 4"':' stroke-linecap="round"')+'/>';});
  P.figs.forEach(function(f){var x0=f.c[0]+f.r*Math.cos(f.a0),y0=f.c[1]+f.r*Math.sin(f.a0),x1=f.c[0]+f.r*Math.cos(f.a1),y1=f.c[1]+f.r*Math.sin(f.a1),big=(f.a1-f.a0)>Math.PI?1:0;
    h+=(f.a1-f.a0>=Math.PI*2-0.02)?'<circle cx="'+r(f.c[0])+'" cy="'+r(f.c[1])+'" r="'+r(f.r)+'" fill="none" stroke="#111" stroke-width="2"/>':'<path d="M'+r(x0)+' '+r(y0)+' A'+r(f.r)+' '+r(f.r)+' 0 '+big+' 1 '+r(x1)+' '+r(y1)+'" fill="none" stroke="#111" stroke-width="2"/>';});
  for(n in P.pts){var p=P.pts[n],L=P.lab[n];if(L.dot)h+='<circle cx="'+r(p[0])+'" cy="'+r(p[1])+'" r="3.4" fill="#111"/>';
    if(L.t)h+='<text x="'+r(Math.max(12,Math.min(W-12,p[0]+L.off[0])))+'" y="'+r(Math.max(12,Math.min(H-12,p[1]+L.off[1]))+5)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#111">'+esc(L.t)+'</text>';}
  return '<svg class="'+(o.cls||'skzp')+'" viewBox="0 0 '+W+' '+H+'" width="'+(o.w||W)+'" height="'+r((o.w||W)*H/W)+'" role="img" aria-label="作図する図">'+h+'</svg>';}
/* ADD */
/* ==== 2026-12-15 モック：作図の再生（解説）・使い方・操作中のコンパスの絵・方眼に点を打つ（川上さん 10:25「AとB、推奨で見本見せて」） ==== */
/* コンパスの絵：針 N・鉛筆の先 Q。開きが小さいときは閉じた形。少し透かして、下の図が見えるようにする */
function drawCompass(g,N,Q,o){o=o||{};var r=dist(N,Q);if(r<6){Q=[N[0]+12,N[1]];r=12;}
  var L=Math.max(70,r/2+28,r*0.55+30),m=[(N[0]+Q[0])/2,(N[1]+Q[1])/2],u=unit2(N,Q),n=[u[1],-u[0]];if(n[1]>0)n=[-n[0],-n[1]];
  var h=Math.sqrt(Math.max(64,L*L-r*r/4)),J=[m[0]+n[0]*h,m[1]+n[1]*h];g.save();g.globalAlpha=o.alpha||0.9;g.setLineDash([]);g.lineCap='round';
  g.strokeStyle='#374151';g.lineWidth=4;g.beginPath();g.moveTo(J[0],J[1]);g.lineTo(N[0],N[1]);g.stroke();
  g.strokeStyle='#111827';g.lineWidth=1.6;var un=unit2(J,N);g.beginPath();g.moveTo(N[0]-un[0]*9,N[1]-un[1]*9);g.lineTo(N[0],N[1]);g.stroke();
  g.strokeStyle='#64748b';g.lineWidth=4;var uq=unit2(J,Q),Q2=[Q[0]-uq[0]*14,Q[1]-uq[1]*14];g.beginPath();g.moveTo(J[0],J[1]);g.lineTo(Q2[0],Q2[1]);g.stroke();
  g.strokeStyle='#f59e0b';g.lineWidth=5;g.beginPath();g.moveTo(Q2[0],Q2[1]);g.lineTo(Q[0]-uq[0]*4,Q[1]-uq[1]*4);g.stroke();g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.moveTo(Q[0]-uq[0]*4,Q[1]-uq[1]*4);g.lineTo(Q[0],Q[1]);g.stroke();
  g.fillStyle='#1f2937';g.beginPath();g.arc(J[0],J[1],6,0,7);g.fill();g.strokeStyle='#1f2937';g.lineWidth=5;g.beginPath();g.moveTo(J[0],J[1]);g.lineTo(J[0]+n[0]*14,J[1]+n[1]*14);g.stroke();
  if(o.drop){g.globalAlpha=Math.max(0,1-o.drop);g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.arc(N[0],N[1],8+o.drop*14,0,7);g.stroke();}
  g.restore();}
/* 定規の絵：線 p→q にそって、少し下に半透明の定規 */
function drawRuler(g,p,q,o){o=o||{};var d=dist(p,q);if(d<4)return;var u=unit2(p,q),n=[-u[1],u[0]];n=o.n||rulN(p,q);var e=ext(p,q,24),a=e[0],b=e[1],w=22;
  g.save();g.globalAlpha=o.alpha==null?0.85:o.alpha;g.fillStyle='rgba(219,234,254,.75)';g.strokeStyle='#60a5fa';g.lineWidth=1.2;g.setLineDash([]);
  g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(b[0]+n[0]*w,b[1]+n[1]*w);g.lineTo(a[0]+n[0]*w,a[1]+n[1]*w);g.closePath();g.fill();g.stroke();
  var L=dist(a,b);g.strokeStyle='#3b82f6';for(var s=6,i=0;s<L;s+=8,i++){var t=[a[0]+u[0]*s,a[1]+u[1]*s],k=i%5===0?8:4;g.beginPath();g.moveTo(t[0],t[1]);g.lineTo(t[0]+n[0]*k,t[1]+n[1]*k);g.stroke();}g.restore();}
/* 指の絵（使い方の実演）：川上さんの手の絵（12-15 11:00「この指を使って」）。指先＝p。押すときは青い輪 */
var FINGER=null;try{FINGER=new root.Image();FINGER.src='data:image/png;base64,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';}catch(e){}
function drawFinger(g,p,down){g.save();if(down){g.fillStyle='rgba(0,90,255,.2)';g.beginPath();g.arc(p[0],p[1],16,0,7);g.fill();g.strokeStyle='rgba(0,90,255,.6)';g.lineWidth=2;g.beginPath();g.arc(p[0],p[1],10,0,7);g.stroke();}
  if(FINGER&&FINGER.complete&&FINGER.naturalWidth){var h=80,w=h*FINGER.naturalWidth/FINGER.naturalHeight;g.drawImage(FINGER,p[0]-w*0.368,p[1]-1,w,h);}g.restore();}
/* ---- 再生の部品（解説・使い方で同じものを使う）：ops＝[{d:長さms, cap:字, f:function(g,K,t 0..1)}]・base(g,K)＝下の図・done(g,K,i)＝i 手目まで終わった絵 ---- */
var PCSS='.skp{margin:6px 0}'
+'.skp-cv{position:relative;width:100%;margin:0 auto;max-width:min(520px,max(200px,calc((100vh - 460px) * 340 / 300)));max-width:min(520px,max(200px,calc((100dvh - 460px) * 340 / 300)));aspect-ratio:340/300;border:1px solid #d1d5db;border-radius:10px;background:#fff;overflow:hidden}.skp-cv canvas{position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none!important;border:0!important;margin:0!important;border-radius:0!important}'

+'.skp-bub{position:relative;background:#fff;border:2px solid #111827;border-radius:14px;padding:5px 10px;font-size:14.5px;line-height:1.6;color:#111827;box-shadow:0 2px 8px rgba(0,0,0,.12);pointer-events:none}'
+'.skp-bubw{min-height:calc(14.5px*1.6*2 + 14px);margin-bottom:10px;display:flex;align-items:flex-end}.skp-bubw .skp-bub{flex:1}'
+'.skp-bub::before,.skp-bub::after{content:"";position:absolute;left:var(--tx,50%);width:0;height:0;border:9px solid transparent;transform:translateX(-50%)}.skp-bub.nt::before,.skp-bub.nt::after{display:none}'+'.skp-bub.tp::before{top:100%;border-top-color:#111827;border-bottom:0}.skp-bub.tp::after{top:100%;margin-top:-3px;border-top-color:#fff;border-bottom:0}.skp-bub.bt::before{bottom:100%;border-bottom-color:#111827;border-top:0}.skp-bub.bt::after{bottom:100%;margin-bottom:-3px;border-bottom-color:#fff;border-top:0}'
+'.skp-bub .tg{display:inline-block;font-size:12px;font-weight:700;color:#005AFF;margin-right:6px}'
+'.skp-bub .kc{background-image:linear-gradient(#caa24a,#caa24a);background-repeat:no-repeat;background-position:left 100%;background-size:0% 3px;transition:background-size .12s linear}.skp-bub .kc.on{background-size:100% 3px}'
+'.skp-bar{display:flex;gap:6px;margin-top:6px;align-items:center}.skp-bar button{padding:8px 10px;border:1px solid #d1d5db;background:#fff;border-radius:10px;font-size:14px;cursor:pointer;color:#111827;white-space:nowrap}.skp-bar button.go{flex:1;background:#111827;color:#fff;border-color:#111827;font-weight:700}'
+'.skp-plan{margin:0 0 8px;padding:8px 10px 8px 12px;border:1px solid #e5e7eb;border-radius:12px;background:#f9fafb;font-size:14px;line-height:1.55}.skp-plan .ph{font-size:13px;color:#374151;margin-bottom:4px}.skp-plan ol{margin:0;padding-left:1.4em}.skp-plan ol.wm{list-style:none;padding-left:0}.skp-plan li{padding:2px 4px;border-radius:6px;color:#6b7280}.skp-plan li.now{background:#eff6ff;color:#111827;font-weight:700;box-shadow:inset 3px 0 0 #005AFF}.skp-plan li.ok{color:#111827}'
+'.skp-plan li .sw{display:inline-block;width:22px;height:0;vertical-align:middle;margin-right:6px}'
+'.skp-seek{padding:9px 7px;margin-top:2px;cursor:pointer;touch-action:none}.skp-seek .sktr{position:relative;height:6px;border-radius:3px;background:var(--line,#e5e7eb)}.skp-seek .fl{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:3px;background:var(--accent,#005AFF)}.skp-seek .fl::after{content:"";position:absolute;right:-7px;top:50%;width:14px;height:14px;margin-top:-7px;border-radius:50%;background:var(--accent,#005AFF);box-shadow:0 0 0 2px #fff}'
+'@media (orientation:landscape) and (min-width:700px) and (max-height:900px){.skp{display:grid;grid-template-columns:min(60%,min(520px,max(240px,calc((100vh - 250px) * 340 / 300)))) minmax(0,1fr);grid-template-columns:min(60%,min(520px,max(240px,calc((100dvh - 250px) * 340 / 300)))) minmax(0,1fr);column-gap:14px;grid-template-rows:auto auto auto auto 1fr}.skp>*{grid-column:2}.skp>.skp-cv{grid-column:1;grid-row:1/6;max-width:none;align-self:start}.skp>.skp-plan{grid-row:1}.skp>.skp-bubw{grid-row:2;min-height:calc(14.5px*1.6*4 + 14px);align-items:flex-start}.skp>.skp-seek{grid-row:3}.skp>.skp-bar{grid-row:4;flex-wrap:wrap}.skp-bar button,.skp-bar button.go{flex:1 1 40%}.skp-bub::before,.skp-bub::after{display:none}}';
function pcss(el){var d=root.document,r=el.getRootNode?el.getRootNode():d,host=(r&&r!==d&&r.appendChild)?r:d.head;if(host.querySelector('style[data-skp]'))return;var s=d.createElement('style');s.setAttribute('data-skp','1');s.textContent=PCSS;host.appendChild(s);}
/* 説明は図の上の吹き出し。字は解説のなぞりと同じ（1字 120 ミリ秒・金の下線）。なぞり終わってから図が動く */
var TRACE_MS=120;
/* 2026-12-21 19:46 川上さん「作図とその操作となにやってるなの吹き出しが1画面に入らない」（iPad 縦の写真）：図の大きさを画面の高さから決める（図のほかの部分＝かく画面 357px・再生 309px を 12-21 に測った。上の見出しと合わせて、かく画面は高さ−490px・再生は高さ−460px。いちばん小さくて 200px）。 */
/* 2026-12-21 19:2x 川上さん「すべて直して」（大浦明志さんの知らせ No.1641〜1648：中1 平面図形① A教室 問題6 の作図）：再生の帯の class を tr→sktr。toku_app.js の tbind が ph.querySelectorAll('.tr') で解説の行を集めるので、作図の再生の帯も拾って .trh が無くて止まり、解説が開けなくなっていた（No.1644 のエラー）。あわせて再生のボタンを「前の手順」「次の手順」に（問題の［次へ］と取りちがえないため） */
function player(el,spec,opt){opt=opt||{};pcss(el);var ops=spec.ops,i=opt.start==null?ops.length:opt.start,el0=0,run=false,one=false,last=0,raf=null,g,K,cv,kcs=[],bi=-2;
  var PL=spec.plan&&spec.plan.items&&spec.plan.items.length?spec.plan:null;
  el.innerHTML='<div class="skp">'+(PL?'<div class="skp-plan">'+(PL.head?'<div class="ph">'+esc(PL.head)+'</div>':'')+'<ol'+(PL.mark?' class="wm"':'')+'>'+PL.items.map(function(x,j){var c=PL.cols&&PL.cols[j];return '<li>'+(c?'<i class="sw" style="border-top:3px '+(c[1]?'dashed':'solid')+' '+c[0]+'"></i>':'')+esc(x)+'</li>';}).join('')+'</ol></div>':'')+'<div class="skp-bubw"><div class="skp-bub"></div></div><div class="skp-cv"><canvas></canvas></div><div class="skp-seek" role="slider" aria-label="再生の位置"><div class="sktr"><div class="fl"></div></div></div>'
   +'<div class="skp-bar"><button type="button" class="b0">⏮ 最初から</button><button type="button" class="bp">◀ 前の手順</button><button type="button" class="go">▶ 再生</button><button type="button" class="bn">次の手順 ▶</button></div></div>';
  var $=function(q){return el.querySelector(q);};cv=$('canvas');
  function tx(k){return k<ops.length?ops[k].cap.length*TRACE_MS+450:0;}
  function fit(){var w=cv.parentNode.getBoundingClientRect().width;if(!w)return;g=cvFit(cv,w);K=pen(g);pickBand();paint();}
  /* 吹き出しは、できあがりの図で線が少ない側（上か下）に置く。図をかくした所が無いように */
  /* 2026-12-16 21:10 川上さん C推奨＝吹き出しは図の外（図のすぐ上）に出す。図にかからないので、置く側を選ばない（しっぽは下向き＝図の中の動いている所を指す） */
  var band='top';function pickBand(){band='top';bi=-2;return;try{var c=root.document.createElement('canvas'),q=cvFit(c,W),Q=pen(q);q.fillStyle='#fff';q.fillRect(0,0,W,H);spec.base(q,Q);spec.done(q,Q,ops.length);var dpr=c.width/W,hb=Math.round(H*0.24*dpr),f=function(y){var d=q.getImageData(0,y,c.width,hb).data,n=0;for(var k=0;k<d.length;k+=16)if(d[k]<200||d[k+1]<200)n++;return n;};band=f(0)<=f(c.height-hb)?'top':'bottom';}catch(e){band='top';}bi=-2;}
  function bub(t){var b=$('.skp-bub'),c=i>=ops.length?{tag:(spec.end||[''])[0],cap:(spec.end||['',''])[1]}:ops[i],top=band==='top';
    if(bi!==i){bi=i;b.innerHTML=(c.tag?'<span class="tg">'+esc(c.tag)+'</span>':'')+[].map.call(c.cap,function(ch){return '<span class="kc">'+esc(ch)+'</span>';}).join('');kcs=b.querySelectorAll('.kc');b.style.top='';b.style.bottom='';}
    /* しっぽ：いま動いている所（指先・コンパス・定規）の横の位置を向く。指す所が無いときは、しっぽなし */
    var x=null;if(i<ops.length){if(c.fp)x=c.fp(Math.max(0,Math.min(1,t||0))).p[0];else if(c.at)x=c.at[0];}
    b.className='skp-bub '+(x==null?'nt':top?'tp':'bt');b.style.display=c.cap?'':'none';if(x!=null)b.style.setProperty('--tx',Math.max(8,Math.min(92,x/W*100))+'%');
    var n=i>=ops.length||(!run&&el0===0&&!one)?kcs.length:Math.floor(el0/TRACE_MS);[].forEach.call(kcs,function(q,j){if(j<n)q.classList.add('on');else q.classList.remove('on');});}
  function plan(){if(!PL)return;var cur=i>=ops.length?PL.items.length:(ops[i].pi==null?-1:ops[i].pi);[].forEach.call(el.querySelectorAll('.skp-plan li'),function(x,j){x.className=i>=ops.length?'ok':j===cur?'now':j<cur?'ok':'';});}
  function cap(){plan();var fr=ops.length?(i>=ops.length?1:(i+Math.max(0,Math.min(1,(el0-tx(i))/ops[i].d)))/ops.length):1;$('.skp-seek .fl').style.width=(fr*100)+'%';$('.go').textContent=run&&!one?'⏸ 止める':(i>=ops.length?'▶ もう一度':'▶ 再生');}
  function paint(){if(!g)return;g.clearRect(0,0,W,H);spec.base(g,K);spec.done(g,K,i);var t=0;if(i<ops.length){t=Math.max(0,el0-tx(i))/ops[i].d;ops[i].f(g,K,Math.min(1,t));}bub(t);cap();}
  function tick(now){if(!run)return;var dt=Math.min(80,now-last);last=now;el0+=dt;if(el0>=tx(i)+ops[i].d){el0=0;i++;if(i>=ops.length||one){run=false;one=false;}}paint();if(run)raf=root.requestAnimationFrame(tick);}
  function go(){run=true;last=root.performance.now();raf=root.requestAnimationFrame(tick);cap();}
  function play(){if(i>=ops.length){i=0;el0=0;}one=false;go();}
  function stop(){run=false;one=false;if(raf)root.cancelAnimationFrame(raf);paint();}
  $('.go').onclick=function(){if(run&&!one)stop();else play();};
  /* 2026-12-16 21:10 川上さん「シークバーはあったほうがいい」：押す・指でずらすと、その手の始めへ（青＝進み具合の色 --accent） */
  (function(){var sb=$('.skp-seek'),dn=false;function at(ev){var r=sb.getBoundingClientRect(),f=Math.max(0,Math.min(1,(ev.clientX-r.left)/(r.width||1)));stop();i=Math.round(f*ops.length);el0=0;paint();}
    sb.addEventListener('pointerdown',function(ev){dn=true;try{sb.setPointerCapture(ev.pointerId);}catch(e){}at(ev);});sb.addEventListener('pointermove',function(ev){if(dn)at(ev);});sb.addEventListener('pointerup',function(){dn=false;});sb.addEventListener('pointercancel',function(){dn=false;});})();
  $('.b0').onclick=function(){stop();i=0;el0=0;paint();};
  $('.bp').onclick=function(){stop();if(el0===0)i=Math.max(0,i-1);el0=0;one=true;go();};
  $('.bn').onclick=function(){stop();if(el0>0||i>=ops.length){}else{}if(el0>0){i++;el0=0;}if(i>=ops.length){paint();return;}one=true;go();};
  var onRs=function(){if(!cv.isConnected){root.removeEventListener('resize',onRs);return;}bi=-2;fit();};root.addEventListener('resize',onRs);try{if(root.ResizeObserver){var _ro=new root.ResizeObserver(function(){if(!cv.isConnected){_ro.disconnect();return;}fit();});_ro.observe(cv.parentNode);}}catch(eRo){}   /* 2026-12-21 19:29 川上さん（解き直しの作図の画面が白いまま・写真）：幅0のときに置かれた画面は window の resize が来るまで描かれなかった。入れ物の大きさが変わったら描く */
  fit();if(root.requestAnimationFrame)root.requestAnimationFrame(function(){bi=-2;fit();if(opt.auto)play();});
  return {play:play,stop:stop};}

/* 正しい作図を、コンパスと定規の動きの手順にする（解説の［再生］） */
function nameAt(P,p){var n;for(n in P.pts)if(P.lab[n].dot&&P.lab[n].t&&dist(P.pts[n],p)<3)return '点 '+P.lab[n].t;return '交わった所';}
/* 手順の表：その作図で何をするかを、図の上に番号つきで出す（川上さん 11:08「手順をやるべき」「90°・60°・45° の組み合わせだと分かるように」） */
function degOf(P,g){var O=P.pts[g.k==='perp'?g.p:g.o];return Math.round(Math.abs(nd(ang(O,g.line[1])-ang(O,P.angRef)))*180/Math.PI);}
function wSteps(w){if(!w||!w.length)return null;var o=[],fin=null,on=false;w.forEach(function(l){if(typeof l!=='string')return;var t=l.replace(/<[^>]+>/g,'').replace(/^[>|!]+/,'').trim();if(/^[❶❷❸❹❺❻]/.test(t)){o.push(t);on=true;}else if(on&&!fin&&(/^最後に/.test(t)||/^∠.*＝/.test(t)))fin=t;});if(!o.length)return null;if(fin)o.push(fin);return o;}
function planOf(P,w){var gs=P.goals,ws=wSteps(w);
  if(P.combo){var o=[],dg=gs.map(function(g){return degOf(P,g);}),gl=gs[gs.length-1],nm='∠'+(gl.lab||'A')+gl.o+'B';
    gs.forEach(function(g,i){if(g.k==='perp')o.push('垂線をひいて、90° をつくる');else if(g.k==='a60')o.push(dg[i]===60?'正三角形をかいて、60° をつくる':'直線の反対側に正三角形をかいて 60° をつくる（OB からは '+dg[i]+'°）');
      else{var a=/^_X/.test(g.a)?dg[gs.findIndex(function(h){return '_X'+h.id===g.a;})]:0,b=/^_X/.test(g.b)?dg[gs.findIndex(function(h){return '_X'+h.id===g.b;})]:0,lo=Math.min(a,b),hi=Math.max(a,b),hf=(hi-lo)/2;
        o.push((lo?lo+'° と '+hi+'° の間の '+(hi-lo)+'° を':hi+'° を')+'二等分して、'+hf+'° をつくる');o.push(lo?lo+'° ＋ '+hf+'° ＝ '+P.angT+'°。これが '+nm:'できた半直線 '+gl.o+(gl.lab||'A')+' で、'+nm+'＝'+P.angT+'°');}});
    return {head:'作図でつくれる角は、90°（垂線）・60°（正三角形）と、それを二等分した 45°・30°・15°。'+P.angT+'° は、この組み合わせでつくる。',items:ws||o,mark:!!ws};}
  return {head:'',items:ws||P.kai.slice(),mark:!!ws||/^❶/.test(P.kai[0]||'')};}
function planIdx(P,s,cnt){var g=P.goals[s.g];if(P.goals.length>1)return s.g;if(s.t==='line')return g.k==='bis'?1:g.k==='ln'?0:2;return g.k==='bis'?0:cnt===0?0:1;}
/* 2026-12-16 重なりア：角の大きさの字（90°・60°・120°）を、弧や線にかからない所に置く。線にそって 70〜160px・左右 14〜22px の所から、いちばん空いている所（同じくらいなら前の置き場 118px に近い所） */
function degLab(M,P,O,u){var best=null,bv=-1,nv=[-u[1],u[0]];
  function clr(c){var v=99;M.seq.forEach(function(e){var d;if(e.t==='arc'){var a=e.a;d=has(a,ang(a.c,c),0)?Math.abs(dist(c,a.c)-a.r):Math.min(dist(c,[a.c[0]+a.r*Math.cos(a.a0),a.c[1]+a.r*Math.sin(a.a0)]),dist(c,[a.c[0]+a.r*Math.cos(a.a1),a.c[1]+a.r*Math.sin(a.a1)]));}else d=dSeg(c,e.l[0],e.l[1]);v=Math.min(v,d);});P.base.forEach(function(b){v=Math.min(v,dSeg(c,b.p,b.q));});return v;}
  for(var t=70;t<=160;t+=6)[-22,-18,-14,14,18,22].forEach(function(sd){var c=[O[0]+u[0]*t+nv[0]*sd,O[1]+u[1]*t+nv[1]*sd];if(c[0]<16||c[0]>W-16||c[1]<12||c[1]>H-10)return;var v=Math.min(clr(c),clr([c[0]-9,c[1]]),clr([c[0]+9,c[1]]),clr([c[0],c[1]-5]),clr([c[0],c[1]+5]))*1-Math.abs(t-118)*0.02;if(v>bv){bv=v;best=c;}});
  return best||[Math.max(16,Math.min(W-16,O[0]+u[0]*118+(u[0]>=0?16:-16))),Math.max(12,O[1]+u[1]*118)];}
function kaiOps(P,w){var M=modelOf(P),ops=[],multi=P.goals.length>1,cn=null,cr=null,ca=-Math.PI/3,cg=-1,DONE=[],PL=planOf(P,w),AC={},SS=(P.sk.steps||[]).filter(function(z){return z.k!=='meet';}),DEFC=SS.length>1&&SS.every(function(z){return !z.col;}),gc=function(gi){var z=SS[gi]||{};if(DEFC)return ['#005AFF','#03AF7A','#111827'][gi]||'#111827';return z.col||(multi?'#111827':GRAY);},gd=function(gi){var z=SS[gi]||{};if(DEFC)return gi===1?[6,4]:null;return z.dash?[6,4]:null;},jc=function(gi){var c=gc(gi);if(!multi||!c||!/^#[0-9a-f]{6}$/i.test(c))return JOINC;return 'rgba('+parseInt(c.slice(1,3),16)+','+parseInt(c.slice(3,5),16)+','+parseInt(c.slice(5,7),16)+',.55)';};
  M.seq.forEach(function(s,si){var head='',pi=planIdx(P,s,AC[s.g]||0);if(s.t==='arc')AC[s.g]=(AC[s.g]||0)+1;var n0=ops.length;
    if(s.g!==cg&&multi){cg=s.g;}
    if(s.t==='arc'){var a=s.a,N0=cn||[a.c[0]-40,a.c[1]-30],R0=cr||10,A0=ca,nm=nameAt(P,a.c),same=cr!=null&&Math.abs(cr-a.r)<0.8;
      ops.push({k:'n',nm:nm,fp:function(t){var e=t*t*(3-2*t);return {p:[N0[0]+(a.c[0]-N0[0])*e,N0[1]+(a.c[1]-N0[1])*e],down:t>0.75};},at:a.c,tag:head,cap:nm+'に針を置く。',d:650,f:function(g,K,t){var e=t*t*(3-2*t),N=[N0[0]+(a.c[0]-N0[0])*e,N0[1]+(a.c[1]-N0[1])*e];drawCompass(g,N,[N[0]+R0*Math.cos(A0),N[1]+R0*Math.sin(A0)],{drop:t>0.85?(t-0.85)/0.15:0});}});
      if(!same)ops.push({k:'o',re:cr!=null,fp:function(t){var e=t*t*(3-2*t),r=R0+(a.r-R0)*e,an=A0+nd(a.a0-A0)*e;return {p:[a.c[0]+r*Math.cos(an),a.c[1]+r*Math.sin(an)],down:t<0.95};},at:a.c,tag:head,cap:'開きを決める。',d:650,f:function(g,K,t){var e=t*t*(3-2*t),r=R0+(a.r-R0)*e,an=A0+nd(a.a0-A0)*e;K.l(a.c,[a.c[0]+r*Math.cos(an),a.c[1]+r*Math.sin(an)],'rgba(0,90,255,.45)',1.4,[3,5]);drawCompass(g,a.c,[a.c[0]+r*Math.cos(an),a.c[1]+r*Math.sin(an)]);}});
      var nb=M.seq.filter(function(z){return z.t==='arc'&&z.g===s.g;}).length,rb=P.goals[s.g].k!=='bis'?'':AC[s.g]===1?(nb>2?'弧をかく。ラグビーボールの両はしだけをかく。':'弧をかく。これがラグビーボールの片側。'):AC[s.g]===nb?(nb>2?'弧をかく。これでラグビーボールの両はしができる。':'弧をかいて、ラグビーボールの形を作る。'):'';   /* rb＝垂直二等分線の再生の字。2本使う問題は弧を交わる所だけ短くかく（弧4本）ので「両はし」 */ops.push({k:'a',same:same,rb:rb,fp:function(t){var an=a.a0+(a.a1-a.a0)*t;return {p:[a.c[0]+a.r*Math.cos(an),a.c[1]+a.r*Math.sin(an)],down:t<0.97};},at:[a.c[0]+a.r*Math.cos((a.a0+a.a1)/2),a.c[1]+a.r*Math.sin((a.a0+a.a1)/2)],tag:head,cap:rb?(same?'開きは変えずに':'')+(same&&rb.indexOf('弧をかく。')===0?'、':'')+rb:same?'開きは変えずに、弧をかく。':'弧をかく。',d:950,f:function(g,K,t){var an=a.a0+(a.a1-a.a0)*t;K.a({c:a.c,r:a.r,a0:a.a0,a1:an},gc(s.g)===GRAY?INK:gc(s.g),2.6,gd(s.g));drawCompass(g,a.c,[a.c[0]+a.r*Math.cos(an),a.c[1]+a.r*Math.sin(an)]);}});
      cn=a.c;cr=a.r;ca=a.a1;DONE.push({t:'arc',a:a,g:s.g,k:ops.length});for(var q=n0;q<ops.length;q++)ops[q].pi=pi;}
    else if(s.t==='seg'){var J=s.l,jn=nameAt(P,J[0])+'と'+nameAt(P,J[1]);ops.push({k:'l',fp:function(t){var e=Math.max(0,(t-0.25)/0.75);return {p:[J[0][0]+(J[1][0]-J[0][0])*e,J[0][1]+(J[1][1]-J[0][1])*e],down:t>0.22&&t<0.97};},at:[(J[0][0]+J[1][0])/2,(J[0][1]+J[1][1])/2],tag:head,cap:jn+'を結ぶ。',d:850,f:function(g,K,t){drawRuler(g,J[0],J[1],{alpha:Math.min(1,t*3)*0.85});if(t>0.25){var e=(t-0.25)/0.75,q=[J[0][0]+(J[1][0]-J[0][0])*e,J[0][1]+(J[1][1]-J[0][1])*e];K.l(J[0],q,jc(s.g),1.8,[4,4]);K.d(q,3,'#111');}}});
      DONE.push({t:'seg',l:J,g:s.g,k:ops.length});ops[ops.length-1].pi=pi;cn=null;}
    else{var L=s.l,ans=s.ans;ops.push({k:'l',fp:function(t){var e=Math.max(0,(t-0.25)/0.75);return {p:[L[0][0]+(L[1][0]-L[0][0])*e,L[0][1]+(L[1][1]-L[0][1])*e],down:t>0.22&&t<0.97};},at:[(L[0][0]+L[1][0])/2,(L[0][1]+L[1][1])/2],tag:head,cap:ans?'定規で、答えの直線をひく。':'定規で、直線をひく。',d:950,f:function(g,K,t){drawRuler(g,L[0],L[1],{alpha:Math.min(1,t*3)*0.85});if(t>0.25){var e=(t-0.25)/0.75,q=[L[0][0]+(L[1][0]-L[0][0])*e,L[0][1]+(L[1][1]-L[0][1])*e];K.l(L[0],q,ans?SHU:(gc(s.g)===GRAY?INK:gc(s.g)),ans?4.2:2.4,ans?null:gd(s.g));K.d(q,3,'#111');}}});
      DONE.push({t:'line',l:L,ans:ans,g:s.g,k:ops.length});ops[ops.length-1].pi=pi;cn=null;}});
  /* 2026-12-16 21:02 川上さん「青と緑が1と2のどちらの二等分線かわかりづらい」→ 手順の表の各行の頭に、その作図の色の線（点線なら点線）を出す。2点を結ぶ点線もその作図の色にする */
  if(multi&&P.goals.length>1&&PL.items.length>=P.goals.length&&!PL.mark){PL=Object.assign({},PL,{cols:P.goals.map(function(g,gi){return [gc(gi),!!gd(gi)];})});}
  else if(P.lnFirst&&PL.items.length===4){var c0=[gc(0),!!gd(0)],c1=[gc(1),!!gd(1)];PL=Object.assign({},PL,{cols:[c0,c1,c1,null]});}
  return {plan:PL,ops:ops,end:['できあがり',PL.items[PL.items.length-1]||''],base:function(g,K){drawBase(P,K);},
    done:function(g,K,i){DONE.forEach(function(x){if(x.k>i)return;if(x.t==='seg'){K.l(x.l[0],x.l[1],jc(x.g),1.5,[4,4]);return;}if(x.t==='arc')K.a(x.a,gc(x.g),1.7,gd(x.g));else{K.l(x.l[0],x.l[1],x.ans?SHU:gc(x.g),x.ans?4.2:1.9,x.ans?null:gd(x.g));if(P.combo){var gg=P.goals[x.g],O=P.pts[gg.k==='perp'?gg.p:gg.o],d=degOf(P,gg),u=unit2(O,gg.line[1]);
          if(x.ans){var t0=ang(O,P.angRef),t1=ang(O,gg.line[1]),dd=nd(t1-t0);K.a({c:O,r:26,a0:Math.min(t0,t0+dd),a1:Math.max(t0,t0+dd)},SHU,2);var tm=t0+dd/2;K.t(d+'°',O[0]+42*Math.cos(tm),O[1]+42*Math.sin(tm),15,SHU);}
          else{var q=degLab(M,P,O,u);K.t(d+'°',q[0],q[1],13,'#374151');}}}});drawLabels(P,K,i>=ops.length?M.pt:null,SHU);if(i>=ops.length&&M.lab)K.t(M.lab[1],Math.max(12,Math.min(W-12,M.lab[0][0])),Math.max(12,Math.min(H-12,M.lab[0][1])),15,SHU);}};}
function kaiPlay(el,sk,o){var P=prob(sk);if(!P)return null;return player(el,kaiOps(P,(o||{}).w),o);}

/* ---- 使い方：本物の作図（直線上の点 A を通る垂線）で、指の動きと画面のボタンを見せる（川上さん 10:42「点Aの垂線を引くとかの作図の方がいい」） ---- */
var HOW_SK={pts:[["L1",-3.2,0,{dot:false,lab:""}],["A",0,0],["L2",3.2,0,{dot:false,lab:"ℓ"}]],lines:[["L1","L2"]],steps:[{k:'pon',p:'A',l:['L1','L2'],id:'1'}]};
/* 使い方で見せる作図は、その問題で使わない作図にする（解き方の1手目が見えないように）。全部使う問題は、しかたない＝垂線（川上さん 11:12「なるべく被らない」） */
var HOW_ALL=[{k:'perp',sk:HOW_SK,t:'直線 ℓ 上の点 A を通る垂線'},
  {k:'bis',sk:{pts:[["A",-2,-0.4],["B",2,0.4]],segs:[["A","B"]],steps:[{k:'bis',a:'A',b:'B',id:'1'}]},t:'線分 AB の垂直二等分線'},
  {k:'abis',sk:{pts:[["O",-1.6,-1.2],["X",1.8,1.6,{dot:false,lab:"X"}],["Y",2.2,-1.2,{dot:false,lab:"Y"}]],rays:[["O","X"],["O","Y"]],steps:[{k:'abis',o:'O',a:'X',b:'Y',id:'1'}]},t:'∠XOY の二等分線'}];
function howPick(sk){var P=sk&&prob(sk),use={};if(P)P.goals.forEach(function(g){use[g.k]=1;});for(var i=0;i<HOW_ALL.length;i++)if(!use[HOW_ALL[i].k])return HOW_ALL[i];return HOW_ALL[0];}
function howto(el,qsk){css(el);var HP=howPick(qsk),P=prob(HP.sk),K0=kaiOps(P),HS={acts:modelOf(P).arcs.map(function(a){return Object.assign({t:'arc'},a);})},ops=[],CN=[0],nN=0,nA=0,nL=0,tool='c';
  el.innerHTML='<style>.skz-how .skz-tools,.skz-how .skz-sub,.skz-how>.skz-row{pointer-events:none}.skz-how>.skz-row{opacity:.55;transform:scale(.92);margin-top:4px}</style><div class="skz free skz-how"><div class="skz-tools"><button type="button" class="skz-tc">'+IC_C+'コンパス</button><button type="button" class="skz-tr">'+IC_R+'定規</button></div>'
   +'<div class="skz-sub"><button type="button" data-c="n">針を置く</button><span class="ar">▶</span><button type="button" data-c="o">開きを決める</button><span class="ar">▶</span><button type="button" data-c="a">弧をかく</button></div>'+RUL_SUB+'<div class="skz-howp"></div>'
   +'<div class="skz-row"><button type="button">← 1つ戻す</button><button type="button">最初から</button><button type="button" class="go">できた</button></div></div>';
  ops.push({cap:'例：'+HP.t+'。［コンパス］から。',d:600,ui:{tool:'c',cm:'n',hl:'tc'},f:function(){}});CN.push(0);
  K0.ops.forEach(function(o){var c,ui;
    if(o.k==='n'){nN++;c=o.nm+'を押して、針を置く。';ui={tool:'c',cm:'n'};}
    else if(o.k==='o'){c=o.re?'［開きを決める］で、開きを変える。':'指を動かして、開きを決める。';ui={tool:'c',cm:'o',hl:o.re?'sub':''};}
    else if(o.k==='a'){nA++;c=o.rb?(o.same?'同じ開きで':'指を回して、')+o.rb:o.same?'同じ開きで、弧をかく。':'指を回して、弧をかく。';ui={tool:'c',cm:'a'};}
    else{nL++;var e0=o.fp(0).p,e1=o.fp(1).p,L0=dist(e0,e1),on=spots(P,HS).filter(function(x){return lnD(x.p,[e0,e1])<1.5&&dist(x.p,e0)<=L0+1&&dist(x.p,e1)<=L0+1;}).map(function(x){return x.p;}).sort(function(x,y){return dist(x,e0)-dist(y,e0);});
      var a0=on[0]||e0,b0=on[on.length-1]||e1,rv={p:e0,q:e1,on:[a0,b0],n:rulN(e0,e1)};
      ops.push({pi:o.pi,at:o.at,cap:'［定規］で、通したい2つの点を順に押す。',ui:{tool:'r',rs:'p',hl:'tr'},d:2400,f:function(g,K,t){if(t>0.62)rulDraw(g,K,rv,{knob:t>0.75});else if(t>0.2){g.strokeStyle='#111827';g.lineWidth=2.5;g.beginPath();g.arc(a0[0],a0[1],8,0,7);g.stroke();}var k=Math.max(0,Math.min(1,(t-0.3)/0.25));if(t<0.75)drawFinger(g,[a0[0]+(b0[0]-a0[0])*k,a0[1]+(b0[1]-a0[1])*k],(t>0.12&&t<0.26)||(t>0.56&&t<0.7));}});CN.push(CN[CN.length-1]);
      ops.push({pi:o.pi,at:o.at,cap:'定規を持って動かせる。合ったら［線を引く］。',ui:{tool:'r',rs:'l',hl:'rs'},d:Math.max(o.d*1.6,1300),f:function(g,K,t){o.f(g,K,t);}});CN.push(CN[CN.length-1]+1);return;}
    ops.push({pi:o.pi,at:o.at,fp:o.fp,cap:c,ui:ui,d:Math.max(o.d*1.6,1300),f:function(g,K,t){o.f(g,K,t);var F=o.fp(t);drawFinger(g,F.p,F.down);}});CN.push(CN[CN.length-1]+1);});
  ops.push({cap:'まちがえたら［1つ戻す］。かけたら［できた］。',d:600,ui:{tool:'r',hl:'row'},f:function(){}});
  var $=function(q){return el.querySelector(q);};
  function ui(i){var u=(ops[Math.min(i,ops.length-1)]||{}).ui||{};$('.skz-tc').className='skz-tc'+(u.tool==='c'?' on':'');$('.skz-tr').className='skz-tr'+(u.tool==='r'?' on':'');
    [].forEach.call(el.querySelectorAll('.skz-sub'),function(x){x.style.display=(x.className.indexOf('skz-rs')>=0)===(u.tool==='r')?'':'none';});[].forEach.call(el.querySelectorAll('.skz-sub button'),function(b){var k=b.getAttribute('data-c'),r=b.getAttribute('data-r');b.className=(k&&u.cm===k)?'on':(r&&u.rs===r)?(r==='l'?'go':'on'):'';});
    var hl=function(q,on){var x=el.querySelector(q);if(x)x.style.outline=on?'3px solid #f59e0b':'';};hl('.skz-tc',u.hl==='tc');hl('.skz-tr',u.hl==='tr');hl('.skz-sub',u.hl==='sub');hl('.skz-rs [data-r=l]',u.hl==='rs');hl('.skz-row',u.hl==='row');}
  var spec={plan:K0.plan,ops:ops,end:['','まちがえたら［1つ戻す］。かけたら［できた］。'],base:K0.base,done:function(g,K,i){K0.done(g,K,CN[Math.min(i,CN.length-1)]);ui(i);}};
  return player($('.skz-howp'),spec,{start:0,auto:true});}

/* ---- 方眼の図形の移動：目盛りに沿って矢印をかく（2026-12-15 12:35 本体に入れた。川上さん 12:35「見本作んなくても実装しちゃって」）
   決まったこと（川上さん 12-15）：11:37「ア」目盛りに沿って矢印をかく（フォレスタ中1 p142 5-3・p145 5-4・p147 5-5）／11:48「ア」回した矢印が引けたら O→頂点 の矢印はうすく／
     11:53 札は、いま引いている矢印だけ／11:56 90° 回すと矢印の進む順も回す（横→縦 が 縦→横）／12:22「すべて入れる」＝補助あり（1本ずつ判定）・対称移動を2段（軸まで → 同じ数だけさらに）・使い方の実演・矢印の記録と紙の自動採点／
     12:24「Bア」補助ありで同じ手順を2回まちがえたら、その場所を点滅
   問題の設定 s＝{grid:[x0,y0,x1,y1], src:[['A',x,y],...], kind:'tr'(平行移動 v・矢印の始まり va)|'sym'(直線 l で対称移動)|'pt'(点対称移動・中心 O)|'r90'(90° 回転・中心 O・ccw で反時計回り), O, v, va, l:[[x,y],[x,y]], ccw}
   1つの頂点の手順：tr＝頂点から1本。sym＝頂点 → 軸まで（0）→ 軸から同じ数だけ（1）。pt・r90＝O → 頂点（0）→ O から回した矢印（1）
   かいた矢印の記録＝'l'+[始まりx,始まりy,終わりx,終わりy,手順(0|1),頂点の番号] を ; でつなぐ（記録の欄の字＝数字と a l , ; . - だけ） ---- */
function gIs(s){return !!(s&&Array.isArray(s.grid)&&Array.isArray(s.src)&&/^(tr|sym|pt|r90)$/.test(s.kind||''));}
function gxf(s){var G=s.grid,c=Math.min(300/(G[2]-G[0]),260/(G[3]-G[1])),ox=(W-c*(G[2]-G[0]))/2,oy=(H-c*(G[3]-G[1]))/2;return {c:c,T:function(p){return [ox+(p[0]-G[0])*c,H-oy-(p[1]-G[1])*c];},I:function(q){return [Math.round((q[0]-ox)/c+G[0]),Math.round((H-oy-q[1])/c+G[1])];}};}
function gR(x){return Math.round(x*1000)/1000;}
function gFoot(s,p){var a=s.l[0],b=s.l[1],u=unit2(a,b),t=(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1];return [gR(a[0]+u[0]*t),gR(a[1]+u[1]*t)];}
function gAns(s,p){if(s.kind==='pt')return [2*s.O[0]-p[0],2*s.O[1]-p[1]];if(s.kind==='tr')return [p[0]+s.v[0],p[1]+s.v[1]];if(s.kind==='r90'){var d=gRot(s,[p[0]-s.O[0],p[1]-s.O[1]]);return [s.O[0]+d[0],s.O[1]+d[1]];}
  var f=gFoot(s,p);return [gR(2*f[0]-p[0]),gR(2*f[1]-p[1])];}
function gEq(p,q){return !!p&&!!q&&Math.abs(p[0]-q[0])<1e-6&&Math.abs(p[1]-q[1])<1e-6;}
function gOnL(s,p){return lnD(p,s.l)<1e-6;}
function gOc(s){return s.kind==='pt'||s.kind==='r90';}           /* O から矢印をかく形 */
function gNs(s){return s.kind==='tr'?1:2;}                        /* 1つの頂点の手順の数 */
function gVF(s){return s.kind==='r90';}
function gRot(s,d){if(s.kind==='pt')return [-d[0],-d[1]];return s.ccw?[-d[1],d[0]]:[d[1],-d[0]];}
function gDeg(s){return s.kind==='pt'?'180°':(s.ccw?'時計の針と反対の向きに 90°':'時計の針と同じ向きに 90°');}
function gV(s,i){return [s.src[i][1],s.src[i][2]];}
function gNm(s,i){return s.src[i][0];}
/* その頂点・その手順の矢印の、始まりと正しい終わり。st＝その頂点の手順 0 で引いた矢印の終わり（sym の 2 本目の始まり） */
function gStart(s,i,k,st){return gOc(s)?s.O:(k===1&&s.kind==='sym'?(st||gFoot(s,gV(s,i))):gV(s,i));}
function gTarget(s,i,k){var V=gV(s,i);if(s.kind==='tr'||k===1)return gAns(s,V);return s.kind==='sym'?gFoot(s,V):V;}
function gBase(s,X,K,g){var G=s.grid,x,y;for(x=G[0];x<=G[2];x++)K.l(X.T([x,G[1]]),X.T([x,G[3]]),'#e5e7eb',1);for(y=G[1];y<=G[3];y++)K.l(X.T([G[0],y]),X.T([G[2],y]),'#e5e7eb',1);
  var S=s.src.map(function(q){return X.T([q[1],q[2]]);});g.fillStyle='rgba(17,24,39,.06)';g.beginPath();S.forEach(function(p,i){if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);});g.closePath();g.fill();
  S.forEach(function(p,i){K.l(p,S[(i+1)%S.length],'#111',2);K.d(p,3.4,'#111');});
  var cx=S.reduce(function(a,p){return a+p[0];},0)/S.length,cy=S.reduce(function(a,p){return a+p[1];},0)/S.length;S.forEach(function(p,i){var d=dist(p,[cx,cy])||1;K.t(s.src[i][0],p[0]+(p[0]-cx)/d*13,p[1]+(p[1]-cy)/d*13,14);});
  if(s.O){var o=X.T(s.O);K.d(o,4,'#111');K.t('O',o[0]+11,o[1]+12,14);}if(s.l){var e=ext(X.T(s.l[0]),X.T(s.l[1]),400);K.l(e[0],e[1],'#111',1.6);var lb=X.T(s.l[1]);K.t('ℓ',Math.max(10,Math.min(W-10,lb[0]+10)),Math.max(10,Math.min(H-10,lb[1]-8)),15);}
  if(s.v){var va=s.va||[s.grid[0]+1,s.grid[3]-1],a=X.T(va),b=X.T([va[0]+s.v[0],va[1]+s.v[1]]),u=unit2(a,b);K.l(a,b,'#111',2);g.fillStyle='#111';g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(b[0]-u[0]*10-u[1]*5,b[1]-u[1]*10+u[0]*5);g.lineTo(b[0]-u[0]*10+u[1]*5,b[1]-u[1]*10-u[0]*5);g.fill();}}
function gCnt(d,vf){var o=[];if(d[0])o.push((d[0]>0?'右へ':'左へ')+Math.abs(d[0]));if(d[1])o.push((d[1]>0?'上へ':'下へ')+Math.abs(d[1]));if(vf)o.reverse();return o.join('、')||'動かない';}
/* ちがう所の字：ほしい矢印 w と、かいた矢印 d をくらべる（「上へ6 のところを、上へ5 にしている。」） */
function gDiff(w,d,vf){var o=[],one=function(k){var a=w[k],b=d[k],ax=k?['上へ','下へ']:['右へ','左へ'];if(a===b)return;var A=a?(a>0?ax[0]:ax[1])+Math.abs(a):(k?'上下には':'左右には')+'進まない',B=b?(b>0?ax[0]:ax[1])+Math.abs(b):(k?'上下に進んでいない':'左右に進んでいない');
    o.push(a?(A+' のところを、'+(b?B+' にしている':B)+'。'):(A+' のに、'+B+' 進んでいる。'));};if(vf){one(1);one(0);}else{one(0);one(1);}return o.join('');}
/* 矢印：横に進む → 縦に進む（方眼の線の上）。vf のときは 縦 → 横。札「右へ6／上へ1」 */
function gArrow(K,g,X,S,E,col,lab,t,vf){t=t==null?1:t;var a=X.T(S),m=X.T(vf?[S[0],E[1]]:[E[0],S[1]]),b=X.T(E),L1=dist(a,m),L2=dist(m,b),Lt=(L1+L2)*t;if(L1+L2<1)return;
  var p1=L1?[a[0]+(m[0]-a[0])*Math.min(1,Lt/L1),a[1]+(m[1]-a[1])*Math.min(1,Lt/L1)]:a;K.l(a,p1,col,2.4,[6,4]);var tip=p1,from=a;
  if(Lt>L1&&L2){var e=Math.min(1,(Lt-L1)/L2);tip=[m[0]+(b[0]-m[0])*e,m[1]+(b[1]-m[1])*e];K.l(m,tip,col,2.4,[6,4]);from=m;}
  var u=unit2(from,tip);if(dist(from,tip)>3){g.fillStyle=col;g.beginPath();g.moveTo(tip[0],tip[1]);g.lineTo(tip[0]-u[0]*9-u[1]*5,tip[1]-u[1]*9+u[0]*5);g.lineTo(tip[0]-u[0]*9+u[1]*5,tip[1]-u[1]*9-u[0]*5);g.closePath();g.fill();}
  if(lab&&t>=1){var ls=lab.split('、');g.font='bold 12px sans-serif';var w=Math.max.apply(null,ls.map(function(z){return g.measureText(z).width;}))+10,h=ls.length*15+4,x,y;
    if(vf){if(L2>1){x=(m[0]+b[0])/2;y=m[1]+(m[1]<a[1]?-(h/2+5):h/2+5);}else{x=a[0]+(w/2+6);y=(a[1]+m[1])/2;}}else if(L2>1){var sd=m[0]>=a[0]?1:-1;if(L1<1)sd=1;x=m[0]+sd*(w/2+6);y=(m[1]+b[1])/2;}else{x=(a[0]+m[0])/2;y=m[1]-h/2-5;}
    x=Math.max(w/2+2,Math.min(W-w/2-2,x));y=Math.max(h/2+2,Math.min(H-h/2-2,y));
    g.fillStyle='#fff';g.strokeStyle=col;g.lineWidth=1.2;g.setLineDash([]);g.fillRect(x-w/2,y-h/2,w,h);g.strokeRect(x-w/2,y-h/2,w,h);g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';ls.forEach(function(z,k){g.fillText(z,x,y-h/2+10+k*15);});}}
/* 点滅（補助ありで同じ手順を2回まちがえたとき＝12:24「Bア」） */
function blink(g,K,pts,circ){var t=((root.performance?root.performance.now():Date.now())%1000)/1000,al=0.25+0.75*Math.abs(Math.sin(t*Math.PI));g.save();g.globalAlpha=al;
  (pts||[]).forEach(function(p){g.strokeStyle='#f59e0b';g.lineWidth=3.2;g.setLineDash([]);g.beginPath();g.arc(p[0],p[1],12,0,7);g.stroke();g.fillStyle='rgba(245,158,11,.25)';g.beginPath();g.arc(p[0],p[1],12,0,7);g.fill();});
  if(circ){K.a({c:circ.c,r:circ.r,a0:0,a1:Math.PI*2},'#f59e0b',2.4,[7,6]);}g.restore();}
/* 記録の字 ⇔ 矢印 */
function gSer(A){return A.map(function(a){return 'l'+[gR(a.s[0]),gR(a.s[1]),gR(a.e[0]),gR(a.e[1]),a.k,a.v].join(',');}).join(';');}
function gParse(s,v){var o=[];String(v||'').split(';').forEach(function(z){if(z.charAt(0)!=='l')return;var n=z.slice(1).split(',').map(Number);if(n.length!==6||n.some(function(x){return !isFinite(x);}))return;if(n[5]<0||n[5]>=s.src.length||(n[4]!==0&&n[4]!==1))return;o.push({s:[n[0],n[1]],e:[n[2],n[3]],k:n[4],v:n[5]});});return o.slice(0,40);}
/* 矢印の並びから、頂点ごとの移した点を読む（手順 1 の矢印の終わり） */
function gImgs(s,A){var img={};A.forEach(function(a){if(a.k===1||gNs(s)===1)img[a.v]=a.e;});return img;}
function gJudge(s,v){var A=gParse(s,v),img=gImgs(s,A),N=s.src.length,mark=[],why=[],i;
  for(i=0;i<N;i++){var V=gV(s,i),T=gAns(s,V),P=img[i],nb=gNm(s,i)+'′';if(!P){mark.push(false);why.push('まだ '+nb+' をかいていない。');continue;}var ok=gEq(P,T);mark.push(ok);if(ok)continue;
    var ar=A.filter(function(a){return a.v===i&&(a.k===1||gNs(s)===1);}).pop(),d=[ar.e[0]-ar.s[0],ar.e[1]-ar.s[1]];
    if(s.kind==='tr')why.push(nb+'：'+gDiff(s.v,d)+'（矢印は '+gCnt(s.v)+'）');
    else if(s.kind==='sym'){var F=gFoot(s,V),d0=[F[0]-V[0],F[1]-V[1]],a0=A.filter(function(a){return a.v===i&&a.k===0;}).pop(),dd=a0?[a0.e[0]-a0.s[0],a0.e[1]-a0.s[1]]:null;
      why.push(nb+'：'+gNm(s,i)+' から ℓ までは '+gCnt(d0)+'。ℓ から同じ数だけ進む。'+(dd&&!gEq(dd,d0)?'ℓ までの矢印は '+gCnt(dd)+'。':'')+'かいた2本目の矢印は '+gCnt(d)+'。');}
    else{var d0=[V[0]-s.O[0],V[1]-s.O[1]];why.push(nb+'：O→'+gNm(s,i)+' は '+gCnt(d0)+'。'+gDeg(s)+'回すと '+gCnt(gRot(s,d0),gVF(s))+'。かいた矢印は '+gCnt(d,gVF(s))+'。');}}
  return {ok:mark.length===N&&mark.every(Boolean),why:why,mark:{g:mark},n:A.length};}
function gDraw(g,K,X,s,A,o){o=o||{};var N=s.src.length,img=gImgs(s,A),cur=o.cur;
  A.forEach(function(a){var vf=a.k===1&&gVF(s),d=[a.e[0]-a.s[0],a.e[1]-a.s[1]],first=gNs(s)===2&&a.k===0,col,fade=false,lab=null;
    if(first){col=GRAY;fade=gOc(s)&&!!img[a.v]&&o.mark==null;}else col=o.mark?(o.mark[a.v]?GREEN:NGC):(o.guide?GREEN:INK);
    if(o.mark)lab=(!o.mark[a.v]&&!first)?gCnt(d,vf):null;else lab=(a.v===cur)?gCnt(d,vf):null;
    g.save();if(fade)g.globalAlpha=0.25;gArrow(K,g,X,a.s,a.e,col,lab,1,vf);g.restore();});
  var Q=[],i;for(i=0;i<N;i++)if(img[i]){var q=X.T(img[i]),col=o.mark?(o.mark[i]?GREEN:NGC):(o.guide?GREEN:INK);K.d(q,5,col);K.t(gNm(s,i)+'′',q[0]+12,q[1]-12,14,col);Q.push(q);}
  if(Q.length===N){var allOk=o.mark?o.mark.every(Boolean):true;Q.forEach(function(p,j){K.l(p,Q[(j+1)%N],o.mark?(allOk?GREEN:'#9ca3af'):(o.guide?GREEN:INK),2.4,o.mark&&!allOk?[6,5]:null);});}}
/* 手順の字（補助ありの手順の札・今の帯） */
function gStepNames(s,i){var n=gNm(s,i);return s.kind==='tr'?[n+' から矢印']:s.kind==='sym'?[n+' から ℓ まで','ℓ から同じ数だけ']:['O から '+n+' へ','矢印を '+(s.kind==='pt'?'180°':'90°')+' 回す'];}
function gDoing(s,i,k){var n=gNm(s,i);if(s.kind==='tr')return n+' から、矢印の向きに矢印の長さだけ、目盛りに沿って指を動かす。';
  if(s.kind==='sym')return k===0?n+' から、マス目にそって対称の軸 ℓ まで、指を動かす。':'ℓ から、同じ目盛りの数だけ、さらに進む。';
  return k===0?'O から '+n+' まで、目盛りに沿って指を動かす。':'O から、さっきの矢印を'+gDeg(s)+'回した矢印をひく。';}
function gMount(el,s,opt){css(el);opt=opt||{};var X=gxf(s),N=s.src.length,mode=opt.mode==='guide'?'guide':'free',A=[],img={},pend=null,pendE=null,done=false,g,K,sc=1,dn=null,pv=null,bad=null,msg='',mark=null,miss={},hint=null,raf=null;
  el.innerHTML='<div class="skz lay skg '+mode+'"><div class="skz-hw"></div><div class="skz-steps"></div><div class="skz-do"></div><div class="skz-msg"></div>'
   +'<div class="skz-now"></div><div class="skz-cvw"><canvas></canvas>'+(opt.how===false?'':'<button type="button" class="skz-howb">？ 使い方</button>')+'</div>'
   +'<div class="skz-row"><button type="button" class="skz-undo">← 1つ戻す</button><button type="button" class="skz-redo">最初から</button>'+(opt.fin&&mode==='free'?'<button type="button" class="skz-fin go">できた</button>':'')+'</div><div class="skz-out"></div></div>';
  var $=function(q){return el.querySelector(q);},cv=$('canvas');__udOn(el,opt);
  function nxt(){for(var i=0;i<N;i++)if(!img[i])return i;return -1;}
  function stg(){return gNs(s)===1?1:(pend!=null?1:0);}
  function fit(){var r=cv.parentNode.getBoundingClientRect();if(!r.width)return;sc=r.width/W;g=cvFit(cv,r.width);K=pen(g);draw();}
  function out(){if(opt.onChange)try{opt.onChange(gSer(A));}catch(e){}}
  function ui(){var i=nxt(),k=stg(),t;if(done)t=[mode==='guide'?'できあがり':'できた',mode==='guide'?'正しくかけた。':'下の結果を見る。'];else if(i<0)t=['ぜんぶかけた','よければ'+(opt.fin?'［できた］':'次へ')+'。直すなら［1つ戻す］。'];
    else t=['今：'+gStepNames(s,i)[gNs(s)===1?0:k],gDoing(s,i,k)];
    $('.skz-now').innerHTML='<b>'+esc(t[0])+'</b><span>'+esc(t[1])+'</span>';$('.skz-msg').textContent=msg;
    if(mode==='guide'){var h='',gi=i<0?N-1:i;h+='<span class="gk">'+esc(gNm(s,gi)+'′ をかく（'+(gi+1)+'／'+N+'）')+'</span>';
      gStepNames(s,gi).forEach(function(nm,j){var kk=gNs(s)===1?1:j,key=gi+':'+kk,st=(i<0||gi<i||(gi===i&&kk<k))?(miss[key]?'ng':'ok'):(gi===i&&kk===k?'now':'');h+='<span class="'+st+'">'+(j+1)+' '+esc(nm)+'</span>';});$('.skz-steps').innerHTML=h;}}
  function draw(){if(!g)return;g.clearRect(0,0,W,H);gBase(s,X,K,g);var cur=pend!=null?pend:nxt();gDraw(g,K,X,s,A,{mark:mark,guide:mode==='guide',cur:cur});
    if(bad){gArrow(K,g,X,bad.s,bad.e,NGC,gCnt([bad.e[0]-bad.s[0],bad.e[1]-bad.s[1]],bad.vf),1,bad.vf);}
    if(pv){gArrow(K,g,X,pv.s,pv.e,INK,gCnt([pv.e[0]-pv.s[0],pv.e[1]-pv.s[1]],pv.vf),1,pv.vf);}
    if(hint&&!done){blink(g,K,[X.T(hint)]);if(!raf&&root.requestAnimationFrame)raf=root.requestAnimationFrame(function(){raf=null;if(cv.isConnected&&hint)draw();});}}
  function rebuild(list){A=[];img={};pend=null;pendE=null;list.forEach(function(a){if(nxt()!==a.v)return;var k=stg();if(k!==a.k&&gNs(s)===2)return;A.push(a);if(gNs(s)===1||a.k===1){img[a.v]=a.e;pend=null;pendE=null;}else{pend=a.v;pendE=a.e;}});}
  function finish(){done=true;msg='';hint=null;var cl=0;Object.keys(miss).forEach(function(k){if(miss[k])cl++;});if(opt.onDone)try{opt.onDone({ok:true,value:gSer(A),clean:N*gNs(s)-cl,steps:N*gNs(s),miss:miss});}catch(e){}}
  function pos(e){var r=cv.getBoundingClientRect();return [(e.clientX-r.left)/sc,(e.clientY-r.top)/sc];}
  function gp(q){var G=s.grid,p=X.I(q);return [Math.max(G[0],Math.min(G[2],p[0])),Math.max(G[1],Math.min(G[3],p[1]))];}
  function startPt(){var i=nxt();if(i<0)return null;return gStart(s,i,stg(),pendE);}
  cv.addEventListener('pointerdown',function(e){if(done)return;var S=startPt();if(!S)return;var q=pos(e);bad=null;
    if(dist(q,X.T(S))>X.c*0.75){var i=nxt();msg=(gOc(s)?'O':(stg()===1&&s.kind==='sym'?'ℓ の上の矢印の先':gNm(s,i)))+' から指を動かす。';ui();draw();return;}
    dn=S;pv={s:S,e:S,vf:stg()===1&&gVF(s)};msg='';try{cv.setPointerCapture(e.pointerId);}catch(x){}if(e.cancelable)e.preventDefault();ui();draw();});
  cv.addEventListener('pointermove',function(e){if(!dn)return;if(e.cancelable)e.preventDefault();pv={s:dn,e:gp(pos(e)),vf:pv&&pv.vf};draw();});
  function up(e){if(!dn)return;var S=dn,E=pv?pv.e:S,vf=pv&&pv.vf;dn=null;pv=null;var i=nxt(),k=stg();
    if(gEq(E,S)){draw();return;}
    var T=gTarget(s,i,k),okE=gEq(E,T);
    /* 補助なしでも止める所（形の決まり）：O→頂点 の矢印は頂点まで／対称移動の1本目は軸まで */
    if(mode==='free'&&k===0){if(gOc(s)&&!okE){msg='矢印は O から '+gNm(s,i)+' まで。目盛りを数え直す。';ui();draw();return;}if(s.kind==='sym'&&!gOnL(s,E)){msg='1本目の矢印は、'+gNm(s,i)+' から対称の軸 ℓ まで。';ui();draw();return;}}
    if(mode==='guide'&&!okE){var key=i+':'+k,w=[T[0]-S[0],T[1]-S[1]],d=[E[0]-S[0],E[1]-S[1]];miss[key]=(miss[key]||0)+1;bad={s:S,e:E,vf:vf};
      if(gOc(s)&&k===0)msg='矢印は O から '+gNm(s,i)+' まで。目盛りを数え直す。';
      else if(s.kind==='sym'&&k===0)msg=gNm(s,i)+' から ℓ まで：'+gDiff(w,d);
      else if(s.kind==='sym')msg='ℓ までと同じ数だけ進む：'+gDiff(w,d);
      else if(gOc(s))msg=gDeg(s)+'回す：'+gDiff(w,d,gVF(s));
      else msg=gDiff(w,d)+'（矢印は '+gCnt(s.v)+'）';
      if(miss[key]>=2){hint=T;msg+=' 光っている所を見る。';}ui();draw();return;}
    A.push({s:S,e:E,k:gNs(s)===1?1:k,v:i});hint=null;bad=null;
    if(gNs(s)===1||k===1){img[i]=E;pend=null;pendE=null;}else{pend=i;pendE=E;}
    msg='';if(mode==='guide'&&nxt()<0)finish();out();ui();draw();}
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',function(){dn=null;pv=null;draw();});
  cv.addEventListener('touchmove',function(e){if(dn&&e.cancelable)e.preventDefault();},{passive:false});
  $('.skz-undo').onclick=function(){if(done){done=false;mark=null;$('.skz-out').innerHTML='';}var a=A.pop();if(a){if(a.k===1||gNs(s)===1){delete img[a.v];if(gNs(s)===2){pend=a.v;var p0=A.filter(function(z){return z.v===a.v&&z.k===0;}).pop();pendE=p0?p0.e:null;}}else{pend=null;pendE=null;}}bad=null;hint=null;msg='';out();ui();draw();};
  $('.skz-redo').onclick=function(){done=false;mark=null;A=[];img={};pend=null;pendE=null;bad=null;hint=null;miss={};msg='';$('.skz-out').innerHTML='';out();ui();draw();};
  var fb=$('.skz-fin');if(fb)fb.onclick=function(){if(done)return;if(nxt()>=0){msg='まだ '+gNm(s,nxt())+'′ をかいていない。';ui();return;}done=true;var J=gResult($('.skz-out'),s,gSer(A),{w:opt.w});mark=J.mark.g;if(opt.onDone)try{opt.onDone({ok:J.ok,value:gSer(A),why:J.why});}catch(e){}ui();draw();};
  var hb=$('.skz-howb');function howOpen(){var w=$('.skz-hw');w.innerHTML='<div class="skz-howbox"><div class="hh"><span>方眼の使い方</span><button type="button">とじる</button></div><div class="hwp"></div></div>';w.querySelector('.hh button').onclick=function(){w.innerHTML='';};gHow(w.querySelector('.hwp'),s);try{root.localStorage.setItem('ktSkzHowG1','1');}catch(e){}}
  if(hb){hb.onclick=howOpen;var seen='1';try{seen=root.localStorage.getItem('ktSkzHowG1');}catch(e){}if(!seen&&opt.howAuto!==false)howOpen();}
  if(mode==='free'&&opt.value)rebuild(gParse(s,opt.value));
  var onRs=function(){if(!cv.isConnected){root.removeEventListener('resize',onRs);return;}fit();};root.addEventListener('resize',onRs);try{if(root.ResizeObserver){var _ro=new root.ResizeObserver(function(){if(!cv.isConnected){_ro.disconnect();return;}fit();});_ro.observe(cv.parentNode);}}catch(eRo){}   /* 2026-12-21 19:29 川上さん（解き直しの作図の画面が白いまま・写真）：幅0のときに置かれた画面は window の resize が来るまで描かれなかった。入れ物の大きさが変わったら描く */ui();fit();if(root.requestAnimationFrame)root.requestAnimationFrame(fit);
  return {value:function(){return gSer(A);},judge:function(){return gJudge(s,gSer(A));},reset:function(){$('.skz-redo').onclick();},fit:fit};}
/* 結果：丸バツ・ちがう所・生徒の図（緑＝正しい・赤＝ちがう）・解説の正しい図のかき方 */
function gResult(el,s,v,o){css(el);o=o||{};var J=gJudge(s,v),A=gParse(s,v);
  el.innerHTML='<div class="skz-res">'+(o.mk===false?'':'<div class="mk '+(J.ok?'o':'x')+'">'+(J.ok?'◯ 正解':'✕ 不正解')+'</div>')+(J.ok?'':'<div class="h">ちがう所</div><ul class="why">'+J.why.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>')
    +(A.length?'<canvas class="skz-mc"></canvas><div class="skz-leg"><div><i style="border-color:'+GREEN+'"></i>正しくかけている</div>'+(J.ok?'':'<div><i style="border-color:'+NGC+';border-top-style:dashed"></i>ちがっている</div>')+'</div>':'')
    +(o.kai===false?'':'<div class="skz-kz"><div class="h" style="margin-top:0">解説：正しい図のかき方</div><div class="gk"></div></div>')+'</div>';
  var paint=function(){var c=el.querySelector('.skz-mc');if(!c)return;var w=c.getBoundingClientRect().width||300,g=cvFit(c,w),K=pen(g),X=gxf(s);g.clearRect(0,0,W,H);gBase(s,X,K,g);gDraw(g,K,X,s,A,{mark:J.mark.g});};
  paint();var gk=el.querySelector('.gk');if(gk)gridPlay(gk,s);if(root.requestAnimationFrame)root.requestAnimationFrame(paint);return J;}
function gModel(el,s){css(el);el.innerHTML='<div class="skz-res"><div class="skz-kz"><div class="h" style="margin-top:0">解説：正しい図のかき方</div><div class="gk"></div></div></div>';gridPlay(el.querySelector('.gk'),s);}
/* 紙に刷る方眼の図（かく画面と同じ置き方 340×300） */
function gSvg(s){var X=gxf(s),G=s.grid,r=function(x){return Math.round(x*10)/10;},h='',x,y;
  for(x=G[0];x<=G[2];x++){var a=X.T([x,G[1]]),b=X.T([x,G[3]]);h+='<line x1="'+r(a[0])+'" y1="'+r(a[1])+'" x2="'+r(b[0])+'" y2="'+r(b[1])+'" stroke="#bbb" stroke-width="0.8"/>';}
  for(y=G[1];y<=G[3];y++){var a2=X.T([G[0],y]),b2=X.T([G[2],y]);h+='<line x1="'+r(a2[0])+'" y1="'+r(a2[1])+'" x2="'+r(b2[0])+'" y2="'+r(b2[1])+'" stroke="#bbb" stroke-width="0.8"/>';}
  var S=s.src.map(function(q){return X.T([q[1],q[2]]);});h+='<polygon points="'+S.map(function(p){return r(p[0])+','+r(p[1]);}).join(' ')+'" fill="rgba(17,24,39,.06)" stroke="#111" stroke-width="2"/>';
  var cx=S.reduce(function(a,p){return a+p[0];},0)/S.length,cy=S.reduce(function(a,p){return a+p[1];},0)/S.length;
  S.forEach(function(p,i){var d=dist(p,[cx,cy])||1;h+='<circle cx="'+r(p[0])+'" cy="'+r(p[1])+'" r="3" fill="#111"/><text x="'+r(p[0]+(p[0]-cx)/d*13)+'" y="'+r(p[1]+(p[1]-cy)/d*13+5)+'" font-size="14" font-weight="700" text-anchor="middle" fill="#111">'+esc(s.src[i][0])+'</text>';});
  if(s.O){var o=X.T(s.O);h+='<circle cx="'+r(o[0])+'" cy="'+r(o[1])+'" r="3.5" fill="#111"/><text x="'+r(o[0]+11)+'" y="'+r(o[1]+17)+'" font-size="14" font-weight="700" text-anchor="middle" fill="#111">O</text>';}
  if(s.l){var e=ext(X.T(s.l[0]),X.T(s.l[1]),400),lb=X.T(s.l[1]);h+='<line x1="'+r(e[0][0])+'" y1="'+r(e[0][1])+'" x2="'+r(e[1][0])+'" y2="'+r(e[1][1])+'" stroke="#111" stroke-width="1.6"/><text x="'+r(Math.max(10,Math.min(W-10,lb[0]+10)))+'" y="'+r(Math.max(14,Math.min(H-6,lb[1]-3)))+'" font-size="15" font-weight="700" text-anchor="middle" fill="#111">ℓ</text>';}
  if(s.v){var va=s.va||[G[0]+1,G[3]-1],a3=X.T(va),b3=X.T([va[0]+s.v[0],va[1]+s.v[1]]),u=unit2(a3,b3);h+='<line x1="'+r(a3[0])+'" y1="'+r(a3[1])+'" x2="'+r(b3[0]-u[0]*6)+'" y2="'+r(b3[1]-u[1]*6)+'" stroke="#111" stroke-width="2"/><polygon points="'+r(b3[0])+','+r(b3[1])+' '+r(b3[0]-u[0]*10-u[1]*5)+','+r(b3[1]-u[1]*10+u[0]*5)+' '+r(b3[0]-u[0]*10+u[1]*5)+','+r(b3[1]-u[1]*10-u[0]*5)+'" fill="#111"/>';}
  return '<svg class="skzp" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg">'+h+'</svg>';}
/* 解説の［再生］：フォレスタの手順（p142・p145・p147）で、矢印を1本ずつ */
function gridOps(s){var X=gxf(s),ops=[],N=s.src.length,oc=gOc(s),DONE=[],nm=function(i){return s.src[i][0];},nb=function(i){return s.src[i][0]+'′';},rest=s.src.slice(1).map(function(q){return q[0];}).join('、'),all=s.src.map(function(q){return q[0]+'′';}).join('、');
  var items=oc?['❶ 点 O から点 '+nm(0)+' へ、目盛りに沿って矢印をひく。','❷ 矢印を'+gDeg(s)+'回転移動させる。','❸ 移動後の矢印がさしている点に '+nb(0)+' と書く。','同様に '+s.src.slice(1).map(function(q){return q[0]+'′';}).join('、')+' をかき、線分で結ぶ。']
    :s.kind==='tr'?['❶ '+nm(0)+' から矢印の方向に、矢印の長さだけ進んだ点をとり、'+nb(0)+' と書く。（'+gCnt(s.v)+'）','❷ '+rest+' についても❶をくり返す。','❸ '+all+' を線分で結ぶ。']
    :['❶ '+nm(0)+' からマス目にそって対称の軸まで進み、同じ目盛りの数だけさらに進んだ点をとり、'+nb(0)+' と書く。','❷ '+rest+' についても❶をくり返す。','❸ '+all+' を線分で結ぶ。'];
  s.src.forEach(function(q,i){var P0=[q[1],q[2]],B=gAns(s,P0),b=X.T(B);
    if(oc){var d0=[P0[0]-s.O[0],P0[1]-s.O[1]],d1=gRot(s,d0),vf=gVF(s),k0;
      ops.push({pi:i?3:0,at:X.T(s.O),cap:'O から '+nm(i)+' へ、目盛りに沿って矢印をひく（'+gCnt(d0)+'）。',d:1300,f:function(g,K,t){gArrow(K,g,X,s.O,P0,GRAY,gCnt(d0),t);}});k0=ops.length-1;
      DONE.push({k:ops.length,f:function(g,K,i2){var fd=i2>k0+1;g.save();if(fd)g.globalAlpha=0.25;gArrow(K,g,X,s.O,P0,GRAY,fd?null:gCnt(d0));g.restore();}});
      ops.push({pi:i?3:1,at:X.T(s.O),cap:'矢印を'+gDeg(s)+'回す（'+gCnt(d1,vf)+'）。さしている点が '+nb(i)+'。',d:1300,f:function(g,K,t){gArrow(K,g,X,s.O,B,SHU,gCnt(d1,vf),t,vf);if(t>=1){K.d(b,5,SHU);K.t(nb(i),b[0]+12,b[1]-12,14,SHU);}}});
      DONE.push({k:ops.length,f:function(g,K){gArrow(K,g,X,s.O,B,SHU,null,1,vf);K.d(b,5,SHU);K.t(nb(i),b[0]+12,b[1]-12,14,SHU);}});}
    else if(s.kind==='sym'){var F=gFoot(s,P0),d0s=[F[0]-P0[0],F[1]-P0[1]],d1s=[B[0]-F[0],B[1]-F[1]];
      ops.push({pi:i?1:0,at:X.T(P0),cap:nm(i)+' から、マス目にそって対称の軸 ℓ まで進む（'+gCnt(d0s)+'）。',d:1100,f:function(g,K,t){gArrow(K,g,X,P0,F,GRAY,gCnt(d0s),t);}});
      DONE.push({k:ops.length,f:function(g,K){gArrow(K,g,X,P0,F,GRAY,null);}});
      ops.push({pi:i?1:0,at:X.T(F),cap:'同じ目盛りの数だけ、さらに進む（'+gCnt(d1s)+'）。さしている点が '+nb(i)+'。',d:1100,f:function(g,K,t){gArrow(K,g,X,F,B,SHU,gCnt(d1s),t);if(t>=1){K.d(b,5,SHU);K.t(nb(i),b[0]+12,b[1]-12,14,SHU);}}});
      DONE.push({k:ops.length,f:function(g,K){gArrow(K,g,X,F,B,SHU,null);K.d(b,5,SHU);K.t(nb(i),b[0]+12,b[1]-12,14,SHU);}});}
    else{var d=[B[0]-P0[0],B[1]-P0[1]];
      ops.push({pi:i?1:0,at:X.T(P0),cap:nm(i)+' から、矢印の向きに矢印の長さだけ進む（'+gCnt(d)+'）。',d:1300,f:function(g,K,t){gArrow(K,g,X,P0,B,SHU,gCnt(d),t);if(t>=1){K.d(b,5,SHU);K.t(nb(i),b[0]+12,b[1]-12,14,SHU);}}});
      DONE.push({k:ops.length,f:function(g,K){gArrow(K,g,X,P0,B,SHU,null);K.d(b,5,SHU);K.t(nb(i),b[0]+12,b[1]-12,14,SHU);}});}});
  var Q=s.src.map(function(q){return X.T(gAns(s,[q[1],q[2]]));});
  ops.push({pi:oc?3:2,cap:all+' を線分で結ぶ。',d:1100,f:function(g,K,t){var n=Math.floor(t*N),e=t*N-n;for(var j=0;j<n;j++)K.l(Q[j],Q[(j+1)%N],SHU,2.6);if(n<N){var p=Q[n],q=Q[(n+1)%N];K.l(p,[p[0]+(q[0]-p[0])*e,p[1]+(q[1]-p[1])*e],SHU,2.6);}}});
  return {plan:{head:'',items:items,mark:true},ops:ops,end:['できあがり','もとの図形と、形も大きさも同じ（合同）。'],base:function(g,K){gBase(s,X,K,g);},done:function(g,K,i){DONE.forEach(function(x){if(x.k<=i)x.f(g,K,i);});if(i>=ops.length)Q.forEach(function(p,j){K.l(p,Q[(j+1)%N],SHU,2.6);});}};}
function gridPlay(el,s,o){return player(el,gridOps(s),o);}
/* 方眼の使い方：問題とは別の点で、指の動きを見せる（答えの1手目が見えないように＝川上さん 11:12「なるべく被らない」） */
var HOW_G={grid:[0,0,8,6],src:[['P',1,1]],kind:'tr',v:[4,3]};
function gHow(el){css(el);var s=HOW_G,X=gxf(s),P=[1,1],E=[5,4],a=X.T(P),m=X.T([E[0],P[1]]),b=X.T(E),L1=dist(a,m),L2=dist(m,b),ops=[];
  var base=function(g,K){var G=s.grid,x,y;for(x=G[0];x<=G[2];x++)K.l(X.T([x,G[1]]),X.T([x,G[3]]),'#e5e7eb',1);for(y=G[1];y<=G[3];y++)K.l(X.T([G[0],y]),X.T([G[2],y]),'#e5e7eb',1);K.d(a,4,'#111');K.t('P',a[0]-12,a[1]+12,14);};
  var at=function(t){var Lt=(L1+L2)*t;return Lt<=L1?[a[0]+(m[0]-a[0])*Lt/L1,a[1]]:[m[0],m[1]+(b[1]-m[1])*(Lt-L1)/L2];};
  ops.push({at:a,fp:function(){return {p:a,down:true};},cap:'例：点 P から矢印をかく。P を押す。',d:900,f:function(g,K){drawFinger(g,a,true);}});
  ops.push({at:a,fp:function(t){return {p:at(t),down:true};},cap:'指を動かすと、目盛りに沿って矢印がのびる。',d:2200,f:function(g,K,t){var q=at(t),e=s.grid,G=X.I(q);gArrow(K,g,X,P,[Math.max(1,Math.min(5,G[0])),Math.max(1,Math.min(4,G[1]))],INK,null,1);drawFinger(g,q,true);}});
  ops.push({at:b,fp:function(){return {p:b,down:false};},cap:'指をはなした所が、矢印の先。札の数を確かめる。',d:1300,f:function(g,K){gArrow(K,g,X,P,E,INK,gCnt([4,3]),1);K.d(b,5,INK);drawFinger(g,b,false);}});
  ops.push({cap:'まちがえたら［1つ戻す］。全部かけたら、移した点が線で結ばれる。',d:900,f:function(g,K){gArrow(K,g,X,P,E,INK,gCnt([4,3]),1);K.d(b,5,INK);}});
  return player(el,{plan:null,ops:ops,end:['','まちがえたら［1つ戻す］。'],base:base,done:function(g,K,i){if(i>=ops.length){gArrow(K,g,X,P,E,INK,gCnt([4,3]),1);K.d(b,5,INK);}}},{start:0,auto:true});}

/* ---- 面積の等しい三角形の作図（等積変形・中2 5-15）：定規と［平行］（三角定規をすべらせる）と［平行の印］（2026-12-15 川上さん 13:12「フォレスタのやり方に合わせて」13:15「ア」）
   フォレスタ中2 p184 の手順：❶ 辺 BC を延長 → ❷ 対角線 AC → ❸ D を通り AC に平行な直線をひき、平行の印をつける（印がないと減点）→ ❹ 交点に E と書き、直線 AE をひく
   設定 s＝{tk:'quad'|'pent'|'ore', pts:[[名前,x,y],...]（図の座標・下向きが y）, segs:[[a,b],...]（もとの図の線）}
     quad＝四角形 ABCD → △ABE（E は BC の延長上）／pent＝五角形 ABCDE → △AFG（F・G は直線 CD 上）／ore＝折れ線 PQR → 直線 PS（S は BC 上）
   かいた線の記録＝直線 'l'+[x1,y1,x2,y2]・平行の印 'a'+[x,y]（かく画面の 340×300 の座標）を ; でつなぐ ---- */
function tkIs(s){return !!(s&&/^(quad|pent|ore)$/.test(s.tk||'')&&Array.isArray(s.pts)&&Array.isArray(s.segs));}
function tkLine(P,a,b){return [P.pts[a],P.pts[b]];}
function tkPlan(kind){
  if(kind==='quad')return [{t:'ln',a:'B',b:'C',ext:1,name:'BC を延長',doing:'定規で、辺 BC を C の方へのばす。',why:'辺 BC を C の方へのばした直線がない。'},
    {t:'ln',a:'A',b:'C',name:'対角線 AC',doing:'定規で、対角線 AC をひく。',why:'対角線 AC がない。'},
    {t:'par',p:'D',r:['A','C'],nm:'E',on:['B','C'],name:'D を通り AC に平行',doing:'［平行］で AC を押し、定規を D までずらして直線をひく。',why:'D を通り AC に平行な直線がない。'},
    {t:'mk',of:2,name:'平行の印',doing:'［平行の印］で、AC と、いまひいた直線を押して印をつける。',why:'平行の印がない（AC と、D を通る直線の両方につける）。'},
    {t:'ln',a:'A',b:'E',ans:1,name:'直線 AE',doing:'定規で、A と E を通る直線をひく。',why:'直線 AE がない。'}];
  if(kind==='pent')return [{t:'ln',a:'C',b:'D',ext:1,name:'CD を延長',doing:'定規で、辺 CD を両側にのばす。',why:'辺 CD を両側にのばした直線がない。'},
    {t:'ln',a:'A',b:'C',name:'対角線 AC',doing:'定規で、対角線 AC をひく。',why:'対角線 AC がない。'},
    {t:'par',p:'B',r:['A','C'],nm:'F',on:['C','D'],name:'B を通り AC に平行',doing:'［平行］で AC を押し、定規を B までずらして直線をひく。',why:'B を通り AC に平行な直線がない。'},
    {t:'mk',of:2,name:'平行の印',doing:'［平行の印］で、AC と、いまひいた直線を押して印をつける。',why:'平行の印がない（AC と、B を通る直線の両方につける）。'},
    {t:'ln',a:'A',b:'D',name:'対角線 AD',doing:'定規で、対角線 AD をひく。',why:'対角線 AD がない。'},
    {t:'par',p:'E',r:['A','D'],nm:'G',on:['C','D'],name:'E を通り AD に平行',doing:'［平行］で AD を押し、定規を E までずらして直線をひく。',why:'E を通り AD に平行な直線がない。'},
    {t:'mk',of:5,name:'平行の印',doing:'［平行の印］で、AD と、いまひいた直線を押して印をつける。平行の印は、AC の組と形を変える。',why:'平行の印がない（AD と、E を通る直線の両方につける）。'},
    {t:'ln',a:'A',b:'F',ans:1,name:'直線 AF',doing:'定規で、A と F を通る直線をひく。',why:'直線 AF がない。'},
    {t:'ln',a:'A',b:'G',ans:1,name:'直線 AG',doing:'定規で、A と G を通る直線をひく。',why:'直線 AG がない。'}];
  return [{t:'ln',a:'P',b:'R',name:'線分 PR',doing:'定規で、P と R を結ぶ。',why:'線分 PR がない。'},
    {t:'par',p:'Q',r:['P','R'],nm:'S',on:['B','C'],name:'Q を通り PR に平行',doing:'［平行］で PR を押し、定規を Q までずらして直線をひく。',why:'Q を通り PR に平行な直線がない。'},
    {t:'mk',of:1,name:'平行の印',doing:'［平行の印］で、PR と、いまひいた直線を押して印をつける。',why:'平行の印がない（PR と、Q を通る直線の両方につける）。'},
    {t:'ln',a:'P',b:'S',ans:1,name:'直線 PS',doing:'定規で、P と S を通る直線をひく。',why:'直線 PS がない。'}];}
var TKC={};
function tkProb(s){if(!tkIs(s))return null;var id=JSON.stringify(s);if(TKC[id])return TKC[id];
  var raw={},names=[];s.pts.forEach(function(q){raw[q[0]]=[q[1],q[2]];names.push(q[0]);});
  var steps=tkPlan(s.tk),need=['A','B','C','D'].concat(s.tk==='pent'?['E']:[]).concat(s.tk==='ore'?['P','Q','R']:[]);if(need.some(function(n){return !raw[n];}))return null;
  /* 答えの点（E・F・G・S）をもとの座標で出してから、全部が入るように 340×300 に置く */
  var T0={};steps.forEach(function(st){if(st.t!=='par')return;var R0=raw[st.r[0]],R1=raw[st.r[1]],p=raw[st.p],d=[R1[0]-R0[0],R1[1]-R0[1]],x=isect([p,[p[0]+d[0],p[1]+d[1]]],[raw[st.on[0]],raw[st.on[1]]]);if(x)T0[st.nm]=x;});
  if(steps.some(function(st){return st.t==='par'&&!T0[st.nm];}))return null;
  var all=names.map(function(n){return raw[n];}).concat(Object.keys(T0).map(function(n){return T0[n];})),x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;all.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);});
  var k=Math.min(280/((x1-x0)||1),230/((y1-y0)||1)),cx=(x0+x1)/2,cy=(y0+y1)/2,TT=function(p){return [W/2+(p[0]-cx)*k,H/2+(p[1]-cy)*k];};
  var P={s:s,kind:s.tk,pts:{},tg:{},names:names,steps:steps,segs:[]};names.forEach(function(n){P.pts[n]=TT(raw[n]);});Object.keys(T0).forEach(function(n){P.tg[n]=TT(T0[n]);P.pts[n]=P.tg[n];});
  s.segs.forEach(function(q){if(raw[q[0]]&&raw[q[1]])P.segs.push([TT(raw[q[0]]),TT(raw[q[1]])]);});
  var gx=0,gy=0;names.forEach(function(n){gx+=P.pts[n][0];gy+=P.pts[n][1];});gx/=names.length;gy/=names.length;P.c=[gx,gy];
  TKC[id]=P;return P;}
function tkSer(A){return A.map(function(a){return a.t==='mk'?'a'+[f1(a.p[0]),f1(a.p[1])].join(','):'l'+[f1(a.p[0]),f1(a.p[1]),f1(a.q[0]),f1(a.q[1])].join(',');}).join(';');}
function tkParse(v){var o=[];String(v||'').split(';').forEach(function(z){var t=z.charAt(0),n=z.slice(1).split(',').map(Number);if(n.some(function(x){return !isFinite(x);}))return;if(t==='l'&&n.length===4)o.push({t:'line',p:[n[0],n[1]],q:[n[2],n[3]]});else if(t==='a'&&n.length===2)o.push({t:'mk',p:[n[0],n[1]]});});return o.slice(0,60);}
function tkAngOk(L,r){var a=Math.atan2(L[1][1]-L[0][1],L[1][0]-L[0][0]),b=Math.atan2(r[1][1]-r[0][1],r[1][0]-r[0][0]),d=Math.abs(nd(a-b));d=Math.min(d,Math.PI-d);return d<0.045;}
function tkThru(L,p,t){return lnD(p,L)<(t||5);}
/* 1つの手順が、かいた線の中で満たされているか。返り＝使った線の番号（無ければ null） */
function tkFind(P,A,st,used){var i,L;
  if(st.t==='ln'){var pa=P.pts[st.a],pb=P.pts[st.b];for(i=0;i<A.length;i++){L=A[i];if(L.t!=='line')continue;if(tkThru([L.p,L.q],pa,st.ans?6:5)&&tkThru([L.p,L.q],pb,st.ans?6:5))return [i];}return null;}
  if(st.t==='par'){var r=tkLine(P,st.r[0],st.r[1]),p=P.pts[st.p];for(i=0;i<A.length;i++){L=A[i];if(L.t!=='line')continue;if(tkThru([L.p,L.q],p,5)&&tkAngOk([L.p,L.q],r))return [i];}return null;}
  var ps=P.steps[st.of],pu=used[st.of];if(!pu)return null;var pl=A[pu[0]],r2=tkLine(P,ps.r[0],ps.r[1]),m1=-1,m2=-1;
  for(i=0;i<A.length;i++){if(A[i].t!=='mk')continue;var onP=lnD(A[i].p,[pl.p,pl.q])<8;if(m1<0&&!onP&&lnD(A[i].p,r2)<8)m1=i;else if(m2<0&&onP)m2=i;}
  return m1>=0&&m2>=0?[m1,m2]:null;}
function tkJudge(s,v){var P=tkProb(s);if(!P)return {ok:false,why:[],mark:null,bad:true};var A=tkParse(v),used={},why=[],use={};
  P.steps.forEach(function(st,k){var u=tkFind(P,A,st,used);used[k]=u;if(u)u.forEach(function(i){use[i]=1;});else why.push(st.why);});
  return {ok:why.length===0,why:why,mark:{use:use,used:used},n:A.length};}
/* 平行の印＝線の向きにそった「＞」。向きは右（まっすぐ縦なら下）にそろえる。2つ目の組は「≫」 */
function tkMark(g,p,L,col,two){var u=unit2(L[0],L[1]);if(u[0]<-1e-6||(Math.abs(u[0])<1e-6&&u[1]<0))u=[-u[0],-u[1]];var n=[-u[1],u[0]];g.save();g.strokeStyle=col;g.lineWidth=2.2;g.setLineDash([]);
  (two?[-3.5,3.5]:[0]).forEach(function(o){var c=[p[0]+u[0]*o,p[1]+u[1]*o];g.beginPath();g.moveTo(c[0]-u[0]*5+n[0]*5,c[1]-u[1]*5+n[1]*5);g.lineTo(c[0]+u[0]*2,c[1]+u[1]*2);g.lineTo(c[0]-u[0]*5-n[0]*5,c[1]-u[1]*5-n[1]*5);g.stroke();});g.restore();}
function tkLinesAll(P,A){var o=P.segs.map(function(q){return {L:q,seg:true};});A.forEach(function(a,i){if(a.t==='line')o.push({L:[a.p,a.q],i:i});});return o;}
function tkNearLine(P,A,p,lim){var best=null,bd=lim;tkLinesAll(P,A).forEach(function(x){var d=x.seg?dSeg(p,x.L[0],x.L[1]):lnD(p,x.L);if(d<bd){bd=d;best=x;}});return best;}
function tkBase(g,K,P){P.segs.forEach(function(q){K.l(q[0],q[1],'#111',2);});P.names.forEach(function(n){var p=P.pts[n],d=dist(p,P.c)||1;K.d(p,3.4,'#111');K.t(n,p[0]+(p[0]-P.c[0])/d*14,p[1]+(p[1]-P.c[1])/d*14,14);});}
/* かいた線（col＝i ごとの色）・印・答えの点の名前（E などは、平行な直線とのばした直線の交点に、かいたときだけ出す） */
function tkDraw(g,K,P,A,o){o=o||{};var mkGrp={};
  A.forEach(function(a,i){if(a.t!=='line')return;var col=o.col?o.col(i):INK,e=ext(a.p,a.q,o.long?400:0);K.l(e[0],e[1],col,o.ans&&o.ans[i]?2.8:2,o.dash&&o.dash(i)?[6,5]:null);});
  A.forEach(function(a,i){if(a.t!=='mk')return;var x=tkNearLine(P,A,a.p,12),L=x?x.L:[a.p,[a.p[0]+1,a.p[1]]],two=false;P.steps.forEach(function(st){if(st.t==='par'&&st.r&&P.steps.indexOf(st)>2){var r=tkLine(P,st.r[0],st.r[1]);if(tkAngOk(L,r))two=true;}});tkMark(g,a.p,L,o.col?o.col(i):INK,two);});
  P.steps.forEach(function(st){if(st.t!=='par')return;var on=tkLine(P,st.on[0],st.on[1]),r=tkLine(P,st.r[0],st.r[1]),p=P.pts[st.p];
    var has=A.some(function(a){return a.t==='line'&&tkThru([a.p,a.q],p,5)&&tkAngOk([a.p,a.q],r);}),hasOn=A.some(function(a){return a.t==='line'&&tkThru([a.p,a.q],on[0],5)&&tkThru([a.p,a.q],on[1],5);})||st.nm==='S';
    if(has&&hasOn){var q=P.tg[st.nm];K.d(q,4,o.tgc||INK);K.t(st.nm,q[0]+(q[0]-P.c[0]>=0?12:-12),q[1]+12,14,o.tgc||INK);}});}
function tkSpots(P,A){var o=[],L=tkLinesAll(P,A),i,j;P.names.forEach(function(n){o.push({p:P.pts[n],n:n});});
  for(i=0;i<L.length;i++)for(j=i+1;j<L.length;j++){if(L[i].seg&&L[j].seg)continue;var x=isect(L[i].L,L[j].L);if(!x||!inBox(x,4))continue;if(L[i].seg&&dSeg(x,L[i].L[0],L[i].L[1])>2)continue;if(L[j].seg&&dSeg(x,L[j].L[0],L[j].L[1])>2)continue;o.push({p:x});}
  return o;}
function tkSnap(P,A,p,lim){var best=null,bd=lim;tkSpots(P,A).forEach(function(s){var d=dist(s.p,p);if(d<bd){bd=d;best=s;}});return best?best.p.slice():p;}
/* 補助ありで、いまの手順をくらべる（1手ずつ）。返り＝{ok,msg} */
function tkCoach(P,A,k,a){var st=P.steps[k];
  if(st.t==='ln'){if(a.t!=='line'||a.v==='p')return {ok:false,msg:'ここは、［定規］で直線をひく。'};var ok=tkThru([a.p,a.q],P.pts[st.a],st.ans?6:5)&&tkThru([a.p,a.q],P.pts[st.b],st.ans?6:5);
    if(!ok)return {ok:false,msg:st.ext?'点 '+st.a+' と点 '+st.b+' を通る直線をひいて、'+(st.a==='C'?'両側':st.b+' の先')+'までのばす。':'点 '+st.a+' と点 '+st.b+' を通る直線をひく。'};
    if(st.ext){var L=[a.p,a.q],far=st.a==='C'?[P.tg.F,P.tg.G]:[P.tg.E];if(far.some(function(q){return q&&dSeg(q,L[0],L[1])>8;}))return {ok:false,msg:'のばし方が足りない。'+(st.a==='C'?'両側':st.b+' の先')+'まで、図のはしまでのばす。'};}
    return {ok:true};}
  if(st.t==='par'){if(a.t!=='line')return {ok:false,msg:'ここは、［平行］で、定規をすべらせて直線をひく。'};if(a.v!=='p')return {ok:false,msg:'平行な直線は、［平行］でひく（定規を '+st.r.join('')+' にあててから、すべらせる）。'};
    var r=tkLine(P,st.r[0],st.r[1]);if(!tkAngOk([a.p,a.q],r))return {ok:false,msg:st.r.join('')+' に平行にする。［平行］で、まず '+st.r.join('')+' を押す。'};if(!tkThru([a.p,a.q],P.pts[st.p],5))return {ok:false,msg:'定規を、点 '+st.p+' を通るところまでずらす。'};return {ok:true};}
  if(st.t==='mk'){if(a.t!=='mk')return {ok:false,msg:'ここは、［平行の印］で、平行な2本の直線に印をつける。'};var ps=P.steps[st.of],r2=tkLine(P,ps.r[0],ps.r[1]),pl=A.filter(function(z){return z.t==='line'&&z.v==='p'&&tkThru([z.p,z.q],P.pts[ps.p],5);}).pop();
    var onR=lnD(a.p,r2)<8,onP=pl&&lnD(a.p,[pl.p,pl.q])<8;if(!onR&&!onP)return {ok:false,msg:'平行の印は、'+ps.r.join('')+' と、点 '+ps.p+' を通る直線につける。'};return {ok:true,side:onR?'r':'p'};}
  return {ok:false,msg:''};}
function tkHint(P,A,k,done){var st=P.steps[k];if(st.t==='ln')return [P.pts[st.a],P.pts[st.b]];if(st.t==='par'){var r=tkLine(P,st.r[0],st.r[1]);return [P.pts[st.p],[(r[0][0]+r[1][0])/2,(r[0][1]+r[1][1])/2]];}
  var ps=P.steps[st.of],r2=tkLine(P,ps.r[0],ps.r[1]),o=[];if(!done.r)o.push([(r2[0][0]+r2[1][0])/2,(r2[0][1]+r2[1][1])/2]);if(!done.p){var pp=P.pts[ps.p],tg=P.tg[ps.nm];o.push([(pp[0]+tg[0])/2,(pp[1]+tg[1])/2]);}return o;}
function tkMount(el,s,opt){css(el);opt=opt||{};var P=tkProb(s);if(!P){el.innerHTML='';return null;}var mode=opt.mode==='guide'?'guide':'free',A=[],hist=[],k=0,mkd={},miss={},tool='r',ref=null,dn=null,pv=null,bad=null,msg='',done=false,mark=null,hint=null,raf=null,g,K,sc=1;
  el.innerHTML='<div class="skz lay skt '+mode+'"><div class="skz-hw"></div><div class="skz-steps"></div><div class="skz-do"></div><div class="skz-msg"></div>'
   +'<div class="skz-tools"><button type="button" class="tkr">'+IC_R+'定規</button><button type="button" class="tkp">'+IC_R+'平行</button><button type="button" class="tkm"><b style="font-size:18px">＞</b>平行の印</button></div>'+RUL_SUB
   +'<div class="skz-now"></div><div class="skz-cvw"><canvas></canvas>'+(opt.how===false?'':'<button type="button" class="skz-howb">？ 使い方</button>')+'</div>'
   +'<div class="skz-row"><button type="button" class="skz-undo">← 1つ戻す</button><button type="button" class="skz-redo">最初から</button>'+(opt.fin&&mode==='free'?'<button type="button" class="skz-fin go">できた</button>':'')+'</div><div class="skz-out"></div></div>';
  var $=function(q){return el.querySelector(q);},cv=$('canvas');__udOn(el,opt);
  function fit(){var r=cv.parentNode.getBoundingClientRect();if(!r.width)return;sc=r.width/W;g=cvFit(cv,r.width);K=pen(g);draw();}
  function vals(){var v=mode==='free'&&tool==='r'&&RL.v;return tkSer(v?A.concat([{t:'line',p:v.p,q:v.q}]):A);}
  function out(){if(opt.onChange)try{opt.onChange(vals());}catch(e){}}
  var RL=Rul({spots:function(){return tkSpots(P,A);},say:function(t){msg=t||'';},upd:function(){out();ui();draw();}}),rsv=null;
  function ui(){var t=tool==='r'?RL.txt():tool==='p'?(ref?['平行','指を動かすと、定規が平行のまま動く。通したい点まで動かして、はなす。']:['平行','先に、もとになる直線を押す（定規をあてる）。']):['平行の印','印をつける直線を押す。'];
    if(done)t=[mode==='guide'?'できあがり':'できた',mode==='guide'?'正しく作図できた。':'下の結果を見る。'];
    $('.skz-now').innerHTML='<b>今：'+esc(t[0])+'</b><span>'+esc(t[1])+'</span>';$('.skz-msg').textContent=msg;
    $('.tkr').className='tkr'+(tool==='r'?' on':'');$('.tkp').className='tkp'+(tool==='p'?' on':'');$('.tkm').className='tkm'+(tool==='m'?' on':'');$('.skz-rs').style.visibility=tool==='r'?'':'hidden';RL.ui(el,!done);
    if(mode==='guide'){var h='';P.steps.forEach(function(st,j){h+='<span class="'+(done||j<k?(miss[j]?'ng':'ok'):j===k?'now':'')+'">'+(j+1)+' '+esc(st.name)+'</span>';});$('.skz-steps').innerHTML=h;$('.skz-do').textContent=done?'できあがり。':P.steps[k].doing;}}
  function colOf(i){if(mark)return mark.use[i]?GREEN:'#9ca3af';if(mode==='guide')return GREEN;return INK;}
  function draw(){if(!g)return;g.clearRect(0,0,W,H);tkBase(g,K,P);tkDraw(g,K,P,A,{col:colOf,dash:function(i){return mark&&!mark.use[i];},tgc:mode==='guide'?GREEN:INK});
    if(ref&&tool==='p'&&!pv){K.l(ref.L[0],ref.L[1],'#f59e0b',3);var m=[(ref.L[0][0]+ref.L[1][0])/2,(ref.L[0][1]+ref.L[1][1])/2],u=unit2(ref.L[0],ref.L[1]);drawRuler(g,[m[0]-u[0]*90,m[1]-u[1]*90],[m[0]+u[0]*90,m[1]+u[1]*90]);}
    if(pv){if(pv.t==='line'){if(pv.v==='p'){var u2=unit2(pv.p,pv.q);drawRuler(g,[pv.c[0]-u2[0]*90,pv.c[1]-u2[1]*90],[pv.c[0]+u2[0]*90,pv.c[1]+u2[1]*90]);var e2=ext(pv.p,pv.q,400);K.l(e2[0],e2[1],INK,1.6,[4,4]);}}}
    if(tool==='r'&&!done)RL.draw(g,K);
    if(bad){if(bad.t==='line'){var e3=ext(bad.p,bad.q,bad.v==='p'?400:0);K.l(e3[0],e3[1],NGC,2,[6,5]);}else{var x=tkNearLine(P,A,bad.p,12);tkMark(g,bad.p,x?x.L:[bad.p,[bad.p[0]+1,bad.p[1]]],NGC);}}
    if(hint&&!done){blink(g,K,hint);if(!raf&&root.requestAnimationFrame)raf=root.requestAnimationFrame(function(){raf=null;if(cv.isConnected&&hint)draw();});}}
  function finish(){done=true;msg='';hint=null;var cl=0;Object.keys(miss).forEach(function(j){if(miss[j])cl++;});if(opt.onDone)try{opt.onDone({ok:true,value:tkSer(A),clean:P.steps.length-cl,steps:P.steps.length,miss:miss});}catch(e){}}
  function act(a){bad=null;hint=null;
    if(mode==='guide'){var v=tkCoach(P,A,k,a);if(!v.ok){miss[k]=(miss[k]||0)+1;bad=a;msg=v.msg;if(miss[k]>=2){hint=tkHint(P,A,k,mkd[k]||{});msg+=' 光っている所を見る。';}ui();draw();return;}
      hist.push(JSON.stringify({A:A,k:k,mkd:mkd,rl:rsv}));A.push(a);msg='';
      if(P.steps[k].t==='mk'){mkd[k]=mkd[k]||{};if(mkd[k][v.side]){A.pop();hist.pop();msg='その直線には、もう印がある。もう1本の直線に印をつける。';ui();draw();return;}mkd[k][v.side]=1;if(!(mkd[k].r&&mkd[k].p)){out();ui();draw();return;}}
      k++;if(k>=P.steps.length)finish();else{var nt=P.steps[k].t;tool=nt==='ln'?'r':nt==='par'?'p':'m';ref=null;}out();ui();draw();return;}
    hist.push(JSON.stringify({A:A,k:k,mkd:mkd,rl:rsv}));A.push(a);msg='';out();ui();draw();}
  function pos(e){var r=cv.getBoundingClientRect();return [(e.clientX-r.left)/sc,(e.clientY-r.top)/sc];}
  cv.addEventListener('pointerdown',function(e){if(done)return;var p=pos(e);bad=null;try{cv.setPointerCapture(e.pointerId);}catch(x){}if(e.cancelable)e.preventDefault();
    if(tool==='r'){dn=p;RL.down(p);}
    else if(tool==='p'){if(!ref){var x=tkNearLine(P,A,p,16);if(!x){msg='もとになる直線を押す（線の上を押す）。';ui();draw();return;}ref=x;msg='';ui();draw();return;}dn=p;var u=unit2(ref.L[0],ref.L[1]);pv={t:'line',v:'p',c:p,p:p,q:[p[0]+u[0],p[1]+u[1]]};}
    else{var y=tkNearLine(P,A,p,14);if(!y){msg='印をつける直線の上を押す。';ui();draw();return;}var f=y.seg?(function(){var t=foot(p,y.L[0],y.L[1]);return t;})():foot(p,y.L[0],y.L[1]);act({t:'mk',p:[Math.round(f[0]*10)/10,Math.round(f[1]*10)/10]});return;}
    draw();});
  cv.addEventListener('pointermove',function(e){if(!dn)return;if(tool==='r'){if(e.cancelable)e.preventDefault();RL.move(pos(e));draw();return;}if(!pv)return;if(e.cancelable)e.preventDefault();var p=pos(e);
    if(pv.v==='p'){var u=unit2(ref.L[0],ref.L[1]),n=[-u[1],u[0]],o=(p[0]-ref.L[0][0])*n[0]+(p[1]-ref.L[0][1])*n[1],best=null,bd=9;tkSpots(P,A).forEach(function(s){var oo=(s.p[0]-ref.L[0][0])*n[0]+(s.p[1]-ref.L[0][1])*n[1];if(Math.abs(oo-o)<bd){bd=Math.abs(oo-o);best=s;}});
      var c=best?best.p.slice():[p[0],p[1]];pv={t:'line',v:'p',c:c,p:c,q:[c[0]+u[0]*10,c[1]+u[1]*10],snap:!!best};}
    draw();});
  function rulFire(v){var n=A.length;rsv=RL.save();var o=rsv;RL.clear();act({t:'line',p:v.p.slice(),q:v.q.slice()});rsv=null;if(A.length===n)RL.load(o);ui();draw();}
  RL.wire(el,rulFire,function(){return !done;});
  function up(e){if(dn&&tool==='r'){dn=null;pv=null;RL.up(pos(e));out();ui();draw();return;}if(!dn||!pv){dn=null;return;}var v=pv;dn=null;pv=null;
    if(v.v==='p'){var e=ext(v.p,v.q,500);act({t:'line',v:'p',p:[Math.round(e[0][0]*10)/10,Math.round(e[0][1]*10)/10],q:[Math.round(e[1][0]*10)/10,Math.round(e[1][1]*10)/10]});ref=null;ui();}}
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',function(){dn=null;pv=null;RL.cancel();draw();});
  ['touchstart','touchmove','touchend'].forEach(function(t){cv.addEventListener(t,function(e){if(e.cancelable&&(!e.touches||e.touches.length<2))e.preventDefault();},{passive:false});});
  $('.tkr').onclick=function(){tool='r';RL.clear();ref=null;msg='';ui();draw();};$('.tkp').onclick=function(){tool='p';RL.clear();out();ref=null;msg='';ui();draw();};$('.tkm').onclick=function(){tool='m';RL.clear();out();ref=null;msg='';ui();draw();};
  $('.skz-undo').onclick=function(){if(tool==='r'&&!done&&RL.undo()){bad=null;msg='';out();ui();draw();return;}RL.clear();if(done){done=false;mark=null;$('.skz-out').innerHTML='';}var h=hist.pop();if(h){var o=JSON.parse(h);A=o.A;k=o.k;mkd=o.mkd;if(o.rl){RL.load(o.rl);tool='r';}}bad=null;hint=null;msg='';out();ui();draw();};
  $('.skz-redo').onclick=function(){done=false;mark=null;A=[];hist=[];RL.clear();k=0;mkd={};miss={};bad=null;hint=null;ref=null;tool='r';msg='';$('.skz-out').innerHTML='';out();ui();draw();};
  var fb=$('.skz-fin');if(fb)fb.onclick=function(){if(done)return;if(tool==='r'&&RL.v){msg='まだ線を引いていない。［線を引く］を押す。';ui();draw();return;}done=true;var J=tkResult($('.skz-out'),s,tkSer(A),{w:opt.w});mark=J.mark;if(opt.onDone)try{opt.onDone({ok:J.ok,value:tkSer(A),why:J.why});}catch(e){}ui();draw();};
  var hb=$('.skz-howb');function howOpen(){var w=$('.skz-hw');w.innerHTML='<div class="skz-howbox"><div class="hh"><span>平行な直線のひき方</span><button type="button">とじる</button></div><div class="hwp"></div></div>';w.querySelector('.hh button').onclick=function(){w.innerHTML='';};tkHow(w.querySelector('.hwp'));try{root.localStorage.setItem('ktSkzHowT1','1');}catch(e){}}
  if(hb){hb.onclick=howOpen;var seen='1';try{seen=root.localStorage.getItem('ktSkzHowT1');}catch(e){}if(!seen&&opt.howAuto!==false)howOpen();}
  if(mode==='free'&&opt.value)A=tkParse(opt.value);
  var onRs=function(){if(!cv.isConnected){root.removeEventListener('resize',onRs);return;}fit();};root.addEventListener('resize',onRs);try{if(root.ResizeObserver){var _ro=new root.ResizeObserver(function(){if(!cv.isConnected){_ro.disconnect();return;}fit();});_ro.observe(cv.parentNode);}}catch(eRo){}   /* 2026-12-21 19:29 川上さん（解き直しの作図の画面が白いまま・写真）：幅0のときに置かれた画面は window の resize が来るまで描かれなかった。入れ物の大きさが変わったら描く */ui();fit();if(root.requestAnimationFrame)root.requestAnimationFrame(fit);
  return {value:vals,judge:function(){return tkJudge(s,vals());},reset:function(){$('.skz-redo').onclick();},fit:fit};}
function tkResult(el,s,v,o){css(el);o=o||{};var P=tkProb(s),J=tkJudge(s,v),A=tkParse(v);if(!P){el.innerHTML='';return J;}
  el.innerHTML='<div class="skz-res">'+(o.mk===false?'':'<div class="mk '+(J.ok?'o':'x')+'">'+(J.ok?'◯ 正解':'✕ 不正解')+'</div>')+(J.ok?'':'<div class="h">ちがう所</div><ul class="why">'+whyOne_(P,J.why).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>')
    +(A.length?'<canvas class="skz-mc"></canvas><div class="skz-leg"><div><i style="border-color:'+GREEN+'"></i>正しくかけている</div><div><i style="border-color:#9ca3af;border-top-style:dashed"></i>関係のない線</div></div>':'')
    +(o.kai===false?'':'<div class="skz-kz"><div class="h" style="margin-top:0">解説：正しい作図</div><div class="gk"></div></div>')+'</div>';
  var paint=function(){var c=el.querySelector('.skz-mc');if(!c)return;var w=c.getBoundingClientRect().width||300,g=cvFit(c,w),K=pen(g);g.clearRect(0,0,W,H);tkBase(g,K,P);tkDraw(g,K,P,A,{col:function(i){return J.mark.use[i]?GREEN:'#9ca3af';},dash:function(i){return !J.mark.use[i];},tgc:GREEN});};
  paint();var gk=el.querySelector('.gk');if(gk)tkPlay(gk,s);if(root.requestAnimationFrame)root.requestAnimationFrame(paint);return J;}
function tkModel(el,s){css(el);el.innerHTML='<div class="skz-res"><div class="skz-kz"><div class="h" style="margin-top:0">解説：正しい作図</div><div class="gk"></div></div></div>';tkPlay(el.querySelector('.gk'),s);}
function tkSvg(s){var P=tkProb(s);if(!P)return '';var r=function(x){return Math.round(x*10)/10;},h='';P.segs.forEach(function(q){h+='<line x1="'+r(q[0][0])+'" y1="'+r(q[0][1])+'" x2="'+r(q[1][0])+'" y2="'+r(q[1][1])+'" stroke="#111" stroke-width="2" stroke-linecap="round"/>';});
  P.names.forEach(function(n){var p=P.pts[n],d=dist(p,P.c)||1;h+='<circle cx="'+r(p[0])+'" cy="'+r(p[1])+'" r="2.6" fill="#111"/><text x="'+r(p[0]+(p[0]-P.c[0])/d*14)+'" y="'+r(p[1]+(p[1]-P.c[1])/d*14+5)+'" font-size="14" font-weight="700" text-anchor="middle" fill="#111">'+esc(n)+'</text>';});
  return '<svg class="skzp" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg">'+h+'</svg>';}
/* 解説の［再生］：フォレスタ中2 p184 の手順の文。定規・三角定規をすべらせる動き・平行の印・交点の名前・答えの直線（緑） */
function tkItems(kind){if(kind==='quad')return ['❶ 辺 BC を右側に延長する。','❷ 対角線 AC をひく。','❸ 頂点 D を通り、対角線 AC に平行な直線をひき、平行の印をつける。','❹ ❶との交点に E と書き、直線 AE をひく。'];
  if(kind==='pent')return ['❶ 辺 CD を両側に延長する。','❷ 対角線 AC をひく。頂点 B を通り、AC に平行な直線をひき、平行の印をつける。','❸ ❶との交点に F と書く。','❹ 対角線 AD をひく。頂点 E を通り、AD に平行な直線をひき、平行の印をつける。','❺ ❶との交点に G と書き、直線 AF、AG をひく。'];
  return ['❶ 線分 PR をひく。','❷ 点 Q を通り PR と平行な直線をひき、平行の印をつける。','❸ BC との交点に S と書き、直線 PS をひく。'];}
function tkPi(kind,j){if(kind==='quad')return [0,1,2,2,3][j];if(kind==='pent')return [0,1,1,1,3,3,3,4,4][j];return [0,1,1,2][j];}
function tkOps(s){var P=tkProb(s),ops=[],DONE=[],A=[];
  P.steps.forEach(function(st,j){var pi=tkPi(P.kind,j);
    if(st.t==='ln'){var a=P.pts[st.a],b=P.pts[st.b],e=st.ext?(st.a==='C'?[P.tg.F,P.tg.G]:[a,P.tg.E]):[a,b];if(st.ext&&st.a!=='C'){var E2=ext(e[0],e[1],14);e=[a,E2[1]];}else if(st.ext){var E3=ext(e[0],e[1],14);e=E3;}if(st.ans)e=[a,P.tg[st.b]];
      var col=st.ans?SHU:GRAY,L={t:'line',p:e[0],q:e[1]};
      ops.push({pi:pi,at:[(e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2],cap:st.ans?'定規で、答えの直線 '+st.a+st.b+' をひく。':(st.ext?'定規で、'+st.a+st.b+' を延長する。':'定規で、'+st.name+'をひく。'),d:1100,f:function(g,K,t){drawRuler(g,e[0],e[1],{alpha:Math.min(1,t*3)*0.85});var q=[e[0][0]+(e[1][0]-e[0][0])*t,e[0][1]+(e[1][1]-e[0][1])*t];K.l(e[0],q,col,st.ans?3:2);}});
      DONE.push({k:ops.length,f:function(g,K){K.l(e[0],e[1],col,st.ans?3:2);}});}
    else if(st.t==='par'){var r=tkLine(P,st.r[0],st.r[1]),p=P.pts[st.p],u=unit2(r[0],r[1]),m=[(r[0][0]+r[1][0])/2,(r[0][1]+r[1][1])/2],n=[-u[1],u[0]],off=(p[0]-m[0])*n[0]+(p[1]-m[1])*n[1],pp=[m[0]+n[0]*off,m[1]+n[1]*off],tg=P.tg[st.nm],L2=[p,tg],E4=ext(L2[0],L2[1],20);
      ops.push({pi:pi,at:m,cap:'［平行］で、定規を '+st.r.join('')+' にあてる。',d:900,f:function(g,K,t){K.l(r[0],r[1],'#f59e0b',3);drawRuler(g,[m[0]-u[0]*90,m[1]-u[1]*90],[m[0]+u[0]*90,m[1]+u[1]*90],{alpha:Math.min(1,t*2)*0.85});}});
      ops.push({pi:pi,at:p,cap:'定規を平行のまま、点 '+st.p+' までずらして、直線をひく。',d:1600,f:function(g,K,t){var e=Math.min(1,t*1.6),c=[m[0]+(pp[0]-m[0])*e,m[1]+(pp[1]-m[1])*e];drawRuler(g,[c[0]-u[0]*90,c[1]-u[1]*90],[c[0]+u[0]*90,c[1]+u[1]*90]);if(t>0.62){var f=(t-0.62)/0.38;K.l(E4[0],[E4[0][0]+(E4[1][0]-E4[0][0])*f,E4[0][1]+(E4[1][1]-E4[0][1])*f],GRAY,2);}}});
      DONE.push({k:ops.length,f:function(g,K){K.l(E4[0],E4[1],GRAY,2);}});}
    else{var ps=P.steps[st.of],r2=tkLine(P,ps.r[0],ps.r[1]),pl=[P.pts[ps.p],P.tg[ps.nm]],m1=[(r2[0][0]+r2[1][0])/2,(r2[0][1]+r2[1][1])/2],m2=[(pl[0][0]+pl[1][0])/2,(pl[0][1]+pl[1][1])/2],two=st.of>2,tg2=P.tg[ps.nm],lb=function(g,K){K.d(tg2,4,SHU);K.t(ps.nm,tg2[0]+(tg2[0]-P.c[0]>=0?12:-12),tg2[1]+12,14,SHU);};
      ops.push({pi:pi,at:m2,cap:'平行の印をつける（つけないと減点）。交点に '+ps.nm+' と書く。',d:1000,f:function(g,K,t){if(t>0.2)tkMark(g,m1,r2,SHU,two);if(t>0.5)tkMark(g,m2,pl,SHU,two);if(t>0.8)lb(g,K);}});
      DONE.push({k:ops.length,f:function(g,K){tkMark(g,m1,r2,SHU,two);tkMark(g,m2,pl,SHU,two);lb(g,K);}});}});
  var items=tkItems(P.kind);
  return {plan:{head:'',items:items,mark:true},ops:ops,end:['できあがり',P.kind==='ore'?'それぞれの部分の面積は変わらない。':'もとの図形と面積が等しい三角形ができた。'],base:function(g,K){tkBase(g,K,P);},done:function(g,K,i){DONE.forEach(function(x){if(x.k<=i)x.f(g,K);});}};}
function tkPlay(el,s,o){return player(el,tkOps(s),o);}
/* 平行な直線のひき方（使い方）：問題とは別の直線 XY と点 P で、指の動きを見せる */
function tkHow(el){css(el);var X=[60,200],Y=[280,230],Pp=[150,110],u=unit2(X,Y),m=[(X[0]+Y[0])/2,(X[1]+Y[1])/2],n=[-u[1],u[0]],off=(Pp[0]-m[0])*n[0]+(Pp[1]-m[1])*n[1],pp=[m[0]+n[0]*off,m[1]+n[1]*off],E=ext([Pp,[Pp[0]+u[0],Pp[1]+u[1]]][0],[Pp[0]+u[0],Pp[1]+u[1]],400),ops=[];
  var base=function(g,K){K.l(X,Y,'#111',2);K.d(X,3,'#111');K.d(Y,3,'#111');K.t('X',X[0]-10,X[1]+12,14);K.t('Y',Y[0]+10,Y[1]+12,14);K.d(Pp,3.4,'#111');K.t('P',Pp[0]-12,Pp[1]-10,14);};
  ops.push({at:m,fp:function(){return {p:m,down:true};},cap:'［平行］を押してから、もとになる直線 XY を押す。',d:1200,f:function(g,K){K.l(X,Y,'#f59e0b',3);drawRuler(g,[m[0]-u[0]*90,m[1]-u[1]*90],[m[0]+u[0]*90,m[1]+u[1]*90]);drawFinger(g,m,true);}});
  ops.push({at:pp,fp:function(t){return {p:[m[0]+(pp[0]-m[0])*t,m[1]+(pp[1]-m[1])*t],down:true};},cap:'指を動かすと、定規が XY と平行のまま動く。P まで動かす。',d:2000,f:function(g,K,t){var c=[m[0]+(pp[0]-m[0])*t,m[1]+(pp[1]-m[1])*t];drawRuler(g,[c[0]-u[0]*90,c[1]-u[1]*90],[c[0]+u[0]*90,c[1]+u[1]*90]);drawFinger(g,c,true);}});
  ops.push({at:pp,cap:'指をはなすと、P を通り XY に平行な直線がひける。',d:1000,f:function(g,K){K.l(E[0],E[1],INK,2);}});
  ops.push({at:pp,cap:'［平行の印］で、XY と、いまの直線を押して印をつける。',d:1000,f:function(g,K){K.l(E[0],E[1],INK,2);tkMark(g,m,[X,Y],INK);tkMark(g,Pp,[X,Y],INK);}});
  return player(el,{plan:null,ops:ops,end:['','まちがえたら［1つ戻す］。'],base:base,done:function(g,K,i){if(i>=ops.length){K.l(E[0],E[1],INK,2);tkMark(g,m,[X,Y],INK);tkMark(g,Pp,[X,Y],INK);}}},{start:0,auto:true});}

var API={V:'20261222a',kaiPlay:kaiPlay,howto:howto,gridMount:gMount,gridPlay:gridPlay,
  /* 2026-12-15 方眼の図形の移動（sk.grid）は gMount・gJudge・gResult・gModel・gSvg。ほかはコンパスと定規の作図 */
  /* 2026-12-15 13:1x 面積の等しい三角形の作図（sk.tk）は tkMount・tkJudge・tkResult・tkModel・tkSvg */
  svg:function(sk,o){return gIs(sk)?gSvg(sk):tkIs(sk)?tkSvg(sk):svg(sk,o);},can:function(sk){return gIs(sk)||(tkIs(sk)&&!!tkProb(sk))||!!prob(sk);},mount:function(el,sk,opt){return gIs(sk)?gMount(el,sk,opt):tkIs(sk)?tkMount(el,sk,opt):mount(el,sk,opt);},judge:function(sk,v){return gIs(sk)?gJudge(sk,v):tkIs(sk)?tkJudge(sk,v):judge(sk,v);},result:function(el,sk,v,o){return gIs(sk)?gResult(el,sk,v,o):tkIs(sk)?tkResult(el,sk,v,o):result(el,sk,v,o);},model:function(el,sk,o){return gIs(sk)?gModel(el,sk,o):tkIs(sk)?tkModel(el,sk,o):model(el,sk,o);},
  _k:{tkProb:tkProb,tkSer:tkSer,tkParse:tkParse,tkJudge:tkJudge},_g:{gxf:gxf,gAns:gAns,gFoot:gFoot,gJudge:gJudge,gParse:gParse,gSer:gSer,gTarget:gTarget,gStart:gStart,gNs:gNs,gOnL:gOnL},_t:{prob:prob,hintOf:hintOf,coach:coach,spots:spots,diag:diag,step:step,newState:newState,ser:ser,parse:parse,modelOf:modelOf,cc:cc,ang:ang,dist:dist,arcAt:arcAt,abisGeo:abisGeo,perpCD:perpCD,nearSpot:nearSpot,inBox:inBox,unit2:unit2,rot:rotv,gpt:gpt}};
root.ktSakuzu=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
