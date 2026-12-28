/* kyotsu/rittai.js：指で動かせる立体（中1 空間図形・中3 三平方の定理の空間図形など）。2026-12-25 に mock_rittai.html から部品にした（川上さん 12-25 15:26「概ねいいです」17:09「立体OK」18:07「やって」）。直すのはこのファイルだけ
   使う所：解説の行の印「@立体:種類|立体|選んでおくもの」→ kyotsu/toku_app.js の WTXT が［立体を動かす］のボタンにする。押したときに初めてこのファイルを読む（重さ約90KB）
     種類＝下の一覧 C の n（立体を回す・位置関係・投影図・展開図・回転体・面を動かす・切り口・穴・くりぬき・長さを見分ける・過去問の図・最短の線・錐は柱の3分の1）
     立体＝その種類の items の名前。「／」で並べると、画面の上で選べる。書かなければ全部から選べる
     問題の立体＝その問題の長さと頂点の名前で作る（2026-12-27 川上さん 15:48「クロトレに合わせたの作ってみて」）。立体の所に「円錐 半径4 母線9」「円錐 半径4 母線5 高さ3 名前ABCO」（A・B＝底面の直径の両はし・C＝頂点・O＝底面の中心）「円錐 半径5 高さ6」と書く。選んでおくもの＝中心角・側面積・表面積・体積。色は解説の図と同じ（母線＝赤 半径＝青 弧と底面の円周＝緑）
     選んでおくもの（位置関係）＝「AB ねじれ」「AB 平行な辺」「AB 垂直な辺」「AB 垂直な面」「ABCD 平行な面」など
   呼び方：ktRittai.thumb(canvas,種類,立体,'')＝解説の札の小さい絵（返り＝絵をかく関数）／ktRittai.open('回転体',['長方形 → 円柱'],'')／ktRittai.close()／ktRittai.has('回転体','長方形 → 円柱')（問題を作るときの確かめ用）
   画面：全画面・影（shadow DOM）の中・1画面に収まる（図が残りの場所を全部使う）・指2本と［＋］［−］で拡大縮小・［閉じる］と Esc で閉じる */
(function(){'use strict';if(window.ktRittai)return;
const CSS=`:host{--ink:#16181d;--sub:#5b6472;--ln:#d5dae2;--bg:#f3f5f8;--blue:#0a66ff;--red:#d4380d;--grn:#0b8a57;--bd:#8a93a1}
*{box-sizing:border-box}[hidden]{display:none!important}:host{all:initial;position:fixed;inset:0;z-index:100001;display:block;overflow:hidden;background:var(--bg);color:var(--ink);font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic UI",sans-serif;font-size:14px;line-height:1.45;-webkit-text-size-adjust:100%;overscroll-behavior:none}
button,select{font:inherit;color:inherit;touch-action:manipulation;cursor:pointer}button{-webkit-user-select:none;user-select:none}
/* 1画面に収める：図が、残りの場所を全部使う。縦＝上から 種類・図・説明・ボタン／横＝左に図・右に説明とボタン */
main{height:100%;display:grid;gap:6px;padding:max(6px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));grid-template:"p" auto "f" minmax(0,1fr) "s" auto/minmax(0,1fr)}
.pick{grid-area:p;display:flex;align-items:center;gap:8px;min-width:0}#nm{flex:1;min-width:0;font-weight:700;font-size:16px;line-height:1.3}#shp{flex:1;min-width:0;height:38px;border:1.5px solid var(--bd);border-radius:8px;background:#fff;font-weight:700;font-size:16px;padding:0 6px;text-overflow:ellipsis}#cl{flex:none;min-height:40px;border:0;border-radius:99px;background:var(--ink);color:#fff;font-weight:700;font-size:15px;padding:0 18px}
.fig{grid-area:f;min-height:0;display:flex;flex-direction:column;background:#fff;border:1px solid var(--ln);border-radius:12px;padding:6px}.side{grid-area:s;min-width:0;display:flex;flex-direction:column;gap:6px}
#vw{flex:none;display:flex;gap:5px}#vw button{flex:1;display:flex;align-items:center;justify-content:center;gap:3px;min-height:32px;padding:1px 3px;font-size:12.5px;white-space:nowrap}#vw svg{width:18px;height:18px;flex:none}
.st{flex:1;min-height:0;position:relative;overflow:hidden}#cv{position:absolute;left:0;top:0;touch-action:none;cursor:grab}#cv:active{cursor:grabbing}#cv.kn{cursor:crosshair}#pc{display:none}.st.pj #pc{display:block;position:absolute;right:0;top:0;width:calc(50% - 3px);border-left:1px solid var(--ln)}
.zm{position:absolute;right:0;bottom:0;display:flex;gap:5px}.st.pj .zm{right:auto;left:0}.zm button{min-width:38px;height:38px;border:2px solid var(--blue);border-radius:99px;background:rgba(255,255,255,.92);color:var(--blue);font-weight:700;font-size:20px;line-height:1;padding:0}.zm #z1{font-size:12.5px;padding:0 11px}.zm button:disabled{border-color:#c3c9d2;color:#a5adb9;cursor:default}.zm #z1:disabled{display:none}
/* 選ぶもの：白＝選べる・黒と ✓＝今選んでいる */
#vw button,.sg{background:#fff;color:var(--ink);border:1.5px solid var(--bd);border-radius:8px;font-weight:700}#vw button.on,.sg.on{background:var(--ink);border-color:var(--ink);color:#fff}
#seg{display:flex;gap:6px}#seg:empty{display:none}#seg .sg{flex:1}
.ctl{display:flex;flex-direction:column;gap:5px}.lb{font-size:12px;color:var(--sub);margin:0 0 2px;font-weight:700;line-height:1.3}
.bx{display:flex;gap:5px;flex-wrap:wrap;align-items:center}.bx.n2{display:grid;grid-template-columns:1fr 1fr}.bx.n3{display:grid;grid-template-columns:1fr 1fr 1fr}.bx.n4{display:grid;grid-template-columns:repeat(4,1fr)}
.sg{min-height:36px;padding:2px 5px;font-size:13px;line-height:1.25;display:flex;align-items:center;justify-content:center;gap:4px}.sg svg{width:18px;height:18px;flex:none}.sg span,.ac span{word-break:auto-phrase;text-wrap:balance;text-align:center}.sg i{font-style:normal;margin-right:2px}
.sw{display:flex;align-items:center;gap:8px;background:none;border:0;padding:0 2px;min-height:34px;font-weight:700;font-size:13.5px;text-align:left}.sw .tr{flex:none;width:42px;height:24px;border-radius:99px;background:#fff;border:2px solid var(--bd);position:relative}.sw .tr i{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--bd);transition:left .15s}.sw.on .tr{background:var(--ink);border-color:var(--ink)}.sw.on .tr i{left:20px;background:#fff}.sw b{flex:none;font-size:12.5px;color:var(--sub)}.sw.on b{color:var(--ink)}
/* 押すと動くもの：青 */
.ac{display:inline-flex;align-items:center;gap:5px;min-height:38px;border-radius:999px;border:2px solid var(--blue);background:#fff;color:var(--blue);font-weight:700;font-size:14px;padding:2px 13px;white-space:nowrap}.ac svg{width:19px;height:19px}.ac.pri{background:var(--blue);color:#fff}
.sl{flex:1 1 150px;min-width:0;display:flex;align-items:center;gap:6px;font-size:12px;color:var(--sub)}.sl span{flex:none}.sl input{flex:1;min-width:60px;height:30px;accent-color:var(--blue)}
#cap{background:#fff;border:1px solid var(--ln);border-radius:8px;padding:5px 9px;font-size:13.5px;min-height:calc(2.9em + 12px)}#cap b.b{color:var(--blue)}#cap b.r{color:var(--red)}#cap b.g{color:var(--grn)}#cap b.o{color:#a15c00}
.nets{display:flex;gap:5px;overflow-x:auto;align-items:center}.nets:empty{display:none}.nets>span{flex:none;font-size:12px;line-height:1.25;color:var(--sub);font-weight:700}.nets button{flex:none;border:1.5px solid var(--bd);background:#fff;border-radius:7px;padding:2px}.nets button.on{border-color:var(--ink);background:var(--ink)}.nets svg{width:32px;height:32px;display:block}
@media(orientation:landscape) and (min-width:560px){main{grid-template:"f p" auto "f s" minmax(0,1fr)/minmax(0,1fr) clamp(272px,37vw,400px);gap:6px 10px}.side{gap:7px}}
/* 広い画面（タブレット・パソコン）は、字とボタンを大きく */
@media(min-width:700px) and (min-height:600px){:host{font-size:16px}#cap{font-size:15.5px;padding:8px 12px}.sg{min-height:46px;font-size:15px}.sg svg{width:22px;height:22px}.lb{font-size:13.5px}.sw{font-size:15px;min-height:42px}.ac{min-height:46px;font-size:15.5px;padding:3px 18px}.sl{font-size:13.5px}.nets svg{width:46px;height:46px}.nets>span{font-size:13px}#vw button{min-height:40px;font-size:14.5px}#vw svg{width:21px;height:21px}#shp,#cl{height:44px}#nm{font-size:18px}.zm button{min-width:46px;height:46px}.zm #z1{font-size:14px}.ctl{gap:9px}}
@media(orientation:landscape) and (min-width:700px) and (min-height:600px){.side{gap:12px}}
@media(orientation:landscape) and (max-height:335px){.side{gap:4px}.ctl{gap:3px}#cap{padding:3px 8px;font-size:13px}}`;
const HTML=`<main>
<div class="pick"><div id="nm"></div><select id="shp" aria-label="立体"></select><button type="button" id="cl">閉じる</button></div>
<div class="fig"><div id="vw" role="group" aria-label="見る向き"></div><div class="st" id="stg"><canvas id="cv"></canvas><canvas id="pc"></canvas><div class="zm"><button type="button" id="z1">もとの大きさ</button><button type="button" id="zo" aria-label="小さくする">−</button><button type="button" id="zi" aria-label="大きくする">＋</button></div></div></div>
<div class="side"><div id="cap"></div><div id="seg"></div><div class="nets" id="nets"></div><div class="ctl" id="ctl"></div></div>
</main>`;
let host=null,A=null,back=null;
function boot(root){const $=i=>root.getElementById(i);

/* ===== ベクトル ===== */
const PI=Math.PI,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},lerp=(a,b,t)=>add(a,mul(sub(b,a),t)),
 cen=P=>mul(P.reduce(add,[0,0,0]),1/P.length);
const rotAx=(p,o,u,a)=>{const v=sub(p,o),c=Math.cos(a),s=Math.sin(a);return add(o,add(add(mul(v,c),mul(cross(u,v),s)),mul(u,dot(u,v)*(1-c))));};
/* y が上。立体＝{T:[{p:[3点],n:[3つの法線]|null,c:色}], E:[{p:[点…],c,w,dash,id}], L:[{p,t}]（字）} */
const S0=()=>({T:[],E:[],L:[],Q:[],B:[],D:[]});const join=(...A)=>{const o=S0();A.forEach(a=>{o.B.push(...(a.B||[]));o.D.push(...(a.D||[]));o.Q.push(...(a.Q||[]));o.T.push(...a.T);o.E.push(...a.E);o.L.push(...a.L);});return o;};
const mapS=(s,f,fn)=>({T:s.T.map(t=>({...t,p:t.p.map(f),n:t.n&&t.n.map(fn||(x=>x)),on:t.on&&(fn||(x=>x))(t.on),fo:t.fo&&(fn||(x=>x))(t.fo)})),E:s.E.map(e=>({...e,p:e.p.map(f)})),L:s.L.map(l=>({...l,p:f(l.p)})),Q:(s.Q||[]).map(q=>({p:q.p.map(f),n:q.n.map(fn||(x=>x))})),B:(s.B||[]).map(q=>({p:q.p.map(f),n1:(fn||(x=>x))(q.n1),n2:(fn||(x=>x))(q.n2)})),D:(s.D||[]).map(d=>({...d,p:f(d.p)}))});
const move=(s,v)=>mapS(s,p=>add(p,v));
/* 多角形を三角形に分ける（へこみのある形も） */
function tri2(P){const n=P.length,I=[...Array(n).keys()],R=[];let ar=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];ar+=a[0]*b[1]-a[1]*b[0];}if(ar<0)I.reverse();
 const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;while(I.length>3&&g++<5000){let ok=false;for(let i=0;i<I.length;i++){const a=I[(i+I.length-1)%I.length],b=I[i],c=I[(i+1)%I.length];if(cr(P[a],P[b],P[c])<=1e-9)continue;
  if(I.some(k=>k!==a&&k!==b&&k!==c&&cr(P[a],P[b],P[k])>=-1e-9&&cr(P[b],P[c],P[k])>=-1e-9&&cr(P[c],P[a],P[k])>=-1e-9))continue;R.push([a,b,c]);I.splice(i,1);ok=true;break;}if(!ok){I.splice(0,1);}}
 if(I.length===3)R.push(I.slice());return R;}
function poly3(P,c){let n=[0,0,0];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];n=add(n,cross(a,b));}n=nrm(n);const u=nrm(sub(P[1],P[0])),v=cross(n,u);return tri2(P.map(p=>[dot(p,u),dot(p,v)])).map(t=>({p:t.map(i=>P[i]),n:null,c}));}
/* ===== 多面体 V・F（面＝頂点の番号） ===== */
function polyS(V,F,o){o=o||{};const s=S0(),ed={};F.forEach((f,i)=>{s.T.push(...poly3(f.map(k=>V[k]),(o.fc&&o.fc[i])||o.c).map(t=>({...t,f:i})));f.forEach((a,j)=>{const b=f[(j+1)%f.length],k=a<b?a+'_'+b:b+'_'+a;if(!ed[k]){ed[k]=1;s.E.push({p:[V[a],V[b]],id:k});}});});
 if(o.names)V.forEach((v,i)=>{if(o.names[i])s.L.push({p:v,t:o.names[i]});});return s;}
const prismV=(B,h)=>{const n=B.length,V=B.map(b=>[b[0],-h/2,b[1]]).concat(B.map(b=>[b[0],h/2,b[1]])),F=[[...Array(n).keys()],[...Array(n).keys()].map(i=>i+n).reverse()];for(let i=0;i<n;i++){const j=(i+1)%n;F.push([i,j,j+n,i+n]);}return {V,F};};
const boxV=(a,h,b)=>prismV([[-a/2,b/2],[a/2,b/2],[a/2,-b/2],[-a/2,-b/2]],h);   /* 下＝手前左・手前右・奥右・奥左 */
const pyrV=(B,h)=>{const n=B.length,V=B.map(b=>[b[0],-h/2,b[1]]).concat([[0,h/2,0]]),F=[[...Array(n).keys()]];for(let i=0;i<n;i++)F.push([i,(i+1)%n,n]);return {V,F};};
const ngon=(n,r,a0)=>[...Array(n).keys()].map(i=>{const a=(a0||0)+2*PI*i/n;return [r*Math.cos(a),r*Math.sin(a)];});
const NM8=['A','B','C','D','E','F','G','H'];
/* 正多面体：点から面を見つける（どれも外側にふくらんだ形） */
function hull(V){const F=[],seen={},n=V.length;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){let N=cross(sub(V[j],V[i]),sub(V[k],V[i]));if(len(N)<1e-6)continue;N=nrm(N);const d=dot(N,V[i]);let up=0,dn=0;const on=[];V.forEach((v,q)=>{const e=dot(N,v)-d;if(Math.abs(e)<1e-6)on.push(q);else if(e>0)up++;else dn++;});if(up&&dn)continue;if(up)N=mul(N,-1);const key=on.join();if(seen[key])continue;seen[key]=1;
  const c=cen(on.map(q=>V[q])),u=nrm(sub(V[on[0]],c)),w=cross(N,u);on.sort((a,b)=>Math.atan2(dot(sub(V[a],c),w),dot(sub(V[a],c),u))-Math.atan2(dot(sub(V[b],c),w),dot(sub(V[b],c),u)));F.push(on);}return F;}
const G=(1+Math.sqrt(5))/2,sg=[1,-1];
const REG={4:[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],6:[],8:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],12:[],20:[]};
sg.forEach(a=>sg.forEach(b=>{sg.forEach(c=>{REG[6].push([a,b,c]);REG[12].push([a,b,c]);});REG[12].push([0,a/G,b*G],[a/G,b*G,0],[b*G,0,a/G]);REG[20].push([0,a,b*G],[a,b*G,0],[b*G,0,a]);}));
const regS=k=>{if(k===4){const M=pyrV(ngon(3,1.45,PI/2),1.45*Math.SQRT2);return polyS(M.V,M.F);}let V=REG[k].map(v=>mul(nrm(v),1.5));if(k===8){const c=Math.cos(0.12),q=Math.sin(0.12);V=V.map(v=>[v[0]*c+v[2]*q,v[1],-v[0]*q+v[2]*c]);}return polyS(V,hull(V));};
/* 2種類の正多角形でできた立体＝正多面体の角を切り落とす。t＝辺のどこで切るか（1/2 ならまん中） */
const cutS=(k,t)=>()=>{const Q=REG[k],P=[];let m=1e9;Q.forEach((a,i)=>Q.forEach((b,j)=>{if(i<j)m=Math.min(m,len(sub(a,b)));}));Q.forEach((a,i)=>Q.forEach((b,j)=>{if(i===j||len(sub(a,b))>m+1e-6||(t===0.5&&i>j))return;P.push(add(mul(a,1-t),mul(b,t)));}));const R=len(P[0]),V=P.map(v=>mul(v,1.5/R));return polyS(V,hull(V));};
/* ===== 回転体 ===== 断面＝[{a:[r,y],b:[r,y],na,nb（なめらかな弧だけ）}]。ang だけ回す */
const seg=(a,b)=>({a,b});
function arcSeg(cx,cy,R,t0,t1,n){const o=[];for(let i=0;i<n;i++){const s=t0+(t1-t0)*i/n,t=t0+(t1-t0)*(i+1)/n,P=x=>[cx+R*Math.cos(x),cy+R*Math.sin(x)],N=x=>[Math.cos(x),Math.sin(x)];o.push({a:P(s),b:P(t),na:N(s),nb:N(t),arc:1,st:i===0,en:i===n-1});}return o;}
const polySeg=P=>P.map((p,i)=>seg(p,P[(i+1)%P.length]));
function revS(SG,ang,o){o=o||{};const s=S0(),full=ang>2*PI-1e-6,n=Math.max(2,Math.ceil(56*ang/(2*PI))),at=(q,t)=>[q[0]*Math.cos(t),q[1],q[0]*Math.sin(t)],nt=(m,t)=>[m[0]*Math.cos(t),m[1],m[0]*Math.sin(t)];
 let ar=0;SG.forEach(g=>{ar+=g.a[0]*g.b[1]-g.a[1]*g.b[0];});const sn=ar>0?1:-1;const T0=o.t0||0,ring={};
 if(ang>1e-6)SG.forEach(g=>{if(g.a[0]<1e-9&&g.b[0]<1e-9)return;const d=[g.b[0]-g.a[0],g.b[1]-g.a[1]],l=Math.hypot(d[0],d[1])||1,N=[sn*d[1]/l,-sn*d[0]/l],na=g.na||N,nb=g.nb||N,flat=Math.abs(d[1])<1e-9&&!g.arc;
  for(let i=0;i<n;i++){const t=T0+ang*i/n,u=T0+ang*(i+1)/n,A=at(g.a,t),B=at(g.b,t),C=at(g.b,u),D=at(g.a,u),nm=g.arc?[nt(na,t),nt(nb,t),nt(nb,u),nt(na,u)]:null,ct=o.c;if(!g.arc&&!flat)s.Q.push({p:[A,B,C,D],n:[nt(na,t),nt(na,u)]});
   /* 光の当たり方：on＝外向きの向き。くぼみ・穴の内側は帯に分けて、入口から奥へ暗くする（dk＝奥の深さ）。2026-12-25 21:32 川上さん「窪んでるのがちょっと分かりづらい」 */
   const on=flat?null:nrm(nt([na[0]+nb[0],na[1]+nb[1]],(t+u)/2)),hole=!flat&&!g.arc&&N[0]<-1e-6,K_=hole?(Math.abs(g.a[0]-g.b[0])<1e-6?10:20):1;
   for(let k=0;k<K_;k++){const f0=k/K_,f1=(k+1)/K_,fm=(f0+f1)/2,ra=g.a[0],rb=g.b[0],A2=lerp(A,B,f0),B2=lerp(A,B,f1),C2=lerp(D,C,f1),D2=lerp(D,C,f0),dk=hole?(Math.abs(ra-rb)<1e-6?1-Math.abs(2*fm-1):1-(ra+(rb-ra)*fm)/Math.max(ra,rb)):0,x={c:hole?(ct||'#d2ddf1'):ct,on,dk,fo:full?nrm(nt([na[0]+nb[0],na[1]+nb[1]],(t+u)/2)):null,hl:hole};
    if(B2[0]*B2[0]+B2[2]*B2[2]>1e-12)s.T.push({p:[A2,B2,C2],n:nm&&[nm[0],nm[1],nm[2]],...x});if(A2[0]*A2[0]+A2[2]*A2[2]>1e-12)s.T.push({p:[A2,C2,D2],n:nm&&[nm[0],nm[2],nm[3]],...x});}}
  [[g.a,g.arc&&!g.st],[g.b,g.arc&&!g.en]].forEach(([q,sm])=>{if(sm||q[0]<1e-9)return;const k=q[0].toFixed(4)+'_'+q[1].toFixed(4);ring[k]=(ring[k]||[]);ring[k].push({q,na:q===g.a?na:nb});});});
 Object.values(ring).forEach(r=>{if(r.length>1&&Math.abs(r[0].na[0]*r[1].na[0]+r[0].na[1]*r[1].na[1])>0.9995)return;const q=r[0].q,P=[];for(let i=0;i<=n;i++)P.push(at(q,T0+ang*i/n));s.E.push({p:P});});
 if(!full){const P=SG.map(g=>g.a);[T0,T0+ang].forEach(t=>{s.T.push(...poly3(P.map(q=>at(q,t)),o.cc||'#ffd9a8'));SG.forEach(g=>{s.E.push({p:[at(g.a,t),at(g.b,t)],c:g.a[0]<1e-9&&g.b[0]<1e-9?'#d4380d':o.ce,w:o.ce?2.4:undefined});});});}
 return s;}
/* ===== 斜めに切った円柱（上の面の高さ＝h0＋k・cos） ===== */
function obCyl(R,y0,f0,f1){const s=S0(),n=56,P=(i,f)=>{const t=2*PI*i/n;return [R*Math.cos(t),f(t),R*Math.sin(t)];},N=i=>[Math.cos(2*PI*i/n),0,Math.sin(2*PI*i/n)];const a=[],b=[];for(let i=0;i<n;i++){const A=P(i,f0),B=P(i+1,f0),C=P(i+1,f1),D=P(i,f1);s.T.push({p:[A,B,C],n:[N(i),N(i+1),N(i+1)]},{p:[A,C,D],n:[N(i),N(i+1),N(i)]});a.push(A);b.push(D);}
 s.T.push(...poly3(a).map(t=>({...t,c:f0.cut?'#ffd9a8':undefined})),...poly3(b).map(t=>({...t,c:f1.cut?'#ffd9a8':undefined})));s.E.push({p:a.concat([a[0]])},{p:b.concat([b[0]])});return s;}
