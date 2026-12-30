/* kyotsu/kimari_zu.js：「公式・決まり」の箱の図とくらべ（2026-12-04 数学_解説の書き方の決まり §14・川上さん 00:29）。
   箱を組む所（kyotsu/toku_app.js の __gBX）がこれを呼ぶ。アプリの解く画面・採点後の解説・紙の解答解説・類題・章まとめ・入試パターンの全部が __gBX を通る。
   直すのはここだけ → 道具 gyo_kumikomu.py（印 KT-KZ）で toku_app.js に入れる。データ（シートの解説）は書きかえない。
   作り：
   - ktKzRules＝決まりの種類の表。1行＝[記号, 決まりの種類, 'zu'(図)|'kb'(くらべ)|'no'(今のまま)|'my'(迷う), 札の正規表現, 札の無い箱の中身の正規表現, 理由, 部品]
     札（'!' の行）で引く。札の無い箱は中身の文で引く。上の行から順に見て、最初に合った行を使う
   - 部品は箱の文（R）を受け取り、{fig:'<svg…>', cap:'…', rows:['…'], L:[図に描いた記号]} を返す。記号（A・B など）は箱の文から取って入れかえる。取れなければ決まった記号
   - すでに図のある箱（'<svg' の行・⟦F:…⟧ の印の行がある箱）には足さない。くらべは、箱にくらべる形がもう両方あるときは足さない
   - 図の字は 12px 以上・頂点の名前は動かさないので font-weight="bold"（ぐるぐる 決まり80）。図の中に分数を書かない（§12）。色は役目ごとの色（§13）だけ。
     色のちがう線・形を2つ以上使う図は、図の下の文（cap）で式を同じ色にし、色の名前を書き添える（§12。薄いぬりは字は黒で色の名前だけ）
   ktKzFind(R)＝合う行 ／ ktKzMake(n,R)＝{fig,cap,rows}（足すものが無ければ null）。DOM を使わない（node でも読める＝表と確かめの道具が同じものを使う） */
const ktKzK='#111',ktKzR='#FF4B00',ktKzB='#005AFF',ktKzG='#6b7280',ktKzFY='#fde68a',ktKzFB='#dbeafe',ktKzFG='#e5e7eb';
const ktKzF=v=>(Math.round(v*10)/10).toString();
const ktKzSvg=(w,h,lab,b)=>`<svg class="gr kzz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="sans-serif" role="img" aria-label="${lab}">${b}</svg>`;
const ktKzL=(p,q,o)=>{o=o||{};return `<line x1="${ktKzF(p[0])}" y1="${ktKzF(p[1])}" x2="${ktKzF(q[0])}" y2="${ktKzF(q[1])}" stroke="${o.c||ktKzK}" stroke-width="${o.w||1.8}"${o.d?' stroke-dasharray="4 3"':''} stroke-linecap="round"/>`;};
const ktKzPg=(P,o)=>{o=o||{};return `<polygon points="${P.map(p=>ktKzF(p[0])+','+ktKzF(p[1])).join(' ')}" fill="${o.f||'none'}"${o.fo?` fill-opacity="${o.fo}"`:''} stroke="${o.c||ktKzK}" stroke-width="${o.w==null?1.8:o.w}" stroke-linejoin="round"${o.d?' stroke-dasharray="4 3"':''}/>`;};
const ktKzT=(x,y,t,o)=>{o=o||{};const s=o.s||13;return `<text x="${ktKzF(x)}" y="${ktKzF(y+s*0.35)}" text-anchor="${o.a||'middle'}" font-size="${s}" font-weight="bold" fill="${o.c||ktKzK}"${o.it?' font-family="Times New Roman,serif" font-style="italic"':''} stroke="#fff" stroke-width="3.5" paint-order="stroke">${t}</text>`;};
const ktKzDot=(p,o)=>{o=o||{};return `<circle cx="${ktKzF(p[0])}" cy="${ktKzF(p[1])}" r="${o.r||3.2}" fill="${o.open?'#fff':(o.c||ktKzK)}" stroke="${o.c||ktKzK}" stroke-width="1.6"/>`;};
const ktKzSub=(p,q)=>[p[0]-q[0],p[1]-q[1]],ktKzLen=v=>Math.hypot(v[0],v[1]),ktKzMid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],ktKzAt=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
/* 頂点の名前：重心 g から離れる向きに d だけ外へ */
const ktKzLab=(p,g,t,o)=>{o=o||{};const v=ktKzSub(p,g),l=ktKzLen(v)||1,d=o.d||11;return ktKzT(p[0]+v[0]/l*d,p[1]+v[1]/l*d,t,o);};
/* 角の印：頂点 V、辺の向き A・B。r＝半径。m＝中に置く字（●○ など）。小さいほうの角に描く */
const ktKzArc=(V,A,B,o)=>{o=o||{};const r=o.r||13;let a1=Math.atan2(A[1]-V[1],A[0]-V[0]),a2=Math.atan2(B[1]-V[1],B[0]-V[0]);let d=a2-a1;while(d<=-Math.PI)d+=2*Math.PI;while(d>Math.PI)d-=2*Math.PI;
 const p1=[V[0]+r*Math.cos(a1),V[1]+r*Math.sin(a1)],p2=[V[0]+r*Math.cos(a1+d),V[1]+r*Math.sin(a1+d)];
 const dotOnly=!!o.m;let s=o.fill?`<path d="M${ktKzF(V[0])} ${ktKzF(V[1])} L${ktKzF(p1[0])} ${ktKzF(p1[1])} A${r} ${r} 0 0 ${d>0?1:0} ${ktKzF(p2[0])} ${ktKzF(p2[1])} Z" fill="${o.c||ktKzK}" fill-opacity="${o.fill===true?0.85:o.fill}" stroke="none"/>`:`<path d="M${ktKzF(p1[0])} ${ktKzF(p1[1])} A${r} ${r} 0 0 ${d>0?1:0} ${ktKzF(p2[0])} ${ktKzF(p2[1])}" fill="none" stroke="${o.c||ktKzK}" stroke-width="${o.w||1.5}"/>`;   /* o.fill＝扇を塗る（2026-12-04 角の印は塗った扇か弧だけで見分ける） */
 if(o.m&&!/^[●○△▲×]+$/.test(o.m)){const am=a1+d/2,rm=o.rm||(r+9);s+=ktKzT(V[0]+rm*Math.cos(am),V[1]+rm*Math.sin(am),o.m,{s:o.ms||12,c:o.mc||o.c||ktKzK});}   /* 60° などの字は印ではない＝弧と字 */
 else if(o.m){s=`<g class="kza" data-m="${o.m}">${s}</g>`;const am=a1+d/2,hf=Math.abs(d)/2,dot=o.m==='●'||o.m==='○',cc=o.mc||o.c||ktKzK;const rm=Math.min(36,Math.max(14,(dot?9:11)/Math.max(0.2,Math.sin(hf))));const mx=V[0]+rm*Math.cos(am),my=V[1]+rm*Math.sin(am);if(dot)s+=`<g class="kzm" data-m="${o.m}"><circle cx="${ktKzF(mx)}" cy="${ktKzF(my)}" r="${o.m==='●'?3.4:3.8}" fill="${o.m==='●'?cc:'#fff'}" stroke="${cc}" stroke-width="${o.m==='●'?0:1.8}"/></g>`;else s+=`<g class="kzm" data-m="${o.m}">${ktKzT(mx,my,o.m,{s:o.ms||12,c:cc})}</g>`;}   /* 2026-12-04 16:55 川上さん：印（●・○・△・▲）は弧と同時に描かない。角の中で、両方の辺から 9px（字は 11px）以上はなれた所に置く */return s;};   /* 2026-12-04 指摘5：● は角の中（弧の内側・二等分線の上）に点で打つ（字の ● は外にずれて見えた） */
/* 外側の角（d が 180° をこえる側でも描ける）：a1 から a1+d へ（ラジアン・向きつき） */
const ktKzArcD=(V,a1,d,o)=>{o=o||{};const r=o.r||13,p1=[V[0]+r*Math.cos(a1),V[1]+r*Math.sin(a1)],p2=[V[0]+r*Math.cos(a1+d),V[1]+r*Math.sin(a1+d)];
 const dotOnly=!!o.m;let s=`<path d="M${ktKzF(p1[0])} ${ktKzF(p1[1])} A${r} ${r} 0 ${Math.abs(d)>Math.PI?1:0} ${d>0?1:0} ${ktKzF(p2[0])} ${ktKzF(p2[1])}" fill="none" stroke="${o.c||ktKzK}" stroke-width="${o.w||1.5}"/>`;
 if(o.m&&!/^[●○△▲×]+$/.test(o.m)){const am=a1+d/2,rm=o.rm||(r+9);s+=ktKzT(V[0]+rm*Math.cos(am),V[1]+rm*Math.sin(am),o.m,{s:o.ms||12,c:o.mc||o.c||ktKzK});}   /* 60° などの字は印ではない＝弧と字 */
 else if(o.m){s=`<g class="kza" data-m="${o.m}">${s}</g>`;const am=a1+d/2,hf=Math.abs(d)/2,dot=o.m==='●'||o.m==='○',cc=o.mc||o.c||ktKzK;const rm=Math.min(36,Math.max(14,(dot?9:11)/Math.max(0.2,Math.sin(hf))));const mx=V[0]+rm*Math.cos(am),my=V[1]+rm*Math.sin(am);if(dot)s+=`<g class="kzm" data-m="${o.m}"><circle cx="${ktKzF(mx)}" cy="${ktKzF(my)}" r="${o.m==='●'?3.4:3.8}" fill="${o.m==='●'?cc:'#fff'}" stroke="${cc}" stroke-width="${o.m==='●'?0:1.8}"/></g>`;else s+=`<g class="kzm" data-m="${o.m}">${ktKzT(mx,my,o.m,{s:o.ms||12,c:cc})}</g>`;}   /* 2026-12-04 16:55 川上さん：印（●・○・△・▲）は弧と同時に描かない。角の中で、両方の辺から 9px（字は 11px）以上はなれた所に置く */return s;};   /* 2026-12-04 指摘5：● は角の中（弧の内側・二等分線の上）に点で打つ（字の ● は外にずれて見えた） */
/* 等しい長さの印（n 本）・平行の印（n 個の矢じり） */
const ktKzTick=(p,q,n,o)=>{o=o||{};const m=ktKzAt(p,q,o.t==null?0.5:o.t),v=ktKzSub(q,p),l=ktKzLen(v),u=[v[0]/l,v[1]/l],w=[-u[1],u[0]];let s='';
 for(let i=0;i<n;i++){const off=(i-(n-1)/2)*4,c=[m[0]+u[0]*off,m[1]+u[1]*off];s+=ktKzL([c[0]-w[0]*5,c[1]-w[1]*5],[c[0]+w[0]*5,c[1]+w[1]*5],{w:1.6,c:o.c});}return s;};
const ktKzPar=(p,q,n,o)=>{o=o||{};const m=ktKzAt(p,q,o.t==null?0.5:o.t),v=ktKzSub(q,p),l=ktKzLen(v),u=[v[0]/l,v[1]/l],w=[-u[1],u[0]];let s='';
 for(let i=0;i<n;i++){const off=(i-(n-1)/2)*5,c=[m[0]+u[0]*(off+3),m[1]+u[1]*(off+3)];s+=`<polyline points="${ktKzF(c[0]-u[0]*5+w[0]*4)},${ktKzF(c[1]-u[1]*5+w[1]*4)} ${ktKzF(c[0])},${ktKzF(c[1])} ${ktKzF(c[0]-u[0]*5-w[0]*4)},${ktKzF(c[1]-u[1]*5-w[1]*4)}" fill="none" stroke="${o.c||ktKzK}" stroke-width="1.6" stroke-linejoin="round"/>`;}return s;};
/* 直角の印 */
const ktKzRt=(V,A,B,o)=>{o=o||{};const s=o.s||7,a=ktKzSub(A,V),b=ktKzSub(B,V),la=ktKzLen(a),lb=ktKzLen(b),ua=[a[0]/la*s,a[1]/la*s],ub=[b[0]/lb*s,b[1]/lb*s];
 return `<polyline points="${ktKzF(V[0]+ua[0])},${ktKzF(V[1]+ua[1])} ${ktKzF(V[0]+ua[0]+ub[0])},${ktKzF(V[1]+ua[1]+ub[1])} ${ktKzF(V[0]+ub[0])},${ktKzF(V[1]+ub[1])}" fill="none" stroke="${o.c||ktKzK}" stroke-width="1.3"/>`;};
const ktKzG3=P=>[P.reduce((a,p)=>a+p[0],0)/P.length,P.reduce((a,p)=>a+p[1],0)/P.length];
/* 座標平面（小さい図）：x0..x1・y0..y1 の目もり、u＝1目もりの px。返り値 {X,Y,s} */
const ktKzAx=(o)=>{const u=o.u||14,x0=o.x0,x1=o.x1,y0=o.y0,y1=o.y1,pl=o.pl||12,pt=o.pt||12,W=(x1-x0)*u+pl*2,H=(y1-y0)*u+pt*2,X=x=>pl+(x-x0)*u,Y=y=>pt+(y1-y)*u;let s='';
 if(o.grid){for(let x=Math.ceil(x0);x<=x1;x++)s+=ktKzL([X(x),Y(y0)],[X(x),Y(y1)],{c:'#e5e7eb',w:1});for(let y=Math.ceil(y0);y<=y1;y++)s+=ktKzL([X(x0),Y(y)],[X(x1),Y(y)],{c:'#e5e7eb',w:1});}
 const ar=(p,q)=>{const v=ktKzSub(q,p),l=ktKzLen(v),u2=[v[0]/l,v[1]/l],w=[-u2[1],u2[0]];return ktKzL(p,q,{w:1.3})+`<polygon points="${ktKzF(q[0])},${ktKzF(q[1])} ${ktKzF(q[0]-u2[0]*7+w[0]*3.5)},${ktKzF(q[1]-u2[1]*7+w[1]*3.5)} ${ktKzF(q[0]-u2[0]*7-w[0]*3.5)},${ktKzF(q[1]-u2[1]*7-w[1]*3.5)}" fill="${ktKzK}"/>`;};
 s+=ar([X(x0),Y(0)],[X(x1)+4,Y(0)])+ar([X(0),Y(y0)],[X(0),Y(y1)-4]);
 s+=ktKzT(X(x1)+2,Y(0)+11,'x',{it:1,s:14})+ktKzT(X(0)+10,Y(y1)-2,'y',{it:1,s:14})+ktKzT(X(0)+(o.oq==='r'?8:-8),Y(0)+10,'O',{it:1,s:13});
 return {X,Y,W,H,s};};
/* 曲線（関数 f を x0..x1 で）。範囲の外に出る所は描かない */
const ktKzCv=(A,f,x0,x1,o)=>{o=o||{};let d='',on=false;for(let i=0;i<=60;i++){const x=x0+(x1-x0)*i/60,y=f(x);const ok=isFinite(y)&&(o.ymin==null||y>=o.ymin-1e-9)&&(o.ymax==null||y<=o.ymax+1e-9);if(!ok){on=false;continue;}d+=(on?' L':' M')+ktKzF(A.X(x))+' '+ktKzF(A.Y(y));on=true;}
 return `<path d="${d.trim()}" fill="none" stroke="${o.c||ktKzK}" stroke-width="${o.w||2}"${o.d?' stroke-dasharray="4 3"':''}/>`;};
/* 箱の文を、記号を読みやすい平らな文にする */
const ktKzTx=R=>R.filter(r=>r[0]!=='!'&&r[0]!=='<').join('｜').replace(/\\\(|\\\)/g,'').replace(/\\text\{([^{}]*)\}/g,'$1').replace(/\\angle\s*/g,'∠').replace(/\\triangle\s*/g,'△').replace(/\\parallel/g,'∥').replace(/\\perp/g,'⊥').replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g,'($1/$2)').replace(/\^\{\\circ\}|\^\\circ/g,'°').replace(/\\[a-zA-Z]+/g,'').replace(/[{}]/g,'').replace(/\s+/g,' ');
const ktKzTg=R=>R.filter(r=>r[0]==='!').map(r=>r.slice(1)).join(' ');
const ktKzCap=t=>`<span class="kzcap" style="display:block;font-size:12.5px;line-height:1.55;color:#374151;margin-top:2px">${t}</span>`;
const ktKzC=(t,c)=>`<b style="color:${c};font-weight:700">${t}</b>`;
/* ---------- 図の部品（種類ごとに1つ）---------- */
const ktKzZ={};
/* 平行線と面積：AC∥DE のとき △ACD＝△ACE。底辺が共通・頂点が底辺に平行な直線の上なら高さが同じ */
ktKzZ.heikoMen=R=>{const t=ktKzTx(R);let base=['B','C'],p1='A',p2='D';const m=/△([A-Z])([A-Z])([A-Z])\s*＝\s*△([A-Z])([A-Z])([A-Z])/.exec(t);
 if(m){const a=[m[1],m[2],m[3]],b=[m[4],m[5],m[6]],com=a.filter(c=>b.includes(c));if(com.length===2){base=com;p1=a.find(c=>!com.includes(c));p2=b.find(c=>!com.includes(c));}}
 const B1=[28,116],B2=[150,116],P1=[52,34],P2=[176,34],g=[100,80];let s='';
 s+=ktKzPg([P1,B1,B2],{f:ktKzFY,fo:0.85,w:0})+ktKzPg([P2,B1,B2],{f:ktKzFB,fo:0.7,w:0});
 s+=ktKzL([10,34],[194,34])+ktKzL(P1,B1)+ktKzL(P1,B2)+ktKzL(P2,B1)+ktKzL(P2,B2);
 s+=ktKzL([P1[0],P1[1]],[P1[0],116],{c:ktKzR,d:1,w:1.6})+ktKzL([P2[0],P2[1]],[P2[0],116],{c:ktKzR,d:1,w:1.6})+ktKzL([150,116],[P2[0]+6,116],{c:ktKzR,d:1,w:1.6});
 s+=ktKzRt([P1[0],116],[P1[0],100],[P1[0]+10,116],{c:ktKzR})+ktKzRt([P2[0],116],[P2[0],100],[P2[0]-10,116],{c:ktKzR});
 s+=ktKzL(B1,B2,{c:ktKzB,w:3.2})+ktKzPar([10,34],[194,34],1,{t:0.36})+ktKzPar(B1,B2,1,{t:0.3});
 s+=ktKzT(B1[0]-4,B1[1]+12,base[0])+ktKzT(B2[0]-6,B2[1]+12,base[1])+ktKzT(P1[0],P1[1]-11,p1)+ktKzT(P2[0]-2,P2[1]-11,p2);
 const pr=/([A-Z])([A-Z])\s*∥\s*([A-Z])([A-Z])/.exec(t);let ext='';if(pr&&m){const q=[[pr[1],pr[2]],[pr[3],pr[4]]].find(x=>x.some(c=>base.includes(c)));if(q){const e=q.find(c=>!base.includes(c)&&c!==p1&&c!==p2);if(e){ext=e;s+=ktKzL(B2,[190,116],{w:1.6})+ktKzDot([190,116],{r:2.4})+ktKzT(190,128,e);}}}
 const fig=ktKzSvg(200,136,'平行線と面積の図',s);
 const cap0=ktKzCap(`2つの三角形（黄色・水色）は、底辺（${ktKzC('青の線',ktKzB)}）が同じ。頂点が底辺に平行な直線の上にあるので、高さ（${ktKzC('朱の点線',ktKzR)}）も同じ`);
 const cap=ktKzCap(`△${p1}${base.join('')}（黄色）と △${p2}${base.join('')}（水色）は、底辺 ${ktKzC(base.join(''),ktKzB)}（青の線）が同じ。${p1}${p2} が ${base.join('')} に平行なので、高さ（${ktKzC('朱の点線',ktKzR)}）も同じ`);
 return {fig,cap,cap0,L:[base[0],base[1],p1,p2].concat(ext?[ext]:[])};};
