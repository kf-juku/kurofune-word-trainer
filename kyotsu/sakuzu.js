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
  function T(p){return [W/2+(p[0]-cx)*k,H/2-(p[1]-cy)*k];}
  names.forEach(function(n){P.pts[n]=T(raw[n]);});P.k=k;
  var bad=false;function pp(n){if(!P.pts[n])bad=true;return P.pts[n]||[0,0];}
  (sk.segs||[]).forEach(function(q){P.base.push({p:pp(q[0]),q:pp(q[1]),thin:q[2]&&q[2].w==='c'});});
  (sk.lines||[]).forEach(function(q){var e=ext(pp(q[0]),pp(q[1]),600);P.base.push({p:e[0],q:e[1],thin:q[2]&&q[2].w==='c'});});
  (sk.rays||[]).forEach(function(q){var e=ext(pp(q[0]),pp(q[1]),600);P.base.push({p:pp(q[0]),q:e[1]});});
  AR.forEach(function(q){P.figs.push({c:pp(q[0]),r:q[1]*k,a0:-q[3]*Math.PI/180,a1:-q[2]*Math.PI/180});});
  if(bad)return null;
  for(i=0;i<sk.steps.length;i++){var s=sk.steps[i];
    if(s.k==='bis'){if(!P.pts[s.a]||!P.pts[s.b]||s.ca||s.cb||s.rb||(s.draw&&s.draw!=='XY'))return null;P.goals.push({k:'bis',a:s.a,b:s.b,id:String(s.id||''),title:'線分 '+s.a+s.b+' の垂直二等分線'});}
    else if(s.k==='abis'){if(!P.pts[s.o]||!P.pts[s.a]||!P.pts[s.b]||(s.mode&&s.mode!=='ok'))return null;P.goals.push({k:'abis',o:s.o,a:s.a,b:s.b,id:String(s.id||''),title:'∠'+s.a+s.o+s.b+' の二等分線'});}
    else if(s.k==='meet'){if(P.meet)return null;P.meet={a:s.a,b:s.b,nm:s.nm||'P'};}
    else return null;}
  if(!P.goals.length||P.goals.length>2)return null;
  if(P.goals.length===2&&!P.meet)return null;
  /* 目標の線（正しい線） */
  P.goals.forEach(function(g){if(g.k==='bis'){var A=P.pts[g.a],B=P.pts[g.b],m=[(A[0]+B[0])/2,(A[1]+B[1])/2];g.line=[m,[m[0]-(B[1]-A[1]),m[1]+(B[0]-A[0])]];}
    else{var O=P.pts[g.o],t=bisDir(O,P.pts[g.a],P.pts[g.b]);g.line=[O,[O[0]+100*Math.cos(t),O[1]+100*Math.sin(t)]];}});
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
    else L=[['針を置く',rd?'次の作図にうつる。コンパスの針を置く点を押す。':'最初にコンパスの針を置く点を押す。'],[rd?'開き':'開きを決める',rd?'開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。':'針の点から指を動かして、開きを決める。'],['弧をかく','指を動かして、角の2つの辺の両方に交わる弧をかく。'],['針を置く','次に針を置く点を押す。'],['開き','開きを変えるなら［開きを決める］を押して決め直す。今のままでよければ、弧をかく。'],['弧をかく','角の内側に弧をかく。'],['針を置く','次に針を置く点を押す。'],['弧をかく','開きを変えずに、角の内側に弧をかく。'],['半直線を引く','定規にかえて、'+g.o+' から2つの弧の交点を通る半直線を引く。']];
    L.forEach(function(x,j){o.push({g:gi,j:j,name:x[0],doing:x[1]});});});return o;}