/* ===== 外側にふくらんだ多面体を平面で切る ===== */
function clip(V,F,n,d){const out=[],cap=[];F.forEach(f=>{const P=f.map(i=>V[i]||i),R=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],a=dot(n,p)-d,b=dot(n,q)-d;if(a<=1e-9)R.push(p);if((a<-1e-9&&b>1e-9)||(a>1e-9&&b<-1e-9)){const x=lerp(p,q,a/(a-b));R.push(x);cap.push(x);}else if(Math.abs(a)<=1e-9)cap.push(p);});if(R.length>=3)out.push(R);});
 const u=[];cap.forEach(p=>{if(!u.some(q=>len(sub(p,q))<1e-6))u.push(p);});const c=cen(u),e=nrm(sub(u[0],c)),w=cross(n,e);u.sort((a,b)=>Math.atan2(dot(sub(a,c),w),dot(sub(a,c),e))-Math.atan2(dot(sub(b,c),w),dot(sub(b,c),e)));return {faces:out,cap:u};}
function facesS(FS,cap){const s=S0(),ed={},K=p=>p.map(x=>x.toFixed(4)).join();FS.forEach(P=>{s.T.push(...poly3(P));});if(cap)s.T.push(...poly3(cap,'#ffb86b'));FS.concat(cap?[cap]:[]).forEach((P,fi)=>P.forEach((p,i)=>{const q=P[(i+1)%P.length],a=K(p),b=K(q),k=a<b?a+b:b+a,isC=cap&&fi===FS.length;if(isC){const x=ed[k];if(x)x.c='#a34700',x.w=2.4;else s.E.push(ed[k]={p:[p,q],c:'#a34700',w:2.4});return;}if(!ed[k])s.E.push(ed[k]={p:[p,q]});}));return s;}
/* ===== 展開図（多面体）：木の順に、つながる辺を軸にして開く ===== */
function netP(V,F,tree,t){/* tree＝[[面,親],…]。返り＝面ごとの動かし方 */
 const N=F.map(f=>{const P=f.map(i=>V[i]);let n=[0,0,0];P.forEach((a,i)=>{n=add(n,cross(a,P[(i+1)%P.length]));});n=nrm(n);const c=cen(V);return dot(n,sub(P[0],c))<0?mul(n,-1):n;});
 const X={};X[tree[0][0]]=p=>p;const hinge={};tree.slice(1).forEach(([f,pa])=>{const sh=F[f].filter(i=>F[pa].indexOf(i)>=0),o=V[sh[0]],u=nrm(sub(V[sh[1]],o)),cs=Math.max(-1,Math.min(1,dot(N[f],N[pa]))),al=Math.acos(cs),sgn=dot(cross(N[f],N[pa]),u)>0?1:-1,up=X[pa];hinge[sh.slice().sort((a,b)=>a-b).join('_')]=1;X[f]=p=>up(rotAx(p,o,u,sgn*al*t));});return {X,hinge};}
/* ===== 描く ===== */
const LG=nrm([-0.62,0.42,0.66]);   /* 光は左上の手前から */
const cv=$('cv'),cx=cv.getContext('2d');let W=0,H=0,DPR=1;
const cam={y:-0.5,p:0.36};let ZM=1,SHOWF=true;
function viewer(y,p){const cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p);return q=>{const x=q[0]*cy+q[2]*sy,z=-q[0]*sy+q[2]*cy;return [x,q[1]*cp-z*sp,q[1]*sp+z*cp];};}
/* 図の中に書く式。r＝行（1行＝[{t:字,c:色}・{f:[分子,分母],c:[色,色]}]）。sy＝図の上からの場所（まん中にそろえる）・low＝底面の下に置く（底面の半径） */
function rich(c,l,q,w,h,p,sc){const fs=+/(\d+)px/.exec(c.font)[1],M=t=>c.measureText(String(t)).width,wd=k=>k.f?Math.max(M(k.f[0]),M(k.f[1]))+6:M(k.t),L=l.r.map(r=>({r,w:r.reduce((a,k)=>a+wd(k),0),h:r.some(k=>k.f)?fs*2.5:fs*1.32})),H_=L.reduce((a,r)=>a+r.h,0),mw=Math.max(...L.map(r=>r.w)),x0=l.sy?w/2:l.lf?Math.max(mw/2+4,q[0]-mw/2-10):l.lt?(l.lt>1?Math.max(mw/2+4,Math.min(w-mw/2-4,q[0]-mw/2)):Math.max(mw/2+4,q[0]+mw/2)):Math.max(mw/2+4,Math.min(w-mw/2-4,q[0]));let y=l.dn?q[1]+l.dn:l.sy?Math.max(4,l.sy-H_/2):l.low?q[1]+l.low*Math.sin(Math.max(0.12,Math.abs(p)))*sc+fs*0.5:l.lt?q[1]-H_-6:l.tp?q[1]+7:q[1]-H_/2;y=Math.max(2,Math.min(h-H_-2,y));
 const T=(t,x,y_,col)=>{c.lineWidth=4;c.strokeStyle='#fff';c.strokeText(t,x,y_);c.fillStyle=col||'#16181d';c.fillText(t,x,y_);};c.textAlign='left';
 L.forEach(r=>{let x=x0-r.w/2;const m=y+r.h/2;r.r.forEach(k=>{const z=wd(k);if(k.f){const C=k.c||[];T(String(k.f[0]),x+(z-M(k.f[0]))/2,m-fs*0.62,C[0]);T(String(k.f[1]),x+(z-M(k.f[1]))/2,m+fs*0.68,C[1]);c.strokeStyle='#16181d';c.lineWidth=1.8;c.beginPath();c.moveTo(x+1,m);c.lineTo(x+z-1,m);c.stroke();}else T(String(k.t),x,m,k.c);x+=z;});y+=r.h;});c.textAlign='center';}
function draw3(c,w,h,s,y,p,sc,o){o=o||{};const R=viewer(y,p),PN=o.pan||[0,0],X=q=>[w/2+PN[0]+q[0]*sc,h/2+PN[1]-(q[1]-(o.oy||0))*sc],T=[],n=s.T.length;
 for(let i=0;i<n;i++){const t=s.T[i],a=R(t.p[0]),b=R(t.p[1]),d=R(t.p[2]);T.push({a,b,d,z:(a[2]+b[2]+d[2])/3,t,ar:(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]),x0:Math.min(a[0],b[0],d[0]),x1:Math.max(a[0],b[0],d[0]),y0:Math.min(a[1],b[1],d[1]),y1:Math.max(a[1],b[1],d[1])});}
 const D=T.filter(t=>Math.abs(t.ar)>1e-7&&!t.t.nohide);
 if(SHOWF&&!o.wire){const vd=[R([1,0,0])[2],R([0,1,0])[2],R([0,0,1])[2]],zc=P=>{let z=0;P.forEach(p=>z+=dot(p,vd));return z/P.length;};
  const fill=L=>{const G={};L.forEach(e=>{const t=e.t,col=t.c||'#dfe8f6',m=t.on?(0.74+0.27*Math.max(0,(dot(R(t.on),LG)+0.3)/1.3))*(1-0.5*(t.dk||0)):0.80+0.20*Math.abs(dot(e.n,vd)),k=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)*m|0).join()+'|'+(t.al||o.al||(t.on?1:0.9))+'|'+(t.al||o.al?0:1);(G[k]=G[k]||[]).push(e);});Object.entries(G).forEach(([k,E])=>{const [r,a,st_]=k.split('|');c.globalAlpha=+a;c.fillStyle=c.strokeStyle='rgb('+r+')';c.lineWidth=0.7;c.beginPath();E.forEach(e=>{e.P.forEach((p,i)=>{const q=X(R(p));i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});c.closePath();});c.fill();if(st_==='1')c.stroke();});};
  const leaf=L=>L.map(e=>[zc(e.P),e]).sort((a,b)=>a[0]-b[0]).forEach(e=>fill([e[1]]));
  const all=[],PL={};s.T.forEach(t=>{const w=cross(sub(t.p[1],t.p[0]),sub(t.p[2],t.p[0])),a=len(w);if(a<1e-9)return;let nn=mul(w,1/a);const g=nn.find(x=>Math.abs(x)>1e-4);if(g<0)nn=mul(nn,-1);const d=dot(nn,t.p[0]),k=nn.map(x=>Math.round(x*1000)).join()+','+Math.round(d*1000);const z=PL[k]=PL[k]||{n:nn,d,a:0};z.a+=a/2;if(t.c==='#ffb86b')z.k=1;all.push({P:t.p,n:nn,t});});
  let pl=Object.values(PL).sort((a,b)=>b.a-a.a);if(pl.length>40)pl=pl.filter(p=>p.k||p.a>0.6).slice(0,40);
  const go=(L,i)=>{if(!L.length)return;if(L.length===1||i>=pl.length){leaf(L);return;}const {n:pn,d}=pl[i],F=[],B=[],C=[];L.forEach(e=>{const D=e.P.map(p=>dot(pn,p)-d),mx=Math.max(...D),mn=Math.min(...D);if(mx<1e-4&&mn>-1e-4)C.push(e);else if(mn>-1e-4)F.push(e);else if(mx<1e-4)B.push(e);else{const f=[],b=[];e.P.forEach((p,k)=>{const u=(k+1)%e.P.length,a=D[k],z=D[u];if(a>=-1e-9)f.push(p);if(a<=1e-9)b.push(p);if((a>1e-9&&z<-1e-9)||(a<-1e-9&&z>1e-9)){const x=lerp(p,e.P[u],a/(a-z));f.push(x);b.push(x);}});if(f.length>2)F.push({...e,P:f});if(b.length>2)B.push({...e,P:b});}});const near=dot(pn,vd)>0;go(near?B:F,i+1);fill(C);go(near?F:B,i+1);};
  /* 1回転させた形のくぼみ・穴：こちらを向いた面だけを、内側 → 外側の順に塗る（外側の壁が内側に隠れることは無い） */
  const hl=s.T.some(t=>t.hl&&t.fo&&!t.al)&&!o.al,fr=hl?all.filter(e=>!e.t.fo||R(e.t.fo)[2]>1e-6):all,ih=e=>hl&&e.t.hl&&e.t.fo;leaf(fr.filter(ih));go(fr.filter(e=>!ih(e)),0);c.globalAlpha=1;}
 const hid=(q,e)=>{for(let i=0;i<D.length;i++){const t=D[i];if(q[0]<t.x0||q[0]>t.x1||q[1]<t.y0||q[1]>t.y1)continue;const u=((t.b[0]-q[0])*(t.d[1]-q[1])-(t.b[1]-q[1])*(t.d[0]-q[0]))/t.ar,v=((t.d[0]-q[0])*(t.a[1]-q[1])-(t.d[1]-q[1])*(t.a[0]-q[0]))/t.ar,r=1-u-v;if(u<1e-5||v<1e-5||r<1e-5)continue;if(u*t.a[2]+v*t.b[2]+r*t.d[2]>q[2]+e)return true;}return false;};
 const vis=[],inv=[];const put=(a,b,h_,e)=>{(h_?inv:vis).push([X(a),X(b),e]);};
 const run=(P,e,ep)=>{const Q=P.map(R);for(let i=0;i+1<Q.length;i++){const a=Q[i],b=Q[i+1],l=Math.hypot(a[0]-b[0],a[1]-b[1]),k=Math.max(1,Math.min(26,Math.ceil(l/0.13)));if(e.top){put(a,b,false,e);continue;}if(e.dash){put(a,b,true,e);continue;}
   let ph=null,st=a;for(let j=0;j<k;j++){const f=(j+0.5)/k,hh=hid(lerp(a,b,f),ep);if(ph!==null&&hh!==ph){let lo=(j-0.5)/k,hi=f;for(let q=0;q<5;q++){const m=(lo+hi)/2;if(hid(lerp(a,b,m),ep)===ph)lo=m;else hi=m;}const x=lerp(a,b,(lo+hi)/2);put(st,x,ph,e);st=x;}ph=hh;}put(st,b,ph,e);}};
 s.E.forEach(e=>run(e.p,e,0.02));
 /* 曲面のふち（見る向きで変わる）：法線が横を向く所を結ぶ */
 for(let i=0;i<n;i++){const t=s.T[i];if(!t.n)continue;const z=t.n.map(m=>R(m)[2]),q=[T[i].a,T[i].b,T[i].d],P=[];for(let k=0;k<3;k++){const a=z[k],b=z[(k+1)%3];if((a>0)!==(b>0))P.push(lerp(q[k],q[(k+1)%3],a/(a-b)));}if(P.length===2)put(P[0],P[1],hid(lerp(P[0],P[1],0.5),0.2),{});}
 (s.Q||[]).forEach(q=>{const a=R(q.n[0])[2],b=R(q.n[1])[2];if((a>0)===(b>0))return;const f=a/(a-b),P=q.p.map(R),x=lerp(P[0],P[3],f),y=lerp(P[1],P[2],f),k=16;let ph=null,st=x;for(let j=0;j<k;j++){const h=hid(lerp(x,y,(j+0.5)/k),0.2),z=lerp(x,y,j/k);if(ph!==null&&h!==ph){put(st,z,ph,{});st=z;}ph=h;}put(st,y,ph,{});});
 (s.B||[]).forEach(q=>{if((R(q.n1)[2]>0)!==(R(q.n2)[2]>0))run(q.p,{},0.08);});
 c.lineCap='round';c.lineJoin='round';
 /* 線をつなげてから引く（点線の間がそろう） */
 const chain=L=>{const o_=[];const key=p=>Math.round(p[0]*4)+'_'+Math.round(p[1]*4),used=new Set(),M={};L.forEach((l,i)=>{[0,1].forEach(k=>{const q=key(l[k])+'|'+(l[2].c||'')+(l[2].w||'');(M[q]=M[q]||[]).push(i);});});L.forEach((l,i)=>{if(used.has(i))return;used.add(i);const P=[l[0],l[1]],sf='|'+(l[2].c||'')+(l[2].w||'');[1,0].forEach(end=>{for(;;){const tip=end?P[P.length-1]:P[0],c_=(M[key(tip)+sf]||[]).filter(j=>!used.has(j));if(c_.length!==1)break;const m=L[c_[0]];used.add(c_[0]);const nx=key(m[0])===key(tip)?m[1]:m[0];end?P.push(nx):P.unshift(nx);}});o_.push([P,l[2]]);});return o_;};
 const ln=(L,d)=>chain(L).forEach(([P,e])=>{c.beginPath();P.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.setLineDash(d?[4,5]:[]);c.strokeStyle=e.c||(d?'#6a7383':'#16181d');c.lineWidth=(e.w||1.9)*(d?0.8:1)*(o.lw||1);c.stroke();});
 ln(inv,true);ln(vis,false);c.setLineDash([]);
 if(!o.nolab){const ce=R(s.T.length?cen(s.T.flatMap(t=>t.p)):[0,0,0]),C=X(ce);const FS=o.fs||17;c.font='700 '+FS+'px "Noto Sans JP",sans-serif';c.textAlign='center';c.textBaseline='middle';s.L.forEach(l=>{const q=X(R(l.p));let dx=q[0]-C[0],dy=q[1]-C[1];const L_=Math.hypot(dx,dy)||1,k=l.off==null?15:l.off;let x=q[0]+dx/L_*k,y=q[1]+dy/L_*k;if(l.at){const w_=c.measureText(l.t).width/2,m=Math.hypot(l.at[0],l.at[1])||1,ux=l.at[0]/m,uy=l.at[1]/m;x=q[0]+ux*(l.at[2]+w_*Math.abs(ux));y=q[1]+uy*l.at[2];x=Math.max(w_+3,Math.min(w-w_-3,x));y=Math.max(11,Math.min(h-11,y));}if(l.rt)x=Math.min(w-c.measureText(l.t).width/2-3,q[0]-c.measureText(l.t).width/2+6);if(l.r){rich(c,l,q,w,h,p,sc);return;}c.lineWidth=4;c.strokeStyle='#fff';c.strokeText(l.t,x,y);c.fillStyle=l.c||'#16181d';c.fillText(l.t,x,y);});}
 (s.D||[]).forEach(d=>{const q=X(R(d.p));c.beginPath();c.arc(q[0],q[1],d.r||5,0,7);c.globalAlpha=d.al||1;c.fillStyle=d.c;c.fill();c.lineWidth=1.6;c.strokeStyle='#fff';c.stroke();c.globalAlpha=1;});
 return {R,X,T,sc,w,h,pn:PN};}
/* ===== 見本の中身 ===== */
let st={t:0},cur=null,last=null,anim=null;
const KC={m:'#FF4B00',mT:'#c93a00',h:'#005AFF',k:'#00875f',x:'#7a3cc2',xf:'#d8c3f3'};
const colP='#0a66ff',colN='#d4380d',colV='#0b8a57',colE='#a15c00';
const PRO={cyl:[seg([0,-1.3],[1.1,-1.3]),seg([1.1,-1.3],[1.1,1.3]),seg([1.1,1.3],[0,1.3]),seg([0,1.3],[0,-1.3])]};
const pg=P=>polySeg(P);
const half=(R)=>arcSeg(0,0,R,-PI/2,PI/2,22).concat([seg([0,R],[0,-R])]);
const REV={
 '長方形 → 円柱':[pg([[0,-1.3],[1.2,-1.3],[1.2,1.3],[0,1.3]]),'円柱。長方形の横が底面の半径、縦が高さになる。'],
 '直角三角形 → 円錐':[pg([[0,-1.3],[1.3,-1.3],[0,1.4]]),'円錐。軸にした辺が高さ、斜めの辺が母線になる。'],
 '半円 → 球':[half(1.5),'球。半円の半径が、そのまま球の半径になる。'],
 '台形 → 円錐台':[pg([[0,-1.2],[1.5,-1.2],[0.8,1.2],[0,1.2]]),'円錐の上を切り取った形（円錐台）。'],
 '四分円 → 半球':[arcSeg(0,-0.6,1.5,0,PI/2,14).concat([seg([0,0.9],[0,-0.6]),seg([0,-0.6],[1.5,-0.6])]),'半球。底に平らな円がある。表面積にはこの円もたす。'],
 '二等辺三角形 → 円錐2つ':[pg([[0,-1.6],[1.2,0],[0,1.6]]),'円錐が2つ、底面で合わさった形。'],
 '軸からはなれた長方形 → 穴のあいた円柱':[pg([[0.6,-1.2],[1.5,-1.2],[1.5,1.2],[0.6,1.2]]),'まん中に穴があいた円柱。体積は、大きい円柱から小さい円柱をひく。'],
 '台形 → 上が広い円錐台':[pg([[0,-1.2],[0.8,-1.2],[1.5,1.2],[0,1.2]]),'上の円が大きい円錐台。'],
 '直角三角形 → 上がくぼんだ円柱':[pg([[0,-1.3],[1.4,-1.3],[1.4,1.3]]),'円柱から、上の面を底面とする円錐をくりぬいた形。'],
 '直角三角形 → 下がくぼんだ円柱':[pg([[1.4,-1.3],[1.4,1.3],[0,1.3]]),'円柱から、下の面を底面とする円錐をくりぬいた形。'],
 '五角形 → 円柱に円錐':[pg([[0,-1.4],[1.3,-1.4],[1.3,0.2],[0,1.5]]),'円柱の上に円錐がのった形。'],
 'L字の形 → 2段の円柱':[pg([[0,-1.3],[1.5,-1.3],[1.5,-0.1],[0.8,-0.1],[0.8,1.3],[0,1.3]]),'円柱が2つ重なった形。'],
 'へこみのある形 → 円錐をくりぬいた円柱':[pg([[0,-0.7],[0,-1.3],[1.3,-1.3],[1.3,1.3]]).map(x=>x),'円柱から円錐をくりぬいた形。'],
 '長方形＋四分円 → 円柱に半球':[[seg([0,-1.5],[1.1,-1.5]),seg([1.1,-1.5],[1.1,0.4])].concat(arcSeg(0,0.4,1.1,0,PI/2,14)).concat([seg([0,1.5],[0,-1.5])]),'円柱の上に半球がのった形。']
};
REV['へこみのある形 → 円錐をくりぬいた円柱'][0]=pg([[0,-1.3],[1.3,-1.3],[1.3,1.3],[0,-0.8]]);
const BX=boxV(2.6,1.7,1.7),CU=boxV(2.2,2.2,2.2);
const TRP=prismV([[-1.4,0.9],[1.4,0.9],[1.4,-0.9],[-0.5,-0.9]],1.7),TPR=prismV([[-1.2,0.9],[1.2,0.9],[-1.2,-0.9]],2);
const CUTB=(()=>{/* 直方体から三角柱を切り取った形＝底が五角形 */return prismV([[-1.3,0.9],[1.3,0.9],[1.3,-0.9],[-0.2,-0.9],[-1.3,-0.1]],1.7);})();
const nm=n=>'ABCDEFGHIJ'.slice(0,n).split('').reverse&&[...Array(n)].map((_,i)=>'ABCDEFGHIJ'[(i+n/2)%n]);   /* 上の面が A から */
function relS(M,N0){const {V,F}=M,N=N0||nm(V.length),s=polyS(V,F,{names:N}),E=s.E.map(e=>e.id.split('_').map(Number));return {M,N,s,E};}
const RELS={'直方体':relS(BX),'三角柱':relS(TPR),'台形の面がある立体':relS(TRP),'角を切り取った直方体':relS(CUTB),'正四角錐':relS(pyrV([[-1.2,1.2],[1.2,1.2],[1.2,-1.2],[-1.2,-1.2]],2.2),['B','C','D','E','A']),
 '直方体から三角柱を切り取った立体':relS({V:[[-1.5,0.8,-0.85],[-1.5,0.8,0.85],[0.3,0.8,0.85],[0.3,0.8,-0.85],[-1.5,-0.8,-0.85],[-1.5,-0.8,0.85],[1.5,-0.8,0.85],[1.5,-0.8,-0.85]],F:[[0,1,2,3],[4,5,6,7],[1,2,6,5],[0,3,7,4],[0,1,5,4],[3,2,6,7]]},[...'ABCDEFGH']),
 '立方体を3つの頂点を通る平面で切った立体':relS({V:[[-1.1,1.1,1.1],[1.1,1.1,-1.1],[-1.1,1.1,-1.1],[-1.1,-1.1,1.1],[1.1,-1.1,1.1],[1.1,-1.1,-1.1],[-1.1,-1.1,-1.1]],F:[[0,1,2],[3,4,5,6],[0,3,6,2],[2,6,5,1],[0,3,4],[4,5,1],[0,4,1]]},[...'ABCDEFG'])};