/* 中点連結定理：△ABC で M、N が AB、AC の中点 → MN∥BC、MN は BC の半分 */
ktKzZ.chuten=R=>{const t=ktKzTx(R);let A='A',Bv='B',Cv='C',M='M',N='N';
 const m=/△([A-Z]{3})\s*で、?\s*([A-Z])、\s*([A-Z])\s*が(?:それぞれ)?\s*辺\s*([A-Z]{2})、\s*([A-Z]{2})\s*の中点/.exec(t);
 if(m){const s1=m[4],s2=m[5],ap=[...s1].find(c=>s2.includes(c));if(ap){A=ap;Bv=[...s1].find(c=>c!==ap);Cv=[...s2].find(c=>c!==ap);M=m[2];N=m[3];}}
 const PA=[96,24],PB=[22,124],PC=[178,124],PM=ktKzMid(PA,PB),PN=ktKzMid(PA,PC),g=ktKzG3([PA,PB,PC]);let s='';
 s+=ktKzPg([PA,PB,PC])+ktKzL(PB,PC,{c:ktKzB,w:3})+ktKzL(PM,PN,{c:ktKzR,w:3});
 s+=ktKzTick(PA,PM,1)+ktKzTick(PM,PB,1)+ktKzTick(PA,PN,2)+ktKzTick(PN,PC,2)+ktKzPar(PM,PN,1,{c:ktKzR})+ktKzPar(PB,PC,1,{c:ktKzB});
 s+=ktKzLab(PA,g,A)+ktKzLab(PB,g,Bv)+ktKzLab(PC,g,Cv)+ktKzT(PM[0]-12,PM[1],M)+ktKzT(PN[0]+12,PN[1],N);
 return {fig:ktKzSvg(200,142,'中点連結定理の図',s),cap:ktKzCap(`${ktKzC(M+N,ktKzR)}（朱の線）と ${ktKzC(Bv+Cv,ktKzB)}（青の線）は平行。${M+N} の長さは ${Bv+Cv} の半分`),cap0:ktKzCap(`2辺の中点を結ぶ線（${ktKzC('朱の線',ktKzR)}）と残りの辺（${ktKzC('青の線',ktKzB)}）は平行。長さは半分`),L:[A,Bv,Cv,M,N]};};
/* 文の中の「比に出てくる大文字2つ」（後ろに ：＝ がある、または前に ：＝ がある）を頭から順に拾う。
   2026-12-14 川上さん 12:06・12:14 OK：前は正規表現の「後ろ読み」で拾っていた。Safari 16.3 までの iPad は後ろ読みが文法エラーになり、toku_app.js が丸ごと動かなかった（知らせ No.1098）。
   拾う物と順は前の正規表現と同じ（ジョブス用/テスト/20261214_後ろ読みなしの拾い方/kurabe.js で 31 万件を比べてちがい 0）。
   ★このファイルにも、ほかの js・html にも、正規表現の後ろ読み（かっこ・はてな・小なり で始まる形）を書かない。コメントにも記号のまま書かない（点検の grep に当たる） */
const ktKzHi2=t=>{t=String(t==null?'':t);const o=[],cap=/[A-Z]/,sep=/[：:＝]/,sp=/\s/;let i=0;
 while(i<t.length-1){if(cap.test(t[i])&&cap.test(t[i+1])){let j=i+2;while(j<t.length&&sp.test(t[j]))j++;let k=i-1;while(k>=0&&sp.test(t[k]))k--;
   if((j<t.length&&sep.test(t[j]))||(k>=0&&sep.test(t[k]))){o.push(t[i]+t[i+1]);i+=2;continue;}}
  i++;}
 return o;};
/* 平行線と線分の比：DE∥BC → AD：AB＝AE：AC＝DE：BC */
ktKzZ.senbunHi=R=>{const t=ktKzTx(R);let A='A',Bv='B',Cv='C',D='D',E='E';
 const p=/([A-Z])([A-Z])\s*∥\s*([A-Z])([A-Z])/.exec(t);
 if(p){const sm=[p[1],p[2]],bg=[p[3],p[4]];const cnt={};ktKzHi2(t).forEach(x=>[...x].forEach(c=>cnt[c]=(cnt[c]||0)+1));
  const tri=/△([A-Z]{3})/.exec(t);let ap=null;if(tri)ap=[...tri[1]].find(c=>!sm.includes(c)&&!bg.includes(c));
  if(!ap){const ks=Object.keys(cnt).filter(c=>!sm.includes(c)&&!bg.includes(c)).sort((a,b)=>cnt[b]-cnt[a]);ap=ks[0];}
  if(ap){A=ap;let d1=sm[0],d2=sm[1],b1=bg[0],b2=bg[1];
   const pr=new RegExp(ap+'([A-Z])\\s*[：:]\\s*'+ap+'([A-Z])','g');let q,pairs=[];while((q=pr.exec(t)))pairs.push([q[1],q[2]]);
   const hit=pairs.find(x=>sm.includes(x[0])&&bg.includes(x[1]))||pairs.find(x=>sm.includes(x[1])&&bg.includes(x[0]));
   if(hit){const s0=sm.includes(hit[0])?hit[0]:hit[1],b0=bg.includes(hit[1])?hit[1]:hit[0];d1=s0;b1=b0;d2=sm.find(c=>c!==s0);b2=bg.find(c=>c!==b0);}
   D=d1;E=d2;Bv=b1;Cv=b2;}}
 const PA=[96,24],PB=[22,124],PC=[178,124],PD=ktKzAt(PA,PB,0.42),PE=ktKzAt(PA,PC,0.42),g=ktKzG3([PA,PB,PC]);let s='';
 s+=ktKzPg([PA,PB,PC])+ktKzL(PB,PC,{c:ktKzB,w:3})+ktKzL(PD,PE,{c:ktKzR,w:3})+ktKzPar(PD,PE,1,{c:ktKzR})+ktKzPar(PB,PC,1,{c:ktKzB});
 s+=ktKzLab(PA,g,A)+ktKzLab(PB,g,Bv)+ktKzLab(PC,g,Cv)+ktKzT(PD[0]-12,PD[1],D)+ktKzT(PE[0]+12,PE[1],E);
 return {fig:ktKzSvg(200,142,'平行線と線分の比の図',s),cap:ktKzCap(`${ktKzC(D+E,ktKzR)}（朱の線）と ${ktKzC(Bv+Cv,ktKzB)}（青の線）が平行`),cap0:ktKzCap(`${ktKzC('朱の線',ktKzR)}と${ktKzC('青の線',ktKzB)}が平行`),L:[A,Bv,Cv,D,E]};};
/* 相似：対応する角が等しい2つの三角形（小・大） */
ktKzZ.soji=R=>{const t=ktKzTx(R)+' '+ktKzTg(R);let a=['A','B','C'],b=['D','E','F'];const m=/△([A-Z]{3})\s*∽\s*△([A-Z]{3})/.exec(t);if(m){a=[...m[1]];b=[...m[2]];}
 const T1=[[40,52],[18,108],[80,108]],k=1.45,T2=T1.map(p=>[118+(p[0]-18)*1.3,108-(108-p[1])*1.3]);let s='';
 [T1,T2].forEach((T,i)=>{const g=ktKzG3(T),L=i?b:a;s+=ktKzPg(T)+ktKzArc(T[0],T[1],T[2],{r:i?13:10,c:ktKzR,w:2})+ktKzArc(T[1],T[0],T[2],{r:i?12:9,c:ktKzB,w:2})+ktKzArc(T[1],T[0],T[2],{r:i?16:13,c:ktKzB,w:2});
  s+=ktKzLab(T[0],g,L[0])+ktKzLab(T[1],g,L[1])+ktKzLab(T[2],g,L[2]);});
 return {fig:ktKzSvg(214,134,'相似な三角形の図',s),cap:ktKzCap(`${ktKzC('∠'+a[0]+'＝∠'+b[0],ktKzR)}（朱の印）、${ktKzC('∠'+a[1]+'＝∠'+b[1],ktKzB)}（青の印）。形が同じで大きさだけがちがう`),cap0:ktKzCap(`同じ色の印の角が等しい（${ktKzC('朱の印',ktKzR)}・${ktKzC('青の印',ktKzB)}）。形が同じで大きさだけがちがう`),L:a.concat(b)};};
/* 三角形の外角＝となりにない2つの内角の和 */
ktKzZ.gaikaku=R=>{const A=[122,24],B=[30,108],C=[108,108],D=[206,108],GR='#15803d';let s='';
 s+=ktKzArc(A,B,C,{r:24,c:ktKzB,fill:.2})+ktKzArc(B,A,C,{r:28,c:GR,fill:.2})+ktKzArc(C,D,A,{r:26,c:ktKzR,fill:.2});
 s+=ktKzPg([A,B,C],{w:2.4})+ktKzL(C,D,{w:2.4})+ktKzArc(A,B,C,{r:24,c:ktKzB,w:2.4})+ktKzArc(B,A,C,{r:28,c:GR,w:2.4})+ktKzArc(C,D,A,{r:26,c:ktKzR,w:2.4});
 s+=ktKzT(106,14,'a',{s:20,c:ktKzB,it:1})+ktKzT(16,112,'b',{s:20,c:GR,it:1})+ktKzT(166,78,'a+b',{s:20,c:ktKzR,it:1});
 return {fig:ktKzSvg(214,126,'三角形の外角の図',s),cap:'',L:[]};};
/* 三角形の内角の和 */
ktKzZ.naikaku=R=>{const A=[80,16],B=[14,104],C=[186,104];let s='';
 s+=ktKzPg([A,B,C])+ktKzArc(A,B,C,{r:13,m:'●',rm:24})+ktKzArc(B,A,C,{r:15,m:'○',rm:26})+ktKzArc(C,A,B,{r:15,m:'△',rm:30});
 s+=ktKzT(100,124,'●＋○＋△＝180°',{s:13});return {fig:ktKzSvg(200,134,'三角形の内角の和の図',s),L:[]};};
/* 一直線の角は 180°：∠AEC＋∠DEC */
ktKzZ.itchoku=R=>{const t=ktKzTx(R);const m=/∠([A-Z])([A-Z])([A-Z])\s*\+\s*∠([A-Z])([A-Z])([A-Z])/.exec(t);
 const O=[100,92],Lp=[14,92],Rp=[186,92],Cp=[138,24];let s='',L=[],cap='';
 s+=ktKzL(Lp,Rp)+ktKzL(O,Cp)+ktKzArc(O,Lp,Cp,{r:20,w:1.8,m:'●',rm:32,ms:14})+ktKzArc(O,Rp,Cp,{r:16,w:1.8,m:'○',rm:28,ms:14});
 if(m&&m[2]===m[5]){const v=m[2],s1=[m[1],m[3]],s2=[m[4],m[6]],c=s1.find(x=>s2.includes(x));if(c){const a=s1.find(x=>x!==c),d=s2.find(x=>x!==c);
  s+=ktKzT(Lp[0]+2,Lp[1]+13,a)+ktKzT(Rp[0]-2,Rp[1]+13,d)+ktKzT(Cp[0]+8,Cp[1]-6,c)+ktKzT(O[0],O[1]+14,v);L=[a,d,c,v];
  cap=ktKzCap(`∠${m[1]}${m[2]}${m[3]}（●）＋∠${m[4]}${m[5]}${m[6]}（○）＝180°`);}}
 if(!cap)cap=ktKzCap('一直線の上の角：●＋○＝180°');
 return {fig:ktKzSvg(200,120,'一直線の角の図',s),cap,L};};
/* 正三角形の角 */
ktKzZ.seisan=R=>{const A=[100,14],B=[36,124],C=[164,124];let s='';s+=ktKzPg([A,B,C])+ktKzTick(A,B,1)+ktKzTick(A,C,1)+ktKzTick(B,C,1);
 s+=ktKzArc(A,B,C,{r:13,m:'60°',rm:27})+ktKzArc(B,A,C,{r:13,m:'60°',rm:28})+ktKzArc(C,A,B,{r:13,m:'60°',rm:28});return {fig:ktKzSvg(200,136,'正三角形の図',s),L:[]};};
/* 二等辺三角形：2つの底角は等しい */
ktKzZ.nitohen=R=>{const A=[100,14],B=[50,120],C=[150,120];let s='';s+=ktKzPg([A,B,C])+ktKzTick(A,B,1)+ktKzTick(A,C,1);
 s+=ktKzArc(B,A,C,{r:14,c:ktKzR,w:2,m:'●',rm:25,mc:ktKzR})+ktKzArc(C,A,B,{r:14,c:ktKzR,w:2,m:'●',rm:25,mc:ktKzR});
 s+=ktKzT(100,134,'底角',{s:12,c:ktKzR});
 return {fig:ktKzSvg(200,146,'二等辺三角形の図',s),cap:ktKzCap(`等しい2辺（｜の印）の下の2つの底角（${ktKzC('●',ktKzR)}・朱の印）は等しい`),L:[]};};
/* 平行四辺形：性質・なるための条件（mode k＝角だけ） */
const ktKzPara=(mode)=>R=>{const t=ktKzTx(R)+' '+ktKzTg(R);let L=['A','B','C','D'];const m=/平行四辺形\s*([A-Z]{4})/.exec(t);if(m)L=[...m[1]];
 const A=[52,18],B=[16,104],C=[150,104],D=[186,18],g=ktKzG3([A,B,C,D]);let s='';s+=ktKzPg([A,B,C,D]);
 s+=ktKzPar(A,D,1)+ktKzPar(B,C,1)+ktKzPar(B,A,2)+ktKzPar(C,D,2);
 if(mode==='k'){s+=ktKzArc(A,B,D,{r:13,m:'○',rm:23})+ktKzArc(C,B,D,{r:13,m:'○',rm:23})+ktKzArc(B,A,C,{r:13,m:'●',rm:23})+ktKzArc(D,A,C,{r:13,m:'●',rm:23});}
 else{const O=ktKzMid(A,C);s+=ktKzL(A,C,{c:ktKzG,d:1,w:1.4})+ktKzL(B,D,{c:ktKzG,d:1,w:1.4})+ktKzTick(A,O,1,{c:ktKzG})+ktKzTick(O,C,1,{c:ktKzG})+ktKzTick(B,O,2,{c:ktKzG})+ktKzTick(O,D,2,{c:ktKzG});
  s+=ktKzArc(A,B,D,{r:11})+ktKzArc(C,B,D,{r:11})+ktKzArc(B,A,C,{r:11})+ktKzArc(B,A,C,{r:15})+ktKzArc(D,A,C,{r:11})+ktKzArc(D,A,C,{r:15});}
 s+=ktKzLab(A,g,L[0])+ktKzLab(B,g,L[1])+ktKzLab(C,g,L[2])+ktKzLab(D,g,L[3]);
 const mm=/交点\s*([A-Z])/.exec(t);if(mm&&mode!=='k'){const O=ktKzMid(A,C);s+=ktKzDot(O,{r:2.6})+ktKzT(O[0],O[1]+13,mm[1]);L.push(mm[1]);}
 const cap=mode==='k'?ktKzCap('向かい合う角は等しい。となり合う角は ●＋○＝180°'):ktKzCap('＞ の印の辺どうしが平行・向かい合う辺と角（同じ印）が等しい・対角線（点線）はまん中で交わる');
 return {fig:ktKzSvg(200,124,'平行四辺形の図',s),cap,L};};
ktKzZ.para=ktKzPara('');ktKzZ.paraK=ktKzPara('k');
/* 特別な平行四辺形（長方形・ひし形・正方形の対角線） */
const ktKzQuad=(kind,ox,oy,w)=>{let P,s='';if(kind==='ch'){P=[[ox,oy],[ox,oy+w*0.62],[ox+w,oy+w*0.62],[ox+w,oy]];}else if(kind==='hi'){const h=w*0.62;P=[[ox+w/2,oy-h*0.15],[ox,oy+h*0.4],[ox+w/2,oy+h*0.95],[ox+w,oy+h*0.4]];}else{const a=w*0.72;P=[[ox+(w-a)/2,oy-a*0.1],[ox+(w-a)/2,oy+a*0.9],[ox+(w+a)/2,oy+a*0.9],[ox+(w+a)/2,oy-a*0.1]];}
 const O=ktKzMid(P[0],P[2]);s+=ktKzPg(P)+ktKzL(P[0],P[2],{w:1.4})+ktKzL(P[1],P[3],{w:1.4});
 if(kind!=='hi')[P[0],P[1],P[2],P[3]].forEach(p=>s+=ktKzTick(p,O,1));
 if(kind!=='ch')s+=ktKzRt(O,P[0],P[3],{s:6});return s;};
ktKzZ.tokubetsu=R=>{const tg=ktKzTg(R)+' '+ktKzTx(R);let s='';
 if(/正方形の対角線/.test(tg)){const P=[[50,20],[50,110],[140,110],[140,20]];s+=ktKzPg(P)+ktKzL(P[0],P[2],{c:ktKzR,w:2.6})+ktKzRt(P[1],P[0],P[2]);
  s+=ktKzT(36,65,'1',{s:14})+ktKzT(95,124,'1',{s:14})+ktKzT(108,56,'√2',{s:14,c:ktKzR});return {fig:ktKzSvg(200,134,'正方形の対角線の図',s),cap:ktKzCap(`1辺が 1 のとき、対角線（${ktKzC('朱の線',ktKzR)}）は √2`),L:[]};}
 const one=/ひし形の対角線/.test(tg)?'hi':/長方形の対角線/.test(tg)?'ch':null;
 if(one){s+=ktKzQuad(one,40,24,120);return {fig:ktKzSvg(200,128,one==='hi'?'ひし形の対角線の図':'長方形の対角線の図',s),cap:ktKzCap(one==='hi'?'ひし形の対角線は、垂直に交わり、まん中で交わる':'長方形の対角線は、長さが等しく、まん中で交わる'),L:[]};}
 s+=ktKzQuad('ch',4,22,60)+ktKzQuad('hi',72,20,60)+ktKzQuad('sq',140,24,60);
 s+=ktKzT(33,92,'長方形',{s:12})+ktKzT(100,92,'ひし形',{s:12})+ktKzT(167,92,'正方形',{s:12});
 return {fig:ktKzSvg(200,102,'特別な平行四辺形の対角線の図',s),cap:ktKzCap('対角線：長方形＝長さが等しい・ひし形＝垂直に交わる・正方形＝その両方'),L:[]};};
