/* gg_paper.js：ぐるぐるの紙（2026-11-03 川上さん 20:41「紙を先に作って PDF で見る」）。先生画面の［ぐるぐる印刷］と確かめの道具が使う。
   元＝モック ジョブス用\道具\20261021_ぐるぐる中2数学\shell2.html の sheetHtml・gLay・紙の CSS（川上さんが確かめた形）を、そのまま移した。決まり＝仕様書\ぐるぐる_作り方の決まり.md §5 紙・§0c「名前と見出し」
   使い方：
     ggPaper.css            ＝紙の CSS（.ggp の中だけに効く）。ページに <style> で入れる
     ggPaper.round(GG, パートid, 回)  ＝通常回の紙（表と裏の2枚）の HTML。<div class="ggp">…</div> の中に入れる
     ggPaper.layout(root)   ＝入れたあと（KaTeX を描いたあと）に呼ぶ：表と裏の分け方と計算の枠の高さを決める（gLay）
     ggPaper.KX(el)         ＝紙の中の数式を描く（アプリと同じ書き方）
   GG＝ggBuildData（gg_load.js）の返り（図を描いたもの） */
(function(G){
const KANA='アイウエオカ';
const RD=r=>kaiNa(r);
/* 2026-12-10 番号の箱（川上さん 15:59「Bア」＝見本のとおり・決まりの正本＝ジョブス用\仕様書\KWT_共通の決まり.md「2026-12-10 全部の教材に広げる」）。
   番号はサーバー（kwtGAS.gs pnoMap_）がパートの行に付けた pno・pno_s（gg_load.js が p.pno・p.pno_s に入れる）。教室（回の名前の末尾 1）＝黒地に白・宿題（末尾 2）＝白地に黒枠。
   表の頭は大きい箱、裏・続きの頭は小さい箱（sm）。番号の無いパート（章まとめなど・GAS が古いとき）は何も出さない。英語の紙（gg_paper_en.js）もこれを使う */
const PNO=(p,R,sm)=>{if(!p||!(+p.pno>0))return '';const h=/2$/.test(String(R||''));return `<div class="pno ${h?'h':'k'}${sm?' sm':''}"><small>${p.pno_s?p.pno_s+' No.':'No.'}</small><b>${+p.pno}</b><i>${h?'宿題':'教室'}</i></div>`;};   /* 2026-12-08 回の名前は kyotsu/kyozai_shiki.js の kaiNa（A教室・A宿題…） */
const MARU='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮';
const SJN={ma:'数学',en:'英語'};
const NQ=items=>(items||[]).reduce((s,it)=>s+(it&&it.ren?it.steps.length:1),0);
function NMS(name){const s=String(name||''),i=s.indexOf('（');if(i<0)return {main:s,sub:''};const j=s.indexOf('）',i);return j<0?{main:s.slice(0,i).trim(),sub:s.slice(i+1)}:{main:(s.slice(0,i)+s.slice(j+1)).trim(),sub:s.slice(i+1,j)};}
/* 見出しの名前（gg_shell.js の HD と同じ作り） */
function HD(GG,id){const ny=(GG.ny||[]).find(q=>q.id===id);
 if(ny){const nm=NMS(ny.name);const a=ny.after?HD(GG,ny.after):null;return {subj:ny.subj||'ma',grade:ny.grade,unit:'入試パターン',k:0,n:0,maru:'',main:nm.main,sub:nm.sub,name:ny.name,ny:true,aft:a?a.unit+' '+a.maru:''};}
 for(const u of GG.units){const k=u.parts.findIndex(x=>x.id===id);if(k>=0){const x=u.parts[k],nm=NMS(x.name);return {subj:u.subj||'ma',sjn:u.sjn,grade:u.grade,unit:u.unit,k:k+1,n:u.parts.length,maru:MARU[k]||'('+(k+1)+')',main:nm.main,sub:nm.sub,name:x.name};}}
 return {subj:'ma',grade:'',unit:'',k:0,n:0,maru:'',main:'',sub:''};}
/* 2026-12-09 紙の下の行の左（kyotsu/kami_waku.js・紙の一覧の正本「枠の決まり」）：教材の名前＝学年教科＋単元とパートの番号（入試パターンは「入試パターン」） */
const KYO=H=>`${H.grade}${H.sjn||SJN[H.subj]||'数学'} ${H.unit}${H.maru||''}`;
const FT=(H,g,t)=>`<div class="sh-ft kw-ft" data-kw-g="${g}"><span class="kw-l">${KYO(H)}　${t}</span><span class="kw-c"></span><span class="kw-r"></span></div>`;
const CALL=(GG,id,R)=>{const h=HD(GG,id);return (h.ny?'入試パターン '+h.main:h.unit+h.maru)+(R?' '+RD(R):'');};
const GMAC={'\\UA':'\\htmlClass{gsa}{#1}','\\UB':'\\htmlClass{gsb}{#1}','\\UC':'\\htmlClass{gsc}{#1}','\\UD':'\\htmlClass{gsd}{#1}','\\UE':'\\htmlClass{gse}{#1}','\\UR':'\\htmlClass{gsr}{#1}','\\AF':'\\htmlData{af=#1}{#2}','\\AT':'\\htmlData{at=1}{#1}','\\ATD':'\\htmlData{atd=1}{#1}','\\AFB':'\\htmlData{afb=#1}{#2}','\\ATB':'\\htmlData{atb=1}{#1}','\\ATDB':'\\htmlData{atdb=1}{#1}'};   /* 2026-11-04 矢印の2つ目の組（gg_app.js と同じ）。紙は矢印を描かないが、式が赤いエラーにならないように */
const KX=el=>{try{renderMathInElement(el,{delimiters:[{left:'\\(',right:'\\)',display:false}],throwOnError:false,trust:true,strict:false,macros:GMAC});}catch(e){}};
/* 2026-12-07 紙の区分の見出し：表紙の行の gg.kubun（[[問題の数,呼び名],…]）があれば、その数で区切る。無ければ今までどおり（3問目まで復習） */
function SEC_(p,H,i){const kb=p&&p.kubun;if(Array.isArray(kb)&&kb.length){let n=0;for(const x of kb){if(i===n)return String(x[1]);n+=+x[0];}return i===n?`${H.unit}${H.maru}　${H.main}`:'';}return i===0?(H.unit==='小学校の総復習'?'基礎計算':'復習'):i===3?`${H.unit}${H.maru}　${H.main}`:'';}
function sheetHtml(GG,p,R){const rd=p.rounds[R];const H=HD(GG,p.id);const GN=NQ(rd);
 /* 2026-11-01 23:13 川上さん「OKです」：番号は大問式（アプリの mkBlocks と同じ分け方）。連問＝1つの大問、続けて同じ g の問題＝1つの大問（指示文は1回・小問は (1)(2)…）。決まり §0c 点検1 */
 const BK=[];let gk=null;rd.forEach((it,i)=>{if(it.ren){BK.push({items:[i]});gk=null;return;}if(!gk||gk.key!==(it.g||'')){gk={key:it.g||'',items:[]};BK.push(gk);}gk.items.push(i);});
 const POS={};BK.forEach((b,bi)=>b.items.forEach((i,k)=>POS[i]={num:bi+1,k,n:b.items.length}));
 const unit=(it,sec,ii)=>{const ss=it.ren?it.steps:[it];
  /* 2026-11-01 作図を選ぶ問題＝選択肢が図（<svg）で、問題文（連問は小問の文も）に「作図」がある。計算の枠は出さない（決まり §0c 紙の作図・グラフを選ぶ問題）。
     グラフを選ぶ問題（1次関数・ダイヤグラム・水面のグラフなど）は図の6択でも「作図」が無いので、計算の枠を出す */
  const zuOf=st=>(st.c||[]).some(c=>/<svg/.test(c))&&/作図/.test(String(it.q||'')+String(st.s||''));const noCalc=ss.every(st=>zuOf(st)||!!st.skz)||!!it.nc;   /* 2026-12-07 it.nc＝式を書かない問題（すぐ答える計算）は計算の枠を出さない */
  const body=ss.map((st,si)=>{const ps=POS[ii],grp=!it.ren&&ps.n>1,first=it.ren?si===0:ps.k===0,sub=it.ren?`(${si+1})`:grp?`(${ps.k+1})`:'';const vis=c=>String(c).replace(/<[^>]+>/g,'').replace(/\\(dfrac|frac|leqq|geqq|lt|gt|quad|text|times|div)/g,'#').replace(/[{}\\()]/g,'');const gx=st.c.some(c=>/<svg/.test(c));const long=false;   /* 2026-12-02 質問DO ア：列は紙に置いて測って決める（chFit）＝字数では決めない */
   const head=(it.ren&&si===0)||!it.ren?`<div class="qq">${it.gh&&!it.ren&&ps.k===0?`<div>${it.gh}</div>`:''}${grp?sub+' ':''}${it.q}${!it.ren&&st.g1?`<div class="grq">${st.g1}</div>`:''}</div>`:'';
   const chs=st.g1?st.c.map(()=>'<span></span>').join(''):gx?st.c.map((c,i)=>`<span><b class="gk">${KANA[i]}</b>${c}</span>`).join(''):st.c.map((c,i)=>`<span>${KANA[i]}　${c}</span>`).join('');
   return `<div class="sq"><div class="no${first?'':' sub'}">${first?ps.num:''}</div><div class="bd">${head}${it.ren?`<div class="qq">(${si+1}) ${st.s}${st.g1?`<div class="grq">${st.g1}</div>`:''}</div>`:''}${st.skz?`<div class="skzw"><div class="skzh">${st.sk&&st.sk.grid?'下の方眼に、移した図をかきなさい。':st.sk&&st.sk.tk?'下の図に作図しなさい。作図に使った線と平行の印は消さない。':'下の図に、コンパスと定規で作図しなさい。作図に使った線は消さない。'}</div>${st.skz}</div>`:`<div class="ch ${st.g1?'g1n':gx?'g6 '+(zuOf(st)?'zu':'gr'):long?'l2':''}">${chs}</div>`}${st.ho?`<div class="ho">${st.ho}</div>`:''}</div><div class="an${st.skz?' skz':''}">${sub?`<span class="ank">${ps.num}${sub}</span>`:''}</div></div>`;}).join('');
  const nL=o=>{let n=0;const w=x=>{if(Array.isArray(x))x.forEach(w);else if(x&&typeof x==='object')Object.keys(x).forEach(k=>{if(k==='w'&&Array.isArray(x.w))x.w.forEach(l=>{if(/^\\\(/.test(String(l)))n++;});else if(typeof x[k]==='object')w(x[k]);});};w(o);return n;};   /* 解説の式の行数（\( で始まる行）＝計算の枠の大きさの目安（2026-11-21） */
  return `<div class="su${noCalc?' nocalc':''}" data-l="${nL(it)}">${sec?`<div class="sh-sec">${sec}</div>`:''}${body}${noCalc?'':'<div class="calc"><span>計算</span></div>'}</div>`;};
 const units=rd.map((it,i)=>unit(it,H.ny?(i===0?'基礎':i===5?`入試の形　${H.main}`:''):SEC_(p,H,i),i));
 const dots=Array.from({length:H.n},(_,i)=>`<span class="${i+1===H.k?'on':''}">${i+1}</span>`).join('');
 const hd=ktAtH({cls:'gm',pno:PNO(p,R),...ktAtRd(H,{sj:SJN[H.subj]||'数学'}),lx:H.ny?`<div class="sh-dots"><i>${H.aft} が終わったら挑戦</i></div>`:'',rd:RD(R),rt:`${GN}問・${p.min||10}分`,qr:'QR',qrc:'op',f:{sc:['正解',`／${GN}`]}})+`
 <div class="sh-ins">計算の枠に式を書いて解き、答えをア〜カから選んで、右の枠に記号を書きなさい。（${p.min||10}分）</div>`;
 /* 2026-11-23 紙の直し係P（川上さん 02:03「Aア」）：回の行に2枚の印（gg.sh＝2 → gg_load.js の p.shR[回]）がある回だけ A4 両面2枚（4ページ）。
    1枚目 表（見出し）→ 1枚目 裏 → 2枚目 表 → 2枚目 裏。2枚目の表は裏と同じ続きの見出し。下の文字は「1枚目 表（裏に続く）」…「2枚目 裏」。印の無い回は今までと1字も同じ */
 const two=!!(p.shR&&p.shR[R]===2);
 if(two){const ct=t=>`<div class="sh-cont">${PNO(p,R,1)}${CALL(GG,p.id,R)}（${t}）<small>　${H.main}</small></div>`;
  return `<div class="sheet sf" data-r="${R}" data-sh="2">${hd}<div class="sbody">${units.join('')}</div>${FT(H,p.id+'|'+R,'問題用紙　'+RD(R))}</div>`
  +`<div class="sheet sb" data-r="${R}">${ct('1枚目 裏')}<div class="sbody"></div>${FT(H,p.id+'|'+R,'問題用紙　'+RD(R))}</div>`
  +`<div class="sheet sf s2" data-r="${R}">${ct('2枚目 表')}<div class="sbody"></div>${FT(H,p.id+'|'+R,'問題用紙　'+RD(R))}</div>`
  +`<div class="sheet sb" data-r="${R}">${ct('2枚目 裏')}<div class="sbody"></div>${FT(H,p.id+'|'+R,'問題用紙　'+RD(R))}</div>`;}
 return `<div class="sheet sf" data-r="${R}">${hd}<div class="sbody">${units.join('')}</div>${FT(H,p.id+'|'+R,'問題用紙　'+RD(R))}</div>`
  +`<div class="sheet sb" data-r="${R}"><div class="sh-cont">${PNO(p,R,1)}${CALL(GG,p.id,R)}（裏）<small>　${H.main}</small></div><div class="sbody"></div>${FT(H,p.id+'|'+R,'問題用紙　'+RD(R))}</div>`;}

/* 2026-12-02 入試パターンの表紙（川上さん CJ・CK）：A・B・C ごとに1枚。中身はアプリの表紙（toku_app.js の __gCvEx・__gCvSrc）と同じ決まり＝
   その文字の例題（gg.cover[文字]）のうち、出どころ（年度と問題）がちがうときだけ2つ、同じなら1つ。出どころ・正答率・落とせない／差がつく の札 */
/* 2026-12-02 入試パターンの表紙（川上さん CJ・CK）：A・B・C ごとに1枚。例題は kyotsu/hyoshi.js（アプリの表紙と同じもの）。見た目は下の CSS の .cov の中 */
/*KT-AT:ここから（正＝kyotsu/kami_atama.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
/* kyotsu/kami_atama.js：紙の頭（2026-12-20 20:39 川上さん「Aア」・19:5x「紙の頭一つにするかは、できるんだったら絞った方がいい」・18:51「今あるものちゃんと使えよ…共通部品使おうぜ。当てはまんないやつは派生として作る」）。
   ぐるぐる（数学・英語）・章まとめテスト・単元テスト・英検のまとめテストと診断テストの紙の頭は、全部これで作る。直すのはここだけ → 道具 gyo_kumikomu.py（印 KT-AT）
   入れ先＝guru/gg_paper.js（ggPaper.AT・ggPaper.TK として gg_paper_en.js も使う）・kyotsu/toku_app.js（章まとめ・単元テストの頭）。
   前は同じ形の HTML を 7 か所に別々に書いていた（gg_paper.js 2・gg_paper_en.js 4・toku_app.js 1）。CSS は gg_paper.js と gg_paper_en.js に分かれていた。決まり＝仕様書\KWT_紙の一覧.md「頭」
   ktAtH(o)：頭の HTML。o の中身（無いものは出さない）
     cls  .sh-h に足す class（'gm'＝回と問数を題の横・QR を右の端から 40mm の内）
     pno  左の番号の箱の HTML（ggPaper.PNO）
     k    教材の名前の行（.sh-k）／ tt 大きな題（.sh-tt）・ttc その class（'tkw'＝札があるので折り返す）／ ps 紙の名前の行（.sh-ps）／ lx 左の下に足す HTML（.sh-dots など）
     rd   右の回（.sh-rd）／ rt 右の問数・時間（.sh-rt）。両方 null なら右の箱を出さない
     qr   QR の箱の中身（null なら出さない）・qrc その class（'big'＝答え合わせ用 27mm・'aw'＝答えを入れる・'op'＝ぐるぐるの通常回の「この回を開く」23mm（2026-12-21 18:3x 単語の紙・練習プリントの 'sm' 17mm に効いていたので分けた）。（'sm'＝17mm・上に字 は 2026-12-21 20:10 に使う紙が無くなったので消した。単語の紙・練習プリントも 'op'）。2026-12-21 16:41 川上さん「この回を開くって文字いらんだろ。その分でっかくしなよ」「番号…横に置いても」・16:45「Aア」＝字は出さず、番号は QR の右の空き（右の端から 40mm の外）に横書き）。絵は先生画面が印刷の前に入れる
     f    月日・名前の欄を頭の下に出す。f.sc＝[左, 右] で点数の欄（例 ['点数','／100']）
   ktAtF(f)：月日・名前（・点数）の欄だけ（頭と離して置く紙のため。f は上の f と同じ）
   ktAtLis()：リスニングの印（黒い丸に白いヘッドホン・2026-12-22）。リスニングの問題の番号の横だけに置く（見出しには置かない・12-22 02:10）
   ktAtTK(t)：テストの種類の黒い札（章まとめテスト・単元テスト・まとめテスト①・診断テスト）。通常回には出さない（2026-12-10 決定）
   ktAtCSS：頭の CSS（ggPaper.css に入る。先生画面が組む紙は teacher.html の _ktAtCssOnce_ が入れる）
   先生画面が組む紙（単語の紙など）は頭を <div class="ggp"> で包んで ktAtH を呼ぶ */
const ktAtF=f=>`<div class="sh-f"><span class="b" style="width:24mm">　月　　日</span><span class="b nm">名前</span>${f&&f.sc?`<span class="b sc"><span>${f.sc[0]}</span><span>${f.sc[1]}</span></span>`:''}</div>`;
const ktAtTK=t=>`<span class="tk-bd">${t}</span>`;
/* 2026-12-21 20:42 川上さん「名前欄もう少し長く・正解の大きいの OK」（見本＝KWT 直下 20261221_見本_名前の欄を頭の行に.png の案）：月日・名前・点数の欄は頭の中（題の下・QR の左・名前は QR の手前まで伸ばす）。頭の下の線はその下。点数の欄は幅 34mm・高さ 11mm・満点の字 12pt。o.f が無い頭は今までと同じ形 */
const ktAtLR=o=>`<div class="sh-l"><div class="sh-k">${o.k==null?'':o.k}</div><div class="sh-tt${o.ttc?' '+o.ttc:''}">${o.tt==null?'':o.tt}</div><div class="sh-ps">${o.ps==null?'':o.ps}</div>${o.lx||''}</div>`
 +(o.rd==null&&o.rt==null?'':`<div class="sh-r">${o.rd==null?'':`<div class="sh-rd">${o.rd}</div>`}${o.rt==null?'':`<div class="sh-rt">${o.rt}</div>`}</div>`);
const ktAtH=o=>`<div class="sh-h${o.cls?' '+o.cls:''}${o.f?' hf':''}">${o.pno||''}`
 +(o.f?`<div class="sh-mid"><div class="sh-top">${ktAtLR(o)}</div>${ktAtF(o.f)}</div>`:ktAtLR(o))
 +(o.qr==null?'':`<div class="sh-qr${o.qrc?' '+o.qrc:''}">${o.qr}</div>`)+'</div>';
/* 2026-12-21 川上さん 15:19「ぐるぐるのプリントのヘッダー、各パートの違いが区別がつかない。子供は無理でしょ」・15:49〜15:56 イ２「ア」：
   ぐるぐるの通常回の頭＝上の行に学年教科・ぐるぐる・単元名／大きい字に「黒丸のパートの番号・小さい ／全部の数・パートの名前」。いちばん大きい字が、その紙だけの名前になる（英検の回の紙＝パート名・単語の紙＝No. と同じ考え）。
   入試パターン（H.ny）は今までどおり。ktAtRd(H,o)＝k・tt・ttc・ps を返す（o.sj＝教科の字の既定・o.kx＝単元名のうしろに足す HTML・o.ps＝紙の名前の行）。
   ktAtFit(root)＝パートの名前が右の箱（回の名前・QR）に届くときは、1行のまま字を小さく（28→20px）、それでも入らなければ2行で（24→18px）。紙を割り付ける前に呼ぶ */
const ktAtRd=(H,o)=>{o=o||{};const kk=`${H.grade}${H.sjn||o.sj||'数学'}<b>ぐるぐる</b>`;const sub=H.sub?` <small>（${H.sub}）</small>`:'';
 if(H.ny)return {k:kk,tt:`${H.unit} <span class="mr">${H.maru||''}</span>`,ps:`${H.main}${sub}${o.ps?'　'+o.ps:''}`};
 return {k:`${kk}<span class="sh-ku">${H.unit}</span>${o.kx||''}`,tt:`<span class="gg-mw"><span class="gg-maru">${H.k}</span>${H.n>1?`<span class="gg-of">／${H.n}</span>`:''}</span><span class="gg-nm">${H.main}${H.sub?`<small>（${H.sub}）</small>`:''}</span>`,ttc:'gg-tt',ps:o.ps||''};};
const ktAtFit=root=>{const L=[];(function w(n){if(!n)return;if(n.querySelectorAll)n.querySelectorAll('.sh-tt.gg-tt .gg-nm').forEach(x=>L.push(x));if(n.shadowRoot)w(n.shadowRoot);})(root);
 L.forEach(nm=>{const l=nm.closest('.sh-l'),h=nm.closest('.sh-h');if(!l||!h)return;const Q=[].slice.call(h.querySelectorAll('.sh-qr,.sh-r'));
  /* 高さの上限＝QR の高さか、名前を1行（28px）にしたときの頭の高さの大きいほう（頭の高さは番号の箱や右の箱でも決まるので、名前のせいで高くしない） */
  nm.style.display='none';const h0=h.getBoundingClientRect().height;nm.style.display='';const qe=h.querySelector('.sh-qr');const lim=Math.max(qe?qe.getBoundingClientRect().height:0,h0+33);
  const R=(f,n)=>{nm.style.fontSize=f+'px';const r=nm.getBoundingClientRect();let ql=1e9;Q.forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&b.left>=r.left)ql=Math.min(ql,b.left);});return r.height<=f*1.15*n+2&&r.right<=ql-2&&l.scrollWidth<=l.clientWidth+1;};
  const H=()=>h.getBoundingClientRect().height<=lim+1;
  for(let f=28;f>=20;f--)if(R(f,1)&&H())return;for(let f=24;f>=16;f--)if(R(f,2)&&H())return;for(let f=24;f>=16;f--)if(R(f,2))return;});};   /* 1行で入れば 28→20px、入らなければ2行で 24→16px（まず1行・頭の高さが上限をこえない形を先に選ぶ） */