const eN=(R,e)=>{const a=R.N[e[0]],b=R.N[e[1]];return a<b?a+b:b+a;};
const fN=(R,f)=>{const P=R.M.F[f].map(i=>R.N[i]);let k=P.indexOf(P.slice().sort()[0]);const Q=P.slice(k).concat(P.slice(0,k));return Q[1]<Q[Q.length-1]?Q.join(''):[Q[0]].concat(Q.slice(1).reverse()).join('');};
const fNorm=(R,f)=>{const P=R.M.F[f].map(i=>R.M.V[i]);return nrm(cross(sub(P[1],P[0]),sub(P[2],P[0])));};
/* 展開図 */
const NETS={
 '直方体':{M:BX,tree:[[0,-1],[2,0],[3,0],[4,0],[5,0],[1,2]]},'立方体':{M:boxV(1.7,1.7,1.7),tree:[[0,-1],[2,0],[3,0],[4,0],[5,0],[1,2]]},'立方体（ちがう開き方）':{M:boxV(1.7,1.7,1.7),tree:[[2,-1],[3,2],[4,3],[5,4],[0,2],[1,4]]},
 '三角柱':{M:prismV(ngon(3,1.2,PI/2),1.9),tree:[[3,-1],[2,3],[4,3],[0,3],[1,3]]},'正四角錐':{M:pyrV([[-1,1],[1,1],[1,-1],[-1,-1]],1.9),tree:[[0,-1],[1,0],[2,0],[3,0],[4,0]]},
 '三角錐':{M:pyrV(ngon(3,1.2,PI/2),1.7),tree:[[0,-1],[1,0],[2,0],[3,0]]},
 '正方形を折った三角錐':{M:{V:[[-1.1,-0.8,1.1],[0.1,-0.8,1.1],[-1.1,-0.8,-0.1],[-1.1,1.6,1.1]],F:[[0,1,2],[0,1,3],[0,2,3],[1,2,3]]},tree:[[3,-1],[0,3],[1,3],[2,3]]},
 '正八面体':{M:(()=>{const V=REG[8].map(v=>mul(v,1.45));return {V,F:hull(V)};})(),tree:null}};
(()=>{const n=NETS['正八面体'],F=n.M.F,adj=(a,b)=>F[a].filter(i=>F[b].indexOf(i)>=0).length===2;/* 帯の形に開く */const tr=[[0,-1]],used=new Set([0]);let c=0;/* 赤道の6枚を順に */const go=()=>{for(let k=0;k<5;k++){const nx=[...F.keys()].find(j=>!used.has(j)&&adj(c,j)&&!(F[0].filter(i=>F[j].indexOf(i)>=0).length===0));if(nx==null)break;tr.push([nx,c]);used.add(nx);c=nx;}F.forEach((_,j)=>{if(!used.has(j)){const pa=[...used].find(k=>adj(k,j));tr.push([j,pa]);used.add(j);}});};go();n.tree=tr;})();
function flat2(M,tree){/* 開いたときの面を、上から見る向きに寝かせる */const root=M.F[tree[0][0]].map(i=>M.V[i]);return root;}
function netS(k,t,o){const D=NETS[k],{V,F}=D.M,{X,hinge}=netP(V,F,D.tree,t),s=S0(),pairs={};F.forEach((f,i)=>{const P=f.map(j=>X[i](V[j]));s.T.push(...poly3(P));f.forEach((a,j)=>{const b=f[(j+1)%f.length],id=a<b?a+'_'+b:b+'_'+a;if(hinge[id]){if(!pairs['h'+id]){pairs['h'+id]=1;s.E.push({p:[P[j],P[(j+1)%f.length]],w:1.5});}}else{(pairs[id]=pairs[id]||[]).push([P[j],P[(j+1)%f.length]]);}});});
 const ids=Object.keys(pairs).filter(x=>x[0]!=='h');const cols=['#d4380d','#0a66ff','#0b8a57','#a15c00','#7a3cc2','#c2185b','#00798c'];
 ids.forEach((id,i)=>{const hl=o.pair===i||o.pair==='all',c=hl?cols[i%7]:undefined;pairs[id].forEach(p=>s.E.push({p,c,w:hl?4:1.9,top:hl&&t>0.98?1:0}));});
 if(o.str){const q=strPath(D,X);if(q)s.E.push({p:q,c:'#d4380d',w:3});}
 /* まん中へ */let P=s.T.flatMap(x=>x.p);const mn=[0,1,2].map(i=>Math.min(...P.map(p=>p[i]))),mx=[0,1,2].map(i=>Math.max(...P.map(p=>p[i]))),c=mul(add(mn,mx),-0.5);const r=move(s,c);r.n=ids.length;r.size=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]);return r;}
/* 開いたときにまっすぐなひも */
function strPath(D,X1){const {V,F}=D.M,fl=netP(V,F,D.tree,1).X,a=D.str;if(!a)return null;const A=fl[a.f0](a.p0),B=fl[a.f1](a.p1),out=[];const inv={};F.forEach((f,i)=>{const P=f.map(j=>V[j]),Q=P.map(fl[i]);inv[i]={P,Q};});
 for(let k=0;k<=40;k++){const p=lerp(A,B,k/40);let hit=null;for(const i of a.fs){const {P,Q}=inv[i],e1=sub(Q[1],Q[0]),e2=sub(Q[Q.length-1],Q[0]),w=sub(p,Q[0]),d11=dot(e1,e1),d12=dot(e1,e2),d22=dot(e2,e2),w1=dot(w,e1),w2=dot(w,e2),dd=d11*d22-d12*d12,u=(w1*d22-w2*d12)/dd,v=(w2*d11-w1*d12)/dd;if(u>-1e-6&&v>-1e-6&&u<1+1e-6&&v<1+1e-6){hit=X1[i](add(P[0],add(mul(sub(P[1],P[0]),u),mul(sub(P[P.length-1],P[0]),v))));break;}}if(hit)out.push(hit);}return out;}
(()=>{const M=BX,V=M.V;/* 面2＝手前（0,1,5,4） 面3＝右（1,2,6,5）。A＝手前左下 → 右奥上 */NETS['直方体にひも']={M,tree:[[2,-1],[3,2],[0,2],[1,2],[4,3],[5,2]],str:{f0:2,p0:V[0],f1:3,p1:V[6],fs:[2,3]}};})();
function cylNet(t,o){const R=o.R||0.8,h=o.h||1.9,s=S0(),n=56,k=(1-t)/R,P=(q,y)=>{const x=k<1e-4?q:Math.sin(k*q)/k,z=k<1e-4?0:-(1-Math.cos(k*q))/k;return [x,y,z];};
 const N=q=>[Math.sin(k*q),0,Math.cos(k*q)],a=[],b=[];for(let i=0;i<=n;i++){const q=-PI*R+2*PI*R*i/n;a.push(P(q,-h/2));b.push(P(q,h/2));if(i<n){const r=q+2*PI*R/n,A=P(q,-h/2),B=P(r,-h/2),C=P(r,h/2),D=P(q,h/2);s.T.push({p:[A,B,C],n:[N(q),N(r),N(r)]},{p:[A,C,D],n:[N(q),N(r),N(q)]});}}
 const hl=o.hl?'#d4380d':undefined,w=o.hl?3.6:undefined;s.E.push({p:a,c:hl,w},{p:b,c:hl,w},{p:[a[0],b[0]]},{p:[a[n],b[n]]});
 [[-1,-h/2],[1,h/2]].forEach(([g,y])=>{const c=[];for(let i=0;i<n;i++){const u=2*PI*i/n;/* 折りたたみ：軸＝手前の接点の横線 */const p=[R*Math.sin(u),y,-R+R*Math.cos(u)];c.push(rotAx(p,[0,y,0],[1,0,0],g*t*PI/2));}s.T.push(...poly3(c));s.E.push({p:c.concat([c[0]]),c:hl,w});});
 if(o.path)s.E.push({p:o.path.map(([a,y])=>P(a*R,y)),c:colN,w:3.4});
 if(o.q){const q=o.q,fl=t>0.9,W_=PI*R,cc=g=>rotAx([0,g*h/2,-R],[0,g*h/2,0],[1,0,0],g*t*PI/2),ct=cc(1),cb_=cc(-1),tm=(PI/2+PI/2*t)*R,H0=P(tm,-h/2),H1=P(tm,h/2),rm=add(ct,[R,0,0]),w=(t,c)=>({t,c}),B=KC.h,M_=KC.mT,S_=q.h*q.r*2,D_=q.r*q.r;
  s.T.forEach((x,i)=>{x.c=i<2*n?'#ffe3d6':q.sf>1?'#d6e6ff':undefined;});const tp=fl?1:0;
  s.E.push({p:a,c:B,w:4,top:tp},{p:b,c:B,w:4,top:tp},{p:[H0,H1],c:KC.m,w:4,top:tp},{p:[ct,rm],c:B,w:4,top:1});s.D.push({p:ct,c:'#16181d',r:3.5});
  s.L.push({p:lerp(ct,rm,0.5),t:'半径 '+q.r+' cm',c:B,off:0,at:[0,fl?1:-1,14]});
  if(!fl)s.L.push({p:lerp(H0,H1,0.5),t:'高さ '+q.h+' cm',c:M_,off:0,at:[1,0,8]});
  else{s.L.push({p:H0,t:'高さ '+q.h+' cm',c:M_,off:0,at:[0,1,15],rt:1},{p:P(-W_,h/2),lt:1,r:[[w('底面の円周',B)],[w(q.r,B),w('×2×π＝'),w(q.r*2+'π',B)]]},
   h/(2*W_)*W>105?{p:[0,0,0],r:[[w('側面積')],[w('高さ',M_),w('×'),w('底面の円周',B)],[w('＝'),w(q.h,M_),w('×'),w(q.r*2+'π',B),w('＝'+S_+'π cm²')]]}:{p:P(W_,h/2),lt:2,r:[[w('側面積')],[w('高さ',M_),w('×'),w('円周',B)],[w('＝'),w(q.h,M_),w('×'),w(q.r*2+'π',B)],[w('＝'+S_+'π cm²')]]});
   if(q.sf>1)s.L.push({p:add(cb_,[-R,0,0]),lf:1,r:[[w('底面積')],[w(q.r,B),w('×'),w(q.r,B),w('×π')],[w('＝'+D_+'π cm²')]]},{p:ct,sy:27,r:[[w('表面積＝底面積×2＋側面積')],[w('＝'+D_+'π×2＋'+S_+'π＝'+(D_*2+S_)+'π cm²')]]});}}
 return move(s,[0,0,t<1?R*(1-t):0]);}
/* 三角柱（問題の立体）：A＝奥・B＝手前の左・C＝手前の右。手前の面 BC を正面にして開く。上が ABC・下が DEF */
function priNet(v,t,sf){const [ab,bc,ca]=v.e,k=2.5/Math.max(v.h,ab,bc,ca),x=(ab*ab+bc*bc-ca*ca)/(2*bc),dp=Math.sqrt(ab*ab-x*x),h=v.h*k,M=prismV([[(x-bc/2)*k,-dp*k/2],[-bc*k/2,dp*k/2],[bc*k/2,dp*k/2]],h),{V,F}=M,{X}=netP(V,F,[[3,-1],[2,3],[4,3],[0,3],[1,3]],t),s=S0(),fl=t>0.9,fA=t<0.02,w=(t,c)=>({t,c}),B=KC.h,M_=KC.mT;
 const Pf=F.map((f,i)=>f.map(j=>X[i](V[j])));Pf.forEach((q,i)=>s.T.push(...poly3(q,i>1?'#ffe3d6':sf>1?'#d6e6ff':undefined)));const se={};F.forEach((f,i)=>f.forEach((a,j)=>{const b=f[(j+1)%f.length],p=X[i](V[a]),q=X[i](V[b]),key=[p,q].map(z=>z.map(y=>y.toFixed(3)).join()).sort().join('|');if(!se[key]){se[key]=1;s.E.push({p:[p,q]});}}));
 const tp=fl?1:0;[2,3,4].forEach(i=>{const [a,b,c,d]=F[i];s.E.push({p:[X[i](V[a]),X[i](V[b])],c:B,w:4,top:tp});});const hA=fl?X[4](V[0]):X[3](V[2]),hB=fl?X[4](V[3]):X[3](V[5]);s.E.push({p:[hA,hB],c:KC.m,w:4,top:tp});
 const sm=ab+bc+ca,S_=v.h*sm,D_=ab*bc/2,LN=[[2,0,1,ab],[3,1,2,bc],[4,2,0,ca]];
 if(fl){LN.forEach(([i,a,b,n])=>s.L.push({p:lerp(X[i](V[a]),X[i](V[b]),0.5),t:n+' cm',c:B,off:0,at:[0,-1,13]}));s.L.push({p:hA,t:'高さ '+v.h+' cm',c:M_,off:0,at:[0,1,15],rt:1},{p:X[4](V[3]),lt:2,r:[[w('側面積')],[w('高さ',M_),w('×'),w('まわりの長さ',B)],[w('＝'),w(v.h,M_),w('×('),w(ab+'＋'+bc+'＋'+ca,B),w(')')],[w('＝'+S_+' cm²')]]});
  if(sf>1){const e=X[3](V[1]);s.L.push({p:e,lf:1,tp:1,r:[[w('底面積')],[w(bc),w('×'),w(ab),w('×'),{f:[1,2]}],[w('＝'+D_+' cm²')]]},{p:e,sy:27,r:[[w('表面積＝底面積×2＋側面積')],[w('＝'+D_+'×2＋'+S_+'＝'+(D_*2+S_)+' cm²')]]});}}
 else{s.L.push({p:lerp(hA,hB,0.5),t:'高さ '+v.h+' cm',c:M_,off:0,at:[1,0,8]});if(fA){[[3,4,ab,[-1,-1.1,9]],[4,5,bc,[0,1,13]],[5,3,ca,[1,-0.5,8]]].forEach(([a,b,n,at])=>s.L.push({p:lerp(V[a],V[b],0.5),t:n+' cm',c:B,off:0,at}));if(v.nm)[[3,[0,-1,13]],[4,[-1,-0.3,11]],[5,[1,-0.3,11]],[0,[0,-1,12]],[1,[-1,0.4,11]],[2,[1,0.4,11]]].forEach(([i,at],j)=>s.L.push({p:V[i],t:v.nm[j],off:0,at}));}}
 const al=s.T.flatMap(x=>x.p),mn=[0,1,2].map(i=>Math.min(...al.map(p=>p[i]))),mx=[0,1,2].map(i=>Math.max(...al.map(p=>p[i])));return move(s,mul(add(mn,mx),-0.5));}
function coneNet(t,o){const R=o.R||0.9,l=o.l||2.4,ph=2*PI*R/l,s=S0(),n=64,s0=R/l,sb=s0+(1-s0)*t,be=Math.asin(Math.min(1,sb)),cb=Math.cos(be),g=[0,-1,0],m=[0,0,1];/* g＝母線の向き（下）・m＝手前 */
 const ax=add(mul(g,cb),mul(m,-sb)),e1=add(mul(g,sb),mul(m,cb)),e2=[1,0,0],ap=[0,1.2,0],P=(r,th)=>{const ps=th/sb;return add(ap,mul(add(mul(ax,cb),mul(add(mul(e1,Math.cos(ps)),mul(e2,Math.sin(ps))),sb)),r));},N=th=>{const ps=th/sb;return add(mul(ax,-sb),mul(add(mul(e1,Math.cos(ps)),mul(e2,Math.sin(ps))),cb));};
 const a=[];for(let i=0;i<=n;i++){const q=-ph/2+ph*i/n;a.push(P(l,q));if(i<n){const r=q+ph/n;s.T.push({p:[ap,P(l,q),P(l,r)],n:null});s.Q.push({p:[ap,P(l,q),P(l,r),ap],n:[N(q),N(r)]});}}
 const hl=o.hl?'#d4380d':undefined,w=o.hl?3.6:undefined;s.E.push({p:a,c:hl,w});if(!o.q||t>0.02)s.E.push({p:[ap,a[0]]},{p:[ap,a[n]]});
 /* 底面の円：母線の先を軸に開く */const A=P(l,0),d0=mul(e1,-1),an0=Math.atan2(dot(d0,m),dot(d0,g)),al=an0<0?an0*(1-t):(an0-2*PI)*(1-t);const d=add(mul(g,Math.cos(al)),mul(m,Math.sin(al)));const c=[];for(let i=0;i<n;i++){const u=2*PI*i/n;c.push(add(add(A,mul(d,R)),add(mul(d,-R*Math.cos(u)),mul(e2,R*Math.sin(u)))));}s.T.push(...poly3(c));s.E.push({p:c.concat([c[0]]),c:hl,w});
 if(o.path)s.E.push({p:o.path.map(([a,r])=>P(r,a*R/l)),c:colN,w:3.4});
 if(o.str){const q=[],x0=[l*Math.sin(-ph/2),l*Math.cos(ph/2)],x1=[l*Math.sin(ph/2),l*Math.cos(ph/2)];for(let i=0;i<=60;i++){const x=x0[0]+(x1[0]-x0[0])*i/60,y=x0[1]+(x1[1]-x0[1])*i/60;q.push(P(Math.hypot(x,y)*0.999,Math.atan2(x,y)));}s.E.push({p:q,c:'#d4380d',w:3});}
 s.L.push({p:ap,t:o.str?'O':''});const gh=[];if(o.q){const q=o.q,ctr=add(A,mul(d,R)),rm=add(ctr,mul(e2,R)),tm=ph/4+ph/4*t,M1=P(l,tm),fl=t>0.9,fA=t<0.02;
  if(q.sf)s.T.forEach((x,i)=>{x.c=i<n?'#ffe3d6':q.sf>1?'#d6e6ff':undefined;});
  const kc=q.kaku?KC.k:undefined,kw=q.kaku?4:1.9;s.E.push({p:a,c:kc,w:kw,top:fl?1:0},{p:c.concat([c[0]]),c:kc,w:kw,top:fl?1:0},{p:[ap,M1],c:KC.m,w:4,top:fl?1:0},{p:[ctr,rm],c:KC.h,w:4,top:fl?1:0});s.D.push({p:ctr,c:'#16181d',r:3.5});
  s.L.push({p:lerp(ap,M1,q.kaku&&fl&&ph<2?0.68:0.5),t:'母線 '+q.l+' cm',c:KC.mT,off:0,at:fl?(tm>PI/2?[0.75,0.66,12]:[0.55,-0.85,13]):[1,-0.35,12]},{p:lerp(ctr,rm,0.5),t:'半径 '+q.r+' cm',c:KC.h,off:0,at:[0,1,15]});
  if(q.kaku){if(t>0.02){const u=[],rk=l*(ph>PI?0.26:0.24);for(let i=0;i<=40;i++)u.push(P(rk,-ph/2+ph*i/40));for(let i=0;i<40;i++)s.T.push({p:[ap,u[i],u[i+1]],n:null,c:KC.xf,nohide:1,al:1});s.E.push({p:u,c:KC.x,w:4,top:fl?1:0});if(fl&&ph<=PI+0.01)s.L.push({p:P(rk,0),t:'中心角 '+q.x+'°',c:KC.x,off:0,at:[0,1,17]});}
   if(fl&&ph<2*PI-0.05){const g_=[];for(let i=0;i<=90;i++){const z=P(l,ph/2+(2*PI-ph)*i/90);g_.push(z);gh.push(z);}s.E.push({p:g_,c:'#6a7383',w:2,dash:1,top:0});}}
  if(fl){const T_=(p,r)=>s.L.push({p,r,off:0}),m_=q.l,r_=q.r,B={c:KC.mT},G_={c:KC.h},w=(t,o)=>({t,...o}),nn=x=>String(+x.toFixed(4));
   if(q.kaku){s.L.push({p:P(l,-ph*0.3),t:'弧',c:KC.k,off:0,at:[-0.7,0.7,19]},{p:add(ctr,mul(d,R)),t:'底面の円周',c:KC.k,off:0,at:[0,1,17]},{p:add(A,mul(e2,R*0.95)),t:'同じ長さ',c:KC.k,off:0,at:[1,0,4]});
    T_(ph<=PI+0.01?P(l*0.5,PI):P(l*0.63,0),[[w('中心角',{c:KC.x})],[w('＝360°×'),{f:['半径 '+r_,'母線 '+m_],c:[KC.h,KC.mT]},w('＝'),w(q.x+'°',{c:KC.x})]]);}
   if(q.sf){T_(P(l*(ph<1.6?0.72:ph>PI?0.48:0.6),0),[[w('側面積')],[w('母線',B),w('×'),w('半径',G_),w('×π')],[w('＝'),w(m_,B),w('×'),w(r_,G_),w('×π＝'+nn(m_*r_)+'π'+' cm²')]]);
    if(q.sf>1){const bs=[[w('底面積')],[w(r_,G_),w('×'),w(r_,G_),w('×π')],[w('＝'+nn(r_*r_)+'π cm²')]];s.L.push({p:add(ctr,mul(e2,-R)),r:bs,lf:1});s.L.push({p:ctr,sy:27,r:[[w('表面積＝側面積＋底面積')],[w('＝'+nn(m_*r_)+'π＋'+nn(r_*r_)+'π＝'+nn(m_*r_+r_*r_)+'π cm²')]]});}}}
  if(fA&&q.nm){const N=q.nm;[[ap,N[2],[0,-1,14]],[P(l,-ph/4),N[0],[-1,0.2,14]],[P(l,ph/4),N[1],[1,0.2,14]],[ctr,N[3],[-0.6,-1,13]]].forEach(([p,t_,at])=>s.L.push({p,t:t_,off:0,at}));}}
 const ra=-Math.asin(s0)*(1-t),ca=Math.cos(ra),sa=Math.sin(ra),rx=p=>[p[0],p[1]*ca-p[2]*sa,p[1]*sa+p[2]*ca],w2=mapS(s,rx,rx),g2=gh.map(rx),gw=Math.max(0,Math.min(1,(t-0.9)/0.1)),Q=w2.T.flatMap(x=>x.p),mn=[0,1,2].map(i=>Math.min(...Q.map(p=>p[i]))),mx=[0,1,2].map(i=>Math.max(...Q.map(p=>p[i])));if(g2.length)[0,1,2].forEach(i=>{const a=g2.map(p=>p[i]);mn[i]+=(Math.min(mn[i],...a)-mn[i])*gw;mx[i]+=(Math.max(mx[i],...a)-mx[i])*gw;});const mv=mul(add(mn,mx),-0.5),r_=move(w2,mv);r_.ap=r_.L[0].p;r_.G=g2.map(p=>add(p,mv));r_.gw=gw;return r_;}