/* おうぎ形 */
ktKzZ.ougi=R=>{const O=[84,76],r=58,a1=-150*Math.PI/180,a2=-40*Math.PI/180,P1=[O[0]+r*Math.cos(a1),O[1]+r*Math.sin(a1)],P2=[O[0]+r*Math.cos(a2),O[1]+r*Math.sin(a2)];let s='';
 s+=`<circle cx="${O[0]}" cy="${O[1]}" r="${r}" fill="none" stroke="${ktKzG}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
 s+=`<path d="M${O[0]} ${O[1]} L${ktKzF(P1[0])} ${ktKzF(P1[1])} A${r} ${r} 0 0 1 ${ktKzF(P2[0])} ${ktKzF(P2[1])} Z" fill="${ktKzFG}" stroke="${ktKzK}" stroke-width="1.8"/>`;
 s+=`<path d="M${ktKzF(P1[0])} ${ktKzF(P1[1])} A${r} ${r} 0 0 1 ${ktKzF(P2[0])} ${ktKzF(P2[1])}" fill="none" stroke="${ktKzR}" stroke-width="3.2"/>`;
 s+=ktKzArcD(O,a1,a2-a1,{r:14})+ktKzT(O[0]+4,O[1]-26,'中心角',{s:12})+ktKzT(P2[0]+22,P2[1]+22,'半径',{s:12})+ktKzT(O[0],O[1]-r-9,'弧',{s:13,c:ktKzR});
 s+=ktKzDot(O,{r:2.4});
 return {fig:ktKzSvg(200,140,'おうぎ形の図',s),cap:ktKzCap(`点線の円の一部。弧（${ktKzC('朱の線',ktKzR)}）と面積は、円の「中心角 ÷ 360」の分`),L:[]};};
/* 角錐・円錐の体積（底面と高さ） */
ktKzZ.sui=R=>{let s='';const A=[50,16],b=[[14,112],[64,124],[90,104],[40,94]],H=[52,109];
 s+=ktKzPg(b,{f:ktKzFG,w:1.4})+ktKzL(b[2],b[3],{d:1,w:1.2})+ktKzL(b[3],b[0],{d:1,w:1.2})+ktKzL(A,b[0])+ktKzL(A,b[1])+ktKzL(A,b[2])+ktKzL(A,b[3],{d:1,w:1.2});
 s+=ktKzL(A,H,{c:ktKzR,d:1,w:2})+ktKzT(50,134,'角錐',{s:12});
 const C=[150,16],E=[150,110];s+=`<ellipse cx="${E[0]}" cy="${E[1]}" rx="38" ry="11" fill="${ktKzFG}" stroke="${ktKzK}" stroke-width="1.4"/>`+ktKzL(C,[112,110])+ktKzL(C,[188,110])+ktKzL(C,E,{c:ktKzR,d:1,w:2})+ktKzRt(E,C,[188,110],{s:6,c:ktKzR});
 s+=ktKzT(150,134,'円錐',{s:12});
 return {fig:ktKzSvg(200,144,'角錐と円錐の図',s),cap:ktKzCap(`底面（灰色）と、頂点から底面に垂直な高さ（${ktKzC('朱の点線',ktKzR)}）を使う`),L:[]};};
/* 円錐の側面積：母線と底面の半径 */
ktKzZ.sokumen=R=>{let s='';const A=[100,14],E=[100,112];s+=`<ellipse cx="${E[0]}" cy="${E[1]}" rx="52" ry="13" fill="${ktKzFG}" stroke="${ktKzK}" stroke-width="1.4"/>`+ktKzL(A,[48,112])+ktKzL(A,[152,112],{c:ktKzR,w:3});
 s+=ktKzL(E,[152,112],{c:ktKzB,w:3})+ktKzDot(E,{r:2.2})+ktKzT(140,56,'母線',{s:12,c:ktKzR,a:'start'})+ktKzT(126,136,'半径',{s:12,c:ktKzB});
 return {fig:ktKzSvg(200,146,'円錐の母線と半径の図',s),cap:ktKzCap(`${ktKzC('母線',ktKzR)}（朱の線）×${ktKzC('底面の半径',ktKzB)}（青の線）×π`),L:[]};};
/* 柱の表面積（円柱の展開図） */
ktKzZ.hyomenChu=R=>{let s='';const x0=34,x1=166,y0=42,y1=92;s+=`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="#fff" stroke="${ktKzK}" stroke-width="1.8"/>`+ktKzL([x0,y0],[x1,y0],{c:ktKzR,w:3});
 s+=`<circle cx="70" cy="${y0-17}" r="17" fill="${ktKzFG}" stroke="${ktKzR}" stroke-width="3"/><circle cx="70" cy="${y1+17}" r="17" fill="${ktKzFG}" stroke="${ktKzK}" stroke-width="1.8"/>`;
 s+=ktKzT(100,67,'側面',{s:13})+ktKzT(70,y0-17,'底面',{s:12})+ktKzT(70,y1+17,'底面',{s:12})+ktKzT(132,y0-10,'横',{s:12,c:ktKzR});
 return {fig:ktKzSvg(200,132,'円柱の展開図',s),cap:ktKzCap(`底面は2つ。側面の長方形の横（${ktKzC('朱の線',ktKzR)}）＝底面のまわり（${ktKzC('朱の線',ktKzR)}）`),L:[]};};
/* 錐の表面積（円錐の展開図） */
ktKzZ.hyomenSui=R=>{let s='';const O=[70,20],r=78,a1=40*Math.PI/180,a2=140*Math.PI/180,P1=[O[0]+r*Math.cos(a1),O[1]+r*Math.sin(a1)],P2=[O[0]+r*Math.cos(a2),O[1]+r*Math.sin(a2)];
 s+=`<path d="M${O[0]} ${O[1]} L${ktKzF(P1[0])} ${ktKzF(P1[1])} A${r} ${r} 0 0 1 ${ktKzF(P2[0])} ${ktKzF(P2[1])} Z" fill="#fff" stroke="${ktKzK}" stroke-width="1.8"/>`;
 s+=`<circle cx="${ktKzF(O[0])}" cy="${ktKzF(O[1]+r+20)}" r="20" fill="${ktKzFG}" stroke="${ktKzK}" stroke-width="1.8"/>`+ktKzT(O[0],O[1]+46,'側面',{s:13})+ktKzT(O[0],O[1]+r+20,'底面',{s:12});
 s+=ktKzT(150,70,'底面は',{s:12,a:'start'})+ktKzT(150,86,'1つ',{s:12,a:'start'});
 return {fig:ktKzSvg(200,146,'円錐の展開図',s),L:[]};};
/* 球 */
ktKzZ.kyu=R=>{let s='';const O=[100,66],r=52;s+=`<circle cx="${O[0]}" cy="${O[1]}" r="${r}" fill="none" stroke="${ktKzK}" stroke-width="1.8"/><ellipse cx="${O[0]}" cy="${O[1]}" rx="${r}" ry="13" fill="none" stroke="${ktKzG}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
 s+=ktKzL(O,[O[0]+r,O[1]],{w:2})+ktKzDot(O,{r:2.4})+ktKzT(O[0]+r/2,O[1]-10,'半径',{s:12});
 /* 語呂合わせ（川上さん 2026-12-30 17:33「球の公式は語呂合わせの覚え方あるでしょ。調べて、人気のやつ入れてください。」・18:59 本番にも入れる＝MG ア）：上＝語呂、下＝式のどこか */
 const g=ktKzTg(R)+ktKzTx(R),tb=(n,A)=>`<div style="margin-top:4px">覚え方（${n}）</div><table style="border-collapse:collapse;margin:2px 0;text-align:center">${[0,1].map(i=>`<tr>${A.map(x=>`<td style="border:1px solid currentColor;padding:2px 8px;white-space:nowrap${i?'':';font-weight:700'}">${x[i]}</td>`).join('')}</tr>`).join('')}</table>`,rows=[];
 if(/体積/.test(g))rows.push(tb('体積',[['身の上に','3分の'],['心配','4π'],['ある','半径の'],['参上','3乗']]));
 if(/表面積/.test(g))rows.push(tb('表面積',[['心配','4π'],['ある','半径の'],['事情','2乗']]));
 return {fig:ktKzSvg(200,128,'球の図',s),rows,L:[]};};
/* 円の面積と円周 */
ktKzZ.en=R=>{let s='';const O=[90,64],r=50;s+=`<circle cx="${O[0]}" cy="${O[1]}" r="${r}" fill="${ktKzFG}" stroke="${ktKzR}" stroke-width="3"/>`+ktKzL(O,[O[0]+r,O[1]],{w:2})+ktKzDot(O,{r:2.4});
 s+=ktKzT(O[0]+r/2,O[1]-10,'半径',{s:12})+ktKzT(O[0]+r+10,O[1]-40,'円周',{s:12,c:ktKzR,a:'start'});
 return {fig:ktKzSvg(200,124,'円の図',s),cap:ktKzCap(`円周（${ktKzC('朱の線',ktKzR)}）の長さと、中の面積（灰色）`),L:[]};};
/* 三平方の定理 */
ktKzZ.sanheiho=R=>{let s='';const C=[40,112],A=[40,24],B=[170,112];s+=ktKzPg([A,B,C])+ktKzRt(C,A,B,{s:9});
 s+=ktKzT(100,126,'a',{it:1,s:16})+ktKzT(28,68,'b',{it:1,s:16})+ktKzT(114,56,'c',{it:1,s:16})+ktKzT(140,50,'（斜辺）',{s:12,a:'start'});
 return {fig:ktKzSvg(200,136,'直角三角形の図',s),cap:ktKzCap('斜辺 c は、直角の向かいの辺（いちばん長い辺）'),L:[]};};
/* 円周角の定理 */
ktKzZ.enshu=R=>{let s='';const O=[96,70],r=54,pt=d=>[O[0]+r*Math.cos(d*Math.PI/180),O[1]+r*Math.sin(d*Math.PI/180)];const A=pt(150),B=pt(30),P=pt(-115),Q=pt(-65);
 s+=`<circle cx="${O[0]}" cy="${O[1]}" r="${r}" fill="none" stroke="${ktKzK}" stroke-width="1.6"/>`;
 s+=`<path d="M${ktKzF(B[0])} ${ktKzF(B[1])} A${r} ${r} 0 0 1 ${ktKzF(A[0])} ${ktKzF(A[1])}" fill="none" stroke="${ktKzR}" stroke-width="3.2"/>`;
 s+=ktKzL(P,A)+ktKzL(P,B)+ktKzL(Q,A)+ktKzL(Q,B)+ktKzL(O,A,{c:ktKzG})+ktKzL(O,B,{c:ktKzG})+ktKzDot(O,{r:2.4});
 s+=ktKzArc(P,A,B,{r:14,m:'●',rm:23,ms:12})+ktKzArc(Q,A,B,{r:14,m:'●',rm:23,ms:12})+ktKzArc(O,A,B,{r:12,m:'●●',rm:22,ms:12});
 s+=ktKzLab(A,O,'A')+ktKzLab(B,O,'B')+ktKzLab(P,O,'P')+ktKzLab(Q,O,'Q')+ktKzT(O[0],O[1]-12,'O',{s:12})+ktKzT(O[0],O[1]+r+12,'弧',{s:12,c:ktKzR});
 return {fig:ktKzSvg(200,150,'円周角の図',s),cap:ktKzCap(`同じ弧（${ktKzC('朱の線',ktKzR)}）に対する円周角 ● はどれも等しく、中心角 ●● の半分`),L:['A','B','P','Q','O']};};
/* y＝ax² の開く向き */
ktKzZ.houbutsu=R=>{let s='';const mk=(ox,a,lab,txt)=>{const A=ktKzAx({x0:-2.4,x1:2.4,y0:a>0?-0.6:-3.2,y1:a>0?3.2:0.6,u:17});let g=A.s+ktKzCv(A,x=>a*x*x,-2.4,2.4,{ymin:a>0?-0.6:-3.2,ymax:a>0?3.2:0.6,w:2.4});
  return `<g transform="translate(${ox},0)">${g}${ktKzT(A.W/2,A.H+10,lab,{s:13})}${ktKzT(A.W/2,A.H+26,txt,{s:12})}</g>`;};
 s+=mk(0,0.5,'a＞0','上に開く')+mk(102,-0.5,'a＜0','下に開く');return {fig:ktKzSvg(204,140,'放物線の開く向きの図',s),L:[]};};
/* 原点がいちばん下（上）の点：x の変域に 0 があると、y の変域のはしは 0 ／ 0 をふくまない変域 ／ x の絶対値が大きいほど */
const ktKzHen=(a,x0,x1,cap)=>R=>{const ya=[a*x0*x0,a*x1*x1],ymax=Math.max(0,...ya),ymin=Math.min(0,...ya),inc=x0<=0&&x1>=0;
 const yl=inc?(a>0?[0,ymax]:[ymin,0]):[Math.min(...ya),Math.max(...ya)];
 const A=ktKzAx({x0:-3.4,x1:3.4,y0:a>0?-0.8:-4.6,y1:a>0?4.6:0.8,u:16});let s=A.s;
 s+=ktKzCv(A,x=>a*x*x,-3.2,3.2,{c:ktKzG,w:1.4,ymin:a>0?-0.8:-4.6,ymax:a>0?4.6:0.8})+ktKzCv(A,x=>a*x*x,x0,x1,{c:ktKzR,w:3.4});
 s+=ktKzDot([A.X(x0),A.Y(a*x0*x0)],{c:ktKzR})+ktKzDot([A.X(x1),A.Y(a*x1*x1)],{c:ktKzR});
 s+=ktKzL([A.X(0)+6,A.Y(yl[0])],[A.X(0)+6,A.Y(yl[1])],{c:ktKzB,w:4});if(inc)s+=ktKzDot([A.X(0),A.Y(0)],{c:ktKzK,r:3.6});
 [[x0,a*x0*x0],[x1,a*x1*x1]].forEach(p=>{s+=ktKzL([A.X(p[0]),A.Y(p[1])],[A.X(0),A.Y(p[1])],{c:ktKzG,d:1,w:1});});
 return {fig:ktKzSvg(Math.ceil(A.W),Math.ceil(A.H),'関数 y＝ax² の変域の図',s),cap:ktKzCap(cap(ktKzC,ktKzR,ktKzB)),L:[]};};
ktKzZ.henShita=ktKzHen(0.25,-2,4,(C,r,b)=>`x の変域（${C('朱の線',r)}）に 0 があると、y の変域（${C('青の線',b)}）のはしは 0（原点がいちばん下）`);
ktKzZ.henUe=ktKzHen(-0.25,-2,4,(C,r,b)=>`x の変域（${C('朱の線',r)}）に 0 があると、y の変域（${C('青の線',b)}）のはしは 0（原点がいちばん上）`);
ktKzZ.hen0nashi=ktKzHen(0.25,1,4,(C,r,b)=>`x の変域（${C('朱の線',r)}）に 0 がないと、y の変域（${C('青の線',b)}）は両はしの y の値で決まる`);
ktKzZ.zettaiDai=ktKzHen(0.25,-2,4,(C,r,b)=>`上に開くグラフ：0 から遠いはしで y がいちばん大きい（${C('青の線',b)}のいちばん上）`);
ktKzZ.zettaiSho=ktKzHen(-0.25,-2,4,(C,r,b)=>`下に開くグラフ：0 から遠いはしで y がいちばん小さい（${C('青の線',b)}のいちばん下）`);
/* x 軸・y 軸に平行な線分 */
const ktKzJiku=ax=>R=>{const A=ktKzAx({x0:-2,x1:4,y0:-2,y1:4,u:17,grid:1});let s=A.s;const P=ax==='y'?[[2,3],[2,-1]]:[[-1,2],[3,2]];
 s+=ktKzL([A.X(P[0][0]),A.Y(P[0][1])],[A.X(P[1][0]),A.Y(P[1][1])],{c:ktKzR,w:3})+P.map(p=>ktKzDot([A.X(p[0]),A.Y(p[1])],{c:ktKzR})).join('');
 s+=ax==='y'?ktKzT(A.X(2)+8,A.Y(3)-10,'(2, 3)',{s:12,a:'start'})+ktKzT(A.X(2)+8,A.Y(-1)+10,'(2, −1)',{s:12,a:'start'}):ktKzT(A.X(-1),A.Y(2)-12,'(−1, 2)',{s:12})+ktKzT(A.X(3),A.Y(2)-12,'(3, 2)',{s:12});
 return {fig:ktKzSvg(Math.ceil(A.W)+14,Math.ceil(A.H),ax==='y'?'y 軸に平行な線分の図':'x 軸に平行な線分の図',s),cap:ktKzCap(ax==='y'?`y 軸に平行な線分（${ktKzC('朱の線',ktKzR)}）：両はしの x 座標が同じ`:`x 軸に平行な線分（${ktKzC('朱の線',ktKzR)}）：両はしの y 座標が同じ`),L:[]};};
ktKzZ.jikuY=ktKzJiku('y');ktKzZ.jikuX=ktKzJiku('x');
/* 比例定数（傾き）が分数：分母の数だけ x を増やすと、y は分子の数だけ増える */
ktKzZ.bunsuKatamuki=R=>{const t=ktKzTx(R);let p=2,q=3;const m=/\((\d+)\/(\d+)\)/.exec(t);if(m&&+m[2]>1&&+m[2]<=4&&+m[1]<+m[2]*2){p=+m[1];q=+m[2];}
 const A=ktKzAx({x0:-1,x1:q*2+0.6,y0:-1,y1:p*2+0.6,u:Math.min(18,150/(q*2+2)),grid:1});let s=A.s;
 s+=ktKzCv(A,x=>p/q*x,0,q*2+0.6,{w:2.2,ymin:-1,ymax:p*2+0.6});
 s+=ktKzL([A.X(0),A.Y(0)],[A.X(q),A.Y(0)],{c:ktKzR,w:3})+ktKzL([A.X(q),A.Y(0)],[A.X(q),A.Y(p)],{c:ktKzB,w:3})+ktKzDot([A.X(q),A.Y(p)]);
 s+=ktKzT(A.X(q/2),A.Y(0)+12,`右へ ${q}`,{s:12,c:ktKzR})+ktKzT(A.X(q)+6,A.Y(p/2),`上へ ${p}`,{s:12,c:ktKzB,a:'start'});
 return {fig:ktKzSvg(Math.ceil(A.W)+36,Math.ceil(A.H)+6,'傾きが分数の直線の図',s),cap:ktKzCap(`x を分母の ${q} だけ増やす（${ktKzC('朱の線',ktKzR)}）と、y は分子の ${p} だけ増える（${ktKzC('青の線',ktKzB)}）`),L:[]};};
/* 直線は2点で決まる・原点を通る直線・y 軸との交点・軸との交点・目もりの交点 */
const ktKzLine=mode=>R=>{const A=ktKzAx({x0:-3,x1:4,y0:-2,y1:5,u:16,grid:mode==='me'?1:0,oq:mode==='gen'?'r':''});let s=A.s;const f=mode==='gen'?x=>1.5*x:x=>x+2;
 s+=ktKzCv(A,f,-3,4,{w:2.2,ymin:-2,ymax:5});let cap='';
 if(mode==='2ten'){s+=ktKzDot([A.X(-1),A.Y(1)],{c:ktKzR})+ktKzDot([A.X(2),A.Y(4)],{c:ktKzR});cap=`通る2点（${ktKzC('●',ktKzR)}）が決まると、直線は1本に決まる`;}
 if(mode==='gen'){s+=ktKzDot([A.X(0),A.Y(0)],{c:ktKzR});cap=`原点（${ktKzC('●',ktKzR)}）を通る直線は y＝ax（切片が 0）`;}
 if(mode==='ysep'){s+=ktKzDot([A.X(0),A.Y(2)],{c:ktKzR})+ktKzT(A.X(0)+8,A.Y(2)+2,'(0, b)',{s:12,c:ktKzR,a:'start'});cap=`y 軸との交点（${ktKzC('●',ktKzR)}）は x 座標が 0、y 座標が切片 b`;}
 if(mode==='jiku'){s+=ktKzDot([A.X(0),A.Y(2)],{c:ktKzR})+ktKzDot([A.X(-2),A.Y(0)],{c:ktKzB})+ktKzT(A.X(0)+8,A.Y(2)+2,'(0, 切片)',{s:12,c:ktKzR,a:'start'})+ktKzT(A.X(-2),A.Y(0)+13,'y＝0',{s:12,c:ktKzB});
  cap=`y 軸との交点（${ktKzC('朱の●',ktKzR)}）は (0, 切片)。x 軸との交点（${ktKzC('青の●',ktKzB)}）は y に 0 を代入`;}
 if(mode==='me'){s+=[-2,-1,0,1,2].map(x=>ktKzDot([A.X(x),A.Y(x+2)],{c:ktKzR,r:2.8})).join('');cap=`x 座標も y 座標も整数の点（${ktKzC('●',ktKzR)}）を読む`;}
 return {fig:ktKzSvg(Math.ceil(A.W)+30,Math.ceil(A.H),'直線のグラフの図',s),cap:ktKzCap(cap),L:[]};};