const ktAtCSS='.ggp .sh-k .sh-ku{margin-left:6px}.ggp .sh-tt.gg-tt{display:flex;align-items:center;white-space:normal;margin-top:2px}.ggp .gg-mw{display:flex;align-items:flex-end;flex:none;margin-right:3mm}.ggp .gg-maru{width:9mm;height:9mm;border-radius:50%;background:#111;color:#fff;font-size:22px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;line-height:1}.ggp .gg-of{font-size:12px;font-weight:700;margin-left:1mm;line-height:1}.ggp .gg-nm{font-size:28px;font-weight:900;line-height:1.15;min-width:0;word-break:normal;overflow-wrap:anywhere}.ggp .gg-nm small{font-size:.55em;font-weight:700;color:#111;margin-left:.2em}.ggp .sh-l:has(.gg-tt) .sh-ps:empty{display:none}\n'+'.ggp .sh-h:has(>.pno) .sh-l{flex:1 1 auto;min-width:0}.ggp .sh-h:has(>.pno) .sh-r{flex:0 0 auto;margin-left:auto}.ggp .sh-h:has(>.pno) .sh-qr{flex:0 0 auto}\n.ggp .sh-h{display:flex;align-items:flex-start;gap:12px;border-bottom:2.5px solid #111;padding-bottom:5px}\n.ggp .sh-l{flex:1;min-width:0}\n.ggp .sh-k{font-size:18px;font-weight:800;color:#111;line-height:1.3}.sh-k b{border:1.3px solid #111;border-radius:4px;padding:0 5px;margin-left:5px;color:#111;font-weight:700;font-size:14px}\n.ggp .sh-tt{font-size:28px;font-weight:900;line-height:1.12;margin:1px 0 0;white-space:nowrap}.sh-tt .mr{font-size:30px}\n.ggp .sh-ps{font-size:13.5px;font-weight:700;line-height:1.3;margin-top:1px}.sh-ps small{font-weight:500;color:#4b5563;font-size:11.5px}\n.ggp .sh-dots{display:flex;gap:5px;margin-top:4px;align-items:center}.sh-dots span{width:19px;height:19px;border-radius:50%;border:1.4px solid #111;font-size:10.5px;font-weight:700;display:flex;align-items:center;justify-content:center;box-sizing:border-box}.sh-dots span.on{background:#111;color:#fff}\n/* 2026-11-02 00:50 川上さん「B」：丸は単元名の横（パート名の下に置かない）・直径8mm・1パートの単元は出さない */\n.ggp .sh-tt .sh-di{display:inline-flex;vertical-align:middle;margin:0 0 5px 4mm;gap:1.6mm}.sh-tt .sh-di span{width:8mm;height:8mm;font-size:15px;border-width:1.8px}.sh-dots i{font-style:normal;font-size:10px;color:#4b5563;margin-left:3px}\n.ggp .sh-r{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:none}\n.ggp .sh-rd{border:2.5px solid #111;border-radius:7px;padding:0 12px;font-size:25px;font-weight:900;line-height:1.3}\n.ggp .sh-rt{font-size:11.5px;font-weight:700}\n.ggp .sh-qr{width:17mm;height:17mm;border:1px dashed #64748b;font-size:9px;color:#64748b;display:flex;align-items:center;justify-content:center;text-align:center;flex:none}\n.ggp .sh-f{display:flex;gap:8px;margin:6px 0 2px;font-size:12px}\n.ggp .sh-f .b{border:1px solid #111;border-radius:4px;padding:2px 8px;height:9mm;display:flex;align-items:center}\n.ggp .sh-f .nm{flex:1}.sh-f .sc{width:32mm;justify-content:space-between}\n.ggp .sh-h:not(:has(.sh-qr)) .sh-k{font-size:14px}\n.ggp .tk-bd{display:inline-block;background:#111;color:#fff;font-size:20px;font-weight:900;line-height:1;padding:5px 10px 6px;border-radius:5px;margin-left:5mm;vertical-align:5px;letter-spacing:.05em;white-space:nowrap;-webkit-print-color-adjust:exact;print-color-adjust:exact}.ggp .sh-tt.tkw{white-space:normal}\n.ggp .sh-h.gm .sh-l{flex:0 1 auto}.ggp .sh-h.gm .sh-r{margin-right:auto}.ggp .sh-h.gm .sh-qr{margin-right:30mm}\n.ggp .sh-qr.big{width:27mm;height:27mm;font-size:10px}'
 +'.ggp .sh-f .nm .ggpr-nm{font-size:15pt;font-weight:700;margin-left:2mm}.ggp .sh-qr svg.fs-qr{width:100%;height:auto;display:block}.ggp .sh-qr.has{border:0;flex-direction:column;gap:0}.ggp .sh-qr .ggqr-ls{font-size:7.5pt;font-weight:800;color:var(--text);white-space:nowrap;margin-bottom:.5mm;letter-spacing:0}.ggp .sh-qr .ggqr-cd{font-size:7pt;color:#111/*iro:紙*/;letter-spacing:0;margin-top:.5mm;white-space:normal;text-align:center;line-height:1.15}.ggp .sh-qr.has{height:auto;min-height:17mm;width:22mm}.ggp .sh-qr.op{width:23mm;height:23mm;position:relative}.ggp .sh-qr.has.op{width:23mm;height:23mm;min-height:0}.ggp .sh-qr.op svg.fs-qr{width:23mm;height:23mm}.ggp .sh-qr.op .ggqr-ls{display:none}.ggp .sh-qr.op .ggqr-cd{position:absolute;left:100%;bottom:0;margin:0 0 0 2mm;font-size:8pt;font-weight:700;white-space:nowrap;text-align:left;line-height:1.2}.ggp .sh-qr.big.has{width:27mm}.ggp .sh-r{align-items:flex-end}'   /* 2026-12-20 先生画面が刷る前に入れる名前（.ggpr-nm）と QR の絵（.has・.ggqr-ls 上の字・.ggqr-cd 下の番号・sm＝この回を開く 17mm・big＝答え合わせ 27mm）。前の置き場＝teacher.html の _ggprCssOnce_。文字は変えずに移した */
 +'\n.pp-pg .ggp .sh-h.gm .sh-qr{margin-right:32mm}'
 +'\n.ggp .sh-h.hf .sh-mid{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}.ggp .sh-h.hf .sh-top{display:flex;align-items:flex-start;gap:12px}.ggp .sh-h.hf .sh-top .sh-l{min-width:0}.ggp .sh-h.hf:not(.gm) .sh-top .sh-l{flex:1 1 auto}.ggp .sh-h.hf .sh-top .sh-r{margin-left:auto}.ggp .sh-h.gm.hf .sh-top .sh-r{margin-left:0}.ggp .sh-h.hf .sh-f{margin:4px 0 0;align-items:flex-end}.ggp .sh-h .sh-f .b.sc{width:34mm;height:11mm;justify-content:space-between;box-sizing:border-box}.ggp .sh-h .sh-f .b.sc span+span{font-size:12pt;font-weight:700}.ggp .sh-h.hf{align-items:stretch}.ggp .sh-h.hf .sh-qr.op{align-self:stretch!important;height:auto!important;min-height:0!important;width:auto!important}.ggp .sh-h.hf .sh-qr.op svg.fs-qr{height:100%!important;width:auto!important;aspect-ratio:1/1}\n/* 2026-12-23 答えの一覧（ktAtKotae） */.ggp .ktk{display:flex;border:1.5px solid #111;border-radius:1.5mm;margin:1.5mm 0 3mm;overflow:hidden;break-inside:avoid;background:#fff;color:#111}.ggp .ktk-h{flex:0 0 auto;background:#111;color:#fff;font-weight:800;font-size:11pt;padding:0 2.2mm;display:flex;align-items:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}.ggp .ktk-b{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:1.2mm 0;padding:1.4mm 1mm}.ggp .ktk-g{display:inline-flex;flex-wrap:wrap;align-items:center;gap:0 2.6mm;padding:0 2.6mm;border-right:1px solid #999}.ggp .ktk-g.w{flex-basis:100%;border-right:0}.ggp .ktk-n{border:1px solid #111;min-width:5mm;height:5mm;padding:0 .8mm;display:inline-flex;align-items:center;justify-content:center;font-size:9pt;font-weight:700;line-height:1;box-sizing:border-box}.ggp .ktk-c{display:inline-flex;align-items:center;gap:1mm;white-space:nowrap}.ggp .ktk-c small{font-size:8.5pt}.ggp .ktk-c i{font-style:normal;font-weight:800;font-size:13pt;line-height:1.25}.ggp .ktk-t{font-size:10pt;font-weight:600;white-space:normal}\n/* 2026-12-22 リスニングの印（ktAtLis） */.ggp .ls-mk{flex:none;width:6mm;height:6mm;border-radius:50%;background:#111;display:inline-flex;align-items:center;justify-content:center;align-self:flex-start;margin-top:.5mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}.ggp .ls-mk svg{width:4mm;height:4mm;stroke:#fff;fill:none;display:block}';   /* 2026-12-21 23:12 川上さん A ア（23:05「下にスペース・いらない」）：名前の欄が頭に入って頭が QR より高くなったので、QR を頭の高さいっぱいに大きくする */   /* 2026-12-21 20:42 名前の欄を頭の行に（上の ktAtH） */   /* 2026-12-20 先生画面が組む紙（.pp-pg＝右の余白 8mm）も QR は右の端から 40mm の内（8＋32）。ぐるぐるの紙は右の余白 10mm＋gm の 30mm */