/* 切り口 */
const cp=(A,B,C)=>{const n=nrm(cross(sub(B,A),sub(C,A)));return [n,dot(n,A)];};const cV=CU.V,md=(a,b)=>lerp(cV[a],cV[b],0.5);
const CUTS={'3つの頂点を通る（正三角形）':[cV[0],cV[5],cV[2],'三角錐を1つ切り取る形。3つの辺はどれも正方形の対角線なので、切り口は正三角形。'],'辺の真ん中を通る（正六角形）':[md(0,1),md(1,2),md(2,6),'6つの面を全部切るので、切り口は六角形。'],
 '底面に平行（正方形）':[md(0,4),md(1,5),md(2,6),'底面に平行に切ると、切り口は底面と同じ形。'],'向かいあう辺を通る（長方形）':[cV[0],cV[4],cV[6],'2つの辺を通って縦に切ると、切り口は長方形。'],'台形':[cV[0],cV[2],md(4,5),'平行な2つの面を切ると、切り口の辺も平行になる。'],'ひし形':[cV[0],cV[6],md(1,5),'4つの辺の長さが等しいので、ひし形。']};
CUTS['台形']=[cV[0],cV[2],lerp(cV[5],cV[4],0.5),CUTS['台形'][3]];
const cutPair=(V,F,n,d,t)=>{const a=clip(V,F,n,d),b=clip(V,F,mul(n,-1),-d),k=0.75*t;return join(move(facesS(a.faces,a.cap),mul(n,-k)),move(facesS(b.faces,b.cap),mul(n,k)));};
/* 長さの見分け */
const tk=(a,b,c,w)=>({p:[a,b],c,w:w||4});
const rt=(o,a,b,k,c)=>{const u=mul(nrm(sub(a,o)),k),v=mul(nrm(sub(b,o)),k);return {p:[add(o,u),add(o,add(u,v)),add(o,v)],c:c||'#16181d',w:1.6};};
/* ===== 展開図の開き方を全部さがす ===== */
const CAPC='#ffb86b',CAPL='#a34700';
const adjF=F=>{const o=[];for(let a=0;a<F.length;a++)for(let b=a+1;b<F.length;b++)if(F[a].filter(i=>F[b].includes(i)).length===2)o.push([a,b]);return o;};
function rooted(F,ed,root){const o=[[root,-1]],u=new Set([root]);for(let k=0;k<o.length;k++)ed.forEach(([a,b])=>{const x=a===o[k][0]?b:b===o[k][0]?a:-1;if(x>=0&&!u.has(x)){u.add(x);o.push([x,o[k][0]]);}});return o.length===F.length?o:null;}
function trees(M){if(M.trees)return M.trees;const E=adjF(M.F),n=M.F.length-1,o=[];const rec=(i,P)=>{if(P.length===n){if(rooted(M.F,P,0))o.push(P.slice());return;}if(E.length-i<n-P.length)return;P.push(E[i]);rec(i+1,P);P.pop();rec(i+1,P);};rec(0,[]);return M.trees=o;}
const camOf=(M,r)=>{const f=M.F[r].map(i=>M.V[i]);let n=nrm(cross(sub(f[1],f[0]),sub(f[2],f[0])));if(dot(n,sub(f[0],cen(M.V)))<0)n=mul(n,-1);return n[1]<-0.8?[0,PI/2]:[Math.atan2(-n[0],n[2]),Math.asin(n[1])];};
function flat(M,tr){const {X}=netP(M.V,M.F,tr,1),R=viewer(...camOf(M,tr[0][0]));return M.F.map((f,i)=>f.map(k=>{const q=R(X[i](M.V[k]));return [q[0],-q[1]];}));}
function lapped(P){const sep=(A,B)=>{for(const Q of [A,B])for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],n=[b[1]-a[1],a[0]-b[0]],p=Z=>Z.map(z=>z[0]*n[0]+z[1]*n[1]),u=p(A),v=p(B);if(Math.max(...u)<=Math.min(...v)+1e-6||Math.max(...v)<=Math.min(...u)+1e-6)return true;}return false;};for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(!sep(P[i],P[j]))return true;return false;}
function allNets(M){const seen={},o=[];trees(M).forEach(ed=>{const dg=M.F.map((_,i)=>ed.filter(e=>e.includes(i)).length);let r=0;dg.forEach((d,i)=>{if(d>dg[r])r=i;});const tr=rooted(M.F,ed,r),P=flat(M,tr);if(lapped(P))return;const C=P.map(f=>[f.length,f.reduce((a,b)=>a+b[0],0)/f.length,f.reduce((a,b)=>a+b[1],0)/f.length]),V=P.flat(),D=[];for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)D.push(Math.hypot(V[i][0]-V[j][0],V[i][1]-V[j][1]).toFixed(2));const E=[];for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++)E.push([C[i][0],C[j][0]].sort().join('')+Math.hypot(C[i][1]-C[j][1],C[i][2]-C[j][2]).toFixed(2));const k=D.sort().join()+E.sort().join();if(seen[k])return;seen[k]=1;o.push({tr,P,dg:Math.max(...dg)});});return o.sort((a,b)=>b.dg-a.dg);}
const NB={'立方体':boxV(1.7,1.7,1.7),'直方体':BX,'三角柱':NETS['三角柱'].M,'正四角錐':NETS['正四角錐'].M,'三角錐':pyrV(ngon(3,1.05,PI/2),2.1),'正四面体':pyrV(ngon(3,1.25,PI/2),1.25*Math.SQRT2),'正八面体':NETS['正八面体'].M,'正方形を折った三角錐':NETS['正方形を折った三角錐'].M};
const NC={};const netsOf=k=>{if(NC[k])return NC[k];if(k==='直方体')return NC[k]=netsOf('立方体').map(n=>({tr:n.tr,P:flat(BX,n.tr),dg:n.dg}));let a=allNets(NB[k]);if(k==='正方形を折った三角錐'){const q=a.findIndex(n=>n.tr[0][0]===3&&n.dg===3);if(q>0)a.unshift(...a.splice(q,1));}return NC[k]=a;};
/* 展開図のまま・組み立てた形のまま、辺・頂点・面を選ぶ。mode＝e 辺／v 頂点／f 面。sel＝辺の id・頂点の番号・面の番号 */
const KN='アイウエオカキクケコ';
function netT(M,tr,t,mode,sel,all){const {V,F}=M,{X,hinge}=netP(V,F,tr,t),s=S0(),pr={},cs=['#d4380d','#0a66ff','#0b8a57','#a15c00','#7a3cc2','#c2185b','#00798c'];const P=F.map((f,i)=>f.map(j=>X[i](V[j]))),fl=P.flat(),mn=[0,1,2].map(i=>Math.min(...fl.map(p=>p[i]))),mx=[0,1,2].map(i=>Math.max(...fl.map(p=>p[i]))),c0=mul(add(mn,mx),-0.5);
 P.forEach((q,i)=>P[i]=q.map(p=>add(p,c0)));const N=F.map(f=>nrm(cross(sub(V[f[1]],V[f[0]]),sub(V[f[2]],V[f[0]])))),pa=j=>Math.abs(dot(N[sel],N[j]))>1-1e-6,pe=j=>Math.abs(dot(N[sel],N[j]))<1e-6,H={e:[],v:[]};let par=[],per=[];
 F.forEach((f,i)=>{let c;if(mode==='f'&&sel!=null){if(i===sel)c='#ffd36b';else if(pa(i)){c='#8fb8ff';par.push(i);}else if(pe(i)){c='#d3efdf';per.push(i);}}s.T.push(...poly3(P[i],c).map(q=>({...q,f:i})));
  f.forEach((a,j)=>{const b=f[(j+1)%f.length],id=a<b?a+'_'+b:b+'_'+a,e=[P[i][j],P[i][(j+1)%f.length]];(pr[id]=pr[id]||[]).push(e);H.e.push({id,p:e});H.v.push({i:a,p:P[i][j]});});});
 const ids=Object.keys(pr).filter(k=>!hinge[k]);Object.keys(pr).forEach(id=>{const h=hinge[id],k=ids.indexOf(id),on=mode==='e'&&(sel===id||(all&&!h)),c=on?(all?cs[k%7]:'#d4380d'):undefined;(h?pr[id].slice(0,1):pr[id]).forEach(p=>s.E.push({p,c,w:on?5:h?1.5:1.9,top:on&&t>0.98?1:0}));});
 {const u=[];if(!all)H.v.forEach(q=>{if(!u.some(p=>len(sub(p,q.p))<1e-3))u.push(q.p);});u.forEach(p=>s.D.push({p,c:'#16181d',r:4}));}
 let vn=0;if(mode==='v'&&sel!=null){const u=[];H.v.forEach(q=>{if(q.i===sel&&!u.some(p=>len(sub(p,q.p))<1e-3))u.push(q.p);});vn=u.length;u.forEach(p=>s.D.push({p,c:'#d4380d',r:8}));}
 if(mode==='f'){const R=viewer(cam.y,cam.p),mid=cen(P.flat());F.forEach((f,i)=>{const c=cen(P[i]);let n=nrm(cross(sub(P[i][1],P[i][0]),sub(P[i][2],P[i][0])));if(t<0.98){if(dot(n,sub(c,mid))<0)n=mul(n,-1);if(R(n)[2]<0.12)return;}s.L.push({p:c,t:KN[i],off:0});});}
 s.size=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]);s.H=H;s.info={hinge:mode==='e'&&sel!=null&&!!hinge[sel],vn,par,per};return s;}
/* ===== どんな立体でも平面で切る（外側にふくらんだ立体） ===== */
const solP=(M)=>{const K=polyS(M.V,M.F).E.map(e=>e.p);return {M,F:M.F.map(f=>f.map(i=>M.V[i])),K,B:[]};};
function solR(R0,R1,y0,y1){const n=72,at=(r,y,i)=>[r*Math.sin(2*PI*i/n),y,r*Math.cos(2*PI*i/n)],F=[],K=[],B=[],nn=i=>nrm([Math.sin(2*PI*(i+0.5)/n)*(y1-y0),R0-R1,Math.cos(2*PI*(i+0.5)/n)*(y1-y0)]);[[R0,y0],[R1,y1]].forEach(([r,y])=>{if(r<1e-6)return;const P=[...Array(n).keys()].map(i=>at(r,y,i));F.push(P);K.push(P.concat([P[0]]));});
 for(let i=0;i<n;i++){F.push(R1<1e-6?[at(R0,y0,i),at(R0,y0,i+1),[0,y1,0]]:[at(R0,y0,i),at(R0,y0,i+1),at(R1,y1,i+1),at(R1,y1,i)]);B.push({p:[at(R0,y0,i),at(R1,y1,i)],n1:nn(i-1),n2:nn(i)});}return {F,K,B,R0,R1,y0,y1};}
function solS(R){const n=40,m=20,P=(i,j)=>{const a=-PI/2+PI*j/m,b=2*PI*i/n;return [R*Math.cos(a)*Math.sin(b),R*Math.sin(a),R*Math.cos(a)*Math.cos(b)];},F=[];for(let j=0;j<m;j++)for(let i=0;i<n;i++)F.push(j===0?[P(0,0),P(i+1,1),P(i,1)]:j===m-1?[P(i,j),P(i+1,j),P(0,m)]:[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)]);return {F,K:[],B:[],nf:p=>nrm(p),R};}
function part(S,n,d){const s=S0(),cap=[],g=p=>dot(n,p)-d,hit=(p,q)=>lerp(p,q,g(p)/(g(p)-g(q))),sg_=(p,q)=>{const a=g(p),b=g(q);if(a>1e-9&&b>1e-9)return null;return [a>1e-9?hit(p,q):p,b>1e-9?hit(p,q):q];};
 S.F.forEach(P=>{const R=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],a=g(p),b=g(q);if(a<=1e-9)R.push(p);if(Math.abs(a)<=1e-9)cap.push(p);if((a<-1e-9&&b>1e-9)||(a>1e-9&&b<-1e-9)){const x=hit(p,q);R.push(x);cap.push(x);}});if(R.length>=3)s.T.push(...poly3(R).map(t=>S.nf?{...t,n:t.p.map(S.nf)}:t));});
 S.K.forEach(P=>{for(let i=0;i+1<P.length;i++){const q=sg_(P[i],P[i+1]);if(q&&len(sub(q[0],q[1]))>1e-6)s.E.push({p:q});}});S.B.forEach(b=>{const q=sg_(...b.p);if(q&&len(sub(q[0],q[1]))>1e-6)s.B.push({...b,p:q});});
 const u=[];cap.forEach(p=>{if(!u.some(q=>len(sub(p,q))<1e-5))u.push(p);});if(u.length<3)return {s,cap:null};const c=cen(u),e=nrm(sub(u[0],c)),w=cross(n,e);u.sort((a,b)=>Math.atan2(dot(sub(a,c),w),dot(sub(a,c),e))-Math.atan2(dot(sub(b,c),w),dot(sub(b,c),e)));
 s.T.push(...poly3(u,CAPC));s.E.push({p:u.concat([u[0]]),c:CAPL,w:2.6});return {s,cap:u};}
const whole=S=>{const s=S0();S.F.forEach(P=>s.T.push(...poly3(P).map(t=>S.nf?{...t,n:t.p.map(S.nf)}:t)));S.K.forEach(p=>s.E.push({p}));s.B=S.B;return s;};
function cutBy(S,n,d,t){const a=part(S,n,d),b=part(S,mul(n,-1),-d);if(!a.cap||!b.cap||!a.s.T.length||!b.s.T.length)return null;const k=0.7*t,r=join(move(a.s,mul(n,-k)),move(b.s,mul(n,k)));r.cap=a.cap;return r;}
/* 切り口の形の名前 */
function capName(S,P,n){const c=cen(P);if(S.R)return '切り口は円。球は、どこを切っても円になる。';
 if(S.R0){const up=Math.abs(n[1]),fl=P.filter(p=>Math.abs(p[1]-S.y0)<1e-4||(S.R1>0&&Math.abs(p[1]-S.y1)<1e-4)).length;if(up>0.9995)return '底面に平行に切ると、切り口は円。';if(S.R1>0)return up<0.02?'底面に垂直に切ると、切り口は長方形。':fl?'側面と底面を切るので、切り口は曲線と直線でかこまれた形。':'ななめに切ると、切り口は円をのばした形（だ円）。';const ap=Math.abs(dot(n,sub([0,S.y1,0],c)))<0.03;return ap?'頂点を通って切ると、切り口は二等辺三角形。':fl?'側面と底面を切るので、切り口は曲線と直線でかこまれた形。':'ななめに切ると、切り口は円をのばした形（だ円）。';}
 const Q=P.filter((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length];return len(cross(nrm(sub(p,a)),nrm(sub(b,p))))>1e-3;}),m=Q.length,L=Q.map((p,i)=>len(sub(Q[(i+1)%m],p))),eq=(a,b)=>Math.abs(a-b)<0.03*Math.max(a,b),D=Q.map((p,i)=>nrm(sub(Q[(i+1)%m],p))),all=L.every(x=>eq(x,L[0])),ra=i=>Math.abs(dot(D[i],D[(i+1)%m]))<0.02,pa=(i,j)=>len(cross(D[i],D[j]))<0.02;let k;
 if(m===3)k=all?'正三角形':(eq(L[0],L[1])||eq(L[1],L[2])||eq(L[2],L[0]))?'二等辺三角形':'三角形';else if(m===4){const a=pa(0,2),b=pa(1,3);k=a&&b?(ra(0)?(all?'正方形':'長方形'):all?'ひし形':'平行四辺形'):a||b?'台形':'四角形';}else k=(m===6&&all&&D.every((_,i)=>Math.abs(dot(D[i],D[(i+1)%6])-0.5)<0.03)?'正':'')+'〇一二三四五六七八九'[m]+'角形';
 return `切り口は<b class="o">${k}</b>。平面が通る面の数（${m}）だけ、辺ができる。`;}
const FREE={'立方体':solP(CU),'直方体':solP(BX),'三角柱':solP(prismV(ngon(3,1.35,PI/2),2.1)),'正四角錐':solP(pyrV([[-1.25,1.25],[1.25,1.25],[1.25,-1.25],[-1.25,-1.25]],2.4)),'三角錐':solP(pyrV(ngon(3,1.5,PI/2),2.3)),'円柱':solR(1.15,1.15,-1.25,1.25),'円錐':solR(1.35,0,-1.3,1.4),'球':solS(1.5)};
const cand=M=>M.V.concat(polyS(M.V,M.F).E.map(e=>lerp(e.p[0],e.p[1],0.5)));
/* ===== ひも（多面体）：面の並びを順に平らにのばして、まっすぐ引ける中でいちばん短いもの ===== */
function inFace(M,f,p){const P=M.F[f].map(i=>M.V[i]),n=nrm(cross(sub(P[1],P[0]),sub(P[2],P[0])));if(Math.abs(dot(n,sub(p,P[0])))>1e-4)return false;let sg_=0;for(let i=0;i<P.length;i++){const k=dot(cross(sub(P[(i+1)%P.length],P[i]),sub(p,P[i])),n);if(Math.abs(k)<1e-4)continue;if(sg_&&(k>0)!==(sg_>0))return false;sg_=k;}return true;}
function geo(M,a,b,fo){const {V,F}=M;let best=null;const A2=(p,q)=>[p[0]+q[0],p[1]+q[1]],near=(P,q)=>Math.hypot(P[0]-q[0],P[1]-q[1]);
 const mk=(i,j,pi,pj,side)=>{const L=len(sub(V[j],V[i])),u=mul(sub(V[j],V[i]),1/L),U=[(pj[0]-pi[0])/L,(pj[1]-pi[1])/L],N=[-U[1]*side,U[0]*side];return p=>{const w=sub(p,V[i]),x=dot(w,u),y=len(sub(w,mul(u,x)));return [pi[0]+U[0]*x+N[0]*y,pi[1]+U[1]*x+N[1]*y];};};
 F.forEach((f0,s0)=>{if(!inFace(M,s0,a)||(fo&&fo[0]!==s0))return;const pl0=mk(f0[0],f0[1],[0,0],[len(sub(V[f0[1]],V[f0[0]])),0],1),a2=pl0(a);
  const rec=(f,pl,seq,por)=>{if(inFace(M,f,b)&&(!fo||seq.length===fo.length)){const b2=pl(b),l=near(a2,b2);if(!best||l<best.l-1e-6){let ok=true,pr=-1e-6;const X=[];for(const [i,j,p,q] of por){const d=[b2[0]-a2[0],b2[1]-a2[1]],e=[q[0]-p[0],q[1]-p[1]],dt=d[0]*e[1]-d[1]*e[0];if(Math.abs(dt)<1e-9){ok=false;break;}const w=[p[0]-a2[0],p[1]-a2[1]],t=(w[0]*e[1]-w[1]*e[0])/dt,u=(w[0]*d[1]-w[1]*d[0])/dt;if(u<-1e-6||u>1+1e-6||t<pr-1e-6||t>1+1e-6){ok=false;break;}pr=t;X.push(lerp(V[i],V[j],u));}if(ok)best={l,seq:seq.slice(),pts:[a,...X,b]};}}
   if(seq.length>=5)return;const P=F[f];P.forEach((i,k)=>{const j=P[(k+1)%P.length],g=F.findIndex((h,q)=>q!==f&&h.includes(i)&&h.includes(j));if(g<0||seq.includes(g)||(fo&&fo[seq.length]!==g))return;const p=pl(V[i]),q=pl(V[j]),c=pl(cen(P.map(z=>V[z]))),side=((q[0]-p[0])*(c[1]-p[1])-(q[1]-p[1])*(c[0]-p[0]))>0?-1:1;rec(g,mk(i,j,p,q,side),seq.concat(g),por.concat([[i,j,p,q]]));});};rec(s0,pl0,[s0],[]);});return best;}