ktKzZ.line2ten=ktKzLine('2ten');ktKzZ.lineGen=ktKzLine('gen');ktKzZ.lineYsep=ktKzLine('ysep');ktKzZ.lineJiku=ktKzLine('jiku');ktKzZ.lineMe=ktKzLine('me');
/* x 軸上の点 */
ktKzZ.xjikuJo=R=>{const A=ktKzAx({x0:-3,x1:4,y0:-2,y1:3,u:17});let s=A.s;s+=ktKzL([A.X(-3),A.Y(0)],[A.X(4),A.Y(0)],{c:ktKzR,w:3})+ktKzDot([A.X(2),A.Y(0)],{c:ktKzR})+ktKzT(A.X(2),A.Y(0)-13,'(2, 0)',{s:12,c:ktKzR});
 return {fig:ktKzSvg(Math.ceil(A.W)+10,Math.ceil(A.H),'x 軸上の点の図',s),cap:ktKzCap(`x 軸（${ktKzC('朱の線',ktKzR)}）の上の点は、y 座標が 0`),L:[]};};
/* 放物線の式は通る1点で決まる・グラフ上の点 */
ktKzZ.houbutsu1ten=R=>{const t=ktKzTx(R);let a=0.5;const m=/y=(-?)\((\d+)\/(\d+)\)x\^2/.exec(t);if(m)a=(m[1]?-1:1)*(+m[2])/(+m[3]);const neg=a<0;
 const px=2,py=a*px*px,lim=neg?{y0:-4.6,y1:0.8}:{y0:-0.8,y1:4.6},A=ktKzAx({x0:-3.4,x1:3.4,u:16,...lim});let s=A.s;
 s+=ktKzCv(A,x=>(neg?-1:1)*0.45*x*x,-3.4,3.4,{w:2.2,ymin:lim.y0,ymax:lim.y1});const P=[A.X(px),A.Y((neg?-1:1)*0.45*px*px)];
 s+=ktKzL(P,[A.X(px),A.Y(0)],{c:ktKzG,d:1,w:1.2})+ktKzL(P,[A.X(0),P[1]-0],{c:ktKzG,d:1,w:1.2})+ktKzDot(P,{c:ktKzR})+ktKzT(P[0]+6,P[1]+(neg?12:-10),'(x, y)',{s:12,c:ktKzR,a:'start'});
 return {fig:ktKzSvg(Math.ceil(A.W)+30,Math.ceil(A.H),'放物線の上の点の図',s),cap:ktKzCap(`グラフの上の点（${ktKzC('●',ktKzR)}）の x 座標と y 座標を式に代入すると、式が成り立つ`),L:[]};};
/* 区間のはし（● ふくむ・○ ふくまない） */
ktKzZ.hashi=R=>{const A=ktKzAx({x0:-0.6,x1:6,y0:-0.6,y1:4,u:18});let s=A.s;s+=ktKzL([A.X(0.5),A.Y(1)],[A.X(3),A.Y(1)],{w:2.6})+ktKzL([A.X(3),A.Y(3)],[A.X(5),A.Y(3)],{w:2.6});
 s+=ktKzDot([A.X(3),A.Y(1)],{open:1,r:3.8})+ktKzDot([A.X(3),A.Y(3)],{r:3.8})+ktKzDot([A.X(0.5),A.Y(1)],{r:3.8})+ktKzDot([A.X(5),A.Y(3)],{open:1,r:3.8});
 const y=A.H+14;s+=ktKzDot([18,y],{r:3.8})+ktKzT(26,y,'ふくむ',{s:12,a:'start'})+ktKzDot([92,y],{open:1,r:3.8})+ktKzT(100,y,'ふくまない',{s:12,a:'start'});
 return {fig:ktKzSvg(Math.ceil(A.W)+30,Math.ceil(A.H)+24,'グラフのはしの点の図',s),L:[]};};
/* 平均の速さ＝変化の割合（2点を結ぶ直線の傾き） */
ktKzZ.heikinHayasa=R=>{const A=ktKzAx({x0:-0.5,x1:4.6,y0:-0.6,y1:5.4,u:20});let s=A.s;const f=x=>0.3*x*x;s+=ktKzCv(A,f,0,4.2,{w:2.2,ymax:5.4});
 const P=[A.X(1),A.Y(f(1))],Q=[A.X(4),A.Y(f(4))];s+=ktKzL([P[0]-(Q[0]-P[0])*0.2,P[1]-(Q[1]-P[1])*0.2],[Q[0]+(Q[0]-P[0])*0.12,Q[1]+(Q[1]-P[1])*0.12],{c:ktKzR,w:2.4});
 s+=ktKzL(P,[Q[0],P[1]],{c:ktKzB,d:1,w:1.6})+ktKzL([Q[0],P[1]],Q,{c:ktKzB,d:1,w:1.6})+ktKzDot(P)+ktKzDot(Q);
 s+=ktKzT((P[0]+Q[0])/2,P[1]+12,'x の増加量',{s:12,c:ktKzB})+ktKzT(Q[0]+5,(P[1]+Q[1])/2,'y の',{s:12,c:ktKzB,a:'start'})+ktKzT(Q[0]+5,(P[1]+Q[1])/2+15,'増加量',{s:12,c:ktKzB,a:'start'});
 return {fig:ktKzSvg(Math.ceil(A.W)+46,Math.ceil(A.H)+4,'平均の速さの図',s),cap:ktKzCap(`平均の速さ＝2点を結ぶ直線（${ktKzC('朱の線',ktKzR)}）の傾き＝変化の割合`),L:[]};};
/* 式の形とグラフの形（放物線と直線） */
ktKzZ.katachi=R=>{const A=ktKzAx({x0:-3,x1:3,y0:-1,y1:4.6,u:17,oq:'r'});let s=A.s;s+=ktKzCv(A,x=>0.5*x*x,-2.8,2.8,{c:ktKzR,w:2.6,ymax:4.6})+ktKzCv(A,x=>x,-1,3,{c:ktKzB,w:2.6,ymin:-1,ymax:4.6});
 s+=ktKzT(A.X(-0.5),A.Y(4.4),'y＝ax²',{s:12,c:ktKzR,a:'end'})+ktKzT(A.X(2.6),A.Y(1.5),'y＝ax',{s:12,c:ktKzB,a:'start'});
 return {fig:ktKzSvg(Math.ceil(A.W)+34,Math.ceil(A.H),'放物線と直線の図',s),cap:ktKzCap(`${ktKzC('y＝ax²',ktKzR)}（朱の線）は曲線、${ktKzC('y＝ax',ktKzB)}（青の線）は直線`),L:[]};};
/* 交点の座標 */
ktKzZ.koten=R=>{const A=ktKzAx({x0:-3,x1:3.4,y0:-1,y1:5,u:17});let s=A.s;s+=ktKzCv(A,x=>0.5*x*x,-3.2,3.2,{c:ktKzR,w:2.4,ymax:5})+ktKzCv(A,x=>0.5*x+1.5,-3,3.4,{c:ktKzB,w:2.4,ymax:5});
 const xs=[0.5-Math.sqrt(3.25),0.5+Math.sqrt(3.25)];xs.forEach(x=>{s+=ktKzDot([A.X(x),A.Y(0.5*x*x)]);});
 return {fig:ktKzSvg(Math.ceil(A.W)+10,Math.ceil(A.H),'2つのグラフの交点の図',s),cap:ktKzCap(`${ktKzC('放物線',ktKzR)}（朱の線）と${ktKzC('直線',ktKzB)}（青の線）の交点（●）＝2つの式を連立方程式として解いた解`),L:[]};};
/* 中点の座標 */
ktKzZ.chutenZahyo=R=>{/* 2026-12-04 指摘3：「たして 2 でわる」でまん中になる理由が見えるように、数直線で「両はしから同じ長さ」を見せる */
 const t=ktKzTx(R).replace(/\\[ ,;!]/g,' ').replace(/−/g,'-');const m=/([A-Z])\s*\(\s*(-?\d+),\s*(-?\d+)\s*\)、\s*([A-Z])\s*\(\s*(-?\d+),\s*(-?\d+)\s*\)/.exec(t);
 let a=1,b=7;if(m){const x1=+m[2],x2=+m[5];if(x1!==x2&&(x1+x2)%2===0&&Math.abs(x2-x1)<=20){a=Math.min(x1,x2);b=Math.max(x1,x2);}}
 const md=(a+b)/2,d=(b-a)/2,L=20,W=220,u=(W-2*L)/(b-a+2),X=v=>L+(v-a+1)*u,y=74;let s='';
 s+=ktKzL([8,y],[W-8,y],{w:1.6})+`<polyline points="${W-14},${y-4} ${W-8},${y} ${W-14},${y+4}" fill="none" stroke="${ktKzK}" stroke-width="1.6"/>`;
 [a,md,b].forEach(v=>{s+=ktKzL([X(v),y-5],[X(v),y+5],{w:1.6});s+=ktKzT(X(v),y+18,String(v).replace('-','−'),{s:13});});
 s+=ktKzDot([X(a),y])+ktKzDot([X(b),y])+ktKzDot([X(md),y],{c:ktKzR});
 const N=v=>String(v).replace('-','−');const br=(p,q,c)=>ktKzL([X(p),y-14],[X(q),y-14],{c,w:2.4})+ktKzL([X(p),y-19],[X(p),y-9],{c,w:2})+ktKzL([X(q),y-19],[X(q),y-9],{c,w:2})+ktKzT((X(p)+X(q))/2,y-27,String(d),{s:13,c});
 s+=br(a,md,ktKzB)+br(md,b,ktKzB)+ktKzT(X(md),y+34,'まん中',{s:12,c:ktKzR});
 const lab=`${m?'x 座標 ':''}${N(a)} と ${N(b)}`;
 return {fig:ktKzSvg(W,118,'中点が両はしから同じ長さにあることを示す数直線',s),
  cap:ktKzCap(`${lab} のまん中（${ktKzC('●',ktKzR)}）は、両はしから${ktKzC('同じ長さ '+d,ktKzB)}（青の線）。(${a}＋${b})÷2＝${md} は ${a} と ${b} の平均。${a} に ${d} たしても、${b} から ${d} ひいても ${md} になるので、まん中になる。y 座標も同じように求める`.replace(/＋-(\d+)/g,'＋(−$1)').replace(/-(\d)/g,'−$1')),L:[]};};
/* 対称な点（y 軸・原点・x 軸） */
const ktKzTai=mode=>R=>{const A=ktKzAx({x0:-4,x1:4,y0:mode==='x'?-3.4:-3,y1:3.4,u:16,grid:mode!=='x'?1:0,oq:mode==='o'?'r':''});let s=A.s,cap='';
 if(mode==='x'){s+=ktKzCv(A,x=>0.4*x*x,-2.9,2.9,{c:ktKzR,w:2.4,ymax:3.4})+ktKzCv(A,x=>-0.4*x*x,-2.9,2.9,{c:ktKzB,w:2.4,ymin:-3.4});s+=ktKzT(A.X(2.6),A.Y(3.2),'y＝x²',{s:12,c:ktKzR,a:'start'})+ktKzT(A.X(2.6),A.Y(-3.2),'y＝−x²',{s:12,c:ktKzB,a:'start'});cap=`${ktKzC('y＝x²',ktKzR)}（朱の線）と ${ktKzC('y＝−x²',ktKzB)}（青の線）は x 軸について対称`;}
 else{const P=[2,2],Q=mode==='y'?[-2,2]:[-2,-2];s+=ktKzDot([A.X(P[0]),A.Y(P[1])])+ktKzDot([A.X(Q[0]),A.Y(Q[1])],{c:ktKzR})+ktKzL([A.X(P[0]),A.Y(P[1])],[A.X(Q[0]),A.Y(Q[1])],{c:ktKzG,d:1,w:1.2});
  s+=ktKzT(A.X(P[0]),A.Y(P[1])-12,'(p, q)',{s:12})+ktKzT(A.X(Q[0]),A.Y(Q[1])+(mode==='y'?-12:14),mode==='y'?'(−p, q)':'(−p, −q)',{s:12,c:ktKzR});
  cap=mode==='y'?`y 軸について対称な点（${ktKzC('●',ktKzR)}）：x 座標の符号だけが変わる`:`原点について対称な点（${ktKzC('●',ktKzR)}）：x 座標も y 座標も符号が変わる`;}
 return {fig:ktKzSvg(Math.ceil(A.W)+20,Math.ceil(A.H)+4,'対称な点の図',s),cap:ktKzCap(cap),L:[]};};
ktKzZ.taiY=ktKzTai('y');ktKzZ.taiO=ktKzTai('o');ktKzZ.taiX=ktKzTai('x');
/* 比例 y＝ax のグラフ・反比例のグラフ・平行な2直線 */
ktKzZ.hireiG=R=>{let s='';const mk=(ox,a,lab)=>{const A=ktKzAx({x0:-2.6,x1:2.6,y0:-2.6,y1:2.6,u:16,oq:a>0?'r':''});return `<g transform="translate(${ox},0)">${A.s}${ktKzCv(A,x=>a*x,-2.4,2.4,{w:2.4})}${ktKzT(A.W/2,A.H+8,lab.split('：')[0],{s:12})}${ktKzT(A.W/2,A.H+24,lab.split('：')[1],{s:12})}</g>`;};
 s+=mk(0,1,'a＞0：右上がり')+mk(104,-1,'a＜0：右下がり');return {fig:ktKzSvg(208,140,'比例のグラフの図',s),L:[]};};
ktKzZ.hanpireiG=R=>{let s='';const mk=(ox,a,lab)=>{const A=ktKzAx({x0:-3,x1:3,y0:-3,y1:3,u:15});return `<g transform="translate(${ox},0)">${A.s}${ktKzCv(A,x=>a/x,0.25,2.6,{w:2.4,ymin:-2.5,ymax:2.5})}${ktKzCv(A,x=>a/x,-2.6,-0.25,{w:2.4,ymin:-2.5,ymax:2.5})}${ktKzT(A.W/2,A.H+8,lab.split('：')[0],{s:12})}${ktKzT(A.W/2,A.H+24,lab.split('：')[1],{s:12})}</g>`;};
 s+=mk(0,1.2,'a＞0：右上と左下')+mk(112,-1.2,'a＜0：左上と右下');return {fig:ktKzSvg(228,150,'反比例のグラフの図',s),cap:ktKzCap('2つのなめらかな曲線（双曲線）。x 軸・y 軸とは交わらない'),L:[]};};
ktKzZ.heiko2=R=>{const A=ktKzAx({x0:-3,x1:4,y0:-3,y1:4,u:16,grid:1});let s=A.s;s+=ktKzCv(A,x=>0.5*x+2,-3,4,{c:ktKzR,w:2.4,ymin:-3,ymax:4})+ktKzCv(A,x=>0.5*x-1,-3,4,{c:ktKzB,w:2.4,ymin:-3,ymax:4});
 [[0,2,ktKzR],[0,-1,ktKzB]].forEach(q=>{s+=ktKzL([A.X(q[0]),A.Y(q[1])],[A.X(q[0]+2),A.Y(q[1])],{c:q[2],d:1,w:1.4})+ktKzL([A.X(q[0]+2),A.Y(q[1])],[A.X(q[0]+2),A.Y(q[1]+1)],{c:q[2],d:1,w:1.4});});
 return {fig:ktKzSvg(Math.ceil(A.W)+10,Math.ceil(A.H),'平行な2直線の図',s),cap:ktKzCap(`${ktKzC('朱の線',ktKzR)}と${ktKzC('青の線',ktKzB)}は、どちらも右へ 2 で上へ 1（傾きが同じ）→ 平行`),L:[]};};
/* 多角形の内角の和・外角の和・正多角形の外角 */
const ktKzPoly=(n,r,cx,cy,rot)=>{const P=[];for(let i=0;i<n;i++){const a=(rot||-90)*Math.PI/180+2*Math.PI*i/n;P.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}return P;};
ktKzZ.naikakuWa=R=>{const P=[[40,24],[14,86],[70,124],[150,104],[150,34]];let s=ktKzPg(P,{f:'#fff'});s+=ktKzL(P[0],P[2],{c:ktKzR,w:2})+ktKzL(P[0],P[3],{c:ktKzR,w:2});
 s+=ktKzT(178,56,'5角形',{s:12})+ktKzT(178,72,'→ 三角形',{s:12})+ktKzT(178,88,'3つ',{s:12});
 return {fig:ktKzSvg(204,136,'多角形の内角の和の図',s),cap:ktKzCap(`1つの頂点から対角線（${ktKzC('朱の線',ktKzR)}）をひくと、n 角形は (n−2) 個の三角形に分かれる`),L:[]};};
ktKzZ.gaikakuWa=R=>{const P=[[56,22],[18,74],[60,116],[132,100],[134,36]];let s=ktKzPg(P,{f:'#fff'});
 for(let i=0;i<5;i++){const a=P[i],b=P[(i+1)%5],v=ktKzSub(b,a),l=ktKzLen(v),e=[b[0]+v[0]/l*24,b[1]+v[1]/l*24];s+=ktKzL(b,e,{c:ktKzG,w:1.4});
  const n=P[(i+2)%5],a1=Math.atan2(v[1],v[0]),a2=Math.atan2(n[1]-b[1],n[0]-b[0]);let d=a2-a1;while(d<=-Math.PI)d+=2*Math.PI;while(d>Math.PI)d-=2*Math.PI;s+=ktKzArcD(b,a1,d,{r:15,c:ktKzR,w:2.4});}
 s+=ktKzT(178,60,'外角を',{s:12})+ktKzT(178,76,'全部たすと',{s:12})+ktKzT(178,92,'360°',{s:13,c:ktKzR});
 return {fig:ktKzSvg(212,140,'多角形の外角の図',s),cap:ktKzCap(`外角（${ktKzC('朱の印',ktKzR)}）の和は、何角形でも 360°`),L:[]};};
ktKzZ.seiGaikaku=R=>{const P=ktKzPoly(6,46,76,66,-90);let s=ktKzPg(P,{f:'#fff'});const a=P[1],b=P[2],v=ktKzSub(b,a),l=ktKzLen(v),e=[b[0]+v[0]/l*30,b[1]+v[1]/l*30];s+=ktKzL(b,e,{c:ktKzG,w:1.4});
 const a1=Math.atan2(v[1],v[0]),n=P[3],a2=Math.atan2(n[1]-b[1],n[0]-b[0]);s+=ktKzArcD(b,a1,a2-a1,{r:13,c:ktKzR,w:2.2});
 s+=ktKzT(170,50,'正六角形',{s:12})+ktKzT(170,68,'1つの外角',{s:12,c:ktKzR})+ktKzT(170,86,'＝360°÷6',{s:12,c:ktKzR});
 return {fig:ktKzSvg(212,132,'正多角形の外角の図',s),cap:ktKzCap(`正 n 角形の外角（${ktKzC('朱の印',ktKzR)}）は全部等しいので、1つ＝360°÷n`),L:[]};};
