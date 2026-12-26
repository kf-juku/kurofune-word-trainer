/* ★2026-11-29 共通部品化 順6：英検・かけはし・スタートダッシュのまとめテストとスタート診断テストの紙も、このファイルで組む（先生画面の ekMtPrint_ が ggPaper.ctEn・layoutEn を呼ぶ。c.ek の分かれ道）。
   eiken_mt\ekmt_paper.js（11-15 にこのファイルを写して分けたもの）は使わない・直さない。そこにだけ入っていた直し（配点の字 T.wpt・スタート診断テストの見出しと解答用紙・解答用紙が2枚になるときの分け方 layCa・下の行の位置 6mm＝CSS_EK）は、ここへ入れた。
   確かめの道具＝ジョブス用\道具\共通部品化\kami\（pk.py＝まとめテスト37本の問題用紙と解答用紙を前の部品とくらべる／pk_gg.py＝ぐるぐる英語の紙を直す前と後でくらべる） */
/* gg_paper_en.js：ぐるぐる英語の紙（2026-11-03・2026-11-17 に今の決まり K3 に合わせて作り直し）。gg_paper.js（数学の紙）を読んだあとに読む。見出し・.sheet・sh-ft・名前の欄は数学の紙と同じ部品を使う。
   決まり＝仕様書\ぐるぐる英語_作り方の決まり.md の「★★決まったこと」K2（1回16問）・K3（答え方：紙は選ぶ問題は記号を書く・並べかえは札と枠の外の語を出し英文を4本線に書く）・K4（全部6択）・K5・K10②（1回＝A4 表裏1枚）・K12（2つ選ぶ＝記号2つ）・M3（章まとめテスト）・N2。4本線＝teacher.html の .pp-l4（KWT_紙と印刷.md「4線」）
   使い方：
     ggPaper.cssEn                     ＝英語の紙の CSS（ggPaper.css のあとに入れる）
     ggPaper.roundEn(GG, パートid, 回)  ＝通常回・入試パターンの1回分（表と裏の2枚）
     ggPaper.ctEn(GG, テストid, 回, 'q'|'a') ＝テストの問題用紙（'q'）・解答用紙（'a'）。英検のまとめテスト（c.ek）とぐるぐるの章まとめテストは同じ関数（2026-12-02 質問DI ア）
     ggPaper.ansEn(GG, パートid か テストid, 回) ＝解答解説（正解の記号・2つ選ぶは記号2つ・並べかえは英文、と解説）
     ggPaper.layoutEn(root)            ＝入れたあとに呼ぶ：選択肢の列・1回の表と裏の分け方（番号の順・入らなければ字を詰める）・問題用紙と解答解説のページ分け
   紙の答え方（K3）：選ぶ問題（単語・穴うめ・書きかえ・リスニング・読解。全部6択）は記号を右の枠（章まとめテストは解答用紙）に書く／2つ選ぶ問題は枠2つ／並べかえは札（使わない語も入った語群）を見て英文を全部4本線に書く。
   紙に出さないもの：.eaf（放送文・和訳＝答え合わせのあとだけ。解答解説には出す）・.eau（音のボタン。音は見出しの QR）・.egh。
   ★2026-12-02 質問DI ア：英検とぐるぐるで2通りあった描き方を1つにした＝1問 itemT・指示文 ghT／ghOnT・選択肢 chT（列は選択肢の数で割り切れる数から・fitCh が測る）・テストの見出し headT・テスト ctEn。ちがいはデータで決まる（c.ek・it.pk・T.secs・T.diag・大問の問題の数） */