function treeFor(M,seq){const need=[];for(let i=0;i+1<seq.length;i++)need.push([seq[i],seq[i+1]]);const T=trees(M).filter(ed=>need.every(([a,b])=>ed.some(e=>e.includes(a)&&e.includes(b)))),r=seq[seq.length>>1];for(const ed of T){const tr=rooted(M.F,ed,r);if(!lapped(flat(M,tr)))return tr;}return rooted(M.F,T[0],r);}
const HB={'直方体':BX,'立方体':boxV(2.1,2.1,2.1),'三角柱':prismV(ngon(3,1.3,PI/2),2.2),'正四角錐':pyrV([[-1.2,1.2],[1.2,1.2],[1.2,-1.2],[-1.2,-1.2]],2.2),'円柱':'cyl','円錐':'cone'};
const CN={R:0.9,l:2.7},CY={R:0.8,h:1.9};
/* ===== 過去問の図：立体・点・見る面・通る線を1つのデータで書く ===== */
const pris=(B,h,k)=>{const n=B.length,cx_=B.reduce((a,b)=>a+b[0],0)/n,cz=B.reduce((a,b)=>a+b[1],0)/n;return prismV(B.map(b=>[(b[0]-cx_)*k,(b[1]-cz)*k]),h*k);};/* 上＝n番から */
const KK={
 '2017年 三角錐':(()=>{const k=0.24,M={V:[[-3,-6,3],[-3,-6,-3],[3,-6,-3],[-3,6,-3]].map(p=>mul(p,k)),F:[[0,1,2],[0,1,3],[1,2,3],[0,2,3]]},V=M.V;return {M,N:['A','B','C','D'],p:{E:lerp(V[0],V[2],0.5),F:lerp(V[1],V[3],0.5)},tri:['E','B','F'],hi:[0,2],tt:'（イ）は、線分EF の長さを求める問題。線分EF は、直角三角形 BEF の斜辺になる。',ti:'（イ）線分EF の長さ',th:'三角錐 ABCD。AB＝BC＝6cm、角ABC＝90°、BD＝12cm は底面に垂直。E は AC、F は BD の真ん中。'};})(),
 '2019年 三角柱':(()=>{const M=pris([[3,0],[0,0],[0,-4]],2,0.68),V=M.V;return {M,N:['D','E','F','A','B','C'],p:{G:lerp(V[1],V[2],0.5)},tri:['D','B','G'],tt:'（イ）は、三角形 DBG の面積を求める問題。',ti:'（イ）三角形DBG の面積',pa:['B','C'],fs:[[1,2],[0,1,2],[0,2]],ts:'（ウ）は、点B から辺EF、辺DF と交わって点C まで引いた、いちばん短い線の長さを求める問題。展開図にすると、まっすぐな線になる。',th:'三角柱 ABC-DEF。角ABC＝90°、AB＝3cm、BC＝4cm、AD＝2cm。G は EF の真ん中。'};})(),
 '2022年 四角柱':(()=>{const M=pris([[0,-4],[4,-1],[4,0],[0,0]].map(p=>[p[0],p[1]]),1,0.72),V=M.V;return {M,N:['E','F','G','H','A','B','C','D'],p:{I:lerp(V[6],V[7],0.7)},tri:['B','D','G'],tt:'（イ）は、三角形 BDG の面積を求める問題。',ti:'（イ）三角形BDG の面積',pa:['A','I'],fs:[[0,1],[0,1,2,3],[2,3]],ts:'（ウ）は、点A から辺EF、辺GH と交わって点I まで引いた、いちばん短い線の長さを求める問題。展開図にすると、まっすぐな線になる。',th:'四角柱 ABCD-EFGH。底面は台形で、AB＝5cm、AD＝4cm、BC＝1cm。AE＝1cm。CI：ID＝7：3。'};})(),
 '2023年 円錐':{cone:{R:1.24,l:3.1},tt:'（イ）は、線分DE の長さを求める問題。線分DE は、円錐の中を通る。',ti:'（イ）線分DE の長さ',ts:'（ウ）は、点E から線分BC と交わって点F まで、側面に引いた、いちばん短い線の長さを求める問題。側面を展開図にすると、まっすぐな線になる。',th:'円錐。底面の直径 AB＝8cm、母線 AC＝10cm、角AOE＝60°。D は BC、F は AC の真ん中。'},
 '2025年 三角柱':(()=>{const M=pris([[-5,0],[0,12],[5,0]].reverse(),18,0.135),V=M.V;/* 下＝F,E,D 上＝C,B,A */return {M,N:['F','E','D','C','B','A'],p:{G:lerp(V[4],V[1],8/9),H:lerp(V[4],V[1],0.5)},tri:['D','F','H'],foot:'G',tt:'（イ）は、点G から平面 DFH に引いた垂線 GI の長さを求める問題。',ti:'（イ）垂線GI の長さ',th:'三角柱 ABC-DEF。AB＝BC＝13cm、AC＝10cm、AD＝18cm。BG：GE＝8：1、H は BE の真ん中。'};})()
};
function kakoB(v){const md=st.kk||'',lab=(s,p,t,c)=>{s.L.push({p,t,c:c||'#16181d',off:16});s.D.push({p,c:c||'#16181d',r:4.5});};st.face=null;
 if(v.cone){const K=v.cone,z=coneNet(0,K),ap=z.ap,al=Math.asin(K.R/K.l),P=(a,L)=>add(ap,[L*Math.sin(al)*Math.sin(a),-L*Math.cos(al),L*Math.sin(al)*Math.cos(a)]),Q={A:P(-PI/2,K.l),B:P(PI/2,K.l),C:ap,D:P(PI/2,K.l/2),E:P(-PI/6,K.l),F:P(-PI/2,K.l/2)};if(md==='p'){if(!st.h)st.h={m:'s',a:Q.E,b:Q.F,da:300*PI/180,cn:K};const s=himB('cone');st.txt=v.ts;const n=s.D.length;s.L.push({p:s.D[n-2].p,t:'E',off:17},{p:s.D[n-1].p,t:'F',off:17});if(st.t<0.01)s.L.push({p:ap,t:'C',off:14});return s;}
  const s=polyS([],[]);Object.assign(s,join(revS(pg([[0,-1],[1,-1],[0,1]]),2*PI)));const h=K.l*Math.cos(al),s2=revS(pg([[0,ap[1]-h],[K.R,ap[1]-h],[0,ap[1]]]),2*PI),w=move(s2,[0,0,ap[2]]);w.L=[];w.D=[];const O=[0,ap[1]-h,ap[2]];w.E.push({p:[Q.A,Q.B],w:1.3,dash:1},{p:[O,Q.E],w:1.3,dash:1});lab(w,O,'O');Object.entries(Q).forEach(([t,p])=>lab(w,p,t));if(md==='t'){w.E.push({p:[Q.D,Q.E],c:colN,w:3.4,dash:1});st.txt=v.tt;}else st.txt=v.th;return w;}
 const M=v.M,A={...v.p};v.N.forEach((n,i)=>A[n]=M.V[i]);
 if(md==='p'){if(!st.h){const has=(f,q)=>q.every(i=>f.includes(i)),fo=v.fs.map(q=>q.length>2?M.F.findIndex(f=>f.length===q.length&&has(f,q)):M.F.findIndex((f,i)=>i>1&&has(f,q)));st.h={m:'s',a:A[v.pa[0]],b:A[v.pa[1]],g:geo(M,A[v.pa[0]],A[v.pa[1]],fo)};}const s=himB(M),n=s.D.length;st.txt=v.ts;if(n>1)s.L.push({p:s.D[n-2].p,t:v.pa[0],off:17},{p:s.D[n-1].p,t:v.pa[1],off:17});return s;}
 const s=polyS(M.V,M.F,{names:v.N});Object.entries(v.p).forEach(([t,p])=>lab(s,p,t,CAPL));st.txt=v.th;
 if(md==='t'){const t=v.tri.map(q=>A[q]);s.T.forEach(q=>q.al=0.32);s.T.push({p:t,n:null,c:CAPC,nohide:1,al:0.85});t.forEach((p,i)=>s.E.push({p:[p,t[(i+1)%3]],c:v.hi&&!(v.hi.includes(i)&&v.hi.includes((i+1)%3))?CAPL:v.hi?colN:CAPL,w:v.hi?3.2:2.6}));if(v.foot){const n=nrm(cross(sub(t[1],t[0]),sub(t[2],t[0]))),g=A[v.foot],I=sub(g,mul(n,dot(n,sub(g,t[0]))));s.E.push({p:[g,I],c:colN,w:3.2},rt(I,g,t[2],0.16));lab(s,I,'I',colN);}if(v.hi)s.E.push(rt(A.B,A.E,A.F,0.2));st.txt=v.tt;st.face=t;}
 return s;}
/* ===== くりぬき ===== */
const pol=(M,o)=>polyS(M.V,M.F,o),OC='#ffc98a';
const HOLE={
 '円柱の穴':{o:()=>revS(REV['軸からはなれた長方形 → 穴のあいた円柱'][0],2*PI),i:()=>revS(pg([[0,-1.2],[0.6,-1.2],[0.6,1.2],[0,1.2]]),2*PI,{c:OC}),t:'体積＝大きい円柱 −<b class="o"> 小さい円柱</b>',u:'表面積には、穴の側面もたす。上下の面は、穴の円の分をひく。'},
 '四角い穴':{o:()=>holeBox(),i:()=>pol(boxV(1.3,2,1.3),{c:OC}),t:'体積＝大きい直方体 −<b class="o"> 小さい直方体</b>',u:'表面積には、穴の4つの面もたす。上下の面は、穴の正方形の分をひく。'},
 '円錐をくりぬいた円柱':{o:()=>revS(REV['へこみのある形 → 円錐をくりぬいた円柱'][0],2*PI),i:()=>revS(pg([[0,-0.8],[1.3,1.3],[0,1.3]]),2*PI,{c:OC}),t:'体積＝円柱 −<b class="o"> 円錐</b>',u:'表面積は、円柱の底面1つと側面に、円錐の側面をたす。'},
 '半球をくりぬいた円柱':{o:()=>revS([seg([0,-1.4],[1.4,-1.4]),seg([1.4,-1.4],[1.4,0.9]),seg([1.4,0.9],[1.1,0.9])].concat(arcSeg(0,0.9,1.1,0,-PI/2,14)).concat([seg([0,-0.2],[0,-1.4])]),2*PI),i:()=>revS([seg([0,0.9],[0,-0.2])].concat(arcSeg(0,0.9,1.1,-PI/2,0,14)).concat([seg([1.1,0.9],[0,0.9])]),2*PI,{c:OC}),t:'体積＝円柱 −<b class="o"> 半球</b>',u:'表面積には、くりぬいてできた半球の面もたす。'},
 '段のある立体':{o:()=>{const M=prismV([[-1.3,1.1],[1.3,1.1],[1.3,0],[0,0],[0,-1.1],[-1.3,-1.1]],1.8);return polyS(M.V.map(v=>[v[0],v[2],v[1]]),M.F);},i:()=>{const M=boxV(1.3,1.1,1.8);return move(pol(M,{c:OC}),[0.65,-0.55,0]);},dir:[1,0,0],t:'体積＝大きい直方体 −<b class="o"> 小さい直方体</b>',u:'表面積は、切り取る前の直方体と同じになる。'}};
/* ===== 一覧 ===== */
const C=[
{n:'立体を回す',use:'立体の名前・面や辺の数（空間図形①の (4)(5)、中2の復習の (4)）',items:Object.fromEntries([['三角柱',()=>polyS(...Object.values(prismV(ngon(3,1.25,PI/2),2.2)))],['直方体',()=>polyS(BX.V,BX.F)],['六角柱',()=>polyS(...Object.values(prismV(ngon(6,1.25),2)))],['円柱',()=>revS(PRO.cyl,2*PI)],['三角錐',()=>polyS(...Object.values(pyrV(ngon(3,1.4,PI/2),2.4)))],['四角錐',()=>polyS(...Object.values(pyrV([[-1.2,1.2],[1.2,1.2],[1.2,-1.2],[-1.2,-1.2]],2.4)))],['五角柱',()=>polyS(...Object.values(prismV(ngon(5,1.25,PI/2),2.1)))],['五角錐',()=>polyS(...Object.values(pyrV(ngon(5,1.35,PI/2),2.4)))],['六角錐',()=>polyS(...Object.values(pyrV(ngon(6,1.35),2.4)))],['円錐',()=>revS(REV['直角三角形 → 円錐'][0],2*PI)],['球',()=>{const s=revS(half(1.5),2*PI);const q=[];for(let i=0;i<=72;i++)q.push([1.5*Math.cos(2*PI*i/72),0,1.5*Math.sin(2*PI*i/72)]);s.E.push({p:q,w:1.3});return s;}],['正四面体',()=>regS(4)],['正六面体',()=>regS(6)],['正八面体',()=>regS(8)],['正十二面体',()=>regS(12)],['正二十面体',()=>regS(20)],['正五角形12・正六角形20 の立体',cutS(20,1/3)],['正方形6・正六角形8 の立体',cutS(8,1/3)],['正三角形4・正六角形4 の立体',cutS(4,1/3)],['正方形6・正三角形8 の立体',cutS(6,0.5)],['正八角形6・正三角形8 の立体',cutS(6,1-Math.SQRT1_2)]]),
 cap:k=>({'正四面体':'面は正三角形が4つ。1つの頂点に3つ集まる。辺 6・頂点 4','正六面体':'面は正方形が6つ。1つの頂点に3つ集まる。辺 12・頂点 8','正八面体':'面は正三角形が8つ。1つの頂点に4つ集まる。辺 12・頂点 6','正十二面体':'面は正五角形が12。1つの頂点に3つ集まる。辺 30・頂点 20','正二十面体':'面は正三角形が20。1つの頂点に5つ集まる。辺 30・頂点 12'}[k]||'裏に回った線は点線になる。')},
{n:'位置関係',use:'平行・垂直・ねじれの位置（中1 空間図形①）',items:RELS,rel:1},
{n:'投影図',use:'投影図から立体を選ぶ（空間図形①の (4)、中2の復習の B(6)）',proj:1,items:{'円錐':()=>revS(REV['直角三角形 → 円錐'][0],2*PI),'円柱':()=>revS(PRO.cyl,2*PI),'四角錐':()=>polyS(...Object.values(pyrV([[-1.2,1.2],[1.2,1.2],[1.2,-1.2],[-1.2,-1.2]],2.4))),'三角柱（立てる）':()=>polyS(...Object.values(prismV(ngon(3,1.3,PI/2),2.2))),'三角柱（寝かせる）':()=>{const M=prismV(ngon(3,1.3,PI/2),2.4);return polyS(M.V.map(v=>[v[1],v[2]+0.3,v[0]]),M.F);},'三角錐（立てる）':()=>polyS(...Object.values(pyrV(ngon(3,1.3,PI/2),2.3))),'三角柱（横向き）':()=>{const M=prismV(ngon(3,1.3,PI/2),2.4);return polyS(M.V.map(v=>[v[0],v[2]-0.3,-v[1]]),M.F);},'円柱（横向き）':()=>{const t=p=>[p[0],p[2],-p[1]];return mapS(revS(PRO.cyl,2*PI),t,t);},'直方体':()=>polyS(BX.V,BX.F),'球':()=>revS(half(1.4),2*PI),'穴のあいた円柱':()=>revS(REV['軸からはなれた長方形 → 穴のあいた円柱'][0],2*PI)}},
{n:'展開図',use:'展開図から立体・重なる辺と頂点・平行な面・表面積・側面のおうぎ形（中1 空間図形①②③）',net:1,items:{'立方体':1,'直方体':1,'三角柱':1,'正四角錐':1,'三角錐':1,'正四面体':1,'正八面体':1,'正方形を折った三角錐':1,'円柱':'cyl','円錐':'cone'}},
{n:'回転体',use:'回転させてできる立体（空間図形①の (7)、④、入試パターン25）',rev:1,items:REV},
{n:'面を動かす',use:'面を垂直に動かしてできる立体（空間図形①の B(7)）',ext:1,items:{'円 → 円柱':'c','三角形 → 三角柱':ngon(3,1.3,PI/2),'長方形 → 直方体':[[-1.3,0.85],[1.3,0.85],[1.3,-0.85],[-1.3,-0.85]],'L字の形 → 六角柱':[[-1.2,1.1],[1.2,1.1],[1.2,0.1],[-0.1,0.1],[-0.1,-1.1],[-1.2,-1.1]]}},
{n:'切り口',use:'平面で切った立体（中1 空間図形①④）',cut:1,alt:['決まった切り方','自由に切る'],items:{...CUTS,'円柱を斜めに切る':'ob','円錐を底面に平行に切る':'cone','角の三角錐を除く':'cor','球の4分の1を切り取る':'sph'},items2:FREE},
{n:'穴・くりぬき',use:'穴のあいた立体・くりぬいた立体の体積と表面積（中1 空間図形④）',hole:1,items:HOLE},
{n:'長さを見分ける',use:'高さと母線・中の直角三角形（空間図形③の C(6)(7)、入試パターン25、中3 三平方の定理の空間図形）',tri:1,items:{'円錐':'cone','正四角錐（高さ）':'pyh','正四角錐（側面の高さ）':'pys','直方体の対角線':'box'}},
{n:'過去問の図',use:'神奈川県公立入試 数学 問6（図は、問題の条件から作り直したもの）',kako:1,items:KK},
{n:'最短の線',use:'展開図にすると線がまっすぐになること＝中1／長さを計算する＝中3 三平方の定理（ひもをかける問題）',him:1,items:HB},
{n:'問題の立体',use:'問題の長さと頂点の名前で作る（入試パターン4・25・23）',pm:1,items:{}},
{n:'錐は柱の3分の1',use:'錐の体積に 1/3 をかける理由（空間図形③の (7)）',third:1,items:{'立方体を3つの四角錐に':1}}
];
function holeBox(){const a=1.4,b=0.65,h=1,s=S0(),O=[[-a,a],[a,a],[a,-a],[-a,-a]],I=O.map(p=>[p[0]*b/a,p[1]*b/a]);for(let i=0;i<4;i++){const j=(i+1)%4,q=(p,y)=>[p[0],y,p[1]];[h,-h].forEach(y=>s.T.push(...poly3([q(O[i],y),q(O[j],y),q(I[j],y),q(I[i],y)])));[O,I].forEach(P=>{s.T.push(...poly3([q(P[i],-h),q(P[j],-h),q(P[j],h),q(P[i],h)]));s.E.push({p:[q(P[i],h),q(P[j],h)]},{p:[q(P[i],-h),q(P[j],-h)]},{p:[q(P[i],-h),q(P[i],h)]});});}return s;}

/* ===== 絵のボタン ===== */
const sv=(x,f)=>`<svg viewBox="0 0 28 28" fill="${f||'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${x}</svg>`;
const box_='M4 10l6-5h14v12l-6 6H4zM4 10h14v13M18 10l6-5';
const IC={mitori:sv(`<path d="${box_}"/>`),front:sv('<path d="M4 9h15v14H4z" fill="currentColor" fill-opacity=".35"/><path d="M4 9l5-5h15v14l-5 5M19 9l5-5"/>'),side:sv('<path d="M19 9l5-5v14l-5 5z" fill="currentColor" fill-opacity=".35"/><path d="M4 9h15v14H4zM4 9l5-5h15"/>'),top:sv('<path d="M4 9l5-5h15l-5 5z" fill="currentColor" fill-opacity=".35"/><path d="M4 9h15v14H4zM19 23l5-5V4"/>'),
 para:sv('<path d="M5 21L15 5M13 23L23 7" stroke-width="3"/>'),perp:sv('<path d="M14 4v19M4 23h20" stroke-width="3"/><path d="M14 17h6v6"/>'),skew:sv('<path d="M4 20L24 13" stroke-width="3"/><path d="M12 3v10M12 20v5" stroke-width="3"/>'),edge:sv('<path d="M5 22L23 6" stroke-width="3.4"/><circle cx="5" cy="22" r="2.4" fill="currentColor"/><circle cx="23" cy="6" r="2.4" fill="currentColor"/>'),face:sv('<path d="M3 20l6-11h16l-6 11z" fill="currentColor" fill-opacity=".45"/>'),
 vert:sv('<path d="M14 14L4 24M14 14l10 10M14 14V3"/><circle cx="14" cy="14" r="4.4" fill="currentColor"/>'),parf:sv('<path d="M3 13l6-7h16l-6 7zM3 23l6-7h16l-6 7z" fill="currentColor" fill-opacity=".4"/>'),perf:sv('<path d="M3 24l6-7h16l-6 7z"/><path d="M11 21V7l6-5v14z" fill="currentColor" fill-opacity=".4"/>'),turn:sv('<path d="M5 14a9 5 0 0118 0 9 5 0 01-12 4.6M11 14l-.6 5 5 .6"/>'),
 play:sv('<path d="M9 5l14 9-14 9z" fill="currentColor"/>'),back:sv('<path d="M8 6L3 11l5 5M3 11h14a7 7 0 010 14h-5"/>'),open:sv('<path d="M10 10h8v8h-8zM10 10V3h8v7M10 18v7h8v-7M10 10H3v8h7M18 10h7v8h-7"/>'),fold:sv(`<path d="${box_}"/>`),pair:sv('<path d="M5 6v16M23 6v16" stroke-width="4"/><path d="M10 14h8M15 11l3 3-3 3"/>'),pal:sv('<path d="M5 5v18" stroke="#d4380d" stroke-width="4"/><path d="M14 5v18" stroke="#0a66ff" stroke-width="4"/><path d="M23 5v18" stroke="#0b8a57" stroke-width="4"/>'),
 knife:sv('<path d="M4 24L20 5c3 3 3 8-2 11l-4 3z" fill="currentColor" fill-opacity=".3"/><path d="M4 24l4-5"/>'),pts:sv('<path d="M5 21L23 17 13 5z" fill="currentColor" fill-opacity=".25"/><circle cx="5" cy="21" r="2.6" fill="currentColor"/><circle cx="23" cy="17" r="2.6" fill="currentColor"/><circle cx="13" cy="5" r="2.6" fill="currentColor"/>'),apart:sv('<path d="M5 9l9-5 9 5-9 4zM5 19l9-4 9 4-9 5z"/>'),
 surf:sv(`<path d="${box_}" opacity=".45"/><path d="M4 23L18 14 24 5" stroke-width="3"/>`),thru:sv(`<path d="${box_}" opacity=".45"/><path d="M4 23L24 5" stroke-width="3" stroke-dasharray="4 4"/>`),loop:sv('<ellipse cx="14" cy="6" rx="8" ry="3"/><path d="M6 6v16c0 4 16 4 16 0V6"/><path d="M6 19c4 4 13 0 16-9" stroke-width="3"/>'),lock:sv('<path d="M6 13h16v11H6z"/><path d="M9 13V9a5 5 0 0110 0v4"/>'),eye:sv('<path d="M2 14c6-9 18-9 24 0-6 9-18 9-24 0z"/><circle cx="14" cy="14" r="3.6" fill="currentColor"/>'),tip:sv('<path d="M3 24h22M6 20V5h7v15z"/><path d="M17 8a9 9 0 016 9M23 17l-3-3M23 17l3-4"/>'),pull:sv('<path d="M4 14v10h20V14M10 14v5h8v-5"/><path d="M14 13V3M10 7l4-4 4 4"/>'),halfc:sv('<path d="M4 7a10 4 0 0120 0v14a10 4 0 01-20 0z"/><path d="M14 11v14" stroke-width="3"/>')};