/* ちょうちょ型・ブーメラン型・星形 */
ktKzZ.chocho=R=>{const A=[30,20],B=[170,20],C=[30,120],D=[170,120];let s=ktKzL(A,D)+ktKzL(B,C)+ktKzL(A,B)+ktKzL(C,D);
 s+=ktKzArc(A,B,D,{r:13,m:'●',rm:22})+ktKzArc(B,A,C,{r:13,m:'○',rm:22})+ktKzArc(C,D,B,{r:13,m:'▲',rm:22})+ktKzArc(D,C,A,{r:13,m:'△',rm:22});
 return {fig:ktKzSvg(200,140,'ちょうちょ型の図',s),cap:ktKzCap('●＋○＝▲＋△（まん中の向かい合う角が等しいから）'),L:[]};};
ktKzZ.boomerang=R=>{const A=[100,14],B=[16,120],C=[184,120],D=[100,82];let s=ktKzPg([A,B,D,C]);
 s+=ktKzArc(A,B,C,{r:15,m:'●',rm:25})+ktKzArc(B,A,D,{r:20,m:'○',rm:31})+ktKzArc(C,A,D,{r:20,m:'△',rm:31});
 s+=ktKzArcD(D,Math.atan2(B[1]-D[1],B[0]-D[0]),-(2*Math.PI-(Math.atan2(C[1]-D[1],C[0]-D[0])-Math.atan2(B[1]-D[1],B[0]-D[0]))),{r:12,c:ktKzR,w:2})+ktKzT(100,114,'●＋○＋△',{s:12,c:ktKzR});
 return {fig:ktKzSvg(200,134,'ブーメラン型の図',s),cap:ktKzCap(`へこんだ所の角（${ktKzC('朱の印',ktKzR)}）＝ほかの3つの角の和 ●＋○＋△`),L:[]};};
ktKzZ.hoshi=R=>{const P=ktKzPoly(5,62,100,72,-90),S=[P[0],P[2],P[4],P[1],P[3]];let s=ktKzPg(S);
 S.forEach((p,i)=>{const a=S[(i+4)%5],b=S[(i+1)%5];s+=ktKzArc(p,a,b,{r:13,c:ktKzR,w:2});});
 return {fig:ktKzSvg(200,140,'星形の図',s),cap:ktKzCap(`とがった5つの角（${ktKzC('朱の印',ktKzR)}）の和＝180°`),L:[]};};
/* 折り返し */
ktKzZ.orikaeshi=R=>{/* 2026-12-04 指摘4：長方形（紙テープ）を、1辺から向かいの辺まで斜めにしっかり1回折る形。
   箱の決まり（折り返すと、重なる角の大きさは等しい）だけを見せる：折る前の角（点線の側）と、折った後の角（灰色の側）に同じ印 ●。
   16:09 川上さん：二等辺三角形の説明は箱の決まりに無い話なので書かない */
 const y0=96,y1=162,E=[150,y0],F=[106,y1],Xr=256;const v=ktKzSub(F,E),l2=v[0]*v[0]+v[1]*v[1];
 const rf=P=>{const w=ktKzSub(P,E),t=(w[0]*v[0]+w[1]*v[1])/l2,H=[E[0]+v[0]*t,E[1]+v[1]*t];return [2*H[0]-P[0],2*H[1]-P[1]];};
 const D=[Xr,y0],P2=rf(D),P3=rf([Xr,y1]);let s='';
 s+=ktKzPg([[8,y0],E,F,[8,y1]],{f:'#fff'})+ktKzPg([D,[Xr,y1],F,E],{c:ktKzG,d:1,w:1.1});
 s+=ktKzPg([E,P2,P3,F],{f:ktKzFG,fo:0.85,w:1.8})+ktKzL(E,F,{w:2});
 s+=ktKzArc(E,F,D,{r:24,c:ktKzG,m:'●'})+ktKzArc(E,P2,F,{r:24,c:ktKzR,m:'●'});   /* 16:15 川上さん：点と弧を両方描かない。上の端＝塗った扇 */
 const C2=[Xr,y1];s+=ktKzArc(F,C2,E,{r:28,c:ktKzG,m:'○'})+ktKzArc(F,E,P3,{r:28,c:ktKzR,m:'○'});   /* 下の端＝弧だけ */   /* 16:14 川上さん「下側も」＝折り目の下の端の角も同じ */
 s+=ktKzT(F[0]+46,y1-8,'折り目',{s:12,a:'start'})+ktKzL([F[0]+44,y1-10],[(E[0]+F[0])/2+4,(E[1]+F[1])/2+6],{c:ktKzG,w:1});
 return {fig:ktKzSvg(266,176,'紙テープを斜めに折り返した図',s),cap:ktKzCap(`● どうし・○ どうしの角が等しい。折った後の角（${ktKzC('朱',ktKzR)}・灰色の紙の側）は、折る前の角（灰・点線の側）と等しい。折り返した形は、もとの形と合同`),L:[]};};
/* 高さが等しい三角形の面積の比＝底辺の比（中点なら面積は半分ずつ） */
ktKzZ.mensekiHi=mid=>R=>{const t=ktKzTx(R)+' '+ktKzTg(R);const A=[70,24],B=[14,122],C=[186,122],D=mid?ktKzMid(B,C):ktKzAt(B,C,0.38);const H=[A[0],122];let s='';
 s+=ktKzPg([A,B,D],{f:ktKzFY,w:0})+ktKzPg([A,D,C],{f:ktKzFB,w:0})+ktKzPg([A,B,C])+ktKzL(A,D)+ktKzL(A,H,{c:ktKzR,d:1,w:1.8})+ktKzRt(H,A,C,{c:ktKzR});
 if(mid)s+=ktKzTick(B,D,1)+ktKzTick(D,C,1);
 let L=['A','B','C','D'];const m1=/([A-Z])\s*が\s*([A-Z])([A-Z])\s*の中点/.exec(t),m2=/△([A-Z])([A-Z])([A-Z])\s*の面積を2等分[^｜]*?辺\s*([A-Z])([A-Z])\s*の中点/.exec(t);
 if(m1)L=['',m1[2],m1[3],m1[1]];else if(m2){const ap=[m2[1],m2[2],m2[3]].find(c=>c!==m2[4]&&c!==m2[5]);L=[ap||'',m2[4],m2[5],''];}s+=ktKzT(A[0],A[1]-10,L[0])+ktKzT(B[0]-2,B[1]+13,L[1])+ktKzT(C[0]+2,C[1]+13,L[2])+ktKzT(D[0],D[1]+13,L[3]);
 const cap=mid?`高さ（${ktKzC('朱の点線',ktKzR)}）が同じで、底辺 ${L[1]}${L[3]}＝${L[3]}${L[2]} なので、△${L[0]}${L[1]}${L[3]}（黄色）＝△${L[0]}${L[3]}${L[2]}（水色）`:`高さ（${ktKzC('朱の点線',ktKzR)}）が同じなので、△${L[0]}${L[1]}${L[3]}（黄色）：△${L[0]}${L[3]}${L[2]}（水色）＝${L[1]}${L[3]}：${L[3]}${L[2]}`;
 const cap0=mid?`高さ（${ktKzC('朱の点線',ktKzR)}）が同じで底辺の長さも同じなので、2つの三角形（黄色・水色）の面積は等しい`:`高さ（${ktKzC('朱の点線',ktKzR)}）が同じなので、2つの三角形（黄色・水色）の面積の比＝底辺の比`;
 return {fig:ktKzSvg(200,142,'高さが等しい三角形の図',s),cap:ktKzCap((L[0]&&L[3])?cap:cap0),cap0:ktKzCap(cap0),L};};   /* 2026-12-04 頂点の名前が取れないとき「△BE」のように欠けた名前を出さない */
ktKzZ.mensekiHiR=ktKzZ.mensekiHi(false);ktKzZ.mensekiHiM=ktKzZ.mensekiHi(true);
/* △AOC＝2△AOB なら OC＝2OB（高さが同じなので面積の比＝底辺の比） */
ktKzZ.aocAob=R=>{const t=ktKzTg(R)+' '+ktKzTx(R);const m=/△([A-Z])([A-Z])([A-Z])\s*＝\s*2△([A-Z])([A-Z])([A-Z])/.exec(t);let a='A',o='O',c='C',b='B';
 if(m){const T1=[m[1],m[2],m[3]],T2=[m[4],m[5],m[6]],com=T1.filter(x=>T2.includes(x));if(com.length===2){c=T1.find(x=>!com.includes(x));b=T2.find(x=>!com.includes(x));const om=/([A-Z])([A-Z])\s*＝\s*2([A-Z])([A-Z])/.exec(t);o=om?(om[1]===om[3]?om[1]:com[1]):com[1];a=com.find(x=>x!==o)||com[0];}}
 const PA=[60,24],PO=[14,122],PB=[100,122],PC=[186,122],H=[PA[0],122];let s='';s+=ktKzPg([PA,PO,PB],{f:ktKzFY,w:0})+ktKzPg([PA,PB,PC],{f:ktKzFB,w:0})+ktKzPg([PA,PO,PC])+ktKzL(PA,PB);
 s+=ktKzL(PA,H,{c:ktKzR,d:1,w:1.8})+ktKzRt(H,PA,PC,{c:ktKzR})+ktKzTick(PO,PB,1)+ktKzTick(PB,PC,1);
 s+=ktKzT(PA[0],PA[1]-10,a)+ktKzT(PO[0]-2,PO[1]+13,o)+ktKzT(PB[0],PB[1]+13,b)+ktKzT(PC[0]+2,PC[1]+13,c);
 return {fig:ktKzSvg(200,142,'高さが等しい三角形の図',s),cap:ktKzCap(`高さ（${ktKzC('朱の点線',ktKzR)}）が同じなので、面積の比＝底辺の比。△${a}${o}${c} が △${a}${o}${b}（黄色）の 2 倍なら、${o}${c} は ${o}${b} の 2 倍`),L:[a,o,b,c]};};
/* 三角形の面積（底辺と高さ） */
ktKzZ.sankakuMen=R=>{const t=ktKzTx(R)+' '+ktKzTg(R);let s='';
 if(/直角三角形/.test(t)){const C=[56,116],A=[56,22],B=[176,116];s+=ktKzPg([A,B,C])+ktKzRt(C,A,B,{s:9})+ktKzL(C,B,{c:ktKzB,w:3})+ktKzL(C,A,{c:ktKzR,w:3});
  s+=ktKzT(116,130,'底辺',{s:12,c:ktKzB})+ktKzT(48,70,'高さ',{s:12,c:ktKzR,a:'end'});return {fig:ktKzSvg(200,140,'直角三角形の底辺と高さの図',s),cap:ktKzCap(`直角をはさむ2辺が、${ktKzC('底辺',ktKzB)}（青の線）と${ktKzC('高さ',ktKzR)}（朱の線）`),L:[]};}
 const A=[70,20],B=[20,116],C=[176,116],H=[70,116];s+=ktKzPg([A,B,C])+ktKzL(B,C,{c:ktKzB,w:3})+ktKzL(A,H,{c:ktKzR,d:1,w:2})+ktKzRt(H,A,C,{c:ktKzR});
 s+=ktKzT(122,130,'底辺',{s:12,c:ktKzB})+ktKzT(76,70,'高さ',{s:12,c:ktKzR,a:'start'});
 return {fig:ktKzSvg(200,140,'三角形の底辺と高さの図',s),cap:ktKzCap(`高さ（${ktKzC('朱の点線',ktKzR)}）は、頂点から底辺（${ktKzC('青の線',ktKzB)}）に垂直にひいた長さ`),L:[]};};
/* 平行線の錯角・同位角・対頂角・平行になる条件 */
const ktKzSak=mode=>R=>{let s='';const l1=[[14,40],[186,40]],l2=[[14,104],[186,104]],t0=[70,10],t1=[134,134];const XO=y=>t0[0]+(t1[0]-t0[0])*(y-t0[1])/(t1[1]-t0[1]),P=[XO(40),40],Q=[XO(104),104];   /* 2026-12-04 指摘5：交点を計算で出す（前は決め打ちの 78.6・127.4 で、実際の交点から 7〜9 ずれ、角の印がずれて見えた） */
 if(mode==='tai'){const A=[20,30],B=[180,110],C=[20,110],D=[180,30],O=[100,70];s+=ktKzL(A,B)+ktKzL(C,D)+ktKzArc(O,A,C,{r:16,c:ktKzR,w:2,m:'●',rm:26,mc:ktKzR})+ktKzArc(O,B,D,{r:16,c:ktKzR,w:2,m:'●',rm:26,mc:ktKzR});
  return {fig:ktKzSvg(200,140,'対頂角の図',s),cap:ktKzCap(`向かい合う角（${ktKzC('●',ktKzR)}）は等しい`),L:[]};}
 s+=ktKzL(l1[0],l1[1])+ktKzL(l2[0],l2[1])+ktKzL(t0,t1)+ktKzPar(l1[0],l1[1],1,{t:0.2})+ktKzPar(l2[0],l2[1],1,{t:0.2});
 s+=ktKzArc(Q,[14,104],t0,{r:26,c:ktKzR,w:2,m:'●',mc:ktKzR});
 if(mode==='do')s+=ktKzArc(P,[14,40],t0,{r:26,c:ktKzR,w:2,m:'●',mc:ktKzR});else s+=ktKzArc(P,[186,40],t1,{r:26,c:ktKzR,w:2,m:'●',mc:ktKzR});
 const nm=mode==='do'?'同位角':'錯角',cap=mode==='jo'?`${nm}（${ktKzC('●',ktKzR)}）が等しければ、2直線は平行（＞ の印）`:`平行な2直線（＞ の印）では、${nm}（${ktKzC('●',ktKzR)}）は等しい`;
 return {fig:ktKzSvg(200,144,mode==='do'?'平行線の同位角の図':'平行線の錯角の図',s),cap:ktKzCap(cap),L:[]};};
ktKzZ.sakkaku=ktKzSak('sa');ktKzZ.doikaku=ktKzSak('do');ktKzZ.taicho=ktKzSak('tai');ktKzZ.heikoJo=ktKzSak('jo');
/* 表面を通る最短の線（展開図で一直線） */
ktKzZ.saitan=R=>{let s='';const x=[14,74,134,186],y0=26,y1=106;for(let i=0;i<3;i++)s+=`<rect x="${x[i]}" y="${y0}" width="${x[i+1]-x[i]}" height="${y1-y0}" fill="#fff" stroke="${ktKzK}" stroke-width="1.6"/>`;
 s+=ktKzL([x[0],y1],[x[3],y0],{c:ktKzR,w:3})+ktKzDot([x[0],y1],{c:ktKzR})+ktKzDot([x[3],y0],{c:ktKzR})+ktKzT(x[0]+4,y1+12,'はじめ',{s:12})+ktKzT(x[3]-4,y0-12,'終わり',{s:12});
 return {fig:ktKzSvg(200,134,'展開図の最短の線の図',s),cap:ktKzCap(`展開図で、はじめと終わりを結ぶ一直線（${ktKzC('朱の線',ktKzR)}）がいちばん短い`),L:[]};};
/* 直角二等辺三角形の辺の比 */
ktKzZ.chokuNito=R=>{let s='';const C=[40,114],A=[40,24],B=[130,114];s+=ktKzPg([A,B,C])+ktKzRt(C,A,B,{s:9})+ktKzTick(C,A,1)+ktKzTick(C,B,1);
 s+=ktKzArc(A,C,B,{r:16,m:'45°',rm:30,ms:12})+ktKzArc(B,A,C,{r:16,m:'45°',rm:31,ms:12});
 s+=ktKzT(28,69,'1',{s:14})+ktKzT(85,128,'1',{s:14})+ktKzT(100,58,'√2',{s:14,c:ktKzR,a:'start'});
 return {fig:ktKzSvg(200,138,'直角二等辺三角形の図',s),cap:ktKzCap(`等しい2辺が 1 のとき、斜辺（直角の向かい）は ${ktKzC('√2',ktKzR)}`),L:[]};};
/* 平行四辺形の面積を2等分する直線（対角線の交点を通る） */
ktKzZ.paraNito=R=>{const A=[52,18],B=[16,104],C=[150,104],D=[186,18],O=ktKzMid(A,C),P=ktKzAt(A,D,0.25),Q=ktKzAt(C,B,0.25);let s='';
 s+=ktKzPg([A,B,Q,P],{f:ktKzFY,w:0})+ktKzPg([P,Q,C,D],{f:ktKzFB,w:0})+ktKzPg([A,B,C,D])+ktKzL(A,C,{c:ktKzG,d:1,w:1.3})+ktKzL(B,D,{c:ktKzG,d:1,w:1.3})+ktKzL(P,Q,{c:ktKzR,w:3})+ktKzDot(O,{r:3});
 s+=ktKzT(O[0]+12,O[1]-6,'交点',{s:12,a:'start'});
 return {fig:ktKzSvg(200,124,'平行四辺形を2等分する直線の図',s),cap:ktKzCap(`対角線（点線）の交点を通る直線（${ktKzC('朱の線',ktKzR)}）で分けると、2つの形（黄色・水色）は合同で、面積が等しい`),L:[]};};
/* y 軸で2つに分ける：△AOB＝△AOC＋△BOC */
ktKzZ.yBun=R=>{const t=ktKzTx(R);const m=/△([A-Z])O([A-Z])\s*＝\s*△([A-Z])O([A-Z])\s*\+\s*△([A-Z])O([A-Z])/.exec(t.replace(/＋/g,'+'));let a='A',b='B',c='C';if(m){a=m[1];b=m[2];c=m[4];}
 const Ax=ktKzAx({x0:-3.4,x1:4.4,y0:-0.6,y1:5.4,u:17});let s=Ax.s;const f=x=>0.32*x*x,g=x=>0.5*x+2.2;
 const xa=(0.5-Math.sqrt(0.25+4*0.32*2.2))/(2*0.32),xb=(0.5+Math.sqrt(0.25+4*0.32*2.2))/(2*0.32);const PA=[Ax.X(xa),Ax.Y(f(xa))],PB=[Ax.X(xb),Ax.Y(f(xb))],PC=[Ax.X(0),Ax.Y(2.2)],PO=[Ax.X(0),Ax.Y(0)];
 s+=ktKzPg([PA,PO,PC],{f:ktKzFY,w:0})+ktKzPg([PC,PO,PB],{f:ktKzFB,w:0})+ktKzCv(Ax,f,-3.4,4.4,{c:ktKzG,w:1.4,ymax:5.4})+ktKzCv(Ax,g,-3.4,4.4,{c:ktKzG,w:1.4,ymax:5.4});
 s+=ktKzPg([PA,PO,PB])+ktKzL(PO,PC,{c:ktKzR,w:2.6})+ktKzDot(PA)+ktKzDot(PB)+ktKzDot(PC,{c:ktKzR});
 s+=ktKzT(PA[0]-15,PA[1]-2,a)+ktKzT(PB[0]+10,PB[1]+8,b)+ktKzT(PC[0]-10,PC[1]-10,c,{c:ktKzR});
 return {fig:ktKzSvg(Math.ceil(Ax.W)+6,Math.ceil(Ax.H),'三角形を y 軸で分けた図',s),cap:ktKzCap(`y 軸（${ktKzC('朱の線',ktKzR)}）で分けると、△${a}O${b}＝△${a}O${c}（黄色）＋△${b}O${c}（水色）`),L:[a,b,c]};};