/* 2026-12-22 02:00 川上さん「はい、推奨で」（質問B ア）：リスニングの印＝黒い丸に白いヘッドホン（12-21 20:28 ア・見本＝KWT 直下 20261221_見本_リスニングの印.png）。
   全部の紙で、リスニングの問題の番号の横に置く。テストの大問の見出しの「右上の QR」の字はやめた（QR は表の頭にしかないので、裏やまとめて刷った紙では右上にない＝川上さん 01:53）。見出しには印も置かない（02:10 ア「くどい」）。
   印の HTML を作るのはここだけ（gg_paper.js が ggPaper.LM として渡す）。決まり＝仕様書\KWT_紙の一覧.md「★リスニングの印」 */
const ktAtLis=()=>'<span class="ls-mk"><svg viewBox="0 0 24 24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13m0 2a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2z"/><path d="M15 13m0 2a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2z"/><path d="M4 15v-3a8 8 0 0 1 16 0v3"/></svg></span>';
/* 前の置き場：gg_paper.js の CSS（番号の箱のある頭・基本・14px の教材名・札・gm）と gg_paper_en.js の CSS_EN（.sh-qr.big）。文字は1字も変えずに移した */
/* 2026-12-23 01:58 川上さん「OK」（修正メモ箱 p2cr「印刷の解答解説の紙はそのパートの答えを最初にまとめて書かないと丸付けしづらい」・見本＝KWT 直下 20261222_見本_解答解説の頭に答えの一覧.png）：
   解答解説の頭のすぐ下に、丸つけ用の答えの一覧を出す。ぐるぐるの数学（toku_app.js の paper）と英語（gg_paper_en.js の ansEn）の両方がこれを呼ぶ。
   G＝[{n:大問の番号, a:[{s:小問の番号か'', k:記号, t:中身の字（英文を書く並べかえなど。これがあると1行使う）}]}]。記号だけにするわけ＝問題用紙の答えの枠に書くのが記号だけだから */
const ktAtKotae=G=>`<div class="ggp"><div class="ktk"><div class="ktk-h">答え</div><div class="ktk-b">${G.map(g=>`<div class="ktk-g${g.a.some(x=>x.t)?' w':''}"><b class="ktk-n">${g.n}</b>${g.a.map(x=>`<span class="ktk-c">${x.s?`<small>${x.s}</small>`:''}${x.k?`<i>${x.k}</i>`:''}${x.t?`<span class="ktk-t">${x.t}</span>`:''}</span>`).join('')}</div>`).join('')}</div></div></div>`;
/*KT-AT:ここまで*/
/*KT-HS:ここから（正＝kyotsu/hyoshi.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
/* kyotsu/hyoshi.js：ぐるぐるの表紙の例題（2026-12-02 番号9 9-2・川上さん 12:42「ア」の前に1つにした）。
   アプリの表紙（kyotsu/toku_app.js）と紙の表紙（guru/gg_paper.js の ggPaper.cover）の両方がこれを呼ぶ。直すのはここだけ → 道具 gyo_kumikomu.py（印 KT-HS）
   決まり＝ぐるぐる_作り方の決まり.md 入試パターン 10 と 11-26「表紙の例は1つ」：通常回は例1つ。入試パターン（cover が {A,B,C}）はその文字の例のうち、出どころ（年度と問題番号）がちがうときだけ2つ・同じなら1つ。
   例ごとに出どころの行（年度・問題番号・正答率。分からない＝「正答率 不明」・追検査＝「令和5 追検査」）と札（落とせない・差がつく）。
   例の図（2026-12-02 13:37 川上さん）：例に fig（図の SVG・表の HTML）があれば、文の下に出す（.gcf）。fig は道具の meta.js の下の「表紙の例の図」で作る。
   ktHsNY(c)＝入試パターンの形か ／ ktHsEx(c, 文字)＝例題の HTML（クラス gcx・gcn・gcq・gnys・gnyr・gnysl・gnyc。見た目はアプリと紙のそれぞれの CSS） */
const ktHsNY=c=>!!c&&typeof c==='object'&&!Array.isArray(c);
const ktHsF=e=>e&&e.fig?`<div class="gcf">${e.fig}</div>`:'';
const ktHsE=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function ktHsSrc(e){const S=Array.isArray(e&&e.src)?e.src:[];if(!S.length)return '';const t=e.tag==='落とせない'?'k':e.tag==='差がつく'?'s':'';
 return `<div class="gnys">`+S.map(x=>{x=x||{};const v=x.rate,ok=v!=null&&v!==''&&isFinite(+v);const y=String(x.y||'').replace(/追$/,' 追検査');return `<span class="gnyr"><b>${ktHsE([y,x.q].filter(Boolean).join(' '))}</b>　正答率 ${ok?(+v).toFixed(1)+'%':'不明'}</span>`;}).join('<span class="gnysl">／</span>')+(t?`<span class="gnyc ${t}">${e.tag}</span>`:'')+`</div>`;}
function ktHsEx(c,L){if(!ktHsNY(c)){const e=(c||[])[0];return e?`<div class="gcx"><span class="gcn">例</span><div class="gcq">${e.q}${ktHsF(e)}</div></div>`:'';}
 const A=(c[String(L||'A').charAt(0)]||[]).filter(Boolean),k=e=>(Array.isArray(e.src)?e.src:[]).map(x=>(x&&x.y)+'|'+(x&&x.q)).sort().join(',');
 const E=A.length>1&&k(A[1])&&k(A[1])!==k(A[0])?A.slice(0,2):A.slice(0,1);
 return E.map((e,i)=>`<div class="gcx gnyx"><span class="gcn">${E.length>1?'例'+(i+1):'例'}</span><div class="gcq">${e.q||''}${ktHsF(e)}</div>${ktHsSrc(e)}</div>`).join('');}
