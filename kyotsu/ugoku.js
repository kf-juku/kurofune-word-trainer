/* kyotsu/ugoku.js：解説の中の動く図（等積変形・動点・重なる図形で共通）。2026-12-28 質問HB ア（川上さん 12-27 20:08「平行線から点を動かして、等積変形するの入れて欲しい」「動点pとか、図形が動いて重なるのとかも同様です…統一で」）
   どれも［▶ 動かす］・つまみ・図の点を指で動かす、の3つで同じに動く。
   使う所：解説の行の印「@動く図:種類|中身」→ kyotsu/toku_app.js の WTXT が <kt-ug> にする。画面に見えたときに初めてこのファイルを読む。紙には出さない
   印の書き方（正＝仕様書\\共通部品_kyotsu_作りと決まり.md）：
     @動く図:等積変形|A58,18,-6,-9 B18,104,-9,6 …（点 x,y,字のずれ）|AB BC …（引く線）|ABE>ACE:AD∥BC …（元の三角形>動かしたあと:使う平行線。ABO=DCO-OBC:ABC,DBC＝△ABC と △DBC から同じ △OBC をひく段）
     @動く図:動点|BC|AB=6,BC=16,v=2,k=39      長方形。P は B → C。△ABP
     @動く図:動点|AB|AB=8,AD=7,v=2,k=21       長方形。P は A → B。△APD
     @動く図:動点|BCA|BC=6,CA=9,v=3            ∠C＝90°の三角形。P は B → C → A。△ABP
     @動く図:動点|ABCD|AB=3,AD=8,v=1           長方形。P は A → B → C → D。△APD
     @動く図:動点|PQ|AB=8,AD=8,v=2,w=1         長方形（A は左下）。P は A → B → C・Q は A から D の方へ。△APQ
     @動く図:重なり|三角形|a=6,b=10,v=2          直角をはさむ辺が a の直角二等辺三角形が、横 b の長方形に、45° の角から先に入る（2026-12-28 直した：前は直角の角が先に入る図で、重なりは台形になるのに三角形をぬっていた）
     @動く図:作図|番号                          作図の問題。人が書かない（toku_app.js が問題の sk から自動で入れる）
     k＝面積がいくつになる時を聞く問題の、その面積（つまみが止まる・グラフに線が出る） */