/* ---------- くらべの部品 ---------- */
const ktKzRow=(lab,m)=>`<span class="kzcr" style="display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;margin:3px 0 0"><span style="flex:none;font-size:12px;font-weight:700;color:#374151;border:1px solid #9ca3af;border-radius:4px;padding:0 5px;line-height:1.5">${lab}</span><span>${m}</span></span>`;
const ktKzCmp=(h,rows)=>`<span class="kzc" style="display:block;margin-top:6px;padding-top:5px;border-top:1px dashed #d1d5db"><span style="display:block;font-size:12px;font-weight:700;color:#374151">${h}</span>${rows.join('')}</span>`;
const ktKzKb={};
/* 反比例の積（2026-12-15 19:22 川上さん「T ア」・修正メモ箱 fsk8）：「x と y の積は、いつも比例定数 a（xy＝a）」の箱に、y＝a/x からの変形を1行。
   箱にもう変形（「両辺に」）がある・積の行が無いときは足さない */
ktKzKb.hanpireiSeki=R=>{const tx=R.filter(r=>r[0]!=='!').join(' ');if(/両辺に/.test(tx)||!/積/.test(tx))return null;
 return {rows:['<span class="kzdrv" style="font-size:14px;opacity:.85">\\(y=\\dfrac{a}{x}\\) の両辺に \\(x\\) をかけると　\\(xy=a\\)</span>']};};
/* 累乗：かっこがあるかないか（(−3)² と −3²） */
const ktKzRaw=R=>R.filter(r=>r[0]!=='!').join(' ').replace(/\\U[A-ER]\{([^{}]*)\}/g,'$1').replace(/\\\(|\\\)/g,' ');
ktKzKb.ruijo=R=>{const raw=ktKzRaw(R);
 const m=/\(-(\d*)([a-z]?)\)\^\{?(\d)\}?/.exec(raw);if(!m)return null;const n=m?(m[1]||''):'3',c=m?m[2]:'',e=m?+m[3]:2;
 if(!n&&!c)return null;const b=n+c,re=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const hasP=/\(-\d*[a-z]?\)\^\{?\d/.test(raw),hasN=/(?:^|[^)\d(\w])-\d+[a-z]?\^\{?\d/.test(raw);if(hasP&&hasN)return null;
 const ee=2,nv=n?+n:1,v=Math.pow(nv,ee),cs=c?c+'^'+ee:'',vv=(v===1&&c)?'':String(v),pr=Array(ee).fill(`(-${b})`).join('\\times '),nr=c?Array(ee).fill(c).join('\\times '):Array(ee).fill(String(nv)).join('\\times ');
 const P=`\\((-${b})^${ee}=${pr}=${c?'':'+'}${vv}${cs}\\)`,N=c?`\\(-${b}^${ee}=-${n||''}${n?'\\times ':''}${nr}\\)`:`\\(-${b}^${ee}=-(${nr})=-${v}\\)`;
 const same=e===2&&new RegExp('\\(-'+re(b)+'\\)\\^\\{?2').test(raw);
 if(same)return {rows:[ktKzCmp('かっこがないときは',[ktKzRow('かっこなし',N)])],K:{n,c,e:ee}};
 return {rows:[ktKzCmp('かっこがあるときと、ないとき',[ktKzRow('かっこあり',P),ktKzRow('かっこなし',N)])],K:{n,c,e:ee}};};
/* かっこの前の −（中の符号を全部かえる）と ＋（そのまま） */
ktKzKb.kakko=R=>{const rs=ktKzRaw(R);if(/(^|[^\w)])\+\(/.test(rs)&&/(^|[^\w)])-\d*\(/.test(rs))return null;const raw=rs.replace(/\s+/g,'');
 const mM=/-(\d*)\(([^()]+)\)/.exec(raw),mP=mM?null:/(?:^|[^\w)])\+\(([^()]+)\)/.exec(raw);let k=mM?mM[1]:'',inner=mM?mM[2]:mP?mP[1]:'a-b';
 const T=[];inner.replace(/([+-]?)(\d*)([^+-]*)/g,(a,sg,d,r)=>{if(a)T.push([sg==='-'?-1:1,d?+d:1,r,!!d]);return a;});
 if(!T.length||T.some(t=>!t[2]&&!t[3])||inner.length>16){k='';inner='a-b';T.length=0;T.push([1,1,'a',false],[-1,1,'b',false]);}
 const kk=k?+k:1,one=T.length===1,ex=sg=>T.map((t,i)=>{const c=t[1]*kk,sv=t[0]*sg,cs=(c===1&&t[2])?'':String(c);return (i===0?(sv<0?'-':(one?'+':'')):(sv<0?'-':'+'))+cs+t[2];}).join('');
 const P=`\\(${k?k:'+'}(${inner})=${ex(1)}\\)`,N=`\\(-${k}(${inner})=${ex(-1)}\\)`;
 if(mM)return {rows:[ktKzCmp('かっこの前が ＋ のときは',[ktKzRow('前が ＋',P)])],K:{k,inner}};
 if(mP)return {rows:[ktKzCmp('かっこの前が − のときは',[ktKzRow('前が −',N)])],K:{k,inner}};
 return {rows:[ktKzCmp('かっこの前の符号で変わる',[ktKzRow('前が ＋',P),ktKzRow('前が −',N)])],K:{k,inner}};};
/* ひき算は、ひく数の符号を変えてたす */
ktKzKb.hikizan=R=>{const raw=ktKzRaw(R);const m=/-\(-(\d+)\)/.exec(raw);if(!m){if(/A-B=A\+\(-B\)/.test(raw.replace(/\s/g,'')))return null;}
 const n=m?m[1]:'3';return {rows:[ktKzCmp('たすときと、ひくとき',[ktKzRow('たす',`\\(5+(-${n})=5-${n}\\)`),ktKzRow('ひく',`\\(5-(-${n})=5+${n}\\)`)])],K:{n}};};
/* 乗法公式：(x＋a)² は x²＋a² ではない（まん中の項 2ax） */
ktKzKb.joho=R=>{const raw=R.filter(r=>r[0]!=='!').join(' ').replace(/\s/g,'');if(/a\^2\+b\^2\)/.test(raw)&&/-\(a\^2\+b\^2\)/.test(raw))return null;
 const m=/\(x([+-])(\d+)\)\^2/.exec(raw);let L,Rr;if(m){const a=+m[2],sg=m[1];L=`\\((x${sg}${a})^2=x^2${sg}${2*a}x+${a*a}\\)`;Rr=`\\(x^2+${a}^2=x^2+${a*a}\\)`;}
 else{L='\\((a+b)^2=a^2+2ab+b^2\\)';Rr='\\(a^2+b^2\\)（\\(2ab\\) が無い）';}
 return {rows:[ktKzCmp('2乗してからたすのではない',[ktKzRow('かっこの2乗',L),ktKzRow('2乗の和',Rr)])]};};
/* わる式は分母：÷ のすぐうしろの式だけが分母に入る */
ktKzKb.waru=R=>{const raw=R.filter(r=>r[0]!=='!').join(' ').replace(/\s/g,'');const has1=/A\\divB\\timesC/.test(raw),has2=/A\\divB\\divC/.test(raw);if(has1&&has2)return null;
 return {rows:[ktKzCmp('うしろが × か ÷ かで変わる',[ktKzRow('÷ のあと ×','\\(A\\div B\\times C=\\dfrac{A\\times C}{B}\\)'),ktKzRow('÷ のあと ÷','\\(A\\div B\\div C=\\dfrac{A}{B\\times C}\\)')])]};};
/* 負の数を2回・3回かける（偶数個は＋・奇数個は −） */
ktKzKb.kaisu=R=>{const raw=R.filter(r=>r[0]!=='!').join(' ').replace(/\s/g,'');const m=/\(-(\d*)([a-z]?)\)\^\{?([23])\}?/.exec(raw);if(!m)return null;const k=m[1]||'1',c=m[2]||'',e=+m[3],o=e===2?3:2;
 if(new RegExp('\\(-'+m[1]+m[2]+'\\)\\^\\{?'+o).test(raw))return null;const b=`(-${m[1]}${c})`,kv=+k,v2=kv*kv,v3=kv*kv*kv;const T=(x)=>x===1&&c?'':String(x);
 const r2=`\\(${b}^2=+${T(v2)}${c}${c?'^2':''}\\)`,r3=`\\(${b}^3=-${T(v3)}${c}${c?'^3':''}\\)`;
 return {rows:[ktKzCmp('かける回数で符号が変わる',[ktKzRow('2回（偶数）',r2),ktKzRow('3回（奇数）',r3)])]};};