/*KT-HS:ここまで*/
function coverHtml(GG,p,L){const H=HD(GG,p.id);const ex=ktHsEx(p.cover,L);const Rs=Object.keys(p.rounds||{}).filter(r=>r.charAt(0)===L).sort().map(RD);
 return `<div class="sheet sc cov" data-l="${L}">${ktAtH({k:`${H.grade}${H.sjn||SJN[H.subj]||'数学'}<b>ぐるぐる</b>`,tt:H.unit,ps:`${H.main}${H.sub?` <small>（${H.sub}）</small>`:''}`,lx:H.aft?`<div class="sh-dots"><i>${H.aft} が終わったら挑戦</i></div>`:'',rd:L,rt:Rs.join('・')})}`
  +(p.catch?`<div class="cv-c">${p.catch}</div>`:'')+(ex?`<div class="cv-l">この回で解けるようになる入試問題</div>${ex}`:'')+`${FT(H,p.id+'|cv|'+L,'表紙　'+L)}</div>`;}

/* 2026-12-09 係A 案（川上さん 12-09「下の行と表紙の中身の間をあける」・紙の一覧「枠の決まり」）：表紙の中身のいちばん下と下の行のあいだを、問題用紙と同じ 16px（gLay の lim の -16）あける。
   入らないときの順：① 箱と見出しの上下のすき間を詰める（.cz1）② 例の図（.gcf の svg）を 1% ずつ小さくする（元の 6割まで）。字は小さくしない・消さない・切らない。
   それでも入らないときは data-over（はみ出す px）を付ける（先生画面で知らせるかは決めていない） */
const COVGAP=16;
function covFit(sh){const ft=sh.querySelector('.sh-ft');if(!ft)return;
 const over=()=>{let b=0;[...sh.children].forEach(e=>{if(e!==ft)b=Math.max(b,e.offsetTop+e.offsetHeight);});return b-(ft.offsetTop-COVGAP);};
 delete sh.dataset.over;sh.classList.remove('cz1','cz2');if(over()<=0)return;
 sh.classList.add('cz1');if(over()<=0)return;
 const F=[...sh.querySelectorAll('.gcf svg')].map(s=>({s,h:s.getBoundingClientRect().height,st:s.getAttribute('style')})).filter(x=>x.h>0);
 const shrink=()=>{for(let k=99;F.length&&k>=60&&over()>0;k--)F.forEach(x=>{x.s.style.height=Math.floor(x.h*k/100)+'px';x.s.style.width='auto';});};
 shrink();if(over()<=0)return;
 /* 2026-12-10 21:30 川上さん（12:02 質問B ア「例の表を詰める・ヒストグラムを横に並べる・表紙は1枚のまま中身を減らさない」・見本 20261210_案7_入試パターンの表紙を1枚に.jpg・
    21:30「表紙は見本って入れるやつのことだよね。だったら別に横のままでいいかな。わざわざ合わせなくていいと思う」）：
    ①②でも入らない表紙だけ、図の大きさを元にもどしてから ③ 例の表の行を低くする（.cz2・字の大きさは変えない）④ 縦に積んだ表・図を横に並べる（covRow）⑤ もう一度 ② */
 F.forEach(x=>{if(x.st==null)x.s.removeAttribute('style');else x.s.setAttribute('style',x.st);});
 sh.classList.add('cz2');covRow(sh);F.forEach(x=>{x.h=x.s.getBoundingClientRect().height;x.st=x.s.getAttribute('style');});F.splice(0,F.length,...F.filter(x=>x.h>0));
 shrink();
 const o=over();if(o>0)sh.dataset.over=Math.round(o);}
/* covRow：表紙の例の中で、縦に積んだものを横に並べる（入らない表紙だけ・covFit の ④）。
   ・1つの問題文の箱（.grq）に表が2つ以上 → 表ごと（前の見出しの字といっしょに）横に並べる
   ・図（svg）が2つ以上 br で縦に積んである箱 → 横に並べる（幅を等分）
   ・1つの図に縦に積んだヒストグラム（M2N13_ZU.HISTS の g[data-k="h"]）→ 同じ図の中で横に並べ、幅を例の箱いっぱいに */
function covRow(sh){if(sh.dataset.row)return;sh.dataset.row='1';
 sh.querySelectorAll('.gcx .grq').forEach(g=>{const ks=[...g.childNodes],ts=ks.filter(n=>n.tagName==='TABLE');if(ts.length<2)return;
  const row=document.createElement('div');row.className='cvrow';let col=document.createElement('div');
  ks.forEach(n=>{col.appendChild(n);if(n.tagName==='TABLE'){row.appendChild(col);col=document.createElement('div');}});
  if(col.childNodes.length){[...col.childNodes].forEach(n=>g.appendChild(n));}g.insertBefore(row,g.firstChild);});
 sh.querySelectorAll('.gcx div').forEach(d=>{const sv=[...d.children].filter(e=>e.tagName&&e.tagName.toLowerCase()==='svg');if(sv.length<2||[...d.children].some(e=>!/^(svg|br)$/i.test(e.tagName)))return;
  d.querySelectorAll(':scope > br').forEach(b=>b.remove());d.classList.add('cvrow');const n=sv.length;sv.forEach(s=>{s.style.width=`calc((100% - ${(n-1)*3}mm) / ${n})`;s.style.height='auto';});});
 sh.querySelectorAll('.gcx svg').forEach(sv=>{const gs=[...sv.querySelectorAll(':scope > g[data-k="h"]')];if(gs.length<2)return;const vb=sv.viewBox&&sv.viewBox.baseVal;if(!vb||!vb.width)return;
  const W=vb.width,H=vb.height,PH=(H-8)/gs.length,NW=W+(gs.length-1)*(W-6),NH=PH+8;
  gs.forEach((g,k)=>g.setAttribute('transform',`translate(${k*(W-6)},${-k*PH})`));sv.setAttribute('viewBox',`0 0 ${NW} ${NH}`);sv.setAttribute('width',NW);sv.setAttribute('height',NH);
  const fr=sv.querySelector(':scope > rect');if(fr){fr.setAttribute('width',NW-4);fr.setAttribute('height',NH-4);}
  const bx=sv.closest('.gcq')||sv.parentElement;sv.style.width=Math.min(bx.clientWidth,172*3.78).toFixed(0)+'px';sv.style.height='auto';sv.style.flex='0 0 auto';if(sv.parentElement)sv.parentElement.style.flexWrap='wrap';});}   /* 横に並べた図は例の箱の幅いっぱい・となりの図（箱ひげ図など）は下の行へ */
function gLay(sf){const sb=sf.nextElementSibling;const B1=sf.querySelector('.sbody'),B2=sb.querySelector('.sbody');
 /* 2026-11-01 作図の問題（.su.nocalc）は計算の枠が無い。枠の無い面は、入るかどうかだけを見る。
    19:25 川上さん「グラフも計算の枠に入る。ただ小さめでもいいかもね」→ 入らないときの順：
    ① グラフの図（.ch.g6.gr）を 40mm から 34mm まで小さくする（枠は全部 20mm 以上）
    ② グラフを選ぶ問題の枠だけ 20mm より小さくしてよい（下限 10mm）。グラフは 40〜34mm のうち、グラフの枠が 15mm 以上になる一番大きい図（無ければ 10mm 以上になる一番大きい図）。ほかの問題の枠は 20mm 以上のまま
    ③ グラフを 33〜24mm（3列2段のまま。m2u4p3 B-1・B-2 は裏の (4)(5) と (6)(7) の枠 20mm で 34mm が入らない）④ 最後の手：グラフの問題を後ろから1つずつ 1段6列（.r1）⑤ 作図の図を 28mm まで */
 const U=[...B1.children,...B2.children];U.forEach(u=>{const c=u.querySelector('.calc');if(c)c.style.height='0px';B1.appendChild(u);});
 const lim=(sh,b)=>{const ft=sh.querySelector('.sh-ft');return ft.offsetTop-16-b.offsetTop;};const H1=lim(sf,B1),H2=lim(sb,B2);
 const MIN=20*3.78,MING=10*3.78;let GMIN=MIN;/* GMIN＝グラフを選ぶ問題の枠の下限。はじめは 20mm、②から 10mm */
 const nc=U.map(u=>u.querySelector('.calc')?1:0),ng=U.map(u=>u.querySelector('.calc')&&u.querySelector('.ch.g6.gr')?1:0);const sum=(A,i,j)=>A.slice(i,j).reduce((x,y)=>x+y,0);
 const side=(H,used,i,j)=>{const n=sum(nc,i,j),g=sum(ng,i,j),o=n-g,free=H-used;if(!n)return free>=0?{ok:1,hn:0,hg:0,g:0,v:Infinity}:{ok:0,hn:0,hg:0,g:0,v:-1};
  const e=free/n;if(e>=MIN)return {ok:1,hn:e,hg:e,g,v:e};
  if(g&&GMIN<MIN){const hg=(free-o*MIN)/g;if(hg>=GMIN)return {ok:1,hn:MIN,hg,g,v:hg};}
  return {ok:0,hn:Math.max(e,0),hg:Math.max(e,0),g,v:e};};
 const at=k=>{const h=U.map(u=>u.offsetHeight);return [side(H1,sum(h,0,k),0,k),side(H2,sum(h,k),k,U.length)];};
 const find=()=>{let best=null;for(let k=1;k<U.length;k++){const [A,B]=at(k);if(!A.ok||!B.ok)continue;const v=[A.v,B.v].filter(x=>x!==Infinity);const sc=v.length?Math.min(...v)-(v.length>1?Math.abs(v[0]-v[1])*.3:0):0;if(!best||sc>best.sc)best={k,A,B,sc};}return best;};
 const G=[...B1.querySelectorAll('.ch.g6')];G.forEach(g=>{g.style.removeProperty('--gh');g.classList.remove('r1');});
 const setG=(sel,gh)=>G.filter(g=>g.matches(sel)&&!g.classList.contains('r1')).forEach(g=>gh>=40?g.style.removeProperty('--gh'):g.style.setProperty('--gh',gh+'mm'));
 const hasGr=G.some(g=>g.matches('.gr'));
 let best=find();
 if(hasGr)for(let gh=39;!best&&gh>=34;gh--){setG('.gr',gh);best=find();}
 if(!best&&hasGr){GMIN=MING;let c15=null,c10=null;
  for(let gh=40;gh>=34;gh--){setG('.gr',gh);const b=find();if(!b)continue;const mg=Math.min(Infinity,...[b.A,b.B].filter(x=>x.g).map(x=>x.hg));if(!c10)c10={gh,b};if(!c15&&mg>=15*3.78)c15={gh,b};}
  const c=c15||c10;if(c){setG('.gr',c.gh);best=c.b;}}
 if(hasGr)for(let gh=33;!best&&gh>=24;gh--){setG('.gr',gh);best=find();}
 if(!best&&hasGr){const gr=G.filter(g=>g.matches('.gr')).reverse();for(let i=0;!best&&i<gr.length;i++){gr[i].classList.add('r1');if(chOver(gr[i])){gr[i].classList.remove('r1');continue;}   /* 2026-11-21 横長の図（箱ひげ図）は1段6列にすると段からはみ出すので使わない */for(let gh=40;!best&&gh>=30;gh--){setG('.gr',gh);best=find();}}}
 for(let gh=39;!best&&gh>=28;gh--){setG('.zu',gh);if(!G.some(g=>g.matches('.zu')))break;best=find();}
 if(!best){let bk=null;for(let k=1;k<U.length;k++){const [A,B]=at(k);const m=Math.min(A.v,B.v);if(!bk||m>bk.m)bk={k,A,B,m};}best=bk;}
 /* 分け方が決まったあと、小さくした図（作図・グラフ）を、その面に入るかぎり 40mm まで戻す（同じ面の同じ種類は同じ大きさ） */
 {const base=at(best.k);const ok=()=>at(best.k).every((x,i)=>x.ok||(!base[i].ok&&x.v>=base[i].v-.5));/* 入らない回（前から枠が 20mm に少し足りない m1u6p1 C-2 など）でも、今より悪くしないかぎり戻す *//* 面ごと・種類ごと（作図／グラフ）に、同じ大きさのまま 40mm に近づける（例：m2u4p3 B-1 は表のグラフ (3) だけ大きく戻る） */
  const grow=Z=>{if(!Z.length)return;let gh=parseFloat(Z[0].style.getPropertyValue('--gh'));while(gh<40){Z.forEach(g=>g.style.setProperty('--gh',(gh+1)+'mm'));if(!ok()){Z.forEach(g=>g.style.setProperty('--gh',gh+'mm'));break;}gh++;}if(gh>=40)Z.forEach(g=>g.style.removeProperty('--gh'));};
  [[0,best.k],[best.k,U.length]].forEach(([i,j])=>{const S=U.slice(i,j);['.zu','.gr'].forEach(sel=>grow(G.filter(g=>g.matches(sel)&&!g.classList.contains('r1')&&g.style.getPropertyValue('--gh')&&S.some(u=>u.contains(g)))));});
  const [A,B]=at(best.k);best.A=A;best.B=B;}
 U.forEach((u,i)=>{const c=u.querySelector('.calc');if(i>=best.k)B2.appendChild(u);const S=i<best.k?best.A:best.B;if(c)c.style.height=Math.floor(ng[i]?S.hg:S.hn)+'px';});
 sf.dataset.k=best.k;}