function mkKai(P){var o=[];if(P.goals.length===1){var g=P.goals[0];if(g.k==='bis')o=['点 '+g.a+'、'+g.b+' を中心として、同じ半径の円をかく（半径は '+g.a+g.b+' の半分より長く）','2つの円の交点を通る直線を引く'];else o=['点 '+g.o+' を中心として円をかき、角の2つの辺と交わらせる','その2つの交点を中心として、同じ半径の円をかく','その交点と点 '+g.o+' を通る半直線を引く'];}
  else P.goals.forEach(function(g){o.push(g.title+'を作図する');});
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
  if(!r1s.length){R.stage=1;R.wrong=IO;R.why=[no+' を中心にした弧が、辺 '+no+na+' と辺 '+no+nb+' の両方に交わっていない。'];return R;}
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
function diag(P,S){var V=P.pts,R={ok:false,used:[],wrong:[],ans:[],why:[],pt:null},Ds,okD,ng,taken={},extra=[],fails,multi=P.goals.length>1;
  function add(L,i){if(L.indexOf(i)<0)L.push(i);}
  if(!S.acts.length){R.why=['まだ何もかいていない。'];return R;}
  if(P.tri){Ds=pairsOf(P,0).map(function(e){var d=dBis(S,V[e[0]],V[e[1]],e[0],e[1]);d.e=e;return d;});okD=Ds.filter(function(d){return d.ok;});R.ok=okD.length>=2;
    okD.forEach(function(d){d.used.forEach(function(i){add(R.used,i);});add(R.ans,d.ans);taken[d.ans]=1;});
    if(!R.ok){R.why=[okD.length?'垂直二等分線が1本しかかけていない。'+P.ptn+' を決めるには、別の2点でもう1本かく。':P.ptn+' は、2本の垂直二等分線が交わる点。垂直二等分線が、まだ1本もかけていない。'];
      ng=Ds.filter(function(d){return !d.ok&&d.stage>=2;}).sort(function(a,b){return b.stage-a.stage;})[0];if(!ng&&!okD.length)ng=Ds.filter(function(d){return d.stage===1;})[0];
      if(ng){R.why.push(ng.e.join('')+'：'+ng.why.join(' '));ng.used.forEach(function(i){add(R.used,i);});ng.wrong.forEach(function(i){if(R.used.indexOf(i)<0)add(R.wrong,i);});}}}
  else{Ds=P.goals.map(function(g){return g.k==='bis'?dBis(S,V[g.a],V[g.b],g.a,g.b):dAbis(S,V[g.o],V[g.a],V[g.b],g.o,g.a,g.b);});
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
function coach(P,S,a){var st=P.steps[S.k],g=P.goals[st.g];return g.k==='bis'?coachBis(P,S,st,a):coachAbis(P,S,st,g,a);}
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
function coachAbis(P,S,st,g,a){var V=P.pts,O=V[g.o],G=abisGeo(O,V[g.a],V[g.b]),j=st.j,rd=st.g>0,m=S.m,CD,C,D,X,c,L,dd;
  function r1ok(r){return r>G.lim*0.26&&r<G.lim*0.9;}
  if(j===0){if(a.t!=='needle')return no(rd?'次の作図にうつる。コンパスで、針を置く点を押す。':'最初は、コンパスで針を置く点を押す。');return a.n===g.o?yes():no('ここで針を置くのは、角の頂点 '+g.o+'。');}
  if(j===1){if(a.t==='open'){if(a.r<=G.lim*0.26)return no('開きがせまい。もう少し広げる。');if(a.r>=G.lim*0.9)return no('開きが広すぎる。弧が角の2つの辺の両方と交わるようにする。');return yes();}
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
function drawBase(P,K){P.base.forEach(function(b){K.l(b.p,b.q,'#111',b.thin?1.1:2);});P.figs.forEach(function(f){K.a(f,'#111',2);});}
function drawLabels(P,K,pt,ptc){var n;for(n in P.pts){var p=P.pts[n],L=P.lab[n];if(L.dot)K.d(p,3.6,'#111');if(L.t)K.t(L.t,Math.max(12,Math.min(W-12,p[0]+L.off[0])),Math.max(12,Math.min(H-12,p[1]+L.off[1])),15);}
  if(pt){K.d(pt,5.5,ptc);K.t(P.ptn,Math.min(W-12,pt[0]+13),Math.max(12,pt[1]-11),16);}}
function drawActs(P,K,acts,mark){acts.forEach(function(a,i){var col=a.t==='arc'?GRAY:'#1f2937',w=a.t==='arc'?1.7:2,ds=null;
    if(mark){if(mark.ans.indexOf(i)>=0){col=GREEN;w=3.2;}else if(mark.used.indexOf(i)>=0){col=GREEN;w=2.6;}else if(mark.wrong.indexOf(i)>=0){col=NGC;w=2.2;ds=[7,5];}else{col='#9ca3af';w=1.3;ds=[2,5];}}
    if(a.t==='arc')K.a(a,col,w,ds);else K.l(a.p,a.q,col,w,ds);});}
function modelOf(P){var o={arcs:[],sub:[],line:null,pt:P.pt||null},multi=P.goals.length>1||!!P.pt;
  P.goals.forEach(function(g){var V=P.pts,L;if(g.k==='bis'){var A=V[g.a],B=V[g.b],r=dist(A,B)*(multi?0.62:0.66),X=cc(A,r,B,r);o.arcs.push(arcAt(A,B,r,1.2),arcAt(B,A,r,1.2));L=ext(X[0],X[1],multi?16:22);if(P.pt&&!P.tri){var e=ext(X[0],X[1],400);L=[dist(P.pt,X[0])<dist(P.pt,X[1])?X[1]:X[0],P.pt];L=ext(L[0],L[1],16);}}
    else{var O=V[g.o],G=abisGeo(O,V[g.a],V[g.b]),r1=G.lim*0.5,CD=G.cd(r1),r2=dist(CD[0],CD[1])*0.8,Xp=G.far(CD[0],CD[1],r2),lo=Math.min(G.tA,G.tB),hi=Math.max(G.tA,G.tB);if(hi-lo>Math.PI){var t=lo;lo=hi;hi=t+2*Math.PI;}
      o.arcs.push({t:'arc',c:O,r:r1,a0:lo-0.22,a1:hi+0.22},arcAt(CD[0],Xp,r2,0.45),arcAt(CD[1],Xp,r2,0.45));L=[O,ext(O,P.pt&&dist(O,P.pt)>dist(O,Xp)?P.pt:Xp,40)[1]];}
    if(multi)o.sub.push(L);else o.line=L;});return o;}
function cvFit(c,w){var d=(root.devicePixelRatio||1),g=c.getContext('2d');c.width=Math.round(w*d);c.height=Math.round(w*H/W*d);g.setTransform(d*w/W,0,0,d*w/W,0,0);g.lineCap='round';g.lineJoin='round';return g;}
function drawModel(c,P){var w=c.getBoundingClientRect().width||300,g=cvFit(c,w),K=pen(g),M=modelOf(P);g.clearRect(0,0,W,H);drawBase(P,K);M.arcs.forEach(function(a){K.a(a,GRAY,1.6);});M.sub.forEach(function(l){K.l(l[0],l[1],GRAY,1.8);});if(M.line)K.l(M.line[0],M.line[1],SHU,3);drawLabels(P,K,M.pt,SHU);}
function drawMine(c,P,acts,mark,pt){var w=c.getBoundingClientRect().width||300,g=cvFit(c,w),K=pen(g);g.clearRect(0,0,W,H);drawBase(P,K);drawActs(P,K,acts,mark);drawLabels(P,K,pt,GREEN);}

/* ---- 見た目 ---- */
var CSS='.skz{touch-action:pan-y pinch-zoom;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;color:var(--ink,#111827);font-size:15px;line-height:1.6;text-align:left}'
+'.skz button{touch-action:manipulation;font:inherit;cursor:pointer;color:inherit}'
+'.skz-steps{display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap}.skz-steps span{flex:none;white-space:nowrap;font-size:12px;border:1px solid var(--dash,#d1d5db);border-radius:999px;padding:2px 9px;color:var(--sub,#6b7280)}'
+'.skz-steps span.now{border-color:var(--accent,#005AFF);color:var(--accent,#005AFF);font-weight:700}.skz-steps span.ok{border-color:var(--ok,#178050);color:var(--ok,#178050)}.skz-steps span.ng{border-color:var(--ng,#d13a22);color:var(--ng,#d13a22)}'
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
  A.forEach(function(a){P.base.forEach(function(s){segCirc(s.p,s.q,a.c,a.r).forEach(function(x){if(has(a,ang(a.c,x),-0.03))o.push({p:x});});});});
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
  function ui(){var h='';if(mode==='guide'){P.steps.forEach(function(s,i){h+='<span class="'+(S.done||i<S.k?(S.miss[i]?'ng':'ok'):i===S.k?'now':'')+'">'+(i+1)+' '+s.name+'</span>';});$('.skz-steps').innerHTML=h;$('.skz-do').textContent=S.done?'できあがり。':P.steps[S.k].doing;}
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
  P.base.forEach(function(b){h+='<line x1="'+r(b.p[0])+'" y1="'+r(b.p[1])+'" x2="'+r(b.q[0])+'" y2="'+r(b.q[1])+'" stroke="#111" stroke-width="'+(b.thin?1.1:2)+'" stroke-linecap="round"/>';});
  P.figs.forEach(function(f){var x0=f.c[0]+f.r*Math.cos(f.a0),y0=f.c[1]+f.r*Math.sin(f.a0),x1=f.c[0]+f.r*Math.cos(f.a1),y1=f.c[1]+f.r*Math.sin(f.a1),big=(f.a1-f.a0)>Math.PI?1:0;
    h+=(f.a1-f.a0>=Math.PI*2-0.02)?'<circle cx="'+r(f.c[0])+'" cy="'+r(f.c[1])+'" r="'+r(f.r)+'" fill="none" stroke="#111" stroke-width="2"/>':'<path d="M'+r(x0)+' '+r(y0)+' A'+r(f.r)+' '+r(f.r)+' 0 '+big+' 1 '+r(x1)+' '+r(y1)+'" fill="none" stroke="#111" stroke-width="2"/>';});
  for(n in P.pts){var p=P.pts[n],L=P.lab[n];if(L.dot)h+='<circle cx="'+r(p[0])+'" cy="'+r(p[1])+'" r="3.4" fill="#111"/>';
    if(L.t)h+='<text x="'+r(Math.max(12,Math.min(W-12,p[0]+L.off[0])))+'" y="'+r(Math.max(12,Math.min(H-12,p[1]+L.off[1]))+5)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#111">'+esc(L.t)+'</text>';}
  return '<svg class="'+(o.cls||'skzp')+'" viewBox="0 0 '+W+' '+H+'" width="'+(o.w||W)+'" height="'+r((o.w||W)*H/W)+'" role="img" aria-label="作図する図">'+h+'</svg>';}
var API={V:'20261215a',svg:svg,can:function(sk){return !!prob(sk);},mount:mount,judge:judge,result:result,model:model,
  _t:{prob:prob,diag:diag,step:step,newState:newState,ser:ser,parse:parse,modelOf:modelOf,cc:cc,ang:ang,dist:dist,arcAt:arcAt,abisGeo:abisGeo}};
root.ktSakuzu=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