(function(G){
const PP=G.ggPaper;const RD=PP.RD,HD=PP.HD,AT=PP.AT,ATF=PP.ATF;   /* AT＝紙の頭（kyotsu/kami_atama.js の ktAtH・2026-12-20） */
const KANA='アイウエオカキクケコ';   /* 並べかえの札は10個まで（決まり K5・11-17） */
const SJN={ma:'数学',en:'英語'};
/* 2026-12-09 紙の下の行（kyotsu/kami_waku.js・紙の一覧の正本「枠の決まり」）。左＝教材の名前と紙の名前と回・真ん中と右は印刷の直前に ktWaku.fill が入れる。数学の紙（gg_paper.js の FT）と同じ形 */
const KYO=H=>`${H.grade}${H.sjn||SJN[H.subj]||'英語'} ${H.unit}${H.maru||''}`;
const FT=(H,g,t)=>`<div class="sh-ft kw-ft" data-kw-g="${g}"><span class="kw-l">${KYO(H)}　${t}</span><span class="kw-c"></span><span class="kw-r"></span></div>`;
/* 2026-12-09 解答解説・章まとめテスト・英検のまとめテストの下の行も同じ形に（紙の一覧の 4〜9）。FTX＝左の字をそのまま渡す。CTL＝テストの教材の名前（英検＝教材の名前とテストの名前・ぐるぐる＝学年教科 単元 範囲　章まとめテスト）。
   真ん中（回ごとのページ）と右（刷った日）は印刷の直前に ktWaku.fill が入れる。続きの紙（layCt・layCa）は1枚目の下の行を写す＝まとまりの印 data-kw-g が同じ */
const FTX=(g,l)=>`<div class="sh-ft kw-ft" data-kw-g="${esc(g)}"><span class="kw-l">${l}</span><span class="kw-c"></span><span class="kw-r"></span></div>`;
const CTL=c=>c.ek?`${c.ek.book?esc(c.ek.book)+' ':''}${esc(c.unit)}`:`${c.grade}${SJN[c.subj]||'英語'} ${c.unit}${c.rng?' '+c.rng:''}　章まとめテスト`;
/* 続きの紙の下の行：1枚目の下の行を写す（emp＝左の字を空にする。layCa は組むあいだ下の行の高さを 0 のまま測っていたので、同じにする）。下の行が古い形なら old のまま */
const FTC=(sh,emp,old)=>{const f=sh.querySelector('.sh-ft.kw-ft');if(!f)return old;const x=f.cloneNode(true);if(emp){const l=x.querySelector('.kw-l');if(l)l.textContent='';}return x.outerHTML;};
const kindOf=it=>it.pk||(it.ren?'read':String(it.g||'').split('|')[0]);   /* 2026-11-13 英検のまとめテスト：it.pk＝紙の形（goku2・listen・order・read） */
const vis=s=>String(s==null?'':s).replace(/<[^>]+>/g,'');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function strip(html,sels){const t=document.createElement('template');t.innerHTML=String(html||'');sels.forEach(s=>t.content.querySelectorAll(s).forEach(e=>e.remove()));return t.innerHTML;}
/* L4 と blankW（書き込みの空欄）はどこからも呼ばれていなかった＝消した（2026-12-02 質問DH ア） */
const L4B='<span class="pp-l4 blk"></span>';
/* 2026-12-21 川上さん（KWT_共通の決まり.md 末尾・単語教材の決まり §12）：ord.paper==='write'＝語群を出さずに日本語を見て英語を書く（スタートダッシュのまとめテスト）。解答の欄は語の数（ord.nw）だけ並べ、符号（ord.post）は欄の外 */
const WR=it=>!!(it&&it.ord&&it.ord.paper==='write');
const L4N=it=>WR(it)?Array(Math.max(1,+it.ord.nw||1)).fill(L4B).join(''):L4B;
/* 書いて答える紙：（　）（.ebl・wide でないもの）を4本線にする。並べかえの対話の（　　　）＝ .ebl.wide はそのまま（答えは下の4本線に書く） */
const isDoc=it=>/class="edoc"/.test(String(it.q||''));
/* 大問の分け方＝数学の紙・アプリの mkBlocks と同じ（連問＝1つの大問、続けて同じ g＝1つの大問） */
function blocks(rd){const BK=[];let gk=null;rd.forEach((it,i)=>{if(it.ren){BK.push({items:[i]});gk=null;return;}if(!gk||gk.key!==(it.g||'')){gk={key:it.g||'',items:[]};BK.push(gk);}gk.items.push(i);});
 const POS={};BK.forEach((b,bi)=>b.items.forEach((i,k)=>POS[i]={num:bi+1,k,n:b.items.length}));return {BK,POS};}
/* 区切りの名前（決まり 3・4 の呼び方） */
function secName(it,ny){if(it.sec)return it.sec;const k=kindOf(it);return k==='blank'?'文法の穴埋め':(k==='goku'||k==='goku2')?'語句':k==='listen'?'リスニング':k==='order'?'並び替え':k==='order2'?'並べかえ':k==='read'?(ny||isDoc(it)?'資料つき読解':'短文読解'):'';}
const SEC_OF=k=>k==='goku2'?'goku':k==='order2'?'order':k;
const SECK=it=>kindOf(it)==='order'?'order':(it.sec||SEC_OF(kindOf(it)));   /* 2026-11-13 英検のまとめテスト：区切りは it.sec（語句・穴うめ・第1部型…）ごと */
/* 選択肢（ア〜エ）。字の長さで 4列・2列・1列 */
const wOf=t=>[...vis(t)].reduce((s,ch)=>s+(/[\u0000-\u00ff]/.test(ch)?1:2),0);/* 半角＝1・全角＝2 */
/* 選択肢（ア〜）の並べ方は英検もぐるぐるもこの1つ（2026-12-02 質問DI ア）：列の数は選択肢の数で割り切れる数から多い順（4択＝4・2・1、6択＝6・3・2・1）。
   紙に入れたあと fitCh が実際に測り、どれかが1行に入らなければ1段減らす。字数で決めない（画面の sentaku.js と同じ考え方）。
   lab＝記号だけ出す（英検の第1部型・第3部型＝選択肢は放送で読まれる） */
const colsOf=n=>PP.chCols(n);   /* 列の候補は gg_paper.js の1つ（2026-12-02 質問DO ア） */
function chT(c,lab){c=c||[];const col=colsOf(c.length)[0];
 return `<div class="gch" data-n="${c.length}" data-c="${col}" style="--gc:${col}">${c.map((x,i)=>`<span><b>${KANA6(i)}</b><i>${lab?'':x}</i></span>`).join('')}</div>`;}
const toks=it=>WR(it)?'':`<div class="etk">${ktNaraFx_(it.ord&&it.ord.pre)}${(it.ord&&it.ord.tok||[]).map(t=>`<span>${esc(t)}</span>`).join('')}${ktNaraFx_(it.ord&&it.ord.post)}</div>`;   /* ktNaraFx_＝決まっている語（kyotsu/kyozai_shiki.js・2026-12-23） */
const postOf=it=>String(it.ord&&it.ord.post||'');
const ansLine=(it,lab)=>`<div class="eol">${lab?`<span class="eoln">${lab}</span>`:''}${L4N(it)}${postOf(it)?`<span class="epost">${esc(postOf(it))}</span>`:''}</div>`;
/* 問題文（紙用）：音のボタン・答え合わせのあとの所・指示文を外す */
/* 小問の番号 (1) を左に置き、中身はその右にそろえる */
const QX=(sub,h)=>sub?`<div class="qx"><span class="qsub">${sub}</span><div class="qc">${h}</div></div>`:`<div class="qc">${h}</div>`;
const qPaper=it=>strip(it.q,['.eau','.eaf','.egh']);

/* ===== ぐるぐる英語の紙（2026-11-17 作り直し・決まり K2〜K5・K10②・K12・M3・N2） =====
   通常回・会話表現・入試パターンの1回（16問）＝ A4 の表と裏の1枚（.sheet.sf.en.gge と .sheet.sb.en.gge）。問題は番号の順に表から裏へ流す。
   答え方（K3）：選ぶ問題（単語・穴うめ・書きかえ・リスニング・読解。全部6択 K4）は ア〜カ を出し、右の枠に記号を書く。2つ選ぶ問題（K12・qdata の m2）は枠を2つ。
     並べかえは 日本語（入試パターンは対話も）・札（使わない語も入れた語群 ord.tok）を出し、並べた英文を4本線に書く（文の終わりの記号 ord.post は線の外）。
   リスニングは放送文（.eaf）を紙に出さない。音は見出しの QR（この回を開く）から聞く。.eau（音のボタン）も出さない。
   指示文（gh）は、前の問題と同じ文なら出さない（同じ形が続くときは最初の問題の上に1回だけ）。 */
const gKind=it=>it.ren?'read':it.ord?'order':/class="eau"/.test(String(it.q||''))?'listen':'choice';
const isDlg=it=>/class="edlg"/.test(String(it.q||''));
const KANA6=i=>KANA[i]||'';
/* 答えの枠。2つ選ぶ問題は枠を2つ（K12） */
/* 2026-11-17 並べかえ（st.op＝[3,5]）：札に記号・答えは「3番目」「5番目」の枠2つ（決まり K5） */
const anG=(st,lab)=>st&&st.op?`<div class="an2 op"><div class="an"><span class="ank">${st.op[0]}番目</span></div><div class="an"><span class="ank">${st.op[1]}番目</span></div></div>`:st&&st.m2?`<div class="an2"><div class="an"></div><div class="an">${lab?`<span class="ank">${lab}</span>`:''}</div></div>`:`<div class="an">${lab?`<span class="ank">${lab}</span>`:''}</div>`;
const m2Tag=st=>st&&st.m2?'<span class="m2t">2つ選ぶ</span>':'';
/* qG は qPaper と1字同じだった＝qPaper の1つに（2026-12-02 番号9 9-3 ③） */
/* tokG は toks と1字同じだった＝toks の1つに（2026-12-02 番号9 9-3 ③） */
const lineG=it=>`<div class="eol">${L4N(it)}${postOf(it)?`<span class="epost">${esc(postOf(it))}</span>`:''}</div>`;
/* ===== 紙の1問（英検のまとめテスト・ぐるぐるの1回・章まとめテストで同じ1つ。2026-12-02 質問DI ア） =====
   ps＝blocks() の位置（num＝大問の番号・k＝大問の中の何問目・n＝大問の問題の数）。大問に問題が2つ以上あれば (1)(2)… を付ける（英検の形）。1問ずつの大問は番号だけ（ぐるぐるの形）。
   o.mode：'r'＝答えを紙の右の枠に書く（ぐるぐるの1回）／'c'＝答えは解答用紙（テストの問題用紙）。o.gh＝指示文を出すか（ghOnT が決める）。o.sec＝区切りの見出し（その問題の上に出す） */
const kindT=it=>it.pk||gKind(it);
/* 2026-12-22 02:00 川上さん「はい、推奨で」：リスニングの問題の番号の横に印（kyotsu/kami_atama.js の ktAtLis＝ggPaper.LM）。決まり＝仕様書\KWT_紙の一覧.md「★リスニングの印」 */
const EAU_=q=>/class="eau"/.test(String(q||''));
const LMK=on=>on&&PP.LM?PP.LM():'';
/* 指示文。並べかえは答え方で文が変わる：英検のまとめテスト（it.pk）＝英文を解答用紙に全部書く／ぐるぐる＝4本線（1回）か解答用紙（テスト）に書く */
function ghT(it,mode){const k=kindT(it);
 if(k==='order'&&WR(it))return '日本語に合う英語を書きなさい。';
 if(k==='order'&&it.pk)return '日本語に合うように並べかえて、英文を全部書きなさい。'+(it.ord&&+it.ord.ex?'使わない語があります。':'');
 if(k==='order'){const where=mode==='c'?'解答用紙に':'4本線に';
  return isDlg(it)?`日本語に合うように並べかえ、【　】の英文を全部${where}書きなさい。使わない語が1つあります。`:`日本語に合うように並べかえ、英文を全部${where}書きなさい。使わない語が1つあります。`;}
 if(k==='order2')return '対話が成り立つように並べかえて、（　　　）に入る英語を全部書きなさい。使わない語が1つあります。';
 return String(it.gh||'');}
/* 指示文を出す所：大問の頭に出す。ただし1問だけの大問（読解は除く）で、同じ区切りの中で前の大問と同じ文なら出さない（同じ形が続くときは最初の1回だけ・ぐるぐる英語の決まり）。
   読解は本文ごとに読む指示が要るので毎回出す。secAt(i)＝i 番目の問題の区切りの番号（区切りが無ければ 0） */
function ghOnT(rd,POS,mode,secAt){let pg=null,psec=null;return rd.map((it,i)=>{const ps=POS[i];const sec=secAt?secAt(i):0;if(sec!==psec){pg=null;psec=sec;}
 if(ps.k!==0)return false;const g=ghT(it,mode);const on=!(ps.n===1&&!it.ren&&g===pg);pg=g;return on;});}
function itemT(it,ps,o){const k=kindT(it),mode=o.mode;const gh=o.gh?`<div class="ggh">${ghT(it,mode)}</div>`:'';
 const sec=o.sec||'',SA=sec?' data-sec="1"':'';
 const NO=`<div class="no${ps.k===0?'':' sub'}">${ps.k===0?ps.num:''}</div>`,SUB='<div class="no sub"></div>';
 const box=(st,lab)=>mode==='r'?anG(st,lab):'';
 if(k==='read'){const st=it.steps.map((s,si)=>`<div class="sq gst">${SUB}${LMK(EAU_(s.q))}<div class="bd"><div class="qq">(${si+1}) ${s.s}${m2Tag(s)}</div>${chT(s.c)}</div>${box(s,`${ps.num}(${si+1})`)}</div>`).join('');
  return `<div class="su gu" data-k="read"${SA}>${sec}<div class="sq grh">${NO}${LMK(EAU_(it.q))}<div class="bd">${gh}<div class="erd">${qPaper(it)}</div></div></div>${st}</div>`;}
 const sub=ps.n>1?`(${ps.k+1})`:'';
 let bd;
 if(k==='order'||k==='order2')bd=qPaper(it)+toks(it)+(mode==='r'?lineG(it):'');
 else if(k==='goku')bd=`<div class="egr">${qPaper(it)}${chT(it.c)}</div>`;   /* 語句は見出し語と選択肢を1行に */
 else bd=`<div class="gq">${qPaper(it)}${m2Tag(it)}</div>${chT(it.c,!!it.hd&&(it.c||[]).every((x,i)=>String(x)===KANA6(i)))}`;   /* 記号だけ出すのは、選択肢が放送で読まれる問題（it.hd で、選択肢の中身も記号だけ）。2026-12-22 17:41 川上さんの写真：診断テストの、選択肢を紙で読む形（英文と質問を聞く）にも hd が付いていて、紙に選択肢が出ていなかった */
 return `<div class="su gu" data-k="${SEC_OF(k)}"${SA}>${sec}<div class="sq">${NO}${LMK(EAU_(it.q)||k==='listen')}<div class="bd">${gh}${QX(sub,bd)}</div>${k==='order'||k==='order2'?'':box(it,'')}</div></div>`;}
/* 小問の数（連問は steps の数） */
const nqOf=rd=>rd.reduce((s,it)=>s+(it.ren?it.steps.length:1),0);

function headRound(GG,p,R,H,GN){
 /* 入試パターンは番号（入試1 → ①）を単元名の横に出す。通常回はキャッチを見出しに出す */
 if(H.ny&&!H.maru){const q=(GG.ny||[]).find(x=>x.id===p.id);if(q&&q.no)H=Object.assign({},H,{maru:'①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'[q.no-1]||String(q.no)});}
 const ex=(p.cover||[])[0];const ca=(!H.ny&&(p.catch||ex))?`<div class="sh-ca">${p.catch?`<b>${esc(p.catch)}</b>`:''}${ex?`<span class="sh-ex">例　${ex.q}</span>`:''}</div>`:'';
 const dots=Array.from({length:H.n},(_,i)=>`<span class="${i+1===H.k?'on':''}">${i+1}</span>`).join('');
 const ttl=H.ny?`${H.unit} <span class="mr">${H.maru}</span>`:p.kaiwa?`${H.unit} <span class="kw">会話表現</span>`:`${H.unit}${H.n>1?`<span class="sh-dots sh-di">${dots}</span>`:''}`;
 return `${AT({pno:PP.PNO(p,R),...(H.ny||!PP.RTT?{k:`${H.grade}${SJN[H.subj]||'英語'}<b>ぐるぐる</b>`,tt:ttl,ps:`${H.main}${H.sub?` <small>（${H.sub}）</small>`:''}`}:PP.RTT(H,{sj:SJN[H.subj]||'英語',kx:p.kaiwa?' <span class="kw">会話表現</span>':''})),lx:`${H.ny&&H.aft?`<div class="sh-dots"><i>${H.aft} が終わったら挑戦</i></div>`:''}${ca}`,rd:RD(R),rt:`${GN}問・${p.min||10}分`,qr:'QR',qrc:'op',f:{sc:['正解',`／${GN}`]}})}
 <div class="sh-ins">選ぶ問題は ア〜カ から選び、右の枠に記号を書きなさい（2つ選ぶ問題は枠に1つずつ）。並べかえは英文をノートに全部書き、聞かれた2つの位置に来る語の記号を枠に書きなさい。リスニングの音声は右上の QR から聞きます。（${p.min||10}分）</div>`;}

function roundEn(GG,id,R){const p=(GG.parts||[]).find(x=>x.id===id);if(!p||!p.rounds[R])return '';const rd=p.rounds[R];
 const H=HD(GG,id);const GN=nqOf(rd);const {POS}=blocks(rd);const ON=ghOnT(rd,POS,'r');
 const U=rd.map((it,i)=>itemT(it,POS[i],{mode:'r',gh:ON[i]}));
 const cont=`<div class="sh-cont">${PP.PNO(p,R,1)}${callG(GG,p,id,R)}（裏）<small>　${H.main}</small></div>`;
 return `<div class="sheet sf en gge" data-r="${R}" data-id="${id}">${headRound(GG,p,R,H,GN)}<div class="sbody">${U.join('')}</div>${FT(H,id+'|'+R,'問題用紙　'+RD(R))}</div>`
  +`<div class="sheet sb en gge" data-r="${R}" data-id="${id}">${cont}<div class="sbody"></div>${FT(H,id+'|'+R,'問題用紙　'+RD(R))}</div>`;}

/* 呼び名（裏の頭・解答解説の続き）。会話表現のパートは文法のパートの番号（①…）に数えない（gg_shell.js と同じ）ので「会話表現」と書く */
const callG=(GG,p,id,R)=>p&&p.kaiwa?`${HD(GG,id).unit} 会話表現 ${RD(R)}`:PP.CALL(GG,id,R);
const limOf=sh=>{const b=sh.querySelector('.sbody'),ft=sh.querySelector('.sh-ft');return ft.offsetTop-16-b.offsetTop;};
const usedOf=sh=>{const b=sh.querySelector('.sbody');const L=b.lastElementChild;return L?L.offsetTop+L.offsetHeight-b.offsetTop:0;};
/* 選択肢の列：どれかが1行に入らなければ、選択肢の数で割り切れる次の列の数へ（chT の決まり） */
function fitCh(root){root.querySelectorAll('.gch').forEach(g=>{PP.chFitCols(g,+g.dataset.c||colsOf(g.children.length)[0],c=>{g.style.setProperty('--gc',c);g.classList.toggle('c1',c===1);});});}   /* 測って減らすのは gg_paper.js の chFitCols（数学の紙と同じ）2026-12-02 質問DO ア */
/* 表と裏の分け方：番号の順に表へ入れ、入らない問題から後ろを裏へ。裏に入らなければ、字と行の間を1段ずつ詰める（z1〜z3）。z3 でも入らなければ、字はそのままですき間を詰める（z4＝z3 と一緒に付く）。それでも入らなければ data-over（はみ出す高さ px）を付ける */
function layRoundG(sf){const sb=sf.nextElementSibling;const B1=sf.querySelector('.sbody'),B2=sb.querySelector('.sbody');
 const flow=()=>{[...B2.children].forEach(u=>B1.appendChild(u));[...B1.children].forEach(u=>u.style.marginBottom='');fitCh(sf);
  const lim=limOf(sf);const U=[...B1.children];const k=U.findIndex(u=>u.offsetTop+u.offsetHeight-B1.offsetTop>lim);
  if(k>=0)U.slice(k).forEach(u=>B2.appendChild(u));return usedOf(sb)-limOf(sb);};
 let z=0,over=flow();
 /* z4（2026-12-03 質問DS ア）：z3 でも入らないときは、字は z3 のまま（これ以上小さくしない）で問題のあいだと中の上下のすき間を詰める（中1英語キソ④ C-1・C-2 が Noto Sans JP で 2px 入らず3枚になっていた）。入ったあとの余りは下で問題のあいだに配り直す */
 while(over>0&&z<4){[sf,sb].forEach(s=>{if(z<3)s.classList.remove('z'+z);s.classList.add('z'+(z+1));});z++;over=flow();}
 sf.dataset.z=z;sf.dataset.k=B1.children.length;
 if(over>0){sf.dataset.over=Math.round(over);
  /* 2026-11-28 字を詰めても裏に入らないときは、黙って切らずに続きの紙へ送る（前は .sheet の overflow:hidden で下が紙に出なかった＝中1① C-1 の裏の 14番）。先生画面は data-over で知らせる */
  let sh=sb;for(let g=0;g<4;g++){const b=sh.querySelector('.sbody'),lim=limOf(sh),U=[...b.children],k=U.findIndex(u=>u.offsetTop+u.offsetHeight-b.offsetTop>lim);if(k<0)break;
   const nx=document.createElement('div');nx.className=sb.className+' cont';nx.innerHTML='<div class="sh-cont">（裏の続き）</div><div class="sbody"></div>'+(sb.querySelector('.sh-ft')?sb.querySelector('.sh-ft').outerHTML:'');
   sh.after(nx);const nb=nx.querySelector('.sbody');U.slice(Math.max(1,k)).forEach(x=>nb.appendChild(x));if(k===0)break;sh=nx;}
  return;}
 delete sf.dataset.over;
 /* 余った高さは問題のあいだに少しずつ配る（1問 5mm まで）。書く所を窮屈にしない */
 [sf,sb].forEach(sh=>{const b=sh.querySelector('.sbody');const U=[...b.children];if(!U.length)return;const free=limOf(sh)-usedOf(sh);if(free<=0)return;const g=Math.min(free/U.length,5*3.78);U.forEach(u=>u.style.marginBottom=g+'px');});}

/* ===== 章まとめテスト（ぐるぐる英語・M3）：問題用紙（何ページでも）・解答用紙（1枚）。英検のまとめテスト（c.ek）は下の ctEn の前からの作りのまま ===== */
/* 大問の区切り＝T.secs（小問の数で区切る）。小問の通し番号 j → 区切りの番号 */
function secOfJ(T){const S=T.secs||[];const at=[];let j0=0;S.forEach((s,si)=>{for(let k=0;k<s.n;k++)at[j0+k]=si;j0+=s.n;});return at;}
/* ===== 解答解説（ぐるぐる英語の1回・章まとめテスト）：問題ごとに 正解（記号・2つ選ぶは記号2つ・並べかえは英文）と解説。リスニングは放送文と和訳も（答え合わせのあとに見る紙なので） ===== */
function wLine(l,c){l=String(l==null?'':l);if(l.slice(0,2)==='&+')return '';if(l.charAt(0)==='&'){const bx=typeof window!=='undefined'&&window.ggEnBox?window.ggEnBox(l):null;return bx?`<div class="wbx">${bx}</div>`:'';}let m=/^#\{(\d+)\}(.*)$/.exec(l);if(m)return `<div class="wx"><b>${KANA6(+m[1])} を選んだ人</b>${m[2]}</div>`;
 if(l.charAt(0)==='#')return `<div class="wx">${l.slice(1)}</div>`;if(l.charAt(0)==='>')return `<div class="wu">${l.slice(1)}</div>`;return `<div class="wl">${l}</div>`;}
const wHtml=(w,c)=>(w||[]).map(l=>wLine(l,c)).join('');
function ansOf(st){if(st.ord)return `<span class="ae">${esc(st.a)}</span>${(st.ord.alt||[]).length?`<div class="aalt">別の正しい語順：${st.ord.alt.map(esc).join('　／　')}</div>`:''}`;
 if(st.op){const a=String(st.a).split(',').map(Number);return `<b class="ak">${st.op.map((p,n)=>`${p}番目 ${KANA6(a[n])}`).join('・')}</b><span class="act">${esc(st.full||'')}</span>`;}
 if(st.m2){const a=String(st.a).split(',').map(Number);return `<b class="ak">${a.map(KANA6).join('・')}</b><span class="act">${a.map(i=>`${KANA6(i)} ${st.c[i]}`).join('　／　')}</span>`;}
 return `<b class="ak">${KANA6(st.a)}</b><span class="act">${st.c[st.a]}</span>`;}
function ansItem(it,num){const k=gKind(it);const eaf=(()=>{const t=document.createElement('template');t.innerHTML=String(it.q||'');const e=t.content.querySelector('.eaf');return e?`<div class="xaf">${e.innerHTML}</div>`:'';})();
 if(k==='read')return `<div class="su xa"><div class="sq"><div class="no">${num}</div><div class="bd">${eaf}${it.steps.map((s,si)=>`<div class="xr"><div class="xh">(${si+1}) ${ansOf(s)}</div>${wHtml(s.w,s.c)}</div>`).join('')}</div></div></div>`;
 return `<div class="su xa"><div class="sq"><div class="no">${num}</div><div class="bd"><div class="xh">${ansOf(it)}</div>${k==='listen'?eaf:''}${wHtml(it.w,it.c)}</div></div></div>`;}
function ansEn(GG,id,R){let rd,head,call,ftl;const p=(GG.parts||[]).find(x=>x.id===id);
 if(p){if(!p.rounds[R])return '';rd=p.rounds[R];const H=HD(GG,id);call=callG(GG,p,id,R);ftl=KYO(H)+'　解答解説　'+RD(R);
  head=AT({...(H.ny||!PP.RTT?{k:`${H.grade}${SJN[H.subj]||'英語'}<b>ぐるぐる</b>`,tt:H.ny?'入試パターン':p.kaiwa?`${H.unit} <span class="kw">会話表現</span>`:H.unit,ps:`${H.main}${H.sub?` <small>（${H.sub}）</small>`:''}　解答解説`}:PP.RTT(H,{sj:SJN[H.subj]||'英語',kx:p.kaiwa?' <span class="kw">会話表現</span>':'',ps:'解答解説'})),rd:RD(R),rt:`${nqOf(rd)}問`});}
 else{const o=ctOf(GG,id,R);if(!o)return '';rd=o.rd;call=`章まとめテスト ${o.c.unit} ${o.c.rng||''} ${RD(R)}`;ftl=CTL(o.c)+'　解答解説　'+RD(R);
  head=AT({k:`${o.c.grade}${SJN[o.c.subj]||'英語'}<b>ぐるぐる</b>`,tt:`${o.c.unit} <span class="mr">${o.c.rng||''}</span>${PP.TK('章まとめテスト')}`,ttc:'tkw',ps:'解答解説',rd:RD(R),rt:`${nqOf(rd)}問・100点`});}
 const {POS,BK}=blocks(rd);
 /* 2026-12-23 答えの一覧（kyotsu/kami_atama.js の ktAtKotae＝ggPaper.KO）。頭のすぐ下（.sbody の外）に置く */
 const k1=(st,s)=>st.ord?{s,t:esc(st.a)}:{s,k:st.op||st.m2?String(st.a).split(',').map(x=>KANA6(+x)).join('・'):KANA6(st.a)};
 const kot=PP.KO(BK.map(b=>{const A=[],F=[];b.items.forEach(i=>{const it=rd[i];if(it.ren)it.steps.forEach(s=>F.push(s));else F.push(it);});F.forEach((s,k)=>A.push(k1(s,F.length>1?`(${k+1})`:'')));return {n:POS[b.items[0]].num,a:A};}));
 return `<div class="sheet ctq gga en gge" data-r="${R}" data-id="${id}" data-call="${esc(call)}" data-lab="解答解説">${head}${kot}<div class="sbody">${rd.map((it,i)=>ansItem(it,POS[i].num)).join('')}</div>${FTX(id+'|'+R+'|ans',ftl)}</div>`;}
/* ===== 章まとめテスト ===== */
function ctOf(GG,id,R){const c=(GG.cts||[]).find(x=>x.id===id);if(!c||!c.rounds[R]||!c.rounds[R].items)return null;return {c,T:c.rounds[R],rd:c.rounds[R].items};}
/* ctNQ は nqOf と1字同じだった＝nqOf の1つに（2026-12-02 番号9 9-3 ③） */
const ptOf=it=>it.ren?(it.steps[0]&&it.steps[0].pt):it.pt;

/* ===== テスト（英検・かけはし・スタートダッシュのまとめテストとスタート診断テスト／ぐるぐる英語の章まとめテスト）の問題用紙と解答用紙。2026-12-02 質問DI ア で1つにした =====
   ちがいはデータで決まる：c.ek（英検の教材の名前）があれば見出しは教材の名前・80点で合格の行・音は1問2回。区切りは、英検は問題の it.sec（語句・文法…）、ぐるぐるは T.secs（大問1…と問題の数）。
   T.diag＝スタート診断テスト（配点と合格を出さない・解答用紙の枠は1行10個）。回の書き方はどちらも A-1（RD） */
const hasEau=T=>(T.items||[]).some(x=>/class="eau"/.test(String(x.q||''))||(x.steps||[]).some(s=>/class="eau"/.test(String(s.q||''))));
const chMax=rd=>Math.max(4,...rd.map(it=>it.ren?Math.max(0,...it.steps.filter(s=>!s.op).map(s=>(s.c||[]).length)):it.op?0:(it.c||[]).length));   /* 番目を答える並べかえ（op）の選択肢は語の札＝数えない */
/* 2026-12-10 02:39 川上さん「Aア」（02:22「章まとめテストだよっていうのをでかくしてほしい…通常回じゃないやつは、そのテストのやつだよって、通常回じゃないんだよっていうのがわかるようにしてほしい」・修正メモ箱 2gfc）：テストの種類を黒い札（ggPaper.TK）で単元名の横に。前は「章まとめテスト　」を紙の名前の前に小さく書いていた */
/* 2026-12-10 04:48 川上さん「題の付け方のルールが間違ってるってことじゃない？」→ 11:00「推奨で」：大きな題＝何の範囲のテストか、テストの種類と番号＝札だけ。英検などのまとめテスト＝上の行に教材の名前・題「第1〜5回」・札「まとめテスト①」（題「まとめテスト①（第1〜5回）」を分ける）。スタート診断＝題に教材の名前・札「診断テスト」 */
function headT(c,T,R,GN,kind,rd){const EK=!!c.ek,EKM=EK&&!T.diag?String(c.unit||'').match(/^まとめテスト([①-⑳]?)（(.*)）$/):null,EKZ=EK&&!T.diag?String(c.unit||'').match(/^全体テスト（(.*)）$/):null,   /* 2026-12-21 全体テスト（単語教材の最後）は「まとめテスト」と出さない */
 lis=hasEau(T),A=`ア〜${KANA[chMax(rd)-1]||'エ'}`;
 const anyOp=rd.some(it=>it.op||(it.steps||[]).some(s=>s.op)),anyM2=rd.some(it=>it.m2||(it.steps||[]).some(s=>s.m2)),anyOrd=rd.some(it=>kindT(it)==='order');
 const h=AT({k:EK?(T.diag?'':esc(c.ek.book||'')):`${c.grade}${SJN[c.subj]||'英語'}<b>ぐるぐる</b>`,tt:`${EK?(T.diag?esc(c.ek.book||c.unit):esc(EKM?EKM[2]:EKZ?EKZ[1]:c.unit)):`${c.unit} <span class="mr">${c.rng||''}</span>`}${PP.TK(T.diag?'診断テスト':EKZ?'全体テスト':EK?'まとめテスト'+(EKM?EKM[1]:''):'章まとめテスト')}`,ttc:'tkw',ps:kind==='a'?'解答用紙':'問題用紙',rd:T.diag?null:RD(R),rt:`${GN}問・${T.min||30}分${T.diag?'':'・100点'}`,qr:kind==='w'||kind==='a'||lis?(kind==='w'?'QR':kind==='a'?'QR<br>このテストを開く':'QR<br>音声を聞く'):null,qrc:kind==='w'?'op aw':kind==='a'?'big':'',f:{sc:[T.diag?'正解':'点数',T.diag?'／'+GN:'／100']}});   /* 2026-12-21 20:42 名前の欄は頭の中（kami_atama.js ktAtH の f） */   /* 2026-12-21 20:15 川上さん「診断テストですが、QR直ってなくない?」：問題用紙に書く形の QR もぐるぐるの通常回と同じ op（23mm・字なし・番号は右） */   /* 解答用紙＝このテストを開く QR（答え合わせ）／問題用紙＝リスニングがあるときだけ音の QR（11-13 川上さん「ア」）。QR は teacher.html の ekMtPrint_・ぐるぐるの窓が入れる */
 const pt=T.diag?`<div class="sh-pt">${(T.items||[]).length}問／制限時間：${T.min||30}分</div>`:`<div class="sh-pt">配点：${T.wpt||('各'+(T.pt||ptOf(rd[0])||5)+'点')}（100点満点${EK?'・80点で合格':''}）／制限時間：${T.min||30}分</div>`;   /* 2026-11-24 スタート診断は配点と合格を出さない */
 /* 答え方の文：テストに入っている問題の形（2つ選ぶ m2・番目を答える op・英文を書く並べかえ）で決める */
 const P=[`選ぶ問題は記号（${A}）を`];if(anyM2)P.push('2つ選ぶ問題は記号を2つ');if(anyOp)P.push('並べかえは聞かれた2つの位置に来る語の記号を');
 /* 2026-12-20 川上さん 16:36「T ア」（12-19 18:35 B・12-20 03:03）：英検・かけはし・スタートダッシュのまとめテストと診断テストは、問題用紙に答えを書く形（ぐるぐる英語の通常回の問題用紙と同じ）。答え合わせの QR は問題用紙の頭 */
 if(kind==='w'){const ins=`答えは、問題の右の枠に書きなさい。${anyM2?'2つ選ぶ問題は枠に1つずつ書きなさい。':''}${anyOp?'並べかえは、聞かれた2つの位置（◯番目・◯番目）に来る語の記号を、枠の左と右に書きなさい。':''}${anyOrd?'英文を書く並べかえは、4本線に英文を全部書きなさい。':''}${lis?'リスニングの問題は、右上の QR から音を聞きます（1問につき2回流れます）。':''}解き終わったら、${lis?'同じ':'右上の'} QR から答えを入れます。`;   /* 2026-12-20 17:14 川上さん「QR 分ける意味あるんだっけ？今ある設計を活用」＝通常回の紙と同じく QR は1つ（開くと音の画面 → ［答えを入れる］＝index.html shLisDraw_ の o.go） */
  return h+`${pt}<div class="sh-ins">${ins}</div>`;}
 if(kind==='a'){const ins=(anyM2||anyOp)?`選ぶ問題は記号（${A}）を枠に書きなさい。${anyM2?'2つ選ぶ問題は枠に1つずつ書きなさい。':''}${anyOp?'並べかえは、聞かれた2つの位置（◯番目・◯番目）に来る語の記号を、枠の左と右に書きなさい。':''}${anyOrd?'並べかえは英文を全部書きなさい。':''}`:(anyOrd?`選ぶ問題は記号（${A}）を、並べかえは英文を全部、書きなさい。`:`選ぶ問題は記号（${A}）を書きなさい。`);
  return h+`${pt}<div class="sh-ins">${ins}</div>`;}
 return h+pt+`<div class="sh-ins">答えはすべて解答用紙に書きなさい。${anyM2||anyOp?P.join('、')+'書きなさい。':''}${lis?(EK?'リスニングの問題は、右上の「リスニング用 QR」から音を聞きます（1問につき2回流れます）。':'リスニングの音声は右上の QR から聞きます。'):''}</div>`;}
/* 区切り：英検は it.sec（スタート診断は大問ごと）・ぐるぐるは T.secs の問題の数。返すのは 問題ごとの区切りの番号 SI と区切りの中身 S（name・pt・n＝小問の数） */
function secsT(c,T,rd,BK){const S=[],SI=[];
 if(c.ek){let cur=null;BK.forEach(b=>{const it0=rd[b.items[0]];const k=T.diag?('dg:'+it0.sec):SECK(it0);if(!cur||cur.k!==k){cur={k,name:secName(it0),pt:ptOf(it0),n:0};S.push(cur);}b.items.forEach(i=>{SI[i]=S.length-1;cur.n+=rd[i].ren?rd[i].steps.length:1;});});}
 else{const SA=secOfJ(T);let j=0;rd.forEach((it,i)=>{SI[i]=SA[j]!=null?SA[j]:0;j+=it.ren?it.steps.length:1;});(T.secs||[]).forEach(s=>S.push({name:esc(s.name),pt:T.pt||ptOf(rd[0])||'',n:s.n}));}
 return {S,SI};}
function ctEn(GG,id,R,kind){const o=ctOf(GG,id,R);if(!o)return '';const {c,T,rd}=o;const EK=!!c.ek,GE=EK?'':' gge';const GN=nqOf(rd);const {BK,POS}=blocks(rd);const {S,SI}=secsT(c,T,rd,BK);
 const CALLC=EK?`${c.ek.book||''} ${c.unit} ${RD(R)}`:`章まとめテスト ${c.unit} ${c.rng||''} ${RD(R)}`;
 const FL=t=>CTL(c)+'　'+t+(T.diag?'':'　'+RD(R));   /* 2026-12-09 下の行の左 */
 const secH=(si,q)=>{const s=S[si];if(!s)return '';const ls=q&&rd.some((it,i)=>SI[i]===si&&/class="eau"/.test(String(it.q||'')));
  return `<div class="sh-sec">${s.name}<small>（${s.n}問${T.diag?'':`・各${s.pt}点`}）</small>${ls&&EK?`<span class="ls-n">1問につき2回まで聞けます</span>`:''}</div>`;};
 if(kind==='w'){const ON=ghOnT(rd,POS,'r',i=>SI[i]);const U=rd.map((it,i)=>itemT(it,POS[i],{mode:'r',gh:ON[i],sec:i===0||SI[i]!==SI[i-1]?secH(SI[i],true):''}));   /* 問題用紙に書く形（2026-12-20）＝通常回と同じ枠（mode 'r'）・見た目は gge */
  return `<div class="sheet ctq ctw en gge" data-r="${R}" data-id="${id}" data-call="${esc(CALLC)}">${headT(c,T,R,GN,'w',rd)}<div class="sbody">${U.join('')}</div>${FTX(id+'|'+R+'|w',FL('問題用紙'))}</div>`;}
 if(kind!=='a'){const ON=ghOnT(rd,POS,'c',i=>SI[i]);const U=rd.map((it,i)=>itemT(it,POS[i],{mode:'c',gh:ON[i],sec:i===0||SI[i]!==SI[i-1]?secH(SI[i],true):''}));
  return `<div class="sheet ctq en${GE}" data-r="${R}" data-id="${id}" data-call="${esc(CALLC)}">${headT(c,T,R,GN,'q',rd)}<div class="sbody">${U.join('')}</div>${FTX(id+'|'+R+'|q',FL('問題用紙'))}</div>`;}
 /* 解答用紙：区切りごとに、選ぶ問題は記号の枠（2つ選ぶ・番目を答える問題は2つ分の幅で真ん中に点線）を並べ、英文を書く並べかえは4本線。スタート診断は枠を1行10個 */
 const C=S.map(()=>[]);rd.forEach((it,i)=>{const ps=POS[i];const L=C[SI[i]]||C[0];if(it.ren){it.steps.forEach((s,si)=>L.push({lab:`${ps.num}(${si+1})`,st:s}));return;}L.push({lab:ps.n>1?`${ps.num}(${ps.k+1})`:`${ps.num}`,st:it,it,ord:kindT(it)==='order'});});
 const body=C.map((L,si)=>{const ch=L.filter(q=>!q.ord),od=L.filter(q=>q.ord);
  const grid=ch.length?`<div class="eag"${T.diag?' style="grid-template-columns:repeat(10,1fr)"':''}>${ch.map(q=>{const w=q.st.m2||q.st.op;return `<div class="eac${w?' m2':''}"><span>${q.lab}${q.st.op?`（${q.st.op[0]}番目・${q.st.op[1]}番目）`:q.st.m2?'（2つ）':''}</span>${w?'<i></i>':''}</div>`;}).join('')}</div>`:'';
  return `<div class="su${od.length>5?' ekmany':''}" data-k="${od.length&&!ch.length?'order':'ch'}">${secH(si,false)}${grid}${od.map(q=>ansLine(q.it,`<b>${q.lab}</b>`)).join('')}</div>`;}).join('');
 return `<div class="sheet cta en${GE}" data-r="${R}" data-id="${id}">${headT(c,T,R,GN,'a',rd)}<div class="sbody">${body}</div>${FTX(id+'|'+R+'|a',FL('解答用紙'))}</div>`;}
/* 問題用紙のページ分け：入らない .su から後ろを次の紙へ。続きの紙の頭は数学の裏と同じ .sh-cont */
function layCt(first){const pages=[first];let sh=first;
 /* 2026-12-10 12:02 川上さん「推奨で OK」（質問A ア）：英語 章まとめ「be動詞と一般動詞 ①〜③」A教室の解答解説は 22 ページいる。前は 20 ページで止めていたので、32〜34 番が紙の外に出て刷られていなかった＝上限を 80 に */
 for(let guard=0;guard<80;guard++){const b=sh.querySelector('.sbody');const lim=limOf(sh);const U=[...b.children];
  const k=U.findIndex(u=>u.offsetTop+u.offsetHeight-b.offsetTop>lim);if(k<0)break;
  /* .su がまるごと1ページより高いときは、その中の .sq ごとに分ける（区切りの頭は前の紙に残さない） */
  const nx=document.createElement('div');nx.className=first.className+' cont';const LAB=first.dataset.lab||'問題用紙';nx.dataset.r=first.dataset.r;nx.dataset.id=first.dataset.id;
  nx.innerHTML=`<div class="sh-cont">${first.dataset.call}　${LAB}（続き）</div><div class="sbody"></div>${FTC(first,false,'<div class="sh-ft">　</div>')}`;   /* 2026-12-09 下の行は1枚目の写し（左の字が入っている＝前の「　」と同じ1行の高さ）。2026-11-28 下の行は組んだあとに字が入る。空のままだと高さが0で、入る所を1行分（約4mm）多く見積もっていた */
  sh.after(nx);const nb=nx.querySelector('.sbody');
  if(k===0){/* 1つ目から入らない＝.sq で分ける */const u=U[0];const Q=[...u.querySelectorAll(':scope>.sq')];const j=Q.findIndex(q=>q.offsetTop+q.offsetHeight-b.offsetTop>lim);
   /* 2026-11-28 1つの小問（.sq）が1ページより高いとき（読解の解説など）は、その中の段で分けて続きのページへ送る。前は下が切れて紙に出なかった（中1① B-1・B-2・C-1 の 14番） */
   let cut=false;if(j===0&&Q[0]){const bt=b.getBoundingClientRect().top;
    /* 段の中を下へたどり、ページの下をこえる最初の段で分ける。分けた後ろは同じ入れ物の写しに入れて続きのページへ */
    const tail=el=>{const C=[...el.children].filter(c=>c.getBoundingClientRect().height>0);const ci=C.findIndex(c=>c.getBoundingClientRect().bottom-bt>lim);if(ci<0)return null;
     const D=C[ci];if(D.children.length>=1&&(D.tagName!=='TABLE'||D.offsetHeight>lim-40)&&D.getBoundingClientRect().top-bt<lim-40){const t=tail(D);if(t){const e2=el.cloneNode(false);e2.appendChild(t);C.slice(ci+1).forEach(c=>e2.appendChild(c));return e2;}}   /* こえる段の中でも分けられるなら中で分ける（ページを埋める）。子が1つだけの段（解説の箱 .wbx など）も中へたどる。表（table）は中で分けない（列の幅が変わって高さがずれ、見出しの行も消える）。ただし1ページより高い表だけは行で分ける */
     if(ci===0)return null;
     const e2=el.cloneNode(false);C.slice(ci).forEach(c=>e2.appendChild(c));return e2;};
    const q2=tail(Q[0]);if(q2){q2.classList.add('qcont');const u2=u.cloneNode(false);u2.appendChild(q2);Q.slice(1).forEach(x=>u2.appendChild(x));nb.appendChild(u2);U.slice(1).forEach(x=>nb.appendChild(x));cut=true;}}
   if(cut){}else if(j<=0){U.slice(1).forEach(x=>nb.appendChild(x));}else{const u2=u.cloneNode(false);Q.slice(j).forEach(q=>u2.appendChild(q));nb.appendChild(u2);U.slice(1).forEach(x=>nb.appendChild(x));}}
  else U.slice(k).forEach(x=>nb.appendChild(x));
  pages.push(nx);sh=nx;}
 const LAB0=first.dataset.lab||'問題用紙';pages.forEach((p,i)=>{const f=p.querySelector('.sh-ft');if(!f.classList.contains('kw-ft'))f.textContent=`${LAB0}　${i+1}／${pages.length}`;});   /* 2026-12-09 新しい形の下の行は ktWaku.fill が番号を入れる */
 /* テストは問題用紙・解答用紙とも新しい紙の表から（KWT_紙と印刷.md 2026-10-19 17:15）。奇数ページで終わったら白紙を1枚 */
 if(pages.length%2){const w=document.createElement('div');w.className='sheet blank en';w.innerHTML='<div class="sh-ft">（白紙）</div>';sh.after(w);}
 return pages.length;}

/* 2026-11-29 解答用紙があと少しで1枚に入らないとき（川上さん 20:01「ア」）：QR を入れると見出しが高くなり、40問の解答用紙が 7〜66px 入りきらず2枚になっていた（先生画面で数えて 37本のうち 14本）。
   並べかえの線の間（4px まで）・記号の枠の行の間（4px まで）・区切りの見出しの上（3px まで）を、足りない分だけ均等に詰める。詰めても入らないとき（スタート診断テスト＝60問）は何も変えず、下の layCa が2枚目へ送る */
function fitCa(sh){const b=sh.querySelector('.sbody');if(!b||!b.lastElementChild)return;const over=usedOf(sh)-limOf(sh);if(over<=0)return;
 const px=(e,p)=>parseFloat(getComputedStyle(e)[p])||0;const R=[];
 b.querySelectorAll('.eol').forEach(e=>{const m=px(e,'marginTop');if(m>4)R.push([e,'marginTop',m,Math.min(5,m-4)]);});
 b.querySelectorAll('.eag').forEach(g=>{const gp=px(g,'rowGap'),rows=new Set([...g.children].map(c=>c.offsetTop)).size;if(rows>1&&gp>4)R.push([g,'rowGap',gp,gp-4,rows-1]);});
 b.querySelectorAll('.sh-sec').forEach(s=>{const m=px(s,'marginTop');if(m>3)R.push([s,'marginTop',m,m-3]);});
 const cap=R.reduce((s,r)=>s+r[3]*(r[4]||1),0);if(cap<over+1)return;const f=(over+1)/cap;
 R.forEach(r=>{r[0].style[r[1]]=(r[2]-r[3]*f)+'px';});}
/* 解答用紙が1枚に入らないとき（2026-11-24 スタート診断＝60問・並べかえ13問）：入らない区切りから後ろを2枚目へ。2枚目の頭は「解答用紙（続き）」。1枚に入る今までの解答用紙は何も変わらない。2026-11-29 まとめテストの紙（eiken_mt\ekmt_paper.js）から持ってきた */
function layCa(first){const b0=first.querySelector('.sbody');if(!b0)return 1;const pages=[first];let sh=first;
 for(let guard=0;guard<6;guard++){const b=sh.querySelector('.sbody');const lim=limOf(sh);const U=[...b.children];
  const k=U.findIndex(u=>u.offsetTop+u.offsetHeight-b.offsetTop>lim);if(k<=0)break;
  const nx=document.createElement('div');nx.className='sheet cta en cont';nx.dataset.r=first.dataset.r;nx.dataset.id=first.dataset.id;
  const tt=(first.querySelector('.sh-tt')||{}).textContent||'';
  nx.innerHTML=`<div class="sh-cont">${tt}　解答用紙（続き）</div><div class="sbody"></div>${FTC(first,true,'<div class="sh-ft"></div>')}`;
  sh.after(nx);const nb=nx.querySelector('.sbody');U.slice(k).forEach(x=>nb.appendChild(x));pages.push(nx);sh=nx;}
 if(pages.length>1){const L0=first.querySelector('.sh-ft.kw-ft .kw-l');pages.forEach((p,i)=>{const f=p.querySelector('.sh-ft');if(f.classList.contains('kw-ft')){const l=f.querySelector('.kw-l');if(l&&L0)l.textContent=L0.textContent;}else f.textContent=`解答用紙　${i+1}／${pages.length}`;});}   /* 2026-12-09 */
 return pages.length;}
/* 2026-12-20 17:45 川上さん W ア（17:42「最後のページに解き直しとか類題解くスペース用意してあげてもいい。空いてるんだったら。ちょこっとだけ」）：
   問題用紙に書く形（kind 'w'）の最後のページの下が 60mm 以上空いていたら、罫線の欄「解き直し・類題」を置く。空いていなければ置かない（ページは増やさない） */
function addRedo(first){let sh=first;while(sh.nextElementSibling&&sh.nextElementSibling.classList.contains('cont'))sh=sh.nextElementSibling;
 const b=sh.querySelector('.sbody');if(!b)return;const px=96/25.4,rem=limOf(sh)-usedOf(sh);if(rem<60*px)return;
 const n=Math.min(6,Math.floor((rem-14*px)/(8*px)));if(n<3)return;   /* 「ちょこっとだけ」＝多くて6行（約50mm） */const d=document.createElement('div');d.className='rdo';
 d.innerHTML=`<div class="rdo-h">解き直し・類題<small>（書ききれなければノートに）</small></div>`+'<div class="rdo-l"></div>'.repeat(n);b.appendChild(d);}
function layoutEn(root){try{if(PP.FIT)PP.FIT(root);}catch(eF){}root.querySelectorAll('.sheet.sf.en.gge').forEach(layRoundG);fitCh(root);root.querySelectorAll('.sheet.ctq.en:not(.cont)').forEach(layCt);root.querySelectorAll('.sheet.ctw.en:not(.cont)').forEach(addRedo);root.querySelectorAll('.sheet.cta.en:not(.cont)').forEach(fitCa);root.querySelectorAll('.sheet.cta.en:not(.cont)').forEach(layCa);
 root.querySelectorAll('.sheet.cta.en').forEach(sh=>{const b=sh.querySelector('.sbody');const U=[...b.children];const free=limOf(sh)-usedOf(sh);if(free>0&&U.length){const g=Math.min(free/U.length,6*3.78);U.forEach(u=>u.style.marginBottom=g+'px');}});}

const CSS_EN=`
/* 2026-12-21 22:34 川上さん「イラストがでかすぎ…紙はでかすぎる」：問題データの高さ 240px（≒63mm）を、紙ではここ1か所で 32mm までにする（本番で測った：5級の診断 10→8枚・3級 8→6枚・4級 8枚のまま・はみ出し 0） */
.sheet .eimg img{max-height:32mm!important;max-width:60mm!important;width:auto!important;height:auto!important}
/* 4本線（teacher.html .pp-l4 と同じ部品・線は色でなく種類で分ける：上下＝細い実線／2本目＝点線／基線＝太い実線） */
.ggp .pp-l4{position:relative;display:inline-block;height:7mm;vertical-align:-2.1mm;border-top:0.25mm solid #444;border-bottom:0.25mm solid #444;margin:0.5mm 0}
.ggp .pp-l4:before{content:"";position:absolute;left:0;right:0;top:33%;border-top:0.3mm dotted #444}
.ggp .pp-l4:after{content:"";position:absolute;left:0;right:0;top:66%;border-top:0.6mm solid #000}
.ggp .pp-l4.blk{display:block;width:100%;vertical-align:baseline}
.ggp .sheet.en{font-size:12.5px}
.ggp .sheet.en .sq{padding:4px 0 5px}
.ggp .ggh{font-size:12px;margin:0 0 3px}
.ggp .sheet.en .qq{line-height:1.5}
.ggp .sheet.en .grh{border-bottom:0;padding-bottom:0}   /* 読解：本文と (1) のあいだに線を引かない */
.ggp .qx{display:flex;gap:5px;align-items:flex-start}.ggp .qsub{flex:none;line-height:1.6;min-width:7mm}.ggp .qc{flex:1;min-width:0}
.ggp .ejp{font-size:12.5px}
.ggp .een,.ggp .eut,.ggp .eqq{font-size:14px}
.ggp .een{margin-top:1px;line-height:2.1}
.ggp .eword{font-size:18px;font-weight:800;letter-spacing:.2px;display:inline-block;margin-left:2px}
.ggp .edlg{margin:2px 0}
.ggp .edl{display:flex;gap:6px;line-height:2.1}
.ggp .esp{flex:none;min-width:9mm;font-weight:700}
.ggp .eut{flex:1}
.ggp .ebl{white-space:nowrap}
.ggp .eqq{font-weight:600;margin:1px 0}
.ggp .ememo,.ggp .edtb{border-collapse:collapse;margin:3px 0 4px;font-size:13px}
.ggp .ememo th,.ggp .ememo td,.ggp .edtb td,.ggp .edtb th{border:1px solid #111;padding:2px 10px;text-align:left}
.ggp .ememo th{background:#f1f5f9;font-weight:700}
.ggp .edoc{border:1.5px solid #111;border-radius:4px;padding:4px 8px 6px;margin:3px 0 5px;display:inline-block;min-width:90mm}
.ggp .edoct{font-weight:800;font-size:14px;text-align:center;margin-bottom:2px}
.ggp .edoc .edtb{width:100%;margin:0}
.ggp .erd{margin:2px 0 4px}
/* 選択肢（chT・英検もぐるぐるも同じ部品）。列の数は --gc（fitCh が測って決める） */
.ggp .gch{display:grid;grid-template-columns:repeat(var(--gc,3),minmax(0,1fr));gap:1px 8px;margin:3px 0 1px;font-size:13.5px}
.ggp .gch>span{display:flex;gap:4px;white-space:nowrap;overflow:hidden;line-height:1.45;min-width:0}
.ggp .gch>span b{flex:none;font-weight:800}
.ggp .gch>span i{font-style:normal;white-space:nowrap}
.ggp .gch.c1>span,.ggp .gch.c1>span i{white-space:normal}
.ggp .etk{margin:4px 0 2px}
.ggp .etk span{border:1px solid #555;border-radius:1.5mm;padding:0 2.2mm;margin:0 1.6mm 0.8mm 0;display:inline-block;line-height:1.45;font-size:14px}
.ggp .eol{display:flex;align-items:flex-start;gap:2mm;margin:3px 0 1px}
.ggp .eol .pp-l4.blk{flex:1;width:auto}
.ggp .eoln{flex:none;font-size:12px;line-height:7mm;margin-top:0.5mm}
.ggp .epost{flex:none;font-size:15px;line-height:1;padding-top:2.1mm;margin-top:0.5mm;min-width:4mm}
.ggp .sq .an.wd{width:48mm}
.ggp .sh-ca{font-size:12px;margin-top:3px;line-height:1.35;display:flex;flex-wrap:wrap;gap:2px 10px;align-items:baseline}.ggp .sh-ca b{font-weight:700}.ggp .sh-ex .eex{font-family:inherit;font-weight:700}.ggp .sh-ex .eexj{font-size:11px;color:#4b5563;margin-left:3px}\n.ggp .sq .an.wd:before{content:"意味"}
.ggp .sheet.en .sq .an{height:11mm}
/* 章まとめテスト */
.ggp .sh-pt{font-size:11.5px;font-weight:700;margin:5px 0 0;white-space:nowrap}
.ggp .sheet.en .sh-qr{margin-right:30mm}/* 2026-12-09 17:29 川上さん「Bア」＋12-08 質問F：QR は角と端に置かない＝右の端から 40mm より内側（紙の右の余白 10mm＋30mm）。英語のぐるぐる（通常回・章まとめ）と英検のまとめテスト（.ekp に読みかえ）の紙に効く。数学の紙は gg_paper.js の .sh-h.gm .sh-qr */
.ggp .rdo{margin-top:6mm;border-top:.4mm solid #111;padding-top:2mm}.ggp .rdo-h{font-size:12px;font-weight:700}.ggp .rdo-h small{font-weight:400;margin-left:6px}.ggp .rdo-l{height:8mm;border-bottom:.25mm solid #999}/* 2026-12-20 W ア 解き直し・類題の欄 */
.ggp .eag{display:grid;grid-template-columns:repeat(6,1fr);gap:2.2mm 3mm;margin:3px 0 2px 2mm}
.ggp .eac{border:1.5px solid #111;border-radius:4px;height:12mm;position:relative}
.ggp .eac span{position:absolute;top:0;left:3px;font-size:10px;color:#334155}
.ggp .cta .eol{margin:4.2mm 0 0 2mm}.ggp .cta .su.ekmany .eol{margin-top:2.4mm}   /* 2026-11-14 英検のまとめテスト40問：並べかえが6問以上なら行の間を詰めて解答用紙を1枚に */.ggp .cta .eoln{min-width:11mm;font-size:12px}
.ggp .egr{display:flex;align-items:center;gap:3mm}.ggp .egr .eword{flex:none;width:34mm;font-size:16px}.ggp .egr .gch{flex:1;margin:0}
.ggp .sh-sec .ls-n{display:inline-flex;align-items:center;gap:1.5mm;font-size:11px;font-weight:700;margin-left:8px;color:#111}.ggp .sh-sec .ls-n .ls-mk{margin-top:0;align-self:center}.ggp .sh-sec small{font-weight:600;font-size:11px;margin-left:4px;color:#334155}
.ggp .sheet.blank{display:flex}
`;
/* ぐるぐる英語（2026-11-17 作り直し・.gge の紙だけに効く。英検のまとめテストの紙は上の CSS_EN のまま） */
const CSS_GG=`
.ggp .sheet.gge{font-size:12.5px;line-height:1.42}
.ggp .gge .sq{padding:3px 0 4px;gap:7px}
.ggp .gge .sq .bd{min-width:0}
.ggp .gge .ggh{font-size:11.5px;margin:0 0 2px;color:#111;font-weight:600}
.ggp .gge .ejp{font-size:12.5px}
.ggp .gge .een,.ggp .gge .eut,.ggp .gge .eqq{font-size:13.5px}
.ggp .gge .een{line-height:1.6;margin-top:1px}
.ggp .gge .edl{line-height:1.6;gap:5px}
.ggp .gge .eqq{font-weight:600}
.ggp .gge .gq .eqq{display:inline}
.ggp .gge .gq .edoc+.eqq::before{content:'\\A';white-space:pre}
.ggp .gge .m2t{display:inline-block;margin-left:6px;border:1.3px solid #111;border-radius:4px;padding:0 4px;font-size:10.5px;font-weight:800;line-height:1.35;vertical-align:1px;white-space:nowrap}
.ggp .gge .sq .an{height:11mm;width:16mm}
.ggp .gge .an2{flex:none;display:flex;gap:1.2mm;align-self:center}
.ggp .gge .an2 .an{width:12.5mm;align-self:auto}
.ggp .gge .an2.op .an{width:14mm}
.ggp .gge .an2.op .an:before{content:none}
.ggp .gge .an2.op .ank{left:2px;top:1px;right:auto;bottom:auto;font-size:8.5px}
.ggp .gge .erd{display:flex;flex-wrap:wrap;gap:1mm 4mm;align-items:flex-start;margin:2px 0 1px}
.ggp .gge .erd>.edlg{flex:1 1 100%}
.ggp .gge .edoc{margin:2px 0 2px;padding:3px 8px 4px;max-width:100%}
.ggp .gge .edoc .een{line-height:1.5}
.ggp .gge .edtb td,.ggp .gge .edtb th{padding:1px 8px}
.ggp .gge .gst .qq{font-weight:600}
.ggp .gge .etk{margin:3px 0 1px}
.ggp .gge .etk span{font-size:13.5px;line-height:1.4}
.ggp .gge .eol{margin:3px 0 0}
.ggp .gge .sh-tt .kw{font-size:15px;font-weight:800;border:1.8px solid #111;border-radius:5px;padding:0 6px;margin-left:3mm;vertical-align:5px}
.ggp .gge .sh-sec small{font-weight:600;font-size:11px;margin-left:4px;color:#334155}
/* 1回の紙が表と裏に入らないときに1段ずつ詰める（layRoundG） */
.ggp .gge.z1 .sq{padding:2px 0 3px}.ggp .gge.z1 .een,.ggp .gge.z1 .edl{line-height:1.45}.ggp .gge.z1 .gch{font-size:13px}.ggp .gge.z1 .ggh{font-size:11px}
.ggp .gge.z2{font-size:12px}.ggp .gge.z2 .sq{padding:1px 0 2px}.ggp .gge.z2 .een,.ggp .gge.z2 .eut,.ggp .gge.z2 .eqq,.ggp .gge.z2 .etk span{font-size:13px}.ggp .gge.z2 .een,.ggp .gge.z2 .edl{line-height:1.4}.ggp .gge.z2 .gch{font-size:12.5px}.ggp .gge.z2 .ggh{font-size:11px}.ggp .gge.z2 .pp-l4{height:6.3mm}.ggp .gge.z2 .ejp{font-size:12px}
.ggp .gge.z3{font-size:11.5px}.ggp .gge.z3 .sq{padding:1px 0 1px}.ggp .gge.z3 .een,.ggp .gge.z3 .eut,.ggp .gge.z3 .eqq,.ggp .gge.z3 .etk span{font-size:12.5px}.ggp .gge.z3 .een,.ggp .gge.z3 .edl{line-height:1.35}.ggp .gge.z3 .gch{font-size:12px}.ggp .gge.z3 .ggh{font-size:10.5px}.ggp .gge.z3 .pp-l4{height:6.3mm}.ggp .gge.z3 .ejp{font-size:11.5px}.ggp .gge.z3 .sq .an{height:10mm}
.ggp .gge.z4 .sq{padding:0}.ggp .gge.z4 .erd{margin:1px 0 0}.ggp .gge.z4 .edoc{margin:1px 0 1px}.ggp .gge.z4 .etk{margin:2px 0 0}.ggp .gge.z4 .eol{margin:2px 0 0}.ggp .gge.z4 .gch{margin:2px 0 0}
/* 章まとめテストの解答用紙：2つ選ぶ問題は枠2つ分の幅で、真ん中に点線 */
.ggp .gge .eac.m2{grid-column:span 2}
.ggp .gge .eac.m2 i{position:absolute;left:50%;top:3.5mm;bottom:1mm;border-left:1px dashed #64748b}
.ggp .gge.cta .su{margin-top:1mm}
.ggp .gge.cta .eol{margin:4.6mm 0 0 2mm}
.ggp .gge.cta .eag{grid-template-columns:repeat(8,1fr);gap:2.2mm 2.5mm}
/* 解答解説 */
.ggp .gga .xa .sq{padding:3px 0 4px}
.ggp .gga .xh{font-size:13px;margin:0 0 1px;line-height:1.5}
.ggp .gga .ak{display:inline-block;min-width:8mm;border:1.5px solid #111;border-radius:4px;text-align:center;font-size:14px;margin-right:6px;padding:0 4px}
.ggp .gga .ae{font-size:14px;font-weight:700}
.ggp .gga .aalt{font-size:11px;color:#334155}
.ggp .gga .wl,.ggp .gga .wx,.ggp .gga .wu{font-size:11.5px;line-height:1.5}
.ggp .gga .wu{font-weight:600}
.ggp .gga .wx{color:#334155;padding-left:1em;text-indent:-1em}
.ggp .gga .wx b{font-weight:700;margin-right:4px}
.ggp .gga .xaf{font-size:11px;border:1px solid #cbd5e1;border-radius:4px;padding:2px 6px;margin:2px 0 3px}
.ggp .gga .xaf .eafh{font-weight:700;font-size:10.5px}
.ggp .gga .xaf .edl{line-height:1.4;font-size:11px}
.ggp .gga .xaf small{color:#475569;font-size:10px}
.ggp .gga .xr{margin:3px 0 4px}
`;
/* 英検・かけはしのまとめテスト（先生画面の ekMtPrint_ が紙の箱に .ekmt-p を付ける）：下の行（ページの数）の位置は紙の下から 6mm（2026-11-21 に決めた割り付け。ぐるぐるは 9mm） */
const CSS_EK=`
.ggp.ekmt-p .sh-ft{bottom:6mm}
`;
PP.cssEn=CSS_EN+CSS_GG+CSS_EK;PP.roundEn=roundEn;PP.ctEn=ctEn;PP.ansEn=ansEn;PP.layoutEn=layoutEn;PP.fitChEn=fitCh;
})(typeof window!=='undefined'?window:globalThis);