/* ===== 紙の選択肢の列（数学と英語の紙で1つ・2026-12-02 質問DO ア） =====
   列の数は選択肢の数で割り切れる数から多い順（6択＝6・3・2・1、4択＝4・2・1、5択＝5・1）。紙に置いて測り、どれかの選択肢が列の幅に入らないか、
   次の記号との間に半字（0.5em）の空きが残らなければ1段減らす（画面の kyotsu/sentaku.js と同じ考え方＝字数で決めない）。
   chCols(n)＝列の候補／chTight(g)＝今の列で窮屈か／chFitCols(g,今の列,列を変える関数)＝入る所まで減らす。数学の紙は class（c6・c4・なし＝3・l2・l1）、英語の紙は --gc で列を変える */
const chCols=n=>{const r=[];for(let k=Math.max(1,n);k>=1;k--)if(n%k===0)r.push(k);return r;};
const chTight=g=>{const em=parseFloat(getComputedStyle(g).fontSize)||13,R=g.getBoundingClientRect().right;return [...g.children].some(x=>{const xr=x.getBoundingClientRect();if(x.scrollWidth>x.clientWidth+1||xr.right>R+1)return true;const r=document.createRange();r.selectNodeContents(x);return r.getBoundingClientRect().right-xr.left>x.clientWidth-em*0.5;});};
function chFitCols(g,cur,set){const L=chCols(g.children.length);let i=Math.max(0,L.indexOf(cur));if(L.indexOf(cur)<0){i=0;}set(L[i]);while(i<L.length-1&&chTight(g)){i++;set(L[i]);}return L[i];}
/* 数学の紙の .ch（図の6択 .g6 はのぞく）の列＝class */
const chMaGet=c=>c.classList.contains('l1')?1:c.classList.contains('l2')?2:c.classList.contains('c6')?6:c.classList.contains('c4')?4:3;
const chMaSet=(c,n)=>{c.classList.remove('c6','c4','l2','l1');if(n===6)c.classList.add('c6');else if(n===4)c.classList.add('c4');else if(n===2)c.classList.add('l2');else if(n===1)c.classList.add('l1');};
/* 図の横などで1段ずつ減らす：減らせたら true */
const chMaDown=c=>{const L=chCols(c.children.length),i=L.indexOf(chMaGet(c));if(i<0||i>=L.length-1)return false;chMaSet(c,L[i+1]);return true;};
/* 2026-11-03 21:25 2列の選択肢で、1つが列の幅に入らない（長い文の選択肢）ときは、その問題だけ1列にする。A4 の正しい幅で測ると 1次方程式の C-1・C-2 と入試パターンの B-1・B-2 が右へはみ出していた */
const chFit=root=>root.querySelectorAll('.sq .ch:not(.g6)').forEach(c=>chFitCols(c,chCols(c.children.length)[0],n=>chMaSet(c,n)));   /* 2026-12-02 質問DO ア：前は字数（14字より長いと2列）で始め、2列で入らなければ1列。いまは列の候補の多い順に測る */
/* 2026-11-20 23:20 問題文の図（右に浮かせた .grq）の横に選択肢が来るとき、選択肢の列が狭くなって文字が図に重なっていた（入試パターン 確率 A-1 の紙・川上さん「A4表裏1枚にはなんとか収めて」）。
   図の横で 3列→2列→1列 の順に、どの選択肢も列の幅に入る並べ方を探す。どれでも入らなければ、選択肢を図の下から始める（clear）。図の横に置ける問題は高さを使わない */
const chOver=c=>{const R=c.getBoundingClientRect().right;return [...c.children].some(x=>x.scrollWidth>x.clientWidth+1||x.getBoundingClientRect().right>R+1);};
/* 2026-11-20 23:50 表だけの図（.grq の中が table）：表を横に並べ、幅が段の 55% 以下なら右に浮かせる（問題文は「右の表は」）。m1n05 B-1・B-2 は表が縦に積まれて、計算の枠を 0 にしても表裏1枚に入っていなかった */
const tbFlt=root=>root.querySelectorAll('.sq .qq .grq').forEach(g=>{if(g.querySelector('svg')||!g.querySelector(':scope > table'))return;Object.assign(g.style,{display:'flex',flexWrap:'wrap',gap:'2mm 4mm',alignItems:'flex-start',width:'max-content',maxWidth:'100%'});
 if(g.offsetWidth<=g.parentElement.clientWidth*0.55)Object.assign(g.style,{float:'right',margin:'0 0 2px 8px'});else g.style.width='';});
const chFlt=root=>{tbFlt(root);root.querySelectorAll('.sq').forEach(sq=>{const F=[...sq.querySelectorAll('.qq .grq')].filter(g=>getComputedStyle(g).float!=='none');if(!F.length)return;
 sq.querySelectorAll('.ch').forEach(c=>{const side=()=>{const b=c.getBoundingClientRect();return F.some(g=>{const a=g.getBoundingClientRect();return b.top<a.bottom-1&&a.left<b.right+12;});};
  if(c.classList.contains('g6')){if(side())c.style.clear='both';return;}   /* グラフや図を選ぶ問題（.g6）は、あとで gLay が図の大きさを変えるので、図の横に来るなら必ず下から（m2n13 B-1 の箱ひげ図が問題文の図に重なっていた） */
  if(!side()||!chOver(c))return;const n0=chMaGet(c);
  while(chOver(c)&&chMaDown(c)){}if(!chOver(c))return;   /* 図の横で、列を1段ずつ減らして入る並べ方を探す（列の候補は chCols） */
  chMaSet(c,n0);c.style.clear='both';});})};
/* 2026-11-21 00:56 川上さん「ア」：計算の枠を問題の右に縦長に置く（式を改行して縦につなげて書くため）。
   1問を左右に分け、左（約6割）に問題文・図・選択肢、右（38%）に計算の枠（.su.sd）。記号の枠は計算の枠の右下（.anw）。
   枠の大きさは解説の式の行数（data-l）で、その面の平均の 0.6〜1.8 倍（先生が解説を書きこむので、式の少ない問題も平均の6割は残す）。問題が枠より長ければ枠を問題の下まで伸ばす。
   左に入らない問題（グラフを選ぶ6択・3列→2列→1列でも入らない選択肢・はみ出す式）は今の形（枠は下に横長）。
   紙ごとに今の形（gLay）と組みくらべ、入らない・いちばん小さい枠が今より小さくなる（20mm 未満のとき）回は今の形にもどす（m2n10 B-1 など） */
/* 2026-12-26 川上さん 12:23「DIア」：間違い直しプリント・仕上げプリントも通常回と同じ組み方にするため、gLaySd の中身を分けた（通常回の紙は1字も変わらない）。
   sdPrep＝問題を左・計算の枠を右に分け、枠の幅を決める ／ sdX＝1問ずつの高さを測る ／ sdH＝枠の基準の高さ c のときの1問の高さ ／ sdMax＝高さ H に入るいちばん大きい c ／ sdV＝枠の高さ ／ sdFill＝問題を順にページへ入れる */
const sdPrep=(sf,U)=>{
 const toSd=u=>{const c=u.querySelector(':scope>.calc');u.classList.add('sd');const sec=!!u.querySelector(':scope>.sh-sec');c.style.gridRow=(sec?2:1)+' / span '+u.querySelectorAll(':scope>.sq').length;const w=document.createElement('div');w.className='anw';u.querySelectorAll(':scope>.sq>.an').forEach(a=>w.appendChild(a));c.appendChild(w);u._anw=w;};
 const toSt=u=>{const c=u.querySelector(':scope>.calc');u.classList.remove('sd');c.style.gridRow='';const Q=[...u.querySelectorAll(':scope>.sq')];[...u._anw.children].forEach((a,i)=>{if(Q[i])Q[i].appendChild(a);});u._anw.remove();u._anw=null;};
 U.forEach(u=>{if(u.querySelector(':scope>.calc')&&!u.querySelector('.ch.g6'))toSd(u);});
 chFlt(sf);
 U.forEach(u=>{if(!u.classList.contains('sd'))return;const keep=[...u.querySelectorAll('.sq .ch')].map(c=>[c,c.className,c.style.clear]);
  u.querySelectorAll('.sq .ch:not(.g6)').forEach(c=>{while(chOver(c)&&chMaDown(c)){}});
  const bad=[...u.querySelectorAll('.sq *')].some(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow==='visible'&&!e.closest('.katex'))||[...u.querySelectorAll('.sq .ch')].some(chOver);
  if(bad){keep.forEach(([c,k,cl])=>{c.className=k;c.style.clear=cl;});toSt(u);}});
 chFlt(sf);
 /* 2026-12-09 16:01 川上さん「ア」（右の枠の幅を問題ごとに）：左の問題文・選択肢・図・表が右へはみ出さず、図が今より小さくならず、左が縦に伸びない幅まで、右の計算の枠を 38%→56% の間で広げる（2% きざみ・広いほうから試す）。
    見本で一律 56% にすると問題5・6(2) の選択肢が枠にかかった（15:59 川上さん「選択肢かぶってる」）ので、かかる問題は今の 38% のまま */
 U.forEach(u=>{if(!u.classList.contains('sd'))return;const Q=[...u.querySelectorAll(':scope>.sq')];if(!Q.length)return;
  const fg=[...u.querySelectorAll('.sq img,.sq svg:not(.katex svg)')].map(e=>[e,e.getBoundingClientRect().width]);
  const h0=Q.map(q=>q.getBoundingClientRect().height);   /* 左が縦に伸びる幅は使わない（伸びると計算の枠の高さが減る・1回目の測りで m1n05 B-1 が 46→3mm・m2u5p4 C が下の行にはみ出した） */
  const out=()=>Q.some(q=>{const R=q.getBoundingClientRect().right;return [...q.querySelectorAll('*')].some(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>R+1;});})||[...u.querySelectorAll('.sq .ch')].some(chOver)||fg.some(([e,w0])=>e.getBoundingClientRect().width<w0-1)||Q.some((q,i)=>q.getBoundingClientRect().height>h0[i]+1);
  let ok=38;for(let W=56;W>38;W-=2){u.style.gridTemplateColumns='minmax(0,1fr) '+W+'%';if(!out()){ok=W;break;}}
  u.style.gridTemplateColumns=ok>38?'minmax(0,1fr) '+ok+'%':'';u.dataset.cw=String(ok);});
 chFlt(sf);};
const sdX=U=>{const Ls=U.map(u=>Number(u.dataset.l||0)),mL=(Ls.reduce((a,b)=>a+b,0)/Ls.length)||1;
 return U.map((u,i)=>{const c=u.querySelector(':scope>.calc'),sec=u.querySelector(':scope>.sh-sec');return {u,c,sd:u.classList.contains('sd'),q:u.offsetHeight,s:sec?sec.offsetHeight:0,wt:Math.min(1.8,Math.max(0.6,0.5+0.5*Ls[i]/mL)),aw:u._anw?u._anw.offsetHeight+30:0};});};
const sdH=(x,c)=>!x.c?x.q:x.sd?Math.max(x.q,x.s+Math.max(c*x.wt,x.aw)+12):x.q+c*x.wt;
const sdMax=(S,H)=>{if(!S.some(x=>x.c))return S.reduce((a,x)=>a+x.q,0)<=H?Infinity:-1;let lo=-1,hi=1500;for(let t=0;t<30;t++){const m=(lo+hi)/2;S.reduce((a,x)=>a+sdH(x,m),0)<=H?lo=m:hi=m;}return lo;};
const sdV=(x,c)=>x.sd?Math.max(c*x.wt,x.aw,x.q-x.s-12):c*x.wt;
/* 集めた問題をページへ：X＝sdX の1問ずつ（sec＝前の問題とちがうパートのときに置く見出しの字）。H1＝1ページめの空き・HN＝2ページめから。計算の枠は 20mm 以上（グラフを選ぶ問題の下の枠は 12mm 以上）。
   返り＝[[{x,v 枠の高さ,sec 見出しを置くか}]]（1ページめに1問も入らないときは、はじめが空の配列） */