/* ===== 今の図を作る ===== */
let ci=0,ck='',ALT={},LIM=null;const IT=()=>{const c=C[ci];return c.items2&&ALT[ci]?c.items2:c.items;},isF=()=>!!(C[ci].items2&&ALT[ci]);
function build(){const c=C[ci],v=IT()[ck];
 if(c.rel)return relB(v);
 if(c.proj){let s=v();if(/円/.test(ck)){const f=/横向き/.test(ck)?p=>[p[0]*0.99978-p[1]*0.021,p[0]*0.021+p[1]*0.99978,p[2]]:p=>[p[0]*0.99978-p[2]*0.021,p[1],p[0]*0.021+p[2]*0.99978];s=mapS(s,f,f);}if(st.ts)s=mapS(s,p=>st.ts===1?[p[1],-p[0],p[2]]:[p[0],p[2],-p[1]],p=>st.ts===1?[p[1],-p[0],p[2]]:[p[0],p[2],-p[1]]);st.txt=st.live?'立体をまわすと、<b>今見ている向きを正面にした投影図</b>に変わる。':'矢印の向きから見た図が立面図、真上から見た図が平面図。立体をまわしても投影図は変わらない。';return s;}
 if(c.net){if(v==='cyl'){st.txt=st.hl?'<b class="r">赤い所</b>は同じ長さ。側面の長方形の横＝底面の円周':'側面は長方形、底面は円が2つ。';return cylNet(st.t,{hl:st.hl});}
  if(v==='cone'){st.txt=st.hl?'<b class="r">赤い所</b>は同じ長さ。側面のおうぎ形の弧＝底面の円周':'側面はおうぎ形、底面は円。おうぎ形の半径が母線になる。';return coneNet(st.t,{hl:st.hl});}
  const A=netsOf(ck),md_=st.ov||(st.ov='e'),sel=st.tp;const s=netT(NB[ck],A[st.nv||0].tr,st.t,md_,sel,st.all),I=s.info,op=st.t>0.5;st.sz=s.size;
  st.txt=md_==='e'?(st.all?'同じ色の2つの辺が、組み立てると重なる。':sel==null?'<b class="o">辺・頂点・面をタップする。</b>組み立てたときに重なる辺や頂点、平行・垂直な面がわかる。':I.hinge?'この辺は、展開図でもつながっている辺。まわりの辺をタップする。':'<b class="r">赤い2つの辺</b>が、組み立てると重なる。')
   :md_==='v'?(I.vn>1?`<b class="r">赤い${I.vn}つの頂点</b>が、組み立てると1つに重なる。`:op?'この頂点に重なる頂点はない。':`<b class="r">赤い頂点。</b>展開図にすると、いくつかに分かれる。`)
   :`面${KN[sel]}（黄）と<b class="b">平行な面</b>（青）：${I.par.map(i=>'面'+KN[i]).join('・')||'なし'}<br>面${KN[sel]}と<b class="g">垂直な面</b>（緑）：${I.per.map(i=>'面'+KN[i]).join('・')||'なし'}`;return s;}
 if(c.rev){const A=2*PI*st.t,s=revS(v[0],Math.max(A,0),{t0:0});if(st.t<0.004){s.E=[];s.T=poly3(v[0].map(g=>[g.a[0],g.a[1],0]),'#ffd9a8');v[0].forEach(g=>s.E.push({p:[[g.a[0],g.a[1],0],[g.b[0],g.b[1],0]]}));}
  if(!(st.t>0.999&&!st.axs))s.E.push({p:[[0,-2.05,0],[0,2.05,0]],c:'#d4380d',w:2.4,top:st.t<0.004?1:0});st.txt=st.t<0.004?'赤い線が回転の軸。':st.t>0.999?v[1]:'回転しているところ。';return s;}
 if(c.ext){const h=2.2*st.t+0.001;let s;if(v==='c'){s=revS(pg([[0,0],[1.25,0],[1.25,h],[0,h]]),2*PI);}else{const M=prismV(v,h);s=move(polyS(M.V,M.F),[0,h/2,0]);}st.txt=st.t<0.01?'この面を、垂直な向きに動かす。':'動いた長さが高さになる。';return move(s,[0,-1.1,0]);}
 if(c.cut&&isF()){const f=st.fr||(st.fr={m:'',P:[]}),S=v;let s=null;if(f.n){s=cutBy(S,f.n,f.d,st.t);if(!s){f.n=null;f.msg='立体に当たらなかった。もう一度切る。';}}
  if(s){st.txt=capName(S,s.cap,f.n);return s;}s=whole(S);if(f.m==='pts'&&S.M)cand(S.M).forEach((p,i)=>{const k=f.P.indexOf(i);s.D.push({p,c:k>=0?CAPL:'#0a66ff',r:k>=0?8:5.5});});
  st.txt=f.m==='knife'?'<b class="o">立体の上を、指でまっすぐなぞる。</b>なぞった線を通る平面で切れる。':f.m==='pts'?`<b class="o">点を3つ選ぶ（${f.P.length} / 3）。</b>3つの点を通る平面で切る。${f.msg||''}`:(f.msg||'')+'立体をまわして、切りたい向きにする。向きが決まったら、切り方を選ぶ。';return s;}
 if(c.cut){if(v==='ob'){const n=nrm([-0.5,1,0]),s=cutBy(solR(1.1,1.1,-1.5,1.6),n,dot(n,[0,0.15,0]),st.t);st.txt='ななめに切った円柱を2つ合わせると、円柱になる。体積は、その円柱の半分。';return s;}
  if(v==='cone'){const s=cutBy(solR(1.4,0,-1.35,1.35),[0,1,0],0.3,st.t);st.txt='切り口は円。上は小さい円錐、下は円錐台。';return s;}
  if(v==='cor'){const V=BX.V;let [n,d]=cp(V[4],V[6],V[1]);if(dot(n,V[5])<d){n=mul(n,-1);d=-d;}st.txt='残った体積は、直方体から三角錐をひく。切り取った三角錐は、直方体の6分の1。';return cutBy(solP(BX),n,d,st.t);}
  if(v==='sph'){const o={cc:CAPC,ce:CAPL},s=revS(half(1.5),1.5*PI,{t0:PI/2,...o}),q=revS(half(1.5),0.5*PI,{t0:0,...o}),m=0.9*st.t;st.txt='切り口は半円が2つ。表面積は、残った球の面と半円2つをたす。';return join(s,move(q,[m*0.7,0,m*0.7]));}
  let [n,d]=cp(v[0],v[1],v[2]);if(dot(n,[1,0.6,1.2])<0){n=mul(n,-1);d=-d;}st.txt=v[3];return cutBy(solP(CU),n,d,st.t);}
 if(c.hole){const o=v.o(),i=v.i(),k=st.t,on=st.on===1;if(!on){st.txt=v.t+'<br>'+v.u;return o;}const D=v.dir||[0,1,0];o.T.forEach(t=>{t.al=0.42+0.48*k;});i.E.forEach(e=>{e.c=CAPL;e.w=2.4;});if(!v.dir)i.Q=i.Q.map(q=>q);st.txt=(k<0.5?'<b class="o">オレンジの部分</b>を、これからくりぬく。':'<b class="o">オレンジの部分</b>が、くりぬいた立体。')+v.t+'<br>'+v.u;return move(join(o,move(i,mul(D,2.5*k))),mul(D,-1.15*k));}
 if(c.pm)return pmB(v);
 if(c.him)return himB(v);
 if(c.kako)return kakoB(v);
 if(c.tri){const T3='#ffd9a8';let s,pt;if(v==='cone'){s=revS(REV['直角三角形 → 円錐'][0],2*PI);pt=[[0,1.4,0],[0,-1.3,0],[1.3,-1.3,0]];s.L.push({p:lerp(pt[0],pt[1],0.55),t:'高さ',c:colP,off:22},{p:lerp(pt[0],pt[2],0.45),t:'母線',c:colN,off:26},{p:lerp(pt[1],pt[2],0.5),t:'半径',c:colV,off:18});st.txt='体積には<b class="b">高さ</b>、側面積には<b class="r">母線</b>を使う。';}
  else if(v==='box'){const V=BX.V;s=polyS(V,BX.F,{names:nm(8)});pt=[V[5],V[1],V[3]];st.txt='対角線は、底面の対角線と高さがつくる直角三角形の<b class="r">斜辺</b>。';}
  else{const M=pyrV([[-1.3,1.3],[1.3,1.3],[1.3,-1.3],[-1.3,-1.3]],2.4);s=polyS(M.V,M.F,{names:['B','C','D','E','A']});const O=[0,-1.2,0];if(v==='pyh'){pt=[M.V[4],O,M.V[1]];st.txt='頂点の真下は底面の対角線の交点。<b class="b">高さ</b>・対角線の半分・<b class="r">側面の辺</b>で直角三角形ができる。';}else{pt=[M.V[4],O,lerp(M.V[0],M.V[1],0.5)];st.txt='<b class="r">側面の三角形の高さ</b>は、<b class="b">立体の高さ</b>とはちがう。表面積には側面の三角形の高さを使う。';}s.E.push({p:[M.V[0],M.V[2]],w:1.2,dash:1},{p:[M.V[1],M.V[3]],w:1.2,dash:1});}
  if(st.t>0)s.T.forEach(t=>{t.al=0.9-0.8*st.t;});
  s.T.push({p:pt,n:null,c:T3,nohide:1,al:0.35+0.6*st.t});s.E.push(tk(pt[0],pt[1],colP),tk(pt[0],pt[2],colN),tk(pt[1],pt[2],colV),rt(pt[1],pt[0],pt[2],0.2));st.face=pt;return s;}
 if(c.third){const V=CU.V,A=V[4],FF=[[0,1,2,3],[1,2,6,5],[2,3,7,6]],cl=['#cfe0ff','#ffe0bd','#cdeedd'],s=S0();FF.forEach((f,i)=>{const M={V:f.map(k=>V[k]).concat([A]),F:[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]]},d=nrm(sub(cen(f.map(k=>V[k])),A)),q=polyS(M.V,M.F,{c:cl[i]});const w=move(q,mul(d,2.1*st.t));s.T.push(...w.T);s.E.push(...w.E);});st.txt='3つは同じ形の四角錐。底面も高さも立方体と同じなので、1つ分は立方体の3分の1。';const ce=mul([1,-1,-1],-0.46*st.t);return move(s,ce);}
 const s=v();st.txt=c.cap?c.cap(ck):'';return s;}
/* 位置関係 */
function relB(R){const s={T:R.s.T.map(t=>({...t})),E:[],L:R.s.L,Q:[],B:[],D:[]},V=R.M.V;if(!st.sel)st.sel={k:'e',i:0};const wh=st.wh||(st.wh='e'),md_=st.md||(st.md='p'),G=[],X=[],isE=st.sel.k==='e',b=isE?R.E[st.sel.i]:null,i0=st.sel.i,d=isE?nrm(sub(V[b[1]],V[b[0]])):fNorm(R,i0),nmS=isE?'辺'+eN(R,b):'面'+fN(R,i0),COL={p:colP,v:colV,n:colN}[md_],FC={p:'#a9c8ff',v:'#a9e3c8'}[md_];
 if(!isE)s.T.forEach(t=>{if(t.f===i0)t.c='#ffd9a8';});
 R.E.forEach((e,i)=>{let c1,w;const dd=nrm(sub(V[e[1]],V[e[0]]));if(isE&&i===i0){c1='#16181d';w=5.5;}else if(wh==='e'&&md_){let k='';if(isE){const sh=e.find(q=>b.includes(q)),pa=len(cross(d,dd))<1e-6,co=Math.abs(dot(cross(d,dd),sub(V[e[0]],V[b[0]])))<1e-6;k=pa?'p':sh!=null?(Math.abs(dot(d,dd))<1e-6?'v':''):co?'x':'n';if(k==='v'&&md_==='v'){const o=b.find(q=>q!==sh),q=e.find(z=>z!==sh);s.E.push(rt(V[sh],V[o],V[q],0.24,colV));}if(k==='x'&&md_==='n'){X.push(eN(R,e));c1=colE;w=3.4;const w0=sub(V[e[0]],V[b[0]]),n2=cross(d,dd),P=add(V[b[0]],mul(d,dot(cross(w0,dd),n2)/dot(n2,n2)));[b,e].forEach(q=>{const a0=V[q[0]],a1=V[q[1]];s.E.push({p:[len(sub(P,a0))<len(sub(P,a1))?a0:a1,P],c:colE,w:1.8,dash:1});});}}else{const a=Math.abs(dot(d,dd)),on=e.every(q=>R.M.F[i0].includes(q));k=a>1-1e-6?'v':a<1e-6&&!on?'p':'';}if(k===md_){G.push(eN(R,e));c1=COL;w=4;}}s.E.push({p:[V[e[0]],V[e[1]]],c:c1,w});});
 if(wh==='f'&&md_&&md_!=='n')R.M.F.forEach((f,i)=>{if(!isE&&i===i0)return;const a=Math.abs(dot(d,fNorm(R,i))),on=isE&&b.every(q=>f.includes(q)),k=isE?(a>1-1e-6?'v':a<1e-6&&!on?'p':''):(a>1-1e-6?'p':a<1e-6?'v':'');if(k===md_){G.push(fN(R,i));s.T.forEach(t=>{if(t.f===i)t.c=FC;});}});
 const kn={p:['b','平行な'],v:['g',isE&&wh==='e'?'垂直に交わる':'垂直な'],n:['r','ねじれの位置にある']}[md_];st.txt=md_?`${nmS}（${isE?'太い黒':'オレンジ'}）と<b class="${kn[0]}">${kn[1]}${wh==='e'?'辺':'面'}</b>：${G.map(x=>(wh==='e'?'辺':'面')+x).join('・')||'なし'}`+(X.length?`<br><b class="o">辺${X.join('・辺')}</b>は、のばすと交わるので、ねじれの位置ではない。`:''):`${nmS} を選んでいる。図の辺や面を押すと変わる。`;st.txt+='<br><b class="o">図の辺や面をタップすると、もとにするものが変わる。</b>';return s;}
/* ひも */
const angY=p=>Math.atan2(p[0],p[2]);
function himB(v){const h=st.h||(st.h={m:'s'});let s;const lin=(a,b)=>({p:[a,b],c:colP,w:3.2,dash:1}),dot_=(p,t)=>({p,c:t?colP:colN,r:7});
 if(typeof v==='string'){const CK=h.cn||CN,cy=v==='cyl',f=(t,o)=>cy?cylNet(t,o):coneNet(t,{...CK,...o}),z=f(0,{}),ap=z.ap,y0=cy?0:0;const con=p=>cy?[angY(p),p[1]]:[angY(p),len(sub(p,ap))];if(!h.a&&h.pick){s=z;s.L=[];st.txt='1つめの点を、側面の上でタップする。';return s;}
  if(!h.a){if(cy){h.a=[0,-CY.h/2,CY.R];h.b=[0,CY.h/2,CY.R];}else{const al=Math.asin(CN.R/CN.l);h.a=h.b=add(ap,[0,-CN.l*Math.cos(al),CN.l*Math.sin(al)]);}h.one=1;}
  if(!h.b){s=z;s.D.push(dot_(h.a));st.txt='もう1つの点を、側面の上でタップする。';return s;}
  let [a,p]=con(h.a),[b,q]=con(h.b);let da=b-a;while(da>PI)da-=2*PI;while(da<=-PI)da+=2*PI;if(h.one)da=da>0.001?da+0:da,da=Math.abs(da)<0.001?2*PI:da>0?da-2*PI:da+2*PI,da=Math.abs(da)<0.01?2*PI:da;
  if(h.da!=null)da=h.da;const om=a+da/2,path=[];for(let i=0;i<=60;i++){const k=i/60;if(cy)path.push([(k-0.5)*da,p+(q-p)*k]);else{const r=CK.R/CK.l,x=lerp([p*Math.sin(-da*r/2),p*Math.cos(da*r/2),0],[q*Math.sin(da*r/2),q*Math.cos(da*r/2),0],k);path.push([Math.atan2(x[0],x[1])/r,Math.hypot(x[0],x[1])*0.999]);}}
  const c=Math.cos(om),sn=Math.sin(om),ry=p=>[p[0]*c+p[2]*sn,p[1],-p[0]*sn+p[2]*c];s=mapS(f(st.t,{path:h.m==='s'?path:null}),ry,ry);st.vw=[-om-0.12,0.16];s.L=[];if(h.m==='s'){const e=s.E.find(e=>e.c===colN&&e.p.length>30);e.top=st.t>0.98?1:0;s.D.push(dot_(e.p[0]),dot_(e.p[60]));}else s.D.push(dot_(h.a,1),dot_(h.b,1));if(h.m==='n'&&st.t<0.01&&len(sub(h.a,h.b))>0.01)s.E.push(lin(h.a,h.b));
  st.txt=h.m==='n'?(len(sub(h.a,h.b))>0.01?'<b class="b">立体の中を通る線分。</b>2つの点を結ぶ、いちばん短い線。':'同じ点を選んでいるので、中を通る線分はない。'):h.one?'<b class="r">側面を1周する、いちばん短い線。</b>展開図にすると、まっすぐな線になる。':'<b class="r">側面を通る、いちばん短い線。</b>展開図にすると、まっすぐな線になる。';return s;}
 const M=v;if(!h.a&&h.pick){st.txt='1つめの点を、面の上でタップする。頂点や辺の真ん中の近くは、ぴったり合う。';return polyS(M.V,M.F);}
 if(!h.a){h.a=M.V[0];h.b=ck==='正四角錐'?lerp(M.V[2],M.V[4],0.5):ck==='三角柱'?M.V[4]:M.V[6];}
 if(!h.b){s=polyS(M.V,M.F);s.D.push(dot_(h.a));st.txt='もう1つの点を押す。';return s;}
 if(!h.g)h.g=geo(M,h.a,h.b);if(!h.tr)h.tr=treeFor(M,h.g.seq);
 if(h.m==='n'){s=polyS(M.V,M.F);if(st.t<0.01)s.E.push(lin(h.a,h.b));s.D.push(dot_(h.a,1),dot_(h.b,1));st.txt='<b class="b">立体の中を通る線分。</b>2つの点を結ぶ、いちばん短い線。';return s;}
 NETS['*']={M,tree:h.tr};const X=netP(M.V,M.F,h.tr,st.t).X,g=h.g;let L=[];for(let i=0;i+1<g.pts.length;i++)L.push(X[g.seq[Math.min(i,g.seq.length-1)]](g.pts[i]),X[g.seq[Math.min(i,g.seq.length-1)]](g.pts[i+1]));
 const P=M.F.flatMap((f,i)=>f.map(k=>X[i](M.V[k]))),mn=[0,1,2].map(i=>Math.min(...P.map(p=>p[i]))),mx=[0,1,2].map(i=>Math.max(...P.map(p=>p[i]))),ce=mul(add(mn,mx),-0.5);s=netS('*',st.t,{});for(let i=0;i<L.length;i+=2)s.E.push({p:[add(L[i],ce),add(L[i+1],ce)],c:colN,w:3.6,top:st.t>0.98?1:0});s.D.push(dot_(add(L[0],ce)),dot_(add(L[L.length-1],ce)));const cm=camOf(M,h.tr[0][0]);st.vw=cm[1]>1.5?[0,1.2]:[cm[0]-0.12,cm[1]+0.15];st.txt=`<b class="r">表面を通る、いちばん短い線。</b>${g.seq.length}つの面を通る。展開図にすると、まっすぐな線になる。`;return s;}
/* ===== 問題の立体（円錐） ===== 長さは問題の数のまま読み、図は同じ比で大きさだけそろえる */
/* 四角柱・正四角錐（問題の立体・2026-12-27 質問GU）：四角柱 正方形4 高さ7／四角柱 台形3,9,4 辺5 高さ10（上底・下底・台形の高さ）／四角柱 ひし形16,12 辺10 高さ5（対角線）／正四角錐 底辺6 斜高5（斜高＝側面の三角形の高さ） */
function quNet(v,t,sf){const ma=Math.max(...v.B.flat().map(Math.abs))*2,k=2.5/Math.max(v.h,ma),h=v.h*k,M=prismV(v.B.map(p=>[p[0]*k,p[1]*k]),h),{V,F}=M,{X}=netP(V,F,[[3,-1],[2,3],[4,3],[5,4],[0,3],[1,3]],t),s=S0(),fl=t>0.9,fA=t<0.02,w=(t,c)=>({t,c}),B=KC.h,M_=KC.mT;
 F.forEach((f,i)=>s.T.push(...poly3(f.map(j=>X[i](V[j])),i>1?'#ffe3d6':sf>1?'#d6e6ff':undefined)));const se={};F.forEach((f,i)=>f.forEach((a,j)=>{const b=f[(j+1)%f.length],p=X[i](V[a]),q=X[i](V[b]),key=[p,q].map(z=>z.map(y=>y.toFixed(3)).join()).sort().join('|');if(!se[key]){se[key]=1;s.E.push({p:[p,q]});}}));
 const tp=fl?1:0;[2,3,4,5].forEach(i=>{const [a,b]=F[i];s.E.push({p:[X[i](V[a]),X[i](V[b])],c:B,w:4,top:tp});});const hA=fl?X[5](V[0]):X[3](V[2]),hB=fl?X[5](V[4]):X[3](V[6]);s.E.push({p:[hA,hB],c:KC.m,w:4,top:tp});
 const sm=v.e.reduce((a,b)=>a+b,0),S_=v.h*sm,D_=v.S;
 if(v.d&&(sf>1)){[0,1].forEach(i=>{const p=X[1](V[4+i]),q=X[1](V[6+i]);s.E.push({p:[p,q],w:1.6,dash:1,top:tp});});}
 if(fl){[2,3,4,5].forEach((i,j)=>s.L.push({p:lerp(X[i](V[F[i][0]]),X[i](V[F[i][1]]),0.5),t:v.e[j]+' cm',c:B,off:0,at:[0,1,14]}));s.L.push({...(v.e[3]*k<0.8?{p:lerp(lerp(hA,hB,0.5),lerp(X[5](V[3]),X[5](V[7]),0.5),0.5),r:[[w('高さ',M_)],[w(v.h+' cm',M_)]]}:{p:lerp(hA,hB,0.5),t:'高さ '+v.h+' cm',c:M_,off:0,at:[-1,0,8]})},{p:X[5](V[4]),lt:2,r:[[w('側面積')],[w('高さ',M_),w('×'),w('まわりの長さ',B)],[w('＝'),w(v.h,M_),w('×('),w(v.e.every(x=>x===v.e[0])?v.e[0]+'×4':v.e.join('＋'),B),w(')')],[w('＝'+S_+' cm²')]]});
  if(sf>1){s.L.push({p:add(X[3](V[2]),[0.14,0,0]),lt:1,dn:26,r:[[w('底面積（'+v.n+'）')],v.f,[w('＝'+D_+' cm²')]]},{p:X[3](V[1]),sy:27,r:[[w('表面積＝底面積×2＋側面積')],[w('＝'+D_+'×2＋'+S_+'＝'+(D_*2+S_)+' cm²')]]});}}
 else{s.L.push({p:lerp(hA,hB,0.5),t:'高さ '+v.h+' cm',c:M_,off:0,at:[1,0,8]});if(fA)[[0,1,[-1,0.5,8]],[1,2,[0,1,14]],[2,3,[1,0.5,8]],[3,0,[0,-1,12]]].forEach(([a,b,at],j)=>s.L.push({p:lerp(V[a+(j===3?4:0)],V[b+(j===3?4:0)],0.5),t:v.e[j]+' cm',c:B,off:0,at}));}
 const al=s.T.flatMap(x=>x.p),mn=[0,1,2].map(i=>Math.min(...al.map(p=>p[i]))),mx=[0,1,2].map(i=>Math.max(...al.map(p=>p[i])));return move(s,mul(add(mn,mx),-0.5));}
function pyNet(v,t,sf){const Hh=Math.sqrt(v.s*v.s-v.a*v.a/4),k=2.5/Math.max(Hh,v.a),a=v.a*k/2,h=Hh*k,V=[[-a,-h/2,-a],[-a,-h/2,a],[a,-h/2,a],[a,-h/2,-a],[0,h/2,0]],F=[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]],{X}=netP(V,F,[[0,-1],[1,0],[2,0],[3,0],[4,0]],t),G=p=>rotAx(p,[0,-h/2,0],[1,0,0],-t*PI/2),Y=(i,p)=>G(X[i](p)),s=S0(),fl=t>0.9,fA=t<0.02,w=(t,c)=>({t,c}),B=KC.h,M_=KC.mT,q=nf(v.a*v.s/2),S_=nf(v.a*v.s*2),D_=v.a*v.a;
 F.forEach((f,i)=>s.T.push(...poly3(f.map(j=>Y(i,V[j])),i?'#ffe3d6':sf>1?'#d6e6ff':undefined)));const se={};F.forEach((f,i)=>f.forEach((a_,j)=>{const b=f[(j+1)%f.length],p=Y(i,V[a_]),r=Y(i,V[b]),key=[p,r].map(z=>z.map(y=>y.toFixed(3)).join()).sort().join('|');if(!se[key]){se[key]=1;s.E.push({p:[p,r]});}}));
 const tp=fl?1:0,m=fl?3:2,A=V[m-1],B2=V[m],P=Y(m,A),Q=Y(m,B2),C_=Y(m,V[4]),M1=lerp(P,Q,0.5);s.E.push({p:[P,Q],c:B,w:4,top:tp},{p:[M1,C_],c:KC.m,w:4,top:tp},rt(M1,P,C_,a*0.22));
 const b1=Y(2,V[1]),b2=Y(2,V[2]),c0=G([0,-h/2,0]);
 if(!fl){s.L.push({p:lerp(P,Q,0.5),t:'底辺 '+v.a+' cm',c:B,off:0,at:[0,1,14]},{p:lerp(M1,C_,0.42),t:'高さ '+v.s+' cm',c:M_,off:0,at:[1,0,7]});}
 else{s.L.push({p:lerp(M1,C_,0.5),t:'高さ '+v.s+' cm',c:M_,off:0,at:[0,1,14]},{p:lerp(P,Q,0.5),t:'底辺 '+v.a+' cm',c:B,off:0,at:[-1,0,7]});
  s.L.push({p:add(C_,[0,a*1.25,0]),lt:2,r:[[w('三角形1つ')],[w(v.a,B),w('×'),w(v.s,M_),w('×'),{f:[1,2]},w('＝'+q+' cm²')],[w('側面積')],[w('＝'+q+'×4＝'+S_+' cm²')]]});
  if(sf>1){s.L.push({p:Y(0,V[0]),lt:2,dn:14,r:[[w('底面積（正方形）')],[w(v.a,B),w('×'),w(v.a,B),w('＝'+D_+' cm²')]]},{p:c0,sy:27,r:[[w('表面積＝底面積＋側面積')],[w('＝'+D_+'＋'+S_+'＝'+nf(D_+v.a*v.s*2)+' cm²')]]});}}
 const al=s.T.flatMap(x=>x.p),mn=[0,1,2].map(i=>Math.min(...al.map(p=>p[i]))),mx=[0,1,2].map(i=>Math.max(...al.map(p=>p[i])));return move(s,mul(add(mn,mx),-0.5));}