(function(){
var C={r:'#e23b00',b:'#005AFF',g:'#00875f',k:'#16181d',s:'#5b6472'},NS='http://www.w3.org/2000/svg';
var CSS=
'.ug{border:1px solid var(--tk-line2,#c9d1dc);border-radius:14px;padding:12px;background:var(--tk-surface,#fff);color:var(--tk-ink,#16181d);font-size:16px;line-height:1.6;font-weight:400;text-align:left}.ug *{box-sizing:border-box}.ug-st{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.ug button{font:inherit;font-weight:700;cursor:pointer;touch-action:manipulation}'
+'.ug-st button{min-height:44px;padding:6px 12px;border:1.5px solid var(--tk-faint,#8a94a3);border-radius:10px;background:none;color:inherit;font-size:15px;line-height:1.3}.ug-st button.on{background:var(--tk-ink,#16181d);color:var(--tk-surface,#fff);border-color:var(--tk-ink,#16181d)}'
+'.ug-fg{display:flex;gap:10px;align-items:stretch;flex-wrap:wrap}.ug-fg svg{display:block;flex:1 1 300px;min-width:0;width:100%;max-height:52vh;-webkit-user-select:none;user-select:none}.ug-fg svg.gr{flex:1 1 240px}.ug-h{cursor:grab;touch-action:none}'
+'.ug-ct{display:flex;gap:10px;align-items:flex-end;margin-top:6px}.ug-ct .pl{flex:none;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:#005AFF;color:#fff;display:flex;align-items:center;justify-content:center}.ug-ct .pl svg{width:20px;height:20px;margin:0}.ug-ct input{flex:1;min-width:0;height:44px;accent-color:#005AFF}'
+'.ug-m{margin-top:8px;padding:10px 12px;border-radius:10px;background:var(--tk-bg,#f1f4f9);font-size:16px;line-height:1.7;min-height:80px}'
+'.ug-st small{display:block;font-size:13px;font-weight:700;opacity:.8}.ug-f{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.1;font-size:.82em;margin:0 2px}.ug-f i{font-style:normal;padding:0 3px}.ug-f i:first-child{border-bottom:1.6px solid currentColor}.ug-tb{border-collapse:collapse;margin-top:8px;width:100%}.ug-tb th{width:3.4em;text-align:left;vertical-align:top;font-size:14px;padding:6px 6px 6px 0;color:var(--tk-sub,#5b6472);white-space:nowrap}.ug-tb td{padding:5px 0;border-top:1px solid var(--tk-line2,#d5dbe5)}.ug-tb th{border-top:1px solid var(--tk-line2,#d5dbe5)}.ug-w th{width:7.6em;white-space:normal;color:inherit}@media(max-width:560px){.ug{padding:10px 8px}.ug-st{gap:5px}.ug-st button{padding:5px 9px;font-size:14px}.ug-m{padding:9px 10px;font-size:15px}.ug-w th{width:5.6em}}'
+'.ug-rl{position:relative;flex:1;min-width:0;padding-top:46px}.ug-rl.no{padding-top:0}.ug-rl input{display:block;width:100%;margin:0}.ug-mk{position:absolute;top:0;font-size:13px;font-weight:800;line-height:1.25;text-align:center;transform:translateX(-50%);white-space:nowrap}.ug-mk:first-of-type{transform:none}.ug-mk.e{transform:translateX(-100%)}.ug-sg{position:absolute;top:34px;height:16px;font-size:11px;font-weight:700;line-height:15px;text-align:center;border:1.5px solid var(--tk-faint,#8a94a3);border-radius:4px;background:none;overflow:hidden;white-space:nowrap}.ug-sg.on{background:#ffe08a;border-color:#a87900;color:#16181d}.ug-m b.r{color:#c23300}.ug-m b.b{color:#005AFF}.ug-m .big{font-size:18px;font-weight:800}';
var P=function(a){return a[0].toFixed(1)+','+a[1].toFixed(1);},L=function(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
var pg=function(p,f,o,st){return '<polygon points="'+p.map(P).join(' ')+'" fill="'+f+'" fill-opacity="'+o+'" stroke="'+(st||'none')+'" stroke-width="3" stroke-linejoin="round"/>';};
var ln=function(a,b,c,w,d){return '<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" stroke="'+(c||C.k)+'" stroke-width="'+(w||2)+'" stroke-linecap="round"'+(d?' stroke-dasharray="'+d+'"':'')+'/>';};
var tx=function(p,s,c,z,an){return '<text x="'+p[0].toFixed(1)+'" y="'+p[1].toFixed(1)+'" font-size="'+(z||18)+'" font-weight="700" text-anchor="'+(an||'middle')+'" fill="'+(c||C.k)+'" stroke="#fff" stroke-width="5" paint-order="stroke">'+s+'</text>';};
/* 図の中の分数は、分子と分母を上下に並べて線を引く（½ のような1文字の分数は使わない。2026-12-27 21:13 川上さん） */
var fr=function(p,a,n,d,b,c,z){var w=function(t){var n=0;for(var i=0;i<t.length;i++)n+=t.charCodeAt(i)>255?1:.62;return n*z;},W=w(a)+z*.8+w(b),x=p[0]-W/2,m=x+w(a)+z*.4,y=p[1]-z*.35;return tx([x,p[1]],a,c,z,'start')+tx([m,y-3],n,c,z*.86)+tx([m,y+z*.86],d,c,z*.86)+ln([m-z*.36,y],[m+z*.36,y],c,1.8)+tx([m+z*.44,p[1]],b,c,z,'start');};
var hd=function(p,c){return '<g class="ug-h"><circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="26" fill="'+(c||C.r)+'" fill-opacity=".14"/><circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="8" fill="'+(c||C.r)+'" stroke="#fff" stroke-width="2.5"/></g>';};
function ar(a,b,n){var m=L(a,b,.5),D=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/D,(b[1]-a[1])/D],s='';for(var i=0;i<n;i++){var q=[m[0]+u[0]*(i*8-4),m[1]+u[1]*(i*8-4)];s+='<path d="M'+P([q[0]-u[0]*8-u[1]*6,q[1]-u[1]*8+u[0]*6])+' L'+P(q)+' L'+P([q[0]-u[0]*8+u[1]*6,q[1]-u[1]*8-u[0]*6])+'" fill="none" stroke="'+C.b+'" stroke-width="2.5"/>';}return s;}
function fmt(n){return String(Math.round(n*100)/100);}
/* 変域のある図（動点・重なる図形）：変域ごとのボタン・つまみの上の目盛り・グラフの帯・説明の4か所を、同じ変域でそろえて変える。
   色＝面積 朱・底辺 緑・高さ 青・動いた長さ（x が出てくる所）紫 */
var F='<span class="ug-f"><i>1</i><i>2</i></span>',V_='#7a3cc2';
var cl=function(c,t){return '<b style="color:'+c+'">'+t+'</b>';};
var sq=function(p,u,v,k){k=k||11;return '<path d="M'+P([p[0]+u[0]*k,p[1]+u[1]*k])+' L'+P([p[0]+(u[0]+v[0])*k,p[1]+(u[1]+v[1])*k])+' L'+P([p[0]+v[0]*k,p[1]+v[1]*k])+'" fill="none" stroke="'+C.k+'" stroke-width="1.8"/>';};
var rows=function(a){return '<table class="ug-tb">'+a.map(function(r){return '<tr><th>'+r[0]+'</th><td>'+r[1]+'</td></tr>';}).join('')+'</table>';};
/* 1. 等積変形 */
function touseki(ps,segs,sts){
  var V={},O={},mx=0,my=0,xs=[],ys=[];ps.split(' ').forEach(function(t){var k=t.charAt(0),n=t.slice(1).split(',').map(Number);V[k]=[n[0],n[1]];O[k]=[n[2]||0,n[3]||0];xs.push(n[0]);ys.push(n[1]);});
  var x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys),z=Math.min(420/(x1-x0),290/(y1-y0)),W=(x1-x0)*z+80,H=(y1-y0)*z+80;
  Object.keys(V).forEach(function(k){V[k]=[(V[k][0]-x0)*z+40,(V[k][1]-y0)*z+36];var d=Math.hypot(O[k][0],O[k][1])||1;O[k]=[O[k][0]/d*20,O[k][1]/d*20+6];});
  var L_=segs.split(' '),S=sts.split(' ').map(function(t){var w=/^(\w{3})=(\w{3})-(\w{3}):(\w{3}),(\w{3})$/.exec(t);if(w)return {a:w[1],b:w[2],c:w[3],A:w[4],B:w[5]};var m=t.split(':'),q=m[0].split('>'),a=q[0].split(''),b=q[1].split(''),g=m[1].split('∥');
    return {a:q[0],b:q[1],bs:a.filter(function(c){return b.indexOf(c)>=0;}),p:a.filter(function(c){return b.indexOf(c)<0;})[0],q:b.filter(function(c){return a.indexOf(c)<0;})[0],g:g,h:m[1]};});
  var hiku=function(s,t){var T=function(n){return n.split('').map(function(k){return V[k];});},o=pg(T(s.a),C.r,.26,C.r)+pg(T(s.b),C.r,.26,C.r)+pg(T(s.c),t<1?C.r:'#8a94a3',t<1?.26*(1-t):.16)+L_.map(function(x){return ln(V[x.charAt(0)],V[x.charAt(1)],'#6b7480',1.6);}).join('')+pg(T(s.a),'none',0,C.r)+pg(T(s.b),'none',0,C.r);Object.keys(V).forEach(function(k){o+=tx([V[k][0]+O[k][0],V[k][1]+O[k][1]],k);});return o;};
  return {w:W,h:H,steps:S.map(function(s){return s.c?'同じ △'+s.c+' をひく':'△'+s.a+' → △'+s.b;}),dur:1800,draw:function(i,t){var s=S[i];if(s.c)return hiku(s,t);var p=L(V[s.p],V[s.q],t),b=s.bs.map(function(k){return V[k];}),o='',ya='';
    o=pg([b[0],b[1],V[s.p]],C.b,.10)+pg([b[0],b[1],p],C.r,.26)+L_.map(function(x){return ln(V[x.charAt(0)],V[x.charAt(1)],'#6b7480',1.6);}).join('');
    s.g.forEach(function(x){var u=V[x.charAt(0)],v=V[x.charAt(1)];if((v[0]-u[0])*(V[s.g[0].charAt(1)][0]-V[s.g[0].charAt(0)][0])+(v[1]-u[1])*(V[s.g[0].charAt(1)][1]-V[s.g[0].charAt(0)][1])<0){var w=u;u=v;v=w;}o+=ln(u,v,C.b,4);ya+=ar(u,v,2);});
    /* 動く頂点の通り道（点が辺の外へ出るとき、線がとぎれないように） */
    o+=ln(V[s.p],V[s.q],C.b,4)+pg([b[0],b[1],p],'none',0,C.r)+ln(b[0],b[1],C.g,6)+ya;
    Object.keys(V).forEach(function(k){o+=tx([V[k][0]+O[k][0],V[k][1]+O[k][1]],k);});return o+hd(p);},
   drag:function(i,q){var s=S[i];if(s.c)return 1;var a=V[s.p],b=V[s.q],d=[b[0]-a[0],b[1]-a[1]];return ((q[0]-a[0])*d[0]+(q[1]-a[1])*d[1])/(d[0]*d[0]+d[1]*d[1]);},
   msg:function(i,t){var s=S[i];if(s.c)return '<span class="big">面積が等しい △'+s.A+' と △'+s.B+' から、同じ △'+s.c+' をひく</span><br>△'+s.a+'＝△'+s.A+'−△'+s.c+'<br>△'+s.b+'＝△'+s.B+'−△'+s.c+'<br>→ △'+s.a+'＝△'+s.b;var B=s.bs.join('');return '<span class="big">底辺 '+cl(C.g,B)+' は動かない。高さも変わらない → 面積は同じ</span><br>'+cl(C.b,s.h)+' なので、点 '+s.p+' を '+s.q+' まで動かしても高さは同じ。<br>△'+s.a+'＝△'+s.b;}};
}
/* 数の書き方：1 の係数は書かない・割り切れない数は、分子と分母を上下に並べる */
var gcd=function(a,b){return b?gcd(b,a%b):a;};
var rat=function(v){for(var d=1;d<=60;d++){var n=v*d;if(Math.abs(n-Math.round(n))<1e-7)return [Math.round(n),d];}return [Math.round(v*100),100];};
var num=function(v){var r=rat(Math.abs(v)),s=v<0?'−':'';if(r[1]===1)return s+r[0];return s+'<span class="ug-f"><i>'+r[0]+'</i><i>'+r[1]+'</i></span>';};
var kx=function(v,x){x=x||'x';return Math.abs(Math.abs(v)-1)<1e-9?(v<0?'−':'')+x:num(v)+x;};   /* 2x・x・−9x */
var kt=function(v,x){return Math.abs(v-1)<1e-9?(x||'x'):fmt(v)+(x||'x');};                          /* 図の中の字（長さ＝整数だけ） */
/* グラフの上に書く式：分数のときは [前,分子,分母,後ろ] */
var gx=function(v,x){var r=rat(Math.abs(v)),s=v<0?'−':'';return r[1]===1?'y＝'+s+(r[0]===1?'':r[0])+x:['y＝'+s,String(r[0]),String(r[1]),x];};
/* グラフの下地：今の変域に帯をしき、上にその変域の式を書く。k＝聞かれている面積（横の点線） */
function base(G,T,ym,ticks,z,nm,ys,k,xk){var s='',a=ticks[z],b=ticks[z+1],p=G(a,ym*1.12),q=G(b,0);s+='<rect x="'+p[0]+'" y="'+p[1]+'" width="'+(q[0]-p[0])+'" height="'+(q[1]-p[1])+'" fill="#ffe9a8" fill-opacity=".75"/>';
  s+=ln(G(0,0),[338,G(0,0)[1]],C.s,2)+ln(G(0,0),[44,30],C.s,2)+tx([350,288],'x（秒）',C.s,14,'end')+tx([4,16],'y（cm²）',C.s,14,'start');
  ticks.forEach(function(v,i){if(i)s+=ln(G(v,0),G(v,ym),'#aeb7c4',1.2,'4 4');s+=tx([G(v,0)[0]+(i?0:-6),268],fmt(v),(i===z||i===z+1)?C.k:C.s,(i===z||i===z+1)?16:14);});
  ys.forEach(function(v){s+=ln(G(0,v),G(T,v),'#aeb7c4',1.2,'4 4')+tx([39,G(0,v)[1]+5],fmt(v),C.s,14,'end');});
  if(k){s+=ln(G(0,k),G(xk,k),V_,2.4,'6 4')+ln(G(xk,0),G(xk,k),V_,2.4,'6 4');if(ys.every(function(v){return Math.abs(G(0,v)[1]-G(0,k)[1])>15;}))s+=tx([39,G(0,k)[1]+5],fmt(k),V_,15,'end');}
  var t=nm[z],W=t.push?90:t.length*13,cx=Math.max(48+W/2,Math.min(340-W/2,(p[0]+q[0])/2)),cy=G(0,ym*1.12)[1]-7;s+=t.push?fr([cx,cy-7],t[0],t[1],t[2],t[3],'#c23300',15):tx([cx,cy],t,'#c23300',15);return s;}
function curve(G,y,x,T,cut){var a=[],b=[],n,v;for(n=0;n<=100;n++){v=T*n/100;a.push(P(G(v,y(v))));}cut.concat([]).forEach(function(c){if(c<x)b.push(c);});for(n=0;n<=60;n++)b.push(x*n/60);b.sort(function(p,q){return p-q;});var g=G(x,y(x));
  return '<polyline points="'+a.join(' ')+'" fill="none" stroke="#b9c2cf" stroke-width="3"/><polyline points="'+b.map(function(v){return P(G(v,y(v)));}).join(' ')+'" fill="none" stroke="'+C.r+'" stroke-width="4" stroke-linejoin="round"/>'+ln(G(x,0),g,C.r,2,'5 4')+'<circle cx="'+g[0]+'" cy="'+g[1]+'" r="7" fill="'+C.r+'" stroke="#fff" stroke-width="2"/>';}
/* 2. 動点。c＝{T 終わりの時刻・tk 変域の区切り・V 頂点（cm・y は上向き）・pl 図形・path P の通る頂点・v 秒速・tri(x) 三角形・z[] 変域ごと} */
function dou(c){
  var X=[],Y=[],k,o,W,H;Object.keys(c.V).forEach(function(n){X.push(c.V[n][0]);Y.push(c.V[n][1]);});W=Math.max.apply(0,X);H=Math.max.apply(0,Y);k=Math.min(290/W,240/H);
  var mg=c.mg||[128,46],mx=mg[0]+Math.max(0,384-W*k-mg[0]-mg[1])/2,my=48,Z=function(p){return [mx+p[0]*k,my+(H-p[1])*k];},w=Math.max(384,W*k+mg[0]+mg[1]),h=H*k+my+88,cen=c.pl.reduce(function(a,n){return [a[0]+c.V[n][0]/c.pl.length,a[1]+c.V[n][1]/c.pl.length];},[0,0]);
  var len=c.path.slice(1).map(function(n,i){var a=c.V[c.path[i]],b=c.V[n];return Math.hypot(a[0]-b[0],a[1]-b[1]);}),sum=len.reduce(function(a,b){return a+b;},0);
  var at=function(x){var d=Math.min(sum,c.v*x),i=0;while(i<len.length-1&&d>len[i]+1e-9){d-=len[i];i++;}return L(c.V[c.path[i]],c.V[c.path[i+1]],Math.max(0,Math.min(1,d/len[i])));};
  /* 辺 i を、図形の外へ e だけずらす */
  var out=function(i,e){var a=c.V[c.path[i]],b=c.V[c.path[i+1]],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/d,-(b[0]-a[0])/d],m=L(a,b,.5);if((m[0]-cen[0])*n[0]+(m[1]-cen[1])*n[1]<0)n=[-n[0],-n[1]];return [n[0]*e/k,n[1]*e/k];};
  var ad=function(p,q){return [p[0]+q[0],p[1]+q[1]];};
  /* 線分 ab の字を、三角形の反対がわに置く */
  var side=function(a,b,t,col,far,flip){var A=Z(a),B=Z(b),D=Math.hypot(B[0]-A[0],B[1]-A[1])||1,n=[(B[1]-A[1])/D,-(B[0]-A[0])/D],m=L(A,B,.5),q=Z(cenT);if((m[0]-q[0])*n[0]+(m[1]-q[1])*n[1]<0)n=[-n[0],-n[1]];if(flip)n=[-n[0],-n[1]];
    var e=far||12;if(Math.abs(n[0])>.5)return tx([m[0]+n[0]*e,m[1]+6],t,col,17,n[0]>0?'start':'end');return tx([m[0],m[1]+(n[1]>0?e+14:-e)],t,col,17);},cenT=[0,0];
  var G=function(x,y){return [44+x*(276/c.T),250-y*(172.8/c.ym)];},y=function(x){var i=0;while(i<c.z.length-1&&x>c.tk[i+1]+1e-9)i++;return c.z[i].y(x);};
  var zn=c.tk.map(function(v){return v/c.T;}),one=c.z.length===1,nm=c.mk||c.path;
  return {w:w,h:h,gw:352,gh:294,steps:one?[]:c.z.map(function(z){return z.t+'<small>'+z.r+'</small>';}),zones:zn,dur:Math.max(4200,Math.min(9000,c.T*900)),snap:c.k?[c.xk/c.T]:[],
   marks:c.tk.map(function(v,i){return [v/c.T,nm[i],fmt(v)+'秒'];}),segs:c.z.map(function(z,i){return [zn[i],zn[i+1],z.sg];}),
   draw:function(z,t){var x=t*c.T,p=at(x),q=c.Q?c.Q(x):null,D=c.z[z],tr=D.tri(x,p,q),s='',b=D.b(x,p,q),g=D.h(x,p,q),i,r=[],big=function(e){return Math.hypot(e[0][0]-e[1][0],e[0][1]-e[1][1])*k;};
    cenT=[(tr[0][0]+tr[1][0]+tr[2][0])/3,(tr[0][1]+tr[1][1]+tr[2][1])/3];
    s+=pg(tr.map(Z),C.r,.2,C.r);c.pl.forEach(function(n,i){s+=ln(Z(c.V[n]),Z(c.V[c.pl[(i+1)%c.pl.length]]));});
    var d=c.v*x;for(i=0;i<len.length&&d>1e-9;i++){var e=Math.min(1,d/len[i]),u=out(i,14);r.push(ad(c.V[c.path[i]],u),ad(L(c.V[c.path[i]],c.V[c.path[i+1]],e),u));d-=len[i];}
    if(x>.03)s+='<polyline points="'+r.map(Z).map(P).join(' ')+'" fill="none" stroke="'+V_+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="1 7"/>';
    if(big(b)>2)s+=ln(Z(b[0]),Z(b[1]),C.g,7);if(big(g)>2){s+=ln(Z(g[0]),Z(g[1]),C.b,7);var ra=D.ra?D.ra(x,p,q):null;if(ra&&big(g)>16)s+=sq(Z(ra[0]),[ra[1][0],-ra[1][1]],[ra[2][0],-ra[2][1]]);}
    if(big(b)>D.bm)s+=side(b[0],b[1],'底辺 '+D.bt,C.g,D.bf);if(big(g)>D.hm){if(D.hn){var gl=(g[0][0])*k,gr=(W-g[0][0])*k,gm=Z(g[0]),my_=(Z(g[0])[1]+Z(g[1])[1])/2;s+=Math.max(gl,gr)<96?tx([mx+W*k+16,my_+6],'高さ '+D.ht,C.b,17,'start'):tx([gm[0]+(gr>=gl?12:-12),my_-18],'高さ '+D.ht,C.b,17,gr>=gl?'start':'end');}else s+=side(g[0],g[1],'高さ '+D.ht,C.b,D.hf,D.hx&&D.hx(x,p,q));}
    c.pl.forEach(function(n){var v=Z(c.V[n]),a=[v[0]-Z(cen)[0],v[1]-Z(cen)[1]],l=Math.hypot(a[0],a[1]);s+=tx([v[0]+(a[0]<0?-19:19),v[1]+(a[1]<0?-9:23)],n);});
    s+=tx([Math.max(190,Math.min(w-190,mx+W*k/2)),h-10],'P が動いた長さ '+kt(c.v)+' cm（今 '+fmt(c.v*x)+' cm）',V_,16);
    if(q){var qq=Z(q);s+='<circle cx="'+qq[0].toFixed(1)+'" cy="'+qq[1].toFixed(1)+'" r="7" fill="'+C.b+'" stroke="#fff" stroke-width="2"/>'+tx(c.V.D&&Math.abs(q[1]-c.V.D[1])*k<26?[qq[0]+18,qq[1]+(q[1]>=c.V.D[1]-1e-6?24:-8)]:[qq[0]-21,qq[1]-6],'Q',C.b);}
    var pp=Z(p),un=out(z<len.length?z:0,1),nx=[un[0]*k,-un[1]*k];return s+hd(pp)+tx([pp[0]+nx[0]*(c.z[z].po||-22),pp[1]+nx[1]*(c.z[z].po||-22)+7],'P',C.r);},
   graph:function(z,t){return base(G,c.T,c.ym,c.tk,z,c.z.map(function(q){return q.g;}),c.ys,c.k,c.xk)+curve(G,y,t*c.T,c.T,c.tk.slice(1,-1));},
   drag:function(z,q){var b=0,m=1e9;for(var n=0;n<=240;n++){var p=Z(at(n/240*c.T)),d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<m){m=d;b=n/240;}}return b;},
   msg:function(z,t){var x=t*c.T,D=c.z[z],hit=c.k&&Math.abs(x-c.xk)<1e-6;return '<span class="big">'+(hit?num(c.xk):fmt(x))+' 秒後　面積 '+cl('#c23300',(hit?num(c.k):String(Math.round(y(x)*100)/100))+' cm²')+'</span>　'+cl(V_,'P が動いた長さ＝'+(c.v===1?'x':fmt(c.v)+'×x')+'＝'+(hit?num(c.v*c.xk):fmt(c.v*x))+' cm')+rows(D.m(x).concat(c.k?[[fmt(c.k)+' cm²',cl(V_,D.kq+'　→　x＝'+num(c.xk))+' 秒後　グラフの紫の点線の所']]:[]));}};
}
var hen=function(a,b){return fmt(a)+'≦x≦'+fmt(b);},tk1=function(s,v){return s+'÷'+fmt(v)+'＝<b>'+num(eval_(s,v))+' 秒後</b>';},eval_=function(s,v){return s.replace(/[()]/g,'').split('＋').reduce(function(a,b){return a+Number(b);},0)/v;};
var im=function(t){return '（今 '+t+' cm）';},hp=function(v){return v===1?'x 秒で動いた長さが':'秒速 '+fmt(v)+' cm で x 秒動いた長さが';};
var rect=function(W,H){return {A:[0,H],B:[0,0],C:[W,0],D:[W,H]};};
var DOU={
 BC:function(a){var W=a.BC,H=a.AB,v=a.v,T=W/v,c=v*H/2;return dou({T:T,tk:[0,T],V:rect(W,H),pl:['A','B','C','D'],path:['B','C'],v:v,ym:c*T,ys:[c*T],k:a.k,xk:a.k/c,z:[{t:'P が BC 上',r:hen(0,T),sg:'BC '+fmt(W)+' cm',y:function(x){return c*x;},g:gx(c,'x'),kq:fmt(a.k)+'＝'+kx(c),
   tri:function(x,p){return [[0,H],[0,0],p];},b:function(x,p){return [[0,0],p];},h:function(){return [[0,H],[0,0]];},ra:function(x,p){return [[0,0],[1,0],[0,1]];},bt:kt(v)+' cm',ht:fmt(H)+' cm',bm:26,hm:26,bf:24,
   m:function(x){return [['変域','<b>'+hen(0,T)+'</b>　P は BC 上。'+fmt(W)+' cm を秒速 '+fmt(v)+' cm で進むので、C に着くのは '+tk1(fmt(W),v)],['底辺',cl(C.g,'BP＝'+kx(v)+' cm'+im(fmt(v*x)))+'　'+hp(v)+'、そのまま底辺になる'],['高さ',cl(C.b,'AB＝'+fmt(H)+' cm')+'　ずっと同じ'],['面積','y＝'+cl(C.g,kx(v))+'×'+cl(C.b,fmt(H))+'×'+F+'＝<b>'+kx(c)+'</b>　x が増えると、底辺がのびて y も増える']];}}]});},
 AB:function(a){var W=a.AD,H=a.AB,v=a.v,T=H/v,c=v*W/2;return dou({T:T,tk:[0,T],V:rect(W,H),pl:['A','B','C','D'],path:['A','B'],v:v,ym:c*T,ys:[c*T],k:a.k,xk:a.k/c,z:[zAB(W,H,v,T,a.k)]});},
 ABCD:function(a){var W=a.AD,H=a.AB,v=a.v,t1=H/v,t2=(H+W)/v,T=(2*H+W)/v,c=v*W/2,S=2*H+W,top=function(){return [[0,H],[W,H]];};return dou({mg:[128,164],T:T,tk:[0,t1,t2,T],V:rect(W,H),pl:['A','B','C','D'],path:['A','B','C','D'],v:v,ym:W*H/2,ys:[W*H/2],z:[zAB(W,H,v,t1),
   {t:'P が BC 上',r:hen(t1,t2),sg:'BC '+fmt(W)+' cm',y:function(){return W*H/2;},g:'y＝'+fmt(W*H/2),tri:function(x,p){return [[0,H],p,[W,H]];},b:top,h:function(x,p){return [p,[p[0],H]];},ra:function(x,p){return [[p[0],H],[p[0]>W*.8?-1:1,0],[0,-1]];},bt:fmt(W)+' cm',ht:fmt(H)+' cm',bm:26,hm:26,hn:1,
    m:function(x){return [['変域','<b>'+hen(t1,t2)+'</b>　P は BC 上。C に着くのは '+tk1('('+fmt(H)+'＋'+fmt(W)+')',v)],['底辺',cl(C.g,'AD＝'+fmt(W)+' cm')+'　ずっと同じ'],['高さ',cl(C.b,'AB と同じ '+fmt(H)+' cm')+'　P が BC のどこにいても、AD までの距離は同じ'],['面積','y＝'+cl(C.g,fmt(W))+'×'+cl(C.b,fmt(H))+'×'+F+'＝<b>'+fmt(W*H/2)+'</b>　式に x が無いので、y は変わらない']];}},
   {t:'P が CD 上',r:hen(t2,T),sg:'CD '+fmt(H)+' cm',y:function(x){return W*(S-v*x)/2;},g:'y＝'+gx(-c,'x').slice(2)+'＋'+fmt(W*S/2),tri:function(x,p){return [[0,H],p,[W,H]];},b:top,h:function(x,p){return [[W,H],p];},ra:function(){return [[W,H],[-1,0],[0,-1]];},bt:fmt(W)+' cm',ht:'('+fmt(S)+'−'+kt(v)+') cm',bm:26,hm:34,hf:24,
    m:function(x){return [['変域','<b>'+hen(t2,T)+'</b>　P は CD 上。D に着くのは '+tk1('('+fmt(H)+'＋'+fmt(W)+'＋'+fmt(H)+')',v)],['底辺',cl(C.g,'AD＝'+fmt(W)+' cm')+'　ずっと同じ'],['高さ',cl(C.b,'DP＝('+fmt(S)+'−'+kx(v)+') cm'+im(fmt(S-v*x)))+'　道のりは全部で '+fmt(H)+'＋'+fmt(W)+'＋'+fmt(H)+'＝'+fmt(S)+' cm。x 秒で動いた '+kx(v)+' cm をひいた残り'],['面積','y＝'+cl(C.g,fmt(W))+'×'+cl(C.b,'('+fmt(S)+'−'+kx(v)+')')+'×'+F+'＝<b>'+kx(-c)+'＋'+fmt(W*S/2)+'</b>　x が増えると、高さが短くなって y は減る']];}}]});},
 BCA:function(a){var W=a.BC,H=a.CA,v=a.v,t1=W/v,T=(W+H)/v,S=W+H,c1=v*H/2,c2=v*W/2,V={A:[W,H],B:[0,0],C:[W,0]};return dou({mg:[46,166],T:T,tk:[0,t1,T],V:V,pl:['A','B','C'],path:['B','C','A'],v:v,ym:W*H/2,ys:[W*H/2],z:[
   {t:'P が BC 上',r:hen(0,t1),sg:'BC '+fmt(W)+' cm',y:function(x){return c1*x;},g:gx(c1,'x'),tri:function(x,p){return [V.A,V.B,p];},b:function(x,p){return [V.B,p];},h:function(){return [V.C,V.A];},ra:function(){return [V.C,[-1,0],[0,1]];},bt:kt(v)+' cm',ht:fmt(H)+' cm',bm:26,hm:26,bf:24,
    m:function(x){return [['変域','<b>'+hen(0,t1)+'</b>　P は BC 上。C に着くのは '+tk1(fmt(W),v)],['底辺',cl(C.g,'BP＝'+kx(v)+' cm'+im(fmt(v*x)))+'　'+hp(v)+'、そのまま底辺になる'],['高さ',cl(C.b,'CA＝'+fmt(H)+' cm')+'　∠C＝90° なので、CA は底辺 BP に垂直。ずっと同じ'],['面積','y＝'+cl(C.g,kx(v))+'×'+cl(C.b,fmt(H))+'×'+F+'＝<b>'+kx(c1)+'</b>　x が増えると、底辺がのびて y も増える']];}},
   {t:'P が CA 上',r:hen(t1,T),sg:'CA '+fmt(H)+' cm',y:function(x){return W*(S-v*x)/2;},g:'y＝'+gx(-c2,'x').slice(2)+'＋'+fmt(W*S/2),tri:function(x,p){return [V.A,V.B,p];},b:function(x,p){return [p,V.A];},h:function(){return [V.B,V.C];},ra:function(){return [V.C,[-1,0],[0,1]];},bt:'('+fmt(S)+'−'+kt(v)+') cm',ht:fmt(W)+' cm',bm:34,hm:26,bf:24,hf:24,
    m:function(x){return [['変域','<b>'+hen(t1,T)+'</b>　P は CA 上。A に着くのは '+tk1('('+fmt(W)+'＋'+fmt(H)+')',v)],['底辺',cl(C.g,'PA＝('+fmt(S)+'−'+kx(v)+') cm'+im(fmt(S-v*x)))+'　B から A までは '+fmt(W)+'＋'+fmt(H)+'＝'+fmt(S)+' cm。x 秒で動いた '+kx(v)+' cm をひいた残り'],['高さ',cl(C.b,'BC＝'+fmt(W)+' cm')+'　∠C＝90° なので、BC は底辺 PA に垂直。ずっと同じ'],['面積','y＝'+cl(C.g,'('+fmt(S)+'−'+kx(v)+')')+'×'+cl(C.b,fmt(W))+'×'+F+'＝<b>'+kx(-c2)+'＋'+fmt(W*S/2)+'</b>　x が増えると、底辺が短くなって y は減る']];}}]});},
 PQ:function(a){var W=a.AB,H=a.AD,v=a.v,w=a.w,t1=W/v,T=(W+H)/v,c1=v*w/2,c2=w*W/2,V={A:[0,0],B:[W,0],C:[W,H],D:[0,H]};return dou({T:T,tk:[0,t1,T],V:V,pl:['A','B','C','D'],path:['A','B','C'],v:v,Q:function(x){return [0,Math.min(H,w*x)];},ym:c2*T,ys:[c2*t1,c2*T],z:[
   {t:'P が AB 上',r:hen(0,t1),sg:'AB '+fmt(W)+' cm',y:function(x){return c1*x*x;},g:gx(c1,'x²'),tri:function(x,p,q){return [V.A,p,q];},b:function(x,p){return [V.A,p];},h:function(x,p,q){return [V.A,q];},ra:function(){return [V.A,[1,0],[0,1]];},bt:kt(v)+' cm',ht:kt(w)+' cm',bm:26,hm:46,bf:24,
    m:function(x){return [['変域','<b>'+hen(0,t1)+'</b>　P は AB 上。B に着くのは '+tk1(fmt(W),v)],['底辺',cl(C.g,'AP＝'+kx(v)+' cm'+im(fmt(v*x)))+'　P は秒速 '+fmt(v)+' cm'],['高さ',cl(C.b,'AQ＝'+kx(w)+' cm'+im(fmt(w*x)))+'　Q は秒速 '+fmt(w)+' cm'],['面積','y＝'+cl(C.g,kx(v))+'×'+cl(C.b,kx(w))+'×'+F+'＝<b>'+kx(c1,'x²')+'</b>　底辺と高さの両方がのびるので、増え方がだんだん大きくなる']];}},
   {t:'P が BC 上',r:hen(t1,T),sg:'BC '+fmt(H)+' cm',y:function(x){return c2*x;},g:gx(c2,'x'),tri:function(x,p,q){return [V.A,p,q];},b:function(x,p,q){return [V.A,q];},h:function(x,p){return [[0,p[1]],p];},ra:function(x,p){return [[0,p[1]],[1,0],[0,1]];},bt:kt(w)+' cm',ht:fmt(W)+' cm',bm:46,hm:26,hx:function(x,p,q){return q[1]>=p[1];},po:34,
    m:function(x){return [['変域','<b>'+hen(t1,T)+'</b>　P は BC 上。C に着くのは '+tk1('('+fmt(W)+'＋'+fmt(H)+')',v)],['底辺',cl(C.g,'AQ＝'+kx(w)+' cm'+im(fmt(w*x)))+'　辺 AD の上の AQ を底辺にする'],['高さ',cl(C.b,'AB と同じ '+fmt(W)+' cm')+'　P が BC のどこにいても、AD までの距離は同じ'],['面積','y＝'+cl(C.g,kx(w))+'×'+cl(C.b,fmt(W))+'×'+F+'＝<b>'+kx(c2)+'</b>　のびるのは底辺だけなので、グラフは直線になる']];}}]});}
};
function zAB(W,H,v,T,k){var c=v*W/2;return {t:'P が AB 上',r:hen(0,T),sg:'AB '+fmt(H)+' cm',y:function(x){return c*x;},g:gx(c,'x'),kq:fmt(k)+'＝'+kx(c),tri:function(x,p){return [[0,H],p,[W,H]];},b:function(){return [[0,H],[W,H]];},h:function(x,p){return [[0,H],p];},ra:function(){return [[0,H],[1,0],[0,-1]];},bt:fmt(W)+' cm',ht:kt(v)+' cm',bm:26,hm:26,hf:24,
  m:function(x){return [['変域','<b>'+hen(0,T)+'</b>　P は AB 上。'+fmt(H)+' cm を秒速 '+fmt(v)+' cm で進むので、B に着くのは '+tk1(fmt(H),v)],['底辺',cl(C.g,'AD＝'+fmt(W)+' cm')+'　ずっと同じ'],['高さ',cl(C.b,'AP＝'+kx(v)+' cm'+im(fmt(v*x)))+'　'+hp(v)+'、そのまま高さになる'],['面積','y＝'+cl(C.g,fmt(W))+'×'+cl(C.b,kx(v))+'×'+F+'＝<b>'+kx(c)+'</b>　x が増えると、高さがのびて y も増える']];}};}