const SDMIN=20*3.78,SDSEC=24;
const sdFill=(X,H1,HN,last)=>{const mn=x=>!x.c?0:x.sd?SDMIN:12*3.78,need=x=>!x.c?x.q:Math.max(sdH(x,0),x.sd?SDMIN+12:x.q+mn(x));const P=[[]];let H=H1,used=0,ps='';
 X.forEach(x=>{let sc=x.sec&&(x.sec!==ps)?SDSEC:0;if(used+sc+need(x)>H&&(P[P.length-1].length||P.length===1)){P.push([]);H=HN;used=0;}P[P.length-1].push({x,sec:sc>0});used+=sc+need(x);ps=x.sec||ps;});
 return P.map((L,pi)=>{if(!L.length)return L;const room=(pi?HN:H1)-L.reduce((a,o)=>a+(o.sec?SDSEC:0),0),S=L.map(o=>o.x),hh=(x,c)=>!x.c?x.q:x.sd?Math.max(x.q,Math.max(c*x.wt,x.aw,SDMIN)+12):x.q+Math.max(c*x.wt,mn(x));
  let lo=0,hi=(pi===P.length-1&&last)?34*3.78:62*3.78;for(let t=0;t<24;t++){const m=(lo+hi)/2;S.reduce((a,x)=>a+hh(x,m),0)<=room?lo=m:hi=m;}
  return L.map(o=>({x:o.x,sec:o.sec,v:!o.x.c?0:Math.floor(o.x.sd?Math.max(lo*o.x.wt,o.x.aw,SDMIN,o.x.q-12):Math.max(lo*o.x.wt,mn(o.x)))}));});};
const gLaySd=sf=>{const sb=sf.nextElementSibling;const B1=sf.querySelector('.sbody'),B2=sb.querySelector('.sbody');
 const U=[...B1.children,...B2.children];U.forEach(u=>{const c=u.querySelector(':scope>.calc');if(c)c.style.height='0px';B1.appendChild(u);});
 sdPrep(sf,U);
 const lim=(sh,b)=>{const ft=sh.querySelector('.sh-ft');return ft.offsetTop-16-b.offsetTop;};const H1=lim(sf,B1),H2=lim(sb,B2);
 const X=sdX(U),cmax=(i,j,H)=>sdMax(X.slice(i,j),H);
 let best=null;for(let k=1;k<U.length;k++){const a=cmax(0,k,H1),b=cmax(k,U.length,H2);const v=[a,b].filter(x=>x!==Infinity);const sc=v.length?Math.min(...v)-(v.length>1?Math.abs(v[0]-v[1])*.3:0):0;if(!best||sc>best.sc)best={k,a,b,sc};}
 X.forEach((x,i)=>{if(i>=best.k)B2.appendChild(x.u);});
 const setH=(i,j,c)=>X.slice(i,j).forEach(x=>{if(!x.c)return;const v=sdV(x,c);x.c.style.height=Math.floor(Math.max(0,v))+'px';});
 [[sf,B1,0,best.k,best.a],[sb,B2,best.k,U.length,best.b]].forEach(([sh,B,i,j,c])=>{c=Math.max(0,c===Infinity?0:c);setH(i,j,c);const ft=sh.querySelector('.sh-ft').getBoundingClientRect().top;const bot=()=>Math.max(0,...[...B.children].map(e=>e.getBoundingClientRect().bottom));for(let g=0;g<200&&c>0&&bot()>ft-16;g++){c-=2;setH(i,j,c);}});
 sf.dataset.k=best.k;};
const pairOk=sf=>{const S=[sf,sf.nextElementSibling];const over=S.some(sh=>{const B=sh.querySelector('.sbody');const ft=sh.querySelector('.sh-ft').getBoundingClientRect().top;return Math.max(0,...[...B.children].map(e=>e.getBoundingClientRect().bottom))>ft-4;});
 const cs=S.flatMap(sh=>[...sh.querySelectorAll('.calc')].map(c=>c.getBoundingClientRect().height));return {over,min:cs.length?Math.min(...cs):Infinity};};
/* 2026-11-21 図の6択（.g6）が段の幅に入らないとき（箱ひげ図のような横長の図・1段6列 .r1）は、その問題の図だけ 1mm ずつ小さくする。m2n13 B-1 の箱ひげ図が紙の右へ、m2n09 B-1 のグラフが記号の枠へはみ出していた */
const g6Fit=sh=>sh.querySelectorAll('.sq .ch.g6').forEach(c=>{if(!chOver(c))return;const n=c.classList.contains('r1')?6:3,gap=c.classList.contains('r1')?1.5:6;const W=c.getBoundingClientRect().width;c.querySelectorAll(':scope>span').forEach(sp=>{const sv=sp.querySelector('svg:not(.katex svg)'),k=sp.querySelector('.gk');if(!sv)return;const mw=(W-(n-1)*gap*3.78)/n-(k?k.getBoundingClientRect().width+4:0);if(sv.getBoundingClientRect().width>mw){sv.style.setProperty('width',Math.floor(mw)+'px','important');sv.style.setProperty('height','auto');}});});
const gLay2=sf=>{const sb=sf.nextElementSibling;const h0=[sf.innerHTML,sb.innerHTML];
 gLay(sf);const now=pairOk(sf);const h1=[sf.innerHTML,sb.innerHTML];
 sf.innerHTML=h0[0];sb.innerHTML=h0[1];
 try{gLaySd(sf);const sd=pairOk(sf);if(!sd.over&&sd.min>=Math.min(now.min,20*3.78)-1){g6Fit(sf);g6Fit(sb);return;}}catch(e){}
 sf.innerHTML=h1[0];sb.innerHTML=h1[1];g6Fit(sf);g6Fit(sb);};
/* 2026-11-23 2枚の回（data-sh="2"）：問題のかたまりを前から m 個を1枚目・残りを2枚目にし、それぞれの紙を1枚の回と同じ gLay2 で組む（表と裏の分け方・計算の枠の高さの決まりは同じ）。
   m は、はみ出しが無く、いちばん小さい計算の枠がいちばん大きくなるものを選ぶ（どの紙も問題のかたまりを2つ以上） */
const gLay4=sf=>{const sb=sf.nextElementSibling,s3=sb&&sb.nextElementSibling,s4=s3&&s3.nextElementSibling;if(!s4||!s3.classList.contains('s2')){gLay2(sf);return;}
 const S=[sf,sb,s3,s4],h0=S.map(x=>x.innerHTML),n=sf.querySelector('.sbody').children.length;let best=null;
 const tryM=m=>{S.forEach((x,i)=>{x.innerHTML=h0[i];});const B3=s3.querySelector('.sbody');[...sf.querySelector('.sbody').children].slice(m).forEach(u=>B3.appendChild(u));
  try{gLay2(sf);gLay2(s3);}catch(e){return;}const a=pairOk(sf),b=pairOk(s3),over=a.over||b.over,mn=Math.min(a.min,b.min);const sc=(over?-1e6:0)+mn;
  if(!best||sc>best.sc)best={sc,m,h:S.map(x=>x.innerHTML),k1:sf.dataset.k,k2:s3.dataset.k};};
 for(let m=2;m<=n-2;m++)tryM(m);if(!best)tryM(Math.ceil(n/2));
 S.forEach((x,i)=>{x.innerHTML=best.h[i];});sf.dataset.m=best.m;sf.dataset.k=best.k1;s3.dataset.k=best.k2;};
/* 2026-11-23 紙の直し係P：わくと図の重なり。右に浮かせた問題文の図（.qq .grq）が、図を中に持たないわく（線のある div。証明の点線のわく .prf・例のわく など）にかかったら、
   そのわくだけに .fbx（図の横によける）を付けて、その回を組み直す（m3n21 の証明のわくの右はしに図がかかり、わくの線が図の下を通っていた）。かからない回は1回組むだけで今までと同じ */
const bxOf=d=>{if(d.closest('.grq'))return false;const cs=getComputedStyle(d);return parseFloat(cs.borderTopWidth)>0&&cs.borderTopStyle!=='none'&&parseFloat(cs.borderRightWidth)>0;};
const fbxBad=S=>{const L=[];S.forEach(sh=>sh.querySelectorAll('.sq').forEach(sq=>{const F=[...sq.querySelectorAll('.qq .grq')].filter(g=>getComputedStyle(g).float!=='none'&&g.getBoundingClientRect().width>0);if(!F.length)return;
 sq.querySelectorAll('.qq div[data-bx]').forEach(d=>{if(d.classList.contains('fbx'))return;const c=d.getBoundingClientRect();if(F.some(g=>{if(d.contains(g))return false;const a=g.getBoundingClientRect();return Math.min(a.right,c.right)-Math.max(a.left,c.left)>1&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1;}))L.push(d.dataset.bx);});}));return L;};
/* 2026-12-10 12:30 川上さん「はい、推奨で」（修正メモ箱 1nx8「入試パターンの2次関数の図が小さすぎ・全部の教材で」・見本 20261210_案6_図の字を7ptに.png）：
   問題文の図（.sq .qq の図・ふつうは高さ 25mm）の中のいちばん小さい字が、刷って 7pt に届かないときは、図そのものを大きくする（字と線が一緒に大きくなる）。
   大きくした図で回が紙に入らない（はみ出す・計算の枠が 20mm 未満になる）ときは、入るところまで大きさを戻す（今の大きさより小さくはしない）。figPt＝図のいちばん小さい字（pt） */
const figPt=sv=>{const r=sv.getBoundingClientRect(),vb=sv.viewBox&&sv.viewBox.baseVal,sc=vb&&vb.width?r.width/vb.width:1;let mn=Infinity;sv.querySelectorAll('text').forEach(t=>{const fs=parseFloat(getComputedStyle(t).fontSize)||0;if(fs&&t.textContent.trim())mn=Math.min(mn,fs*sc*0.75);});return mn;};
const figPrep=S=>{let n=0;S.forEach(sh=>sh.querySelectorAll('.sq .qq svg:not(.katex svg):not([data-k="t"])').forEach(sv=>{const r=sv.getBoundingClientRect();if(!r.height)return;const pt=figPt(sv);if(!(pt<7))return;
  const f=Math.min(7/pt,90*3.78/r.width,80*3.78/r.height);if(f<=1.01)return;sv.dataset.h0=r.height.toFixed(1);sv.dataset.h7=(r.height*f).toFixed(1);n++;}));return n;};
const figSet=(S,t)=>S.forEach(sh=>sh.querySelectorAll('svg[data-h7]').forEach(sv=>{const h0=+sv.dataset.h0,h7=+sv.dataset.h7;sv.style.setProperty('height',(h0+(h7-h0)*t).toFixed(1)+'px','important');sv.style.setProperty('width','auto','important');}));
/* 2026-12-23 11:06 川上さん「水槽の問題は、じゃあ図の中の文字だけ大きくするで対応しましょうか」：仕切りのある水そうの図（中に「左側」の字がある図）は、組み終わっても字が 7pt に届かないとき、
   図の大きさは変えずに字だけを 7pt にする。寸法の字は寸法の線にかからない所へ、「左側・右側」は水そうの上のほうへ動かす（仕切りの高さの字と重ならないように） */
const suiZi=root=>root.querySelectorAll('.sq .qq svg:not(.katex svg)').forEach(sv=>{const T=[...sv.querySelectorAll('text')],L=T.filter(t=>/^[左右]側$/.test(t.textContent.trim()));if(!L.length)return;const pt=figPt(sv);if(!(pt<6.98))return;
 const f=7.05/pt,N=(e,a)=>parseFloat(e.getAttribute(a)),fr=[...sv.querySelectorAll('polygon[fill="none"]')][0],P=fr?fr.getAttribute('points').trim().split(/[\s,]+/).map(Number):[],ys=P.filter((_,i)=>i%2),top=Math.min(...ys),fm=Math.min(...T.map(t=>N(t,'font-size')));if(!isFinite(top))return;
 const z=fm*f;T.forEach(t=>{const o=N(t,'font-size'),y=N(t,'y');t.setAttribute('font-size',z.toFixed(1));if(L.includes(t))t.setAttribute('y',(top+z*1.15).toFixed(1));else if(t.getAttribute('fill'))t.setAttribute('y',(y+(z-o)*.3).toFixed(1));else t.setAttribute('y',(y+(z-o)*(t.getAttribute('text-anchor')==='middle'?.8:.55)).toFixed(1));});sv.style.overflow='visible';});