function qpOf(k){const N='([0-9.]+)';let m=new RegExp('^正四角錐 底辺'+N+' 斜高'+N+'$').exec(k);if(m)return +m[2]>+m[1]/2?{k:'py',a:+m[1],s:+m[2]}:null;const w=t=>({t}),H=x=>({f:x});
 if(m=new RegExp('^四角柱 正方形'+N+' 高さ'+N+'$').exec(k)){const a=+m[1]/2;return {k:'qu',h:+m[2],n:'正方形',e:[+m[1],+m[1],+m[1],+m[1]],S:+m[1]*+m[1],f:[w(m[1]+'×'+m[1])],B:[[-a,-a],[-a,a],[a,a],[a,-a]]};}
 if(m=new RegExp('^四角柱 台形'+N+','+N+','+N+' 辺'+N+' 高さ'+N+'$').exec(k)){const [u,d,g,l,h]=m.slice(1).map(Number);if(Math.abs(l*l-g*g-(d-u)*(d-u)/4)>1e-6)return null;return {k:'qu',h,n:'台形',e:[l,d,l,u],S:(u+d)*g/2,f:[w('('+u+'＋'+d+')×'+g+'×'),H([1,2])],B:[[-u/2,-g/2],[-d/2,g/2],[d/2,g/2],[u/2,-g/2]]};}
 if(m=new RegExp('^四角柱 ひし形'+N+','+N+' 辺'+N+' 高さ'+N+'$').exec(k)){const [p,q,l,h]=m.slice(1).map(Number);if(Math.abs(4*l*l-p*p-q*q)>1e-6)return null;const g=p*q/2/l,x=Math.sqrt(l*l-g*g);return {k:'qu',d:1,h,n:'ひし形',e:[l,l,l,l],S:p*q/2,f:[w(p+'×'+q+'×'),H([1,2])],B:[[-l/2+x/2,-g/2],[-l/2-x/2,g/2],[l/2-x/2,g/2],[l/2+x/2,-g/2]]};}
 return null;}
function pmOf(k){if(/^(四角柱|正四角錐) /.test(k))return qpOf(k);const cy=/^円柱 半径([0-9.]+) 高さ([0-9.]+)$/.exec(k),tr=/^三角柱 底面([0-9.]+),([0-9.]+),([0-9.]+) 高さ([0-9.]+)(?: 名前([A-Z]{6}))?$/.exec(k);if(cy)return {k:'cy',r:+cy[1],h:+cy[2]};if(tr){const e=[+tr[1],+tr[2],+tr[3]];return e[0]+e[1]>e[2]&&e[1]+e[2]>e[0]&&e[2]+e[0]>e[1]?{k:'tr',e,h:+tr[4],nm:tr[5],rt:Math.abs(e[0]*e[0]+e[1]*e[1]-e[2]*e[2])<1e-6}:null;}const g=n=>{const m=new RegExp(n+'([0-9.]+)').exec(k);return m?+m[1]:null;},r=g('半径'),l=g('母線'),h=g('高さ'),nm=/名前([A-Z]{4})/.exec(k);if(!/^円錐 /.test(k)||!r||!(l||h)||(l&&l<=r)||(l&&h&&Math.abs(l*l-r*r-h*h)>1e-6))return null;const L=l||Math.hypot(r,h);return {r,l,h,L,H:Math.sqrt(L*L-r*r),nm:nm&&nm[1],x:l?+(360*r/l).toFixed(2):null};}
const pmN=k=>{const v=pmOf(k);return v&&v.k==='py'?'底面の1辺 '+v.a+' cm の正四角錐':v&&v.k==='qu'?'底面が'+v.n+'・高さ '+v.h+' cm の四角柱':v&&v.k==='cy'?'底面の半径 '+v.r+' cm・高さ '+v.h+' cm の円柱':v&&v.k==='tr'?'底面の3辺 '+v.e.join('・')+' cm・高さ '+v.h+' cm の三角柱':v?'底面の半径 '+v.r+' cm'+(v.l?'・母線 '+v.l+' cm':'')+(v.h?'・高さ '+v.h+' cm':'')+' の円錐':k;};
const pmK=v=>v.k==='cy'||v.k==='qu'||v.k==='py'?['側面積','表面積']:v.k==='tr'?(v.rt?['側面積','表面積']:['側面積']):(v.l?(Number.isInteger(v.x)?['中心角']:[]).concat(['側面積','表面積']):[]).concat(v.h?['体積']:[]);
const nf=x=>String(+x.toFixed(4));
function pmB(v){const md=st.kk&&pmK(v).includes(st.kk)?st.kk:(st.kk=pmK(v)[0]);st.txt='';if(v.k==='qu')return quNet(v,st.t,md==='表面積'?2:1);if(v.k==='py')return pyNet(v,st.t,md==='表面積'?2:1);
 if(v.k==='cy'){const k=2.6/Math.max(v.h,2.2*v.r);return cylNet(st.t,{R:v.r*k,h:v.h*k,q:{...v,sf:md==='表面積'?2:1}});}if(v.k==='tr')return priNet(v,st.t,md==='表面積'?2:1);
 if(md==='体積'){const k=2.7/Math.max(v.H,2*v.r*0.9),R_=v.r*k,h=v.H*k,s=revS(pg([[0,-h/2],[R_,-h/2],[0,h/2]]),2*PI),pt=[[0,h/2,0],[0,-h/2,0],[R_,-h/2,0]];s.T.forEach(t=>{t.al=0.9-0.8*st.t;});s.T.push({p:pt,n:null,c:'#ffd9a8',nohide:1,al:0.35+0.6*st.t});
  s.E.push({p:[pt[0],pt[1]],c:KC.k,w:4},{p:[pt[1],pt[2]],c:KC.h,w:4},{p:[pt[0],pt[2]],c:v.l?KC.m:'#16181d',w:v.l?4:1.9},rt(pt[1],pt[0],pt[2],0.2));const V3=v.r*v.r*v.h/3,vi=Number.isInteger(+V3.toFixed(6)),bb=nf(v.r*v.r);s.L.push({p:pt[1],sy:28,r:[[{t:'体積＝底面積 '+bb+'π×'},{t:'高さ '+v.h,c:KC.k},{t:'×'},{f:[1,3]},{t:'＝'},vi?{t:nf(V3)+'π'}:{f:[nf(v.r*v.r*v.h)+'π',3]},{t:' cm³'}]]},{p:[0,-h/2,0],low:R_,r:[[{t:'底面積 '},{t:v.r,c:KC.h},{t:'×'},{t:v.r,c:KC.h},{t:'×π＝'+bb+'π cm²'}]]});s.L.push({p:lerp(pt[0],pt[1],0.55),t:'高さ '+v.h+' cm',c:KC.k,off:0,at:[-1,0,9]},{p:lerp(pt[1],pt[2],0.5),t:'半径 '+v.r+' cm',c:KC.h,off:0,at:[0,1,16]});if(v.l)s.L.push({p:lerp(pt[0],pt[2],0.45),t:'母線 '+v.l+' cm',c:KC.mT,off:0,at:[1,-0.3,11]});
  if(v.nm)[[pt[0],v.nm[2],[0,-1,14]],[[-R_,-h/2,0],v.nm[0],[-1,0.3,13]],[pt[2],v.nm[1],[1,0.3,13]],[pt[1],v.nm[3],[-1,0.6,13]]].forEach(([p,t,at])=>s.L.push({p,t,off:0,at}));if(v.nm)s.E.push({p:[pt[1],[-R_,-h/2,0]],w:1.4,dash:1});
  st.face=pt;st.txt='';return s;}
 const k=2.6/v.L,s=coneNet(st.t,{R:v.r*k,l:v.L*k,q:{...v,kaku:md==='中心角',sf:md==='側面積'?1:md==='表面積'?2:0}});
 st.txt='';
 return s;}
/* ===== 大きさ・描く ===== */
let PAN=[0,0],rf=0;
function fit(){const c=C[ci],pj=!!c.proj,g=$('stg');g.classList.toggle('pj',pj);DPR=Math.min(2,window.devicePixelRatio||1);W=Math.max(80,pj?Math.floor((g.clientWidth-6)/2):g.clientWidth);H=Math.max(80,g.clientHeight);cv.style.width=W+'px';cv.style.height=H+'px';cv.width=W*DPR;cv.height=H*DPR;}
/* 拡大・縮小：2本の指でつまむ・［＋］［−］・マウスのホイール。2本の指で動かすと、図の場所が動く。もとの大きさ＝1 */
function zoom(k,x,y){const z=Math.max(1,Math.min(5,ZM*k)),r=z/ZM;if(x==null){x=W/2;y=H/2;}PAN=[(x-W/2)-((x-W/2)-PAN[0])*r,(y-H/2)-((y-H/2)-PAN[1])*r];ZM=z;panC();}
function panC(){const a=W/2*(ZM-1)*1.0,b=H/2*(ZM-1)*1.0;PAN=[Math.max(-a,Math.min(a,PAN[0])),Math.max(-b,Math.min(b,PAN[1]))];zUi();}
function zUi(){$('zi').disabled=ZM>=4.99;$('zo').disabled=$('z1').disabled=ZM<=1.001;}
function z0(){ZM=1;PAN=[0,0];zUi();}
let kl=null;
function draw(){const c=C[ci];cur=build();cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);const nt=c.net||c.him||c.pm;let R=nt?(c.pm||typeof IT()[ck]==='string'?2.1+1.7*st.t:2.1+Math.max(0,(st.sz||0)/2+0.2-2.1)*st.t):c.third?2.15+0.5*st.t:c.cut?2.15+0.75*st.t:c.hole&&st.on===1?2.15+0.75*st.t:c.proj?2.0:2.15;if(c.pm&&st.kk==='体積')R=2.15;if(c.him&&typeof IT()[ck]!=='string'&&st.t>0){R=2.1+1.6*st.t;}
 let s=cur;if(c.proj&&!st.live){const z=3.1;s=join(cur);s.E.push({p:[[0,-0.2,z+0.5],[0,-0.2,z-0.85]],c:'#a15c00',w:3,top:1},{p:[[-0.18,-0.2,z-0.6],[0,-0.2,z-0.85],[0.18,-0.2,z-0.6]],c:'#a15c00',w:3,top:1});s.L=s.L.concat([{p:[0,-0.2,z+0.7],t:'正面',c:'#a15c00',off:14}]);R=2.5;}
 let sc=Math.min(W/2/(R*1.12),H/2/(R*1.02));if((nt||c.kako)&&st.t>0){const V=viewer(cam.y,cam.p),B=Math.min(W/2/(2.1*1.12),H/2/(2.1*1.02));let ex=0,ey=0;s.T.forEach(t=>t.p.forEach(p=>{const q=V(p);ex=Math.max(ex,Math.abs(q[0]));ey=Math.max(ey,Math.abs(q[1]));}));(s.G||[]).forEach(p=>{const q=V(p);ex+=Math.max(0,Math.abs(q[0])-ex)*s.gw;ey+=Math.max(0,Math.abs(q[1])-ey)*s.gw;});sc=B+(Math.min(B,W/2/(ex*(c.kako?1.2:1.08)),H/2/(ey*(c.kako?1.2:1.08)))-B)*Math.min(1,st.t*1.15);if(c.pm&&1){const m=(st.kk==='中心角'?36:st.kk==='表面積'?64:18),q=Math.min((W/2-12)/ex,(H/2-m)/ey);sc=B+(Math.min(B*1.5,q)-B)*Math.min(1,st.t*1.15);}}if(c.pm&&st.kk==='体積')sc=Math.min(sc,(H/2-58)/1.55);last=draw3(cx,W,H,s,cam.y,cam.p,sc*ZM,{pan:PAN,fs:c.pm?(Math.min(W,H)>480?21:W<340?15:16):0});$('cap').innerHTML=st.txt||'';if(c.pm&&!rf&&$('stg').clientHeight&&Math.abs(H-Math.max(80,$('stg').clientHeight))>1){rf=1;fit();draw();rf=0;return;}if(c.proj)drawP();
 if(kl){cx.beginPath();cx.moveTo(kl[0],kl[1]);cx.lineTo(kl[2],kl[3]);cx.setLineDash([]);cx.lineWidth=3;cx.strokeStyle='#d4380d';cx.stroke();}}
/* 投影図：上＝立面図・下＝平面図。同じ点は基線に垂直な破線で結ぶ */
function drawP(){const p=$('pc'),w=p.clientWidth,h=H;p.style.height=h+'px';p.width=w*DPR;p.height=h*DPR;const g=p.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,w,h);let y=st.live?cam.y:0;const q90=PI/12,sn=Math.round(y/q90)*q90;if(Math.abs(y-sn)<0.06)y=sn;
 const e=ck==='球'?0.021:0,mid=h/2,gap=18,Rf=viewer(y,0),Rt=viewer(y,PI/2),sf=SHOWF;SHOWF=false;
 const all=cur.T.flatMap(t=>t.p),bb=(R)=>{const Y=all.map(q=>R(q)[1]);return [Math.min(...Y),Math.max(...Y)];},[f0,f1]=bb(Rf),[t0,t1]=bb(Rt),rad=Math.max(...all.map(q=>Math.hypot(q[0],q[2]))),sc=Math.min(70,(w-16)/(2*rad),(mid-gap-8)/Math.max(f1-f0,2*rad)),yf=mid-gap+f0*sc,yt=mid+gap+t1*sc;
 const pan=(cy,fn)=>{g.save();g.translate(0,cy-h/2);fn();g.restore();};
 /* 結ぶ線 */const K=[];cur.E.forEach(E=>{if(E.p.length===2)K.push(...E.p);else{let a=E.p[0],b=a;E.p.forEach(q=>{if(Rf(q)[0]<Rf(a)[0])a=q;if(Rf(q)[0]>Rf(b)[0])b=q;});K.push(a,b);}});(cur.Q||[]).forEach(q=>{if(len(sub(q.p[0],q.p[3]))<1e-6)K.push(q.p[0]);if(len(sub(q.p[1],q.p[2]))<1e-6)K.push(q.p[1]);});if(!K.length||ck==='球'){let a=all[0],b=a;all.forEach(q=>{if(Rf(q)[0]<Rf(a)[0])a=q;if(Rf(q)[0]>Rf(b)[0])b=q;});K.length=0;K.push(a,b);}
 const M={};K.forEach(q=>{const x=Rf(q)[0],k=Math.round(x*40),A=yf-Rf(q)[1]*sc,B=yt-Rt(q)[1]*sc,m=M[k]||(M[k]={x:w/2+x*sc,a:-1e9,b:1e9});m.a=Math.max(m.a,A);m.b=Math.min(m.b,B);});g.setLineDash([3,4]);g.lineWidth=1.1;g.strokeStyle='#d08a3a';Object.values(M).forEach(m=>{g.beginPath();g.moveTo(m.x,m.a);g.lineTo(m.x,m.b);g.stroke();});g.setLineDash([]);
 g.strokeStyle='#8a93a1';g.lineWidth=1.3;g.beginPath();g.moveTo(8,mid);g.lineTo(w-8,mid);g.stroke();
 pan(yf,()=>draw3(g,w,h,cur,y+e,ck==='球'?e:0,sc,{nolab:1,lw:0.95}));pan(yt,()=>draw3(g,w,h,cur,y,PI/2,sc,{nolab:1,lw:0.95}));SHOWF=sf;
 g.fillStyle='#16181d';g.font='700 13px "Noto Sans JP",sans-serif';g.textAlign='left';g.textBaseline='alphabetic';g.fillText('立面図',6,16);g.fillText('平面図',6,h-8);}
/* ===== 動き ===== */
function go(to,ms,f,done){if(anim)cancelAnimationFrame(anim.id);const a={};anim=a;const t0=performance.now();const step=()=>{if(anim!==a)return;const k=Math.min(1,(performance.now()-t0)/ms),e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;f(e);draw();if(k<1)a.id=requestAnimationFrame(step);else{anim=null;done&&done();}};a.id=requestAnimationFrame(step);}
function look(y,p,ms){const y0=cam.y,p0=cam.p;let dy=(y-y0)%(2*PI);if(dy>PI)dy-=2*PI;if(dy<-PI)dy+=2*PI;go(1,ms||700,e=>{cam.y=y0+dy*e;cam.p=p0+(p-p0)*e;});}
function tTo(t,ms,extra){const a=st.t;go(1,ms,e=>{st.t=a+(t-a)*e;const r=$('rg');if(r)r.value=Math.round(st.t*1000);extra&&extra(e);},()=>ctl());}
const HOME=[-0.5,0.36],hm=()=>/上がくぼんだ円柱|円錐をくりぬいた円柱|→ 穴のあいた円柱/.test(ck)?[-0.5,0.62]:/下がくぼんだ円柱/.test(ck)?[-0.5,-0.5]:/3つの四角錐/.test(ck)?/*HOME3*/[0.88,0.45]:/三角柱$|三角柱（|正四面体|^三角錐|3つに/.test(ck)&&ck.indexOf('寝')<0?[-0.22,0.36]:HOME;

/* ===== ボタン =====
   見分け方は3つだけ：①1つを選ぶ箱（seg）＝選んでいるものは黒い地に白い字と ✓・ほかは白い地 ②入れる・切る（sw）＝スイッチと「オン／オフ」の字 ③押すと動く（act）＝青。
   赤・青・緑などの色は図の中だけに使い、ボタンには付けない */
function ui(E){let bx=E;const mk=(h,c)=>{const x=document.createElement('button');x.type='button';x.className=c;x.innerHTML=h;bx.appendChild(x);return x;};
 return {row:(t,n)=>{const r=document.createElement('div');r.className='rw';if(t)r.innerHTML='<div class="lb">'+t+'</div>';bx=document.createElement('div');bx.className='bx'+(n?' n'+n:'');r.appendChild(bx);E.appendChild(r);},
  seg:(L,cur,f)=>{bx.setAttribute('role','radiogroup');L.forEach(([k,t,ic])=>{const on=k===cur,x=mk((ic?IC[ic]:'')+'<span>'+(on?'<i>✓</i>':'')+t+'</span>','sg'+(on?' on':''));x.setAttribute('role','radio');x.setAttribute('aria-checked',on);x.onclick=()=>f(k);});},
  sw:(t,on,f)=>{const x=mk('<span class="tr"><i></i></span><span>'+t+'</span><b>'+(on?'オン':'オフ')+'</b>','sw'+(on?' on':''));x.setAttribute('role','switch');x.setAttribute('aria-checked',!!on);x.onclick=f;},
  act:(t,f,ic,p)=>{mk((ic?IC[ic]:'')+'<span>'+t+'</span>','ac'+(p?' pri':'')).onclick=f;},
  rg:(a,b)=>{const l=document.createElement('label');l.className='sl';l.innerHTML='<span>'+a+'</span><input type="range" id="rg" min="0" max="1000" value="'+Math.round(st.t*1000)+'" aria-label="'+a+'から'+b+'まで"><span>'+b+'</span>';bx.appendChild(l);const r=l.querySelector('input');r.oninput=()=>{anim=null;st.t=r.value/1000;draw();};r.onchange=()=>ctl();}};}