/* ---------- 決まりの種類の表 ---------- */
/* [記号, 決まりの種類, 分け, 札, 札の無い箱の中身, 理由, 部品] */
/* たとえの図（2026-12-28 川上さん 16:47「焚火とかのやつは箱の説明という扱い」・12-27 19:44「印象に残る説明」）：線＝熱い壁・点＝たき火。箱にもう図があっても足す（rows） */
const ktKzTt=(g,t)=>`<div class="kztt">${g}<div>${t}</div></div>`;
ktKzKb.kabe=R=>{const v=(/2辺 ([A-Z])[A-Z]、\1[A-Z]/.exec(ktKzTg(R))||[])[1]||'';return {fig:'',cap:'',ato:1,rows:[ktKzTt(`<svg class="gr kzz" viewBox="20 -6 470 390" width="240" height="199" font-family="sans-serif" role="img" aria-label="熱い壁のたとえの図"><defs><clipPath id="kzkabe"><path d="M60.0 340.0 L204.7 43.4 A330 330 0 0 1 390.0 340.0 Z"/></clipPath></defs><line x1="60" y1="340" x2="450.0" y2="340.0" stroke="#ff6a2a" stroke-opacity="0.1" stroke-width="150" clip-path="url(#kzkabe)"/><line x1="60" y1="340" x2="231.0" y2="-10.5" stroke="#ff6a2a" stroke-opacity="0.1" stroke-width="150" clip-path="url(#kzkabe)"/><line x1="60" y1="340" x2="450.0" y2="340.0" stroke="#ff6a2a" stroke-opacity="0.1" stroke-width="105" clip-path="url(#kzkabe)"/><line x1="60" y1="340" x2="231.0" y2="-10.5" stroke="#ff6a2a" stroke-opacity="0.1" stroke-width="105" clip-path="url(#kzkabe)"/><line x1="60" y1="340" x2="450.0" y2="340.0" stroke="#ff6a2a" stroke-opacity="0.1" stroke-width="64" clip-path="url(#kzkabe)"/><line x1="60" y1="340" x2="231.0" y2="-10.5" stroke="#ff6a2a" stroke-opacity="0.1" stroke-width="64" clip-path="url(#kzkabe)"/><line x1="60" y1="340" x2="450.0" y2="340.0" stroke="#ff6a2a" stroke-opacity="0.2" stroke-width="30" clip-path="url(#kzkabe)"/><line x1="60" y1="340" x2="231.0" y2="-10.5" stroke="#ff6a2a" stroke-opacity="0.2" stroke-width="30" clip-path="url(#kzkabe)"/><line x1="60" y1="340" x2="390.0" y2="340.0" stroke="#d92b00" stroke-width="9" stroke-linecap="round"/><line x1="60" y1="340" x2="204.7" y2="43.4" stroke="#d92b00" stroke-width="9" stroke-linecap="round"/><line x1="60.0" y1="340.0" x2="372.1" y2="145.0" stroke="#005AFF" stroke-width="4" stroke-dasharray="10 7"/><path d="M382.3 138.6 L371.8 155.8 L362.2 140.5 Z" fill="#005AFF"/><line x1="178.7" y1="265.8" x2="178.7" y2="340.0" stroke="#16181d" stroke-width="2.5"/><line x1="170.7" y1="302.9" x2="186.7" y2="302.9" stroke="#16181d" stroke-width="2.6"/><line x1="178.7" y1="265.8" x2="112.0" y2="233.3" stroke="#16181d" stroke-width="2.5"/><line x1="148.9" y1="242.4" x2="141.9" y2="256.7" stroke="#16181d" stroke-width="2.6"/><path d="M167.7 340.0 L167.7 329.0 L178.7 329.0" fill="none" stroke="#16181d" stroke-width="2"/><path d="M107.2 243.2 L117.1 248.0 L121.9 238.1" fill="none" stroke="#16181d" stroke-width="2"/><g transform="translate(178.7 265.8) scale(0.9)" fill="#005AFF"><circle cx="0" cy="-15" r="7" stroke="#fff" stroke-width="2"/><path d="M-9 14 Q-9 -6 0 -6 Q9 -6 9 14 Z" stroke="#fff" stroke-width="2"/></g><line x1="282.2" y1="201.2" x2="282.2" y2="340.0" stroke="#16181d" stroke-width="2.5"/><line x1="274.2" y1="267.1" x2="290.2" y2="267.1" stroke="#16181d" stroke-width="2.6"/><line x1="274.2" y1="274.1" x2="290.2" y2="274.1" stroke="#16181d" stroke-width="2.6"/><line x1="282.2" y1="201.2" x2="157.4" y2="140.3" stroke="#16181d" stroke-width="2.5"/><line x1="226.4" y1="165.1" x2="219.4" y2="179.5" stroke="#16181d" stroke-width="2.6"/><line x1="220.2" y1="162.0" x2="213.1" y2="176.4" stroke="#16181d" stroke-width="2.6"/><path d="M271.2 340.0 L271.2 329.0 L282.2 329.0" fill="none" stroke="#16181d" stroke-width="2"/><path d="M152.6 150.2 L162.5 155.0 L167.3 145.1" fill="none" stroke="#16181d" stroke-width="2"/><g transform="translate(282.2 201.2) scale(1.1)" fill="#005AFF"><circle cx="0" cy="-15" r="7" stroke="#fff" stroke-width="2"/><path d="M-9 14 Q-9 -6 0 -6 Q9 -6 9 14 Z" stroke="#fff" stroke-width="2"/></g><text x="388.3" y="124.6" text-anchor="middle" font-size="27" font-weight="700" fill="#005AFF" stroke="#fff" stroke-width="5" paint-order="stroke">通る道</text><text x="44.0" y="362.0" text-anchor="middle" font-size="27" font-weight="700" fill="#16181d" stroke="#fff" stroke-width="5" paint-order="stroke">${v}</text><text x="208.7" y="33.4" text-anchor="middle" font-size="27" font-weight="700" fill="#d92b00" stroke="#fff" stroke-width="5" paint-order="stroke">熱い壁</text><text x="370.0" y="368.0" text-anchor="middle" font-size="27" font-weight="700" fill="#d92b00" stroke="#fff" stroke-width="5" paint-order="stroke">熱い壁</text></svg>`,'<b>たとえ：2辺を熱い壁と考える</b><br>どちらの壁からも同じ距離の所を歩くと、通った道が角の二等分線になる')]};};
ktKzKb.takibi=R=>{const m=/P([A-Z])＝P([A-Z])/.exec(ktKzTg(R)),a=m?m[1]:'',b=m?m[2]:'';return {fig:'',cap:'',ato:1,rows:[ktKzTt(`<svg class="gr kzz" viewBox="20 -6 480 400" width="240" height="200" font-family="sans-serif" role="img" aria-label="たき火のたとえの図"><circle cx="120" cy="215" r="125" fill="#ff6a2a" fill-opacity="0.1"/><circle cx="400" cy="215" r="125" fill="#ff6a2a" fill-opacity="0.1"/><circle cx="120" cy="215" r="90" fill="#ff6a2a" fill-opacity="0.14"/><circle cx="400" cy="215" r="90" fill="#ff6a2a" fill-opacity="0.14"/><circle cx="120" cy="215" r="55" fill="#ff6a2a" fill-opacity="0.2"/><circle cx="400" cy="215" r="55" fill="#ff6a2a" fill-opacity="0.2"/><circle cx="120" cy="215" r="28" fill="#ff6a2a" fill-opacity="0.3"/><circle cx="400" cy="215" r="28" fill="#ff6a2a" fill-opacity="0.3"/><line x1="260.0" y1="385.0" x2="260.0" y2="34.0" stroke="#005AFF" stroke-width="4" stroke-dasharray="10 7"/><path d="M260.0 22.0 L269.0 40.0 L251.0 40.0 Z" fill="#005AFF"/><path transform="translate(120 221)" d="M0 -26 C10 -14 15 -8 13 3 C12 12 6 16 0 16 C-6 16 -12 12 -13 3 C-14 -4 -8 -6 -7 -14 C-3 -10 -1 -14 0 -26Z" fill="#d92b00" stroke="#fff" stroke-width="2"/><path transform="translate(400 221)" d="M0 -26 C10 -14 15 -8 13 3 C12 12 6 16 0 16 C-6 16 -12 12 -13 3 C-14 -4 -8 -6 -7 -14 C-3 -10 -1 -14 0 -26Z" fill="#d92b00" stroke="#fff" stroke-width="2"/><line x1="260" y1="320" x2="139.2" y2="229.4" stroke="#16181d" stroke-width="2.5"/><line x1="194.8" y1="261.1" x2="185.2" y2="273.9" stroke="#16181d" stroke-width="2.6"/><line x1="260" y1="320" x2="380.8" y2="229.4" stroke="#16181d" stroke-width="2.5"/><line x1="334.8" y1="273.9" x2="325.2" y2="261.1" stroke="#16181d" stroke-width="2.6"/><g transform="translate(260.0 320.0) scale(0.95)" fill="#005AFF"><circle cx="0" cy="-15" r="7" stroke="#fff" stroke-width="2"/><path d="M-9 14 Q-9 -6 0 -6 Q9 -6 9 14 Z" stroke="#fff" stroke-width="2"/></g><line x1="260" y1="110" x2="139.2" y2="200.6" stroke="#16181d" stroke-width="2.5"/><line x1="188.0" y1="154.0" x2="197.6" y2="166.8" stroke="#16181d" stroke-width="2.6"/><line x1="182.4" y1="158.2" x2="192.0" y2="171.0" stroke="#16181d" stroke-width="2.6"/><line x1="260" y1="110" x2="380.8" y2="200.6" stroke="#16181d" stroke-width="2.5"/><line x1="322.4" y1="166.8" x2="332.0" y2="154.0" stroke="#16181d" stroke-width="2.6"/><line x1="328.0" y1="171.0" x2="337.6" y2="158.2" stroke="#16181d" stroke-width="2.6"/><g transform="translate(260.0 110.0) scale(1.1)" fill="#005AFF"><circle cx="0" cy="-15" r="7" stroke="#fff" stroke-width="2"/><path d="M-9 14 Q-9 -6 0 -6 Q9 -6 9 14 Z" stroke="#fff" stroke-width="2"/></g><text x="114.0" y="181.0" text-anchor="middle" font-size="27" font-weight="700" fill="#d92b00" stroke="#fff" stroke-width="5" paint-order="stroke">たき火 ${a}</text><text x="406.0" y="181.0" text-anchor="middle" font-size="27" font-weight="700" fill="#d92b00" stroke="#fff" stroke-width="5" paint-order="stroke">たき火 ${b}</text><text x="276.0" y="34.0" text-anchor="start" font-size="27" font-weight="700" fill="#005AFF" stroke="#fff" stroke-width="5" paint-order="stroke">通る道</text></svg>`,'<b>たとえ：2点をたき火と考える</b><br>どちらのたき火からも同じ距離の所を歩くと、通った道が垂直二等分線になる')]};};
const ktKzRules=[
 ['Z80','角の二等分線','kb',/^角の二等分線の上の点は/,null,'なぜ2辺から同じ距離になるかを、熱い壁のたとえで見せる','kabe'],
 ['Z81','垂直二等分線','kb',/^垂直二等分線の上の点/,null,'なぜ2点から同じ距離になるかを、たき火のたとえで見せる','takibi'],
 ['Z01','平行線と面積','zu',/^平行線と面積$/,null,'底辺が共通で、頂点が平行な直線の上を動いても高さが変わることを図で見せる','heikoMen'],
 ['Z02','中点連結定理','zu',/中点連結定理/,null,'中点の印と、MN∥BC・長さが半分を図で見せる','chuten'],
 ['Z03','平行線と線分の比','zu',/平行線と線分の比/,null,'平行な2つの辺と、比をとる線分の位置を図で見せる','senbunHi'],
 ['Z04','相似（相似条件・相似比）','zu',/相似/,null,'対応する角・辺がどれかを、形が同じで大きさのちがう2つの三角形で見せる','soji'],
 ['Z05','三角形の外角','zu',/三角形の外角/,null,'外角と、となりにない2つの内角の位置を図で見せる','gaikaku'],
 ['Z06','三角形の内角の和','zu',/三角形の内角の和|^三角形の角$/,/三角形の内角の和は 180°/,'3つの内角を印で見せる','naikaku'],
 ['Z07','一直線の角（内角と外角）','zu',/一直線の角|内角と外角は一直線/,null,'一直線の上で2つの角が合わさって 180° になる所を図で見せる','itchoku'],
 ['Z08','正三角形の辺と角','zu',/正三角形/,null,'3辺が等しく、3つの角が 60° を図で見せる','seisan'],
 ['Z09','二等辺三角形の性質','zu',/二等辺三角形の(性質|2つの底角|底角)|2つの角が等しい三角形は、二等辺三角形/,null,'等しい2辺と、等しい2つの底角の位置を図で見せる','nitohen'],
 ['Z10','平行四辺形の角','zu',/平行四辺形の角|となり合う角の和は 180°/,null,'向かい合う角が等しく、となり合う角の和が 180° を図で見せる','paraK'],
 ['Z11','平行四辺形の性質・なるための条件','zu',/^平行四辺形(の性質|になる(ための)?条件)$|^DC∥AB|^対角線の交点 M/,null,'平行・等しい辺と角・対角線の交わり方を図の印で見せる','para'],
 ['Z12','特別な平行四辺形（長方形・ひし形・正方形）','zu',/特別な平行四辺形|ひし形の対角線|長方形の対角線|正方形の対角線/,null,'長方形・ひし形・正方形の対角線のちがいを図でならべる','tokubetsu'],
 ['Z13','おうぎ形の弧と面積','zu',/おうぎ形/,null,'半径・中心角・弧が図形のどこかを見せる','ougi'],
 ['Z14','角錐・円錐の体積','zu',/錐の体積|角錐・円錐（柱の体積/,null,'底面と、頂点から垂直な高さがどこかを見せる','sui'],
 ['Z15','円錐の側面積','zu',/側面積/,null,'母線と底面の半径がどこかを見せる','sokumen'],
 ['Z16','柱の表面積','zu',/柱の表面積|^表面積$/,null,'展開図で、底面が2つ・側面の横＝底面のまわりを見せる','hyomenChu'],
 ['Z17','錐の表面積','zu',/錐の表面積/,null,'展開図で、底面が1つを見せる','hyomenSui'],
 ['Z18','球の体積・表面積','zu',/^球/,null,'半径がどこかを見せる','kyu'],
 ['Z19','円の面積と円周','zu',/円の面積と円周/,null,'半径・円周・面積がどこかを見せる','en'],
 ['Z20','三平方の定理','zu',/三平方の定理/,null,'a・b・c（斜辺）が直角三角形のどの辺かを見せる','sanheiho'],
 ['Z21','円周角の定理','zu',/円周角の定理/,null,'同じ弧に対する円周角と中心角の位置を図で見せる','enshu'],
 ['Z22','放物線の開く向き','zu',/放物線の開く向き|^\\\(y=ax\^2\\\) のグラフ$/,null,'a の符号で上に開く・下に開くを図でならべる','houbutsu'],
 ['Z23','原点がグラフのいちばん下の点','zu',/原点がグラフのいちばん下の点/,null,'x の変域に 0 があるとき、y の変域のはしが 0 になる所を図で見せる','henShita'],
 ['Z24','原点がグラフのいちばん上の点','zu',/原点がグラフのいちばん上の点/,null,'下に開くときの y の変域を図で見せる','henUe'],
 ['Z25','0 をふくまない変域','zu',/0 をふくまない変域/,null,'変域に 0 が無いときは、両はしで y が決まることを図で見せる','hen0nashi'],
 ['Z26','x の絶対値が大きいほど y が大きい（上に開く）','zu',/絶対値が大きいほど、\\\(y\\\) は大きい/,null,'0 から遠いはしで y がいちばん大きい所を図で見せる','zettaiDai'],
 ['Z27','x の絶対値が大きいほど y が小さい（下に開く）','zu',/絶対値が大きいほど、\\\(y\\\) は小さい/,null,'0 から遠いはしで y がいちばん小さい所を図で見せる','zettaiSho'],
 ['Z28','y 軸に平行（縦に並ぶ2点）','zu',/\\\(y\\\) 軸に平行|縦に並ぶ2点/,null,'y 軸に平行な線分の両はしの x 座標が同じを図で見せる','jikuY'],
 ['Z29','x 軸に平行（横に並ぶ2点）','zu',/\\\(x\\\) 軸に平行|横に並ぶ2点/,null,'x 軸に平行な線分の両はしの y 座標が同じを図で見せる','jikuX'],
 ['Z30','比例定数・傾きが分数','zu',/が分数なら、分母の数だけ/,null,'分母の数だけ右へ・分子の数だけ上へ、を図で見せる','bunsuKatamuki'],
 ['Z31','直線の式は通る2点で決まる','zu',/通る2点で決まる/,null,'2点を通る直線が1本に決まることを図で見せる','line2ten'],
 ['Z32','原点を通る直線','zu',/^原点を通る直線$/,null,'原点を通る直線を図で見せる','lineGen'],
 ['Z33','y 軸との交点（切片）','zu',/軸との交点 \\\(\(0/,null,'y 軸との交点 (0, b) の位置を図で見せる','lineYsep'],
 ['Z34','軸との交点','zu',/^軸との交点$/,null,'x 軸・y 軸との交点の位置を図で見せる','lineJiku'],
 ['Z35','目もりの交点を読む','zu',/目もりの交点/,null,'x・y がどちらも整数の点を図で見せる','lineMe'],
 ['Z36','x 軸上の点','zu',/^\\\(x\\\) 軸上$/,null,'x 軸の上の点は y 座標が 0 を図で見せる','xjikuJo'],
 ['Z37','グラフ上の点（放物線の式は1点で決まる）','zu',/^グラフ上の点|通る1点で決まる/,null,'グラフの上の点の座標を代入できることを図で見せる','houbutsu1ten'],
 ['Z38','グラフのはしの点（区間のはし）','zu',/グラフのはしの点|区間のはし/,null,'● はふくむ・○ はふくまない、を図で見せる','hashi'],
 ['Z39','平均の速さは変化の割合','zu',/平均の速さは変化の割合/,null,'2点を結ぶ直線の傾きが平均の速さ、を図で見せる','heikinHayasa'],
 ['Z40','式の形とグラフの形','zu',/式の形とグラフの形/,null,'放物線と直線をならべて見せる','katachi'],
 ['Z41','交点の座標','zu',/交点の座標/,null,'2つのグラフの交点を図で見せる','koten'],
 ['Z42','中点の座標','zu',/^中点の座標$|座標どうしをたして 2 でわる/,null,'線分の中点の位置を図で見せる','chutenZahyo'],
 ['Z43','y 軸について対称な点','zu',/^対称な点$/,null,'y 軸について対称な2点を図で見せる','taiY'],
 ['Z44','原点について対称な点','zu',/原点について対称な点/,null,'原点について対称な2点を図で見せる','taiO'],
 ['Z45','x 軸について対称なグラフ','zu',/\\\(x\\\) 軸について対称/,null,'y＝x² と y＝−x² が x 軸について対称を図で見せる','taiX'],
 ['Z46','比例 y＝ax のグラフ','zu',/比例 \\\(y=ax\\\) のグラフ/,null,'a の符号で右上がり・右下がりを図でならべる','hireiG'],
 ['Z47','反比例のグラフ（双曲線）','zu',/反比例のグラフ/,null,'双曲線の形と、a の符号での位置を図でならべる','hanpireiG'],
 ['Z48','平行な2直線の傾き','zu',/平行な2直線|が同じなら平行|^平行な直線$/,null,'傾きが同じ2直線が平行になることを図で見せる','heiko2'],
 ['Z49','多角形の内角の和','zu',/内角の和/,null,'1つの頂点からの対角線で三角形に分かれる所を図で見せる','naikakuWa'],
 ['Z50','多角形の外角の和','zu',/外角の和/,null,'外角がどこか・全部たすと 360° を図で見せる','gaikakuWa'],
 ['Z51','正多角形の1つの外角','zu',/正多角形の(1つの)?外角/,null,'正多角形の1つの外角の位置を図で見せる','seiGaikaku'],
 ['Z52','ちょうちょ型','zu',/ちょうちょ型/,null,'向かい合う2組の角の和が等しい所を図で見せる','chocho'],
 ['Z53','ブーメラン型','zu',/ブーメラン型/,null,'へこんだ所の角とほかの3つの角を図で見せる','boomerang'],
 ['Z54','星形','zu',/星形/,null,'とがった5つの角を図で見せる','hoshi'],
 ['Z55','折り返し','zu',/折り返し/,null,'折り返した形が合同で、重なる角が等しいことを図で見せる','orikaeshi'],
 ['Z56','高さが等しい三角形の面積の比','zu',/三角形の面積の比/,null,'高さが同じ2つの三角形と底辺の比を図で見せる','mensekiHiR'],
 ['Z57','中点と面積（面積を2等分する直線）','zu',/中点と面積|面積を2等分する直線は|底辺が半分ずつ/,null,'中点で分けた2つの三角形の面積が等しいことを図で見せる','mensekiHiM'],
 ['Z58','△AOC＝2△AOB なら OC＝2OB','zu',/△AOC ＝ 2△AOB/,null,'高さが同じ三角形で、面積の比が底辺の比になる所を図で見せる','aocAob'],
 ['Z59','三角形の面積（底辺と高さ）','zu',/^三角形の面積$|直角をはさむ2辺が底辺と高さ|底辺に垂直な長さが高さ/,/^三角形の面積 ＝ 底辺/,'底辺と高さがどこかを図で見せる','sankakuMen'],
 ['Z60','平行線の錯角','zu',/錯角/,null,'平行な2直線と錯角（Z の形の位置）を図で見せる','sakkaku'],
 ['Z61','平行線の同位角','zu',/同位角/,null,'平行な2直線と同位角の位置を図で見せる','doikaku'],
 ['Z62','対頂角','zu',/^対頂角/,null,'向かい合う角が等しいことを図で見せる','taicho'],
 ['Z63','平行になる条件','zu',/平行になる条件/,null,'錯角・同位角が等しいと平行になることを図で見せる','heikoJo'],
 ['Z64','表面を通る最短の線','zu',/最短の線/,null,'展開図で一直線がいちばん短いことを図で見せる','saitan'],
 ['Z65','直角二等辺三角形の辺の比','zu',/直角二等辺三角形/,null,'45°・45°・90° の三角形で、辺の比 1：1：√2 がどの辺かを図で見せる','chokuNito'],
 ['Z66','平行四辺形の面積を2等分する直線','zu',/平行四辺形の面積を2等分する直線/,null,'対角線の交点を通る直線で、2つの合同な形に分かれることを図で見せる','paraNito'],
 ['Z67','y 軸で2つに分ける（△AOB＝△AOC＋△BOC）','zu',/軸で2つに分ける/,null,'三角形を y 軸で2つに分けた形を図で見せる','yBun'],
 ['K01','累乗：かっこがあるときとないとき','kb',/かっこの中の数も文字も|負の数の2乗|かっこがあるかないか|かっこの有無|かっこをつけないと|指数は、?すぐ左|負の数の累乗/,null,'(−3)² と −3² は答えの符号が変わるので、両方をならべる','ruijo'],
 ['K02','かっこの前の −','kb',/かっこの前|かっこのはずし方|中の符号を全部かえる/,null,'かっこの前が ＋ と − で、中の符号が変わるかどうかをならべる','kakko'],
 ['K03','ひき算は符号を変えてたす','kb',/ひき算は|負の数をひく|ひく数の符号/,null,'＋(−3) と −(−3) をならべて、ひくと符号が変わる所を見せる','hikizan'],
 ['K04','乗法公式：まん中の項は 2 倍','kb',/まん中の項は 2 倍|和の平方/,null,'(x＋3)² と x²＋3² をならべて、まん中の項のある・なしを見せる','joho'],
 ['K05','÷ のすぐうしろの式だけ分母へ','kb',/すぐうしろの式だけ|わる式は分母、かける式は分子/,null,'A÷B×C と A÷B÷C をならべて、分母に入るものを見せる','waru'],
 ['K06','負の数をかける回数と符号','kb',/負の数を[23]回かけると、符号は/,null,'2回（偶数）と3回（奇数）をならべて、符号のちがいを見せる','kaisu'],
 ['M01','移項（符号を変えて反対の辺へ）','my',/移項|左右を入れかえる|左右の入れかえ/,null,'「左右を入れかえる（符号はそのまま）」とくらべられるが、箱が 600 個をこえ、解説の式にはすでに矢印で移項を見せている。足すと紙のページが増える',null],
 ['M02','分母をはらうのは方程式だけ','my',/分母をはらう|分母をはらわず|方程式ではない|分母の \\\(x\\\) をかける/,null,'方程式（両辺に同じ数をかける）と式の計算（通分する）をならべられるが、箱の文にすでに両方の場合が書いてあり、箱が 700 個をこえる',null],
 ['M03','四分位数・範囲と四分位範囲','my',/四分位/,null,'箱ひげ図の図があると分かりやすいが、図形・グラフの性質ではない（資料の値の決まり）',null],
 ['M04','比例・反比例の見分け（x が 2 倍 → y は）','my',/倍 →|倍、3倍|比例か反比例かの見分け/,null,'比例と反比例の表をならべるとくらべになるが、多くの箱にもう表（図）があり、見分け方の箱は両方を書いている',null],
 ['N01','計算の手順（分配法則・等式の性質・通分・約分・加減法・代入法・比例式 など）','no',/比例式|分配法則|等式の性質|通分|約分|加減法|代入法|係数をそろえる|小数をなくす|両辺|右辺|項は符号ごと|同類項|文字の部分が同じ|逆数|わる数|わる式|わり算|かけ算|計算のきまり|計算の順序|置きかえ|共通な因数|くくる|因数分解|乗法公式|展開|有理化|√|平方根|解の公式|2次方程式|かけて 0|かけて数の項|分子|分母|符号|累乗|指数|同じ文字の積|文字式の表し方|整数は、分母が|わりきれる|筆算|分けてかける|消える|連立方程式|A＝B＝C|たすと|ひく式|うしろの分子|ひく分数|2乗|3乗|左辺|交換/,null,'式の変形の手順で、図にする形が無い。まちがえやすい所は解説の式（色の下線・矢印）とよくあるまちがいの箱で見せている',null],
 ['N02','文章題の量の関係（食塩・速さ・割合・道のり など）','no',/食塩|水を加える|割合|速さ|道のり|時間|はなれ方|人分|花束|深さ|増える|代金|個数|1000 でわる|単位|追いついた|出た時刻|秒ではない|横は左側|短くなった長さ/,null,'問題ごとの数で決まる量の関係。決まりの種類ごとに1つの図にすると数が合わない（図がいるものは問題の図にある）',null],
 ['N03','資料の活用・確率（平均値・中央値・最頻値・度数・確率）','no',/平均値|中央値|最頻値|度数|階級|累積|相対|確率|起こらない|合計|範囲/,/平均値|最頻値|合計＝/,'資料の値の決まりで、図形・グラフの性質ではない',null],
 ['K20','比例・反比例・関数の式と用語（反比例の積）','kb',/反比例の \\\(x\\\) と \\\(y\\\) の積/,/積は、いつも比例定数/,'xy＝a がどこから出るか（y＝a/x の両辺に x をかける）を1行で見せる。2026-12-15 19:22 川上さん「T ア」（修正メモ箱 fsk8）。名前のかっこの外は N04 と同じ＝箱の見出しは変わらない','hanpireiSeki'],
 ['N04','比例・反比例・関数の式と用語','no',/比例|反比例|関数|変数|定数|変域|\\\(x=0\\\) のとき|\\\(x\\\) と \\\(y\\\)|\\\(y\\div x\\\)|積が|変化の割合|グラフは原点から|のグラフ：|を通る|部分だけ|座標|点からまっすぐ|2人のグラフ|負の数の \\\(x\\\)|\\\(x\\\) が(正|負)の数の点|グラフをかいて|右上がり|右下がり|ただし|●はその数|\\\(x\\\) も \\\(y\\\) も同じ順|^\\\(x\\\) の変域$|^\\\(a\\\) が(正|負)の数の/,null,'式の形・用語の決まり。グラフの形の決まりは別の種類（Z22〜Z48）で図にした',null],
 ['N05','素数・倍数・約数・自然数','no',/公約数|公倍数|最小公倍数|最大公約数|約数|倍数|自然数|素因数|素数|偶数|奇数|整数|個数＝/,/2乗になる数|2乗すると|自然数の2乗|指数が奇数|倍数は/,'数の性質の決まり。図にする形が無い',null],
 ['N06','合同・証明・作図の決まり（図が箱か問題にあるもの）','no',/合同|対応する頂点|頂点は ≡|共通な辺|それぞれの条件|垂直二等分線|垂線|点と直線の距離|直線と平面の垂直|∥ は平行|両はしがあるか|直角三角形の合同|二等辺三角形の頂角|くの字|OU＝OX|AM＝|CM＝|PM＝|EM＝|AC と DB|PR と SQ|KM と NL|AB＋BC|PQ＋QR|KL＋LM|EF＋FG|WX＋XY|AC−BC|PR−QR|KM−LM|EG−FG|WY−XY|線分のたし算|直線 BA 上|ℓ と直角|●○：内角|● ＋ ○ は|三角形の角|別の求め方|△ABP|高さ：|底辺 \\\(|OD は全体|PR は全体|直角二等辺三角形|点対称移動|三角形の合同/,null,'合同条件・証明の決まりは、箱か問題にもうその問題の図がある（データの図）。種類で1つの図にすると問題の記号と合わない',null],
 ['N07','そのほか（用語・単位・円周率 π・決まりでない注意）','no',/.*/,/.*/,'用語・単位・注意の札で、図形・グラフの性質でもなく、まちがえやすい形をならべるものでもない',null],
];
/* 紙（.wsp）では、図やくらべを足した箱は右に浮かせず、段の幅いっぱいに置く（浮かせると箱の幅が 120px ほどになり、図の字が 8px まで小さくなるため）。図のある箱は、図を左・文を右にならべる（文が横に入りきらないときは図の下へ回る）。画面は今の箱のまま */
const ktKzStyle='<style>.kztt{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;margin-top:6px;padding-top:8px;border-top:1px dashed currentColor}.kztt svg{flex:0 0 auto;max-width:100%;height:auto;background:#fff;border-radius:10px}.kztt>div{flex:1 1 200px;line-height:1.7}.wsp .kztt{margin-top:3px;padding-top:4px}.wsp .kztt svg{width:170px}.wsp .kztt>div{line-height:1.45}.kzw,.kzt{display:contents}.wsp .gbox.kzb{float:none;clear:both;max-width:none;min-width:0;margin:6px 0 8px}.wsp .gbox.kzb .gbfig svg{max-width:100%;height:auto}.wsp .gbox.kzb .kzw{display:flex;flex-wrap:wrap;align-items:flex-start;gap:4px 12px}.wsp .gbox.kzb .kzf{flex:0 0 auto;max-width:100%}.wsp .gbox.kzb .kzt{display:block;flex:1 1 120px;min-width:min-content}.gbox.kzb .kzcap{max-width:240px}.wsp .gbox.kzb .kzf .kzcap{max-width:220px}</style>';
const ktKzHasFig=R=>R.some(r=>r[0]==='<'||/⟦F:|<svg\b/.test(r));
/* 箱の行 R（'!' の札の行をふくむ）から、合う種類の行を返す */
const ktKzFind=R=>{const tg=R.filter(r=>r[0]==='!').map(r=>r.slice(1));const tx=R.filter(r=>r[0]!=='!').join('｜');
 for(const r of ktKzRules){if(tg.length){if(tg.some(t=>r[3].test(t)))return r;}else if(r[4]&&r[4].test(tx))return r;}return null;};
/* 箱に足すもの。n＝箱の見出し（「公式・決まり」の箱だけ）。足すものが無ければ null */
/* 図に描く記号（1字の大文字）は、箱の文（札もふくむ）にある記号だけ。無い記号は描かない（問題の記号とぶつからないように）。図の下の文に、箱に無い記号があれば、記号を使わない文（cap0）にする */
const ktKzOnly=(o,R)=>{const ok=new Set((ktKzTx(R)+' '+ktKzTg(R)).match(/[A-Z]/g)||[]);o.fig=o.fig.replace(/<text([^>]*)>([A-Z])<\/text>/g,(m,a,c)=>(ok.has(c)||/italic/.test(a))?m:'');
 const cl=(o.cap||'').replace(/<[^>]*>/g,'').match(/[A-Z]/g)||[];if(cl.some(c=>!ok.has(c)))o.cap=o.cap0||'';o.L=(o.L||[]).filter(c=>ok.has(c));return o;};

/* 印か弧か（2026-12-04 16:56 川上さん「1種のときは弧でいい」）：図の中の印が1種類だけ（等しい角が1組だけ）なら、印は描かず弧だけにする。
   説明の文の印（●）は「弧」に言いかえる。印が2種類以上ある図は、印だけ（弧は描かない）。弧と印は同時に描かない */
const ktKzOne=(o,R)=>{if(!o||!o.fig)return o;const kinds=new Set();o.fig.replace(/<g class="kzm" data-m="([^"]+)">/g,(a,m)=>{kinds.add(m);return a;});
 const arc=kinds.size===1;o.fig=o.fig.replace(/<g class="kz([am])" data-m="([^"]+)">([\s\S]*?)<\/g>/g,(a,k,m,inner)=>(k==='a')===arc?inner:'');
 if(arc&&o.cap){const m=[...kinds][0];o.cap=o.cap.split(m).join('弧').replace(/（(<b[^>]*>)弧(<\/b>)・朱の印）/g,'（$1朱の弧$2）');}return o;};
const ktKzMake=(n,R)=>{try{const r=ktKzFind(R);if(!r||!r[6])return null;if(n!=='公式・決まり'&&!(n==='図で見る'&&/^Z8[01]$/.test(r[0])))return null;   /* 図で見る＝データの図がある箱。たとえの図だけは足す */
 if(r[2]==='zu'){if(ktKzHasFig(R))return null;const f=ktKzZ[r[6]];if(!f)return null;const o=f(R);if(!o)return null;o.id=r[0];o.kind='zu';return ktKzOne(ktKzOnly(o,R),R);}
 if(r[2]==='kb'){const f=ktKzKb[r[6]];if(!f)return null;const o=f(R);if(!o)return null;o.id=r[0];o.kind='kb';return o;}
 return null;}catch(e){return null;}};
/* ---------- 箱の文を「結論の式が先」に（2026-12-26。川上さん 12-24 18:01「結局何が言いたいかっていう結論をちゃんと先にボンって出すべき。用語じゃなくて式なら式」・12-24 19:18「AQア」・12-25 23:58「CXア」） ----------
   箱を組む前に、データの箱の文 t（& のあとの字。行の区切りは |）を、見本でOKになった形に置きかえて返す。データ（シートの解説）は書きかえない＝直すのはここだけ。
   画面・紙・類題・章まとめの全部に当たる。合う形が無い箱は、そのまま返す。新しい問題を書くときは、はじめから下の形（[見出し]＋1行目に式）で書いてよい（二重には変わらない） */
const ktKzS=String.raw;
const ktKzEx={
 bunbo:ktKzS`[分母をはらう]\(\large \begin{aligned}\dfrac{x}{3}&=5\\[7pt]\dfrac{x}{\underset{\color{#c2410c}{1}}{\cancel{3}}}\times \overset{\color{#c2410c}{1}}{\cancel{3}}&=5\times 3\\[7pt]x&=15\end{aligned}\)|分母をはらってよいのは、方程式（＝がある式）だけ|＝の無い式の計算は、分母をはらわずに通分する`,
 tsubun:ktKzS`[分数の式の計算]\(\large \begin{aligned}&\phantom{{}={}}\dfrac{x}{3}+\dfrac{x}{4}\\[7pt]&=\dfrac{4x}{12}+\dfrac{3x}{12}\\[7pt]&=\dfrac{7x}{12}\end{aligned}\)|通分して計算し、分母は答えに残す|＝の無い式なので、分母をはらわない`,
 kagen:ktKzS`[加減法]\(x+y=5\) …①　\(3x-2y=5\) …②|① の両辺に 2 をかけて、\(y\) の係数を \(2\) と \(-2\) にそろえる|\(\begin{array}{rrcl}&2x+\cancel{2y}&=&10\\+)&3x-\cancel{2y}&=&5\\\hline&5x&=&15\end{array}\)|たすと \(y\) が消えて、\(x\) だけの式になる`,
 dainyu:ktKzS`[代入法]\(y=\UA{2x-1}\) …①|\(3x+2y=12\) …②|\(\large 3x+2\UA{y}=12\)|\(\large 3x+2\UA{(2x-1)}=12\)|\(y\) に ① を代入すると \(y\) が消えて、\(x\) だけの式になる`,
 hanA:ktKzS`[反比例]\(\Large xy=a\)|\(a=x\times y\) で比例定数 \(a\) を出す|\(y=\dfrac{a}{x}\) に \(a\) を入れると、式ができる`,
 hanY:ktKzS`[反比例]\(\Large y=\dfrac{a}{x}\)|\(a\) は比例定数（0 でない数）`,
 hanX:ktKzS`[反比例]\(\Large xy=a\)|\(y=\dfrac{a}{x}\) の両辺に \(x\) をかけた形|\(x\) と \(y\) の積は、いつも比例定数 \(a\)`,
 hireiA:ktKzS`[比例]\(\Large a=\dfrac{y}{x}\)|\(y=ax\) の両辺を \(x\) でわった形`,
 sanhei:ktKzS`\(\Large a^2+b^2=c^2\)|\(c\) は斜辺、\(a\)・\(b\) は直角をはさむ2辺|!三平方の定理`,
 heiko:ktKzS`\(\large y=\UR{a}x+b\)|\(\large y=\UR{a}x+c\)|平行なら、傾き \(a\) が等しい|!平行な直線`};
const ktKzBig=s=>/^\\\((?!\\[lL]arge )/.test(s)?s.replace(/^\\\(/,'\\(\\large '):s;
const ktKzKetsu=t=>{try{
 const E=ktKzEx,h=(/^\[([^\]]+)\]/.exec(t)||[])[1]||'',b=h?t.slice(h.length+2):t,R=b.split('|'),tg=R.filter(r=>r[0]==='!').map(r=>r.slice(1)).join('｜'),X=R.filter(r=>r[0]!=='!'),x0=X[0]||'';
 const T=R.filter(r=>r[0]==='!');const J=(n,A)=>'['+n+']'+A.filter(Boolean).join('|');
 /* 見出し「数で確かめる」→「簡単な数で試す」（川上さん 12-25 15:15・21:26） */
 if(h==='数で確かめる'||/^数で確かめる/.test(b))return J('簡単な数で試す',[...X.map((r,i)=>i?r:r.replace(/^数で確かめる[：:]?\s*/,'')).filter(Boolean),...T.filter(r=>!/^!文字の式を数で確かめる$/.test(r))]);
 if(/数で確かめる：/.test(b))t=t.replace(/数で確かめる：/g,'簡単な数で試す：');
 if(h&&!/^(公式・決まり|用語|大前提)/.test(h))return t;
 /* 分母をはらう・通分 */
 if(/^分母をはらってよいのは、左辺＝右辺の方程式（等式）のときだけ$/.test(x0))return E.bunbo;
 if(/^これは方程式ではない/.test(x0)&&/通分して/.test(X[1]||''))return E.tsubun;
 if(/^式の計算は通分する$/.test(x0))return E.tsubun;
 /* 連立方程式 */
 if(/^(加減法：)?2つの式をたしたり(ひ|引)いたりして、文字を1つ消す$/.test(x0))return E.kagen+(/^加減法$/.test(tg)?'':'|'+T.join('|'));
 if(/^一方の式を、もう一方の式の文字に代入して、文字を1つ消す$/.test(x0)&&tg==='代入法')return E.dainyu;
 /* 比例・反比例 */
 if(/^反比例の \\\(x\\\) と \\\(y\\\) の積$/.test(tg)||(/xy=a/.test(b)&&/^反比例(：積が一定|の式)$/.test(tg)))return E.hanA;
 if(tg==='反比例の式'&&/0 でない定数/.test(x0))return E.hanY;
 if(/^反比例では、\\\(x\\\) と \\\(y\\\) の積が比例定数/.test(tg)&&/両辺に/.test(b))return E.hanX;
 if(/^比例では、\\\(y\\div x\\\) が比例定数/.test(tg)&&/両辺を/.test(b))return E.hireiA;
 if(tg==='三平方の定理'&&/^直角三角形で、直角をはさむ2辺を/.test(x0)&&X.length===2)return E.sanhei;
 /* 因数分解した2次方程式 */
 if(tg==='因数分解した2次方程式'){const i=X.findIndex(r=>/^\\\(\(x\+a\)\(x\+b\)=0\\\) の解は/.test(r));if(i>=0)return J(tg,[ktKzS`\(\large (x+a)(x+b)=0\) の解は`,ktKzS`\(\large x=-a,\ -b\)（符号をかえる）`,...X.filter((r,j)=>j!==i)]);}
 /* 変化の割合（関数 y＝ax²）：式の下に、前からの図 */
 if(/^大前提（関数/.test(h)&&/変化の割合/.test(h)){const f=(/⟦F:[\s\S]*?⟧|<svg[\s\S]*?<\/svg>/.exec(x0)||[''])[0],w=f?['（朱の枠）','（青の枠）']:['',''];
  return J(ktKzS`関数 \(y=ax^2\)`,[ktKzS`変化の割合 ＝ \(\Large a(x_1+x_2)\)`,ktKzS`この \(a\) は、\(\color{#FF4B00}{y=ax^2}\)`+w[0]+ktKzS`の \(a\)`,ktKzS`1次関数 \(\color{#005AFF}{y=ax+b}\)`+w[1]+ktKzS`の \(a\)（傾き）とは別`,f]);}
 /* 逆数 */
 const g=/^\\\((.+)\\\) の逆数は \\\((.+)\\\)$/.exec(X[1]||'');
 if(/^逆数＝かけて 1 になる数$/.test(x0)&&g&&X.length===2){const p=s=>/^[-+]/.test(s)?ktKzS`\left(${s}\right)`:s;return J(tg||'わる数を逆数にしてかける',[ktKzS`\(\large \div ${p(g[1])}=\times ${p(g[2])}\)`,x0]);}
 /* 代入：式を先に・用語の説明はそのあと */
 if(X.some(r=>/^代入＝式の中の文字を、数や式に置きかえること$/.test(r))){const F=[];X.filter(r=>!/^代入＝/.test(r)).forEach(r=>(/^\\\(.*\\\)　*→　*\\\(.*\\\)$/.test(r)?r.split(/　*→　*/):[r]).forEach(s=>{s=s.replace(/^\\\(\\rightarrow\\ /,'\\(').trim();if(s)F.push(ktKzBig(s));}));return J('代入',[...F,'代入＝文字を数や式に置きかえること',...T]);}
 /* 約分・平行 */
 const y=/^\\\(\\dfrac\{(\d+)((?:\\times \d+)+)\}\{(\d+)\}=(.+)\\\)$/.exec(X[1]||'');
 if(/^約分：分子と分母を同じ数でわる$/.test(x0)&&y&&y[1]===y[3])return J('約分',[ktKzS`\(\large \dfrac{\overset{\color{#c2410c}{1}}{\cancel{${y[1]}}}${y[2]}}{\underset{\color{#c2410c}{1}}{\cancel{${y[3]}}}}=${y[4]}\)`,'分子と分母を同じ数でわる']);
 if(/^平行な2(つの直線|直線)は、傾きが等しい$/.test(x0)){if(X.length===1)return E.heiko;return [...X.slice(1).map(ktKzBig),'平行なら、傾きが等しい','!平行な直線'].join('|');}
 /* 三角形の外角：結論の式が先・名前に「スリッパの形」（2026-12-28 12:34 川上さん「スリッパの形っていうのもちゃんと書いて」） */
 /* 前の図（●▲・●○。データの中の svg と ⟦F:…GAIKAKU:[]⟧）が入った箱も同じ形にそろえる */
 if(X.length===1&&/^三角形の外角/.test(tg)&&(/^三角形の外角は、(その)?となりにない2つの内角の和(に等しい)?$/.test(x0)||/^<svg [^>]*aria-label="三角形の外角の図"[^]*<\/svg>$/.test(x0)||/^⟦F:[^⟧]*GAIKAKU:\[\]⟧$/.test(x0)))return ktKzS`[公式・決まり]\(\large {\color{#c2410c}{\text{外角}}}={\color{#005AFF}{a}}+{\color{#15803d}{b}}\)|となりにない2つの内角の和|!三角形の外角（スリッパの形）`;
 /* 三角形の合同条件：①②③ の番号を出さない（2026-12-28 No.2087。問題の三角形の番号・空らんの①・証明の①と同じ字で、「この問題は ③」がどれのことか読み分けられなかった）。直角三角形の合同条件の箱と同じく、条件の名前で書く */
 const gj=/^三角形の合同条件(?:（この問題は ([①②③])）)?$/.exec(tg);
 if(gj&&['① 3組の辺が','② 2組の辺とその間の角が','③ 1組の辺とその両端の角が'].every(s=>X.some(r=>r.indexOf(s)===0)))return (h?'['+h+']':'')+[...X.map(r=>r.replace(/^[①②③] /,'')),'!三角形の合同条件'+(gj[1]?'（この問題は「'+['3組の辺','2組の辺とその間の角','1組の辺とその両端の角']['①②③'.indexOf(gj[1])]+'」）':'')].join('|');
 return t;}catch(e){return t;}};
/* 箱の見出し（2026-12-04 01:37 川上さんの指摘2）：上の見出しを「公式・決まり」から決まりの名前に。下の札と同じ字は2回出さない。全部の箱に当てる。
   ktKzHead(n,R)＝[見出し, 札を直した行]。名前の決め方：①札が短い名前（16字まで・式なし・「：」なし）＝札を見出しにして札は消す
   ②札が「名前：説明」で名前が10字まで（「大前提」は名前ではない）＝名前を見出しに、札は説明だけ残す
   ③それ以外＝決まりの種類の名前（かっこの中は外す）。種類が「そのほか」「…など」のまとめなら「公式・決まり」のまま（札はそのまま） */
const ktKzHead=(n,R)=>{try{if(n!=='公式・決まり')return [n,R];const i=R.findIndex(r=>r[0]==='!');const tg=i>=0?R[i].slice(1).trim():'';
 const plain=t=>!/\\\(|<|\$|[、。，,]/.test(t);
 if(tg&&plain(tg)&&!/[：:]/.test(tg)&&[...tg].length<=16)return [tg,R.filter((r,j)=>j!==i)];
 const m=/^([^：:]{1,10})[：:]\s*(.+)$/.exec(tg);if(m&&plain(m[1])&&!/^(大前提|別の求め方|注意|ポイント|コツ|ヒント)$/.test(m[1]))return [m[1],R.map((r,j)=>j===i?'!'+m[2]:r)];
 const r=ktKzFind(R);if(r&&!/そのほか|など）|など\)/.test(r[1])){const k=r[1].replace(/（[^）]*）/g,'').trim();
  /* 2026-12-26 分野の名前（資料の活用・確率／比例・反比例・関数の式と用語／素数・倍数・約数・自然数／合同・証明・作図の決まり）は見出しに出さない。札の結論を見出しに。札が無ければ、1行目の「〇〇＝」「〇〇は、」の〇〇 */
  if(/^(N0[3-6]|K20)$/.test(r[0])){if(tg)return R.length>1?[tg,R.filter((r,j)=>j!==i)]:[n,R];const x=R[0]||'',a=/^([^＝。、\\|]{2,24})＝/.exec(x),b=/^([^＝。、\\|]{2,24})は、(.+)$/.exec(x),c=/^(.+)。(\\\(1\\\) も自然数の2乗)$/.exec(x);
   if(a)return [a[1],R];if(b)return [b[1],[b[2],...R.slice(1)]];if(c)return [c[2],[c[1],...R.slice(1)]];if(R.length>1&&plain(x.replace(/、/g,''))&&[...x].length<=30)return [x,R.slice(1)];return [n,R];}
  if(k&&k!==tg)return [k,R];}
 return [n,R];}catch(e){return [n,R];}};
/* 式の折り返し（2026-12-04 01:37 川上さんの指摘1）：箱の行の式 \( … \) が長いと箱の右へはみ出す（KaTeX の式は途中で折れない）。
   式の一番外の「＝」の前で式を分け、分けた所で折り返せるようにする（\(A\)<wbr>\(=B\)<wbr>\(=C\)）。かっこ・{ }・\begin の中の＝では分けない。短い式（24字まで）はそのまま。全部の箱の行に当てる */
const ktKzWrapEq=row=>{if(typeof row!=='string'||row.indexOf('\\(')<0)return row;
 return row.replace(/\\\(([\s\S]*?)\\\)/g,(all,t)=>{if(t.length<=24||/\\begin|\\\\/.test(t))return all;const P=[];let d=0,st=0;
  for(let i=0;i<t.length;i++){const ch=t[i];if(ch==='{'||ch==='('||ch==='[')d++;else if(ch==='}'||ch===')'||ch===']')d--;
   else if(d===0&&i>st&&(ch==='='||ch==='＝')&&t[i-1]!=='\\'&&!/\\(?:leq|geq|neq)$/.test(t.slice(Math.max(0,i-5),i))){P.push(t.slice(st,i));st=i;}}
  P.push(t.slice(st));if(P.length<2)return all;const bg=(/^\\[lL]arge /.exec(t)||[''])[0];return P.map((x,i)=>'\\('+(i&&bg?bg+'{}':'')+x+'\\)').join('<wbr>');});};