const layOne=sf=>{const two=sf.dataset.sh==='2';const S=[sf];let x=sf;for(let i=0;i<(two?3:1)&&x.nextElementSibling;i++){x=x.nextElementSibling;S.push(x);}
 const run=()=>two?gLay4(sf):gLay2(sf);
 const full=()=>{let h0=S.map(y=>y.innerHTML);run();
  for(let t=0;t<3;t++){const bad=fbxBad(S);if(!bad.length)break;S.forEach((y,i)=>{y.innerHTML=h0[i];});bad.forEach(id=>S.forEach(y=>{const d=y.querySelector('[data-bx="'+id+'"]');if(d)d.classList.add('fbx');}));h0=S.map(y=>y.innerHTML);run();}};
 const nF=figPrep(S);if(!nF){full();return;}
 const base=S.map(y=>y.innerHTML);const P=[sf].concat(two&&S[2]?[S[2]]:[]);
 const met=()=>{const r=P.map(pairOk);let ch=0;S.forEach(sh=>sh.querySelectorAll('.ch svg:not(.katex svg)').forEach(sv=>{if(figPt(sv)<6.95)ch++;}));return {over:r.some(x=>x.over),min:Math.min(...r.map(x=>x.min)),ch};};
 const tryT=t=>{S.forEach((y,i)=>{y.innerHTML=base[i];});figSet(S,t);full();return met();};
 // 選択肢の図（.ch）を 7pt 未満へ縮めてまで問題文の図を大きくしない（2026-12-10 本番の全通常回で測った結果、6枚で選択肢の図が 7.7pt→4.0pt に縮んだため）
 const m0=tryT(0);const m1=tryT(1);if(!m1.over&&m1.min>=20*3.78-1&&m1.ch<=m0.ch){sf.dataset.fig='1';return;}
 const good=m=>(!m.over||m0.over)&&m.min>=Math.min(m0.min,20*3.78)-1&&m.ch<=m0.ch;
 // 7pt まで入らない紙は、表裏1枚に入るいちばん大きい大きさを探す（2026-12-10 14:52 川上さん「はみ出ちゃうやつだけ図を少し調整、大きさ調整するのはあり」。前は 75%・50%・25% の3段だけだった）
 let lo=0,hi=1;for(let i=0;i<6;i++){const t=(lo+hi)/2;if(good(tryT(t)))lo=t;else hi=t;}
 if(lo>0){tryT(lo);sf.dataset.fig=lo.toFixed(3);return;}
 tryT(0);sf.dataset.fig='0';};
const CSS='.ggp .pno{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;width:19mm;height:21mm;margin-right:3mm;border:2.5px solid #111;border-radius:2mm;line-height:1;-webkit-print-color-adjust:exact;print-color-adjust:exact}.ggp .pno small{font-size:11px;font-weight:700;letter-spacing:.05em}.ggp .pno b{font-size:30px;font-weight:900;margin:1px 0 2px}.ggp .pno i{font-style:normal;font-size:12px;font-weight:800}.ggp .pno.k{background:#111;color:#fff}.ggp .pno.h{background:#fff;color:#111}.ggp .pno.sm{width:auto;height:auto;flex-direction:row;padding:1px 6px;margin:0 6px 0 0;border-width:2px;border-radius:1.5mm;display:inline-flex;vertical-align:middle;gap:4px}.ggp .pno.sm b{font-size:16px;margin:0}.ggp .pno.sm small,.ggp .pno.sm i{font-size:10px}.ggp .sheet .sh-cont:has(>.pno){font-size:14px;font-weight:800}\n/* 2026-12-10 番号の箱（PNO） */'+'.ggp .sheet.toc .toc-h{border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:10px}.ggp .toc-k{font-size:14px;font-weight:700}.ggp .toc-k b{border:1.5px solid #111;border-radius:4px;padding:0 4px;margin-left:4px;font-size:12px}.ggp .toc-t{font-size:30px;font-weight:900;margin:2px 0}.ggp .toc-s{font-size:14px;font-weight:700;color:#334155}.ggp .toc-r{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dotted #94a3b8}.ggp .toc-n{flex:1;min-width:0;font-size:15px;font-weight:700}.ggp .toc-rs{flex:none;display:flex;gap:4px}.ggp .toc-rs b{border:1.5px solid #111;border-radius:4px;padding:1px 6px;font-size:12px;font-weight:800;white-space:nowrap}.ggp .toc-rs b.k{background:#111;color:#fff}.ggp .toc-g{padding:7px 0 2px;font-size:13px;font-weight:800;color:#334155}.ggp .toc.dn .toc-r{padding:1px 0}.ggp .toc.dn .toc-n{font-size:12.5px;line-height:1.3}.ggp .toc.dn .toc-rs b{font-size:10px;padding:0 5px;border-width:1px}.ggp .toc.dn .pno.sm{padding-top:0;padding-bottom:0;border-width:1px}.ggp .toc.dn .pno.sm b{font-size:12.5px}.ggp .toc.dn .toc-g{padding:2px 0 0;font-size:11px;line-height:1.3}.ggp .toc.dn .toc-t{font-size:24px}.ggp .toc.dn .toc-h{margin-bottom:4px}\n'+'.ggp{color:#111}.ggp,.ggp *{-webkit-print-color-adjust:exact;print-color-adjust:exact}.ggp,.ggp *{box-sizing:border-box}\n'+   /* shell2.html の *{box-sizing:border-box} と同じ（無いと .sheet が 234×317mm になる。2026-11-03 21:20） */
'.ggp .skzw{margin:2mm 0 1mm}\n.ggp .skzh{font-size:11px;color:#333;margin-bottom:1mm}\n.ggp .skzw svg.skzp{display:block;width:68mm;height:auto;border:1px solid #bbb;border-radius:2mm}\n.ggp .an.skz{visibility:hidden}\n'+'.ggp .pwrap{background:#e5e7eb;padding:16px 0;border-radius:8px}\n.ggp .sheet{width:210mm;height:297mm;overflow:hidden;margin:0 auto 16px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);padding:11mm 10mm 9mm 14mm;position:relative;font-size:12.5px;line-height:1.45;color:#111}\n.ggp .sh-ins{font-size:11.5px;margin:4px 0 2px}\n.ggp .sh-sec{font-weight:800;font-size:12.5px;margin:7px 0 2px;border-left:4px solid #111;padding-left:6px}\n.ggp .sq{display:flex;gap:8px;border-bottom:1px solid #cbd5e1;padding:2px 0 3px;break-inside:avoid}\n.ggp .sq .no{flex:none;width:7mm;height:7mm;border:1.5px solid #111;border-radius:3px;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:13px}\n.ggp .sq .bd{flex:1;min-width:0}.sq .bd:after{content:\'\';display:block;clear:both}\n.ggp .sq .qq .grq:has(svg){float:right;margin:0 0 2px 8px}\n.ggp .su.sd{display:grid;grid-template-columns:minmax(0,1fr) 38%;column-gap:3mm;align-items:stretch}.ggp .su.sd>.sh-sec{grid-column:1/-1}.ggp .su.sd>.sq{grid-column:1}.ggp .su.sd>.calc{grid-column:2;margin:3px 0 6px 0;align-self:start}\n.ggp .calc .anw{position:absolute;right:4px;bottom:4px;display:flex;gap:4px;align-items:flex-end}.ggp .calc .anw .an{flex:0 0 auto;width:17mm;height:12mm;border:1.5px solid #111;border-radius:4px;position:relative;background:#fff}.ggp .calc .anw .an::before{content:"記号";position:absolute;top:-1px;left:3px;font-size:8.5px;color:#475569}.ggp .calc .anw .an .ank{position:absolute;left:auto;top:auto;right:2px;bottom:0;font-size:9px;color:#475569;line-height:1.2}\n.ggp .sq .tb,.ggp .sq .tb.inc{font-size:11.5px;margin:2px 0}.ggp .sq .tb th,.ggp .sq .tb td,.ggp .sq .tb.inc th,.ggp .sq .tb.inc td{padding:0 5px;min-width:26px;line-height:1.3}\n.ggp .sq .qq svg:not(.katex svg){width:auto!important;height:25mm}\n/* 2026-11-23 資料のわく付きの表（m2n13 の SIRYO・data-k=t）は入試（令和5 問3(イ)）と同じくらいの大きさにする（もとの大きさの 0.75 倍）。25mm の高さにそろえると資料が大きすぎた */.ggp .sq .qq svg[data-k=\"t\"]:not(.katex svg){height:auto!important;width:auto!important;zoom:.75}.ggp .gzi{display:inline-block;margin:0 0 0 6px;padding:0 5px;border:1.2px solid #111;border-radius:4px;color:#111;font-size:11px;font-weight:700;line-height:1.45;vertical-align:baseline}.ggp .gzi>span>span{display:inline-block}.ggp .gzil{margin:0 0 1mm}.ggp .gzil .gzi{margin-left:0}.ggp .gzi .za{display:none}.ggp .gzi .zp{display:inline}\n.ggp .sq .qq table{border-collapse:collapse;font-size:12px}.sq .qq td,.sq .qq th{border:1px solid #111;padding:1px 8px;text-align:center}\n.ggp .sq .ho{margin:4px 0 1px;line-height:0}.ggp .sq .ho svg{display:block;max-width:100%;height:auto}.ggp .sq .ch{display:grid;grid-template-columns:repeat(3,1fr);gap:5px 10px;margin-top:5px;align-items:center}\n.ggp .sq .ch.c6{grid-template-columns:repeat(6,1fr)}\n.ggp .sq .ch.c4{grid-template-columns:repeat(4,1fr)}\n.ggp .sq .ch.l2{grid-template-columns:repeat(2,1fr)}\n.ggp .sq .ch.l1{grid-template-columns:1fr;gap:3px}\n.ggp .sq .ch span{white-space:nowrap;line-height:1.2}\n.ggp .sq .ch svg:not(.katex svg){height:22mm;width:auto!important;vertical-align:top}\n/* 2026-11-01 図の6択（作図・グラフ）：3列2段・1つ約 40mm。ア〜カは図のすぐ左上（文字と図を1つの組にする）。前は6列で、文字が左どなりの図の右はしに寄って見えた。\n   --gh＝図の高さ。紙に入らないときだけ gLay がグラフ（.gr）から 1mm ずつ小さくする（まず 34mm まで）。\n   それでも入らない回（グラフの問題が3つある m2u4p3 B-1・B-2）は、グラフを選ぶ問題の計算の枠だけを小さくする（下限 10mm。19:25 川上さん）。1段6列（.r1・図 21mm）はそれでも入らないときの最後の手。作図（.zu）は計算の枠を出さない */\n.ggp .sq .ch.g6{grid-template-columns:repeat(3,minmax(0,max-content));column-gap:6mm;row-gap:2mm;justify-content:start;align-items:start;margin-top:4px}\n.ggp .sq .ch.g6 span{display:flex;gap:1mm;align-items:flex-start;white-space:nowrap;min-width:0}\n.ggp .sq .ch.g6 .gk{flex:none;font-weight:800;font-size:13px;line-height:1;padding-top:1px}\n.ggp .sq .ch.g6 svg:not(.katex svg){height:var(--gh,40mm);width:auto!important;max-width:none}\n/* 2026-11-21 横長の図（箱ひげ図など）は高さで決めると段の幅からはみ出す（m2n13 B-1）。図の幅が段の 1/3（1段6列は 1/6）を超えるときだけ、幅に合わせて縮める（gW） */\n.ggp .sq .ch.g6.r1{grid-template-columns:repeat(6,minmax(0,max-content));column-gap:1.5mm}.sq .ch.g6.r1 .gk{font-size:12px}.sq .ch.g6.r1 svg:not(.katex svg){height:var(--gr1,21mm)}\n/* 2026-11-23 箱ひげ図を選ぶ6択（m2n13 の BOX・BOXF・data-k=b）は高さでなく幅で決める（3列2段・1つ 44mm）。高さ（--gh・1段6列の 21mm）で決めると横長の図が小さくなり、目もりの数が読めなかった（m2n13 A-1 の裏） */.ggp .sq .ch.g6 svg[data-k=\"b\"]:not(.katex svg),.ggp .sq .ch.g6.r1 svg[data-k=\"b\"]:not(.katex svg){height:auto!important;width:44mm!important;max-width:none;flex:none}\n/* 2026-11-23 図をよけるわく（.fbx。layout の fbxFix が付ける）：右に浮かせた問題文の図がかかったわくだけ、図の横によける（overflow:hidden） */.ggp .sq .qq .fbx{overflow:hidden}\n.ggp .sq .an{flex:none;width:17mm;height:12mm;border:1.5px solid #111;border-radius:4px;align-self:center;position:relative}\n.ggp .sq .an:before{content:"記号";position:absolute;top:-1px;left:3px;font-size:8.5px;color:#475569}\n.ggp .sq .no.sub{border-color:transparent}.sq .an .ank{position:absolute;right:2px;bottom:0;font-size:9px;color:#475569;line-height:1.2}\n.ggp .sh-ft{position:absolute;bottom:9mm;left:0;right:0;text-align:center;font-size:10px;color:#475569}\n.ggp .sh-ft.kw-ft{display:flex;justify-content:space-between;left:14mm;right:10mm;text-align:left}\n.ggp .su{break-inside:avoid}.calc{position:relative;border:1.2px dashed #94a3b8;border-radius:4px;margin:3px 0 6px 9mm;box-sizing:border-box}.calc span{position:absolute;top:2px;left:5px;font-size:9px;color:#64748b}\n.ggp .sheet.sb .sh-cont,.ggp .sheet.s2 .sh-cont{border-bottom:2px solid #111;padding-bottom:4px;margin-bottom:6px;font-size:12.5px;font-weight:700;color:#111}.sheet.sb .sh-cont small,.sheet.s2 .sh-cont small{font-weight:500;color:#4b5563;font-size:11px}\n.ggp .sh-cont{font-size:11px;color:#475569;margin:0 0 4px}\n.ggp .sheet .katex{font-size:1.02em}\n'
 +'\n.ggp .cov .cv-c{font-size:17px;font-weight:800;line-height:1.5;margin:9mm 0 0;padding:4mm 5mm;border:1.6px solid #111;border-radius:6px}\n.ggp .cov .cv-l{font-size:13px;font-weight:800;margin:9mm 0 3mm;border-left:4px solid #111;padding-left:6px}\n.ggp .cov .gcx{border:1px solid #94a3b8;border-radius:6px;padding:4mm 5mm;margin:0 0 5mm;font-size:14px;line-height:1.7}\n.ggp .cov .gcf{margin-top:3mm}.ggp .cov .gcf svg{max-width:100%;height:auto}\n.ggp .cov .gcn{display:inline-block;font-size:11.5px;font-weight:800;border:1.3px solid #111;border-radius:4px;padding:0 6px;margin-bottom:2mm}\n.ggp .cov .gnys{margin-top:3mm;font-size:11.5px;color:#374151;display:flex;flex-wrap:wrap;gap:2px 8px;align-items:center}.ggp .cov .gnysl{color:#94a3b8}.ggp .cov .gnyr{white-space:nowrap}\n.ggp .cov .gnyc{font-size:10.5px;font-weight:800;border:1.2px solid #111;border-radius:4px;padding:0 6px}.ggp .cov .gnyc.k{background:#fde2e2}.ggp .cov .gnyc.s{background:#dbeafe}'
 +'\n.ggp .sheet.sf.en .sh-k{font-size:14px}'   /* 2026-12-10 10:56 川上さん「教材の名前がちょっと小さい…縦の幅ってこれQRコードで決まるわけでしょ？…いらんスペースができてる」・11:00「一旦推奨で、QRよりも縦の幅が長くなっちゃうんだったら調整した方がいいよね」：教材の名前の行（.sh-k）は 18px 太字。頭が QR の高さをこえる紙（QR の無い頭・英語の通常回＝左の字が QR より高い）は 14px（11.5px のときと頭の高さが同じ＝12-10 に測った） */
 +'\n'   /* 2026-12-10 02:39 川上さん「Aア」（02:22「章まとめテストだよっていうのをでかくしてほしい…通常回じゃないやつは、そのテストのやつだよって、通常回じゃないんだよっていうのがわかるようにしてほしい」・修正メモ箱 2gfc）：テストの種類の札 */
 +'\n.ggp .cov .gnyx{position:relative;overflow:hidden}.ggp .cov .gnyx:after{content:"見本";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-28deg);font-size:72px;font-weight:900;letter-spacing:.3em;line-height:1;color:rgba(0,0,0,.09);pointer-events:none;white-space:nowrap}'   /* 2026-12-09 17:46 川上さん「Bア」（修正メモ箱 by32・案2 20261208_案2_表紙の見本.png）：入試パターンの表紙の例題を生徒が解いてしまわないよう、紙の例題の箱に薄い「見本」を斜めに重ねる（問題の字が読める濃さ）。紙だけ（アプリの表紙は変えない）。「解かなくてよい」の文は書かない */
 +'\n.ggp .cov.cz2 .gcx table.tb{width:auto;min-width:70mm}.ggp .cov.cz2 .gcx table.tb td,.ggp .cov.cz2 .gcx table.tb th{padding:1px 10px;line-height:1.35}.ggp .cov .cvrow{display:flex;gap:8mm;align-items:flex-start}.ggp .cov div.cvrow:has(> svg){gap:3mm}'   /* 2026-12-10 21:30 川上さん：入らない表紙だけ表を詰める・横に並べる（covFit の ③④） */
 +'\n.ggp .ch.g1n{display:none!important}\n.ggp .qq .grq svg.gk1{width:58mm!important;height:auto!important}'   /* 2026-12-23 1つの座標にまとめたグラフの問題（gg_load.js の ggG1_）は、記号が図の中にあるので選択肢の行を出さない */
 +'\n.ggp .cov.cz1 .cv-c{margin-top:4mm}.ggp .cov.cz1 .cv-l{margin:5mm 0 2mm}.ggp .cov.cz1 .gcx{margin-bottom:3mm}'   /* 2026-12-09 係A 案：表紙が下の行に近いときだけ詰める（covFit） */
 +''   /* 2026-12-09 15:09 川上さん「Aア」：回（A教室）と「7問・10分」を単元名の横に・QR は右の端から 40mm より内側（ホッチキスと両面で角・端に置かない＝12-08） */
 +'\n.ggp .su .calc::before{content:"";position:absolute;top:0;bottom:0;left:66.67%;border-left:1.2px dashed #94a3b8}.ggp .su .calc::after{content:"解き直し";position:absolute;top:2px;left:calc(66.67% + 5px);font-size:9px;color:#475569}'   /* 2026-12-09 15:51 川上さん「解き直しは右側1/3」・16:01「Bア」（類題はノート）：計算の枠を 計算 2/3｜解き直し 1/3 に点線で分ける */
 +'\n'+ktAtCSS   /* 2026-12-20 紙の頭の CSS＝kyotsu/kami_atama.js（印 KT-AT・この上に入る）。前はこの CSS の中に分かれて書いてあった */
 +'\n@media print{@page{size:A4;margin:0}.ggp .sheet{margin:0!important;box-shadow:none!important;break-after:page}}';