const TEN='展開図にする',RIT='組み立てる';
function ctl(){const c=C[ci],E=$('ctl'),v=IT()[ck],N=$('nets');E.innerHTML='';N.innerHTML='';const u=ui(E),re=()=>{draw();ctl();},op=st.t>0.5;
 const fly=(o,ny,ms)=>{VW=o?0:-1;vwOn();const Y=cam.y,P=cam.p,tg=o?hm():ny;let dy=(tg[0]-Y)%(2*PI);if(dy>PI)dy-=2*PI;if(dy<-PI)dy+=2*PI;tTo(o?0:1,ms||2200,e=>{cam.y=Y+dy*e;cam.p=P+(tg[1]-P)*e;});};
 const netB=(ny)=>{u.row('');u.act(op?RIT:TEN,()=>fly(op,ny),op?'fold':'open',1);u.rg('立体','展開図');E.lastChild.className+=' one';};
 if(c.rev){const k=st.t>0.999?'k':st.t>0.7&&st.t<0.8?'n':st.t<0.004?'m':'';u.row('見る形',3);u.seg([['m','回転させる前'],['k','回転体'],['n','切って中を見る']],k,q=>{if(q==='m')tTo(0,1200);else if(q==='k')tTo(1,st.t<0.1?3200:900);else{if(st.t<0.7){st.t=1;}tTo(0.75,900);}});u.row('');u.rg('回転させる前','1回転');}
 if(c.ext){u.row('見る形',2);u.seg([['m','動かす前'],['k','動かしたあと']],st.t>0.99?'k':st.t<0.01?'m':'',q=>tTo(q==='k'?1:0,2000));u.row('');u.rg('動かす前','動かしたあと');}
 if(c.net){const A=typeof v==='string'?null:netsOf(ck),cm=A?camOf(NB[ck],A[st.nv||0].tr[0][0]):null,ny=A?(cm[1]>1.5?[0,1.2]:[cm[0]-0.12,cm[1]+0.15]):[-0.12,0.16];netB(ny);
  if(!A){u.row('');u.sw('同じ長さの所に色をつける',st.hl,()=>{st.hl=!st.hl;re();});}
  else{u.row('');u.sw('重なる辺を全部、色分けする',st.all,()=>{st.all=st.all?0:1;st.ov='e';st.tp=null;re();});
   if(A.length>1){N.innerHTML='<span>展開図の形<br>（'+A.length+'通り）</span>';A.forEach((n,i)=>{const P=n.P.flat(),x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),y0=Math.min(...P.map(p=>p[1])),y1=Math.max(...P.map(p=>p[1])),m=Math.max(x1-x0,y1-y0)*1.08,x=document.createElement('button'),on=(st.nv||0)===i;x.type='button';x.setAttribute('aria-label','展開図の形 '+(i+1));x.setAttribute('aria-pressed',on);x.className=on?'on':'';x.innerHTML=`<svg viewBox="${(x0+x1-m)/2} ${(y0+y1-m)/2} ${m} ${m}" fill="${on?'#fff':'#dfe8f6'}" stroke="${on?'#16181d':'#5b6472'}" stroke-width="${m/40}" stroke-linejoin="round">${n.P.map(f=>'<path d="M'+f.map(p=>p.map(z=>z.toFixed(3)).join(' ')).join('L')+'z"/>').join('')}</svg>`;x.onclick=()=>{const sl=N.scrollLeft;st.nv=i;if(st.ov==='e'&&!st.all)st.tp=null;st.t=0;[cam.y,cam.p]=hm();const c2=camOf(NB[ck],n.tr[0][0]);draw();ctl();$('nets').scrollLeft=sl;fly(false,c2[1]>1.5?[0,1.2]:[c2[0]-0.12,c2[1]+0.15],1800);};N.appendChild(x);});}}}
 const two=(a,b)=>{u.row('見る形',2);u.seg([['a',a],['b',b]],op?'b':'a',k=>tTo(k==='b'?1:0,1200));};
 if(c.cut&&isF()){const f=st.fr;if(f.n){two('くっつけた形','2つに分けた形');u.row('');u.act('切る前にもどす',()=>{f.n=null;f.P=[];f.m='';st.t=0;re();},'back');}
  else{const L=[['','まわす','turn'],['knife','なぞって切る','knife']];if(v.M)L.push(['pts','3つの点を選んで切る','pts']);u.row('指ですること',L.length);u.seg(L,f.m,k=>{f.msg='';f.P=[];f.m=k;re();});}}
 else if(c.cut)two('くっつけた形','2つに分けた形');
 if(c.third)two('もとの立方体','3つの四角錐');
 if(c.hole){u.row('見る形',3);u.seg([['b','くりぬく前'],['a','くりぬいたあと'],['p','くりぬいた部分も見る']],st.on!==1?'a':op?'p':'b',k=>{if(k==='a'){st.on=0;st.t=0;re();}else if(k==='p'){st.on=1;tTo(1,1400);}else{if(st.on!==1){st.on=1;st.t=1;}tTo(0,1400);}});}
 if(c.him){const h=st.h,cr=typeof v==='string';u.row('線の通り方',2);u.seg([['s','表面を通る','surf'],['n','立体の中を通る','thru']],h.m,k=>{h.m=k;if(k==='n'){st.t=0;[cam.y,cam.p]=hm();}re();});if(cr&&h.m==='s'){u.row('');u.sw('側面を1周する',h.one,()=>{h.one=h.one?0:1;if(!h.b)h.b=h.a;re();});}if(h.m==='s'&&h.b)netB(st.vw);u.row('');u.act('線の両はしの点を選び直す',()=>{h.a=null;h.b=null;h.g=h.tr=null;h.pick=1;st.t=0;[cam.y,cam.p]=hm();h.one=0;re();},'pts');}
 if(c.kako){const L=[['','問題の図'],['t',v.ti.replace('）','）<br>')]];if(v.ts)L.push(['p','（ウ）<br>最短の線の長さ']);u.row('見る図',L.length);u.seg(L,st.kk||'',k=>{st.kk=k;st.t=0;[cam.y,cam.p]=hm();re();});
  if(st.kk==='t'&&st.face){u.row('');u.act('オレンジの三角形を正面から見る',()=>{const f=st.face;let n=nrm(cross(sub(f[1],f[0]),sub(f[2],f[0])));if(dot(viewer(cam.y,cam.p)(n),[0,0,1])<0)n=mul(n,-1);VW=-1;vwOn();look(Math.atan2(-n[0],n[2]),Math.asin(n[1]),1000);},'eye');}if(st.kk==='p')netB(st.vw);}
 if(c.pm){const K_=pmK(v);if(K_.length>1){u.row('見るもの',K_.length);u.seg(K_.map(k=>[k,k]),st.kk,k=>{const tv=(k==='体積')!==(st.kk==='体積');st.kk=k;if(tv){st.t=0;[cam.y,cam.p]=hm();VW=0;vwOn();}re();if(k!=='体積'&&st.t<0.5)fly(false,[-0.12,0.16]);});}if(st.kk!=='体積')netB([-0.12,0.16]);}
 if(c.tri||(c.pm&&st.kk==='体積'))two('立体の中で見る','三角形を正面から見る'),[...E.lastChild.querySelectorAll('.sg')].forEach((b,i)=>b.onclick=()=>{const Y=cam.y,P=cam.p;if(!i){tTo(0,900,e=>{cam.y=Y+(hm()[0]-Y)*e;cam.p=P+(hm()[1]-P)*e;});return;}const f=st.face;let n=nrm(cross(sub(f[1],f[0]),sub(f[2],f[0])));if(n[2]<0)n=mul(n,-1);const y=Math.atan2(-n[0],n[2]),p=Math.asin(n[1]);tTo(1,1100,e=>{cam.y=Y+(y-Y)*e;cam.p=P+(p-P)*e;});});
 if(c.rel){const e=st.sel.k==='e',nm_=e?'辺'+eN(v,v.E[st.sel.i]):'面'+fN(v,st.sel.i),md=k=>{st.wh=k[0];st.md=k[1];re();};u.row(nm_+'と、どんな関係のものを見る？',e?3:2);const L=[['ep','平行な辺','para'],['ev',e?'垂直に交わる辺':'垂直な辺','perp']];if(e)L.push(['en','ねじれの位置にある辺','skew']);L.push(['fp','平行な面','parf'],['fv','垂直な面','perf']);u.seg(L,(st.wh||'e')+(st.md||'p'),md);}
 if(c.proj){u.row('正面にする向き',2);u.seg([['f','矢印の向き','lock'],['l','今見ている向き','eye']],st.live?'l':'f',k=>{st.live=k==='l'?1:0;re();});u.row('');u.act('立体の置き方を変える',()=>{st.ts=((st.ts||0)+1)%3;re();},'tip');}
 cv.classList.toggle('kn',!!(st.fr&&st.fr.m==='knife'&&!st.fr.n));}
/* 見る向き */
let VW=0;const VWS=[['見取図','mitori',()=>hm()],['正面','front',()=>[0,0]],['真横','side',()=>[-PI/2,0]],['真上','top',()=>[0,PI/2]]];
function vwOn(){[...$('vw').children].forEach((b,i)=>{b.classList.toggle('on',i===VW);b.setAttribute('aria-pressed',i===VW);});}
const opt=(e,L,cur)=>{e.innerHTML='';L.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;o.selected=v===cur;e.appendChild(o);});};
function pick(k){ck=k;st={t:C[ci].cut&&!isF()?1:0};VW=0;vwOn();anim=null;kl=null;z0();[cam.y,cam.p]=hm();$('shp').value=k;$('nm').textContent=C[ci].pm?pmN(k):k;$('cap').hidden=!!C[ci].pm;fit();draw();ctl();fit();draw();}
function shp(){const KS_=(LIM&&LIM.length?LIM:Object.keys(IT())).filter(k=>k in IT());opt($('shp'),KS_.map(k=>[k,C[ci].pm?pmN(k):k]),'');$('shp').hidden=KS_.length<2;$('nm').hidden=KS_.length>1;const g=$('seg');g.innerHTML='';(C[ci].alt||[]).forEach((t,i)=>{const on=(ALT[ci]||0)===i,b=document.createElement('button');b.type='button';b.innerHTML=(on?'<i>✓</i>':'')+t;b.className='sg'+(on?' on':'');b.onclick=()=>{ALT[ci]=i;shp();};g.appendChild(b);});pick(KS_[0]);}
function tab(i){ci=i;shp();}
$('shp').onchange=e=>pick(e.target.value);
$('zi').onclick=()=>{zoom(1.35);draw();};$('zo').onclick=()=>{zoom(1/1.35);draw();};$('z1').onclick=()=>{z0();draw();};
VWS.forEach(([t,i,f],n)=>{const x=document.createElement('button');x.type='button';x.innerHTML=IC[i]+'<span>'+t+'</span>';x.onclick=()=>{z0();VW=n;vwOn();look(...f());};$('vw').appendChild(x);});
/* ===== 指で回す・押して選ぶ・ナイフ ===== */
let dr=null;const xy=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];},knifeOn=()=>st.fr&&st.fr.m==='knife'&&!st.fr.n&&isF();
const PT=new Map();let pz=null;const two_=()=>{const [a,b]=[...PT.values()];return {d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};};let rq=0;const rd=()=>{if(!rq){rq=1;requestAnimationFrame(()=>{rq=0;draw();});}};
cv.addEventListener('pointerdown',e=>{PT.set(e.pointerId,xy(e));if(PT.size===2){pz=two_();dr=null;kl=null;try{cv.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();rd();return;}if(PT.size>2||pz)return;if(dr)return;const q=xy(e);dr={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,id:e.pointerId,m:0,kn:knifeOn()?q:null};try{cv.setPointerCapture(e.pointerId);}catch(_){}anim=null;e.preventDefault();});
cv.addEventListener('pointermove',e=>{if(PT.has(e.pointerId))PT.set(e.pointerId,xy(e));if(pz){if(PT.size===2){const n=two_();zoom(n.d/pz.d,pz.x,pz.y);PAN[0]+=n.x-pz.x;PAN[1]+=n.y-pz.y;panC();pz=n;rd();}return;}if(!dr||e.pointerId!==dr.id)return;const dx=e.clientX-dr.x,dy=e.clientY-dr.y;dr.m=Math.max(dr.m,Math.hypot(e.clientX-dr.x0,e.clientY-dr.y0));dr.x=e.clientX;dr.y=e.clientY;if(dr.m<5)return;if(dr.kn){const q=xy(e);kl=[...dr.kn,...q];}else{if(VW>=0){VW=-1;vwOn();}cam.y+=dx*0.011;cam.p=Math.max(-PI/2,Math.min(PI/2,cam.p+dy*0.011));}if(!dr.q){dr.q=1;requestAnimationFrame(()=>{if(dr)dr.q=0;draw();});}});
/* 押した所のいちばん手前の面 */
function ray(x,y){let bz=-1e9,r=null;last.T.forEach(t=>{const A=last.X(t.a),B=last.X(t.b),D=last.X(t.d),ar=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0]);if(Math.abs(ar)<1e-6)return;const u=((B[0]-x)*(D[1]-y)-(B[1]-y)*(D[0]-x))/ar,v=((D[0]-x)*(A[1]-y)-(D[1]-y)*(A[0]-x))/ar,w=1-u-v;if(u<0||v<0||w<0)return;const z=u*t.a[2]+v*t.b[2]+w*t.d[2];if(z>bz){bz=z;r={t:t.t,p:add(add(mul(t.t.p[0],u),mul(t.t.p[1],v)),mul(t.t.p[2],w))};}});return r;}
function knife(k){if(Math.hypot(k[2]-k[0],k[3]-k[1])<30)return;const v=(x,y)=>[(x-last.w/2-last.pn[0])/last.sc,(last.h/2+last.pn[1]-y)/last.sc,0],a=v(k[0],k[1]),b=v(k[2],k[3]);let n=nrm([-(b[1]-a[1]),b[0]-a[0],0]),d=dot(n,a);if(n[1]<0){n=mul(n,-1);d=-d;}const w=[[1,0,0],[0,1,0],[0,0,1]].map(e=>dot(last.R(e),n));cutGo(w,d);}
function cutGo(n,d){const f=st.fr;/* ほぼ水平・垂直なら、ぴったりにそろえる */const S=IT()[ck];for(const e of [[1,0,0],[0,1,0],[0,0,1]])if(Math.abs(dot(n,e))>0.997){const c0=mul(n,d);n=mul(e,Math.sign(dot(n,e)));d=dot(n,c0);}f.n=n;f.d=d;f.msg='';st.t=0;draw();if(f.n){f.m='';tTo(1,1300,()=>{});}else{draw();ctl();}}
const off=e=>{PT.delete(e.pointerId);if(!PT.size)pz=null;};const up=e=>{const w=!!pz;off(e);if(w)return;if(!dr||e.pointerId!==dr.id)return;const d=dr;dr=null;const [x,y]=xy(e),c=C[ci];if(d.kn){const k=kl;kl=null;if(k)knife(k);draw();ctl();return;}if(d.m>=6)return;const v=IT()[ck];
 if(c.rel){const R=v,P=R.M.V.map(z=>last.X(last.R(z)));let bs=22,bi=-1;R.E.forEach((q,i)=>{const a=P[q[0]],b=P[q[1]],l2=(b[0]-a[0])**2+(b[1]-a[1])**2,t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l2)),dd=Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1]));if(dd<bs){bs=dd;bi=i;}});if(bi>=0)st.sel={k:'e',i:bi};else{const r=ray(x,y);if(r&&r.t.f!=null)st.sel={k:'f',i:r.t.f};if(st.sel.k==='f'&&st.md==='n')st.md='p';}draw();ctl();return;}
 if(c.net&&typeof v!=='string'){const H=cur.H,Z=p=>{const r=last.R(p),q=last.X(r);return [q[0],q[1],r[2]];};const fr=ray(x,y),fz=fr?last.R(fr.p)[2]:-1e9,vz=.12;let ml=1e9;H.e.forEach(o=>{const a=Z(o.p[0]),e=Z(o.p[1]),l=Math.hypot(e[0]-a[0],e[1]-a[1]);if(l>12)ml=Math.min(ml,l);});let bv=Math.max(9,Math.min(20,ml*.3)),v_=null,be=Math.max(6,Math.min(17,ml*.2)),e_=null;   /* 小さい図では、辺と頂点に当たる幅をせまくする（面を選べるように） */
  H.v.forEach(o=>{const q=Z(o.p),d=Math.hypot(q[0]-x,q[1]-y);if(d<bv&&q[2]>fz-0.5){bv=d;v_=o.i;}});
  H.e.forEach(o=>{const a=Z(o.p[0]),e=Z(o.p[1]),l2=(e[0]-a[0])**2+(e[1]-a[1])**2;if(l2<4)return;const t=Math.max(0,Math.min(1,((x-a[0])*(e[0]-a[0])+(y-a[1])*(e[1]-a[1]))/l2)),d=Math.hypot(x-a[0]-t*(e[0]-a[0]),y-a[1]-t*(e[1]-a[1]));if(d<be&&a[2]+t*(e[2]-a[2])>fz-0.5){be=d;e_=o.id;}});
  const m=v_!=null?['v',v_]:e_!=null?['e',e_]:fr&&fr.t.f!=null?['f',fr.t.f]:null;if(!m)return;const same=st.ov===m[0]&&st.tp===m[1];st.all=0;st.ov=same?'e':m[0];st.tp=same?null:m[1];}
 if(c.net&&typeof v!=='string'){draw();ctl();return;}
 if(c.cut&&isF()&&st.fr.m==='pts'&&!st.fr.n){const P=cand(v.M);let bs=30,bi=-1;P.forEach((p,i)=>{const z=last.R(p),q=last.X(z),dd=Math.hypot(q[0]-x,q[1]-y)-z[2]*2;if(Math.hypot(q[0]-x,q[1]-y)<26&&dd<bs){bs=dd;bi=i;}});if(bi<0)return;const f=st.fr,k=f.P.indexOf(bi);if(k>=0)f.P.splice(k,1);else f.P.push(bi);f.msg='';if(f.P.length===3){const [a,b,q]=f.P.map(i=>P[i]),n=cross(sub(b,a),sub(q,a));if(len(n)<1e-6){f.P.pop();f.msg='<br>3つの点が一直線にならんでいる。別の点を選ぶ。';}else{const m=nrm(n);f.P=[];const s=cutBy(v,m,dot(m,a),0);if(!s){f.msg='<br>その3点を通る平面は、立体の面と重なる。別の点を選ぶ。';}else{cutGo(m[1]<0?mul(m,-1):m,m[1]<0?-dot(m,a):dot(m,a));return;}}}draw();ctl();return;}
 if(c.him&&st.t<0.01){const h=st.h,r=ray(x,y);if(!r)return;let p=r.p;if(typeof v==='string'){const ap=cur.L&&cur.L[0];const z=v==='cyl'?null:coneNet(0,{...CN}).ap,n_=nrm(cross(sub(r.t.p[1],r.t.p[0]),sub(r.t.p[2],r.t.p[0])));if(Math.abs(n_[1])>0.95)return;if(v==='cyl'){const a=angY(p);p=[CY.R*Math.sin(a),Math.abs(Math.abs(p[1])-CY.h/2)<0.14?Math.sign(p[1])*CY.h/2:p[1],CY.R*Math.cos(a)];}else{const a=angY(p),al=Math.asin(CN.R/CN.l);let L=len(sub(p,z));if(L>CN.l-0.16)L=CN.l;p=add(z,[L*Math.sin(al)*Math.sin(a),-L*Math.cos(al),L*Math.sin(al)*Math.cos(a)]);}h.one=0;}
  else{let bs=20,bp=null;cand(v).forEach(q=>{const z=last.R(q),w=last.X(z);if(z[2]<last.R(p)[2]-0.6)return;const dd=Math.hypot(w[0]-x,w[1]-y);if(dd<bs){bs=dd;bp=q;}});if(bp)p=bp;}
  if(h.a&&!h.b)h.b=p;else{h.a=p;h.b=null;}h.g=h.tr=null;draw();ctl();}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{off(e);dr=null;kl=null;});cv.addEventListener('wheel',e=>{e.preventDefault();const q=xy(e);zoom(Math.exp(-e.deltaY*0.0016),q[0],q[1]);rd();},{passive:false});['gesturestart','gesturechange'].forEach(n=>root.host.addEventListener(n,e=>e.preventDefault()));new ResizeObserver(()=>{const g=$('stg');if(!g.clientHeight)return;if(H!==Math.max(80,g.clientHeight)||W!==Math.max(80,C[ci].proj?Math.floor((g.clientWidth-6)/2):g.clientWidth)){fit();panC();draw();}}).observe($('stg'));
addEventListener('resize',()=>{fit();panC();draw();});const T_={last:()=>last,cur:()=>cur,stop:()=>{anim=null;},C,tab,pick,draw,ctl,cam,netsOf,cutGo,geo,KK,len,sub,ALT,shp,get st(){return st;},get ck(){return ck;}};
/* 印の3つめ：開いたときに選んでおく辺と関係（位置関係だけ。例「AB ねじれ」） */
const MD={'平行な辺':'ep','垂直な辺':'ev','ねじれ':'en','平行な面':'fp','垂直な面':'fv'};
function sel_(o){if(C[ci].pm){if(o&&pmK(IT()[ck]).includes(o)){st.kk=o;draw();ctl();}return;}const c=C[ci],v=IT()[ck],m=/^([A-Z]+)\s+(.+)$/.exec(String(o||''));if(!c.rel||!m||!MD[m[2]])return;const e=v.E.findIndex(q=>eN(v,q)===m[1]),f=v.M.F.findIndex((_,i)=>fN(v,i)===m[1]);if(e<0&&f<0)return;st.sel=e>=0?{k:'e',i:e}:{k:'f',i:f};st.wh=MD[m[2]][0];st.md=MD[m[2]][1];draw();ctl();}
/* 小さい絵（解説の札）：今の立体を、わたされた canvas にかく。dy＝横に回した角・t＝回転体を回した分（0〜1） */
const snap=(g,w,h,dy,t)=>{if(C[ci].rev)st.t=t;const s=build();let r=0.1;(C[ci].rev?revS(IT()[ck][0],2*PI):s).T.forEach(q=>q.p.forEach(p=>{r=Math.max(r,len(p));}));g.clearRect(0,0,w,h);draw3(g,w,h,s,hm()[0]+dy,hm()[1],Math.min(w,h)/2/(r*1.04),{nolab:1,lw:0.8});};
return {C,T:T_,snap,pmOf,show:(c,ks,o)=>{const i=C.findIndex(x=>x.n===c);if(i<0)return false;if(C[i].pm){const it={};(ks||[]).forEach(k=>{const v=pmOf(k);if(v)it[k]=v;});if(!ks||!ks.length||Object.keys(it).length<ks.length)return false;C[i].items=it;}LIM=ks&&ks.length?ks:null;tab(i);sel_(o);return true;}};
}
function make(){host=document.createElement('div');host.id='kt-rittai';host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','立体を動かす');const r=host.attachShadow({mode:'open'});r.innerHTML='<style>'+CSS+'</style>'+HTML;document.body.appendChild(host);A=boot(r);r.getElementById('cl').onclick=close;}
function open(c,ks,o){if(!host)make();host.style.display='block';back=document.activeElement;if(!A.show(c,ks,o)){close();return false;}try{host.shadowRoot.getElementById('cl').focus({preventScroll:true});}catch(e){}return true;}
function close(){if(host){A.T.stop();host.style.display='none';}try{back&&back.focus&&back.focus({preventScroll:true});}catch(e){}back=null;}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&host&&host.style.display!=='none'){e.stopPropagation();close();}},true);
/* 解説の札の小さい絵。draw(p)＝1つの絵（p＝0〜1・null は止まった絵）。回転体は、平面が軸のまわりを回って立体になる → 指で回す。ほかは指で回す */
let hs=null,S1=null,sk='';
const YB=new Image();YB.src='kyotsu/yubi.png';
function thumb(cv,c,k,o){if(!hs){hs=document.createElement('div');hs.style.cssText='position:fixed;left:-9999px;top:0;width:200px;height:300px;visibility:hidden';hs.setAttribute('aria-hidden','true');const r=hs.attachShadow({mode:'open'});r.innerHTML='<div style="display:none">'+HTML+'</div>';document.body.appendChild(hs);S1=boot(r);}
 const d=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight,g=cv.getContext('2d'),rv=c==='回転体',key=[c,k,o].join('|');if(!w)return null;cv.width=w*d;cv.height=h*d;
 return p=>{if(sk!==key){if(!S1.show(c,[k],o))return;S1.T.stop();sk=key;}g.setTransform(d,0,0,d,0,0);let dy=0,t=1,f=null;if(p!=null){let q=p;if(rv){t=Math.min(1,p/0.45);q=Math.max(0,(p-0.45)/0.55);}if(q>0){const e=Math.sin(q*Math.PI*2);dy=e*0.9;f=[w/2+e*w*0.24,h*0.62,Math.min(1,q*8,(1-q)*8)];}}
  S1.snap(g,w,h,dy,t);if(f&&YB.naturalWidth){const H=h*0.62,W=H*YB.naturalWidth/YB.naturalHeight;g.save();g.globalAlpha=f[2];g.fillStyle='rgba(0,90,255,.22)';g.beginPath();g.arc(f[0],f[1],11,0,7);g.fill();g.drawImage(YB,f[0]-W*0.368,f[1]-1,W,H);g.restore();}};}
window.ktRittai={open,thumb,close,has:(c,k)=>{if(!host){make();host.style.display='none';}const x=A.C.find(x=>x.n===c);if(x&&x.pm)return !!k&&!!A.pmOf(k);return !!x&&(!k||k in x.items||!!(x.items2&&k in x.items2));},get _t(){return A&&A.T;}};
})();