/* 3. 重なる図形 */
function kasanari(c){
  var a=c.a,v=c.v,W=c.b,t1=a/v,T=W/v,k=Math.min(180/a,250/W),S=a*k,b=S+66,q0=S+26,X=function(x){return q0-S+v*x*k;},c1=v*v/2,A2=a*a/2,y=function(x){return x<=t1?c1*x*x:A2;},G=function(x,q){return [44+x*(276/T),250-q*(172.8/A2)];},xk=c.k?Math.sqrt(c.k/c1):0,vx=kt(v),VX=kx(v);
  return {w:Math.max(430,q0+W*k+104),h:b+40,gw:352,gh:294,steps:['入っている途中<small>'+hen(0,t1)+'</small>','全部入った<small>'+hen(t1,T)+'</small>'],zones:[0,t1/T,1],dur:Math.max(5000,Math.min(9000,T*1100)),snap:c.k?[xk/T]:[],
   marks:[[0,'入り始める','0秒'],[t1/T,'全部入る',fmt(t1)+'秒'],[1,'右はし',fmt(T)+'秒']],segs:[[0,t1/T,'三角形の底辺 '+fmt(a)+' cm'],[t1/T,1,fmt(W)+'−'+fmt(a)+'＝'+fmt(W-a)+' cm']],
   draw:function(z,t){var x=t*T,d=v*x,l=X(x),r=l+S,yt=b-S,s=ln([8,b],[q0+W*k+90,b],C.s,1.5);
    s+=pg([[q0,b],[q0+W*k,b],[q0+W*k,yt],[q0,yt]],'#8a94a3',.08,C.k)+pg([[l,b],[r,b],[l,yt]],C.b,.07,'#6b7690');
    var u=z===0?[[r,b],[q0,b],[q0,b-d*k]]:[[r,b],[l,b],[l,yt]],big=Math.min(d,a)*k;if(big>2)s+=pg(u,C.r,.32,C.r)+ln(u[0],u[1],C.g,7)+ln(u[1],u[2],C.b,7)+(big>16?sq(u[1],[1,0],[0,-1]):'');
    if(big>2)s+=(z===0&&big>76?'<path d="M'+P([r-24,b])+' A24 24 0 0 1 '+P([r-17,b-17])+'" fill="none" stroke="'+C.k+'" stroke-width="1.8"/>'+tx([r-44,b-9],'45°',C.k,14):'');
    var lh=z===0?'高さ '+vx+' cm':'高さ '+fmt(a)+' cm',mid=z===0?b-big/2:b-S/2;
    if(big>24)s+=tx([z===0?(q0+r)/2:(l+r)/2,b+24],'底辺 '+(z===0?vx:fmt(a))+' cm',C.g,17)+tx([u[1][0]-10,mid+6],lh,C.b,17,'end');
    if(big>2)s+=ln([q0,yt-14],[r,yt-14],V_,4,'1 7');s+=tx([q0,yt-34],'動いた長さ '+vx+' cm（今 '+fmt(d)+' cm）',V_,16,'start');
    return s+hd([r,b],C.g);},
   graph:function(z,t){return base(G,T,A2,[0,t1,T],z,[gx(c1,'x²'),'y＝'+fmt(A2)],[A2],c.k,xk)+curve(G,y,t*T,T,[t1]);},
   drag:function(z,q){return (q[0]-q0)/k/v/T;},
   msg:function(z,t){var x=c.k&&Math.abs(t*T-xk)<1e-6?xk:t*T,V='秒速 '+fmt(v)+' cm';return '<span class="big">'+fmt(x)+' 秒後　重なっている面積 '+cl('#c23300',String(Math.round(y(x)*100)/100)+' cm²')+'</span>　'+cl(V_,'動いた長さ＝'+(v===1?'x':fmt(v)+'×x')+'＝'+fmt(v*x)+' cm')+rows([
      [['変域','<b>'+hen(0,t1)+'</b>　三角形の底辺は '+fmt(a)+' cm。'+V+' なので、全部入るのは '+tk1(fmt(a),v)],['底辺',cl(C.g,VX+' cm'+im(fmt(v*x)))+'　'+hp(v)+'、そのまま重なりの底辺になる'],['高さ',cl(C.b,VX+' cm'+im(fmt(v*x)))+'　角が 45° なので、重なりも直角二等辺三角形。高さは底辺と同じ長さ'],['面積','y＝'+cl(C.g,VX)+'×'+cl(C.b,VX)+'×'+F+'＝<b>'+kx(c1,'x²')+'</b>　底辺と高さの両方がのびるので、増え方がだんだん大きくなる']],
      [['変域','<b>'+hen(t1,T)+'</b>　長方形の横は '+fmt(W)+' cm。右はしに着くのは '+tk1(fmt(W),v)],['底辺',cl(C.g,fmt(a)+' cm')+'　三角形が全部入ったので、これ以上のびない'],['高さ',cl(C.b,fmt(a)+' cm')+'　同じ'],['面積','y＝'+cl(C.g,fmt(a))+'×'+cl(C.b,fmt(a))+'×'+F+'＝<b>'+fmt(A2)+'</b>　式に x が無いので、y は変わらない']]][z].concat(c.k?[[fmt(c.k)+' cm²',cl(V_,fmt(c.k)+'＝'+kx(c1,'x²')+'　→　x＝'+num(xk))+' 秒後　グラフの紫の点線の所']]:[]));}};
}
/* 2026-12-28 10:11 川上さん「ボタンでかすぎ。画面の占有率が高くて邪魔です」＝動かすボタンは絵だけの丸（44px）で、つまみと同じ行に置く */
var PIC=['<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>','<path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z" fill="currentColor"/>','<path d="M19 12a7 7 0 1 1-2.2-5.1M19.5 3v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'].map(function(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';});
/* 作図の問題の動く図（2026-12-28 19:37 川上さん「ア」＝質問HO。見本＝mock_sakuzu_kaisetsu.html）：1つ目の条件に合う点を並べると線になる → 2つ目も線になる → 両方に合うのは交わる所だけ。
   印＝@動く図:作図|番号。番号＝window.ktUgReg の何番目か（toku_app.js が、問題の sk と解説の文 w を入れる）。図・点の名前・条件の言葉は、全部 sk と w から作る＝問題ごとのデータは書かない
   使える問題＝作図が1つか2つ（bis・abis・pon）で、最後に交点（meet）を取るもの。作図が1つのときの2つ目の条件＝もとからある線の上（種類 sg） */
var G2='#00805a',sb=function(a,b){return [a[0]-b[0],a[1]-b[1]];},ad=function(a,u,t){return [a[0]+u[0]*t,a[1]+u[1]*t];},nr=function(v){var d=Math.hypot(v[0],v[1])||1;return [v[0]/d,v[1]/d];},dd=function(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);},dt=function(a,b){return a[0]*b[0]+a[1]*b[1];};
var ft=function(p,a,b){var u=nr(sb(b,a));return ad(a,u,dt(sb(p,a),u));};
function saku(no){var R=(window.ktUgReg||[])[+no];if(!R)return null;var sk=R.sk,rot=(sk.rot||0)*Math.PI/180,T=function(x,y){return [x*Math.cos(rot)-y*Math.sin(rot),x*Math.sin(rot)+y*Math.cos(rot)];},V={},O={},names=[];
  sk.pts.forEach(function(q){V[q[0]]=T(q[1],q[2]);var o=q[3]||{};O[q[0]]={dot:o.dot!==false,t:o.lab!=null?o.lab:q[0]};names.push(q[0]);});
  var ST=sk.steps,mt=ST[ST.length-1],go=ST.slice(0,-1),nm=mt.nm||'P',segs=(sk.segs||[]).map(function(s){return [s[0],s[1],0];}).concat((sk.lines||[]).map(function(s){return [s[0],s[1],1];}));
  /* 線の呼び名：直線 ℓ・辺 AC・直線 OA */
  var lnm=function(a,b){var t=[a,b].map(function(n){return O[n]?O[n].t:'';});return t[0]&&t[1]&&!/^[ℓmn]$/.test(t[0]+t[1])?t[0]+t[1]:t[0]||t[1];};
  /* 問題文の言葉＝解説の「…」。「…の上にある」は、もとからある線の条件 */
  var kk=[];(R.w||[]).some(function(l){if(/^作図のしかた/.test(l))return true;if(/^[&#>]/.test(l))return false;String(l).replace(/「([^」]+)」/g,function(m,t){if(kk.indexOf(t)<0)kk.push(t);});return false;});
  var ue=kk.filter(function(t){return /上にある$/.test(t);})[0],ho=kk.filter(function(t){return t!==ue;}),cs=[];
  go.forEach(function(s,i){var c={from:ho[i]||''},a,b;
    if(s.k==='bis'){a=V[s.a];b=V[s.b];c.t='pts';c.a=s.a;c.b=s.b;c.o=L(a,b,.5);var n=nr(sb(b,a));c.u=[-n[1],n[0]];c.nm='線分 '+s.a+s.b+' の垂直二等分線';c.from=c.from||'2点 '+s.a+'、'+s.b;}
    else if(s.k==='abis'){c.t='ang';c.v=s.o;c.a=s.a;c.b=s.b;c.o=V[s.o];a=nr(sb(V[s.a],c.o));b=nr(sb(V[s.b],c.o));c.u=nr([a[0]+b[0],a[1]+b[1]]);c.nm='∠'+s.a+s.o+s.b+' の二等分線';c.na=s.o+s.a;c.nb=s.o+s.b;c.kaku=/∠/.test(c.from);c.from=c.from||'2辺 '+c.na+'、'+c.nb;}
    else{c.t='per';c.p=s.p;c.o=V[s.p];c.l=s.l;var m=nr(sb(V[s.l[1]],V[s.l[0]]));c.u=[-m[1],m[0]];c.ln=lnm(s.l[0],s.l[1]);c.nm=s.p+' を通る '+c.ln+' の垂線';c.far=s.l.filter(function(n){return O[n].dot&&n!==s.p;})[0]||'';c.from=c.from||c.nm;}
    cs.push(c);});
  if(cs.length===1){var g=/^_/.test(mt.a[0])||/^_/.test(mt.a[1])?mt.b:mt.a,c1={t:'sg',a:g[0],b:g[1],o:V[g[0]],u:nr(sb(V[g[1]],V[g[0]])),from:ue||'線の上'};c1.ln=(ue||'').replace(/(の)?上にある$/,'').trim()||lnm(g[0],g[1]);c1.nm=c1.ln;c1.seg=!(sk.lines||[]).some(function(s){return s[0]===g[0]&&s[1]===g[1];});cs.push(c1);}
  var A=cs[0],B=cs[1],de=A.u[0]*B.u[1]-A.u[1]*B.u[0];if(Math.abs(de)<1e-6)return null;var w0=sb(B.o,A.o),X=ad(A.o,A.u,(w0[0]*B.u[1]-w0[1]*B.u[0])/de);
  /* 図の大きさ：点・弧・答えの点が入り、まわりに少し余白 */
  var xs=[X[0]],ys=[X[1]],inc=function(p){xs.push(p[0]);ys.push(p[1]);};names.forEach(function(n){if(!/^Z$/.test(n)||O[n].dot)inc(V[n]);});
  var AR=(sk.arcs||[]).map(function(q){var c=V[q[0]],p=[];for(var i=0;i<=40;i++){var a=(q[2]+(q[3]-q[2])*i/40)*Math.PI/180+rot,z=[c[0]+q[1]*Math.cos(a),c[1]+q[1]*Math.sin(a)];p.push(z);inc(z);}return p;});
  var x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys),sz=Math.max(x1-x0,y1-y0),mg=sz*.13;x0-=mg;x1+=mg;y0-=mg;y1+=mg;
  var k=Math.min(470/(x1-x0),400/(y1-y0)),W=(x1-x0)*k+60,H=(y1-y0)*k+76,Z=function(p){return [(p[0]-x0)*k+30,(y1-p[1])*k+46];};/* 上の余白は、図のいちばん上に来た点の名前が切れないため（2026-12-28 20:05 本番の C宿題5番で切れていた） */
  /* 線が図の中にある範囲。答えの点の先まで。角の二等分線は頂点から、垂線は通る点から */
  cs.forEach(function(c,i){c.col=i?G2:C.b;c.ds=i?'9 7':'';if(dt(c.u,sb(X,c.o))<0&&c.t!=='sg')c.u=[-c.u[0],-c.u[1]];var lo=-1e9,hi=1e9;[[c.o[0],c.u[0],x0,x1],[c.o[1],c.u[1],y0,y1]].forEach(function(q){if(Math.abs(q[1])<1e-9)return;var a=(q[2]-q[0])/q[1],b=(q[3]-q[0])/q[1];lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));});
    if(c.t==='sg'&&c.seg){lo=0;hi=dd(V[c.a],V[c.b]);}if(c.t==='ang')lo=hi*.12;if(c.t==='per')lo=hi*.08;c.r=[lo,hi];c.x=dt(sb(X,c.o),c.u);});
  var at=function(i,t){var c=cs[i];return ad(c.o,c.u,c.r[0]+(c.r[1]-c.r[0])*t);},cen=[(x0+x1)/2,(y0+y1)/2];
  var tick=function(a,b,c,n){var m=L(a,b,.5),u=nr(sb(b,a)),s='';for(var i=0;i<n;i++){var q=[m[0]+u[0]*(i*6-(n-1)*3),m[1]+u[1]*(i*6-(n-1)*3)];s+=ln([q[0]-u[1]*8,q[1]+u[0]*8],[q[0]+u[1]*8,q[1]-u[0]*8],c,2.4);}return s;};
  var rt=function(f,p,g){return dd(Z(f),Z(p))<14?'':sq(Z(f),nr(sb(Z(p),Z(f))),nr(sb(Z(g),Z(f))));};
  var arc=function(o,r,a,b,c,w){var p=Z(ad(o,[Math.cos(a),Math.sin(a)],r)),q=Z(ad(o,[Math.cos(b),Math.sin(b)],r));return '<path d="M'+P(p)+' A'+(r*k).toFixed(1)+' '+(r*k).toFixed(1)+' 0 0 '+(nda(b-a)>0?0:1)+' '+P(q)+'" fill="none" stroke="'+c+'" stroke-width="'+(w||2)+'"/>';},nda=function(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;},an=function(p,v){return Math.atan2(p[1]-v[1],p[0]-v[0]);};
  var kyori=function(i,p,eq){var c=cs[i],cc=c.col,v,f,g;
    if(c.t==='ang'){v=c.o;if(c.kaku)return ln(Z(v),Z(p),cc,2.5)+arc(v,46/k,an(V[c.a],v),an(p,v),cc,3)+arc(v,54/k,an(p,v),an(V[c.b],v),cc,3);
      f=ft(p,v,V[c.a]);g=ft(p,v,V[c.b]);return ln(Z(p),Z(f),cc,3)+ln(Z(p),Z(g),cc,3)+rt(f,p,v)+rt(g,p,v)+(eq?tick(Z(p),Z(f),cc,1)+tick(Z(p),Z(g),cc,1):'');}
    if(c.t==='pts')return ln(Z(p),Z(V[c.a]),cc,3)+ln(Z(p),Z(V[c.b]),cc,3)+(eq?tick(Z(p),Z(V[c.a]),cc,2)+tick(Z(p),Z(V[c.b]),cc,2):'');
    if(c.t==='sg')return '';return ln(Z(p),Z(c.o),cc,3)+(eq?rt(c.o,p,V[c.l[0]]):'');};
  var sen=function(i,w){var c=cs[i],a=c.t==='ang'||c.t==='per'?c.o:at(i,0);return ln(Z(a),Z(at(i,1)),c.col,w||3,c.ds);};
  var ato=function(i,t){var s='';for(var n=0;n<=14;n++)if(n/14<=t+1e-6){var q=Z(at(i,n/14));s+='<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="5" fill="'+cs[i].col+'"/>';}return s;};
  var moto=function(hi){var s=AR.map(function(p){return '<polyline points="'+p.map(function(z){return P(Z(z));}).join(' ')+'" fill="none" stroke="'+C.k+'" stroke-width="2.6"/>';}).join('');segs.forEach(function(r){var c0=0,a=V[r[0]],b=V[r[1]];(hi||[]).forEach(function(i){var c=cs[i];if(c.t==='ang'&&!c.kaku&&r.indexOf(c.v)>=0&&(r[0]===c.a||r[1]===c.a||r[0]===c.b||r[1]===c.b)||c.t==='sg'&&r[0]===c.a&&r[1]===c.b||c.t==='sg'&&r[0]===c.b&&r[1]===c.a)c0=c.col;});
      if(r[2]){var u=nr(sb(b,a)),far=Math.max(x1-x0,y1-y0);a=ad(a,u,-far*.03);b=ad(b,u,far*.03);}s+=(c0?ln(Z(a),Z(b),c0,11).replace('/>',' stroke-opacity=".22"/>'):'')+ln(Z(a),Z(b),C.k,2.6);});return s;};
  var na=function(hi){var s='';names.forEach(function(n){var o=O[n],p=V[n],q=Z(p),c=C.k,ds=[];if(!o.dot&&!o.t)return;(hi||[]).forEach(function(i){var z=cs[i];if(z.t==='pts'&&(z.a===n||z.b===n)||z.p===n)c=z.col;});
      /* 字は、その点から出る線のない向きへ */
      segs.forEach(function(r){if(r[0]===n)ds.push(nr(sb(V[r[1]],p)));if(r[1]===n)ds.push(nr(sb(V[r[0]],p)));});var bs=-9,bd=[0,-1];for(var j=0;j<16;j++){var d=[Math.cos(j*Math.PI/8),Math.sin(j*Math.PI/8)],v=0;ds.concat(segs.filter(function(r){var f=ft(p,V[r[0]],V[r[1]]);return dd(f,p)<sz*.01&&r[0]!==n&&r[1]!==n;}).reduce(function(a,r){var u=nr(sb(V[r[1]],V[r[0]]));return a.concat([u,[-u[0],-u[1]]]);},[])).forEach(function(e){v-=Math.max(0,dt(d,e)+.1)*2;});v+=dt(d,nr(sb(p,cen)))*.6;if(v>bs){bs=v;bd=d;}}
      s+=(o.dot?'<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="'+(c===C.k?5:8)+'" fill="'+c+'"/>':'')+(o.t?tx([Math.max(12,Math.min(W-12,q[0]+bd[0]*22)),Math.max(18,Math.min(H-6,q[1]-bd[1]*22+7))],o.t,c,20):'');});return s;};
  var cn=function(d){return (Math.round(d*20)/10).toFixed(1)+' cm';},sa=function(c,p){return c.t==='ang'&&!c.kaku?[c.na+' まで '+cn(dd(p,ft(p,c.o,V[c.a]))),c.nb+' まで '+cn(dd(p,ft(p,c.o,V[c.b])))]:c.t==='pts'?[c.a+' まで '+cn(dd(p,V[c.a])),c.b+' まで '+cn(dd(p,V[c.b]))]:null;};
  var kd=function(p,v,q){return Math.round(Math.abs(nda(an(p,v)-an(q,v)))*180/Math.PI);},ima=function(c,p,e){var a=sa(c,p),ok=e?cl(c.col,'同じ'):cl('#c23300','まだちがう'),g;if(a)return a.join('　')+'　'+ok;
      if(c.t==='ang')return '∠'+c.a+c.v+nm+' '+kd(V[c.a],c.o,p)+'°　∠'+c.b+c.v+nm+' '+kd(V[c.b],c.o,p)+'°　'+ok;
      ok=e?cl(c.col,'合っている'):cl('#c23300','まだちがう');if(c.t==='sg')return nm+' は '+c.ln+' の上'+(e?'にある　':'にない　')+ok;g=kd(V[c.far||c.l[0]],c.o,p);return (c.far?'∠'+c.far+c.p+nm:nm+c.p+' と '+c.ln+' のつくる角')+' は '+(e?90:g)+'°　'+ok;};
  var why={ang:'線と線から同じ距離の点が並ぶのは、角の二等分線',pts:'点と点から同じ距離の点が並ぶのは、垂直二等分線',per:'90° をつくる線は、垂線'},pe=function(t){return L(at(0,0),X,t);};
  return {w:W,h:H,dur:4200,steps:['❶ '+A.from+'<small>1つ目の条件</small>','❷ '+B.from+'<small>2つ目の条件</small>','❸ 両方に合う点<small>交わる所</small>'],
   draw:function(i,t){var p,e;if(i<2){p=at(i,t);return moto([i])+(t>.999?sen(i,2.5):'')+ato(i,t)+kyori(i,p,1)+na([i])+hd(Z(p),cs[i].col)+tx([Z(p)[0]+4,Z(p)[1]-18],nm,cs[i].col,20);}
     p=pe(t);e=t>.999;return moto()+sen(0)+sen(1)+kyori(0,p,1)+kyori(1,p,e)+na()+hd(Z(p),C.r)+tx([Z(p)[0]+4,Z(p)[1]-18],nm,C.r,20);},
   drag:function(i,q){var z=[(q[0]-30)/k+x0,y1-(q[1]-46)/k],c=cs[i===2?0:i],s=dt(sb(z,c.o),c.u);return (s-c.r[0])/((i===2?c.x:c.r[1])-c.r[0]);},
   msg:function(i,t){var c=cs[i],a,h,e,p;if(i<2){p=at(i,t);a=sa(c,p);
       h=a?a.join('　')+'　→ '+cl(c.col,'同じ'):c.t==='ang'?nm+' がどこにあっても、∠'+c.a+c.v+nm+' と ∠'+c.b+c.v+nm+' は同じ大きさ':c.t==='sg'?nm+' がどこにあっても、'+c.ln+' の上':nm+' がどこにあっても、'+nm+c.p+' は '+c.ln+' に垂直';
       return '<span class="big">'+h+'</span><br>条件に合う点は1つではない。並べると1本の線になる。<br>'+(c.t==='sg'?'これは、はじめからある線':(c.kaku?'角を半分に分ける線は、角の二等分線':why[c.t]))+'　→ '+cl(c.col,c.nm);}
     p=pe(t);e=t>.999;return '<span class="big">'+(e?'青の線と'+(B.t==='sg'?'、'+B.ln+' が':'緑の線が')+'交わる所だけ、両方の条件に合う。ここが '+nm:'青の線の上を動かす。❶ の条件には、ずっと合っている')+'</span>'+rows([[A.from,ima(A,p,true)],[B.from,ima(B,p,e)]]).replace('ug-tb','ug-tb ug-w');}};}
function make(spec){var p=String(spec).split('|'),a={};if(p[0]==='作図')return saku(p[1]);if(p[0]==='等積変形')return touseki(p[1],p[2],p[3]);
  (p[2]||'').split(',').forEach(function(t){var q=t.split('=');a[q[0]]=Number(q[1]);});if(p[0]==='動点'&&DOU[p[1]])return DOU[p[1]](a);if(p[0]==='重なり')return kasanari(a);return null;}
function mount(el,spec){var S=make(spec);if(!S)return null;var i=0,t=0,run=0,raf=0,dn=false;
  el.innerHTML='<style>'+CSS+'</style><div class="ug"><div class="ug-st">'+(S.steps.length>1?S.steps.map(function(s,n){return '<button type="button" data-n="'+n+'">'+s+'</button>';}).join(''):'')+'</div><div class="ug-fg"><svg class="fg" viewBox="0 0 '+S.w+' '+S.h+'" xmlns="'+NS+'"></svg>'+(S.graph?'<svg class="gr" viewBox="0 0 '+S.gw+' '+S.gh+'" xmlns="'+NS+'"></svg>':'')+'</div><div class="ug-ct"><button type="button" class="pl"></button><div class="ug-rl'+(S.marks?'':' no')+'">'+(S.marks?S.marks.map(function(x,n){return '<span class="ug-mk'+(n===S.marks.length-1?' e':'')+'" style="left:'+(n?n===S.marks.length-1?'100%':'calc(8px + (100% - 16px)*'+x[0]+')':'0')+'">'+x[1]+'<br>'+x[2]+'</span>';}).join('')+S.segs.map(function(x){return '<span class="ug-sg" style="left:calc(8px + (100% - 16px)*'+x[0]+');width:calc((100% - 16px)*'+(x[1]-x[0])+')">'+x[2]+'</span>';}).join(''):'')+'<input type="range" min="0" max="1000" value="0" aria-label="動かす"></div></div><div class="ug-m"></div></div>';
  var q=function(s){return el.querySelector(s);},fg=q('.fg'),gr=q('.gr'),r=q('input'),pl=q('.pl'),m=q('.ug-m');
  /* 帯の字が入りきらない幅では、長さだけにする（AB 3 cm → 3 cm） */
  function fit(){[].forEach.call(el.querySelectorAll('.ug-sg'),function(b){var f=b.__f||(b.__f=b.textContent);b.textContent=f;if(b.scrollWidth>b.clientWidth+1)b.textContent=f.replace(/^\S+ (?=\S+ cm$)/,'');});}
  if(S.segs){fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(el);}
  function zf(){if(!S.zones)return;var n=0;while(n<S.zones.length-2&&t>S.zones[n+1]+1e-9)n++;if(!(t===S.zones[i]||t===S.zones[i+1]))i=n;[].forEach.call(el.querySelectorAll('.ug-sg'),function(b,m){b.classList.toggle('on',m===i);});}
  function draw(){zf();fg.innerHTML=S.draw(i,t);if(gr)gr.innerHTML=S.graph(i,t);m.innerHTML=S.msg(i,t);r.value=Math.round(t*1000);var pi=run?1:t>=1?2:0;if(pl.__i!==pi){pl.__i=pi;pl.innerHTML=PIC[pi];pl.setAttribute('aria-label',['動かす','止める','もう一度'][pi]);}[].forEach.call(el.querySelectorAll('.ug-st button'),function(b){b.className=+b.getAttribute('data-n')===i?'on':'';});}
  /* 変域の区切りと、聞かれている面積になる時刻に近づいたら、ぴったりその時刻にする */
  function near(v){(S.zones||[]).concat(S.snap||[]).forEach(function(z){if(Math.abs(v-z)<.012)v=z;});return v;}
  function stop(){run=0;cancelAnimationFrame(raf);}
  var end=1,hold=0,nz=0;
  function go(e){end=e||1;if(t>=1){t=0;if(S.zones)i=0;}run=1;hold=0;var l=0;raf=requestAnimationFrame(function f(n){if(!run)return;if(hold){if(n<hold){raf=requestAnimationFrame(f);return;}hold=0;l=n;if(S.zones&&nz)i++;}if(l){var o=t;t=Math.min(end,t+(n-l)/S.dur);if(S.zones){S.zones.slice(1,-1).forEach(function(v){if(o<v&&t>=v&&v<end){t=v;hold=n+900;nz=1;}});(S.snap||[]).forEach(function(v){if(o<v&&t>=v&&v<end){t=v;hold=n+1800;nz=0;}});};}l=n;if(t>=end)run=0;draw();if(run)raf=requestAnimationFrame(f);});}
  pl.onclick=function(){if(run){stop();draw();}else go();};r.oninput=function(){stop();t=near(r.value/1000);draw();};
  [].forEach.call(el.querySelectorAll('.ug-st button'),function(b){b.onclick=function(){stop();i=+b.getAttribute('data-n');if(S.zones){t=S.zones[i];draw();go(S.zones[i+1]);}else{t=0;draw();}};});
  function pos(e){var b=fg.getBoundingClientRect(),k=Math.min(b.width/S.w,b.height/S.h);return [(e.clientX-b.left-(b.width-S.w*k)/2)/k,(e.clientY-b.top-(b.height-S.h*k)/2)/k];}
  /* 指：点の近くを押したときだけ動かす。ほかの所は、ふつうに画面を送れる */
  fg.addEventListener('pointerdown',function(e){var h=e.target;while(h&&h!==fg&&!(h.getAttribute&&h.getAttribute('class')==='ug-h'))h=h.parentNode;if(!h||h===fg)return;dn=true;stop();e.preventDefault();window.addEventListener('pointermove',mv);['pointerup','pointercancel'].forEach(function(n){window.addEventListener(n,up);});});
  var mv=function(e){if(!dn)return;t=near(Math.max(0,Math.min(1,S.drag(i,pos(e)))));draw();}
  var up=function(){dn=false;window.removeEventListener('pointermove',mv);['pointerup','pointercancel'].forEach(function(n){window.removeEventListener(n,up);});};
  el.addEventListener('click',function(e){e.stopPropagation();});   /* 図を押しても、答えのシールが開け閉めされないように */
  /* 図を描き直しても指の動きが切れないよう、指で動かしている間は画面を送らない */
  fg.addEventListener('touchstart',function(e){var h=e.target;while(h&&h!==fg&&!(h.getAttribute&&h.getAttribute('class')==='ug-h'))h=h.parentNode;if(h&&h!==fg&&e.cancelable)e.preventDefault();},{passive:false});
  draw();return {set:function(n,x){i=n;t=x;stop();draw();},get:function(){return [i,t];},stop:stop};}
window.ktUgoku={mount:mount,make:make};
})();