/* 2026-12-10 目次（川上さん 16:25「目次入れるかどうかのオンオフボタン欲しい。入試パターンはたぶん目次入れた方がいい」・16:42「入れなくていいか」（ページ番号）・16:44「推奨で」）。
   1回の印刷で刷るパートを、刷る順に「番号の箱・パートの名前」で並べた1枚。ページ番号は入れない。教室か宿題かは頭に1回だけ（両方なら「教室・宿題」）。
   2026-12-25 16:11 川上さん「A宿題、B宿題とかが正しく出ない」：前は頭に「宿題」とだけ出て、どの回が入っているかが分からなかった → 行ごとに入っている回（A宿題・B宿題…）を刷る順に並べる。
   L＝[{id:パートの id, R:'A2'}]（刷る順）、kind＝紙の名前（問題用紙・解答解説）。同じパートが続く間は1行にまとめる。回ごとに刷る束（A宿題を全パート → B宿題を全パート）でも刷る順のまま。返り＝1ページごとの HTML の配列。決まりの正本＝KWT_共通の決まり.md「2026-12-10 全部の教材に広げる」
   2026-12-25 16:12 川上さん「目次が2ページに分かれるのつかいづらい」：教材（単元）ごとに1枚ずつ作っていた → tocRows が教材ごとの行を返し、tocPages が1回の印刷の全部の行を1枚にまとめる（25行からは行を詰め、46行まで1枚）。学年・教科がまじるときだけ、行の間に学年・教科の見出しを入れる */
function tocRows(GG,L){const G_=[];(L||[]).forEach(x=>{const p=(GG.parts||[]).find(z=>z.id===x.id);if(!p)return;const g=G_[G_.length-1];if(g&&g.p===p){if(!g.R.includes(x.R))g.R.push(x.R);}else G_.push({p,R:[x.R]});});
 return G_.map(g=>{const H=HD(GG,g.p.id),nm=H.ny?H.main:`${H.unit}${H.maru||''}　${H.main}`;return {k:`${H.grade}${H.sjn||SJN[H.subj]||'数学'}`,R:g.R,h:`<div class="toc-r">${+g.p.pno>0?`<div class="pno h sm"><small>${g.p.pno_s?g.p.pno_s+' No.':'No.'}</small><b>${+g.p.pno}</b></div>`:''}<span class="toc-n">${nm}</span><span class="toc-rs">${g.R.map(r=>`<b class="${/2$/.test(String(r))?'h':'k'}">${RD(r)}</b>`).join('')}</span></div>`};});}
function tocPages(A,kind){if(!A||!A.length)return [];const Rs=[],ks=[];A.forEach(a=>{a.R.forEach(r=>{if(!Rs.includes(r))Rs.push(r);});if(!ks.includes(a.k))ks.push(a.k);});
 const it=[];let k0='';A.forEach(a=>{if(ks.length>1&&a.k!==k0)it.push(`<div class="toc-g">${a.k}</div>`);k0=a.k;it.push(a.h);});
 const lab=Rs.sort().map(RD).join('・'),dn=it.length>24,N=dn?46:24,out=[];
 for(let k=0;k<it.length;k+=N)out.push(`<div class="sheet toc${dn?' dn':''}"><div class="toc-h"><div class="toc-k">${ks.join('・')} <b>ぐるぐる</b></div><div class="toc-t">目次</div><div class="toc-s">${lab}　${kind}</div></div><div class="sbody">${it.slice(k,k+N).join('')}</div><div class="sh-ft kw-ft" data-kw-g="toc"><span class="kw-l">目次　${kind}</span><span class="kw-c"></span><span class="kw-r"></span></div></div>`);
 return out;}
G.ggPaper={css:CSS,cover:(GG,id,L)=>{const p=(GG.parts||[]).find(x=>x.id===id);if(!p||!p.ny)return '';return coverHtml(GG,p,L);},round:(GG,id,R)=>{const p=(GG.parts||[]).find(x=>x.id===id);if(!p||!p.rounds[R])return '';return sheetHtml(GG,p,R);},
 chCols,chTight,chFitCols,fitU:root=>{chFit(root);chFlt(root);if(figPrep([root]))figSet([root],1);suiZi(root);g6Fit(root);if(G.ggPaper.fitChEn)G.ggPaper.fitChEn(root);},   /* 2026-12-25 fitU＝1問ずつ取り出して別の紙に置くとき（間違い直しプリント・kyotsu/naoshi.js）。選択肢の列・図の大きさだけを、置いた幅で決める */
 sdFill,sdReady:(root,U)=>{sdPrep(root,U);return sdX(U);},   /* 2026-12-26 集めた問題の紙（kyotsu/naoshi.js）。先に fitU で選択肢と図の大きさを決めてから呼ぶ */
 layout:root=>{try{ktAtFit(root);}catch(eF){}chFit(root);chFlt(root);let n=0;root.querySelectorAll('.sq .qq div').forEach(d=>{if(bxOf(d))d.dataset.bx=String(++n);});root.querySelectorAll('.sheet.sf:not(.s2)').forEach(layOne);suiZi(root);root.querySelectorAll('.sheet.cov').forEach(covFit);},KX,HD,CALL,RD,KYO,PNO,figPt,tocRows,tocPages,TK:ktAtTK,LM:ktAtLis,KO:ktAtKotae,AT:ktAtH,ATF:ktAtF,RTT:ktAtRd,FIT:ktAtFit};   /* 2026-12-10 02:39 川上さん「Aア」（02:22「章まとめテストだよっていうのをでかくしてほしい…通常回じゃないやつは、そのテストのやつだよって、通常回じゃないんだよっていうのがわかるようにしてほしい」・修正メモ箱 2gfc）：通常回でない紙（章まとめテスト・単元テスト・まとめテスト・診断テスト）の頭に出す黒い札。作るのはここだけ（gg_paper_en.js の headT と kyotsu/toku_app.js の紙が呼ぶ） */
})(typeof window!=='undefined'?window:globalThis);
