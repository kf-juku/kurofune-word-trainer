/* 2026-12-04 修正メモ箱 n50mg 質問X ア：見直しの画面へ移るボタン＝［答えの一覧］（帯2つが同じ字を使う＝ここ1か所） */
/* 2026-12-25 解説の［立体を動かす］：解説の行の印「@立体:種類|立体（／で並べる）|選んでおくもの」を札（<kt-rt>）にする。左に立体の小さい絵。
   札が画面に見えたら（シールの下に隠れている間は待つ）、1回だけ：青く2回光る（.gwpl＝kyotsu/mada.js）＋指の絵が立体を左右に回す。動きを減らす設定の端末では動かさない。
   絵も中身も kyotsu/rittai.js（ktRittai）。札が見えるまで読まない。押すと全画面で開く。紙には出さない（GG_PAPER_CSS） */
function ktRtBtn_(t){return '<kt-rt class="ktrt" data-rt="'+String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'"></kt-rt>';}
var ktRtP_=null,ktRtSeen_={};
function ktRtLoad_(){if(window.ktRittai)return Promise.resolve();if(!ktRtP_)ktRtP_=new Promise(function(ok,ng){var sc=document.createElement('script');sc.src='kyotsu/rittai.js?v='+(window.KYOTSU_V||'');sc.onload=function(){ok();};sc.onerror=function(){sc.remove();ktRtP_=null;ng();};document.head.appendChild(sc);});return ktRtP_;}
try{if(!customElements.get('kt-rt'))customElements.define('kt-rt',class extends HTMLElement{
 connectedCallback(){var me=this;if(me.__on)return;me.__on=1;var P=String(me.dataset.rt||'').split('|'),L=P[1]?P[1].split('／'):null;
  me.innerHTML='<button type="button"><canvas aria-hidden="true"></canvas><span class="t"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4l6 3.2v6.6L12 17l-6-3.2V7.2zM6 7.2l6 3.2 6-3.2M12 10.4V17"/><path d="M3 17.5c2 2.6 5 3.8 9 3.8s7-1.2 9-3.8M21 21v-3.5h-3.5"/></svg><b>立体を<wbr>動かす</b></span></button>';
  var b=me.firstChild,t=b.querySelector('b'),pl=null;
  b.onclick=function(){t.textContent='読み込み中…';ktRtLoad_().then(function(){t.innerHTML='立体を<wbr>動かす';window.ktRittai.open(P[0],L,P[2]||'');},function(){t.textContent='開けませんでした。もう一度押してください';});};
  if(!window.IntersectionObserver)return;
  var io=me.__io=new IntersectionObserver(function(E){if(!E[E.length-1].isIntersecting)return;io.disconnect();ktRtLoad_().then(function(){
    pl=L?window.ktRittai.thumb(b.querySelector('canvas'),P[0],L[0],P[2]||''):null;if(!pl)return;pl(null);
    if(ktRtSeen_[me.dataset.rt]||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches))return;
    var vis=function(){var r=b.getBoundingClientRect(),y=r.top+r.height/2;if(y<0||y>innerHeight)return false;var e=me.getRootNode().elementFromPoint(r.left+r.width/2,y);return !!e&&me.contains(e);},n=0;
    (function w(){if(!me.isConnected)return;if(!vis()){n=0;setTimeout(w,250);return;}if(++n<2){setTimeout(w,250);return;}
     ktRtSeen_[me.dataset.rt]=1;b.classList.add('gwpl');var t0=0,ms=P[0]==='回転体'?3600:2200;requestAnimationFrame(function f(x){t0=t0||x;var p=(x-t0)/ms;if(!me.isConnected)return;if(p>=1){pl(null);b.classList.remove('gwpl');return;}pl(p);requestAnimationFrame(f);});})();},function(){});},{threshold:0.6});io.observe(me);}
 disconnectedCallback(){if(this.__io)this.__io.disconnect();this.__on=0;}});}catch(e){}
/* 2026-12-28 解説の中の動く図（質問HB ア・川上さん 12-27 20:08）：解説の行の印「@動く図:…」を <kt-ug> にする。中身は kyotsu/ugoku.js（ktUgoku）。
   近くまで来たときに初めて読む。紙には出さない（GG_PAPER_CSS）。閉じる・描き直すと、動きは止まる */
function ktUgHtml_(t){return '<kt-ug class="ktug" data-ug="'+String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/>/g,'&gt;')+'"></kt-ug>';}
var ktUgP_=null;
function ktUgLoad_(){if(window.ktUgoku)return Promise.resolve();if(!ktUgP_)ktUgP_=new Promise(function(ok,ng){var sc=document.createElement('script');sc.src='kyotsu/ugoku.js?v='+(window.KYOTSU_V||'');sc.onload=function(){ok();};sc.onerror=function(){sc.remove();ktUgP_=null;ng();};document.head.appendChild(sc);});return ktUgP_;}
try{if(!customElements.get('kt-ug'))customElements.define('kt-ug',class extends HTMLElement{
 connectedCallback(){var me=this;if(me.__on)return;me.__on=1;
  var go=function(){ktUgLoad_().then(function(){if(!me.isConnected||me.__ug)return;me.__ug=window.ktUgoku.mount(me,me.dataset.ug);me.classList.add('on');},function(){me.innerHTML='<button type="button" class="ktugng">動く図を読み込めませんでした。もう一度押してください</button>';me.firstChild.onclick=function(e){e.stopPropagation();me.innerHTML='';go();};});};
  if(me.__ug)return;if(!window.IntersectionObserver){go();return;}
  var io=me.__io=new IntersectionObserver(function(E){if(!E[E.length-1].isIntersecting)return;io.disconnect();go();},{rootMargin:'300px 0px'});io.observe(me);}
 disconnectedCallback(){if(this.__io)this.__io.disconnect();if(this.__ug&&this.__ug.stop)this.__ug.stop();this.__on=0;}});}catch(e){}
var __RV_LAB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 5.5l1.5 1.5l2.5 -2.5"/><path d="M3.5 11.5l1.5 1.5l2.5 -2.5"/><path d="M3.5 17.5l1.5 1.5l2.5 -2.5"/><path d="M11 6h9"/><path d="M11 12h9"/><path d="M11 18h9"/></svg>答えの一覧';
/* kyotsu/toku_app.js：解く画面の部品（ぐるぐる・章まとめテスト・英検とかけはしのまとめテスト・スタート診断テスト）。
   2026-11-29 共通部品化 段3：guru/gg_app.js（md5 a18072d1）と1字同じものから始めた。これからはこのファイルを手で直す（ws_app.js からの生成 gg_build.py は使わない）。
   まとめテストにだけあった物（放送の @ミリ秒・スタート診断テスト・答えの英文の音）は opt.ekmt・TEST.diag で動く。入口＝tokuMount(root,D,opt)（ggMount も同じ）。 */
/* gg_app.js：ぐるぐる（数学）の生徒の画面。tools\gg_build.py が ws\ws_app.js（md5 6763da8ab5e7a4a8501d2917477682c6）から作った。手で直さない（直すときは gg_build.py を直して作り直す）。
   使い方：ggMount(root, D, opt)。ws_app.js の wsMount と同じ形（D＝{UNIT_TITLE, PATS, TEST, POOL, BACKN}・opt.guru＝ぐるぐるの回・opt.book＝本の名前）。
   ↓ここから下は元の ws_app.js の頭の説明
   ws_app.js：単元ワークシート（数学）の生徒の画面。自動で作る（mkapp.py・元＝ジョブス用\道具\20261016_単元ワークシート中2数学\mock\m.html）。手で直さない
   使い方：wsMount(root, D, opt)。D＝{UNIT_TITLE, PATS, REVIEW, TEST, POOL}（図の印は MathFig.data で描いたあとのもの）。
   画面は root の Shadow DOM に描く。KaTeX（katex.min.js・auto-render）は先に読んでおく。 */
(function(){
/*KT-MDA:ここから（正＝kyotsu/mada.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
/* kyotsu/mada.js：まだの所へ連れていく部品（2026-12-21 23:33 川上さん D「はい」・23:05「次に進めないときに、まだ答えてないやつあるよってアラートが出たり、シール剥がせてないやつあるよって分かる仕組みがあったと思うんだけど、なんでこれには入ってないの？共通部品化してないのかな」）。
   直すのはここだけ → 道具 gyo_kumikomu.py（印 KT-MDA）。入れ先＝kyotsu/toku_app.js（ぐるぐるのシール・作図の案内）・tango/tango_app.js（単語テストの答えていない問題）。
   前は toku_app.js の __gWrTip と WS_CSS の .gwtip にだけあった（2026-12-11 18:34 川上さん「あ」・見本＝モック\20261211_シールの案内\）。
   ktMada.css：案内の吹き出し（.gwtip）と光らせる動き（.gwpl・2回）
   ktMada.go(to,mark,text,after)：to まで動かす → after（無ければ to）のすぐ下に text を 2 秒出す → mark を 2 回光らせる */
var ktMada={css:".gwtip{position:relative;margin:10px auto 2px;width:max-content;max-width:100%;background:var(--tk-ink,#1a2535);color:var(--tk-surface,#fff);font-size:13px;font-weight:700;padding:7px 12px;border-radius:10px}.gwtip:after{content:'';position:absolute;left:50%;top:-7px;margin-left:-7px;border:7px solid transparent;border-top:0;border-bottom-color:var(--tk-ink,#1a2535)}@keyframes gwpl{0%,100%{box-shadow:0 0 0 0 rgba(59,130,246,0)/*iro:予備*/}50%{box-shadow:0 0 0 6px rgba(59,130,246,.45)/*iro:予備*/}}.gwpl{animation:gwpl .5s ease-in-out 2}",
 go:function(to,mark,text,after){try{try{to.scrollIntoView({behavior:'smooth',block:'center'});}catch(e0){}var r=to.getRootNode?to.getRootNode():document;(r.querySelectorAll?r:document).querySelectorAll('.gwtip').forEach(function(x){x.remove();});
  var t=document.createElement('div');t.className='gwtip';t.textContent=text;(after||to).insertAdjacentElement('afterend',t);
  if(mark){mark.classList.remove('gwpl');void mark.offsetWidth;mark.classList.add('gwpl');}setTimeout(function(){t.remove();if(mark)mark.classList.remove('gwpl');},2000);}catch(e){}}};
/*KT-MDA:ここまで*/
/*KT-GYO:ここから（正＝kyotsu/saiten_gyo.js。ここを手で直さない。直すのは saiten_gyo.js → 道具 gyo_kumikomu.py）*/
/* クロトレの共通部品：採点後の「1問の行」（○×・番号・問題・あなたの答え・答えと解説のシール）。2026-11-29 共通部品化 段2 の1つ目。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用\道具\共通部品化\gyo_kumikomu.py で index.html と kyotsu\toku_app.js の印の間に入れる（1字でもちがえば dodai_tenken.py が止める）。
   使う所＝本体（単元別・確認テストの採点後 teachRender_）／解く画面の部品（まとめテスト・章まとめテスト・スタート診断テスト __wrTRow、ぐるぐるの類題 __gRWrRow、練習 wresHtml）。
   見本＝モック\20261030_モック_採点ページの統一.html。決まり＝ジョブス用\仕様書\共通部品_kyotsu_作りと決まり.md「採点後の1問の行」。
   色は入れ物が決める：--wr-sf（面）--wr-line（線）--wr-ink（文字）--wr-sub（うすい文字）--wr-ok --wr-ng --wr-chip --wr-stk1 --wr-stk2 --wr-stki --wr-ac --wr-acbg（音を聞くボタン）。入れ物には class に wres か kg-host を付ける。
   row(o)：o.ok 正解か／o.no 番号／o.body 問題の中身の HTML／o.you あなたの答えを箱で出すときの HTML（出さないときは null）／o.ans シールの下の中身の HTML（正解・解説）／o.stk シールの HTML（書かなければ「タップしてはがす」）／o.peel 最初からはがしておく／o.attr 行に付ける属性
   chs(list,me,o)：選んだ答えに印を付けた選択肢の並び。list＝HTML の配列、me＝選んだ番号（無ければ -1。配列でもよい）。
     o（書かなくてよい）：o.lab 頭の記号（'kana'＝ア・イ／'num'＝1・2／配列／無し。解いたときの画面と同じにする）・o.w 長さを数える元の文字（書かなければ list のタグを外して数える）・o.col 並べ方を決め打ち（true＝1行に1つ）・o.head(k) 選択肢の頭に置く HTML（返事ごとの音のボタン）・o.pre 並びの頭に置く HTML。o に文字を渡すと o.pre と同じ（前の書き方）。
     並べ方（2026-11-30 川上さん 質問V・W）：いちばん長い選択肢が半角20字（全角10字）以上なら1行に1つ（.col）。短ければ横に並べる。印の形（わく・×か○・「あなた」）は同じ。数字の出どころ＝changelog 2026-11-30 01:52・01:56。
   long(list)：1行に1つにする長さか（解く画面の部品が自分で並びを組む所で使う）
   psg(title,lines,o)：読解の本文（題・英文・訳）。同じ本文の最初の小問の上に1回だけ置く。lines＝[{en:HTML,ja:HTML}]。o.label＝見出しの字（書かなければ「本文」）
   loc(lines,o)：答えのある文と訳。シールの下（o.ans の中）に置く＝はがす前は見えない。o.label＝見出しの字（書かなければ「答えのある文」） */
(function(){
  if(window.ktGyo&&window.ktGyo.v==='20261208a')return;
  var S=':is(.wres,.kg-host) ';
  var CSS=[
   '.wr-q{background:var(--wr-sf);border:1px solid var(--wr-line);border-radius:16px;padding:12px 14px;margin-bottom:10px;overflow:hidden;line-height:1.6}',
   '.wr-fl .wr-q{margin-top:10px}',
   '.wr-qh{display:flex;gap:8px;align-items:flex-start}',
   '.wr-mk{font-weight:800;font-size:18px;line-height:1.3;width:18px;flex:none}',
   '.wr-mk.ng{color:var(--wr-ng)}',
   '.wr-mk.ok{color:var(--wr-ok)}',
   ".wr-no{border:1.5px solid var(--wr-ink);border-radius:4px;font-family:Manrope,'Noto Sans JP',sans-serif;font-variant-numeric:tabular-nums;font-weight:800;font-size:13px;padding:0 6px;flex:none;line-height:1.5}",
   '.wr-no.sub{border:0;padding:0 1px;font-weight:700;font-size:15px;line-height:1.6;font-family:inherit}',   /* 2026-12-08 修正メモ箱 3v89 川上さん：大問の□2 の下の小問 (2) まで□で囲むと、□2 なのか (2) なのか分からない＝小問の番号は枠なし */
   '.wr-qb{flex:1;min-width:0;overflow-x:auto;padding:3px;margin:-3px;box-sizing:content-box}',   /* 3px＝選んだ答えの赤いわく（外に2px）が切れないように */
   '.wr-gq{margin-top:4px}',
   '.wr-sq{font-size:14px;font-weight:700;margin-top:6px}',
   '.wr-chs{display:flex;flex-wrap:wrap;gap:12px 6px;margin-top:10px}',
   '.wr-chs>span{background:var(--wr-chip);border-radius:8px;padding:3px 9px;font-size:13.5px;line-height:1.7}',
   '.wr-chs>span.me{outline:2px solid var(--wr-ng);color:var(--wr-ng);font-weight:700;position:relative;padding-left:20px}',
   ".wr-chs>span.me::before{content:'×';position:absolute;left:6px;top:50%;transform:translateY(-52%);font-weight:800}",
   ".wr-chs>span.me::after{content:'あなた';position:static;display:inline-block;margin-left:8px;vertical-align:middle;white-space:nowrap;background:var(--wr-sf);color:var(--wr-ng);font-size:9.5px;font-weight:800;padding:0 4px;border-radius:4px;line-height:1.4;border:1px solid var(--wr-ng)}",
   '.wr-okq .wr-chs>span.me{outline-color:var(--wr-ok);color:var(--wr-ok)}',
   ".wr-okq .wr-chs>span.me::before{content:'○'}",
   /* 2026-12-11 川上さん（iPad の写真）「2つ選びなさいの問題で、片方だけ合っていても両方赤でバツ」：2つ選ぶ問題でまちがえた行のうち、合っていた方の選択肢は緑と○（hit） */
   '.wr-chs>span.me.hit{outline-color:var(--wr-ok);color:var(--wr-ok)}',
   ".wr-chs>span.me.hit::before{content:'○'}",
   '.wr-chs>span.me.hit::after{color:var(--wr-ok);border-color:var(--wr-ok)}',
   '.wr-okq .wr-chs>span.me::after{color:var(--wr-ok);border-color:var(--wr-ok)}',
   '.wr-chs.col{flex-direction:column;flex-wrap:nowrap;gap:6px;align-items:stretch}',   /* 長い選択肢＝1行に1つ（2026-11-30） */
   '.wr-chs.col>span{padding:5px 10px}',
   '.wr-chs.col>span.me{padding-left:26px}',
   '.wr-chs.col>span.me::before{left:9px}',
   '.wr-chs .lb{font-style:normal;font-weight:700;color:var(--wr-sub);margin-right:8px}',
   '.wr-chs>span.me .lb{color:inherit;margin-left:4px}',
   '.wr-chs>span>.wr-au{margin:0 8px 0 0;padding:1px 7px;font-size:12px;vertical-align:middle}',
   '.wr-psg{border:1px solid var(--wr-line);border-radius:14px;padding:10px 14px;margin:0 0 10px;background:var(--wr-sf);line-height:1.6}',   /* 読解の本文（2026-11-30） */
   '.wr-fl .wr-psg{margin-top:10px}',
   '.wr-psg-t{font-size:12px;font-weight:700;color:var(--wr-sub);margin-bottom:4px}',
   '.wr-psg-l{font-size:15.5px;margin-top:4px}',
   '.wr-psg-l small,.wr-loc small{display:block;font-size:12px;color:var(--wr-sub);font-weight:400;line-height:1.5}',
   '.wr-loc{margin:6px 0;padding:4px 10px;border-left:3px solid var(--wr-lcline,rgba(250,204,21,.9)/*iro:予備*/);font-size:15px}',   /* 答えのある文（シールの下） */
   '.wr-loc b.wr-loc-t{display:block;font-size:11px;color:var(--wr-sub);font-weight:700}',
   '.wr-loc mark{background:linear-gradient(transparent 60%,var(--wr-lcmk,rgba(250,204,21,.55)/*iro:予備*/) 60%);color:inherit;font-weight:700}',
   '.wr-you{margin-top:8px;border:2px solid var(--wr-ng);border-radius:10px;padding:6px 10px;color:var(--wr-ng);font-weight:700;font-size:14px}',
   '.wr-you b{font-size:11px;margin-right:6px}',
   '.wr-ansb{display:block;margin-top:10px;border-top:1px dashed var(--wr-line);padding-top:8px}',
   '.wr-ansb .wr-hid{padding:6px 2px;min-height:44px}',
   '.wr-a{font-weight:800;font-size:15px}',
   '.wr-a small{color:var(--wr-sub);font-weight:700;margin-right:6px}',
   '.wr-x{font-size:13.5px;margin-top:4px;overflow-x:auto}',
   '.wr-au{display:inline-flex;align-items:center;gap:4px;border:1.5px solid var(--wr-ac);color:var(--wr-ac);background:var(--wr-acbg);border-radius:999px;padding:3px 12px;font-weight:700;font-size:13px;font-family:inherit;cursor:pointer;margin:4px 0}',   /* 行の中の「音を聞く」の小さいボタン（2026-11-29） */
   '.wr-hid{position:relative;cursor:pointer}',
   '.wr-stk{position:absolute;inset:-2px;border-radius:10px;background:repeating-linear-gradient(135deg,var(--wr-stk1) 0 10px,var(--wr-stk2) 10px 20px);display:flex;align-items:center;justify-content:center;gap:4px;color:var(--wr-stki);font-size:12px;font-weight:700;transform-origin:100% 0;transition:transform .35s ease,opacity .35s ease;box-shadow:0 1px 3px rgba(0,0,0,.12)/*iro:影*/;z-index:1}',
   '.wr-stk svg{width:15px;height:15px}',
   '.wr-kai{margin:8px 0 0;animation:wrKaiIn .18s ease}',   /* 答えた直後の解説の箱（2026-12-01 番号5 質問BP ア）。外側は1問の行と同じ。中の解説の描き方は変えない */
   '.wr-kh{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}',
   '.wr-kh>.wr-mk{width:auto}',
   '.wr-kh>.wr-a{flex:1;min-width:0}',
   '.wr-rd{font-size:13px;color:var(--wr-sub);font-weight:400;margin-left:4px}',
   '.wr-kx{margin-top:8px;border-top:1px dashed var(--wr-line);padding-top:4px}',
   '.wr-knt{margin-top:8px;font-size:13.5px;font-weight:700;color:var(--wr-ng)}',
   '.wr-hid.peel>.wr-stk{transform:rotate(-14deg) translate(30%,-60%);opacity:0;pointer-events:none}',
   /* 2026-12-17 川上さん 11:12「ア」：はがしていないシールの下の中身は画面に出さない（lz・高さは min-height で今と同じに保つ）。iPad (35)・iOS 16 で、指で触るたびに Safari が画面に出ている部品を全部計算し直し、1 回 0.3〜0.6 秒止まっていた（シールの下の部品が画面の 74%）。はがすと（peel）出る */
   '.wr-hid.lz:not(.peel)>:not(.wr-stk){display:none!important}',
   /* 2026-12-17 川上さん 11:25「ア」：画面の外（上下に 1 画面分より遠く）の問題は、高さを保ったまま中身を外す（vz）。lz だけでは iPad の止まりが 2 割しか減らなかった（0.93→0.74〜0.80 秒） */
   '.wr-q.vz-off>*{display:none!important}',
   /* 先生に見せよう（2026-12-04 質問Z ア：3か所の作りを1つに。丸は黒＝青は「進む」の色なので使わない 質問Y ア） */
   '.wr-teach{display:flex;gap:12px;align-items:flex-start;border:1.5px solid var(--wr-ink);border-radius:14px;padding:12px;margin-top:14px;background:var(--wr-sf);text-align:left}',
   '.wr-ic{width:38px;height:38px;border-radius:50%;background:var(--wr-ink);color:var(--wr-sf);display:flex;align-items:center;justify-content:center;flex:none}',
   '.wr-ic svg{width:22px;height:22px}',
   '.wr-tt{font-weight:800;font-size:18px;color:var(--wr-ink)}',
   '.wr-ts{font-size:13px;color:var(--wr-sub)}',
   '.wr-cnt{font-size:13.5px;margin-top:4px;color:var(--wr-ink)}',
   ".wr-cnt b{font-family:Manrope,'Noto Sans JP',sans-serif;font-size:15px}",
   /* ［書く］の印＝ノート・紙に書く指示の頭に付ける（2026-12-04 質問Y ア） */
   '.kt-kaku{display:inline-flex;align-items:center;gap:3px;vertical-align:middle;margin-right:6px;padding:2px 8px 2px 6px;border-radius:6px;background:var(--wr-kk,#854f0b/*iro:演出*/);color:var(--wr-kkon,#fff/*iro:演出*/);font-size:12px;font-weight:800;line-height:1.5;white-space:nowrap}',
   '.kt-kaku svg{width:14px;height:14px}',
   '.kt-kakuw{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
   ".kt-kakuw span{border:1px solid var(--wr-line);background:var(--wr-sf);border-radius:6px;padding:1px 9px;font-family:Manrope,'Noto Sans JP',sans-serif;font-weight:700;font-size:16px;color:var(--wr-ink)}"
   ,'.wr-rp{float:right;margin:0 0 4px 8px;display:inline-flex;align-items:center;gap:3px;font:inherit;font-size:11px;font-weight:700;color:var(--wr-sub);border:1px solid color-mix(in srgb,var(--wr-sub) 40%,transparent);border-radius:14px;padding:3px 8px;background:transparent;cursor:pointer;line-height:1.2}'
  ].map(function(r){return S+r;}).join('\n')
   +'\n@keyframes wrKaiIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}'
   +'\n@media (max-width:640px){'+S+'.wr-qh{flex-wrap:wrap;row-gap:6px}'+S+'.wr-qb{flex-basis:calc(100% - 6px)}}';
  var HAND='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13v-8.5a1.5 1.5 0 0 1 3 0v7.5"/><path d="M11 11.5v-2a1.5 1.5 0 0 1 3 0v2.5"/><path d="M14 10.5a1.5 1.5 0 0 1 3 0v1.5"/><path d="M17 11.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7l-.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47"/></svg>';
  var STK='<span class="wr-stk">'+HAND+'タップしてはがす</span>';   /* 答えと解説をかくすシール */
  /* lz(root)：root の中の、はがしていないシールの今の高さを min-height に写し、中身を画面から外す（.lz）。中身は DOM に残す＝数式・色・なぞりの処理はそのまま。
     描いて数式を組んだあとに1回呼ぶ（toku_app.js の __wrTBind・wresShow）。読む→書くの順にまとめて、並べ直しを1回にする（2026-12-17） */
  function lz(root){try{var hs=[].slice.call(root.querySelectorAll('.wr-hid:not(.peel):not(.lz)'));var hh=hs.map(function(h){return h.offsetHeight;});hs.forEach(function(h,i){if(hh[i]>0)h.style.minHeight=hh[i]+'px';h.classList.add('lz');});}catch(e){}}
  /* vz(root)：root の中の問題（.wr-q）を見張り、画面から上下に 1 画面分より遠いものは、今の高さを min-height に写して中身を外す（.vz-off）。近づいたら戻す。
     高さ 0（たたんだ一覧の中など）のものは外さない。描き直すたびに呼ぶ（前の見張りは止める）。IntersectionObserver が無い端末では何もしない（2026-12-17） */
  function vz(root){try{if(root.__vzIO){root.__vzIO.disconnect();root.__vzIO=null;}if(typeof IntersectionObserver==='undefined')return;
    var io=new IntersectionObserver(function(es){var off=[],on=[];es.forEach(function(e){var q=e.target;if(e.isIntersecting){if(q.classList.contains('vz-off'))on.push(q);}else if(!q.classList.contains('vz-off'))off.push(q);});
      on.forEach(function(q){q.classList.remove('vz-off');q.style.minHeight=q.__vzMh||'';q.style.boxSizing=q.__vzBs||'';});
      var hh=off.map(function(q){return q.getBoundingClientRect().height;});
      off.forEach(function(q,i){if(!(hh[i]>0))return;q.__vzMh=q.style.minHeight;q.__vzBs=q.style.boxSizing;q.style.boxSizing='border-box';q.style.minHeight=hh[i]+'px';q.classList.add('vz-off');});},{rootMargin:'100% 0px 100% 0px'});
    root.__vzIO=io;[].forEach.call(root.querySelectorAll('.wr-q'),function(q){io.observe(q);});}catch(e){}}
  /* 2026-12-22 03:12 川上さん決定（知らせるボタン 決まり2）：採点のあとの各問題の右上に［⚠ おかしい所を知らせる］。押すと kyotsu/shiraseru.js の window.ktRpRow（生徒アプリの中だけ。先生画面のプレビューなど ktRpRow が無い所では出さない） */
  function RPB(){try{return (typeof window!=='undefined'&&window.ktRpRow)?'<button type="button" class="wr-rp" onclick="ktRpRow(this)"><i class="ti ti-alert-triangle"></i><span>おかしい<ruby>所<rt class="uf">ところ</rt></ruby>を<ruby>知<rt class="uf">し</rt></ruby>らせる</span></button>':'';}catch(e){return '';}}
  function row(o){
    return '<div class="wr-q'+(o.ok?' wr-okq':'')+'"'+(o.attr?' '+o.attr:'')+'><div class="wr-qh">'+(o.ok?'<span class="wr-mk ok">○</span>':'<span class="wr-mk ng">×</span>')+'<span class="wr-no'+(/^[(（]/.test(String(o.no))?' sub':'')+'">'+o.no+'</span><div class="wr-qb">'+RPB()+o.body+(o.you!=null?'<div class="wr-you"><b>× あなた</b>'+o.you+'</div>':'')+'</div></div><div class="wr-ansb"><div class="wr-hid'+(o.peel?' peel':'')+'"'+(o.hattr?' '+o.hattr:'')+'>'+o.ans+(o.stk||STK)+'</div></div></div>';
  }
  var LONG=20,KANA='アイウエオカキクケコ';
  function wd(s){s=String(s==null?'':s).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/\\\([\s\S]*?\\\)/g,'xxxx').replace(/<rt[^>]*>[^<]*<\/rt>/g,'').replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/g,'x').replace(/^\s+|\s+$/g,'');var n=0;for(var i=0;i<s.length;i++)n+=s.charCodeAt(i)>0x2e7f?2:1;return n;}
  function long(list){for(var i=0;i<(list||[]).length;i++)if(wd(list[i])>=LONG)return true;return false;}
  function chs(list,me,o){
    if(typeof o==='string')o={pre:o};o=o||{};list=list||[];
    var ms=(me!=null&&typeof me==='object')?me:[me],col=(o.col==null)?long(o.w||list):!!o.col;
    return '<div class="wr-chs'+(col?' col':'')+'">'+(o.pre||'')+list.map(function(c,k){var lb=o.lab==='kana'?KANA.charAt(k):o.lab==='num'?String(k+1):(o.lab&&typeof o.lab==='object'&&o.lab[k])||'';return '<span'+(ms.indexOf(k)>=0?' class="me"':'')+'>'+(o.head?o.head(k):'')+(lb?'<i class="lb">'+lb+'</i>':'')+c+'</span>';}).join('')+'</div>';
  }
  function psg(title,lines,o){o=o||{};
    return '<div class="wr-psg"><div class="wr-psg-t">'+(o.label||'本文')+(title?'　'+title:'')+'</div>'+(lines||[]).map(function(l){return '<div class="wr-psg-l">'+l.en+(l.ja?'<small>'+l.ja+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function loc(lines,o){o=o||{};if(!lines||!lines.length)return '';
    return '<div class="wr-loc"><b class="wr-loc-t">'+(o.label||'答えのある文')+'</b>'+lines.map(function(l){return '<div><mark>'+l.en+'</mark>'+(l.ja?'<small>'+l.ja+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  /* kai(o)：答えた直後の解説の箱（本体の練習の #explain。まとめテストの類題は 2026-12-01 質問BS ア でぐるぐるの流れになり使わなくなった）。2026-12-01 番号5。
     o.ok 正解か（true/false。null＝印を出さない）／o.lbl「正解」の字（ふりがな入りを渡してよい）／o.ans 正解の答えの HTML／o.rd 読み（無ければ出さない）
     o.mid 答えの下・解説の上に置く HTML（音を聞くなど）／o.body 解説の HTML（描き方は呼ぶ側のまま。1問の行と同じ見え方にするなら <div class="wr-x">…</div> で包んで渡す）／o.note 箱の下の1行／o.foot ボタンなど
     head(o) は1行目（印・正解・答え・読み）だけ。本体は決まった場所（#ex-ans）にこれだけ入れる */
  function head(o){return (o.ok===true?'<span class="wr-mk ok">○</span>':o.ok===false?'<span class="wr-mk ng">×</span>':'')+'<div class="wr-a"><small>'+(o.lbl||'正解')+'</small>'+(o.ans==null?'':o.ans)+(o.rd?'<span class="wr-rd">（'+o.rd+'）</span>':'')+'</div>';}
  function kai(o){return '<div class="wr-q wr-kai'+(o.ok===true?' wr-okq':'')+'"><div class="wr-kh">'+head(o)+'</div>'+(o.mid||'')+(o.body?'<div class="wr-kx">'+o.body+'</div>':'')+(o.note?'<div class="wr-knt">'+o.note+'</div>':'')+(o.foot||'')+'</div>';}
  /* 答えたあとの［次へ］（2026-12-01 番号5 の2つ目）。見た目は kyotsu/tsugi.css。
     nx(o)：ボタンの並びの HTML。o.id ボタンの id／o.label 字（ふりがな入りでよい・書かなければ「次へ」）／o.extra 横に並べるボタンの HTML
     waitMs(o)：押せるまでの時間（決まり＝2026-07-26 読み飛ばし防止・09-02 最後の1問は止めない）。o.ok===false＝o.read（解説を読む時間）か 2500／正解＝1000／o.last＝最後の1問は 0
     readMs(n)：解説の字の数 n から読む時間（1字85ミリ秒・1.2〜5秒）
     wait(btn,ms)：ms のあいだ押せなくして .waiting を付ける（0 なら何もしない）。2026-12-31 川上さん「Aア」（No.2119）：止まっている間に押したときだけ、ボタンの字を「解説を読もう／あと◯秒」（2行）にする。押さなければ今までどおり灰色だけ。正解の1秒のときは出さない。数字は数えおろさない（ボタンに目を引かないため。2026-07-26 の決まり）。
       .waiting は CSS で指を通すので、押したことは親（.ex-actions）で受ける（押せないボタンは、iPad で click が来ないため） */
  function nx(o){o=o||{};return '<div class="ex-actions"><button type="button" class="ex-next"'+(o.id?' id="'+o.id+'"':'')+'>'+HAND+'<span>'+(o.label||'次へ')+'</span></button>'+(o.extra||'')+'</div>';}
  function readMs(n){return Math.min(5000,Math.max(1200,(+n||0)*85));}
  function waitMs(o){return o.ok===false?(o.read||2500):(o.last?0:1000);}
  function wait(btn,ms){if(!btn||!(ms>0))return;var end=Date.now()+ms,p=btn.parentNode,sp=btn.querySelector('span'),old=null;btn.disabled=true;btn.classList.add('waiting');
    function tap(e){if(old!==null||!sp||ms<=1000)return;var r=btn.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
      old=sp.innerHTML;btn.classList.add('ktw');sp.innerHTML='<ruby>解説<rt class="uf">かいせつ</rt></ruby>を<ruby>読<rt class="uf">よ</rt></ruby>もう<br>あと'+Math.max(1,Math.ceil((end-Date.now())/1000))+'<ruby>秒<rt class="uf">びょう</rt></ruby>';}
    if(p)p.addEventListener('click',tap);
    setTimeout(function(){if(p)p.removeEventListener('click',tap);if(old!==null)sp.innerHTML=old;btn.classList.remove('ktw');btn.disabled=false;btn.classList.remove('waiting');},ms);}
  var USER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/></svg>';
  var PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/></svg>';
  /* teach(o)：先生に見せよう。o.tt 見出し（ふりがな入りを渡してよい）／o.ts 下の説明（2026-12-15 川上さん Z：'' を渡したら説明の行を出さない）／o.cnt 「この下に…」の HTML（無ければ出さない）／o.extra 中の下に足す HTML */
  function teach(o){o=o||{};return '<div class="wr-teach"><div class="wr-ic">'+USER+'</div><div><div class="wr-tt">'+(o.tt||'先生に見せよう')+'</div>'+(o.ts===''?'':'<div class="wr-ts">'+(o.ts||'先生を呼んで、この画面で一緒に確かめよう。')+'</div>')+(o.cnt?'<div class="wr-cnt">'+o.cnt+'</div>':'')+(o.extra||'')+'</div></div>';}
  /* kaku(lab)：［書く］の印。kakuw(list)：書く語を並べる（list＝HTML の配列） */
  function kaku(lab){return '<span class="kt-kaku">'+PEN+(lab||'書く')+'</span>';}
  function kakuw(list){return (list&&list.length)?'<div class="kt-kakuw">'+list.map(function(x){return '<span>'+x+'</span>';}).join('')+'</div>':'';}
  /* ft()：まだはがしていないシール（.wr-hid）を、指を離した瞬間（pointerup）にはがす。Safari の click を待たない（2026-12-17 川上さん 11:35「Aの方ね。離した瞬間に」）。
     ・はがす中身は今までと同じ：そのシールの onclick をそのまま呼ぶ（「見た」の記録の作りは変えない）。そのあとに来る本物の click は 1 秒まで捨てる（二度押しにしない）
     ・指が 10px より動いた・pointercancel（スクロール）＝タップでない。マウスは今までどおり click で。はがしたあとのシールの中（音のボタンなど）は今までどおり
     ・document に1回だけ付ける（composedPath で切り離した画面の中も拾う）。読み込みが2回でも二重にしない */
  function ft(){try{if(window.__ktFtOn)return;window.__ktFtOn=1;var st=null;
    function hid(e){var p=e.composedPath?e.composedPath():[e.target];for(var i=0;i<p.length;i++){var n=p[i];if(n&&n.classList&&n.classList.contains('wr-hid'))return n;}return null;}
    document.addEventListener('pointerdown',function(e){st=null;if(e.pointerType==='mouse'||e.button>0||e.isPrimary===false)return;var h=hid(e);if(!h||h.classList.contains('peel')||typeof h.onclick!=='function')return;st={h:h,x:e.clientX,y:e.clientY,id:e.pointerId};},true);
    document.addEventListener('pointermove',function(e){if(st&&e.pointerId===st.id&&(Math.abs(e.clientX-st.x)>10||Math.abs(e.clientY-st.y)>10))st=null;},true);
    document.addEventListener('pointercancel',function(){st=null;},true);
    document.addEventListener('pointerup',function(e){var s=st;st=null;if(!s||e.pointerId!==s.id)return;if(Math.abs(e.clientX-s.x)>10||Math.abs(e.clientY-s.y)>10)return;var h=s.h;if(h.classList.contains('peel')||typeof h.onclick!=='function'||!h.isConnected)return;h.__ktFtAt=Date.now();try{h.onclick.call(h,e);}catch(er){}},true);
    document.addEventListener('click',function(e){var h=hid(e);if(h&&h.__ktFtAt&&Date.now()-h.__ktFtAt<1000){h.__ktFtAt=0;e.stopPropagation();e.preventDefault();}},true);
  }catch(e){}}
  ft();
  window.ktGyo={v:'20261231c',ft:ft,lz:lz,vz:vz,teach:teach,kaku:kaku,kakuw:kakuw,css:CSS,row:row,chs:chs,long:long,psg:psg,loc:loc,stk:STK,kai:kai,head:head,nx:nx,readMs:readMs,waitMs:waitMs,wait:wait};
})();
/*KT-GYO:ここまで*/
/*KT-KC:ここから（正＝kyotsu/kekka.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
/* クロトレの共通部品：終わりの画面の「結果のカード」と「記録の札（正答率・タイム・コンボ）」と「はんこ」。2026-12-01 共通部品化 番号5（質問BU・BV・BW・BX ア）。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py で index.html（＝student.html）と kyotsu/toku_app.js の印 KT-KC の間に入れる。
   使う所＝本体の終わりの画面（毎日学習・単元別・確認テスト・おさらい・間違いノート・単語タブ）と、解く画面の部品の結果（ぐるぐる・章まとめテスト・まとめテスト・スタート診断テスト）。
   形の見本＝ぐるぐるの結果のカード（11-01 統一の見本 gg2）。決まり（12-01 川上さん）：上のカードは全部同じ形。札は タイム＝全部／正答率＝●点で出すテスト（まとめテスト）以外／コンボ＝1問ずつ答え合わせする形（本体の練習）だけ。
   本体の点は「● / ● 問 正解」で出す（本体の「点」は正答率そのもので、100点満点のテストではないため）。
   色は入れ物が渡す：カード＝--wr-sf --wr-line --wr-bar --wr-ink --wr-sub --wr-gold（--wr-shadow）／はんこ＝--hk-r --hk-g --hk-y --hk-bg／札＝--kc-ok --kc-bl --kc-gd --kc-gdink --kc-on（札の見出しの字）・地とわく --kc-okbg --kc-okln --kc-blbg --kc-blln --kc-gdbg --kc-gdln（書かなければ本体の前の色）
   入れ物が中の場所を後から書きかえるときは id を付けられる：o.hkId（はんこ）・o.scId（点）・o.stId（一言）・o.subId（名前の下の行）・o.cls（カードに足す class）。score(ok,n,bid) の bid＝数の b の id（数え上がりに使う）。結果のカードの輪（.dfx-ring）もここ
   card(o)：o.lb 左上の黒い札の字／o.pt その横の名前／o.sub 名前の下の小さい行（HTML）／o.stamp はんこの所の HTML（stamp() で作る・本体は id 付きの入れ物）／o.score 点の所の HTML（score() で作る）／o.state 一言／o.cm 一言を黒い字にするか／o.foot カードの中の下に足す HTML／o.id
   score(ok,n)＝「ok / n 問 正解」・pt(v)＝「v 点」（まとめテストだけ）
   stamp(kind,t,cls)：kind＝'g'（緑）・'r'（赤）・'y'（金）、t＝字（完了・合格・全問正解・クリア）
   tiles(o)：o.rate（%・null で出さない）・o.time（ミリ秒・null で出さない）・o.combo（null で出さない）・o.perfect（コンボが最大）・o.play（出るときの動き）・o.id。本体は id dt-rate・dt-combo の数を後から数え上げる */
(function(){
  if(window.ktKc&&window.ktKc.v==='20261201c')return;
  var S=':is(.wres,.kg-host) ';
  var CARD=[
   '.wr-card{position:relative;background:var(--wr-sf);border:1px solid var(--wr-line);border-radius:20px;box-shadow:0 2px 20px var(--wr-shadow,rgba(20,24,40,.06)/*iro:予備*/);padding:16px}',
   '.wr-top{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding-right:70px}',
   '.wr-lb{background:var(--wr-bar);color:var(--wr-sf);border-radius:8px;padding:3px 10px;font-weight:700;font-size:13px}',
   '.wr-pt{font-weight:700;font-size:13.5px}',
   '.wr-sub{font-size:13px;color:var(--wr-sub);margin-top:4px;font-weight:700;padding-right:70px}',
   '.wr-sub .pno{font-weight:700}',
   ".wr-score{text-align:center;margin:10px 0 2px;font-family:Manrope,'Noto Sans JP',sans-serif;font-variant-numeric:tabular-nums}",
   '.wr-score b{font-size:52px;font-weight:800;line-height:1}',
   '.wr-score span{font-size:22px;font-weight:700}',
   '.wr-score small{font-size:18px;font-weight:700;margin-left:4px}',
   '.wr-state{text-align:center;font-weight:800;font-size:20px;margin:2px 0 4px;color:var(--wr-gold)}',
   '.wr-state.wr-cm{color:var(--wr-ink);font-size:17px}',
   '.wr-hkw{position:absolute;right:14px;top:62px}',
   '.wr-card:has(>.wr-score:empty) .wr-hkw,.wr-card:has(>.wr-score[style*="none"]) .wr-hkw{top:12px}',   /* 点を出さないカード（おさらい・間違いノート）は、はんこを上の行の横に（下の字と重ねない）2026-12-01 */
   '.wr-card>.dfx-ring{position:absolute;right:5px;top:53px;width:80px;height:80px;border-radius:50%;border:3px solid var(--hk-g);opacity:0;pointer-events:none;box-sizing:border-box}',
   '.wr-card>.dfx-ring.go{animation:dfxRing .7s ease-out forwards}',
   '.dtiles{display:flex;justify-content:center;gap:9px;margin:12px 0 2px}',
   '.dtile{flex:0 0 calc((100% - 18px)/3);border-radius:15px;padding:0 0 9px;text-align:center;border:1.5px solid transparent;overflow:hidden;box-sizing:border-box}',
   '.dtiles.play .dtile{opacity:0;transform:scale(.82) translateY(8px);animation:dtilePop .5s cubic-bezier(.2,1.3,.5,1) forwards}',
   '.dtiles.play .dtile:nth-child(1){animation-delay:.05s}',
   '.dtiles.play .dtile:nth-child(2){animation-delay:.19s}',
   '.dtiles.play .dtile:nth-child(3){animation-delay:.33s}',
   '.dtiles.dfx-seq .dtile{animation:none!important;opacity:0}',
   '.dtiles.dfx-seq .dtile.go{animation:dfxTile .5s cubic-bezier(.2,1.6,.4,1) forwards!important}',
   '.dtile .dtl{font-size:10px;font-weight:700;padding:4px 0;margin-bottom:7px;color:var(--kc-on,#fff/*iro:予備*/)}',
   ".dtile .dtv{font-family:Manrope,'Noto Sans JP',sans-serif;font-variant-numeric:tabular-nums;font-weight:800;font-size:19px;line-height:1}",
   '.dtile .dtv small{font-size:10.5px;font-weight:600}',
   '.dtile .dtag{display:inline-block;font-size:9.5px;font-weight:800;margin-left:3px;padding:1px 5px;border-radius:999px;background:var(--kc-gd);color:#3a2c07/*iro:塗りの上*/;vertical-align:1px}',
   '.dtile.ok{background:var(--kc-okbg,rgba(31,170,107,.12)/*iro:予備*/);border-color:var(--kc-okln,rgba(31,170,107,.4)/*iro:予備*/)}',
   '.dtile.ok .dtl{background:var(--kc-ok)}',
   '.dtile.ok .dtv{color:var(--kc-ok)}',
   '.dtile.blue{background:var(--kc-blbg,rgba(10,108,255,.10)/*iro:予備*/);border-color:var(--kc-blln,rgba(10,108,255,.34)/*iro:予備*/)}',
   '.dtile.blue .dtl{background:var(--kc-bl)}',
   '.dtile.blue .dtv{color:var(--kc-bl)}',
   '.dtile.gold{background:var(--kc-gdbg,rgba(202,162,74,.12)/*iro:予備*/);border-color:var(--kc-gdln,rgba(202,162,74,.4)/*iro:予備*/)}',
   '.dtile.gold .dtl{background:var(--kc-gd)}',
   '.dtile.gold .dtv{color:var(--kc-gdink)}'
  ].map(function(r){return S+r;});
  var HK=[   /* はんこ（入れ物の外の大きなはんこ .dfx-big でも使うので、範囲をしぼらない） */
   '.dfx-hk{width:62px;height:62px;flex:none;border:4px solid var(--c);border-radius:50%;color:var(--c);display:flex;align-items:center;justify-content:center;transform:rotate(-14deg);background:var(--hk-bg);box-sizing:border-box}',
   '.dfx-hk span{font-size:var(--fs,16px);font-weight:900;letter-spacing:1px;border-top:2px solid var(--c);border-bottom:2px solid var(--c);padding:1px 3px;line-height:1.2;white-space:nowrap}',
   '.dfx-hk.r{--c:var(--hk-r)}','.dfx-hk.g{--c:var(--hk-g)}','.dfx-hk.y{--c:var(--hk-y)}',
   '.dfx-hk.pop{animation:dfxHk .55s cubic-bezier(.2,1.4,.5,1) .1s both}',
   '.dfx-hk.hide{opacity:0}',
   '@keyframes dfxHk{0%{transform:rotate(-14deg) scale(2.6);opacity:0}60%{transform:rotate(-14deg) scale(.88);opacity:1}100%{transform:rotate(-14deg) scale(1);opacity:1}}',
   '@keyframes dtilePop{to{opacity:1;transform:none}}',
   '@keyframes dfxRing{0%{opacity:.9;transform:scale(.6)}100%{opacity:0;transform:scale(1.9)}}',
   '@keyframes dfxTile{0%{opacity:0;transform:translateY(24px) scale(.6)}60%{opacity:1;transform:translateY(-8px) scale(1.08)}100%{opacity:1;transform:none}}'
  ];
  var CSS=CARD.concat(HK).join('\n');
  function stamp(kind,t,cls){var fs=t.length>=4?'12.5px':(t.length===3?'14px':'17px');return '<div class="dfx-hk '+kind+(cls?' '+cls:'')+'" style="--fs:'+fs+'"><span>'+t+'</span></div>';}
  function score(ok,n,bid){return '<b'+(bid?' id="'+bid+'"':'')+'>'+ok+'</b><span> / '+n+'</span><small>問 正解</small>';}
  function pt(v){return '<b>'+v+'</b><small>点</small>';}
  function card(o){o=o||{};
    return '<div class="wr-card'+(o.cls?' '+o.cls:'')+'"'+(o.id?' id="'+o.id+'"':'')+'><div class="wr-top"><span class="wr-lb">'+(o.lb||'')+'</span><span class="wr-pt">'+(o.pt||'')+'</span></div>'
      +(o.sub!=null?'<div class="wr-sub"'+(o.subId?' id="'+o.subId+'"':'')+'>'+o.sub+'</div>':'')+'<div class="wr-hkw"'+(o.hkId?' id="'+o.hkId+'"':'')+'>'+(o.stamp||'')+'</div>'
      +'<div class="wr-score"'+(o.scId?' id="'+o.scId+'"':'')+'>'+(o.score||'')+'</div>'+(o.state!=null?'<div class="wr-state'+(o.cm?' wr-cm':'')+'"'+(o.stId?' id="'+o.stId+'"':'')+'>'+o.state+'</div>':'')+(o.foot||'')+'</div>';}
  function dur(ms){var s=Math.max(0,Math.round((ms||0)/1000)),m=Math.floor(s/60);return m+':'+('0'+(s%60)).slice(-2);}
  function tiles(o){o=o||{};var h='';
    if(o.rate!=null)h+='<div class="dtile ok"><div class="dtl">'+(o.rateLb||'正答率')+'</div><div class="dtv"><span id="dt-rate">'+o.rate+'</span><small>%</small></div></div>';
    if(o.time!=null)h+='<div class="dtile blue"><div class="dtl">タイム</div><div class="dtv">'+dur(o.time)+'</div></div>';
    if(o.combo!=null)h+='<div class="dtile gold"><div class="dtl">コンボ</div><div class="dtv"><span id="dt-combo">'+o.combo+'</span>'+(o.perfect?'<span class="dtag">'+(o.maxLb||'最大！')+'</span>':'')+'</div></div>';
    return h?'<div class="dtiles'+(o.play?' play':'')+'"'+(o.id?' id="'+o.id+'"':'')+'>'+h+'</div>':'';}
  window.ktKc={v:'20261201c',css:CSS,card:card,score:score,pt:pt,stamp:stamp,tiles:tiles,dur:dur};
})();
/*KT-KC:ここまで*/
/*KT-OW:ここから（正＝kyotsu/owari.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
/* クロトレの共通部品：終わったあとのボタン（2026-12-23 20:35・22:23 川上さん「ア」「Bア」。見本＝20261223_見本_終わったあとのボタン.png）。
   正＝このファイル → gyo_kumikomu.py が印 KT-OW の間に入れる（index.html・student.html・kyotsu/toku_app.js）。手で直すのはここだけ。決まり＝仕様書\KWT_生徒アプリ.md「★終わったあとのボタン」。
   並び（全部の教材で同じ）：①次へ進む →（青の塗り・2行目に行き先）②一覧に戻る・ホームへ戻る（青の枠・横に2つ）③もう一回やる（文字だけ）。無いものは出さない（②が1つだけのときは横いっぱい）。
   使い方：ktOwari.html({next:行き先の HTML（無ければ出さない）, list:1, home:1, again:'もう一回やる', cls:{next:'足すクラス',again:'…'}, attr:{next:'data-r="…"'}, ids:1（scr-done＝btn-next・btn-list・btn-home・btn-retry の id を付け、全部隠さずに置く）, rb:ふりがなを付ける関数（漢字,読み）})
     ktOwari.nx(行き先, 1行目の字, rb)＝［次へ進む］の中身だけ。見た目＝ktOwari.css。色は本体の変数 --accent・--surface（切り離した中にもそのまま届く） */
(function(){
  if(window.ktOwari)return;
  var P=function(k){return k;};
  var CSS='.ow{margin:14px 0 4px;font-family:inherit}'
   +'.ow button{font:inherit;cursor:pointer;border-radius:14px;min-height:52px;box-sizing:border-box;margin:0;width:auto;min-width:0}'
   +'.ow .ow-n{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;border:0;background:var(--accent);color:#fff;font-weight:800;font-size:17px;padding:9px 12px;line-height:1.35;text-align:center}'
   +'.ow .ow-n b{font-weight:800}.ow .ow-n small{display:block;font-size:13px;font-weight:700;opacity:.92}'
   +'.ow .ow-r{display:flex;gap:10px;margin-top:10px}.ow .ow-r button{flex:1 1 0;background:var(--surface);color:var(--accent);border:1px solid var(--accent);font-weight:800;font-size:15px;padding:8px 6px}'
   +'.ow .ow-m{display:block;text-align:center;line-height:36px;margin:8px auto 0;padding:4px 14px;background:none;border:0;min-height:44px;color:var(--accent);font-weight:700;font-size:14px;text-decoration:underline;text-underline-offset:3px}';
  function nx(to,t,rb){rb=rb||P;return '<b>'+(t||(rb('次','つぎ')+'へ'+rb('進','すす')+'む'))+' →</b>'+(to?'<small>'+to+'</small>':'');}
  function html(o){o=o||{};var rb=o.rb||P,c=o.cls||{},a=o.attr||{};
    var b=function(k,id,cl,t,on){return (on||o.ids)?'<button type="button" class="'+cl+(c[k]?' '+c[k]:'')+'"'+(o.ids?' id="'+id+'"':'')+(a[k]?' '+a[k]:'')+(on?'':' style="display:none"')+'>'+t+'</button>':'';};
    return '<div class="ow">'+b('next','btn-next','ow-n',nx(o.next,'',rb),!!o.next)
      +((o.list||o.home||o.ids)?'<div class="ow-r">'+b('list','btn-list','ow-l',rb('一覧','いちらん')+'に'+rb('戻','もど')+'る',!!o.list)+b('home','btn-home','ow-h','ホームへ'+rb('戻','もど')+'る',!!o.home)+'</div>':'')
      +b('again','btn-retry','ow-m',o.again||again(rb),!!o.again)+'</div>';}
  function again(rb){rb=rb||P;return 'もう'+rb('一回','いっかい')+'やる';}
  /* 点検用：いま見えているボタンの並び（道具 画面の点検）。n＝次へ・l＝一覧・h＝ホーム・m＝もう一回 */
  function narabi(root){var b=root&&root.querySelector('.ow');if(!b)return '';return [].map.call(b.querySelectorAll('button'),function(e){return e.getClientRects().length?(/ow-(\w)/.exec(e.className)||[])[1]:'';}).join('');}
  window.ktOwari={css:CSS,html:html,nx:nx,again:again,narabi:narabi};
})();
/*KT-OW:ここまで*/
/*KT-SJ:ここから（正＝kyotsu/sentaku.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
/* クロトレの共通部品：選択肢の並べ方（2列か1列か）。2026-12-01 共通部品化 番号4 の②（質問BH ア）。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py で index.html（＝student.html）と kyotsu/toku_app.js の印 KT-SJ の間に入れる。
   決まり：選択肢を2列に並べてみて、どれも1行に入るなら2列、1つでも折れたら1列（その端末の画面で実際に測る）。
     画面に出ていない（幅が0）ときは、見える字数でいちばん長い選択肢が10字以下なら2列（07-05 の決まり）。字のファイルを読み終えたら測り直す。
   使い方：本体＝ktCh.fit(入れ物,'g2')（2列のとき入れ物に .g2）／解く画面の部品＝ktCh.fitAll(根)（根の中の .ch。1列のとき .long）。
   見た目（ボタンの形・2列の格子）は kyotsu/sentaku.css。
   2026-12-01 番号4③：選択肢のボタンを作る所（ktCh.html）と、すぐ答え合わせするときの印（ktCh.mark）もここに1つ。
     ktCh.html(選択肢,{order:[k…] 並べる順, wrap:false で入れ物 <div class="ch "> を付けない, base:'choice' 決まったクラス, cls:k=>クラス, val:true で data-val, noK:true で data-k を付けない, type:'button' で type 属性, attr:k=>足す属性, label:(c,k)=>中身})
     ktCh.mark(入れ物,押したボタン,正解か,ボタン=>正解のボタンか,{ok:'ok',ng:'ng',sel:'選択肢のボタンを探すセレクタ（ボタンが入れ物の直下に無いとき）'}) … 全部押せなくする → 押したボタンに ok か ng → まちがいなら正解のボタンにも ok。
     本体は {ok:'correct',ng:'wrong'}、解く画面の部品は ok/ng（見た目は sentaku.css の同じ決まり）。
   */
(function(){
  function vlen(c){c=String(c==null?'':c);var v=c.replace(/<[^>]+>/g,'').replace(/\\\(|\\\)/g,'').replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g,function(m,a,b){return (a.length>=b.length?a:b)+'_';}).replace(/\\[a-zA-Z]+/g,'#').replace(/[{}\s]/g,'');return v.length;}
  function atoms(el,out){
    for(var n=el.firstChild;n;n=n.nextSibling){
      if(n.nodeType===3){if(!/\S/.test(n.nodeValue))continue;var r=document.createRange();r.selectNodeContents(n);var L=r.getClientRects();for(var i=0;i<L.length;i++)out.push(L[i]);}
      else if(n.nodeType===1){if(n.classList&&n.classList.contains('katex-mathml'))continue;   /* 2026-12-17 修正メモ箱 t870（iPad 縦で分数の選択肢だけ1列）：KaTeX の読み上げ用の MathML（画面には出ない）を数えない。Safari はこの中の分子と分母を別の行として返すので「折れている」と見ていた見込み（iPad での確かめはまだ） */
        var d=getComputedStyle(n).display;if(d==='none')continue;
        if(d==='inline'||/^(block|flex|grid|list-item|table)$/.test(d))atoms(n,out);else out.push(n.getBoundingClientRect());}
    }
  }
  function wraps(b){
    if(b.scrollWidth>b.clientWidth+1)return true;
    var R=[];atoms(b,R);R=R.filter(function(r){return r.width>0&&r.height>0;});
    for(var i=0;i<R.length;i++)for(var j=i+1;j<R.length;j++){if(R[j].top>=R[i].bottom-1||R[i].top>=R[j].bottom-1)return true;}
    return false;
  }
  /* 図だけの選択肢（ア の字の下に図1つ）。2026-12-23 22:23 川上さん「Aア」：ア の字と図が上下に並ぶのを「折れている」と見て、いつも1列にしていた（中3 y=ax²④ の料金のグラフ＝6つが縦に 1,090px）。
     図だけのときは、2列にしても図が縮まない（1列のときの幅の 97% 以上ある）なら2列。縮むとき（スマホなど）は1列のまま */
  function figs(bs){var o=[];for(var i=0;i<bs.length;i++){var g=[].filter.call(bs[i].querySelectorAll('svg,img'),function(e){return !(e.closest&&e.closest('.katex'))&&!(e.parentNode.closest&&e.parentNode.closest('svg'));});if(g.length!==1)return null;
      var c=bs[i].cloneNode(true);[].forEach.call(c.querySelectorAll('svg,img'),function(e){e.remove();});if(c.textContent.replace(/\s/g,'').length>2)return null;o.push(g[0]);}return o;}
  function figTwo(box,mode,bs,G){set2(box,mode,false);var a=G.map(function(e){return e.getBoundingClientRect().width;});set2(box,mode,true);
    return G.every(function(e,i){var w=e.getBoundingClientRect().width;return a[i]>0&&w>=a[i]*0.97;})&&!bs.some(function(b){return b.scrollWidth>b.clientWidth+1;});}
  function set2(box,mode,two){if(mode==='g2')box.classList.toggle('g2',two);else box.classList.toggle('long',!two);}
  /* 2026-12-07 21:1x iPad の止まり：字（フォント）を読み終えたら並べ直す所が、字の読み込みが「終わった」と出ないまま ready だけ先に済んでいると、fit → ready.then → fit … が画面に戻らずに回り続けた（12-07 19:33・20:53 の iPad の解析データ＝イベントのあとページの JavaScript が回り続け、メモリが増える。Chromium で status を 'loading' のまま・ready を済みにすると前の書き方は止まり、この書き方は止まらないことを確かめた）。並べ直しは1つの入れ物につき1回だけ・画面に戻ってから（setTimeout）にする。__ktFw は戻さない */
  function fit(box,mode){
    if(!box||!box.children)return;
    var bs=[].filter.call(box.children,function(e){return e.tagName==='BUTTON';});if(!bs.length)return;
    var had=box.hasAttribute('class');
    set2(box,mode,true);
    if(!box.offsetWidth){set2(box,mode,bs.every(function(b){return vlen(b.innerHTML)<=10;}));}
    else{var G=figs(bs);set2(box,mode,G?figTwo(box,mode,bs,G):!bs.some(wraps));}
    if(!had&&!box.className)box.removeAttribute('class');   /* 試しに付けた印の跡（空の class）を残さない */
    try{if(document.fonts&&document.fonts.status!=='loaded'&&!box.__ktFw){box.__ktFw=1;document.fonts.ready.then(function(){setTimeout(function(){if(box.isConnected)fit(box,mode);},0);});}}catch(e){}
  }
  function fitAll(root){try{(root&&root.querySelectorAll?root:document).querySelectorAll('.ch').forEach(function(b){fit(b,'long');});}catch(e){}}
  function ea(v){return String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;');}
  function html(c,o){o=o||{};c=c||[];var ks=o.order||c.map(function(_,k){return k;});
    var h=ks.map(function(k){var cl=o.cls?o.cls(k):null,base=o.base||'';var cs=base?(base+(cl?' '+cl:'')):cl;
      return '<button'+(o.type?' type="'+o.type+'"':'')+(o.noK?'':' data-k="'+k+'"')+(cs!=null?' class="'+cs+'"':'')+(o.val?' data-val="'+ea(c[k])+'"':'')+(o.attr?o.attr(k):'')+'>'+(o.label?o.label(c[k],k):c[k])+'</button>';}).join('');
    return o.wrap===false?h:'<div class="ch ">'+h+'</div>';}
  function mark(box,picked,ok,isAns,cl){cl=cl||{};var O=cl.ok||'ok',N=cl.ng||'ng';var bs=cl.sel?[].slice.call(box.querySelectorAll(cl.sel)):[].filter.call(box.children,function(e){return e.tagName==='BUTTON';});
    bs.forEach(function(b){b.disabled=true;});
    if(picked)picked.classList.add(ok?O:N);
    if(!ok&&isAns)bs.forEach(function(b){if(isAns(b))b.classList.add(O);});}
  /* 2026-12-20 答える所が2つ以上ある問題（高校入試英単語300 の和訳・ぐるぐるの並べかえ◯番目）。川上さん 11:46「共通部品化できないか・ブレをなるべくなくしたい」
       11:54「選び直しができる方がいい」12:12「上下でいい」12:04「ぐるぐるは全部解いてから採点するのでボタンは要らない」。決まりの正本＝ジョブス用/仕様書/単語教材_アプリと紙の決まり.md §9。
     答える所ごとに段を分ける（上下）。段の頭に印（ア・イ／3番目・5番目）。段ごとに1つ選ぶ・何度でも選び直せる。○×は段ごと（問題として正解は全部合ったとき）。答え合わせのボタンは使う側が置く。
     ktCh.rowsHtml(段の並び,o)：段＝{tag:'ア',tc:'a'|'i'（印の色）,c:[選択肢],order:[k…],kana:true（記号だけの短いボタンを1行に並べる＝並べかえ）}。o.sel＝[段ごとに選んだ k か -1]・o.ans＝[段ごとの正解の k]（渡すと答え合わせのあとの形＝押せない・○×つき）・o.hint＝[段ごとの正解の k]（先生のプレビューの「答えを出す」＝正解に色・押せるまま）・o.label(c,k,段)
     ktCh.rows(入れ物,o)：入れ物＝rowsHtml を入れた所。o.onChange(sel)。返す {get()→sel, mark(ans)→[段ごとに正しいか]}
     ktCh.rowsRes(行の並び)：採点のあとの一覧の行。行＝{tag:'3番目',v:'オ ask',ok:真偽}。 */
  function rowsHtml(R,o){o=o||{};var S=o.sel||[],A=o.ans,H=o.hint;
    return '<div class="ktr">'+R.map(function(r,i){var ks=r.order||r.c.map(function(_,k){return k;});var ok=A?(S[i]===A[i]):null;
      return '<div class="ktr-r" data-r="'+i+'"><div class="ktr-h"><span class="ktr-t'+(r.tc?' '+r.tc:'')+'">'+r.tag+'</span><span class="ktr-m'+(A?(ok?' o':' x'):'')+'">'+(A?(ok?'○':'×'):'')+'</span></div>'
        +(function(h){return r.kana?h.replace('<div class="ch ">','<div class="ch ktr-k">'):h;})(html(r.c,{order:ks,type:'button',cls:function(k){var c=[];if(!A&&S[i]===k)c.push('sel');if(!A&&H&&k===H[i])c.push('ok');if(A&&k===A[i])c.push('ok');if(A&&k===S[i]&&!ok)c.push('ng');return c.join(' ');},attr:function(){return A?' disabled':'';},label:o.label?function(c,k){return o.label(c,k,i);}:null}))+'</div>';}).join('')+'</div>';}
  /* 段の中の並べ方：選択肢の数だけ横に並べてみて、どれも1行に入れば横1列、1つでも折れたら縦1列（記号だけの段 .ktr-k はそのまま）。画面に出ていないときは、いちばん長い選択肢が5字以下なら横 */
  function fitRow(ch){if(!ch||ch.classList.contains('ktr-k'))return;var bs=[].filter.call(ch.children,function(e){return e.tagName==='BUTTON';});if(!bs.length)return;
    ch.classList.remove('long');ch.style.gridTemplateColumns='repeat('+bs.length+',minmax(0,1fr))';
    var one=ch.offsetWidth?!bs.some(wraps):bs.every(function(b){return vlen(b.innerHTML)<=5;});
    if(!one){ch.style.gridTemplateColumns='';ch.classList.add('long');}}
  function rows(box,o){o=o||{};var rs=[].slice.call(box.querySelectorAll('.ktr-r'));var S=rs.map(function(r){var b=r.querySelector('button.sel');return b?+b.dataset.k:-1;});
    rs.forEach(function(r,i){[].forEach.call(r.querySelectorAll('.ch button'),function(b){b.onclick=function(){if(b.disabled)return;S[i]=+b.dataset.k;[].forEach.call(r.querySelectorAll('.ch button'),function(x){x.classList.toggle('sel',x===b);});if(o.onChange)o.onChange(S.slice());};});
      try{fitRow(r.querySelector('.ch'));}catch(e){}});
    return {get:function(){return S.slice();},mark:function(A){return rs.map(function(r,i){var ok=S[i]===A[i];[].forEach.call(r.querySelectorAll('.ch button'),function(x){var k=+x.dataset.k;x.disabled=true;x.classList.remove('sel');if(k===A[i])x.classList.add('ok');if(k===S[i]&&!ok)x.classList.add('ng');});var m=r.querySelector('.ktr-m');m.textContent=ok?'○':'×';m.className='ktr-m '+(ok?'o':'x');return ok;});}};}
  function rowsRes(L){return '<div class="ktr-res">'+L.map(function(x){return '<div class="ktr-ln '+(x.ok?'o':'x')+'"><span class="ktr-lm">'+(x.ok?'○':'×')+'</span><span class="ktr-lt">'+x.tag+'</span><span class="ktr-lv">'+x.v+'</span></div>';}).join('')+'</div>';}
  window.ktCh={fit:fit,fitAll:fitAll,vlen:vlen,html:html,mark:mark,rowsHtml:rowsHtml,rows:rows,rowsRes:rowsRes};
})();
/*KT-SJ:ここまで*/
/*KT-AN:ここから（正＝kyotsu/ana.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
/* クロトレの共通部品：文の中の「穴」。2026-12-01 共通部品化 番号4 の③（質問BI ア）。見た目は kyotsu/ana.css。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py で index.html（＝student.html）と kyotsu/toku_app.js の印 KT-AN の間に入れる。
   ktAna.html(中身のHTML, 状態)：穴を1つ作る（状態＝''・'in'・'ok'）。本体の文の穴うめが使う。
   ktAna.sync(根)：解く画面の部品の問題データにある「（　）」の穴（.ebl・中が空白だけ・data-k なし）を、選択肢の箱（.ch）と同じ入れ物にあるものだけ部品の穴にする。
     選んだ語（.sel が1つ）を穴に入れる。穴が2つ以上なら選択肢を「／」で分けて順に入れる（数が合わないときは空）。選んでいなくて正解の印（.ok）だけがあるときは、その語を緑で入れる。
     採点後の行・紙・記号つきの穴（（ A ）など）はさわらない。押したあとも入れ物で1回だけ見張って入れ直す。 */
(function(){
  var BL=/^（[\s　]*）$/;
  function html(fill,st){return '<span class="kt-ana'+(st?' '+st:'')+'">'+(fill==null?'':fill)+'</span>';}
  function lab(b){return String(b.textContent||'').replace(/^[ア-ン]　/,'').trim();}
  function one(ch){var box=ch.parentElement;if(!box)return;
    var chs=[].filter.call(box.children,function(e){return e.classList&&e.classList.contains('ch');});if(chs.length!==1)return;
    var hs=[].filter.call(box.querySelectorAll('.ebl'),function(h){return !h.closest('.ch')&&!h.hasAttribute('data-k')&&(h.classList.contains('kt-ana')||BL.test(String(h.textContent||'').trim()));});
    if(!hs.length)return;
    var bs=[].filter.call(ch.children,function(e){return e.tagName==='BUTTON';});
    var sel=bs.filter(function(b){return b.classList.contains('sel');}),okb=bs.filter(function(b){return b.classList.contains('ok');});
    var t='',st='';if(sel.length===1){t=lab(sel[0]);st='in';}else if(!sel.length&&okb.length===1){t=lab(okb[0]);st='ok';}
    var ps=t?t.split(/\s*／\s*/):[];
    hs.forEach(function(h,i){var v=hs.length>1?(ps.length===hs.length?ps[i]:''):t;h.classList.add('kt-ana');h.textContent=v;h.classList.toggle('in',!!v&&st==='in');h.classList.toggle('ok',!!v&&st==='ok');});}
  function sync(root){if(!root||!root.querySelectorAll)return;
    try{root.querySelectorAll('.ch').forEach(one);}catch(e){}
    try{var R=root.getRootNode?root.getRootNode():null;if(R&&!R.__ktAna){R.__ktAna=1;R.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('.ch button');if(!b)return;setTimeout(function(){var c=b.closest('.ch');if(c&&c.isConnected)one(c);},0);},true);}}catch(e){}}
  window.ktAna={html:html,sync:sync};
})();
/*KT-AN:ここまで*/
/*KT-NB:ここから（正＝kyotsu/narabe.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
/* クロトレの共通部品：並べかえの札を並べる所（枠・空き・入れた札・下の札）と、その動き。2026-12-01 共通部品化 番号4 の③（質問BJ ア）。見た目は kyotsu/narabekae.css。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py で index.html（＝student.html）と kyotsu/toku_app.js の印 KT-NB の間に入れる。
   決まり（全部の画面で同じ）：
     ・下の札を押すと、枠のいちばん前の空きに入る。入れた札は下のその場に薄く残る（押せない）。
     ・枠の札を押すと下に戻る。後ろの札は前に詰まる（keep のときは空きのまま＝単語タブ。語の途中の空白や ' の前後がずれないように）。
     ・枠の札はドラッグで入れかえられる。枠の外（まわり 16px より外）へ出して離すと下に戻る。
     ・答え合わせのしかた（これでいい・まとめて採点・全部入ると答え合わせ）は使う側が決める（onChange で受け取る）。
   ktNarabe.mount(枠, 下, o) → {get(), set(ids, toks), lock(真偽), draw()}。ktNarabe.html(o) → {slots, bank}（最初の画面と、動かさない画面の HTML）。
   o：p（クラスの頭 'ro'|'eo'）・toks（下の札の字・並びのまま）・n（空きの数）・ids（入れた札の番号。keep なら長さ n で空きは null）・keep・pre・post（枠の外の動かない語）・
      lay（keep のとき：[{fx:'字',cls:'クラス'} か 'S'] の並び。'S' が空き）・tc(字)（札に足すクラス）・chipTag・slTag（'div'|'span'|'button'）・
      ak（真なら札と空きに data-s／data-ec を付ける形：'s'＝data-s（単語タブ）・'ec'＝data-ec（部品））・tokAttr（'et'＝data-et・'i'＝data-i・''）・dis（全部押せない）・onChange(ids)。 */
(function(){
  function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function pack(S){var a=S.filter(function(x){return x!=null;});return a;}
  function slotsHtml(o,S){var p=o.p,h='',tc=o.tc||function(){return '';},ct=o.chipTag||'div',st=o.slTag||'div';
    var lay=o.lay||[].concat(o.pre?[{fx:o.pre,cls:p+'-fx pre'}]:[],Array(o.n).fill('S'),o.post?[{fx:o.post,cls:p+'-fx'+(o.p==='ro'?' post':'')}]:[]);
    var k=0;lay.forEach(function(L){
      if(L!=='S'){h+='<span class="'+L.cls+'">'+E(L.fx)+'</span>';return;}
      var i=S[k],a=o.ak==='s'?' data-s="'+k+'"':(o.ak==='ec'&&i!=null?' data-ec="'+k+'"':'');
      if(i!=null){var t=o.toks[i],x=tc(t);h+='<'+ct+(ct==='button'?' type="button"':'')+' class="'+p+'-chip'+(x?' '+x:'')+'"'+a+(o.ak?'':' data-t="'+E(t)+'"')+(ct==='button'&&o.dis?' disabled':'')+'>'+E(t)+'</'+ct+'>';}
      else h+='<'+st+' class="'+p+'-sl"'+(o.ak==='s'?a:'')+'></'+st+'>';
      k++;});
    return h;}
  function bankHtml(o,S){var p=o.p,tc=o.tc||function(){return '';},used={};S.forEach(function(i){if(i!=null)used[i]=1;});
    return o.toks.map(function(t,i){var x=tc(t),a=o.tokAttr==='et'?' data-et="'+i+'"':o.tokAttr==='i'?' data-i="'+i+'"':'';
      return '<button type="button" class="'+p+'-tok'+(x?' '+x:'')+'"'+a+((o.dis||used[i])?' disabled':'')+'>'+E(t)+'</button>';}).join('');}
  function norm(o,ids){var S=[];for(var k=0;k<o.n;k++)S.push(ids&&ids[k]!=null&&ids[k]>=0?ids[k]:null);return o.keep?S:pack(S).concat(Array(o.n).fill(null)).slice(0,o.n);}
  function html(o){var S=norm(o,o.ids);return {slots:slotsHtml(o,S),bank:bankHtml(o,S)};}
  function mount(sl,bk,o){var S=norm(o,o.ids),locked=!!o.dis,drag=null,p=o.p;
    function out(){return o.keep?S.slice():pack(S);}
    function changed(){if(o.onChange)o.onChange(out());}
    function draw(){sl.innerHTML=slotsHtml(o,S);bk.innerHTML=bankHtml(o,S);bind();}
    function chips(){return [].filter.call(sl.children,function(e){return e.classList.contains(p+'-chip');});}
    function slots(){return [].filter.call(sl.children,function(e){return e.classList.contains(p+'-chip')||e.classList.contains(p+'-sl');});}
    function take(k){S[k]=null;if(!o.keep)S=norm(o,pack(S));draw();changed();}
    function bind(){
      [].forEach.call(bk.children,function(b,i){b.onclick=function(){if(locked||b.disabled)return;var k=S.indexOf(null);if(k<0)return;S[k]=i;draw();changed();};});
      slots().forEach(function(c,k){if(!c.classList.contains(p+'-chip'))return;
        c.addEventListener('pointerdown',function(e){startDrag(e,c,k);});
        c.addEventListener('click',function(e){if(e.detail===0&&!locked)take(k);});});}   /* キーボードで押したとき（指・マウスは pointer の側で見る） */
    function startDrag(e,chip,k){if(locked)return;if(e.button!=null&&e.button>0)return;
      var r=chip.getBoundingClientRect(),R=sl.getRootNode&&sl.getRootNode();var host=(R&&R!==document&&R.appendChild)?R:document.body;
      var g=chip.cloneNode(true);g.className=chip.className+' ghost';g.style.left=r.left+'px';g.style.top=r.top+'px';g.style.width=r.width+'px';
      drag={chip:chip,k:k,g:g,host:host,snap:slots().map(function(c){var b=c.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2};}),dx:e.clientX-r.left,dy:e.clientY-r.top,x0:e.clientX,y0:e.clientY,moved:false,out:false,to:k};
      document.addEventListener('pointermove',onMove);document.addEventListener('pointerup',onUp);document.addEventListener('pointercancel',onUp);e.preventDefault();}
    function onMove(e){if(!drag)return;
      if(!drag.moved&&(Math.abs(e.clientX-drag.x0)>6||Math.abs(e.clientY-drag.y0)>6)){drag.moved=true;drag.host.appendChild(drag.g);drag.chip.classList.add('dragging');}
      if(!drag.moved)return;
      drag.g.style.left=(e.clientX-drag.dx)+'px';drag.g.style.top=(e.clientY-drag.dy)+'px';
      var R=sl.getBoundingClientRect(),M=16,out=(e.clientX<R.left-M||e.clientX>R.right+M||e.clientY<R.top-M||e.clientY>R.bottom+M);
      if(out!==drag.out){drag.out=out;drag.g.classList.toggle('out',out);drag.chip.classList.toggle('leaving',out);}
      if(out)return;
      var best=0,bd=Infinity,lim=o.keep?drag.snap.length:pack(S).length;
      for(var i=0;i<lim;i++){var s=drag.snap[i],d=(e.clientX-s.x)*(e.clientX-s.x)+(e.clientY-s.y)*(e.clientY-s.y)*4;if(d<bd){bd=d;best=i;}}   /* 縦のずれは重く見る（折り返しても行をまちがえない） */
      if(best===drag.to)return;drag.to=best;
      if(o.keep)return;   /* 空きを残す形は、離したところで入れかえる */
      var cs=chips().filter(function(c){return c!==drag.chip;});
      var ref=best<cs.length?cs[best]:(sl.querySelector('.'+p+'-sl')||sl.querySelector('.'+p+'-fx:last-child:not(.pre)')||null);   /* うしろへ動かすとき＝空きの前（後ろの動かない語より前） */
      sl.insertBefore(drag.chip,ref);}
    function onUp(){if(!drag)return;var d=drag;drag=null;
      document.removeEventListener('pointermove',onMove);document.removeEventListener('pointerup',onUp);document.removeEventListener('pointercancel',onUp);
      if(d.g.parentNode)d.g.parentNode.removeChild(d.g);d.chip.classList.remove('dragging');d.chip.classList.remove('leaving');
      if(!d.moved||d.out){take(d.k);return;}
      if(o.keep){if(d.to!==d.k){var t=S[d.to];S[d.to]=S[d.k];S[d.k]=t;}}
      else{var a=pack(S),v=a.splice(d.k,1)[0];a.splice(Math.min(d.to,a.length),0,v);S=norm(o,a);}
      draw();changed();}
    draw();
    return {get:out,set:function(ids,toks){if(toks)o.toks=toks;S=norm(o,ids||[]);draw();},lock:function(b){locked=!!b;},draw:draw};}
  window.ktNarabe={mount:mount,html:html};
})();
/*KT-NB:ここまで*/
/*KT-SB:ここから（正＝kyotsu/shinchoku.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
/* クロトレの共通部品：学習中の画面の進み具合（名前つきの帯）。2026-11-30 共通部品化 段4。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用\道具\共通部品化\gyo_kumikomu.py で index.html（＝student.html）と kyotsu\toku_app.js の印の間に入れる（1字でもちがえば dodai_tenken.py が止める）。
   使う所＝本体の解く画面（_d1Sync_）／解く画面の部品（WD1＝ぐるぐる・類題・解き直し・採点後の段）／単語タブ（tango\tango_app.js の bar0）。
   決まり＝ジョブス用\仕様書\KWT_生徒アプリ.md「進み具合の出し方（全画面共通）」の 2026-11-30 の書きかえ（川上さん：名前が全部見える・済んだ段は灰色・今の段は黒・進みはわくの内側の棒・ゴールの四角は無し・N連続は金の地に黒い字）。
   形：済んだ段＝灰色の地にチェックと名前／今の段＝黒いわく・名前と「今/全部」・内側の棒／これからの段＝白い地に名前。番号は段が3つ以上のときだけ。
   色は入れ物が渡す：--sb-sf（面）--sb-ink（文字・今の段のわくと棒）--sb-sub（済んだ段の字）--sb-dn（済んだ段の地・棒の下地）--sb-line（これからの段のわく）--sb-gold（N連続の地）--sb-fx --sb-fxbg --sb-fxink --sb-fxtr（もう一度＝黄色）。
   html(nodes,o)：nodes＝[{cls:'done'|'now'|'fx'|''|'goal', t:名前の HTML（数は <b>3/14</b> の形）, v:今の段の中の進み 0〜1}]。名前の無い goal（旗）は出さない。名前のある goal（ぐるぐるの「完了」）は段として出す。
     o.cmb＝連続の数（2以上で出す）・o.cmbU＝「連続」の HTML・o.chip＝今の問題の形の札の HTML・o.chipCls＝札に足すクラス。 
   2026-12-15 川上さん Z（AK ア「字の大きさ」）：段の名前の字を 10.5px（今の段 12px）→ 14.5px。カードの高さは変えない。*/
(function(){
  if(window.ktSb&&window.ktSb.v==='20261222a')return;
  var CSS=[
   '.sbw{display:flex;align-items:center;gap:8px;min-height:22px}',
   '.sbar{flex:1;min-width:0;display:flex;gap:4px;align-items:stretch}',
   ".sb-s{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 3px;text-align:center;font-size:14.5px;font-weight:700;line-height:1.25;padding:6px 2px;border-radius:8px;box-sizing:border-box;white-space:normal;word-break:keep-all}",
   ".sb-s b{font-family:Manrope,'Noto Sans JP',sans-serif;font-weight:800;font-variant-numeric:tabular-nums}",
   '.sb-s.d{background:var(--sb-dn);color:var(--sb-sub);font-weight:500;flex-wrap:nowrap}',
   ".sb-s.d::before{content:'';flex:none;width:4px;height:8px;border:solid currentColor;border-width:0 1.8px 1.8px 0;transform:rotate(45deg);margin:-3px 3px 0 0}",
   '.sb-s.f{background:var(--sb-sf);color:var(--sb-ink);box-shadow:inset 0 0 0 1.5px var(--sb-line)}',
   '.sb-s.c{flex:1.9 1 0;flex-direction:column;flex-wrap:nowrap;gap:3px;background:var(--sb-sf);color:var(--sb-ink);box-shadow:inset 0 0 0 2px var(--sb-ink);font-size:14.5px;font-weight:800;padding:5px 8px 6px}',
   '.sb-s.c.fx{background:var(--sb-fxbg);color:var(--sb-fxink);box-shadow:inset 0 0 0 2px var(--sb-fx)}',
   '.sb-p{display:block;width:100%;height:4px;border-radius:2px;background:var(--sb-dn);overflow:hidden;text-decoration:none}',
   '.sb-p>u{display:block;height:100%;border-radius:2px;background:var(--sb-ink);text-decoration:none;transition:width .25s}',
   '.sb-s.fx .sb-p{background:var(--sb-fxtr)}.sb-s.fx .sb-p>u{background:var(--sb-fx)}',
   '.sbcmb{flex:none;white-space:nowrap;font-size:11.5px;font-weight:800;line-height:1.5;background:var(--sb-gold);color:var(--sb-cmbink,#15161a/*iro:予備*/);border-radius:999px;padding:2px 9px}',
   '.sbcmb:empty{display:none}',
   '.sb-fuda{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:var(--sb-sub);background:var(--sb-dn);border-radius:999px;padding:2px 9px;margin-top:4px}',
    '.sb-s.d .sb-k{display:none}',
    /* 2026-12-22 00:4x 川上さん 12-21 21:45（英単語300 の写真「進捗バーがなんかずれたりおかしい」＝「3 聞いて和訳」が2行に折れ、終わった「単語テスト」が左で切れていた）：帯の幅が 640px までは今の段のほかの字を 12px に、500px までは今の段だけ名前を出し、ほかの段は番号だけにする（コンテナで 360〜700px を組んで見て決めた） */
    '.sbw{container-type:inline-size}',
    '@container (max-width:640px){.sb-s:not(.c){font-size:12px;padding:6px 1px}.sb-s.d::before{margin-right:2px}}',
    '@container (max-width:500px){.sb-s:not(.c) .sb-t{display:none}.sb-s.d .sb-k{display:inline}}'
  ].join('\n');
  function html(nodes,o){o=o||{};
    var L=(nodes||[]).filter(function(n){return n&&!(n.cls==='goal'&&!n.t);});
    var num=L.length>=3,h='';
    L.forEach(function(n,k){
      var st=(n.cls==='done')?'d':((n.cls==='now'||n.cls==='fx')?'c':'f');
      var t=String(n.t||''),cur=(st==='c');
      var bar=cur&&typeof n.v==='number'&&/<b[ >]/.test(t);
      h+='<span class="sb-s '+st+(n.cls==='fx'?' fx':'')+'"'+(n.a?' '+n.a:'')+'><span class="sb-n">'+(num?'<b class="sb-k">'+(k+1)+'</b> ':'')+'<span class="sb-t">'+t+'</span></span>'
        +(bar?'<u class="sb-p"><u style="width:'+Math.round(Math.max(0,Math.min(1,n.v))*100)+'%"></u></u>':'')+'</span>';
    });
    var c=+o.cmb||0;
    return '<div class="sbw"><div class="sbar">'+h+'</div><span class="sbcmb">'+(c>=2?c+(o.cmbU||'連続'):'')+'</span></div>'
      +(o.chip?'<div><span class="sb-fuda'+(o.chipCls?' '+o.chipCls:'')+'">'+o.chip+'</span></div>':'');
  }
  window.ktSb={v:'20261222a',css:CSS,html:html};
})();
/*KT-SB:ここまで*/
/*KT-KK:ここから（正＝kyotsu/kiku.css。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
const __KK_CSS=String.raw`/* クロトレの共通部品：音を聞くボタンの見た目（2026-11-30 共通部品化 段2）。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py で index.html（＝student.html）と kyotsu/toku_app.js の印の間に入れる。
   本体＝.ex-spk（自動で鳴ったあとの［もう一回聞く］など）／解く画面の部品＝.eau（生徒が押して聞く）。同じ形を2つの名前に当てている。
   2026-11-29〜30 川上さん：形は本体にそろえる・スピーカーの印を付ける・回数の決まり（章まとめテストなどは2回まで）が分かる点は残す。
   鳴らし方（自動で鳴る／押して聞く・回数の決まりがある／無い）と文字は進め方なので、それぞれの側のまま。
   色は入れ物が渡す：--kk-bg --kk-ink --kk-line（ふだん）--kk-sub（小さい説明）--kk-on --kk-onsub（鳴っている間）--kk-offbg --kk-off --kk-offline（もう押せない）。 */
.ex-spk,.eau{width:100%;background:var(--kk-bg);color:var(--kk-ink);border:1px solid var(--kk-line);border-radius:13px;padding:12px;font-size:14.5px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:7px;font-family:inherit;cursor:pointer;}
.ex-spk i{font-size:19px;}
.ex-spk:active,.eau:active{transform:scale(.99);}
/* 解く画面の部品：1行目＝スピーカーの印・文字・回数の点、2行目＝小さい説明 */
.eau{flex-wrap:wrap;row-gap:2px;box-sizing:border-box;min-height:0;margin:2px 0 8px;line-height:1.5;}
.eau .eau-ic{display:inline-flex;}
.eau .eau-ic svg{width:19px;height:19px;display:block;}
.eau small{flex-basis:100%;order:9;text-align:center;font-size:12px;font-weight:400;color:var(--kk-sub);margin:0;}
.eau .eau-dots{margin-left:3px;}
.eau.on{background:var(--kk-on);color:var(--kk-onink,#fff/*iro:予備*/);border-color:var(--kk-on);}
.eau.on small{color:var(--kk-onsub);}
.eau.done,.eau:disabled{border-color:var(--kk-offline);background:var(--kk-offbg);color:var(--kk-off);cursor:default;}
/* 解く画面の部品には別の用の .done（縦に積む）があり、名前が重なって「放送は終わりました」が縦に積まれていた。横の並びに戻す */
.eau.done{flex-direction:row;gap:7px;row-gap:2px;margin:2px 0 8px;}
/* 鳴っている間の進み具合の帯（ボタンのすぐ下）。2026-12-20 tango/kiku.html も使うので、形を toku_app.js からここへ移した（決まりの核 12＝直す場所は1つ） */
.eau+.eau-bar{height:6px;border-radius:3px;margin:0 0 6px;overflow:hidden;max-width:none;background:var(--kk-bg);}
.eau+.eau-bar i{display:block;height:100%;width:0;transition:width .2s linear;background:var(--kk-on);}`;
/*KT-KK:ここまで*/
/*KT-NK:ここから（正＝kyotsu/narabekae.css。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
const __NK_CSS=String.raw`/* クロトレの共通部品：並べかえの見た目（答えを入れる枠・空きの□・入れた語・下に並ぶ語）。2026-11-29 共通部品化 段2 の3つ目。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py で index.html（＝student.html）と kyotsu/toku_app.js の印の間に入れる。
   本体＝.ro-slots .ro-sl .ro-chip .ro-bank .ro-tok／解く画面の部品＝.eo-slots .eo-sl .eo-chip .eo-bank .eo-tok。同じ決まりを2つの名前に当てている。
   見た目は本体の形が正（選択肢のボタンと同じ考え＝2026-11-29 質問N ア）。指で引っぱって入れかえる動き（本体だけ）・幅のせまい画面で詰める決まり・1語不要の札の置き場所は、それぞれの側に残す。
   色は入れ物が渡す：--nk-bg（枠の地）--nk-line（空きの□の点線）--nk-chipbg --nk-chip（入れた語）--nk-tokline --nk-sf --nk-ink --nk-shadow（下に並ぶ語）--nk-ghost（ドラッグ中の札の影）。札の動きは kyotsu/narabe.js。 */
.ro-slots,.eo-slots{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;min-height:48px;padding:10px 6px;border-radius:14px;background:var(--nk-bg);}
.ro-slots{margin:4px 0 14px;}
.eo-slots{margin:0 0 12px;}
/* 空き□は全部おなじ幅。記号のところだけ細くすると「カンマはここ」が見えてしまう */
.ro-sl,.eo-sl{min-width:58px;height:48px;border:2px dashed var(--nk-line);border-radius:12px;box-sizing:border-box;}
.ro-chip,.eo-chip{height:48px;min-width:58px;padding:0 14px;display:flex;align-items:center;justify-content:center;font-family:inherit;font-size:17px;font-weight:700;border:none;border-radius:12px;background:var(--nk-chipbg);color:var(--nk-chip);box-sizing:border-box;}
.ro-chip,.eo-chip{cursor:grab;touch-action:none;user-select:none;transition:opacity .12s;}
.ro-bank,.eo-bank{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;min-height:48px;margin-bottom:4px;}
.ro-tok,.eo-tok{height:48px;min-width:58px;padding:0 14px;display:flex;align-items:center;justify-content:center;font-family:inherit;font-size:17px;font-weight:700;border:1px solid var(--nk-tokline);border-radius:12px;background:var(--nk-sf);color:var(--nk-ink);cursor:pointer;box-shadow:var(--nk-shadow);box-sizing:border-box;}
/* 枠の中に動かない語（文の頭・終わりなど）があるときは詰める。本体は入れ物に .fx、解く画面の部品は中に .eo-fx があるかで見る */
.ro-slots.fx,.eo-slots:has(.eo-fx){gap:4px;padding:10px 4px;}
.ro-slots.fx .ro-sl,.ro-slots.fx .ro-chip,.eo-slots:has(.eo-fx) .eo-sl,.eo-slots:has(.eo-fx) .eo-chip{min-width:42px;}
.ro-slots.fx .ro-chip,.eo-slots:has(.eo-fx) .eo-chip{padding:0 8px;font-size:16px;}
/* 【A⑤ 2026-10-02】枠の外の語が長い文のとき、1行のまま枠と画面からはみ出していた。入らないときだけ折り返す */
.ro-slots.fx .ro-fx{white-space:normal;max-width:100%;overflow-wrap:anywhere;text-align:center;}
@media (max-width:380px){.ro-slots.fx .ro-chip,.eo-slots:has(.eo-fx) .eo-chip{padding:0 6px;font-size:15px;}.ro-slots.fx .ro-sl,.ro-slots.fx .ro-chip,.eo-slots:has(.eo-fx) .eo-sl,.eo-slots:has(.eo-fx) .eo-chip{min-width:38px;}}
/* 2026-12-01 番号4③（質問BJ ア）：札の動き（kyotsu/narabe.js）は全部の画面で同じ。下の札は入れたあともその場に薄く残す・ドラッグ中の札・枠の外へ出した札 */
.ro-tok:disabled,.eo-tok:disabled{opacity:.35;cursor:default;}
.ro-chip.dragging,.eo-chip.dragging{opacity:.22;}
.ro-chip.ghost,.eo-chip.ghost{position:fixed;pointer-events:none;z-index:99;margin:0;box-shadow:0 10px 26px var(--nk-ghost);transform:scale(1.06);opacity:.96;cursor:grabbing;}
.ro-chip.ghost.out,.eo-chip.ghost.out{opacity:.55;transform:scale(.94);box-shadow:none;}
.ro-chip.leaving,.eo-chip.leaving{opacity:.25;}
/* 2026-12-03 本体（index.html）の部品の外に書いていた、この部品の句読点の札（.pn）・答え合わせの色（.ng/.okc）・まちがえたときのゆれ（.shake）・押したときの縮み（:active）（共通部品化：作る流れ・12 部品の外の決め直し）。ここが正 */
.ro-chip.pn{min-width:38px;padding:0 10px;}
.ro-chip.ng{background:var(--ng-tint);color:var(--ng);cursor:default;}
.ro-chip.okc{background:var(--ok-tint);color:var(--ok);cursor:default;}
.ro-slots.shake{animation:shake .3s;}
.ro-tok.pn{min-width:38px;padding:0 10px;}
.ro-tok:active{transform:scale(.96);}`;
/*KT-NK:ここまで*/
/*KT-SEN:ここから（正＝kyotsu/sentaku.css。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
const __SEN_CSS=String.raw`/* クロトレの共通部品：選択肢のボタンの見た目（2026-11-29 共通部品化 段2 の2つ目）。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py で index.html（＝student.html）と kyotsu/toku_app.js の印の間に入れる。
   本体＝.choice（2列のときは入れ物に .g2）／解く画面の部品＝.ch の中の button（1列のときは入れ物に .long）。同じ決まりを2つの名前に当てている。
   見た目は本体の形が正（2026-11-29 22:45 川上さん・質問N ア）。押したらすぐ答え合わせ（本体）と、選んでからまとめて採点（部品の .sel）のちがいは進め方なので残す。
   色は入れ物が渡す：--sn-line（わく）--sn-sf（地）--sn-ink（字）--sn-ok --sn-okbg --sn-ng --sn-ngbg（答え合わせ）--sn-ac --sn-acbg --sn-acink（選んだ印＝青）。 */
.choice,.ch button{padding:17px;font-family:inherit;font-size:18px;border:1px solid var(--sn-line);border-radius:15px;background:var(--sn-sf);color:var(--sn-ink);cursor:pointer;transition:transform .1s;}
.choice{display:flex;align-items:center;justify-content:center;width:100%;margin-bottom:12px;}
.choice .ci{display:block;width:100%;text-align:center;}  /* ルビが別々のフレックス箱にならないように、中身をまとめる 2026-09-09 */
.choice:active,.ch button:active{transform:scale(.98);}
.choice.correct,.ch button.ok{border-color:var(--sn-ok);background:var(--sn-okbg);color:var(--sn-ok);font-weight:700;}
.choice.correct{animation:pop .35s;}
.choice.wrong,.ch button.ng{border-color:var(--sn-ng);background:var(--sn-ngbg);color:var(--sn-ng);}
.choice.wrong{animation:shake .3s;}
.choice:disabled,.ch button:disabled{cursor:default;}
/* 川上さん承認(2026-07-05 モック)：4択は最長選択肢が10文字以内なら2×2グリッド、超えたら1列 */
.g2,.ch{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.g2{margin-bottom:12px;}
.ch.long{grid-template-columns:1fr;}
.g2 .choice,.ch button{margin-bottom:0;min-height:56px;padding:12px 10px;font-size:17px;text-align:center;line-height:1.45;}
/* 選んだ印（まとめて採点する進め方だけ）＝青。答え合わせの色より後ろに置く */
.ch button.sel{border-color:var(--sn-ac);background:var(--sn-acbg);color:var(--sn-acink);outline:2px solid var(--sn-ac);outline-offset:-1px;font-weight:700;}
/* 【A⑤ 2026-10-02】幅320px以下で長い語（Wednesday など）の右の列がカードの余白まで出ていた */
@media (max-width:340px){.g2,.ch{grid-template-columns:minmax(0,1fr) minmax(0,1fr);}.ch.long{grid-template-columns:minmax(0,1fr);}.g2 .choice,.ch button{font-size:14.5px;padding:12px 5px;}}
/* 2026-12-03 本体（index.html）の部品の外に書いていた、この部品の読解の選択肢（.rd-ch）（共通部品化：作る流れ・12 部品の外の決め直し）。ここが正 */
.choice.rd-ch{flex-direction:column;align-items:flex-start;justify-content:center;text-align:left;font-size:15.5px;padding:12px 14px;margin-bottom:8px}
/* 【A⑤ 2026-10-02】選択肢が折り返すと、ふりがな付きの漢字（ruby）だけが flex の別の段に割れていた（「疲」だけが1行目）。ふつうの文の流れにする */
.choice.rd-ch{display:block}
.choice.rd-ch small{display:block;color:var(--sub);font-size:12.5px;margin-top:2px}
.choice.rd-ch.tried{opacity:.4;border-style:dashed;text-decoration:line-through}
/* 2026-12-20 答える所が2つ以上ある問題（ktCh.rowsHtml）。段は上下。段の頭の印の色：a＝青（ア・◯番目）／i＝だいだい（イ）。○×は段ごと。 */
.ktr-r{margin:10px 0 14px;}
.ktr-h{display:flex;align-items:center;gap:8px;margin-bottom:6px;}
.ktr-t{display:inline-flex;align-items:center;justify-content:center;min-width:30px;height:26px;padding:0 7px;border-radius:7px;font-size:14px;font-weight:800;background:var(--sn-acbg);color:var(--sn-ac);border:1px solid var(--sn-ac);}
.ktr-t.i{background:var(--fix-soft,#fff4df);color:var(--sn-ink);border-color:var(--fix,#d97706);}
.ktr-m{margin-left:auto;font-size:22px;font-weight:800;line-height:1;}
.ktr-m.o{color:var(--sn-ok);}
.ktr-m.x{color:var(--sn-ng);}
.ktr-res{display:flex;flex-direction:column;gap:2px;}
.ktr-ln{display:flex;align-items:baseline;gap:8px;}
.ktr-lm{font-weight:800;width:1.2em;}
.ktr-ln.o .ktr-lm,.ktr-ln.o .ktr-lv{color:var(--sn-ok);}
.ktr-ln.x .ktr-lm,.ktr-ln.x .ktr-lv{color:var(--sn-ng);}
.ktr-lv{font-weight:700;}
.ch.ktr-k{grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:8px;}
.ch.ktr-k button{min-height:46px;padding:8px 4px;}`;
/*KT-SEN:ここまで*/
/*KT-ANC:ここから（正＝kyotsu/ana.css。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
const __AN_CSS=String.raw`/* クロトレの共通部品：文の中の「穴」（答えを入れる所）の見た目。2026-12-01 共通部品化 番号4 の③（質問BI ア）。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py で index.html（＝student.html）と kyotsu/toku_app.js の印 KT-ANC の間に入れる。
   形＝点線の四角。まだ入っていない＝空・選んだ語が入った（テスト・ぐるぐる）＝.in で実線・正解が入った（本体の答え合わせのあと）＝.ok で緑。紙は「（　）」のまま（この部品は画面だけ）。
   色は入れ物が渡す：--an-line（わく）--an-bg（地）--an-ink（字）--an-ok --an-okbg（正解）。大きさも入れ物が渡せる：--an-mw（いちばん短い幅）--an-h（高さ）--an-px（左右の内側）--an-mx（左右の外側）--an-fs（字の大きさ）--an-va（縦の位置）。
   作るのは kyotsu/ana.js の ktAna.html／ktAna.sync。 */
span.kt-ana{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:var(--an-mw,4.2em);height:var(--an-h,1.75em);padding:0 var(--an-px,.45em);margin:0 var(--an-mx,.2em);border:2px dashed var(--an-line);border-radius:9px;background:var(--an-bg);color:var(--an-ink);font-weight:800;font-size:var(--an-fs,1em);line-height:1;vertical-align:var(--an-va,middle);}
span.kt-ana.in{border-style:solid;}
span.kt-ana.ok{border-style:solid;border-color:var(--an-ok);background:var(--an-okbg);color:var(--an-ok);}`;
/*KT-ANC:ここまで*/
/*KT-TI:ここから（正＝kyotsu/toku_iro.css。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
const __TI_CSS=String.raw`/* クロトレの土台：解く画面の部品（kyotsu/toku_app.js・ぐるぐる・章まとめテスト・まとめテスト・スタート診断テスト）の色の変数。2026-12-01 共通部品化 番号6・7。
   正＝このファイル。値を書くのはここだけ。直したら 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py で kyotsu/toku_app.js に入れる（印 KT-TI）。
   部品はページから切り離した中（shadow DOM）で描くので、:host に置く（先生画面のプレビューでも同じ値になる）。
   名前＝--tk-<明るい画面の色の16進>（透明度つきは -a<透明度>）。明るい画面の値＝前の色そのまま。
   暗い画面の値＝前の暗い画面（画面全体を invert(.92) hue-rotate(180deg) で反転）と同じ見え方になるよう、その計算を色1つずつに当てた値（道具 toku_iro_kumu.py・inv.py）。
   暗い画面かどうかは部品が入れ物に付ける印 data-tk-dk（opt.dark のとき）で決める。印刷は必ず明るい値（@media screen の中だけ暗い値）。
   次の段（似た灰色を役目ごとにまとめる）は見た目が少し変わる＝見本を川上さんに見せてから。 */
:host{
  /* 役目の色（2026-12-01 番号6）：字 ink・ink2・sub・faint／線 line2・line／地 bg・bg2・surface／青・緑・赤・注意・紫 */
  --tk-ink:#15161a;
  --tk-ink2:#374151;
  --tk-sub:#6b717c;
  --tk-faint:#9ca3af;
  --tk-line2:#cbd5e1;
  --tk-line:#e5e7eb;
  --tk-bg:#f4f5f8;
  --tk-bg2:#f9fafb;
  --tk-surface:#ffffff;
  --tk-blue:#0a6cff;
  --tk-blue-ink:#0a56cc;
  --tk-blue-line:#bfdbfe;
  --tk-blue-soft:#e8f0ff;
  --tk-ok:#178050;
  --tk-teal:#0f766e;
  --tk-ok-soft:#e6f6ee;
  --tk-ng-ink:#b91c1c;
  --tk-ng:#d13a22;
  --tk-ng-line:#fca5a5;
  --tk-ng-soft:#fbe9e5;
  --tk-warn-ink:#9a3412;
  --tk-warn:#b45309;
  --tk-amber:#f59e0b;
  --tk-amber-line:#fdba74;
  --tk-amber-soft:#fff7ed;
  --tk-purple:#6b21a8;
  --tk-purple-line:#d8b4fe;
  --tk-purple-soft:#f3e8ff;
  --tk-000000-a06:rgba(0,0,0,.06);
  --tk-000000-a08:rgba(0,0,0,.08);
  --tk-000000-a09:rgba(0,0,0,.09);
  --tk-000000-a14:rgba(0,0,0,.14);
  --tk-000000-a2:rgba(0,0,0,.2);
  --tk-000000-a45:rgba(0,0,0,.45);
  --tk-000000-a55:rgba(0,0,0,.55);
  --tk-0000ee:#0000ee;
  --tk-005aff:#005aff;
  --tk-03af7a:#03af7a;
  --tk-0a6cff-a10:rgba(10,108,255,.10);
  --tk-0a6cff-a28:rgba(10,108,255,.28);
  --tk-0b6bff-a35:rgba(11,107,255,.35);
  --tk-141828-a06:rgba(20,24,40,.06);
  --tk-141828-a2:rgba(20,24,40,.2);
  --tk-1faa6b-a15:rgba(31,170,107,.15);
  --tk-2563eb-a14:rgba(37,99,235,.14);
  --tk-2563eb-a15:rgba(37,99,235,.15);
  --tk-60a5fa-a2:rgba(96,165,250,.2);
  --tk-767676:#767676;
  --tk-788091-a16:rgba(120,128,145,.16);
  --tk-8a6410:#8a6410;
  --tk-990099:#990099;
  --tk-b8892a:#b8892a;
  --tk-b8902f:#b8902f;
  --tk-c2410c:#c2410c;
  --tk-caa24a:#caa24a;
  --tk-caa24a-a0:rgba(202,162,74,0);
  --tk-caa24a-a18:rgba(202,162,74,.18);
  --tk-e0533c-a13:rgba(224,83,60,.13);
  --tk-e0574b-a12:rgba(224,87,75,.12);
  --tk-e0574b-a3:rgba(224,87,75,.3);
  --tk-e3c477:#e3c477;
  --tk-e8a317-a25:rgba(232,163,23,.25);
  --tk-efefef:#efefef;
  --tk-f0b429-a75:rgba(240,180,41,.75);
  --tk-f0fdf4-a75:rgba(240,253,244,.75);
  --tk-f6aa00:#f6aa00;
  --tk-facc15-a55:rgba(250,204,21,.55);
  --tk-facc15-a9:rgba(250,204,21,.9);
  --tk-ff4b00:#ff4b00;
  --tk-ffff00:#ffff00;
  --tk-ffffff-a6:rgba(255,255,255,.6);
  --tk-ffffff-a75:rgba(255,255,255,.75);
  --tk-ffffff-a95:rgba(255,255,255,.95);
  --tk-000000-a07:rgba(0,0,0,.07);
  --tk-1faa6b-a11:rgba(31,170,107,.11);
  --tk-7fd6c9:#7fd6c9;
  --tk-9d174d:#9d174d;
  --tk-caa24a-a14:rgba(202,162,74,.14);
  --tk-db2777:#db2777;
  --tk-e0b84a:#e0b84a;
  --tk-f9a8d4:#f9a8d4;
  --tk-fdf2f8:#fdf2f8;
}
@media screen{:host([data-tk-dk]){
  /* 役目の色（2026-12-01 番号6）：字 ink・ink2・sub・faint／線 line2・line／地 bg・bg2・surface／青・緑・赤・注意・紫 */
  --tk-ink:#d7d8db;
  --tk-ink2:#adb6c3;
  --tk-sub:#878c96;
  --tk-faint:#5d636d;
  --tk-line2:#313a44;
  --tk-line:#27292c;
  --tk-bg:#1c1d1f;
  --tk-bg2:#18191a;
  --tk-surface:#141414;
  --tk-blue:#4fa1ff;
  --tk-blue-ink:#6fafff;
  --tk-blue-line:#213856;
  --tk-blue-soft:#1b222f;
  --tk-ok:#52aa82;
  --tk-teal:#57ada7;
  --tk-ok-soft:#15231c;
  --tk-ng-ink:#ff9b9b;
  --tk-ng:#ff8773;
  --tk-ng-line:#8a4141;
  --tk-ng-soft:#30211e;
  --tk-warn-ink:#f49f82;
  --tk-warn:#dd8b4d;
  --tk-amber:#a25900;
  --tk-amber-line:#773f04;
  --tk-amber-soft:#201911;
  --tk-purple:#e2a4ff;
  --tk-purple-line:#5c3e7c;
  --tk-purple-soft:#2a2134;
  --tk-000000-a06:rgba(235,235,235,.06);
  --tk-000000-a08:rgba(235,235,235,.08);
  --tk-000000-a09:rgba(235,235,235,.09);
  --tk-000000-a14:rgba(235,235,235,.14);
  --tk-000000-a2:rgba(235,235,235,.2);
  --tk-000000-a45:rgba(235,235,235,.45);
  --tk-000000-a55:rgba(235,235,235,.55);
  --tk-0000ee:#ceceff;
  --tk-005aff:#60abff;
  --tk-03af7a:#0b9c6f;
  --tk-0a6cff-a10:rgba(79,161,255,.10);
  --tk-0a6cff-a28:rgba(79,161,255,.28);
  --tk-0b6bff-a35:rgba(81,161,255,.35);
  --tk-141828-a06:rgba(211,214,227,.06);
  --tk-141828-a2:rgba(211,214,227,.2);
  --tk-1faa6b-a15:rgba(32,149,96,.15);
  --tk-2563eb-a14:rgba(105,157,255,.14);
  --tk-2563eb-a15:rgba(105,157,255,.15);
  --tk-60a5fa-a2:rgba(52,110,182,.2);
  --tk-767676:#878787;
  --tk-788091-a16:rgba(121,128,142,.16);
  --tk-8a6410:#b3934d;
  --tk-990099:#ffa1ff;
  --tk-b8892a:#9a7222;
  --tk-b8902f:#916f1e;
  --tk-c2410c:#f98c60;
  --tk-caa24a:#805f15;
  --tk-caa24a-a0:rgba(128,95,21,0);
  --tk-caa24a-a18:rgba(128,95,21,.18);
  --tk-e0533c-a13:rgba(236,117,98,.13);
  --tk-e0574b-a12:rgba(229,114,104,.12);
  --tk-e0574b-a3:rgba(229,114,104,.3);
  --tk-e3c477:#5e4404;
  --tk-e8a317-a25:rgba(148,90,0,.25);
  --tk-efefef:#222222;
  --tk-f0b429-a75:rgba(129,79,0,.75);
  --tk-f0fdf4-a75:rgba(17,28,20,.75);
  --tk-f6aa00:#955500;
  --tk-facc15-a55:rgba(108,69,0,.55);
  --tk-facc15-a9:rgba(108,69,0,.9);
  --tk-ff4b00:#ff7435;
  --tk-ffff00:#333300;
  --tk-ffffff-a6:rgba(20,20,20,.6);
  --tk-ffffff-a75:rgba(20,20,20,.75);
  --tk-ffffff-a95:rgba(20,20,20,.95);
  --tk-000000-a07:rgba(235,235,235,.07);
  --tk-1faa6b-a11:rgba(32,149,96,.11);
  --tk-7fd6c9:#0e584d;
  --tk-9d174d:#ffa1ce;
  --tk-caa24a-a14:rgba(128,95,21,.14);
  --tk-db2777:#ff80c3;
  --tk-e0b84a:#714f00;
  --tk-f9a8d4:#7f3b60;
  --tk-fdf2f8:#241b20;
}}`;
/*KT-TI:ここまで*/
/* 2026-12-05 式の矢印の見た目（解く画面の部品と、ぐるぐるの一覧 guru/gg_shell.js の両方がこれを使う＝ここ1か所。色は --gs1・--gs2、決まっていない所では朱・青） */
var __GAR_CSS=".garh{position:relative;padding-top:44px!important}.garhd{padding-bottom:40px!important}svg.garsv{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}.garp{fill:none;stroke:var(--gs1,var(--tk-ff4b00));stroke-width:1.7}.garf{fill:var(--gs1,var(--tk-ff4b00))}.garp.garp2{stroke:var(--gs2,var(--tk-005aff))}.garf.garf2{fill:var(--gs2,var(--tk-005aff))}.gart.gart2{fill:var(--gs2,var(--tk-005aff))}.gart{font-size:12px;fill:var(--gs1,var(--tk-ff4b00));paint-order:stroke;stroke:var(--tk-surface);stroke-width:4px}";
/* 2026-12-05 式の矢印の描き方（数式の色と矢印の印・矢印をかぶせる・描く・描き直しの見張り）。解く画面（tokuMount）とぐるぐるの一覧（guru/gg_shell.js）の両方がこれを使う＝ここ1か所。前は tokuMount の中にあって外から使えなかった（12-05t の事故） */
const __gMAC={'\\UA':'\\htmlClass{gsa}{#1}','\\UB':'\\htmlClass{gsb}{#1}','\\UC':'\\htmlClass{gsc}{#1}','\\UD':'\\htmlClass{gsd}{#1}','\\UE':'\\htmlClass{gse}{#1}','\\UR':'\\htmlClass{gsr}{#1}','\\AF':'\\htmlData{af=#1}{#2}','\\AT':'\\htmlData{at=1}{#1}','\\ATD':'\\htmlData{atd=1}{#1}','\\AFB':'\\htmlData{afb=#1}{#2}','\\ATB':'\\htmlData{atb=1}{#1}','\\ATDB':'\\htmlData{atdb=1}{#1}'};
const __gRowK=k=>{const c=k.closest('.eql,.eqr');if(!c)return [k];const l=c.classList.contains('eql')?c:c.previousElementSibling,r=c.classList.contains('eqr')?c:c.nextElementSibling;return [l,r].filter(x=>x&&x.classList&&(x.classList.contains('eql')||x.classList.contains('eqr'))).flatMap(x=>[...x.querySelectorAll('.katex')]);};
const __gDeco=(root,hs)=>{   /* hs＝矢印をかぶせる所の候補（渡さなければ今までどおり。ぐるぐるの一覧の表は 'td,th,…'）2026-12-05 */
try{root.querySelectorAll('.katex').forEach(k=>{const n=new Set(__gRowK(k).flatMap(x=>[...x.querySelectorAll('.gsa,.gsb,.gsc,.gsd,.gse')]).map(e=>e.className.match(/gs[a-e]/)[0]));if(n.size>=3&&k.querySelector('.gsa,.gsb,.gsc,.gsd,.gse'))k.classList.add('gnum');
  if(k.querySelector('[data-af],[data-afb]')){const host=k.closest(hs||'.we,.eqr,.eqc,div')||k.parentNode;host.classList.add('garh');if(k.querySelector('[data-atd],[data-atdb]'))host.classList.add('garhd');if(host.closest('.gbox')||(hs&&/^T[DH]$/.test(host.tagName))){k.classList.add('garK');if(k.querySelector('[data-atd],[data-atdb]'))k.classList.add('garKd');}__gArrObs(host);}});}catch(e){}};
const __gCX=(e,dir)=>{const c=[...e.children].filter(x=>!x.classList.contains('mspace'));let l=1e9,r=-1e9;(c.length?c:[e]).forEach(x=>{const b=x.getBoundingClientRect();if(b.width){l=Math.min(l,b.left);r=Math.max(r,b.right);}});if(r<l){const b=e.getBoundingClientRect();l=b.left;r=b.right;}
 const it=e.querySelector('.mathnormal')&&!e.querySelector('.mord:not(.mathnormal)');const fs=parseFloat(getComputedStyle(e).fontSize)||16;const tx=e.textContent||'',tall=dir>0?/[bdfhklt0-9A-Z]/.test(tx):/[gjpqy]/.test(tx);return (l+r)/2+(it?dir*(tall?0.15:0.06)*fs:0);};
const __gMv=l=>l==='移項'||/辺へ$/.test(l||'');
const __gMvX=t=>{if(!t._gmv){t._gmv=1;t.style.marginRight='0.8em';}const b=t.getBoundingClientRect(),fs=parseFloat(getComputedStyle(t).fontSize)||16;return b.right+0.42*fs;};
/* 2026-12-22 修正メモ箱 8ng7「文字かさなってる」：紙の矢印の札の置き場所。いつもは矢印の右どなり（決まり47）。そこに式の字（分数の上下など）があるときだけ、式の右はし → 矢印の外側（上か下）の順にずらす。どこも空いていなければ今までどおり */
const __gLabAt=(host,R,lab,x0,y0,xm,yo)=>{try{const w=[...lab].reduce((n,c)=>n+(c.charCodeAt(0)>255?12:7),0);const K=[...host.querySelectorAll('.katex-html .mord,.katex-html .mbin,.katex-html .mrel,.katex-html .mopen,.katex-html .mclose')].filter(e=>!e.children.length||e.classList.contains('mathnormal')).map(e=>e.getBoundingClientRect()).filter(b=>b.width).map(b=>({l:b.left-R.left,r:b.right-R.left,t:b.top-R.top+b.height*.25,b:b.bottom-R.top-b.height*.25}));
 const hit=(l,y)=>K.some(k=>Math.min(k.r,l+w)-Math.max(k.l,l)>1&&Math.min(k.b,y+2)-Math.max(k.t,y-11)>1);if(!hit(x0,y0))return [x0,y0,'start'];const xe=Math.max(...K.map(k=>k.r))+8;if(xe+w<=R.width&&!hit(xe,y0))return [xe,y0,'start'];if(!hit(xm-w/2,yo))return [xm,yo,'middle'];}catch(e){}return [x0,y0,'start'];};
/* 2026-12-25 矢印の始まりと先の高さ。分数は箱の高さが1行ぶんしか無く、矢印の先が分子の字の上に乗っていた → 分数だけ、上（下）の字の端の外で止める */
const __gFrY=(e,dir)=>{const b=e.getBoundingClientRect(),y0=dir>0?b.top+2:b.bottom-2;if(!e.querySelector('.mfrac'))return y0;let y=y0;e.querySelectorAll('.mfrac .mord,.mfrac .mbin,.mfrac .mopen').forEach(s=>{if(s.children.length)return;const q=s.getBoundingClientRect();if(q.width)y=dir>0?Math.min(y,q.top+q.height*.2-3):Math.max(y,q.bottom-q.height*.2+3);});return y;};
const __gArrDraw=(host,d)=>{host.querySelectorAll(':scope>svg.garsv').forEach(s=>s.remove());const R=host.getBoundingClientRect();if(!R.width)return;
 const NS='http://www.w3.org/2000/svg';const sv=document.createElementNS(NS,'svg');sv.setAttribute('class','garsv');sv.setAttribute('width',R.width);sv.setAttribute('height',R.height);let s='<defs><marker id="garm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 L3,5 z" class="garf"/></marker><marker id="garm2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 L3,5 z" class="garf garf2"/></marker></defs>';
 [['af','at','atd'],['afb','atb','atdb']].forEach(([F,T,TD],gi)=>host.querySelectorAll('[data-'+F+']').forEach(f=>{const lab=f.dataset[F]||'';const ts=[...host.querySelectorAll('[data-'+T+'],[data-'+TD+']')];
  [[ts.filter(t=>t.dataset[T]),1],[ts.filter(t=>t.dataset[TD]),-1]].forEach(([arr,dir])=>{const P=arr.map(t=>{return{x1:__gCX(f,dir)-R.left,x2:(__gMv(lab)?__gMvX(t):__gCX(t,dir))-R.left,ya:__gFrY(f,dir)-R.top,yb:__gFrY(t,dir)-R.top}}).sort((p,q)=>Math.abs(p.x2-p.x1)-Math.abs(q.x2-q.x1));
   P.forEach((p,k)=>{const h=12+k*14,base=dir>0?Math.min(p.ya,p.yb):Math.max(p.ya,p.yb),top=base-dir*h;s+=`<path d="M${p.x1},${p.ya} C${p.x1},${top} ${p.x2-(p.x2-p.x1)*0.2},${top} ${p.x2},${p.yb-dir}" class="garp${gi?' garp2':''}" marker-end="url(#garm${gi?'2':''})"/>`;
    if(lab&&k===P.length-1&&(dir>0||!ts.some(t=>t.dataset[T]))){const wsp=!!host.closest('.wsp');if(wsp){const xr=Math.max(p.x1,p.x2,...P.map(q=>Math.max(q.x1,q.x2)))+8;const [tx,ty,an]=__gLabAt(host,R,lab,xr,dir>0?base-h+10:base+h,Math.max((p.x1+p.x2)/2,lab.length*6+2),dir>0?base-h-5:base+h+13);s+=`<text x="${tx}" y="${ty}" class="gart${gi?' gart2':''}" text-anchor="${an}">${lab}</text>`;}else{const xm=Math.max((p.x1+p.x2)/2,lab.length*6+2);s+=`<text x="${xm}" y="${dir>0?base-h-6:base+h+12}" class="gart${gi?' gart2':''}" text-anchor="middle">${lab}</text>`;}}});});}));
 sv.innerHTML=s;host.appendChild(sv);const kw=!!host.closest('.wsp');if(!host.closest('.gbox')&&(!kw||host.querySelector('[data-at] .mfrac,[data-af] .mfrac,[data-atb] .mfrac,[data-afb] .mfrac'))){const cur=parseFloat(getComputedStyle(host).paddingTop)||0;if(host._gp0==null)host._gp0=cur;let m=1e9;sv.querySelectorAll('.garp,.gart').forEach(e=>{const q=e.getBoundingClientRect();if(q.width||q.height)m=Math.min(m,q.top-R.top);});if(m<1e9){const P=Math.max(host._gp0,Math.ceil(cur-m+2));if(Math.abs(P-cur)>0.5&&(d||0)<3){host.style.setProperty('padding-top',P+'px','important');__gArrDraw(host,(d||0)+1);}}}};
/* 2026-11-05 ジョブス：矢印を描いたあとで式の字の幅が変わる（KaTeX の字が遅れて読まれる）と、行の幅は変わらないので ResizeObserver が描き直さず、矢印の始まりが符号から左へずれた（川上さん 12:23「分配法則の矢印の始まりがマイナスからズレてる」）。0.3・1・2.5 秒後と、字を読み終えたときにも描き直す */
/* 2026-12-05 iPad で固まる件（福島くん・松野さん、ぐるぐるの紙の答え合わせ・類題、ResizeObserver loop のエラーつき）：矢印を描くと枠の上の余白と中身が変わり、それをまた見張りが拾って描き直す、が止まらなかった。
   幅が変わったときだけ、次の描画の前に1回だけ描き直す（高さ・余白の変化は自分で起こしたものなので拾わない） */
const __gArrObs=host=>{if(host._gro)return;host._gro=1;try{let lw=-1,q=0;new ResizeObserver(()=>{const w=host.clientWidth;if(w===lw||q)return;lw=w;q=1;requestAnimationFrame(()=>{q=0;if(host.isConnected)__gArrDraw(host);});}).observe(host);}catch(e){__gArrDraw(host);}[300,1000,2500].forEach(t=>setTimeout(()=>{if(host.isConnected)__gArrDraw(host);},t));};   /* 2026-12-05 部品の外へ出したとき：字を読み終えたときの描き直し（document.fonts）を外した。部品の中では document が影の中の代わりで fonts が無く、もともと動いていなかった（今までと同じ動き）。動かすと、消えた画面の分までページに見張りが残る */
window.ktArr={mac:__gMAC,deco:__gDeco,draw:__gArrDraw,obs:__gArrObs,css:__GAR_CSS};
var WS_CSS="/* 2026-12-28 解説の中の動く図（kt-ug） */.ktug{display:block;clear:both;margin:16px 0;min-height:420px;max-width:760px}.ktug.on{min-height:0}.ktug svg{margin:0}@media(max-width:560px){.ktug{margin:14px 0}}.ktugng{min-height:48px;padding:8px 14px;border:2px solid var(--tk-blue);border-radius:12px;background:none;color:inherit;font:inherit;font-weight:700}/* 2026-12-25 解説の［立体を動かす］（kt-rt） */.ktrt{display:block;margin:10px 6px}.ktrt button{display:flex;align-items:center;gap:10px;width:max-content;max-width:100%;min-height:52px;padding:4px 14px 4px 4px;border:1.5px solid var(--tk-blue);border-radius:12px;background:color-mix(in srgb,var(--tk-blue) 9%,var(--tk-surface));color:var(--tk-blue);font:inherit;cursor:pointer;touch-action:manipulation;text-align:left}.ktrt canvas{flex:none;width:57px;height:44px;border-radius:10px;background:#fff/*iro:図*/}.ktrt .t{display:flex;align-items:center;gap:7px;min-width:0}.ktrt b{word-break:keep-all;font-size:15px;font-weight:700;line-height:1.35}.ktrt svg{width:20px;height:20px;flex:none}/* 2026-12-23 1つの座標にまとめたグラフ（st.g1） */.g1w{margin:6px 0 10px;text-align:center}.g1w svg.gk1{width:100%;max-width:330px;height:auto;display:inline-block}.g1b>.ch{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.g1b>.ch button{text-align:center;justify-content:center;padding:12px 0;min-width:0;width:auto;margin:0;font-weight:800;font-size:17px}.wr-chs .g1w svg.gk1{width:260px;max-width:100%}.wr-chs .g1w{text-align:left}.wsp .grq svg.gk1{width:58mm;height:auto}/* ブラウザの決まりの色（2026-12-01 番号7） */:where(button){color:var(--tk-ink);background-color:var(--tk-efefef);border-color:var(--tk-ink)}:where(input,textarea){color:var(--tk-ink);background-color:var(--tk-surface);border-color:var(--tk-767676)}:where(select){color:var(--tk-ink);background-color:var(--tk-efefef);border-color:var(--tk-767676)}:where(a){color:var(--tk-0000ee)}:where(mark){color:var(--tk-ink);background-color:var(--tk-ffff00)}:where(hr){color:var(--tk-sub);border-color:var(--tk-sub)}\n.wres .wr-bh{display:flex;gap:8px;align-items:flex-start;margin:14px 2px 8px;font-size:14.5px;font-weight:700;line-height:1.6}.wres .wr-bh.r{font-weight:400}.wres .wr-bh .wr-bhq{flex:1;min-width:0}.wres .wr-fl .wr-bh:first-of-type{margin-top:10px}.gtk .gtkh{margin-bottom:2px}.gtk .gtkr{line-height:1.6}.gtkw .gtkh{margin-bottom:2px}.gtkw .gtkr{line-height:1.6;white-space:normal}.gnyb{display:inline-block;margin-top:8px;font-size:12px;font-weight:700;color:var(--tk-warn-ink);background:var(--tk-amber-soft);border:1px solid var(--tk-amber-line);border-radius:6px;padding:2px 8px}.gcx.gnyx{flex-wrap:wrap}.gnys{flex-basis:100%;display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin-top:6px;font-size:13px;color:var(--tk-ink2)}.gnys b{font-weight:700}.gnyr{white-space:nowrap}.gnyc{font-size:11px;font-weight:700;border-radius:5px;padding:1px 6px;white-space:nowrap}.gnyc.k{background:var(--tk-ng-soft);color:var(--tk-ng-ink);border:1px solid var(--tk-ng-line)}.gnyc.s{background:var(--tk-blue-soft);color:var(--acink,var(--tk-blue-ink));border:1px solid var(--tk-blue-line)}.gdesk.gnar{display:none}.dv .gwm{clear:both}.gpair{display:flex;align-items:center;gap:8px;margin:4px 0}.gpair .gpf{flex:0 1 auto;min-width:0}.gpair svg.gr{width:100%!important;max-width:190px;height:auto!important}.gpair .gpa{font-size:13px;color:var(--tk-ink2);text-align:center;line-height:1.3;flex:0 0 auto}.gbox.gwide:has(.gbfig){display:grid;grid-template-columns:auto 1fr;column-gap:14px;align-items:start}.gbox.gwide .gbh{grid-column:1/-1}.gbox.gwide .gbfig{grid-column:1;grid-row:2/span 20}.gbox.gwide .gbfig svg{max-width:200px}.gbox.gwide .gbrow,.gbox.gwide .gbtag{grid-column:2;justify-self:start}@media(max-width:480px){.gbox.gwide:has(.gbfig){display:block}}.gphone.gnar{display:block}.gphone.gnar .gbox,.gbox.gnar{float:none;max-width:none;margin:6px 0}.gbox .gbrow.garh{padding-top:0!important}.gbox .gbrow.garhd{padding-bottom:0!important}.gbox .katex.garK{display:inline-block;padding-top:44px}.gbox .katex.garKd{padding-bottom:40px}.gwm{display:flow-root;margin:10px 0 4px;padding:6px 10px 7px 12px;border:1px solid var(--tk-amber-line);border-left:4px solid var(--tk-c2410c);border-radius:8px;background:var(--tk-amber-soft)}.dv .gwm .gwmr.gwmk,.gwm .gwmr.gwmk{font-weight:700;color:var(--tk-ink);margin-top:10px;padding-top:6px;border-top:1px dashed var(--tk-amber-line)}.dv .gwm .gwmh+.gwmr.gwmk,.gwm .gwmh+.gwmr.gwmk{margin-top:3px;padding-top:0;border-top:0}.gwm .gwmx{font-size:14.5px}.gmore{display:inline-block;margin:6px 0;padding:5px 12px;border:1px solid var(--tk-line2);border-radius:999px;background:var(--tk-surface);color:var(--tk-ink2);font-size:13px;font-weight:700;cursor:pointer}.gmorebox[hidden]{display:none}.sheet .ktrt,.sheet .ktug,#v-a .ktrt,#v-a .ktug,#v-q .ktrt,#v-q .ktug,.sheet .gmore,.sheet .gmorebox,#v-a .gmore,#v-a .gmorebox,#v-q .gmore,#v-q .gmorebox{display:none!important}@media print{.gmore,.gmorebox{display:none!important}}.gbox .gbh{font-size:12px;font-weight:700;color:var(--tk-ink2);margin:0 0 2px;letter-spacing:.02em}.gwm .gwmh{font-size:12.5px;font-weight:700;color:var(--tk-c2410c);margin:0 0 2px;letter-spacing:.02em}.dv .gwm .wt,.gwm .gwmr{font-size:13.5px;color:var(--tk-ink);margin:3px 0 0;font-weight:400;line-height:1.6}.gbox .katex{white-space:nowrap}.eqg .eqnt{display:none}@media(max-width:600px){.eqg .eqnt{display:block;grid-column:1/-1;font-size:12px;color:var(--sub,var(--tk-ink2));line-height:1.4;padding:2px 0 0 1.2em}.eqg .eqn{display:none}.eqg,.wsp .eqg,#v-a .eqg{grid-template-columns:max-content 1fr!important}}:host,.wsp,.app{--gs1:var(--tk-ff4b00);--gs2:var(--tk-005aff);--gs3:var(--tk-03af7a);--gs4:var(--tk-990099);--gs5:var(--tk-f6aa00)}.gsa,.gsb,.gsc,.gsd,.gse,.gsr{position:relative;border-bottom:3px solid var(--gs1)}.gsb{border-bottom-color:var(--gs2)}.gsc{border-bottom-color:var(--gs3)}.gsd{border-bottom-color:var(--gs4)}.gse{border-bottom-color:var(--gs5)}.gnum .gsa::after,.gnum .gsb::after,.gnum .gsc::after,.gnum .gsd::after,.gnum .gse::after{position:absolute;left:50%;transform:translateX(-50%);top:100%;margin-top:1px;font:700 10px/1 sans-serif}.gnum .gsa::after{content:'①';color:var(--gs1)}.gnum .gsb::after{content:'②';color:var(--gs2)}.gnum .gsc::after{content:'③';color:var(--gs3)}.gnum .gsd::after{content:'④';color:var(--gs4)}.gnum .gse::after{content:'⑤';color:var(--gs5)}.gnum{padding-bottom:10px}.katex.gnum{display:inline-block;padding-bottom:13px}"+__GAR_CSS+".gbox{float:right;clear:right;max-width:46%;margin:2px 0 8px 14px;padding:6px 10px;border:1px solid var(--tk-line2);border-radius:8px;background:var(--tk-bg)}.gbox .gbrow{margin:3px 0}.gbtag{display:inline-block;font-size:12px;color:var(--tk-ink);font-weight:700;border:1px solid var(--tk-faint);border-radius:4px;padding:0 5px;margin:3px 0}.gbfig svg{max-width:100%;height:auto}.dv::after{content:'';display:block;clear:both}@media(max-width:600px){.gbox{float:none;max-width:none;margin:6px 0}.gdesk{display:none}}@media(min-width:601px){.gphone{display:none}}.gcvt .gdi{display:inline-flex;vertical-align:middle;margin:0 0 5px 10px;gap:6px}.gcvt .gdi span{width:30px;height:30px;font-size:15px}.wres .dfx-hk.hide{opacity:0;animation:none}.mfrac .gsa,.mfrac .gsb,.mfrac .gsc,.mfrac .gsd,.mfrac .gse,.mfrac .gsr{border-bottom:0!important;box-shadow:inset 0 -3px 0 var(--gk,var(--gs1))}.mfrac .gsb{--gk:var(--gs2)}.mfrac .gsc{--gk:var(--gs3)}.mfrac .gsd{--gk:var(--gs4)}.mfrac .gse{--gk:var(--gs5)}.mfrac .gsa::after,.mfrac .gsb::after,.mfrac .gsc::after,.mfrac .gsd::after,.mfrac .gse::after{display:none}.katex:has(.mfrac .gsa,.mfrac .gsb,.mfrac .gsc,.mfrac .gsd,.mfrac .gse,.mfrac .gsr){display:inline-block;margin:.25em 0}.gsa:has(.minner,.mfrac),.gsb:has(.minner,.mfrac),.gsc:has(.minner,.mfrac),.gsd:has(.minner,.mfrac),.gse:has(.minner,.mfrac),.gsr:has(.minner,.mfrac){display:inline-block}.katex .munder .sizing.reset-size6.size3{font-size:.9em}.gnchh{font-size:12.5px;font-weight:700;color:var(--sub,var(--tk-sub));margin:6px 0 4px}.gnch{display:flex;flex-wrap:wrap;gap:4px 22px;font-size:15px;padding:2px 2px 6px}.gqrow{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;margin:0 0 8px}.gqrow .gcal{margin:0}.wres .dfx-hk.pop.gpf{animation-delay:1.05s}.gwnx,.gwrnx{display:block;width:100%;box-sizing:border-box}.gwnx.left,.gwrnx.left{background:var(--tk-surface);color:var(--tk-blue);border:2px solid var(--tk-blue)}.wres .gwty{font-size:12.5px;color:var(--wr-sub);font-weight:700;margin-bottom:2px}.wres .wr-teach .gtck{margin-top:6px}.app.gg .tres .wr-teach{margin-bottom:10px}.app.gg .tfix.done{display:none}.app.gg .tsec{display:none}.ghd{display:flex;align-items:flex-start;gap:10px;margin:0 0 6px}.gzi{display:inline-block;margin:0 0 0 8px;padding:0 7px;border:1.5px solid var(--tk-ff4b00);border-radius:6px;color:var(--tk-ff4b00);font-size:.86em;font-weight:700;line-height:1.5;vertical-align:baseline}.gzi>span>span{display:inline-block}.gzil{margin:0 0 4px}.gzil .gzi{margin-left:0}.gzi .zp{display:none}.wsp .gzi .za{display:none}.wsp .gzi .zp{display:inline}.ghl{flex:1;min-width:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ghl .tag{font-size:15px;padding:3px 12px}.ghn{font-size:14px;font-weight:700;color:var(--tk-ink2)}.ghs{flex:none;display:flex;align-items:baseline;gap:2px;border:2px solid var(--tk-ink);border-radius:12px;padding:2px 12px;background:var(--tk-surface)}.ghs b{font-size:30px;line-height:1.15}.ghs span{font-size:17px;font-weight:700}.ghs small{font-size:13px;font-weight:700;margin-left:4px}.ghs .ghp{order:-1;margin:0 6px 0 0;color:var(--sub,var(--tk-sub));font-weight:600}.app.gg .tres .hanko{top:2px;right:140px;width:66px;height:66px}.app.gg .tres .hanko span{font-size:19px}@media(max-width:600px){.app.gg .tres .hanko{left:auto;right:4px;top:40px;width:62px;height:62px}.app.gg .tres .hanko span{font-size:16px}}.gteach{border:2px solid var(--tk-warn);background:var(--tk-amber-soft);color:var(--tk-warn-ink);border-radius:12px;padding:8px 14px;margin:6px 0 12px;font-weight:800;font-size:17px}.gteach small{display:block;font-size:13px;font-weight:600;color:var(--tk-warn-ink)}.gtl .gtr{border:1px solid var(--tk-line);border-radius:12px;padding:10px 12px;margin:0 0 10px;background:var(--tk-surface)}.gtr.x{border-color:var(--tk-ng-line)}.gtq{display:flex;gap:10px;align-items:flex-start}.gtm{flex:none;font-size:22px;font-weight:900;line-height:1.2}.gtr.o .gtm{color:var(--ok,var(--tk-ok))}.gtr.x .gtm{color:var(--ng,var(--tk-ng-ink))}.gtb{flex:1;min-width:0}.gtb .stepq{margin-top:4px}.gta{display:flex;gap:14px;flex-wrap:wrap;font-size:14px;margin:6px 0 2px 32px}.gta .gmy{color:var(--ng,var(--tk-ng-ink));font-weight:700}.gta .gok{font-weight:700}.gtr .trh{display:flex;justify-content:flex-end;align-items:center;gap:8px;width:100%;background:none;border:0;padding:2px 0 0;margin:0;cursor:pointer;position:static}.gtr .tro{position:static;border:1.5px solid var(--ac,var(--tk-blue));color:var(--ac,var(--tk-blue));border-radius:8px;padding:3px 14px;font-weight:700;font-size:14px}.gtr .must{position:static}.gtr .trb{margin:8px 0 0 32px;border-top:1px dashed var(--tk-line2);padding-top:8px}.gsv{display:inline-block;vertical-align:middle}.gsv svg{width:96px;height:auto}.gteach{display:block;text-align:left}.gnote-h{border:3px solid var(--tk-ink);border-radius:14px;padding:10px 16px;margin:6px 0 12px;background:var(--tk-surface)}.gnote-h b{font-size:26px;letter-spacing:.06em}.gnote-h small{display:block;font-size:14px;color:var(--tk-ink2);font-weight:600}.gnb{margin:0 0 18px;padding-bottom:12px;border-bottom:1px dashed var(--tk-line2)}.gnote .ch button,.gnote .ch button:disabled{opacity:1!important;color:var(--tk-ink)!important;cursor:default}.phone .gteach.big{display:block;text-align:left;margin:6px 0 12px}.tvg{border:1px solid var(--tk-line2);background:var(--tk-bg2);border-radius:10px;padding:8px 12px;margin:8px 0 10px;font-size:14px}.tvg ol{margin:4px 0 0;padding-left:20px}.gprev{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13.5px;color:var(--tk-ink2);margin:4px 0 8px}.gprev .next{width:auto;margin:0;padding:6px 14px;font-size:14px}.gent>.prog{display:none}.gent .ghl .tag{font-size:24px;padding:4px 16px}.gtrs .gteach{margin-top:4px}.gpc{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 0 32px;font-size:12.5px}.gpc>span{font-weight:700;color:var(--tk-purple);margin-right:2px}.gpc button{border:1.5px solid var(--tk-purple-line);background:var(--tk-purple-soft);color:var(--tk-purple);border-radius:8px;padding:3px 10px;font-size:12.5px;font-weight:700;cursor:pointer;text-align:left}.gall{font-size:30px;font-weight:900;text-align:center;margin:0 0 8px;color:var(--tk-warn);letter-spacing:.06em;text-shadow:0 2px 0 var(--tk-amber-soft)}.ghs.gtt{border:0;padding:0;background:none}.ghs.gtt .ttime{font-size:18px;font-weight:800}.hanko.gdone{border-color:var(--tk-ok);color:var(--tk-ok);background:var(--tk-f0fdf4-a75)}.hanko.gdone span{border-color:var(--tk-ok)}.gen{margin:10px 0 6px}.gen .gcno{font-size:13px}.gro{display:inline-block;background:var(--tk-ink);color:var(--tk-surface);border-radius:10px;padding:2px 14px;font-size:26px;letter-spacing:.02em}.gmeta{font-size:13.5px;color:var(--tk-ink2);margin:6px 0 10px}.gpt{display:flex;flex-direction:column;align-items:flex-start;width:100%;text-align:left;border:2px solid var(--tk-purple);color:var(--tk-purple);background:var(--tk-surface);border-radius:12px;padding:10px 14px;font-weight:800;font-size:16px;margin:4px 0 14px}.gpt small{font-weight:500;font-size:12px;color:var(--sub,var(--tk-ink2))}.gent .ent-ask{margin-top:4px}.gstw{display:flex;align-items:center;gap:16px;margin:4px 0 12px}.gstamp{display:inline-flex;flex-direction:column;align-items:center;border:4px double var(--tk-ok);color:var(--tk-ok);border-radius:14px;padding:6px 16px 5px;transform:rotate(-8deg);background:var(--tk-ok-soft);box-shadow:0 0 0 2px var(--tk-ok-soft)}.gstamp b{font-size:30px;font-weight:900;letter-spacing:.12em;line-height:1.1}.gstamp i{font-style:normal;font-size:11px;font-weight:700;margin-top:2px}.gsts{font-size:15px;font-weight:700;color:var(--tk-ink2)}.ghero{text-align:center;margin:2px 0 6px}.ghsc{display:inline-flex;align-items:baseline;gap:2px;line-height:1}.ghsc b{font-size:54px;font-weight:900;font-variant-numeric:tabular-nums}.ghsc span{font-size:26px;font-weight:800}.ghsc small{font-size:17px;font-weight:700;margin-left:6px}.ghero .gall{font-size:26px;margin:6px 0 0}.app.gg .phone{position:relative}.app.gg .tres .hanko{top:54px;right:auto;left:calc(50% + 92px);width:72px;height:72px}.app.gg .tres .hanko span{font-size:19px}.gteach{display:flex!important;width:auto!important;max-width:none!important;align-self:stretch;margin-left:0!important;margin-right:0!important;box-sizing:border-box;text-align:left;align-items:center;gap:12px;border:1.5px solid var(--ink)!important;background:var(--tk-surface)!important;color:var(--ink)!important;border-radius:12px;padding:8px 14px;margin:8px 0 12px;font-weight:400;font-size:14px}.gteach b{display:block;font-size:17px;font-weight:800;color:var(--ink)}.gteach small{display:block;font-size:13px;font-weight:500;color:var(--sub)!important}.gtic{flex:none;width:36px;height:36px;border-radius:50%;background:var(--w);color:var(--tk-surface);display:flex;align-items:center;justify-content:center}.gtic svg{width:22px;height:22px}.gtl .gtr,.gtl .gtr.x{background:var(--tk-surface)!important;border-color:var(--tk-line)!important}.gtr.x .gtm{color:var(--ng)}.gta .gmy{color:var(--ng)}.app.gg .must{background:none!important;color:var(--ng)!important;border:0!important;padding:0!important;font-size:12px}.app.gg .must.seen{color:var(--sub)!important}.app.gg .q{background:none;border:0;border-bottom:1px solid var(--tk-line);border-radius:0;padding:2px 0 8px}.gnote-h{border-width:2px}.gwhen{text-align:center;font-size:13px;color:var(--sub);margin:0 0 4px}.phone .gtr .trb:not([hidden]){display:block!important}.gks{margin:0 0 10px}.gkb{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--tk-line2);background:var(--tk-surface);border-radius:999px;padding:3px 12px 3px 4px;font-size:13px;font-weight:700;color:var(--ink);cursor:pointer}.gkb svg{width:30px;height:30px}.gkb.on{border-color:var(--ink)}.gkbub{position:relative;border:1.5px solid var(--ink);background:var(--tk-surface);border-radius:14px;padding:10px 14px;margin:10px 0 0;font-size:14px;line-height:1.75}.gkbub:before{content:;position:absolute;top:-9px;left:22px;width:14px;height:14px;background:var(--tk-surface);border-left:1.5px solid var(--ink);border-top:1.5px solid var(--ink);transform:rotate(45deg)}.gkk+.gkk{margin-top:8px;padding-top:8px;border-top:1px dashed var(--tk-line)}.gkk b{display:block;font-size:14px}.gprev .gpvl{color:var(--sub)}.gprev .gpvs{font-size:20px;font-weight:900}.gprev .gpvs small{font-size:13px;font-weight:700}@media(max-width:600px){.app.gg .tres .hanko{left:auto!important;right:6px!important;top:42px!important;width:60px!important;height:60px!important}.app.gg .tres .hanko span{font-size:15px!important}}.gtk{cursor:pointer;background:var(--tk-788091-a16);border-radius:5px;padding:0 4px;white-space:nowrap}.gtk.on{background:var(--tk-2563eb-a15)}.gtk-pop{position:absolute;z-index:70;display:flex;align-items:flex-start;gap:10px;background:var(--tk-surface);border:1.5px solid var(--ink);border-radius:16px;box-shadow:0 12px 32px var(--tk-141828-a2);padding:12px 38px 12px 10px;box-sizing:border-box;text-align:left;animation:gtkIn .16s ease-out}@keyframes gtkIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}.gtk-pop:before{content:;position:absolute;top:-8px;left:var(--ax,40px);width:13px;height:13px;background:var(--tk-surface);border-left:1.5px solid var(--ink);border-top:1.5px solid var(--ink);transform:rotate(45deg)}.gtk-pop.up:before{top:auto;bottom:-8px;transform:rotate(225deg)}.gtk-ch{flex:none;width:58px;height:58px;margin-top:2px}.gtk-ch svg{width:58px;height:58px}.gtk-bub{position:relative;flex:1;min-width:0;background:var(--tk-bg2);border:1.5px solid var(--tk-line2);border-radius:14px;padding:9px 12px}.gtk-bub:before{content:;position:absolute;left:-8px;top:18px;width:12px;height:12px;background:var(--tk-bg2);border-left:1.5px solid var(--tk-line2);border-bottom:1.5px solid var(--tk-line2);transform:rotate(45deg)}.gtk-q{font-size:16px;font-weight:800;margin-bottom:3px}.gtk-in{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}.gtk-t{flex:1 1 220px;font-size:14.5px;line-height:1.8}.gtk-fig{flex:none}.gtk-fig svg{display:block}.gtk-x{position:absolute;top:4px;right:6px;width:30px;height:30px;border:0;background:none;color:var(--sub);font-size:20px;cursor:pointer}@media(max-width:600px){.gtk-pop{gap:6px;padding:10px 30px 10px 6px}.gtk-ch,.gtk-ch svg{width:40px;height:40px}.gtk-bub{padding:8px 10px}.gtk-t{font-size:14px}}.gtk-coach{position:absolute;z-index:71;background:var(--ink);color:var(--tk-surface);font-size:12.5px;font-weight:700;border-radius:10px;padding:8px 12px;box-shadow:0 6px 18px var(--tk-000000-a2);white-space:nowrap}.gtk-coach:before{content:;position:absolute;top:-6px;left:var(--ax,16px);border:6px solid transparent;border-top:0;border-bottom-color:var(--ink)}.gtk-coach b{color:var(--tk-e3c477)}.app.gg .gtk{display:inline;background:none;border-radius:0;padding:0 0 1px;margin:0;border-bottom:2px dotted var(--tk-blue);white-space:nowrap}.app.gg .gtk.on{background:var(--tk-blue-soft)}.app.gg .gtk-pop{padding:12px 38px 12px 12px}.app.gg .gtk-bub{background:none;border:0;padding:0}.app.gg .gtk-bub:before{display:none}.app.gg .gtr .trh{display:flex;justify-content:center;align-items:center;gap:10px;width:100%;margin:8px 0 0;padding:0;background:none;border:0}.app.gg .gtr .tro{flex:1;display:block;text-align:center;border:2px solid var(--w);color:var(--w);background:var(--tk-surface);border-radius:12px;padding:10px 0;font-size:16px;font-weight:800}.app.gg .gtr.x .trh:has(.must:not(.seen)) .tro{background:var(--w);color:var(--tk-surface)}.app.gg .gtr .must{flex:none}.app.gg .gtk-pop.gside:before{top:var(--ay,20px);left:-8px;transform:rotate(-45deg)}.app.gg .gtk-pop.gside .gtk-in{flex-direction:column}.app.gg .gtk-pop.gside .gtk-t{flex:none}.gnr{margin:10px 0 14px;border:1.5px solid var(--tk-line);border-radius:12px;padding:8px 10px;background:var(--tk-surface)}.gnrh{font-weight:800;font-size:15px;margin:0 0 6px}.gnri{display:flex;gap:8px;align-items:flex-start}.gnri img{display:block;height:auto;border-radius:6px;min-width:0}.gnra{flex:410 1 0}.gnrb{flex:788 1 0}@media(max-width:600px){.gnri{flex-direction:column}.gnri img{width:100%}}.gnfx b .gnR,.gnR{display:inline;margin:0;font-size:inherit;font-weight:800;color:var(--acink,var(--tk-blue-ink));background:var(--tk-2563eb-a14);border-radius:4px;padding:0 4px}.app.dark .gnfx b .gnR{color:var(--tk-blue-line);background:var(--tk-60a5fa-a2)}.gcal{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 0 10px;vertical-align:middle;font-size:12px}.gqh{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 6px}.gqht{font-weight:500}.gqh .gcal{margin-left:auto}.gcalt{font-size:13px;font-weight:700;border:1.5px solid var(--tk-ink2);border-radius:6px;padding:1px 8px}.gcalr{font:inherit;font-size:13px;font-weight:700;color:var(--w);background:var(--tk-surface);border:1.5px solid var(--w);border-radius:999px;padding:2px 12px;cursor:pointer;box-shadow:0 1px 0 var(--w)}.gcalr i{font-style:normal;display:inline-block;transition:transform .15s}.gcal.open .gcalr i{transform:rotate(180deg)}.gcalr0{font-size:13px;font-weight:700}.gcali{display:none;flex:0 0 100%}.gcali{position:relative}.gcalx{position:absolute;top:6px;left:8px;z-index:1;font-size:12px;font-weight:800;line-height:1.5;color:var(--tk-ink2);background:var(--tk-surface);border:1.5px solid var(--tk-ink2);border-radius:6px;padding:0 6px}.gcali svg{max-width:300px}.gcal.open .gcali{display:block}.gtck{display:flex;flex-wrap:wrap;align-items:center;gap:4px 4px;margin-top:6px;padding-top:6px;border-top:1px dashed var(--tk-line2);font-size:13px;color:var(--ink)}.gtckh{font-weight:800;margin-right:8px}.gtck i{font-style:normal;display:inline-flex;align-items:center;gap:4px}.gtck i+i::before{content:'・';color:var(--sub)}.gnfx{margin-top:10px;padding-top:10px;border-top:1px dashed var(--tk-line2)}.gnfx b{display:block;font-size:16px;letter-spacing:0}.gnfx span{display:block;font-size:13px;color:var(--sub);font-weight:500;margin-top:2px}.gnfs{margin-top:8px;max-width:640px}.gnfs svg,.gnrs svg,.gcali svg{display:block;width:100%;height:auto}.gnri{display:flex;flex-direction:row;gap:14px;align-items:center}.gnrs{flex:5 1 0;min-width:0}.gnrl{flex:3 1 0;margin:0;padding:0;list-style:none;counter-reset:g}.gnrl li{counter-increment:g;position:relative;padding:4px 0 4px 34px;font-size:15px;font-weight:700}.gnrl li::before{content:counter(g);position:absolute;left:0;top:3px;width:24px;height:24px;border:1.6px solid var(--tk-sub);border-radius:50%;text-align:center;line-height:22px;font-size:14px;color:var(--tk-ink2);background:var(--tk-surface)}.gnrl li span{display:block;font-size:13px;font-weight:500;color:var(--sub)}@media(max-width:600px){.gnri{flex-direction:column;align-items:stretch}}.gcvh{margin:2px 0 12px}.gcvk{font-size:12.5px;color:var(--tk-ink2)}.gcvt{font-size:28px;font-weight:900;line-height:1.2;margin:2px 0;color:var(--tk-ink)}.gcvs{font-size:15px;font-weight:700;color:var(--tk-ink)}.gcvs small{display:block;font-size:12.5px;font-weight:500;color:var(--sub,var(--tk-sub))}.gdots{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}.gdots span{width:24px;height:24px;border-radius:50%;border:1.5px solid var(--tk-faint);color:var(--tk-ink2);font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;box-sizing:border-box}.gdots span.on{background:var(--tk-blue);border-color:var(--tk-blue);color:var(--tk-surface)}.gdots i{font-style:normal;font-size:12px;color:var(--tk-ink2);margin-left:4px}.gcvr{display:flex;align-items:center;gap:10px;margin-top:12px}.gcvrd{border:2px solid var(--tk-ink);border-radius:8px;padding:0 10px;font-size:20px;font-weight:900;color:var(--tk-ink)}.gcvrt{font-size:14px;font-weight:700;color:var(--tk-ink)}.gcov .gch{margin:14px 0 10px}.gcno{font-size:14px;color:var(--sub)}.gct{font-size:24px;font-weight:800;line-height:1.35}.gcc{font-size:15px;margin-top:6px;color:var(--tk-ink2)}.gcl{font-size:13px;font-weight:700;color:var(--sub);margin:14px 0 6px}.gcx{border:1px solid var(--tk-line);border-radius:10px;padding:10px 12px;margin:0 0 8px;background:var(--tk-surface);display:flex;gap:10px;align-items:flex-start}.gcn{flex:none;font-size:12px;font-weight:700;border:1px solid var(--tk-faint);border-radius:6px;padding:1px 6px;color:var(--tk-ink2)}.gcq{flex:1;min-width:0}.gcq .grq{margin-top:6px}.gcf{margin-top:8px;overflow-x:auto}.gcf svg{max-width:100%;height:auto}.gcf table{margin-top:4px}.gcgo{margin-top:14px}.phone>.prog .peek{margin-left:auto}.app.gg{grid-template-columns:1fr!important}.app.gg .side{display:none!important}.app.gg .phone{max-width:820px}.gteach{margin:8px auto 0;width:max-content;border:2px solid var(--tk-ink);border-radius:8px;padding:2px 12px;font-weight:800}.app.gg .phw{max-width:none}\n:host{--ink:var(--tk-ink);--sub:var(--tk-sub);--ac:var(--tk-blue);--acbg:var(--tk-blue-soft);--acink:var(--tk-blue-ink);--w:var(--tk-blue);--t:var(--tk-teal);--e:var(--tk-warn);--p:var(--tk-purple);--bg:var(--tk-bg);--ok:var(--tk-ok);--ng:var(--tk-ng)}\n*{box-sizing:border-box}:host{margin:0;background:var(--bg);color:var(--ink);font-family:\"Noto Sans JP\",\"Yu Gothic\",sans-serif;line-height:1.7}\n.bar{position:sticky;top:0;z-index:5;background:var(--tk-surface);border-bottom:1px solid var(--tk-line);padding:8px 16px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}\n.bar b{margin-right:8px}.bar button{border:1px solid var(--tk-line2);background:var(--tk-surface);border-radius:8px;padding:6px 12px;font:inherit;font-size:14px;cursor:pointer}\n.bar button.on{background:var(--ink);color:var(--tk-surface);border-color:var(--ink)}\nmain{max-width:980px;margin:0 auto;padding:16px 16px 60px}\n.note{color:var(--sub);font-size:13px}\n.emb .note,.emb .bar>b{display:none}.emb .bar{padding:6px 10px}.emb main{padding:8px 10px 60px;max-width:none}\n.tag{display:inline-block;border-radius:6px;padding:0 8px;font-weight:700;font-size:12px;color:var(--tk-surface);vertical-align:middle}\n.P{background:var(--p)}.W{background:var(--w)}.T{background:var(--t)}.E{background:var(--e)}\n/* アプリ */\n.app{display:grid;grid-template-columns:300px 1fr;gap:16px}@media(max-width:760px){.app{grid-template-columns:1fr}}\n.side{background:var(--tk-surface);border:1px solid var(--tk-line);border-radius:10px;padding:10px}\n.side .u{font-size:12px;color:var(--sub)}.side .pt{font-weight:700;margin:4px 0 8px}\n.side button{display:block;width:100%;text-align:left;border:1px solid var(--tk-line);background:var(--tk-surface);border-radius:8px;padding:6px 8px;margin:4px 0;font:inherit;font-size:14px;cursor:pointer}\n.side button.on{border-color:var(--ink);box-shadow:0 0 0 1px var(--ink)}\n.phone{background:var(--tk-surface);border:1px solid var(--tk-line);border-radius:14px;padding:16px;max-width:520px}@media (min-width:900px){.phone.tres{max-width:860px}}/* 2026-10-20 川上さん「解説系のレイアウトが無駄」：幅900px以上だけ（スマホは今のまま）。.tsc（何問見たか）は進みの帯と同じなので全部の大きさで出さない */.phone .tsc{display:none}.phone .redor span:first-child{flex:0 1 auto}.phone .redor .redon{margin-right:auto}/* 2026-12-09 18:06 川上さん（iPad 縦 768px で右に寄る）：横の欄の無い画面は 761px から1列（760px 以下は .app が1列）。前は 900px からだった */@media (min-width:761px){.app.nopt{grid-template-columns:minmax(0,860px);justify-content:center}.app.nopt>.side{display:none}}/* 2026-12-23 19:37 川上さん「すべてのページで確認して」：iPad の横向きで、始める前の画面は左＝説明とスタート・右＝ノートの書き方（前はスタートが画面の下に隠れた）。英検などのテストの解く画面は ぐるぐると同じ幅にして、番号の列の段を減らす */@media (min-width:900px) and (orientation:landscape){.tstart.tn{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,5fr);grid-template-rows:repeat(9,auto) 1fr;column-gap:20px}.tstart.tn>*{grid-column:1}.tstart.tn>.gnr{grid-column:2;grid-row:1/11;margin:0;align-self:start}.tstart.tn .gnri{flex-direction:column;align-items:stretch;gap:8px}.app.nopt .phone{max-width:820px}}@media (min-width:900px) and (orientation:landscape){.app .phone.lrw,.app.gg .phone.lrw,.app.nopt .phone.lrw{max-width:1000px}.lr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:24px;align-items:start}.lrl,.lrr{min-width:0}}@media (min-width:900px){.phone.two{max-width:860px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:24px;align-items:start}.phone.two>*{grid-column:1/-1}.phone.two>.w2l{grid-column:1;min-width:0}.phone.two>.w2r{grid-column:2;min-width:0;position:sticky;top:8px}.phone.two>.w2r>.ch{margin-top:0}.phone.two.ppaper{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}.phone.two>.w2r>.ppad{margin:0;position:static;border:1px solid var(--tk-line);border-radius:10px;box-shadow:none}.phone .tr .trh{flex-wrap:nowrap}.phone .tr .trh .trq{order:0;flex:1 1 auto;padding-left:.4em;min-width:0}.phone .tsum{width:auto;min-width:420px;max-width:560px}.phone .tr .trb:not([hidden]){display:flex;align-items:flex-start;gap:28px}.phone .tr .trb>.trfig{flex:0 1 auto;max-width:46%;margin:4px 0}.phone .tr .trb>.trw{flex:1 1 0;min-width:0}}\n.phone.wu{border:2px solid var(--w);background:var(--tk-blue-soft)}\n.pcard{border:2px solid var(--p);border-radius:10px;padding:10px 14px;background:var(--tk-purple-soft);margin-bottom:12px}\n.pcard h3{margin:0 0 4px;font-size:15px;color:var(--p)}\n.pcard table{border-collapse:collapse;width:100%;font-size:14px}.pcard td{border-bottom:1px solid var(--tk-purple-line);padding:3px 4px}\n.pc{border:2px solid var(--p);border-radius:10px;padding:10px 14px;background:var(--tk-purple-soft);margin-bottom:10px}\n.pch{font-weight:700;color:var(--p);margin-bottom:4px}.pcw{font-weight:700;margin-bottom:6px}.pcl{margin:2px 0}\n.pcn,.pcx{background:var(--tk-surface);border-radius:8px;padding:6px 10px;margin:4px 0;font-size:14.5px}\n.lb{display:inline-block;font-size:11px;font-weight:700;border-radius:4px;padding:0 6px;margin-right:8px;background:var(--tk-purple-line);color:var(--tk-purple)}.lb.x{background:var(--tk-purple);color:var(--tk-surface)}\n.hj{display:flex;gap:12px;align-items:center;margin:6px 0;font-size:13.5px}.hj svg{flex-shrink:0}\n.pr{display:flex;gap:8px;align-items:flex-start;background:var(--tk-surface);border-radius:8px;padding:6px 10px;margin:5px 0;font-size:15px}.pr .lb{margin-top:3px;flex-shrink:0;min-width:72px;text-align:center}.pr .pt{line-height:2;flex:1;min-width:0}.pr.stk{flex-direction:column;gap:2px}.pr.stk .lb{min-width:0;align-self:flex-start}.pr.stk>.pt{flex:none;width:100%}\n.sm{font-size:12.5px;color:var(--sub)}\n.bl{position:relative;display:inline-block;text-align:center;min-width:52px;padding:0 8px;margin:0 2px;border-radius:7px;background:var(--tk-purple-soft);border:1.5px dashed var(--tk-purple);color:var(--tk-purple);font-weight:800;cursor:pointer;line-height:1.6}\n.bl.open{background:var(--tk-purple);color:var(--tk-surface);border-style:solid}\n.bl.fill{min-width:0;padding:0 4px;background:none;border:0;border-bottom:2px solid var(--tk-purple-line);border-radius:0;color:var(--ink);cursor:default}.bl.fill.miss{border-bottom-color:var(--tk-amber)}\n.pt-fb{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);background:var(--ok,var(--tk-ok));color:var(--tk-surface);font-size:12px;border-radius:6px;padding:0 6px;white-space:nowrap;margin-bottom:4px}.pt-fb.miss{background:var(--tk-amber)}\n.pt-left{font-size:13px;color:var(--sub);text-align:right;min-height:18px}\n.pt-pick{margin-top:6px;padding-top:10px;border-top:1px solid var(--tk-line)}.pt-chs{display:flex;flex-wrap:wrap;gap:8px}\n.pt-ch{background:var(--tk-surface);border:1.5px solid var(--tk-line2);border-radius:12px;padding:8px 16px;font:inherit;font-size:16px;font-weight:700;cursor:pointer;min-height:44px}\n.pt-ch.dim{opacity:.3}.pt-ch.hit{border-color:var(--ok,var(--tk-ok));background:var(--tk-ok-soft);color:var(--ok,var(--tk-ok))}\n.next:disabled{background:var(--tk-line2);cursor:default}\n.pbl{display:inline-block;border:1px solid var(--tk-sub);min-width:60px;text-align:left;font-size:10px;color:var(--sub,var(--tk-sub));padding:0 3px;height:24px;vertical-align:middle;margin:0 2px}\n.pgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px}\n.pgrid .pc,.pgrid .pr,.pgrid .pt{min-width:0}\n.pgrid svg{max-width:100%;height:auto}\n.pgrid .pc:has(table.cv){grid-column:1/-1}\n#v-q .pgrid{display:block;column-count:2;column-gap:6px}\n#v-q .pgrid .pc{break-inside:avoid;display:block;margin:0 0 6px}\n#v-q .pgrid .pc:has(table.cv),#v-q .pgrid .pc.wide{column-span:all}\n#v-q .pgrid .eqg,#v-a .pgrid .eqg{grid-template-columns:max-content max-content minmax(5em,1fr)}\n#v-q .pgrid .eqg .eqn,#v-a .pgrid .eqg .eqn{font-size:10px;padding-left:4px}.pgrid .pc{margin:0;padding:6px 8px}.pgrid .pr{font-size:12px;padding:2px 4px;margin:2px 0}.pgrid .pr .lb{min-width:56px;font-size:10px}.pgrid .pr .pt{line-height:1.8}.pgrid .hj svg{width:64px;height:auto}.pgrid .hj{font-size:10.5px;gap:6px}.pgrid .pch{font-size:12.5px;margin:0}\n.dv{margin:4px 0}.dv .we{font-size:16px;font-weight:700;color:var(--ink);margin:4px 0 6px}.dv .wn{margin:2px 0 2px 1.2em;padding:0;font-size:13px;color:var(--tk-ink2);font-weight:400}.dv .wt{font-size:13px;color:var(--tk-ink2);margin:6px 0 2px;font-weight:400}\n.sheet .dv .we{font-size:13.5px}.sheet .dv .wn{font-size:12px}\n.tb{border-collapse:collapse;margin:4px 0;font-size:15px}.tb th,.tb td{border:1px solid var(--tk-faint);padding:2px 10px;text-align:center;min-width:44px;background:var(--tk-surface)}.tb th{background:var(--tk-bg)}\n.pgrid .tb{font-size:11.5px}.pgrid .tb th,.pgrid .tb td{padding:0 4px;min-width:26px}\n.side .pt2{font-weight:700;font-size:13px;margin:10px 0 2px}.side .prow{display:flex;flex-direction:column}\n.tag.X{background:var(--tk-ink2)}.fillbox{background:var(--tk-surface);border:1px solid var(--tk-line);border-radius:10px;padding:8px 10px}\n.blank.s{min-width:60px}.opts{font-size:13px}.opt6{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;line-height:2;margin:2px 0 2px 1.4em;font-size:13px}\n.score{font-size:40px;font-weight:800;text-align:center;margin:10px 0}.score span{font-size:18px;color:var(--sub)}\n.tr{border-top:1px solid var(--tk-line);padding:6px 0;font-size:14px}.tr.x{background:var(--tk-amber-soft)}.ta{font-size:13px;color:var(--tk-ink2);margin:2px 0}\n.tba td{min-width:22px;padding:2px 4px}.tba tr.yn td,.tba tr.xn td{border:0;background:none;font-size:13px;color:var(--tk-ff4b00);font-weight:700;padding:0}.tba tr.xn td{color:var(--tk-005aff)}.tba tr.yn th,.tba tr.xn th{border:0;background:none}\n.wtb{margin:4px 0;overflow-x:auto}.calc{display:inline-block;font-size:13px;font-weight:700;border:1.5px solid var(--tk-ink2);border-radius:6px;padding:1px 8px;margin:0 0 8px}\n#pv-bar{position:fixed;left:0;right:0;bottom:0;z-index:50;display:flex;align-items:center;gap:8px;padding:8px 12px;background:var(--tk-ink);color:var(--tk-surface);font-size:13px;font-weight:700;flex-wrap:wrap}\n#pv-bar button{font:inherit;border:0;border-radius:8px;padding:6px 11px;background:var(--tk-ink2);color:var(--tk-surface);cursor:pointer}#pv-bar #pv-pos{min-width:200px;text-align:center}\n#pv-bar label{display:inline-flex;align-items:center;gap:4px}#pv-bar .pvn{margin-left:auto;color:var(--tk-line2);font-weight:500}\n:host(.pvon){padding-bottom:56px}@media print{#pv-bar{display:none}}\n.eqg{display:grid;grid-template-columns:max-content max-content minmax(5em,1fr);column-gap:2px;row-gap:4px;align-items:baseline;margin:4px 0}.eqg .eql{text-align:right}.eqg .eqr{text-align:left}.eqg .eqn{font-size:12px;color:var(--sub,var(--tk-ink2));padding-left:12px;line-height:1.4}.eqg .eqn:not(:empty)::before{content:'… ';color:var(--sub,var(--tk-faint))}\n#v-q .eqg,#v-a .eqg{grid-template-columns:max-content max-content minmax(7em,1fr)}\n#v-q .eqg .eqn,#v-a .eqg .eqn{font-size:10.5px;padding-left:6px}\n.gr{display:block;margin:4px 0;max-width:100%}.g2{display:flex;gap:10px;flex-wrap:wrap}.gc{font-size:13px;text-align:center}.tb.inc{display:inline-table;margin:2px 6px 2px 0;font-size:13px;vertical-align:middle}.tb.inc td,.tb.inc th{min-width:40px;padding:1px 8px}.grq{margin:6px 0}.pgrid .gr{width:150px;height:150px}\n.gzoom{position:fixed;inset:0;background:var(--tk-000000-a55);display:flex;align-items:center;justify-content:center;z-index:99}.gzoom svg{width:min(92vw,92vh);height:min(92vw,92vh);background:#fff/*iro:図*/;border-radius:10px}#ph svg.gr{cursor:zoom-in}#v-a svg.gr-big,#v-q svg.gr-big{width:300px;height:300px}@media print{.gzoom{display:none}}\n.pdots{font-size:12px;color:var(--sub);margin:4px 0 8px}\n.fb .okm{color:var(--ok);font-weight:700}.fb .dv{color:var(--ink)}\n.q{background:var(--tk-amber-soft);border:1px solid var(--tk-amber-line);border-radius:8px;padding:10px 14px;margin:8px 0}\n.prog{font-size:12px;color:var(--sub)}\n.stepq{font-weight:700;margin:10px 0 6px}\n/*@SEN@*/\n\n.fb{margin-top:8px;font-size:14px;min-height:24px}.fb.ok{color:var(--ok);font-weight:700}.fb.ng{color:var(--ng)}\n.done{display:flex;flex-direction:column;gap:6px;margin-top:6px}\n.done div{font-size:14px;border-left:3px solid var(--tk-line2);padding-left:8px}\n.next{margin-top:10px;border:0;background:var(--ink);color:var(--tk-surface);border-radius:10px;padding:8px 18px;font:inherit;cursor:pointer}\n/* 紙 */\n.sheet{background:var(--tk-surface);border:1px solid var(--tk-line2);box-shadow:0 1px 4px var(--tk-000000-a08);width:min(100%,186mm);margin:0 auto 16px;padding:10mm 10mm 12mm;font-size:13.5px}\n.sh-top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid var(--ink);padding-bottom:4px;margin-bottom:8px}\n.sh-top .t{font-weight:700;font-size:16px}.sh-top{gap:12px}.sh-top .f{font-size:12px;display:flex;gap:10px;white-space:nowrap;flex-shrink:0}\n.sh-top .f span{border-bottom:1px solid var(--tk-sub);min-width:60px;display:inline-block}\n.sec{margin:10px 0 4px;font-weight:700;display:flex;align-items:center;gap:6px}\n.pbox{border:1.5px solid var(--p);border-radius:6px;padding:6px 10px}\n.peek{float:right;font-size:12px;padding:3px 10px;border:1.5px solid var(--p);border-radius:999px;background:var(--tk-surface);color:var(--p);font-weight:700;cursor:pointer}\n.peekov{position:fixed;inset:0;background:var(--tk-000000-a45);z-index:50;overflow:auto;padding:16px}\n.peekin{background:var(--tk-surface);max-width:560px;margin:0 auto;border-radius:10px;padding:10px 12px}\n.peekin .pc{margin:8px 0}\n.peekh{position:sticky;top:-10px;background:var(--tk-surface);padding:6px 0;border-bottom:1px solid var(--tk-purple-line);z-index:1}\n.peekx{float:right;font-size:13px;padding:3px 12px;border-radius:999px;border:1px solid var(--tk-faint);background:var(--tk-bg)}\n.pbox table.pt{border-collapse:collapse;font-size:12px;width:100%;margin-top:4px}.pbox .pt td,.pbox .pt th{border:1px solid var(--tk-purple-line);padding:3px 6px;vertical-align:top;text-align:left}.pbox .pt th{background:var(--tk-purple-soft)}.pbox .hj{margin:2px 0}\n.qq{margin:6px 0 2px}.qq .n{font-weight:700;margin-right:4px}\n.blank{display:inline-block;border:1px solid var(--tk-sub);min-width:130px;height:26px;vertical-align:middle;margin:0 4px}\n.blank.w{min-width:220px}\n.row{margin:4px 0 4px 1.4em}\n.memo{border:1px dashed var(--tk-faint);height:22mm;margin:4px 0 6px 1.4em;color:var(--tk-faint);font-size:11px;padding:1px 6px}\n.memo.s{height:14mm}\n.ans{color:var(--tk-ng-ink);font-weight:700}.sheet .ans{color:var(--tk-ng-ink);font-weight:700;border:1.5px solid var(--tk-ink);border-radius:4px;padding:2px 6px;background:var(--tk-surface);display:inline-block;line-height:1.5}.sheet .ans::before{content:'答え';font-size:10px;font-weight:700;color:var(--tk-surface);background:var(--tk-ink);border-radius:3px;padding:0 4px;margin-right:6px;vertical-align:2px}.sheet .pgrid .ans::before{content:none}.sheet .exp::before{content:'解説';display:inline-block;font-size:10px;font-weight:700;border:1px solid var(--tk-ink);border-radius:3px;padding:0 4px;margin-bottom:2px}.sheet .tag{background:var(--tk-surface)!important;border:1.5px solid currentColor}.sheet .tag.W{color:var(--w)}.sheet .tag.T{color:var(--t)}.sheet .tag.E{color:var(--e)}\n.exp{font-size:12.5px;color:var(--tk-ink);margin:0 0 6px 1.4em;border-left:2px solid var(--tk-line);padding-left:8px}\n@media print{.bar,.only-screen{display:none}:host{background:var(--tk-surface)}.sheet{box-shadow:none;border:0;padding:0}}\n@page{size:A4 portrait;margin:13mm 10mm 12mm}\n.dn{display:inline-block;border:1.6px solid currentColor;min-width:1.75em;padding:0 .3em;text-align:center;font-weight:700;line-height:1.4;margin-right:6px;border-radius:2px;font-style:normal}\n.sn{font-weight:700;margin-right:4px}\n.sqs{display:flex;flex-direction:column;gap:4px;margin:6px 0 2px}\n.sq{font-size:14.5px;border-left:3px solid var(--tk-line2);padding:2px 8px;color:var(--tk-ink2)}\n.sq.cur{border-left:4px solid var(--ink);background:var(--tk-surface);font-weight:700;color:var(--ink)}\n.sq.fut{color:var(--tk-faint)}\n.sq .sa{font-weight:700;color:var(--ok);margin-left:6px}\n.sq .now{font-size:11px;font-weight:700;background:var(--ink);color:var(--tk-surface);border-radius:4px;padding:0 5px;margin-left:6px;white-space:nowrap;display:inline-block}\n.gq{margin:8px 0 2px;font-weight:700}\n.dq>.qq{font-weight:400}\n.sqp{margin:5px 0 2px 1.4em}\n.ah{font-weight:700;margin:2px 0}\n.ah .st{font-weight:400;font-size:12px;color:var(--tk-ink)}\n#selp{max-width:980px;margin:8px auto 0;padding:8px 16px;background:var(--tk-surface);border:1px solid var(--tk-line);border-radius:10px;font-size:13px}\n#selp table{border-collapse:collapse}#selp td{padding:2px 8px 2px 0;white-space:nowrap}\n#selp .sb button{font:inherit;font-size:13px;border:1px solid var(--tk-line2);background:var(--tk-surface);border-radius:8px;padding:3px 10px;margin:4px 6px 0 0;cursor:pointer}\n#selp .sb button.pr{background:var(--ink);color:var(--tk-surface);border-color:var(--ink)}\n.cut{display:none!important}\n.fgrow{display:flex;flex-wrap:wrap;gap:4mm;align-items:stretch;margin:4px 0 4px 1.4em;break-inside:avoid}\n.fgrow .grq{margin:0;flex:0 0 auto}\n.fgrow .memo.fm{flex:1 1 60mm;min-width:60mm;height:auto;min-height:32mm;margin:0}\n/* 紙のページを減らす（作り方の決まり F-21・2026-10-16 17:04 川上さん「やる」） */\n#v-q .qs{display:flex;flex-wrap:wrap;align-items:center;column-gap:10px}\n#v-q .qs>.sqp,#v-q .qs>.row{margin-top:2px;margin-bottom:2px}\n#v-a svg.gr{width:190px!important;height:auto!important}#v-a svg.gr-big{width:210px!important;height:auto!important}\n.memo.s{height:11mm}.fgrow .memo.fm{min-height:22mm}\n.opt6.c3{grid-template-columns:1fr 1fr 1fr}\n/* 紙の見出し（F-25）：紙の名前は四角の札でタイトルの横に大きく。配点と時間は別の行に名札つきで */\n.sh-top .t .tt{font-size:15px}.sh-top .tv{display:inline-block;width:26px;height:26px;margin-left:6px;vertical-align:-6px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sh-top .trg{font-size:1.2em;font-weight:900}.sh-top .kind{display:inline-block;border:2px solid var(--ink);border-radius:4px;padding:0 10px;margin-left:10px;font-size:17px;font-weight:800;letter-spacing:.1em;vertical-align:2px;line-height:1.5}.sh-top .tinfo{display:inline-block;white-space:nowrap;font-size:11.5px;font-weight:400;margin-left:12px}\n/* 答えを書く解答用紙（F-23） */\n.asheet{break-before:page}.asbody{display:flex;gap:6mm;align-items:center;margin:4px 0 10px}.qr{width:26mm;height:26mm;border:1.5px dashed var(--tk-sub);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;font-size:16px;text-align:center}.qr span{font-size:8px;font-weight:400;color:var(--tk-sub);padding:0 2px}.asnote{font-size:12px}\n.asrow{display:flex;align-items:flex-start;gap:4mm;margin:0 0 3mm;break-inside:avoid}.asn{flex:0 0 12mm;padding-top:2mm}.ascells{display:flex;flex-wrap:wrap;gap:2mm 4mm}.ascell{display:flex;align-items:center;gap:1.5mm}.ascell span{font-size:11px;font-weight:700;min-width:6mm}.ascell b{display:inline-block;width:16mm;height:11mm;border:1.2px solid var(--tk-ink)}\n.tcalc .memo.tm{flex:1}\n.bk{font-size:11px;color:var(--tk-ink);margin:0 0 6px 1.4em}.bk::before{content:'↩ '}\n.passn{text-align:center;font-weight:700;margin:4px 0 8px}.redogo{display:block;width:100%;margin-top:8px}\n.redo{border:2px solid var(--ink);border-radius:10px;padding:8px 10px;margin:8px 0 10px}.redoh{font-weight:700;margin-bottom:4px}.redoi{font-size:13.5px;margin:8px 0 2px;line-height:1.6}.redor{display:flex;align-items:center;gap:8px;padding:4px 0;border-top:1px solid var(--tk-line);font-size:14px}.redor span:first-child{flex:1}.redon{color:var(--ng);font-weight:700;white-space:nowrap}.redob{border:1.5px solid var(--ink);border-radius:999px;padding:3px 10px;font:inherit;font-size:12px;font-weight:700;background:var(--tk-surface);color:var(--ink);text-decoration:none;white-space:nowrap;cursor:pointer}\n.tsec{display:flex;gap:12px;justify-content:center;margin:4px 0 8px;font-size:15px}.tsec b{font-size:20px}\ndetails.tsec{display:block;font-size:inherit}\n.tsum{border-collapse:collapse;width:100%;font-size:13px;margin:4px 0 10px}\ndetails.tsec .tsum td{vertical-align:top}.tsum td{border-bottom:1px solid var(--tk-line);padding:3px 4px}\n/* テストの紙の計算欄（F-22）：選択肢の下に、右に答え欄 */\n.tcalc{display:flex;align-items:flex-end;gap:6mm;margin:2px 0 6px 1.4em;break-inside:avoid}.tcalc .memo.tm{flex:1;height:24mm;margin:0}.tcalc .row{margin:0;white-space:nowrap}\n/* グラフを選ぶ選択肢（svg.gch）：3列。紙は 3.4cm 角 */\n.ch:has(svg.gch){grid-template-columns:repeat(3,minmax(0,1fr))}.ch:has(svg.gch2){grid-template-columns:repeat(2,minmax(0,1fr))}.ch svg.gch.gch2{max-width:230px}.ch button:has(svg.gch){padding:4px}.ch svg.gch{display:block;width:100%;max-width:150px;height:auto;margin:0 auto}.opt6:has(svg.gch){grid-template-columns:repeat(3,1fr);line-height:1.2;gap:8px 10px}.opt6 svg.gch{vertical-align:top;width:130px;height:130px}.ans svg.gch,.ta svg.gch{width:110px;height:110px;vertical-align:middle}.qq.dq,.fgrow{break-after:avoid}\n#v-q .qs>.sqp{min-width:62mm}\n@media print{#selp{display:none}}\n.qi,.pgrid .pc,.sec,.sh-top,.opt6,.pans{break-inside:avoid}\n.qi.qm{break-inside:auto}.qs{break-inside:avoid}.qq{break-after:avoid}\n.sec{break-after:avoid}\n.sheet+.sheet{break-before:page}\n#v-a .sheet .acol{column-count:2;column-gap:7mm;column-rule:1px solid var(--tk-line)}\n#v-a .acol .qi{break-inside:avoid;margin-bottom:6px}#v-a .acol .qi.qm{break-inside:auto}\n#v-a .acol .sec{column-span:none}\n#v-a .acol svg:not(.katex svg){max-width:100%;height:auto}\n#v-a .acol .exp{font-size:12px}\n#v-a .acol .eqg{grid-template-columns:max-content max-content minmax(4em,1fr)}\n.pans{font-size:12px;border:1.5px solid var(--p);border-radius:6px;padding:4px 8px;margin:4px 0 8px}\n.pans div{margin:1px 0}\n.qq.gh{font-weight:700;margin-top:8px;break-after:avoid}\n.gzi{display:inline-block;margin:0 0 0 8px;padding:0 7px;border:1.5px solid var(--tk-ff4b00);border-radius:6px;color:var(--tk-ff4b00);font-size:.86em;font-weight:700;line-height:1.5;vertical-align:baseline}.gzi>span>span{display:inline-block}.gzil{margin:0 0 4px}.gzil .gzi{margin-left:0}body .gzi .za{display:none}body .gzi .zp{display:inline}\n#v-a .acol .ah{break-after:avoid}\n\n/* ===== 2026-10-17 ③ 共通の部品 ===== */\n.R{background:var(--tk-ink2)}.EP{background:var(--tk-warn-ink)}.Y{background:var(--tk-teal)}\n.pno{display:inline-block;font-size:11px;font-weight:700;color:var(--tk-ink2);background:var(--tk-line);border-radius:4px;padding:0 6px;margin-right:6px;vertical-align:1px}\n.pnb{display:inline-block;border:1.5px solid var(--ink);border-radius:2px;font-size:11px;font-weight:700;padding:0 4px;margin-right:6px;vertical-align:2px;line-height:1.4}\n.side .un{font-weight:800;font-size:15px;margin:0 0 4px}.side .pnm{font-weight:700}\n.bl.lock{background:var(--tk-bg);border-color:var(--tk-line2);color:var(--tk-faint);cursor:default}\n.kc,.kl{background-image:linear-gradient(var(--tk-caa24a),var(--tk-caa24a));background-repeat:no-repeat;background-position:left 100%;background-size:0% 3px;transition:background-size .12s linear}.kl{padding-bottom:1px}.kc.on,.kl.on{background-size:100% 3px}\n.pr.keyf{outline:2.5px solid var(--tk-caa24a);outline-offset:3px;border-radius:6px;animation:keyin .45s ease-out}@keyframes keyin{0%{outline-color:var(--tk-caa24a-a0);outline-offset:12px}100%{outline-color:var(--tk-caa24a);outline-offset:3px}}\n.kk{border-bottom:3px solid transparent;transition:border-color .12s}.kk.on{border-bottom-color:var(--tk-caa24a)}\n.cdots{display:flex;gap:6px;margin:6px 0 8px}.cdots i{flex:1;height:5px;border-radius:3px;background:var(--tk-line)}.cdots i.on{background:var(--tk-caa24a)}\n.ptitle{font-weight:700;margin:0 0 6px}\n.chunk .pick{margin:2px 0 8px 18px;padding:6px 8px;border-left:3px solid var(--tk-purple);background:var(--tk-surface);border-radius:6px}\n.pt-ch.ng{border-color:var(--ng);background:var(--tk-ng-soft);color:var(--ng)}\n.again{display:inline-block;border:1px solid var(--tk-line2);background:var(--tk-surface);color:var(--sub,var(--tk-ink2));border-radius:999px;padding:3px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;margin:2px 0 6px}\n.ck{border:2px solid var(--tk-blue-line);border-radius:12px;padding:10px 12px;background:var(--tk-blue-soft);margin-top:6px}.ckh{font-size:11.5px;font-weight:800;color:var(--acink,var(--tk-blue-ink))}.ckq{font-weight:700;margin:2px 0 6px}.ckback{margin-top:8px}\n.okbox{text-align:center;padding:12px 0}.okq{font-weight:800;font-size:17px;margin:6px 0 10px}.two{display:flex;gap:8px;justify-content:center}.next.sub{background:var(--tk-surface);color:var(--ink);border:1px solid var(--tk-line2)}\n.phone.ez{border:2px solid var(--tk-teal);background:var(--tk-ok-soft)}.ezlead{margin:6px 0}.ezfig{display:flex;justify-content:center;margin:6px 0}.ezfig.p{justify-content:flex-start;margin-left:1.4em}.ezfig.p svg{width:150px;height:auto}\n.ezsort{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px dashed var(--tk-line2)}.ezsort .ab{display:flex;gap:6px}\n.sl{display:flex;align-items:center;gap:10px;margin:6px 0}.sl input{flex:1}.sl b{width:40px;text-align:right}.eqc{text-align:center;font-size:20px;margin:4px 0}\n.eztb{border-collapse:collapse;margin:4px 0 4px 1.4em;font-size:13px}.eztb td{border:1px solid var(--tk-faint);padding:2px 14px;text-align:center}.eztb td:first-child{text-align:left}.eztb td.ezans{outline:2px solid var(--ng,var(--tk-ng-ink));outline-offset:-3px;border-radius:40%}\n.tlh{font-weight:700;margin:10px 0 4px}\n.trh{display:flex;align-items:center;gap:6px;width:100%;text-align:left;border:0;background:none;font:inherit;font-size:14px;cursor:pointer;padding:4px 0}\n.trm{font-weight:800;width:1.2em}.tr.x .trm{color:var(--ng)}.tr.o .trm{color:var(--ok)}\n.trq{flex:1;min-width:0;color:var(--tk-ink);font-size:13px}\n.must{font-size:11px;font-weight:800;border-radius:4px;padding:0 6px;background:var(--ng);color:var(--tk-surface);white-space:nowrap}.must.seen{background:var(--tk-line);color:var(--sub,var(--tk-ink2))}\n.tro{font-size:12px;color:var(--sub,var(--tk-ink2));white-space:nowrap}\n.trb{padding:4px 0 6px 1.6em}.trq2{font-size:13.5px;margin-bottom:4px}\n.redogo:disabled{background:var(--tk-faint);cursor:default}\n.tfix{border:1.5px solid var(--ng);color:var(--ng);border-radius:8px;padding:4px 10px;margin:6px 0;font-size:13.5px;font-weight:700}.tfix.done{border-color:var(--ok);color:var(--ok)}\n.tst{display:block;font-size:12px;font-weight:700;color:var(--ng);margin-top:2px}.tst.done{color:var(--ok)}\n.tstart{text-align:left}.tsn{font-size:22px;font-weight:800;margin:4px 0 0}.tsr{color:var(--sub);font-size:13px;margin-bottom:8px}\n.tsinfo{border-collapse:collapse;margin:6px 0 10px;font-size:14px}.tsinfo th{text-align:left;padding:3px 14px 3px 0;color:var(--sub);font-weight:700}.tsinfo td{padding:3px 0}\n.tsl{margin:0 0 12px;padding-left:1.3em;font-size:14px;line-height:1.8}.tsd{font-size:13px;margin:4px 0 6px;color:var(--tk-warn-ink)}.tsgo{width:100%;font-size:17px;padding:12px}\n.ttime{display:inline-block;font-weight:800;color:var(--ink);background:var(--tk-bg);border-radius:6px;padding:0 8px}.ttime.over{color:var(--tk-surface);background:var(--ng)}\n.tstrip{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0}.tstrip button{min-width:34px;border:1.5px solid var(--tk-faint);background:var(--tk-surface);border-radius:4px;font:inherit;font-weight:700;font-size:13px;padding:2px 6px;cursor:pointer}\n.tstrip button.done{background:var(--tk-ink2);color:var(--tk-surface);border-color:var(--tk-ink2)}.tstrip button.part{background:var(--tk-line)}.tstrip button.on{outline:3px solid var(--tk-amber);outline-offset:1px}.tstrip button.rv{margin-left:auto;display:inline-flex;align-items:center;gap:4px;background:var(--tk-blue-soft);color:var(--tk-blue-ink);border:1.5px solid var(--tk-blue);font-weight:700}.tstrip button.rv.on{background:var(--tk-blue);color:var(--tk-surface)}.tstrip button.rv svg{width:16px;height:16px}\n.tsq{border-top:1px dashed var(--tk-line);padding-top:4px;margin-top:6px}.ch button[data-op]{position:relative}.ch button[data-op]::after{content:attr(data-op);position:absolute;top:-9px;right:-4px;background:var(--tk-amber);color:var(--tk-ink);font-size:10.5px;font-weight:800;border-radius:6px;padding:0 5px;line-height:1.55}.ch button.sel:has(svg.gch){background:var(--tk-surface);color:var(--tk-ink);border-color:var(--ac,var(--tk-blue));outline:3px solid var(--ac,var(--tk-blue));outline-offset:-1px}\n.tnav{display:flex;gap:8px;justify-content:space-between;margin-top:6px}.tpsg{max-height:42vh;overflow-y:auto;border:1px solid var(--line,var(--tk-line));border-radius:8px;padding:10px 12px;background:var(--tk-surface)}.tpsgh{font-size:12px;color:var(--sub,var(--tk-ink2));margin:4px 0 8px}.tpsgh.no{display:none}\n.tvh{font-weight:800;margin:6px 0}.tvu{margin-left:8px;color:var(--ng)}.tvok{margin-left:8px;color:var(--ok)}\n.tvl{display:flex;flex-direction:column}.tvr{display:flex;gap:8px;align-items:center;border:0;border-bottom:1px solid var(--tk-line);background:none;font:inherit;font-size:14px;text-align:left;padding:5px 2px;cursor:pointer}.tvr .tva{flex:1}.tvr.un .tva{color:var(--ng);font-weight:700}\n.tcf{border:2px solid var(--ng);border-radius:8px;padding:8px 10px;margin:8px 0;font-weight:700}.tover{text-align:center;color:var(--ng);font-weight:700;margin:-4px 0 6px}\n.tra{font-size:13px;color:var(--tk-ink2);margin:-2px 0 4px 2.6em}.tr.x .tra{color:var(--tk-ng-ink)}.trsep{margin:0 8px;color:var(--tk-faint)}.trfig{margin:4px 0}\n.tstep{border:1.5px solid var(--tk-line2);border-radius:10px;padding:8px 10px;margin:10px 0;background:var(--tk-surface)}.tsh{font-weight:800;font-size:15.5px;display:flex;align-items:center;gap:8px}.tsno{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:var(--ink);color:var(--tk-surface);font-size:13px}.tsc{margin-left:auto;font-size:12.5px;color:var(--sub);font-weight:700;white-space:nowrap}.tr .trh{flex-wrap:wrap;row-gap:2px}.tr .trq{order:9;flex:1 0 100%;padding-left:1.8em}.tr .must,.tr.o .tro{margin-left:auto}.tsd{font-size:13px;color:var(--sub);margin:2px 0 6px}\n.tnext{background:var(--tk-bg2)}.tnext .passn,.tnext .okm{text-align:left;font-size:14px;margin:4px 0}\n.trs .score{font-size:30px;margin:4px 0 2px}.trs .tdl{margin:0 0 4px}.tlead{font-size:13.5px;font-weight:700;color:var(--tk-blue);margin:2px 0 6px}\n.tcur{border:2px solid var(--tk-blue);box-shadow:0 2px 10px var(--tk-0a6cff-a10)}.tcur .tsno{background:var(--tk-blue)}\n.tcur .tsgo,.tcur .redogo,.tcur .tagain{display:block;width:100%;margin-top:10px;padding:11px 18px;font-weight:700}\n.tcur .tsgo:disabled{background:var(--tk-faint);cursor:default}.tsneed{font-size:12.5px;color:var(--ng);text-align:center;margin-top:8px;font-weight:700}\n.tsback{border:0;background:none;color:var(--sub);font:inherit;font-size:13px;padding:6px 2px;cursor:pointer}\n.tmk{border:1.5px solid var(--tk-ink);border-radius:6px;overflow:hidden;margin:6px 0}.tmr{display:flex;border-top:1px solid var(--tk-line2)}.tmr:first-child{border-top:0}\n.tmn{min-width:40px;display:flex;align-items:center;justify-content:center;border-right:1px solid var(--tk-line2);background:var(--tk-bg)}.tmc{display:flex;flex-wrap:wrap;gap:5px;padding:5px}\n.tmx{display:inline-flex;align-items:center;gap:3px;border:1px solid var(--tk-line2);border-radius:5px;padding:2px 6px;font-size:13px;background:var(--tk-surface)}.tmx b{font-size:17px}\n.tmx.o b{color:var(--ok)}.tmx.x{border-color:var(--ng);background:var(--tk-ng-soft)}.tmx.x b{color:var(--ng)}.tmx i{font-style:normal;color:var(--ng);font-weight:800;font-size:14px}\n.tnl{margin:4px 0}.tnb{border-top:1px solid var(--tk-line);padding:10px 0}.tnb>.q{margin:0 0 6px}.tnb .stepq{margin:6px 0 0}.rdl{margin:12px 0 8px;text-align:left}.rdh{font-weight:700;margin-bottom:4px}.rdh b{font-size:1.25em;color:var(--ok)}.rdr{border-top:1px solid var(--tk-line)}.rdr>summary{display:flex;align-items:center;gap:10px;padding:9px 2px;cursor:pointer;list-style:none}.rdr>summary::-webkit-details-marker{display:none}.rdm{flex:0 0 1.6em;text-align:center;font-weight:800;font-size:18px}.rdr.o .rdm{color:var(--ok)}.rdr.x .rdm{color:var(--ng)}.rdb{flex:1;min-width:0;display:flex;flex-direction:column}.rdp{font-size:12px;color:var(--sub)}.rdq{font-size:14px}.rdv{font-size:12px;color:var(--w);white-space:nowrap}.rdr[open] .rdv{opacity:.45}.rdd{padding:2px 2px 12px}.rda{margin:8px 0;font-weight:700}.rdy{margin-left:1em;color:var(--ng);font-weight:500}.rdbox .rdl{margin-top:6px}.tnr{display:flex;align-items:center;gap:6px;padding:5px 0;border-top:1px solid var(--tk-line);font-size:14px}.tnr .trq{flex:1;min-width:0}\n.tres{position:relative}.hanko{position:absolute;right:14px;top:44px;width:78px;height:78px;border:4px solid var(--tk-ng);border-radius:50%;color:var(--tk-ng);display:flex;align-items:center;justify-content:center;transform:rotate(-14deg);background:var(--tk-ffffff-a6);pointer-events:none;z-index:2}\n.hanko span{font-size:24px;font-weight:900;letter-spacing:2px;border-top:2px solid var(--tk-ng);border-bottom:2px solid var(--tk-ng);padding:1px 4px;line-height:1.2}\n.hanko.pop{animation:hanko .55s cubic-bezier(.2,1.4,.5,1) .25s both}.teach{display:block;border:2px solid var(--tk-warn);background:var(--tk-amber-soft);color:var(--tk-warn-ink);border-radius:12px;padding:8px 14px;margin:6px 0 12px;font-weight:800;font-size:17px}.teach small{display:block;font-size:13px;font-weight:600;color:var(--tk-warn-ink)}.tfb{border:1px solid var(--tk-line);border-radius:12px;padding:10px 12px;margin:0 0 10px;background:var(--tk-surface)}.tfq{margin:0 0 6px}.tfr{border-top:1px dashed var(--tk-line);padding:8px 0 4px}.tfq+.tfr{border-top:0}.tfr.x{background:var(--tk-ng-soft);margin:0 -12px;padding:8px 12px 4px}.tfs{display:flex;gap:10px;align-items:flex-start}.tfm{flex:none;font-size:22px;font-weight:900;line-height:1.2;width:22px}.tfr.o .tfm{color:var(--ok,var(--tk-ok))}.tfr.x .tfm{color:var(--ng,var(--tk-ng-ink))}.tfsb{flex:1;min-width:0}.tfa{display:flex;gap:14px;flex-wrap:wrap;font-size:14px;margin:4px 0}.tfa .tfmy{color:var(--ng,var(--tk-ng-ink));font-weight:700}.tfa .tfok{font-weight:700}.tfsv{display:inline-block;vertical-align:middle}.tfsv svg{width:96px;height:auto}.tfr .trh{display:flex;justify-content:flex-end;align-items:center;gap:8px;width:100%;background:none;border:0;padding:2px 0 0;margin:0;cursor:pointer}.tfr .tro{position:static;border:1.5px solid var(--ac,var(--tk-blue));color:var(--ac,var(--tk-blue));border-radius:8px;padding:3px 14px;font-weight:700;font-size:14px}.tfr .must{position:static}.tfr .trb{margin:8px 0 0 32px;border-top:1px dashed var(--tk-line2);padding-top:8px}.rdq .q,.rdq .stepq{font-size:inherit}\n@keyframes hanko{0%{transform:rotate(-14deg) scale(2.6);opacity:0}60%{transform:rotate(-14deg) scale(.88);opacity:1}100%{transform:rotate(-14deg) scale(1);opacity:1}}\n.tdet.tok summary{display:list-item}\n.tdet{margin:8px 0;border-top:1px solid var(--tk-line);padding-top:6px}.tdet summary{cursor:pointer;font-weight:700;font-size:14px;color:var(--tk-ink2)}\n.tra b{font-weight:800;color:var(--ink)}.trmy{margin-left:12px;font-size:12px;color:var(--sub,var(--tk-faint))}\n.cdots i.now{background:var(--tk-ink)}\n.pprog{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:6px 0 8px;font-size:12px;color:var(--sub,var(--tk-sub))}\n.pg{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}.pg b{font-weight:700}.pg.cur{color:var(--tk-ink)}.pg.cur b{font-weight:800}.pg.fin{color:var(--tk-ink2)}\n.pgn{font-weight:800}.pgs{display:inline-flex;gap:3px}.pgs i{display:inline-block;width:14px;height:6px;border-radius:3px;background:var(--tk-line)}.pgs i.on{background:var(--tk-caa24a)}.pgs i.now{background:var(--tk-ink)}.pgsep{color:var(--tk-faint)}\n.side.ws{padding:0;overflow:hidden;border-left:4px solid var(--tk-caa24a);align-self:start}\n.wsh{padding:10px 12px;border-bottom:1px solid var(--tk-line)}.wst{font-weight:800;font-size:14px}.wss{font-size:12px;color:var(--sub);margin-top:3px;display:flex;gap:8px;align-items:center}.wsb{font-size:11.5px;font-weight:700;color:var(--tk-ink2);background:var(--tk-bg);border-radius:4px;padding:0 6px}\n.wsbar{height:5px;background:var(--tk-line);border-radius:3px;margin-top:6px;overflow:hidden}.wsbar i{display:block;height:100%;background:var(--tk-caa24a)}\n.side .wsr{display:flex;align-items:center;gap:8px;width:100%;margin:0;border:0;border-bottom:1px solid var(--tk-line);border-radius:0;padding:9px 12px;background:var(--tk-surface);text-align:left}\n.side .wsr.on{box-shadow:inset 3px 0 0 var(--tk-ink);background:var(--tk-bg2)}\n.wsm{flex:1;min-width:0;font-size:13.5px;line-height:1.45}.wsm b{font-weight:700}.wsu{display:block;font-size:11.5px;color:var(--sub)}\n.wsd{font-size:11px;color:var(--sub);white-space:nowrap;font-weight:700;display:inline-flex;align-items:center;gap:3px}.wsd svg{width:11px;height:11px}.wsd.ok{color:var(--ok)}.wsd.ok svg{width:13px;height:13px}\n.wsgo{display:inline-flex;align-items:center;gap:8px;flex:none}.wsar{width:30px;height:30px;border-radius:9px;background:var(--tk-blue);color:var(--tk-surface);display:flex;align-items:center;justify-content:center;flex:none}.wsar svg{width:16px;height:16px}\n.side .wst2{background:var(--tk-purple-soft)}.side .wst2.on{background:var(--tk-purple-soft)}\n.wsc{border-bottom:6px solid var(--tk-bg)}.wsch{display:flex;align-items:center;gap:6px;padding:9px 12px 4px;font-size:13.5px}.wsch b{font-weight:800}.wsch .pno{white-space:nowrap;flex:none}.wscn{flex:none;margin-left:auto;font-size:11.5px;color:var(--sub);font-weight:700}\n.wsc .wsr{padding-left:20px}.wsc:first-of-type .wsr,.wsc .wst2{padding-left:12px}\n.wsrole{font-size:12.5px;color:var(--tk-ink2);background:var(--tk-bg2);border-left:3px solid var(--tk-caa24a);padding:4px 8px;margin:0 0 8px}\n.wsx{font-size:11px;color:var(--sub);flex-basis:100%;margin-top:-2px}.wss{flex-wrap:wrap}.wsb{white-space:nowrap}\n.wsnote{margin:4px 0 0;padding-left:1.2em;font-size:12.5px;color:var(--tk-ink);font-weight:700}\n\n.tdl{text-align:center;margin:2px 0 8px}.tdp{display:inline-block;font-weight:800;font-size:14px;padding:5px 13px;border-radius:20px}\n.tdp.up{background:var(--tk-1faa6b-a15);color:var(--ok,var(--tk-ok))}.tdp.dn{background:var(--tk-e0533c-a13);color:var(--ng,var(--tk-ng-ink))}.tdp.same{background:var(--tk-bg);color:var(--sub,var(--tk-ink2))}\n.pplead{font-size:14px;margin:6px 0 10px;line-height:1.6}.pplead span{font-size:12px;color:var(--sub,var(--tk-ink2))}\n.pck{display:flex;flex-direction:column;border:1.5px solid var(--tk-ink);border-radius:6px;overflow:hidden;margin-bottom:8px;background:var(--tk-surface)}\n.pcr{display:flex;align-items:stretch;border-top:1px solid var(--tk-line2)}.pcr:first-child{border-top:0}.pcn{min-width:44px;display:flex;align-items:center;justify-content:center;border-right:1px solid var(--tk-line2);background:var(--tk-bg)}\n.pcc{display:flex;flex-wrap:wrap;gap:6px;padding:6px}\n.pcx{display:inline-flex;align-items:center;gap:4px;border:1.5px solid var(--tk-faint);border-radius:5px;padding:3px 7px;min-width:62px;background:var(--tk-surface);font-size:13px;cursor:pointer;user-select:none;scroll-margin:12px 0 210px}\n.pcx b{font-size:19px;min-width:1.2em;text-align:center}.pcx.un{border-color:var(--tk-amber);background:var(--tk-amber-soft)}\n.pcx.cur{border-color:var(--tk-blue);box-shadow:0 0 0 3px var(--tk-0b6bff-a35);background:var(--tk-blue-soft)}\n.ppaper{padding-bottom:0}.ppad{position:sticky;bottom:0;z-index:3;background:var(--tk-surface);border-top:1px solid var(--tk-line2);margin:10px -14px 0;padding:10px 12px 14px;box-shadow:0 -4px 10px var(--tk-000000-a06)}\n.pph{font-size:12.5px;color:var(--sub,var(--tk-ink2));margin-bottom:6px;text-align:center}.pph b{color:var(--tk-blue);font-size:14px}\n.ppk{display:grid;gap:6px}.ppk button{height:52px;border:1px solid var(--tk-faint);border-radius:10px;background:var(--tk-surface);font:inherit;font-size:21px;font-weight:700;cursor:pointer;min-width:0;padding:0}.ppk button:active{background:var(--tk-line)}\n.ppad .ppgo{display:block;width:100%;margin-top:8px}.pcx.miss{animation:pcxM .5s ease 2}@keyframes pcxM{0%,100%{transform:none}50%{transform:translateY(-3px)}}\n.wsd.rdy-go{background:var(--accent,var(--tk-blue));color:var(--tk-surface);border-radius:12px;padding:3px 10px;font-weight:800}\n.wsd.rdy-can{background:transparent;color:var(--accent,var(--tk-blue));border:1px solid var(--accent,var(--tk-blue));border-radius:12px;padding:2px 9px;font-weight:800}\n.wsd.rdy-late{background:transparent;border:1px dashed var(--tk-line2);border-radius:12px;padding:2px 9px}\n.wsbody.dk{background:transparent;min-height:100%}.wsbody.dk .app svg:not(svg svg):not(.katex svg):not(.garsv):not([stroke=\"currentColor\"]){filter:invert(.92) hue-rotate(180deg)}\n.wsbody\n.phw{min-width:0}.wsbk{display:none}\n@media(max-width:760px){.app.live.ml .phw{display:none}.app.live.mq .side{display:none}.app.live.mq .wsbk{display:block;margin:0 0 8px}\n .wsbkb{border:1px solid var(--tk-line2);background:var(--tk-surface);border-radius:8px;padding:8px 12px;font:inherit;font-size:14px;cursor:pointer}}\n.tent .ent-h{margin:2px 0 6px}.tent .ent-cd{display:inline-block;font-family:ui-monospace,Menlo,monospace;background:var(--tk-surface);border:1px solid var(--tk-line2);border-radius:6px;padding:1px 8px;font-size:13px}.tent .ent-who{font-size:14px;margin:0 0 12px;line-height:1.9}.tent .ent-prev{border:2px solid var(--tk-blue);border-radius:16px;background:var(--tk-surface);padding:14px 14px 16px;margin:6px 0 14px}.tent .ent-ph{font-size:12px;color:var(--tk-sub);font-weight:700}.tent .ent-sc{font-size:26px;font-weight:800;margin:2px 0}.tent .ent-sc small{font-size:14px;font-weight:700;color:var(--tk-sub);margin-left:6px}.tent .ent-tag{display:inline-block;font-size:12px;font-weight:800;border-radius:999px;padding:1px 10px}.tent .ent-tag.fx{background:var(--tk-amber-soft);color:var(--tk-warn)}.tent .ent-tag.ok{background:var(--tk-ok-soft);color:var(--tk-ok)}.tent .ent-st{display:flex;gap:4px;margin:10px 0 12px;font-size:11px}.tent .ent-st span{flex:1 1 auto;white-space:nowrap;text-align:center;padding:4px 6px;border-radius:6px;background:var(--tk-bg);color:var(--tk-sub);font-weight:700}.tent .ent-st span.d{background:var(--tk-ok-soft);color:var(--tk-ok)}.tent .ent-st span.cur{background:var(--tk-blue);color:var(--tk-surface)}.tent .ent-big{display:block;width:100%;padding:13px 6px;border-radius:12px;background:var(--tk-blue);color:var(--tk-surface);font-weight:800;font-size:16px;text-align:center;border:0;font-family:inherit;cursor:pointer}.tent .ent-ask{font-weight:800;font-size:16px;margin:4px 0 10px}.tent .ent-v{display:inline-flex;align-items:center;justify-content:center;width:auto;min-width:26px;padding:0 5px;box-sizing:border-box;height:26px;border-radius:6px;background:var(--tk-ink);color:var(--tk-surface);font-size:15px;margin-right:4px;vertical-align:-2px}.tent .ent-sub{font-size:12px;color:var(--tk-ink2);margin:-4px 0 10px;line-height:1.6}.tent .ent-go{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tent .ent-c{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 8px 12px;border:2px solid var(--tk-000000-a08);border-radius:14px;background:var(--tk-surface);color:inherit;font-family:inherit;cursor:pointer;text-align:center}.tent .ent-c.wide{grid-column:1/-1}.tent .ent-ic{width:24px;height:24px;color:var(--tk-blue)}.tent .ent-c b{font-size:15px}.tent .ent-c small{font-size:11px;color:var(--tk-sub);line-height:1.4}.tent .ent-act{margin-top:6px;display:block;width:100%;box-sizing:border-box;padding:9px 4px;border-radius:10px;background:var(--tk-blue);color:var(--tk-surface);font-weight:800;font-size:14px}.ppaper .pdres{display:flex;align-items:center;gap:8px;background:var(--tk-blue-soft);border:1px solid var(--tk-blue-line);color:var(--tk-blue-ink);border-radius:10px;padding:8px 10px;font-size:13px;font-weight:700;margin:0 0 10px}.ppaper .pdres button{margin-left:auto;font:inherit;font-size:12px;font-weight:600;background:var(--tk-surface);border:1px solid var(--tk-blue-line);color:var(--tk-blue-ink);border-radius:8px;padding:3px 8px;cursor:pointer}\n\n/* 練習の採点画面（2026-10-31・見本＝20261030_モック_採点ページの統一.html の ws）。色はモックの明るい方。暗い画面は .dk .app の反転にまかせる */\n.wres{--wr-bg:var(--tk-bg);--wr-sf:var(--tk-surface);--wr-ink:var(--tk-ink);--wr-sub:var(--tk-sub);--wr-line:var(--tk-000000-a09);--wr-ac:var(--tk-blue);--wr-acbg:var(--tk-blue-soft);--wr-gold:var(--tk-b8902f);--wr-ok:var(--tk-ok);--wr-ng:var(--tk-ng);--wr-bar:var(--tk-ink);--wr-chip:var(--tk-bg);--wr-stk1:var(--tk-blue-soft);--wr-stk2:var(--tk-blue-line);--wr-stki:var(--tk-blue-ink);--hk-r:var(--tk-ng);--hk-g:var(--tk-ok);--hk-y:var(--tk-b8892a);--hk-bg:var(--tk-ffffff-a75)}\n.phone.wres{background:var(--wr-bg);border:none;padding:12px 4px;max-width:560px;color:var(--wr-ink);font-size:15px;line-height:1.6}\n.wres.wr-in{color:var(--wr-ink);line-height:1.6}\n.wres .wr-num,.wres .wr-score,.wres .wr-no,.wres .wr-n{font-family:Manrope,'Noto Sans JP',sans-serif;font-variant-numeric:tabular-nums}\n\n\n\n\n\n\n\n.wres .wr-sec{margin-top:14px}\n.wres .wr-sh{display:flex;align-items:center;gap:8px;font-weight:800;font-size:16px;margin:0 0 4px}\n.wres .wr-n{width:24px;height:24px;border-radius:50%;background:var(--wr-ac);color:var(--tk-surface);display:inline-flex;align-items:center;justify-content:center;font-size:13px}\n.wres .wr-ss{font-size:13px;color:var(--wr-sub);margin:0 0 8px}\n\n\n\n\n\n\n.wres .wr-qb svg.gr{max-width:100%;height:auto}\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n.wres .wr-fold{width:100%;display:flex;align-items:center;gap:8px;background:var(--wr-sf);border:1px solid var(--wr-line);border-radius:14px;padding:12px 14px;font-weight:800;font-size:15px;color:var(--wr-ink);cursor:pointer;font-family:inherit}\n.wres .wr-c{margin-left:auto;color:var(--wr-sub);display:flex}.wres .wr-c svg{width:20px;height:20px}\n.wres .wr-fl{display:none;margin-top:6px}.wres .wr-fl.on{display:block}\n.wres .wr-bkr{text-align:right;margin:2px 0 4px}\n.wres .wr-bk{font-size:12px;font-weight:700;border:1px solid var(--wr-line);background:var(--wr-sf);color:var(--wr-ink);border-radius:999px;padding:3px 10px;cursor:pointer;font-family:inherit}\n.wres .wr-fr{display:flex;gap:8px;align-items:baseline;padding:7px 4px;border-bottom:1px solid var(--wr-line);font-size:13.5px}\n.wres .wr-p{flex:1;min-width:0;color:var(--wr-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.wres .wr-r{font-weight:700;flex:none;max-width:48%;text-align:right;min-width:5em}\n.wres .wr-r>.wr-stk{inset:0;font-size:10.5px}\n.wres .wr-allok{text-align:center;padding:14px;font-weight:700;color:var(--wr-sub)}\n.wres .wr-next{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:16px;background:var(--wr-ac);color:var(--tk-surface);border:none;border-radius:14px;padding:13px;font-weight:800;font-size:16px;font-family:inherit;cursor:pointer}\n.wres .wr-next svg{width:18px;height:18px}\n\n.wres .wr-cnt2{text-align:center;font-size:14px;color:var(--wr-sub);font-weight:700}.wres .wr-cnt2 b{color:var(--wr-ink);font-size:16px}\n.wres .wr-seen{display:inline-block;margin-top:6px;font-size:12px;font-weight:800;color:var(--wr-ok);border:1.5px solid var(--wr-ok);border-radius:999px;padding:0 8px}\n.wres .wr-seen[hidden]{display:none}\n.wres .wr-chs .tfsv svg{max-width:150px;height:auto;vertical-align:middle}\n.tstep .wres.wr-in .wr-teach{margin-top:0}\n/* 2026-12-15 川上さん Z（AK・AL ア）：今の形のまま見やすくする。教材名の札・横の字・問題番号の札・説明の字を大きく濃く。暗い画面で明るい灰色に浮いていた札とボタンは、暗い地に明るい字 */\n.phone .ghd .ghl .tag{font-size:18px;padding:4px 12px}\n.phone .ghd .ghn{font-size:14.5px;color:var(--tk-ink)}\n.ghbk{flex:none;border:1px solid var(--tk-line2);background:var(--tk-surface);color:var(--tk-ink);border-radius:8px;padding:2px 10px;font:inherit;font-size:15px;font-weight:700;cursor:pointer;white-space:nowrap}\n.wr-top .ghbk{margin-right:4px}\n.sbw:has(.ghbk){display:flex;align-items:center;gap:8px}.sbw .ghbk~.sbar{flex:1;min-width:0}\n.phone .tstrip button{font-size:17px;min-width:40px;height:40px}/* 2026-12-16 18:13 川上さん「Aイ」（修正メモ箱 eli4・スマホの幅で番号の札が3段・見本 20261216_見本_スマホの幅の問題番号の札.png）：スマホの幅だけ 30px・14px。iPad の幅は 12-15 Z の 40px・17px のまま */@media (max-width:600px){.phone .tstrip{gap:3px}.phone .tstrip button{font-size:14px;min-width:30px;height:30px;padding:1px 4px}}\n.phone .tstep .tsd{font-size:15px;color:var(--tk-ink)}\n.phone .tvg{font-size:15px}\n:host([data-tk-dk]) .tag.X{background:var(--tk-line2)!important;color:var(--tk-ink)!important}\n:host([data-tk-dk]) .tstrip button.done{background:var(--tk-line2);color:var(--tk-ink);border-color:var(--tk-line2)}\n:host([data-tk-dk]) .next:not(.sub){background:var(--tk-line2);color:var(--tk-ink)}\n:host([data-tk-dk]) .wr-lb,:host([data-tk-dk]) .wr-ic{background:var(--tk-line2);color:var(--tk-ink)}\n";
WS_CSS=(window.ktNokoru?ktNokoru.css:"")+"\n"+window.ktGyo.css+"\n"+window.ktSb.css+"\n"+window.ktKc.css+"\n"+window.ktOwari.css+"\n.ow{--accent:var(--tk-blue);--surface:var(--tk-surface)}\n:host{--kc-ok:var(--tk-ok);--kc-bl:var(--tk-blue);--kc-gd:var(--tk-caa24a);--kc-gdink:var(--tk-8a6410);--wr-shadow:var(--tk-141828-a06);--hk-yglow:var(--tk-caa24a-a18)}\n:host{--wr-lcline:var(--tk-facc15-a9);--wr-lcmk:var(--tk-facc15-a55);--sb-cmbink:var(--tk-ink);--kk-onink:var(--tk-surface);--sb-sf:var(--tk-surface);--sb-ink:var(--ink);--sb-sub:var(--sub);--sb-dn:var(--tk-000000-a06);--sb-line:var(--tk-line);--sb-gold:var(--tk-caa24a);--sb-fx:var(--tk-amber);--sb-fxbg:var(--tk-amber-soft);--sb-fxink:var(--tk-8a6410);--sb-fxtr:var(--tk-e8a317-a25)}.sbw{margin:6px 2px 8px}.sb-s.gnav{cursor:pointer}.sb-s.gnav:hover .sb-n{text-decoration:underline}.sb-fuda.ez{color:var(--tk-teal);background:var(--tk-ok-soft)}\n"+WS_CSS;   /* 2026-11-30 進み具合の帯（kyotsu/shinchoku.js） */
WS_CSS=WS_CSS.replace("/*@SEN@*/",":host{--sn-line:var(--tk-000000-a14);--sn-sf:var(--tk-surface);--sn-ink:var(--tk-ink);--sn-ok:var(--ok);--sn-okbg:var(--tk-ok-soft);--sn-ng:var(--ng);--sn-ngbg:var(--tk-ng-soft);--sn-ac:var(--tk-blue);--sn-acbg:var(--tk-blue-soft);--sn-acink:var(--tk-blue-ink)}\n"+__SEN_CSS);   /* 2026-11-29 段2：選択肢のボタンの見た目は kyotsu/sentaku.css が正。色はここで渡す（色を1つにするのは順4） */   /* 2026-11-29 段2：採点後の1問の行は kyotsu/saiten_gyo.js が正 */
WS_CSS+=".dg-plan{border:2px solid var(--ac,var(--tk-blue));background:var(--tk-blue-soft);border-radius:12px;padding:12px 14px;margin:12px 0 4px}.dg-pl{font-size:13px;color:var(--acink,var(--tk-blue-ink));font-weight:700}.dg-pt1{font-size:19px;font-weight:800;margin-top:2px}.dg-pc{font-size:13px;color:var(--tk-blue-ink);margin-top:4px}.dg-sec{margin-top:10px;border:1px solid var(--tk-line);border-radius:10px;overflow:hidden;background:var(--tk-surface)}.dg-sh{display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--tk-bg2);font-size:14px;font-weight:700}.dg-sn{flex:1}.dg-ss{white-space:nowrap}.dg-ss.ok{color:var(--tk-ok)}.dg-ss.ng{color:var(--tk-ng-ink)}.dg-pr{display:flex;align-items:center;gap:8px;padding:9px 10px;border-top:1px solid var(--tk-line);font-size:14px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.dg-no{width:46px;flex:none;color:var(--sub,var(--tk-sub));font-weight:700}.dg-nm{flex:1;min-width:0}.dg-ox{font-size:12px;color:var(--sub,var(--tk-sub));white-space:nowrap}.dg-pill{font-size:11px;border-radius:999px;padding:2px 9px;font-weight:700;white-space:nowrap}.dg-pill.lr{background:var(--tk-blue-soft);color:var(--acink,var(--tk-blue-ink))}.dg-pill.ps{background:var(--tk-ok-soft);color:var(--tk-ok)}.dg-pill.here{background:var(--ac,var(--tk-blue));color:var(--tk-surface)}.dg-tm{font-size:10px;color:var(--tk-warn-ink);background:var(--tk-amber-soft);border-radius:4px;padding:1px 5px;margin-left:6px;font-weight:700}.ent-dg{font-size:14px;font-weight:700;color:var(--acink,var(--tk-blue-ink));margin:8px 0 2px}.dg-fs{font-size:12px;font-weight:400;color:var(--sub,var(--tk-sub));margin-left:8px}.dark .dg-plan{background:var(--tk-ink);border-color:var(--tk-blue)}.dark .dg-pl,.dark .dg-pc{color:var(--tk-blue-line)}.dark .dg-sec{background:var(--tk-ink);border-color:var(--tk-ink2)}.dark .dg-sh{background:var(--tk-ink)}.dark .dg-pr{border-color:var(--tk-ink2)}";
WS_CSS+="\n"+__TI_CSS;
WS_CSS+="\n.tsgo.skwait{opacity:.45}";WS_CSS+="\n.eimg img{max-height:160px!important;max-width:100%!important;width:auto!important;height:auto!important}";   /* 2026-12-21 22:34 川上さん「英検の診断テスト、イラストがでかすぎ…補助的な話…アプリ上も紙上も調整」：問題データ（eiken_mt の json 23本・636か所）の高さ 240px を、解く画面ではここ1か所で 160px までにする */WS_CSS+="\n"+ktMada.css;   /* 2026-12-21 23:33 案内の吹き出しと光らせる動きは kyotsu/mada.js（印 KT-MDA）へ移した */   /* 2026-12-11 シールの案内（質問C ア）。色＝文字の色と地の色を入れかえた吹き出し（暗い画面でも同じ入れかえ） */
WS_CSS+="\n:host{--an-line:var(--tk-blue);--an-bg:var(--tk-blue-soft);--an-ink:var(--tk-blue-ink);--an-ok:var(--ok);--an-okbg:var(--tk-ok-soft)}\n"+__AN_CSS;   /* 2026-12-01 番号4③（質問BI ア）：文の中の穴は kyotsu/ana.css。色はここで渡す */   /* 2026-12-01 番号6・7：解く画面の部品の色は kyotsu/toku_iro.css の --tk-*（明るい値＝前の色・暗い値＝前の反転と同じ見え方） */
/* 2026-12-01 番号7：暗い画面は画面全体の反転（filter:invert）をやめ、色の変数で描く。問題データや JS が要素にじかに書く色（インラインの style。式の色・表のぬり・線など）は、
   前の反転と同じ計算（invert(.92) hue-rotate(180deg)）で、描いたときに直す。図（SVG）は反転のまま＝ここでは直さない（質問BD）。直した値を覚え、二度直さない。 */
var __TK_M=[[-0.574,1.43,0.144],[0.426,0.43,0.144],[0.426,1.43,-0.856]];
function __tkTf(r,g,b){var x=[r,g,b].map(function(v){v/=255;return v*0.08+(1-v)*0.92;});return __TK_M.map(function(m){var v=Math.round((m[0]*x[0]+m[1]*x[1]+m[2]*x[2])*255);return v<0?0:(v>255?255:v);});}
var __TK_RE=/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])|rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+)\s*)?\)/g;
function __tkFix(e){try{if(!e||e.nodeType!==1||!e.hasAttribute('style')||e.closest('svg'))return;var __h=e.getRootNode().host;if(!__h||!__h.hasAttribute('data-tk-dk'))return;var st=e.getAttribute('style');if(st===e.__tkS)return;var done=e.__tkD||(e.__tkD={});
  var n=st.replace(__TK_RE,function(m,h,r,g,b,a,off,all){if(done[m])return m;if(h!=null){if(all.slice(Math.max(0,off-4),off)==='url(')return m;if(h.length===3)h=h.replace(/./g,'$&$&');r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16);}
   var c=__tkTf(+r,+g,+b),o=(a!=null?'rgba('+c[0]+', '+c[1]+', '+c[2]+', '+a+')':'rgb('+c[0]+', '+c[1]+', '+c[2]+')');done[o]=1;return o;});
  if(n!==st){e.__tkO=st;e.setAttribute('style',n);}e.__tkS=e.getAttribute('style');}catch(x){}}
/* 開いたまま明るい・暗いを変える（2026-12-27）。top＝この中を全部・k＝暗いか。じかに書いた色は、暗くするとき直した前の値（__tkO）に戻す */
window.ktDark=function(top,k){top.querySelectorAll('*').forEach(function(h){var s=h.shadowRoot;if(!s)return;var wb=s.querySelector('.wsbody'),gr=h.classList.contains('gg-root');
  if(wb||gr){k?h.setAttribute('data-tk-dk',''):h.removeAttribute('data-tk-dk');}if(gr&&!wb){k?h.setAttribute('data-dk',''):h.removeAttribute('data-dk');}if(h.id==='host')h.classList.toggle('dkhost',k);
  if(wb){wb.classList.toggle('dk',k);if(gr)h.style.background=k?'transparent':'';if(k&&!s.__tkW){s.__tkW=1;__tkDkWatch(s);}
    s.querySelectorAll('[style]').forEach(function(e){if(k)__tkFix(e);else if(e.__tkO!=null&&e.getAttribute('style')===e.__tkS){e.setAttribute('style',e.__tkO);e.__tkO=e.__tkS=null;e.__tkD=null;}});}
  ktDark(s,k);});};
function __tkDkWatch(root){try{var go=function(n){if(!n||n.nodeType!==1)return;__tkFix(n);if(n.querySelectorAll)n.querySelectorAll('[style]').forEach(__tkFix);};
  new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes')__tkFix(m.target);else m.addedNodes.forEach(go);});}).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});
  root.querySelectorAll('[style]').forEach(__tkFix);}catch(x){}}
var WS_BODY="\n<div id=\"selp\" hidden></div><div id=\"v-app\"></div><div id=\"v-q\" hidden></div><div id=\"v-a\" hidden></div>\n";
window.GG_PAPER_CSS=".wsp,.wsp .app{--gs1:#FF4B00/*iro:紙*/;--gs2:#005AFF/*iro:紙*/;--gs3:#03AF7A/*iro:紙*/;--gs4:#990099/*iro:紙*/;--gs5:#F6AA00/*iro:紙*/}.wsp .gsa,.wsp .gsb,.wsp .gsc,.wsp .gsd,.wsp .gse,.wsp .gsr{position:relative;border-bottom:3px solid var(--gs1)}.wsp .katex .munder .sizing.reset-size6.size3{font-size:.9em}.wsp .gsb{border-bottom-color:var(--gs2)}.wsp .gsc{border-bottom-color:var(--gs3)}.wsp .gsd{border-bottom-color:var(--gs4)}.wsp .gse{border-bottom-color:var(--gs5)}.wsp .gnum .gsa::after,.wsp .gnum .gsb::after,.wsp .gnum .gsc::after,.wsp .gnum .gsd::after,.wsp .gnum .gse::after{position:absolute;left:50%;transform:translateX(-50%);top:100%;margin-top:1px;font:700 10px/1 sans-serif}.wsp .gnum .gsa::after{content:'①';color:var(--gs1)}.wsp .gnum .gsb::after{content:'②';color:var(--gs2)}.wsp .gnum .gsc::after{content:'③';color:var(--gs3)}.wsp .gnum .gsd::after{content:'④';color:var(--gs4)}.wsp .gnum .gse::after{content:'⑤';color:var(--gs5)}.wsp .gnum{padding-bottom:10px}.wsp .katex.gnum{display:inline-block;padding-bottom:13px}.wsp .garh{position:relative;padding-top:44px!important}.wsp .garhd{padding-bottom:40px!important}.wsp svg.garsv{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}.wsp .garp{fill:none;stroke:var(--gs1);stroke-width:1.7}.wsp .garf{fill:var(--gs1)}.wsp .garp.garp2{stroke:var(--gs2)}.wsp .garf.garf2{fill:var(--gs2)}.wsp .gart.gart2{fill:var(--gs2)}.wsp .gart{font-size:12px;fill:var(--gs1);paint-order:stroke;stroke:#fff/*iro:紙*/;stroke-width:4px}.wsp .gbox{float:right;clear:right;max-width:46%;margin:2px 0 8px 14px;padding:6px 10px;border:1px solid #c9ced6/*iro:紙*/;border-radius:8px;background:#f5f6f8/*iro:紙*/}.wsp .gbox .gbrow{margin:3px 0}.wsp .gbtag{display:inline-block;font-size:12px;color:#111/*iro:紙*/;font-weight:700;border:1px solid #9ca3af/*iro:紙*/;border-radius:4px;padding:0 5px;margin:3px 0}.wsp .gbfig svg{max-width:100%;height:auto}.wsp .dv::after{content:'';display:block;clear:both}.wsp .gbox .gbrow.garh{padding-top:0!important}.wsp .gbox .gbrow.garhd{padding-bottom:0!important}.wsp .gbox .katex.garK{display:inline-block;padding-top:44px}.wsp .gbox .katex.garKd{padding-bottom:40px}.wsp .gbox:has(table){float:none;max-width:100%;width:fit-content;margin:6px 0}.wsp .gbox{min-width:min-content}.wsp .gphone{display:none}.wsp .eqg .eqnt{display:none}.wsp .gbox,.wsp .garp,.wsp .gsa,.wsp .gsb,.wsp .gsc,.wsp .gsd,.wsp .gse,.wsp .gsr{-webkit-print-color-adjust:exact;print-color-adjust:exact}.wsp .gwm{clear:both;-webkit-print-color-adjust:exact;print-color-adjust:exact;display:flow-root;margin:10px 0 4px;padding:6px 10px 7px 12px;border:1px solid #fdba74/*iro:紙*/;border-left:4px solid #c2410c/*iro:紙*/;border-radius:8px;background:#fff7ed/*iro:紙*/}.wsp .dv .gwm .gwmr.gwmk,.wsp .gwm .gwmr.gwmk{font-weight:700;color:#1a1a1a/*iro:紙*/;margin-top:10px;padding-top:6px;border-top:1px dashed #fdba74/*iro:紙*/}.wsp .dv .gwm .gwmh+.gwmr.gwmk,.wsp .gwm .gwmh+.gwmr.gwmk{margin-top:3px;padding-top:0;border-top:0}.wsp .gwm .gwmx{font-size:14.5px}.wsp .gmore{display:inline-block;margin:6px 0;padding:5px 12px;border:1px solid #c9ced6/*iro:紙*/;border-radius:999px;background:#fff/*iro:紙*/;color:#374151/*iro:紙*/;font-size:13px;font-weight:700;cursor:pointer}.wsp .sheet .ktrt,.wsp .sheet .ktug,#v-a .ktrt,#v-a .ktug,#v-q .ktrt,#v-q .ktug,.sheet .gmore,.sheet .gmorebox,#v-a .gmore,#v-a .gmorebox,#v-q .gmore,#v-q .gmorebox{display:none!important}@media print{.gmore,.gmorebox{display:none!important}}.wsp .ktrt,.wsp .gmore,.wsp .gmorebox,#v-a .gmore,#v-a .gmorebox{display:none!important}.wsp .gbox .gbh{font-size:12px;font-weight:700;color:#475569/*iro:紙*/;margin:0 0 2px;letter-spacing:.02em}.wsp .gwm .gwmh{font-size:12.5px;font-weight:700;color:#c2410c/*iro:紙*/;margin:0 0 2px;letter-spacing:.02em}.wsp .dv .gwm .wt,.wsp .gwm .gwmr{font-size:13.5px;color:#1a1a1a/*iro:紙*/;margin:3px 0 0;font-weight:400;line-height:1.6}.wsp .gbox .katex{white-space:nowrap}.wsp{font-size:16px}.wsp *{margin:revert;padding:revert}.wsp table,.wsp thead,.wsp tbody,.wsp tr,.wsp th,.wsp td{all:revert}.wsp{--ink:#1a1a1a/*iro:紙*/;--sub:#555/*iro:紙*/;--w:#2563eb/*iro:紙*/;--t:#0f766e/*iro:紙*/;--e:#b45309/*iro:紙*/;--p:#6b21a8/*iro:紙*/;--bg:#f4f5f7/*iro:紙*/;--ok:#15803d/*iro:紙*/;--ng:#b91c1c/*iro:紙*/;--ac:#2563eb/*iro:紙*/;--acink:#1d4ed8/*iro:紙*/}.wsp *{box-sizing:border-box}.wsp{margin:0;background:var(--bg);color:var(--ink);font-family:\"Noto Sans JP\",\"Yu Gothic\",sans-serif;line-height:1.7}.wsp .bar{position:sticky;top:0;z-index:5;background:#fff/*iro:紙*/;border-bottom:1px solid #ddd/*iro:紙*/;padding:8px 16px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}.wsp .bar b{margin-right:8px}.wsp .bar button{border:1px solid #bbb/*iro:紙*/;background:#fff/*iro:紙*/;border-radius:8px;padding:6px 12px;font:inherit;font-size:14px;cursor:pointer}.wsp .bar button.on{background:var(--ink);color:#fff/*iro:紙*/;border-color:var(--ink)}.wsp main{max-width:980px;margin:0 auto;padding:16px 16px 60px}.wsp .note{color:var(--sub);font-size:13px}.wsp .emb .note,.wsp .emb .bar>b{display:none}.wsp .emb .bar{padding:6px 10px}.wsp .emb main{padding:8px 10px 60px;max-width:none}.wsp .tag{display:inline-block;border-radius:6px;padding:0 8px;font-weight:700;font-size:12px;color:#fff/*iro:紙*/;vertical-align:middle}.wsp .P{background:var(--p)}.wsp .W{background:var(--w)}.wsp .T{background:var(--t)}.wsp .E{background:var(--e)}.wsp .app{display:grid;grid-template-columns:300px 1fr;gap:16px}@media(max-width:760px){.wsp .app{grid-template-columns:1fr}}.wsp .side{background:#fff/*iro:紙*/;border:1px solid #ddd/*iro:紙*/;border-radius:10px;padding:10px}.wsp .side .u{font-size:12px;color:var(--sub)}.wsp .side .pt{font-weight:700;margin:4px 0 8px}.wsp .side button{display:block;width:100%;text-align:left;border:1px solid #ddd/*iro:紙*/;background:#fff/*iro:紙*/;border-radius:8px;padding:6px 8px;margin:4px 0;font:inherit;font-size:14px;cursor:pointer}.wsp .side button.on{border-color:var(--ink);box-shadow:0 0 0 1px var(--ink)}.wsp .phone{background:#fff/*iro:紙*/;border:1px solid #ddd/*iro:紙*/;border-radius:14px;padding:16px;max-width:520px}.wsp .phone.wu{border:2px solid var(--w);background:#f5f9ff/*iro:紙*/}.wsp .pcard{border:2px solid var(--p);border-radius:10px;padding:10px 14px;background:#faf5ff/*iro:紙*/;margin-bottom:12px}.wsp .pcard h3{margin:0 0 4px;font-size:15px;color:var(--p)}.wsp .pcard table{border-collapse:collapse;width:100%;font-size:14px}.wsp .pcard td{border-bottom:1px solid #e9d5ff/*iro:紙*/;padding:3px 4px}.wsp .pc{border:2px solid var(--p);border-radius:10px;padding:10px 14px;background:#faf5ff/*iro:紙*/;margin-bottom:10px}.wsp .pch{font-weight:700;color:var(--p);margin-bottom:4px}.wsp .pcw{font-weight:700;margin-bottom:6px}.wsp .pcl{margin:2px 0}.wsp .pcn,.wsp .pcx{background:#fff/*iro:紙*/;border-radius:8px;padding:6px 10px;margin:4px 0;font-size:14.5px}.wsp .lb{display:inline-block;font-size:11px;font-weight:700;border-radius:4px;padding:0 6px;margin-right:8px;background:#e9d5ff/*iro:紙*/;color:#4c1d95/*iro:紙*/}.wsp .lb.x{background:#4c1d95/*iro:紙*/;color:#fff/*iro:紙*/}.wsp .hj{display:flex;gap:12px;align-items:center;margin:6px 0;font-size:13.5px}.wsp .hj svg{flex-shrink:0}.wsp .pr{display:flex;gap:8px;align-items:flex-start;background:#fff/*iro:紙*/;border-radius:8px;padding:6px 10px;margin:5px 0;font-size:15px}.wsp .pr .lb{margin-top:3px;flex-shrink:0;min-width:72px;text-align:center}.wsp .pr .pt{line-height:2;flex:1;min-width:0}.wsp .pr.stk{flex-direction:column;gap:2px}.wsp .pr.stk .lb{min-width:0;align-self:flex-start}.wsp .pr.stk>.pt{flex:none;width:100%}.wsp .sm{font-size:12.5px;color:var(--sub)}.wsp .bl{position:relative;display:inline-block;text-align:center;min-width:52px;padding:0 8px;margin:0 2px;border-radius:7px;background:#ede9fe/*iro:紙*/;border:1.5px dashed #6b21a8/*iro:紙*/;color:#6b21a8/*iro:紙*/;font-weight:800;cursor:pointer;line-height:1.6}.wsp .bl.open{background:#6b21a8/*iro:紙*/;color:#fff/*iro:紙*/;border-style:solid}.wsp .bl.fill{min-width:0;padding:0 4px;background:none;border:0;border-bottom:2px solid #c4b5fd/*iro:紙*/;border-radius:0;color:var(--ink);cursor:default}.wsp .bl.fill.miss{border-bottom-color:#f59e0b/*iro:紙*/}.wsp .pt-fb{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);background:#15803d/*iro:紙*/;color:#fff/*iro:紙*/;font-size:12px;border-radius:6px;padding:0 6px;white-space:nowrap;margin-bottom:4px}.wsp .pt-fb.miss{background:#f59e0b/*iro:紙*/}.wsp .pt-left{font-size:13px;color:var(--sub);text-align:right;min-height:18px}.wsp .pt-pick{margin-top:6px;padding-top:10px;border-top:1px solid #ddd/*iro:紙*/}.wsp .pt-chs{display:flex;flex-wrap:wrap;gap:8px}.wsp .pt-ch{background:#fff/*iro:紙*/;border:1.5px solid #ccc/*iro:紙*/;border-radius:12px;padding:8px 16px;font:inherit;font-size:16px;font-weight:700;cursor:pointer;min-height:44px}.wsp .pt-ch.dim{opacity:.3}.wsp .pt-ch.hit{border-color:#15803d/*iro:紙*/;background:#dcfce7/*iro:紙*/;color:#15803d/*iro:紙*/}.wsp .next:disabled{background:#bbb/*iro:紙*/;cursor:default}.wsp .pbl{display:inline-block;border:1px solid #888/*iro:紙*/;min-width:60px;text-align:left;font-size:10px;color:#888/*iro:紙*/;padding:0 3px;height:24px;vertical-align:middle;margin:0 2px}.wsp .pgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px}.wsp .pgrid .pc,.wsp .pgrid .pr,.wsp .pgrid .pt{min-width:0}.wsp .pgrid svg{max-width:100%;height:auto}.wsp .pgrid .pc:has(table.cv){grid-column:1/-1}.wsp.vq .pgrid{display:block;column-count:2;column-gap:6px}.wsp.vq .pgrid .pc{break-inside:avoid;display:block;margin:0 0 6px}.wsp.vq .pgrid .pc:has(table.cv),.wsp.vq .pgrid .pc.wide{column-span:all}.wsp.vq .pgrid .eqg,.wsp.va .pgrid .eqg{grid-template-columns:max-content max-content minmax(5em,1fr)}.wsp.vq .pgrid .eqg .eqn,.wsp.va .pgrid .eqg .eqn{font-size:10px;padding-left:4px}.wsp .pgrid .pc{margin:0;padding:6px 8px}.wsp .pgrid .pr{font-size:12px;padding:2px 4px;margin:2px 0}.wsp .pgrid .pr .lb{min-width:56px;font-size:10px}.wsp .pgrid .pr .pt{line-height:1.8}.wsp .pgrid .hj svg{width:64px;height:auto}.wsp .pgrid .hj{font-size:10.5px;gap:6px}.wsp .pgrid .pch{font-size:12.5px;margin:0}.wsp .dv{margin:4px 0}.wsp .dv .we{font-size:16px;font-weight:700;color:var(--ink);margin:4px 0 6px}.wsp .dv .wn{margin:2px 0 2px 1.2em;padding:0;font-size:13px;color:#444/*iro:紙*/;font-weight:400}.wsp .dv .wt{font-size:13px;color:#444/*iro:紙*/;margin:6px 0 2px;font-weight:400}.wsp .sheet .dv .we{font-size:13.5px}.wsp .sheet .dv .wn{font-size:12px}.wsp .tb{border-collapse:collapse;margin:4px 0;font-size:15px}.wsp .tb th,.wsp .tb td{border:1px solid #9ca3af/*iro:紙*/;padding:2px 10px;text-align:center;min-width:44px;background:#fff/*iro:紙*/}.wsp .tb th{background:#f3f4f6/*iro:紙*/}.wsp .pgrid .tb{font-size:11.5px}.wsp .pgrid .tb th,.wsp .pgrid .tb td{padding:0 4px;min-width:26px}.wsp .side .pt2{font-weight:700;font-size:13px;margin:10px 0 2px}.wsp .side .prow{display:flex;flex-direction:column}.wsp .tag.X{background:#374151/*iro:紙*/}.wsp .fillbox{background:#fff/*iro:紙*/;border:1px solid #e5e7eb/*iro:紙*/;border-radius:10px;padding:8px 10px}.wsp .blank.s{min-width:60px}.wsp .opts{font-size:13px}.wsp .opt6{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;line-height:2;margin:2px 0 2px 1.4em;font-size:13px}.wsp .score{font-size:40px;font-weight:800;text-align:center;margin:10px 0}.wsp .score span{font-size:18px;color:var(--sub)}.wsp .tr{border-top:1px solid #eee/*iro:紙*/;padding:6px 0;font-size:14px}.wsp .tr.x{background:#fff7ed/*iro:紙*/}.wsp .ta{font-size:13px;color:#444/*iro:紙*/;margin:2px 0}.wsp .tba td{min-width:22px;padding:2px 4px}.wsp .tba tr.yn td,.wsp .tba tr.xn td{border:0;background:none;font-size:13px;color:#FF4B00/*iro:紙*/;font-weight:700;padding:0}.wsp .tba tr.xn td{color:#005AFF/*iro:紙*/}.wsp .tba tr.yn th,.wsp .tba tr.xn th{border:0;background:none}.wsp .wtb{margin:4px 0;overflow-x:auto}.wsp .calc{display:inline-block;font-size:13px;font-weight:700;border:1.5px solid #374151/*iro:紙*/;border-radius:6px;padding:1px 8px;margin:0 0 8px}.wsp #pv-bar{position:fixed;left:0;right:0;bottom:0;z-index:50;display:flex;align-items:center;gap:8px;padding:8px 12px;background:#1f2937/*iro:紙*/;color:#fff/*iro:紙*/;font-size:13px;font-weight:700;flex-wrap:wrap}.wsp #pv-bar button{font:inherit;border:0;border-radius:8px;padding:6px 11px;background:#374151/*iro:紙*/;color:#fff/*iro:紙*/;cursor:pointer}.wsp #pv-bar #pv-pos{min-width:200px;text-align:center}.wsp #pv-bar label{display:inline-flex;align-items:center;gap:4px}.wsp #pv-bar .pvn{margin-left:auto;color:#cbd5e1/*iro:紙*/;font-weight:500}.wsp{padding-bottom:56px}.wsp .eqg{display:grid;grid-template-columns:max-content max-content minmax(5em,1fr);column-gap:2px;row-gap:4px;align-items:baseline;margin:4px 0}.wsp .eqg .eql{text-align:right}.wsp .eqg .eqr{text-align:left}.wsp .eqg .eqn{font-size:12px;color:#555/*iro:紙*/;padding-left:12px;line-height:1.4}.wsp .eqg .eqn:not(:empty)::before{content:'… ';color:#999/*iro:紙*/}.wsp.vq .eqg,.wsp.va .eqg{grid-template-columns:max-content max-content minmax(7em,1fr)}.wsp.vq .eqg .eqn,.wsp.va .eqg .eqn{font-size:10.5px;padding-left:6px}.wsp .gr{display:block;margin:4px 0;max-width:100%}.wsp .g2{display:flex;gap:10px;flex-wrap:wrap}.wsp .gc{font-size:13px;text-align:center}.wsp .tb.inc{display:inline-table;margin:2px 6px 2px 0;font-size:13px;vertical-align:middle}.wsp .tb.inc td,.wsp .tb.inc th{min-width:40px;padding:1px 8px}.wsp .grq{margin:6px 0}.wsp .pgrid .gr{width:150px;height:150px}.wsp .gzoom{position:fixed;inset:0;background:rgba(0,0,0,.55)/*iro:紙*/;display:flex;align-items:center;justify-content:center;z-index:99}.wsp .gzoom svg{width:min(92vw,92vh);height:min(92vw,92vh);background:#fff/*iro:紙*/;border-radius:10px}.wsp #ph svg.gr{cursor:zoom-in}.wsp.va svg.gr-big,.wsp.vq svg.gr-big{width:300px;height:300px}.wsp .pdots{font-size:12px;color:var(--sub);margin:4px 0 8px}.wsp .fb .okm{color:var(--ok);font-weight:700}.wsp .fb .dv{color:var(--ink)}.wsp .q{background:#fff8e1/*iro:紙*/;border:1px solid #f0d58a/*iro:紙*/;border-radius:8px;padding:10px 14px;margin:8px 0}.wsp .prog{font-size:12px;color:var(--sub)}.wsp .stepq{font-weight:700;margin:10px 0 6px}.wsp .ch{display:grid;grid-template-columns:1fr 1fr;gap:8px}.wsp .ch.long{grid-template-columns:1fr}.wsp .ch button{border:1px solid #bbb/*iro:紙*/;background:#fff/*iro:紙*/;border-radius:10px;padding:10px;font:inherit;font-size:16px;cursor:pointer;min-height:48px}.wsp .ch button.ok{border-color:var(--ok);background:#dcfce7/*iro:紙*/}.wsp .ch button.ng{border-color:var(--ng);background:#fee2e2/*iro:紙*/}.wsp .fb{margin-top:8px;font-size:14px;min-height:24px}.wsp .fb.ok{color:var(--ok);font-weight:700}.wsp .fb.ng{color:var(--ng)}.wsp .done{display:flex;flex-direction:column;gap:6px;margin-top:6px}.wsp .done div{font-size:14px;border-left:3px solid #ccc/*iro:紙*/;padding-left:8px}.wsp .next{margin-top:10px;border:0;background:var(--ink);color:#fff/*iro:紙*/;border-radius:10px;padding:8px 18px;font:inherit;cursor:pointer}.wsp .sheet{background:#fff/*iro:紙*/;border:1px solid #bbb/*iro:紙*/;box-shadow:0 1px 4px rgba(0,0,0,.08)/*iro:紙*/;width:min(100%,186mm);margin:0 auto 16px;padding:10mm 10mm 12mm;font-size:13.5px}.wsp .sh-top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid var(--ink);padding-bottom:4px;margin-bottom:8px}.wsp .sh-top .t{font-weight:700;font-size:16px}.wsp .sh-top{gap:12px}.wsp .sh-top .f{font-size:12px;display:flex;gap:10px;white-space:nowrap;flex-shrink:0}.wsp .sh-top .f span{border-bottom:1px solid #666/*iro:紙*/;min-width:60px;display:inline-block}.wsp .sec{margin:10px 0 4px;font-weight:700;display:flex;align-items:center;gap:6px}.wsp .pbox{border:1.5px solid var(--p);border-radius:6px;padding:6px 10px}.wsp .peek{float:right;font-size:12px;padding:3px 10px;border:1.5px solid var(--p);border-radius:999px;background:#fff/*iro:紙*/;color:var(--p);font-weight:700;cursor:pointer}.wsp .peekov{position:fixed;inset:0;background:rgba(0,0,0,.45)/*iro:紙*/;z-index:50;overflow:auto;padding:16px}.wsp .peekin{background:#fff/*iro:紙*/;max-width:560px;margin:0 auto;border-radius:10px;padding:10px 12px}.wsp .peekin .pc{margin:8px 0}.wsp .peekh{position:sticky;top:-10px;background:#fff/*iro:紙*/;padding:6px 0;border-bottom:1px solid #e9d5ff/*iro:紙*/;z-index:1}.wsp .peekx{float:right;font-size:13px;padding:3px 12px;border-radius:999px;border:1px solid #999/*iro:紙*/;background:#f5f5f5/*iro:紙*/}.wsp .pbox table.pt{border-collapse:collapse;font-size:12px;width:100%;margin-top:4px}.wsp .pbox .pt td,.wsp .pbox .pt th{border:1px solid #d8b4fe/*iro:紙*/;padding:3px 6px;vertical-align:top;text-align:left}.wsp .pbox .pt th{background:#f3e8ff/*iro:紙*/}.wsp .pbox .hj{margin:2px 0}.wsp .qq{margin:6px 0 2px}.wsp .qq .n{font-weight:700;margin-right:4px}.wsp .blank{display:inline-block;border:1px solid #888/*iro:紙*/;min-width:130px;height:26px;vertical-align:middle;margin:0 4px}.wsp .blank.w{min-width:220px}.wsp .row{margin:4px 0 4px 1.4em}.wsp .memo{border:1px dashed #aaa/*iro:紙*/;height:22mm;margin:4px 0 6px 1.4em;color:#aaa/*iro:紙*/;font-size:11px;padding:1px 6px}.wsp .memo.s{height:14mm}.wsp .ans{color:#c00/*iro:紙*/;font-weight:700}.wsp .sheet .ans{color:#b91c1c/*iro:紙*/;font-weight:700;border:1.5px solid #1a1a1a/*iro:紙*/;border-radius:4px;padding:2px 6px;background:#fff/*iro:紙*/;display:inline-block;line-height:1.5}.wsp .sheet .ans::before{content:'答え';font-size:10px;font-weight:700;color:#fff/*iro:紙*/;background:#1a1a1a/*iro:紙*/;border-radius:3px;padding:0 4px;margin-right:6px;vertical-align:2px}.wsp .sheet .pgrid .ans::before{content:none}.wsp .sheet .exp::before{content:'解説';display:inline-block;font-size:10px;font-weight:700;border:1px solid #1a1a1a/*iro:紙*/;border-radius:3px;padding:0 4px;margin-bottom:2px}.wsp .sheet .tag{background:#fff/*iro:紙*/!important;border:1.5px solid currentColor}.wsp .sheet .tag.W{color:var(--w)}.wsp .sheet .tag.T{color:var(--t)}.wsp .sheet .tag.E{color:var(--e)}.wsp .exp{font-size:12.5px;color:#333/*iro:紙*/;margin:0 0 6px 1.4em;border-left:2px solid #ddd/*iro:紙*/;padding-left:8px}.wsp .dn{display:inline-block;border:1.6px solid currentColor;min-width:1.75em;padding:0 .3em;text-align:center;font-weight:700;line-height:1.4;margin-right:6px;border-radius:2px;font-style:normal}.wsp .sn{font-weight:700;margin-right:4px}.wsp .sqs{display:flex;flex-direction:column;gap:4px;margin:6px 0 2px}.wsp .sq{font-size:14.5px;border-left:3px solid #d1d5db/*iro:紙*/;padding:2px 8px;color:#374151/*iro:紙*/}.wsp .sq.cur{border-left:4px solid var(--ink);background:#fff/*iro:紙*/;font-weight:700;color:var(--ink)}.wsp .sq.fut{color:#9ca3af/*iro:紙*/}.wsp .sq .sa{font-weight:700;color:var(--ok);margin-left:6px}.wsp .sq .now{font-size:11px;font-weight:700;background:var(--ink);color:#fff/*iro:紙*/;border-radius:4px;padding:0 5px;margin-left:6px;white-space:nowrap;display:inline-block}.wsp .gq{margin:8px 0 2px;font-weight:700}.wsp .dq>.qq{font-weight:400}.wsp .sqp{margin:5px 0 2px 1.4em}.wsp .ah{font-weight:700;margin:2px 0}.wsp .ah .st{font-weight:400;font-size:12px;color:#333/*iro:紙*/}.wsp #selp{max-width:980px;margin:8px auto 0;padding:8px 16px;background:#fff/*iro:紙*/;border:1px solid #ddd/*iro:紙*/;border-radius:10px;font-size:13px}.wsp #selp table{border-collapse:collapse}.wsp #selp td{padding:2px 8px 2px 0;white-space:nowrap}.wsp #selp .sb button{font:inherit;font-size:13px;border:1px solid #bbb/*iro:紙*/;background:#fff/*iro:紙*/;border-radius:8px;padding:3px 10px;margin:4px 6px 0 0;cursor:pointer}.wsp #selp .sb button.pr{background:var(--ink);color:#fff/*iro:紙*/;border-color:var(--ink)}.wsp .cut{display:none!important}.wsp .fgrow{display:flex;flex-wrap:wrap;gap:4mm;align-items:stretch;margin:4px 0 4px 1.4em;break-inside:avoid}.wsp .fgrow .grq{margin:0;flex:0 0 auto}.wsp .fgrow .memo.fm{flex:1 1 60mm;min-width:60mm;height:auto;min-height:32mm;margin:0}.wsp.vq .qs{display:flex;flex-wrap:wrap;align-items:center;column-gap:10px}.wsp.vq .qs>.sqp,.wsp.vq .qs>.row{margin-top:2px;margin-bottom:2px}.wsp.va svg.gr{width:190px!important;height:auto!important}.wsp.va svg.gr-big{width:210px!important;height:auto!important}.wsp .memo.s{height:11mm}.wsp .fgrow .memo.fm{min-height:22mm}.wsp .opt6.c3{grid-template-columns:1fr 1fr 1fr}.wsp .sh-top .t .tt{font-size:15px}.wsp .sh-top .tv{display:inline-block;width:26px;height:26px;margin-left:6px;vertical-align:-6px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.wsp .sh-top .trg{font-size:1.2em;font-weight:900}.wsp .sh-top .kind{display:inline-block;border:2px solid var(--ink);border-radius:4px;padding:0 10px;margin-left:10px;font-size:17px;font-weight:800;letter-spacing:.1em;vertical-align:2px;line-height:1.5}.wsp .sh-top .tinfo{display:inline-block;white-space:nowrap;font-size:11.5px;font-weight:400;margin-left:12px}.wsp .asheet{break-before:page}.wsp .asbody{display:flex;gap:6mm;align-items:center;margin:4px 0 10px}.wsp .qr{width:26mm;height:26mm;border:1.5px dashed #888/*iro:紙*/;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;font-size:16px;text-align:center}.wsp .qr span{font-size:8px;font-weight:400;color:#666/*iro:紙*/;padding:0 2px}.wsp .asnote{font-size:12px}.wsp .asrow{display:flex;align-items:flex-start;gap:4mm;margin:0 0 3mm;break-inside:avoid}.wsp .asn{flex:0 0 12mm;padding-top:2mm}.wsp .ascells{display:flex;flex-wrap:wrap;gap:2mm 4mm}.wsp .ascell{display:flex;align-items:center;gap:1.5mm}.wsp .ascell span{font-size:11px;font-weight:700;min-width:6mm}.wsp .ascell b{display:inline-block;width:16mm;height:11mm;border:1.2px solid #333/*iro:紙*/}.wsp .tcalc .memo.tm{flex:1}.wsp .bk{font-size:11px;color:#333/*iro:紙*/;margin:0 0 6px 1.4em}.wsp .bk::before{content:'↩ '}.wsp .passn{text-align:center;font-weight:700;margin:4px 0 8px}.wsp .redogo{display:block;width:100%;margin-top:8px}.wsp .redo{border:2px solid var(--ink);border-radius:10px;padding:8px 10px;margin:8px 0 10px}.wsp .redoh{font-weight:700;margin-bottom:4px}.wsp .redoi{font-size:13.5px;margin:8px 0 2px;line-height:1.6}.wsp .redor{display:flex;align-items:center;gap:8px;padding:4px 0;border-top:1px solid #eee/*iro:紙*/;font-size:14px}.wsp .redor span:first-child{flex:1}.wsp .redon{color:var(--ng);font-weight:700;white-space:nowrap}.wsp .redob{border:1.5px solid var(--ink);border-radius:999px;padding:3px 10px;font:inherit;font-size:12px;font-weight:700;background:#fff/*iro:紙*/;color:var(--ink);text-decoration:none;white-space:nowrap;cursor:pointer}.wsp .tsec{display:flex;gap:12px;justify-content:center;margin:4px 0 8px;font-size:15px}.wsp .tsec b{font-size:20px}.wsp .tsum{border-collapse:collapse;width:100%;font-size:13px;margin:4px 0 10px}.wsp .tsum td{border-bottom:1px solid #eee/*iro:紙*/;padding:3px 4px}.wsp .tcalc{display:flex;align-items:flex-end;gap:6mm;margin:2px 0 6px 1.4em;break-inside:avoid}.wsp .tcalc .memo.tm{flex:1;height:24mm;margin:0}.wsp .tcalc .row{margin:0;white-space:nowrap}.wsp .ch:has(svg.gch){grid-template-columns:repeat(3,minmax(0,1fr))}.ch:has(svg.gch2){grid-template-columns:repeat(2,minmax(0,1fr))}.ch svg.gch.gch2{max-width:230px}.wsp .ch button:has(svg.gch){padding:4px}.wsp .ch svg.gch{display:block;width:100%;max-width:150px;height:auto;margin:0 auto}.wsp .opt6:has(svg.gch){grid-template-columns:repeat(3,1fr);line-height:1.2;gap:8px 10px}.wsp .opt6 svg.gch{vertical-align:top;width:130px;height:130px}.wsp .ans svg.gch,.wsp .ta svg.gch{width:110px;height:110px;vertical-align:middle}.wsp .qq.dq,.wsp .fgrow{break-after:avoid}.wsp.vq .qs>.sqp{min-width:62mm}.wsp .qi,.wsp .pgrid .pc,.wsp .sec,.wsp .sh-top,.wsp .opt6,.wsp .pans{break-inside:avoid}.wsp .qi.qm{break-inside:auto}.wsp .qs{break-inside:avoid}.wsp .qq{break-after:avoid}.wsp .sec{break-after:avoid}.wsp .sheet+.sheet{break-before:page}.wsp.va .sheet .acol{column-count:2;column-gap:7mm;column-rule:1px solid #ddd/*iro:紙*/}.wsp.va .acol .qi{break-inside:avoid;margin-bottom:6px}.wsp.va .acol .qi.qm{break-inside:auto}.wsp.va .acol .sec{column-span:none}.wsp.va .acol svg:not(.katex svg){max-width:100%;height:auto}.wsp.va .acol .exp{font-size:12px}.wsp.va .acol .eqg{grid-template-columns:max-content max-content minmax(4em,1fr)}.wsp .pans{font-size:12px;border:1.5px solid var(--p);border-radius:6px;padding:4px 8px;margin:4px 0 8px}.wsp .pans div{margin:1px 0}.wsp .qq.gh{font-weight:700;margin-top:8px;break-after:avoid}.wsp .gzi{display:inline-block;margin:0 0 0 8px;padding:0 7px;border:1.5px solid #FF4B00/*iro:紙*/;border-radius:6px;color:#FF4B00/*iro:紙*/;font-size:.86em;font-weight:700;line-height:1.5;vertical-align:baseline}.wsp .gzi>span>span{display:inline-block}.wsp .gzil{margin:0 0 4px}.wsp .gzil .gzi{margin-left:0}.wsp .gzi .za{display:none}.wsp .gzi .zp{display:inline}.wsp.va .acol .ah{break-after:avoid}.wsp .R{background:#475569/*iro:紙*/}.wsp .EP{background:#92400e/*iro:紙*/}.wsp .Y{background:#0e7490/*iro:紙*/}.wsp .pno{display:inline-block;font-size:11px;font-weight:700;color:#4b5563/*iro:紙*/;background:#e5e7eb/*iro:紙*/;border-radius:4px;padding:0 6px;margin-right:6px;vertical-align:1px}.wsp .pnb{display:inline-block;border:1.5px solid var(--ink);border-radius:2px;font-size:11px;font-weight:700;padding:0 4px;margin-right:6px;vertical-align:2px;line-height:1.4}.wsp .side .un{font-weight:800;font-size:15px;margin:0 0 4px}.wsp .side .pnm{font-weight:700}.wsp .bl.lock{background:#f3f4f6/*iro:紙*/;border-color:#c5cad3/*iro:紙*/;color:#9ca3af/*iro:紙*/;cursor:default}.wsp .kc,.wsp .kl{background-image:linear-gradient(#caa24a/*iro:紙*/,#caa24a/*iro:紙*/);background-repeat:no-repeat;background-position:left 100%;background-size:0% 3px;transition:background-size .12s linear}.wsp .kl{padding-bottom:1px}.wsp .kc.on,.wsp .kl.on{background-size:100% 3px}.wsp .pr.keyf{outline:2.5px solid #caa24a/*iro:紙*/;outline-offset:3px;border-radius:6px;animation:keyin .45s ease-out}.wsp .kk{border-bottom:3px solid transparent;transition:border-color .12s}.wsp .kk.on{border-bottom-color:#caa24a/*iro:紙*/}.wsp .cdots{display:flex;gap:6px;margin:6px 0 8px}.wsp .cdots i{flex:1;height:5px;border-radius:3px;background:#e5e7eb/*iro:紙*/}.wsp .cdots i.on{background:#caa24a/*iro:紙*/}.wsp .ptitle{font-weight:700;margin:0 0 6px}.wsp .chunk .pick{margin:2px 0 8px 18px;padding:6px 8px;border-left:3px solid #6b21a8/*iro:紙*/;background:#fff/*iro:紙*/;border-radius:6px}.wsp .pt-ch.ng{border-color:var(--ng);background:#fee2e2/*iro:紙*/;color:var(--ng)}.wsp .again{display:inline-block;border:1px solid #ccc/*iro:紙*/;background:#fff/*iro:紙*/;color:#555/*iro:紙*/;border-radius:999px;padding:3px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;margin:2px 0 6px}.wsp .ck{border:2px solid #93c5fd/*iro:紙*/;border-radius:12px;padding:10px 12px;background:#eff6ff/*iro:紙*/;margin-top:6px}.wsp .ckh{font-size:11.5px;font-weight:800;color:#1d4ed8/*iro:紙*/}.wsp .ckq{font-weight:700;margin:2px 0 6px}.wsp .ckback{margin-top:8px}.wsp .okbox{text-align:center;padding:12px 0}.wsp .okq{font-weight:800;font-size:17px;margin:6px 0 10px}.wsp .two{display:flex;gap:8px;justify-content:center}.wsp .next.sub{background:#fff/*iro:紙*/;color:var(--ink);border:1px solid #bbb/*iro:紙*/}.wsp .phone.ez{border:2px solid #0e7490/*iro:紙*/;background:#f0fdfa/*iro:紙*/}.wsp .ezlead{margin:6px 0}.wsp .ezfig{display:flex;justify-content:center;margin:6px 0}.wsp .ezfig.p{justify-content:flex-start;margin-left:1.4em}.wsp .ezfig.p svg{width:150px;height:auto}.wsp .ezsort{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px dashed #ccc/*iro:紙*/}.wsp .ezsort .ab{display:flex;gap:6px}.wsp .sl{display:flex;align-items:center;gap:10px;margin:6px 0}.wsp .sl input{flex:1}.wsp .sl b{width:40px;text-align:right}.wsp .eqc{text-align:center;font-size:20px;margin:4px 0}.wsp .eztb{border-collapse:collapse;margin:4px 0 4px 1.4em;font-size:13px}.wsp .eztb td{border:1px solid #9ca3af/*iro:紙*/;padding:2px 14px;text-align:center}.wsp .eztb td:first-child{text-align:left}.wsp .eztb td.ezans{outline:2px solid #b91c1c/*iro:紙*/;outline-offset:-3px;border-radius:40%}.wsp .tlh{font-weight:700;margin:10px 0 4px}.wsp .trh{display:flex;align-items:center;gap:6px;width:100%;text-align:left;border:0;background:none;font:inherit;font-size:14px;cursor:pointer;padding:4px 0}.wsp .trm{font-weight:800;width:1.2em}.wsp .tr.x .trm{color:var(--ng)}.wsp .tr.o .trm{color:var(--ok)}.wsp .trq{flex:1;min-width:0;color:#333/*iro:紙*/;font-size:13px}.wsp .must{font-size:11px;font-weight:800;border-radius:4px;padding:0 6px;background:var(--ng);color:#fff/*iro:紙*/;white-space:nowrap}.wsp .must.seen{background:#e5e7eb/*iro:紙*/;color:#555/*iro:紙*/}.wsp .tro{font-size:12px;color:#555/*iro:紙*/;white-space:nowrap}.wsp .trb{padding:4px 0 6px 1.6em}.wsp .trq2{font-size:13.5px;margin-bottom:4px}.wsp .redogo:disabled{background:#9ca3af/*iro:紙*/;cursor:default}.wsp .tfix{border:1.5px solid var(--ng);color:var(--ng);border-radius:8px;padding:4px 10px;margin:6px 0;font-size:13.5px;font-weight:700}.wsp .tfix.done{border-color:var(--ok);color:var(--ok)}.wsp .tst{display:block;font-size:12px;font-weight:700;color:var(--ng);margin-top:2px}.wsp .tst.done{color:var(--ok)}.wsp .tstart{text-align:left}.wsp .tsn{font-size:22px;font-weight:800;margin:4px 0 0}.wsp .tsr{color:var(--sub);font-size:13px;margin-bottom:8px}.wsp .tsinfo{border-collapse:collapse;margin:6px 0 10px;font-size:14px}.wsp .tsinfo th{text-align:left;padding:3px 14px 3px 0;color:var(--sub);font-weight:700}.wsp .tsinfo td{padding:3px 0}.wsp .tsl{margin:0 0 12px;padding-left:1.3em;font-size:14px;line-height:1.8}.wsp .tsd{font-size:13px;margin:4px 0 6px;color:#92400e/*iro:紙*/}.wsp .tsgo{width:100%;font-size:17px;padding:12px}.wsp .ttime{display:inline-block;font-weight:800;color:var(--ink);background:#f3f4f6/*iro:紙*/;border-radius:6px;padding:0 8px}.wsp .ttime.over{color:#fff/*iro:紙*/;background:var(--ng)}.wsp .tstrip{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0}.wsp .tstrip button{min-width:34px;border:1.5px solid #9ca3af/*iro:紙*/;background:#fff/*iro:紙*/;border-radius:4px;font:inherit;font-weight:700;font-size:13px;padding:2px 6px;cursor:pointer}.wsp .tstrip button.done{background:#374151/*iro:紙*/;color:#fff/*iro:紙*/;border-color:#374151/*iro:紙*/}.wsp .tstrip button.part{background:#e5e7eb/*iro:紙*/}.wsp .tstrip button.on{outline:3px solid #f59e0b/*iro:紙*/;outline-offset:1px}.wsp .tstrip button.rv{margin-left:auto}.wsp .tsq{border-top:1px dashed #ddd/*iro:紙*/;padding-top:4px;margin-top:6px}.wsp .ch button.sel{border-color:var(--ink);background:#111827/*iro:紙*/;color:#fff/*iro:紙*/}.wsp .ch button.sel .katex{color:#fff/*iro:紙*/}.ch button.sel:has(svg.gch){background:#fff/*iro:紙*/;color:#111/*iro:紙*/;border-color:var(--ac,#2563eb/*iro:紙*/);outline:3px solid var(--ac,#2563eb/*iro:紙*/);outline-offset:-1px}.wsp .tnav{display:flex;gap:8px;justify-content:space-between;margin-top:6px}.tpsg{max-height:42vh;overflow-y:auto;border:1px solid var(--line,#d6dae1/*iro:紙*/);border-radius:8px;padding:10px 12px;background:#fff/*iro:紙*/}.tpsgh{font-size:12px;color:var(--sub,#555/*iro:紙*/);margin:4px 0 8px}.tpsgh.no{display:none}.wsp .tvh{font-weight:800;margin:6px 0}.wsp .tvu{margin-left:8px;color:var(--ng)}.wsp .tvok{margin-left:8px;color:var(--ok)}.wsp .tvl{display:flex;flex-direction:column}.wsp .tvr{display:flex;gap:8px;align-items:center;border:0;border-bottom:1px solid #eee/*iro:紙*/;background:none;font:inherit;font-size:14px;text-align:left;padding:5px 2px;cursor:pointer}.wsp .tvr .tva{flex:1}.wsp .tvr.un .tva{color:var(--ng);font-weight:700}.wsp .tcf{border:2px solid var(--ng);border-radius:8px;padding:8px 10px;margin:8px 0;font-weight:700}.wsp .tover{text-align:center;color:var(--ng);font-weight:700;margin:-4px 0 6px}.wsp .tra{font-size:13px;color:#374151/*iro:紙*/;margin:-2px 0 4px 2.6em}.wsp .tr.x .tra{color:#7f1d1d/*iro:紙*/}.wsp .trsep{margin:0 8px;color:#9ca3af/*iro:紙*/}.wsp .trfig{margin:4px 0}.wsp .tstep{border:1.5px solid #d1d5db/*iro:紙*/;border-radius:10px;padding:8px 10px;margin:10px 0;background:#fff/*iro:紙*/}.wsp .tsh{font-weight:800;font-size:15.5px;display:flex;align-items:center;gap:8px}.wsp .tsno{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:var(--ink);color:#fff/*iro:紙*/;font-size:13px}.wsp .tsc{margin-left:auto;font-size:12.5px;color:var(--sub);font-weight:700}.wsp .tsd{font-size:13px;color:var(--sub);margin:2px 0 6px}.wsp .tnext{background:#f9fafb/*iro:紙*/}.wsp .tnext .passn,.wsp .tnext .okm{text-align:left;font-size:14px;margin:4px 0}.wsp .trs .score{font-size:30px;margin:4px 0 2px}.wsp .trs .tdl{margin:0 0 4px}.wsp .tlead{font-size:13.5px;font-weight:700;color:#0a6cff/*iro:紙*/;margin:2px 0 6px}.wsp .tcur{border:2px solid #0a6cff/*iro:紙*/;box-shadow:0 2px 10px rgba(10,108,255,.10)/*iro:紙*/}.wsp .tcur .tsno{background:#0a6cff/*iro:紙*/}.wsp .tcur .tsgo,.wsp .tcur .redogo,.wsp .tcur .tagain{display:block;width:100%;margin-top:10px;padding:11px 18px;font-weight:700}.wsp .tcur .tsgo:disabled{background:#9ca3af/*iro:紙*/;cursor:default}.wsp .tsneed{font-size:12.5px;color:var(--ng);text-align:center;margin-top:8px;font-weight:700}.wsp .tsback{border:0;background:none;color:var(--sub);font:inherit;font-size:13px;padding:6px 2px;cursor:pointer}.wsp .tmk{border:1.5px solid #333/*iro:紙*/;border-radius:6px;overflow:hidden;margin:6px 0}.wsp .tmr{display:flex;border-top:1px solid #ccc/*iro:紙*/}.wsp .tmr:first-child{border-top:0}.wsp .tmn{min-width:40px;display:flex;align-items:center;justify-content:center;border-right:1px solid #ccc/*iro:紙*/;background:#f4f5f7/*iro:紙*/}.wsp .tmc{display:flex;flex-wrap:wrap;gap:5px;padding:5px}.wsp .tmx{display:inline-flex;align-items:center;gap:3px;border:1px solid #bbb/*iro:紙*/;border-radius:5px;padding:2px 6px;font-size:13px;background:#fff/*iro:紙*/}.wsp .tmx b{font-size:17px}.wsp .tmx.o b{color:var(--ok)}.wsp .tmx.x{border-color:var(--ng);background:#fff5f3/*iro:紙*/}.wsp .tmx.x b{color:var(--ng)}.wsp .tmx i{font-style:normal;color:var(--ng);font-weight:800;font-size:14px}.wsp .tnl{margin:4px 0}.wsp .tnr{display:flex;align-items:center;gap:6px;padding:5px 0;border-top:1px solid #eee/*iro:紙*/;font-size:14px}.wsp .tnr .trq{flex:1;min-width:0}.wsp .tres{position:relative}.wsp .hanko{position:absolute;right:14px;top:44px;width:78px;height:78px;border:4px solid #d93025/*iro:紙*/;border-radius:50%;color:#d93025/*iro:紙*/;display:flex;align-items:center;justify-content:center;transform:rotate(-14deg);background:rgba(255,255,255,.6)/*iro:紙*/;pointer-events:none;z-index:2}.wsp .hanko span{font-size:24px;font-weight:900;letter-spacing:2px;border-top:2px solid #d93025/*iro:紙*/;border-bottom:2px solid #d93025/*iro:紙*/;padding:1px 4px;line-height:1.2}.wsp .hanko.pop{animation:hanko .55s cubic-bezier(.2,1.4,.5,1) .25s both}.wsp .tdet.tok summary{display:list-item}.wsp .tdet{margin:8px 0;border-top:1px solid #e5e7eb/*iro:紙*/;padding-top:6px}.wsp .tdet summary{cursor:pointer;font-weight:700;font-size:14px;color:#374151/*iro:紙*/}.wsp .tra b{font-weight:800;color:var(--ink)}.wsp .trmy{margin-left:12px;font-size:12px;color:#9ca3af/*iro:紙*/}.wsp .cdots i.now{background:#111827/*iro:紙*/}.wsp .pprog{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:6px 0 8px;font-size:12px;color:#6b7280/*iro:紙*/}.wsp .pg{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}.wsp .pg b{font-weight:700}.wsp .pg.cur{color:#111827/*iro:紙*/}.wsp .pg.cur b{font-weight:800}.wsp .pg.fin{color:#374151/*iro:紙*/}.wsp .pgn{font-weight:800}.wsp .pgs{display:inline-flex;gap:3px}.wsp .pgs i{display:inline-block;width:14px;height:6px;border-radius:3px;background:#e5e7eb/*iro:紙*/}.wsp .pgs i.on{background:#caa24a/*iro:紙*/}.wsp .pgs i.now{background:#111827/*iro:紙*/}.wsp .pgsep{color:#9ca3af/*iro:紙*/}.wsp .side.ws{padding:0;overflow:hidden;border-left:4px solid #caa24a/*iro:紙*/;align-self:start}.wsp .wsh{padding:10px 12px;border-bottom:1px solid #e5e7eb/*iro:紙*/}.wsp .wst{font-weight:800;font-size:14px}.wsp .wss{font-size:12px;color:var(--sub);margin-top:3px;display:flex;gap:8px;align-items:center}.wsp .wsb{font-size:11.5px;font-weight:700;color:#374151/*iro:紙*/;background:#f3f4f6/*iro:紙*/;border-radius:4px;padding:0 6px}.wsp .wsbar{height:5px;background:#e5e7eb/*iro:紙*/;border-radius:3px;margin-top:6px;overflow:hidden}.wsp .wsbar i{display:block;height:100%;background:#caa24a/*iro:紙*/}.wsp .side .wsr{display:flex;align-items:center;gap:8px;width:100%;margin:0;border:0;border-bottom:1px solid #eef0f2/*iro:紙*/;border-radius:0;padding:9px 12px;background:#fff/*iro:紙*/;text-align:left}.wsp .side .wsr.on{box-shadow:inset 3px 0 0 #111827/*iro:紙*/;background:#f9fafb/*iro:紙*/}.wsp .wsm{flex:1;min-width:0;font-size:13.5px;line-height:1.45}.wsp .wsm b{font-weight:700}.wsp .wsu{display:block;font-size:11.5px;color:var(--sub)}.wsp .wsd{font-size:11px;color:var(--sub);white-space:nowrap;font-weight:700;display:inline-flex;align-items:center;gap:3px}.wsp .wsd svg{width:11px;height:11px}.wsp .wsd.ok{color:var(--ok)}.wsp .wsd.ok svg{width:13px;height:13px}.wsp .wsgo{display:inline-flex;align-items:center;gap:8px;flex:none}.wsp .wsar{width:30px;height:30px;border-radius:9px;background:#0a6cff/*iro:紙*/;color:#fff/*iro:紙*/;display:flex;align-items:center;justify-content:center;flex:none}.wsp .wsar svg{width:16px;height:16px}.wsp .side .wst2{background:#f1edff/*iro:紙*/}.wsp .side .wst2.on{background:#e9e3ff/*iro:紙*/}.wsp .wsc{border-bottom:6px solid #f3f4f6/*iro:紙*/}.wsp .wsch{display:flex;align-items:center;gap:6px;padding:9px 12px 4px;font-size:13.5px}.wsp .wsch b{font-weight:800}.wsp .wsch .pno{white-space:nowrap;flex:none}.wsp .wscn{flex:none;margin-left:auto;font-size:11.5px;color:var(--sub);font-weight:700}.wsp .wsc .wsr{padding-left:20px}.wsp .wsc:first-of-type .wsr,.wsp .wsc .wst2{padding-left:12px}.wsp .wsrole{font-size:12.5px;color:#374151/*iro:紙*/;background:#f9fafb/*iro:紙*/;border-left:3px solid #caa24a/*iro:紙*/;padding:4px 8px;margin:0 0 8px}.wsp .wsx{font-size:11px;color:var(--sub);flex-basis:100%;margin-top:-2px}.wsp .wss{flex-wrap:wrap}.wsp .wsb{white-space:nowrap}.wsp .wsnote{margin:4px 0 0;padding-left:1.2em;font-size:12.5px;color:#111827/*iro:紙*/;font-weight:700}.wsp .tdl{text-align:center;margin:2px 0 8px}.wsp .tdp{display:inline-block;font-weight:800;font-size:14px;padding:5px 13px;border-radius:20px}.wsp .tdp.up{background:rgba(31,170,107,.15)/*iro:紙*/;color:#15803d/*iro:紙*/}.wsp .tdp.dn{background:rgba(224,83,60,.13)/*iro:紙*/;color:#b91c1c/*iro:紙*/}.wsp .tdp.same{background:#eef1f5/*iro:紙*/;color:#555/*iro:紙*/}.wsp .pplead{font-size:14px;margin:6px 0 10px;line-height:1.6}.wsp .pplead span{font-size:12px;color:#555/*iro:紙*/}.wsp .pck{display:flex;flex-direction:column;border:1.5px solid #333/*iro:紙*/;border-radius:6px;overflow:hidden;margin-bottom:8px;background:#fff/*iro:紙*/}.wsp .pcr{display:flex;align-items:stretch;border-top:1px solid #bbb/*iro:紙*/}.wsp .pcr:first-child{border-top:0}.wsp .pcn{min-width:44px;display:flex;align-items:center;justify-content:center;border-right:1px solid #bbb/*iro:紙*/;background:#f4f5f7/*iro:紙*/}.wsp .pcc{display:flex;flex-wrap:wrap;gap:6px;padding:6px}.wsp .pcx{display:inline-flex;align-items:center;gap:4px;border:1.5px solid #999/*iro:紙*/;border-radius:5px;padding:3px 7px;min-width:62px;background:#fff/*iro:紙*/;font-size:13px;cursor:pointer;user-select:none;scroll-margin:12px 0 210px}.wsp .pcx b{font-size:19px;min-width:1.2em;text-align:center}.wsp .pcx.un{border-color:#e0a800/*iro:紙*/;background:#fff7e0/*iro:紙*/}.wsp .pcx.cur{border-color:#0b6bff/*iro:紙*/;box-shadow:0 0 0 3px rgba(11,107,255,.35)/*iro:紙*/;background:#eef5ff/*iro:紙*/}.wsp .ppaper{padding-bottom:0}.wsp .ppad{position:sticky;bottom:0;z-index:3;background:#fff/*iro:紙*/;border-top:1px solid #ccc/*iro:紙*/;margin:10px -14px 0;padding:10px 12px 14px;box-shadow:0 -4px 10px rgba(0,0,0,.06)/*iro:紙*/}.wsp .pph{font-size:12.5px;color:#555/*iro:紙*/;margin-bottom:6px;text-align:center}.wsp .pph b{color:#0b6bff/*iro:紙*/;font-size:14px}.wsp .ppk{display:grid;gap:6px}.wsp .ppk button{height:52px;border:1px solid #999/*iro:紙*/;border-radius:10px;background:#fff/*iro:紙*/;font:inherit;font-size:21px;font-weight:700;cursor:pointer}.wsp .ppk button:active{background:#ddd/*iro:紙*/}.wsp .ppad .ppgo{display:block;width:100%;margin-top:8px}.wsp .pcx.miss{animation:pcxM .5s ease 2}.wsp .wsd.rdy-go{background:var(--accent,#2f6fed/*iro:紙*/);color:#fff/*iro:紙*/;border-radius:12px;padding:3px 10px;font-weight:800}.wsp .wsd.rdy-can{background:transparent;color:var(--accent,#2f6fed/*iro:紙*/);border:1px solid var(--accent,#2f6fed/*iro:紙*/);border-radius:12px;padding:2px 9px;font-weight:800}.wsp .wsd.rdy-late{background:transparent;border:1px dashed #c3ccd8/*iro:紙*/;border-radius:12px;padding:2px 9px}.wsp.dk{background:#15171c/*iro:紙*/;min-height:100%}.wsp.dk .app{filter:invert(.92) hue-rotate(180deg)}.wsp.wsp .phw{min-width:0}.wsp .wsbk{display:none}@media(max-width:760px){.wsp .app.live.ml .phw{display:none}.wsp .app.live.mq .side{display:none}.wsp .app.live.mq .wsbk{display:block;margin:0 0 8px}.wsp .wsbkb{border:1px solid #ccc/*iro:紙*/;background:#fff/*iro:紙*/;border-radius:8px;padding:8px 12px;font:inherit;font-size:14px;cursor:pointer}}.wsp #pv-bar{display:none}.wsp .gzoom{display:none}.wsp .bar,.wsp .only-screen{display:none}.wsp{background:#fff/*iro:紙*/}.wsp .sheet{box-shadow:none;border:0;padding:0}.wsp #selp{display:none}";
/* 2026-11-29：入口の名前は tokuMount だけ。window.ggMount はここでは決めない（古い guru/gg_app.js と同じページに並んでも、たがいの入口を書きかえないため。ぐるぐるで使うときは読み込む側が window.ggMount=window.tokuMount とする） */
/* ===== 画面の部品のふりがな（共通・2026-11-29 順5 ③、順6 で外に出した）=====
   解く画面（下の tokuMount）と、ぐるぐるの一覧（guru/gg_shell.js）が同じものを使う＝window.ktFuri.attach(影の根, 付ける所のセレクタ, 付けない所のセレクタ)
   ・小学生のアカウント（本体の <html class="furi-on">）のときだけ動く。画面を描いたあとの文字の節だけを ruby（rt.uf）に置きかえる
   ・読みは手で書いた語の表（__FW）。「漢字(よみ)」と書く。かっこの外の字は、その並びのときだけ当てるための目印。長い語から先に当てる
   ・表に無い漢字が1つでも残る文には何も付けない（教材の名前がまじる所に半分だけ付くのを防ぐ）
   ・道具用：window.__KT_FURI_LOG が配列なら、当てた所 o・当て残し r・付けない所 x を入れる */
 const __FW=('問題用紙(もんだいようし) 解答用紙(かいとうようし) 解答解説(かいとうかいせつ) 問題番号(もんだいばんごう) 問題(もんだい) 問(と)い 問(もん)正解(せいかい) 問(もん)中(ちゅう) 問(もん) '
  +'全問正解(ぜんもんせいかい) 全部正解(ぜんぶせいかい) 全部合格(ぜんぶごうかく) 解説(かいせつ) 解答(かいとう) 正解(せいかい) 解(と)き方(かた) 書(か)き方(かた) 考(かんが)え方(かた) 解(と)き 解(と)く 解(と)い 解(と)こ 解(と)け 解(と)か '
  +'見直(みなお)し 直線(ちょくせん) 直(なお)し 直(なお)す 直(なお)せ 直(なお)そ 見本(みほん) 見分(みわ)け 見比(みくら)べ 見(み)せ 見(み)た 見(み)る 見(み)て 見(み)よ 見(み)ら 見(み)え '
  +'答(こた)え 計算(けいさん) 筆算(ひっさん) 入(にゅう)力(りょく) 公立高校入試(こうりつこうこうにゅうし) 入試問題(にゅうしもんだい) 入試(にゅうし) 神奈川県(かながわけん) 令和(れいわ) 行(ぎょう)ず 行(ぎょう)で 1本(いっぽん) 引(ひ)く 入(い)れ 入(はい)る '
  +'確認(かくにん) 確(たし)か 書(か)く 書(か)い 書(か)か 書(か)こ 書(か)き 書(か)け 類題(るいだい) 次関数(じかんすう) 次方程式(じほうていしき) 次(つぎ)の 次(つぎ)へ 次(つぎ)に '
  +'先生用(せんせいよう) 先生(せんせい) 先(さき)に 点数(てんすう) 点以上(てんいじょう) 点満点(てんまんてん) 点(てん) 合格(ごうかく) 未回答(みかいとう) 終(お)わ 終(お)え 読(よ)む 読(よ)も 読(よ)ん 読(よ)み 読(よ)め '
  +'途中式(とちゅうしき) 途中(とちゅう) 式(しき) 分数が2行(ぎょう) 分数(ぶんすう) 自分(じぶん) 半分以上(はんぶんいじょう) 等分(とうぶん) 分(わ)か 分(わ)け 同(おな)じ 出(で)ま 出(で)た 出(で)る 出(で)て 出(だ)し 出(だ)す '
  +'前回(ぜんかい) 前(まえ) 単元(たんげん) 回目(かいめ) 回(かい) 中身(なかみ) 中点(ちゅうてん) 放送中(ほうそうちゅう) 中(なか)の 中(なか)で 中(ちゅう)1 中(ちゅう)2 中(ちゅう)3 '
  +'結果(けっか) 済(ず)み 押(お)す 押(お)せ 押(お)し 完了(かんりょう) 一緒(いっしょ) き方(かた) え方(かた) り方(かた) 自動採点(じどうさいてん) 採点(さいてん) 閉(と)じ 番目(ばんめ) 番号(ばんごう) 順番(じゅんばん) '
  +'右側(みぎがわ) 右上(みぎうえ) 右辺(うへん) 右(みぎ) 左右(さゆう) 左辺(さへん) 左(ひだり) 両辺(りょうへん) 両方(りょうほう) 辺(へん) 数学(すうがく) 係数(けいすう) 数(かず)を 数(かず)で '
  +'型(かた) 残(のこ)り 残(のこ)さ 残(のこ)っ 一度(いちど) 受験(じゅけん) 受(う)け 聞(き)け 聞(き)く 聞(き)い 聞(き)こ 画面(がめん) 全部(ぜんぶ) 全問(ぜんもん) 記号(きごう) 説明(せつめい) 丸付(まるつ)け 丸(まる)つけ 進(すす)め 進(すす)む 進(すす)も '
  +'例(れい) 練習(れんしゅう) 求(もと)め 代入(だいにゅう) 所(ところ) 制限時間(せいげんじかん) 時間切(じかんぎ)れ 時間(じかん) 選択肢(せんたくし) 選(えら)ぼ 選(えら)び 選(えら)ぶ 選(えら)ん '
  +'放送(ほうそう) 言葉(ことば) 呼(よ)ん 上下(じょうげ) 下(した) 上(うえ) 宿題(しゅくだい) 要点(ようてん) 学習(がくしゅう) 使(つか)わ 使(つか)う 並(なら)べ 並(なら)び 並(なら)ん 縦(たて)に 横(よこ)に '
  +'英文(えいぶん) 合(あ)う 合(あ)わ 続(つづ)き 鉛筆(えんぴつ) 用意(ようい) 道(みち)のり 名前(なまえ) 記録(きろく) 音(おと) 語(ご) 枠(わく) 形(かたち) 必(かなら)ず 少(すこ)し 力(ちから) '
  +'移項(いこう) 移(うつ)し 移(うつ)す 手順(てじゅん) 文字(もじ) 取(と)っ 取(と)る 取(と)れ 文章(ぶんしょう) 変域(へんいき) 交点(こうてん) 面積(めんせき) 内容(ないよう) 大問(だいもん) 小(しょう)問(もん) 紙(かみ) '
  +'習(なら)う 習(なら)い 習(なら)っ 配点(はいてん) 提(てい)出(しゅつ) 日付(ひづけ) 印刷(いんさつ) 流(なが)れ 実行(じっこう) 意味(いみ) 本文(ほんぶん) 和訳(わやく) 最後(さいご) 最初(さいしょ) 飛(と)ば 戻(もど)る 始(はじ)め '
  +'自信(じしん) 本番(ほんばん) 図(ず) 速(はや)さ 覚(おぼ)え 1人(ひとり) 人(ひと)も 通(とお)る 通(とお)し 公式(こうしき) 連続(れんぞく) 寄(よ)り 学(まな)ぶ 変(か)わ 切片(せっぺん) 目指(めざ)そ 隠(かく)す '
  +'章(しょう)まとめ 準備中(じゅんびちゅう) 学校(がっこう) 青(あお)い 込(こ)み中(ちゅう) 開(ひら)い 総復習(そうふくしゅう) 復習(ふくしゅう) 作(つく)る 作(つく)っ 軸(じく) 大事(だいじ) 診断(しんだん) 開(ひら)く 外(はず)す 外(はず)し 新(あたら)しい 今(いま)の 止(と)め 表紙(ひょうし) 英語(えいご) 英検(えいけん) 挑戦(ちょうせん) '
  +'付(つ)い 消(け)さ 赤(あか)で 替(か)え 声(こえ) 日本語(にほんご) 落(お)と 差(さ)が 追検査(ついけんさ) 正答率(せいとうりつ) 難問(なんもん) 不明(ふめい) 考(かんが)え 授業(じゅぎょう) 指(ゆび)で 座標(ざひょう) 項(こう) 用語(ようご) 決(き)ま '
  +'展開図(てんかいず) 組(く)み 立(た)て 動(うご)か 傾(かたむ)き 囲(かこ)む 範囲(はんい) 表(ひょう)で 線分(せんぶん) 三角形(さんかくけい) 利用問題(りようもんだい) 単位(たんい) 動点(どうてん) 一覧(いちらん) 緑(みどり)の 込(こ)め '
  +'基礎計算(きそけいさん) 基礎(きそ) 小学校(しょうがっこう) 線(せん)を 経過(けいか) 準備(じゅんび) 思(おも)い 正(ただ)し 刷(す)っ 束(たば) 送(おく)れ 順(じゅん)に 初(はじ)めて 題(だい) 各(かく)').split(' ');
 const __FM={};let __FR=null;
 (function(){const ks=[];__FW.forEach(w=>{const k=w.replace(/\([^)]*\)/g,'');if(!k||__FM[k])return;__FM[k]=w;ks.push(k);});ks.sort((a,b)=>b.length-a.length);
  __FR=new RegExp('([0-9０-９]+)分|'+ks.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');})();
window.ktFuri={on:null,attach:null,bare:null,css:'rt.uf{'+(window.KT_FURI_LOOK||'')+'}'};
window.ktFuri.attach=function(sh,FA,FD){
 const __fOn=()=>{try{return document.documentElement.classList.contains('furi-on');}catch(e){return false;}};
 const __fRb=(b,r)=>window.ktRubyEl_(b,r);   /* 2026-12-01 番号11：kyotsu/furi.js の1つ（生徒アプリ・先生画面の中にある） */
 function __fNode(n){const p=n.parentElement;if(!p)return;const s=n.nodeValue;if(!/[一-鿿々]/.test(s))return;
  const d=p.closest(FD);const a=p.closest(FA);const LG=window.__KT_FURI_LOG;
  if(!a||(d&&a.contains(d))){if(LG&&!(d&&/^(ruby|rt|svg|script|style)$/i.test(d.tagName))&&!p.closest('.katex'))LG.push(['x',[p,p.parentElement,p.parentElement&&p.parentElement.parentElement].filter(Boolean).map(e=>e.tagName+'.'+String(e.className||'').split(' ')[0]).join('<').slice(0,60),s.trim().slice(0,40)]);return;}
  const f=document.createDocumentFragment();let last=0,hit=0;__FR.lastIndex=0;let m;
  while((m=__FR.exec(s))){if(m.index>last)f.appendChild(document.createTextNode(s.slice(last,m.index)));
   if(m[1]!==undefined){const dg=m[1].replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)),l=dg.slice(-1);f.appendChild(document.createTextNode(m[1]));f.appendChild(__fRb('分',/[134680]/.test(l)?'ぷん':'ふん'));}
   else{const w=__FM[m[0]];let q=0,mm;const re=/([0-9]*[一-鿿々]+)\(([^)]*)\)/g;while((mm=re.exec(w))){if(mm.index>q)f.appendChild(document.createTextNode(w.slice(q,mm.index)));f.appendChild(__fRb(mm[1],mm[2]));q=re.lastIndex;}if(q<w.length)f.appendChild(document.createTextNode(w.slice(q)));}
   last=__FR.lastIndex;hit++;}
  {const rest=s.replace(__FR,'');const lo=/[一-鿿々]/.test(rest);if(LG)LG.push([lo?'r':'o',(a.tagName+'.'+(a.className||'')).slice(0,40),s.trim().slice(0,60)]);if(lo)return;}   /* 読みの無い漢字が1つでも残る文には、何も付けない（半分だけ付くのを防ぐ。教材の名前がまじる所など） */
  if(!hit)return;if(last<s.length)f.appendChild(document.createTextNode(s.slice(last)));
  /* 横に並べる入れ物（flex・grid）では、字と ruby が別々の部品になって間があくので、1つの span にまとめる */
  let fx=false;try{fx=/flex|grid/.test(getComputedStyle(p).display);}catch(e){}
  if(fx){const sp=document.createElement('span');sp.className='ufw';sp.appendChild(f);p.replaceChild(sp,n);}else p.replaceChild(f,n);}
 function __fAll(root){if(!__fOn())return;try{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);const L=[];let n;while((n=w.nextNode()))L.push(n);L.forEach(__fNode);}catch(e){}}
 try{const __fo=new MutationObserver(ms=>{if(!__fOn())return;__fo.disconnect();try{ms.forEach(m=>{if(m.type==='characterData'){if(m.target.isConnected)__fNode(m.target);}else m.addedNodes.forEach(x=>{if(!x.isConnected)return;if(x.nodeType===3)__fNode(x);else if(x.nodeType===1&&x.tagName!=='RUBY'&&x.tagName!=='RT')__fAll(x);});});}catch(e){}
   __fo.observe(sh,{childList:true,subtree:true,characterData:true});});__fo.observe(sh,{childList:true,subtree:true,characterData:true});setTimeout(()=>__fAll(sh),0);}catch(e){}
};
/* ruby が入っても画面の字で見分けられるよう、読み（rt）を外した字を返す */
window.ktFuri.bare=el=>{try{const c=el.cloneNode(true);c.querySelectorAll('rt').forEach(x=>x.remove());return (c.textContent||'').trim();}catch(e){return ((el&&el.textContent)||'').trim();}};
window.tokuMount=function(root,D,opt){
 opt=opt||{};
 if(!root.getAttribute('lang'))root.setAttribute('lang','ja');
 var sh=root.shadowRoot||root.attachShadow({mode:'open'});
 sh.innerHTML=((opt.katexCss||!opt.ekmt)?'<link rel="stylesheet" href="'+(opt.katexCss||'kyotsu/katex/katex.min.css')+'">':'')+'<style>'+WS_CSS+'rt.uf{'+(window.KT_FURI_LOOK||'')+'}.mz-rate{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:6px 0 0;font-size:12.5px;color:var(--tk-sub);font-weight:600}.mz-rate b{font-size:14px;color:var(--tk-ink)}.mz-hard{display:inline-flex;align-items:center;margin-left:6px;padding:2px 9px;border-radius:999px;background:var(--tk-amber-soft);color:var(--tk-warn-ink);border:1.5px solid var(--tk-amber);font-weight:800;font-size:12px}.mz-hcw{text-align:center}.mz-hc{position:relative;overflow:hidden;display:inline-flex;align-items:baseline;gap:4px;margin:8px auto 2px;padding:3px 14px;border-radius:999px;background:var(--tk-amber-soft);color:var(--tk-warn-ink);border:1.5px solid var(--tk-amber);font-weight:800;font-size:13px;opacity:0}.mz-hc b{font-size:18px}.mz-hc.in{opacity:1;transition:opacity .2s}.mz-hc.glint{animation:mzGl .45s ease-out}.mz-hc.glint::after{content:"";position:absolute;top:-20%;left:-60%;width:40%;height:140%;background:linear-gradient(100deg,transparent,var(--tk-ffffff-a95),transparent);transform:skewX(-20deg);animation:mzSw .45s ease-out forwards}@keyframes mzGl{0%{transform:scale(1)}35%{transform:scale(1.12);box-shadow:0 0 14px 4px var(--tk-f0b429-a75)}100%{transform:scale(1)}}@keyframes mzSw{to{left:130%}}</style><div class="wsbody">'+WS_BODY+'</div>';
 try{if(typeof window.ktAdoptCss_==='function')window.ktAdoptCss_(sh);}catch(e){}   /* 2026-12-01 番号8 ア：共通の見た目（アイコン・TIPS・読み込み中）を、切り離した中へ渡す（kyotsu/yomikomi.js） */

 var __realDoc=window.document;
 /* 2026-11-29 画面の部品のふりがな：仕組みは上の window.ktFuri。ここは解く画面で付ける所（__FA）と付けない所（__FD。問題文・選択肢・解説の本文には付けない＝川上さん 11-29）。近いほうが勝つ */
 const __FA='button,summary,li,.teach,.gteach,.tvg,.sbw,.wr-a small,.ghsc small,.wr-score small,.tsinfo,.ent-who,.gtck,.gnote-h,.mz-rate,.mz-hc,.tsd,.tsh,.tsneed,.tvh,.tvok,.tvu,.tsc,.tcf,.tover,.ttime,.okm,.wr-state,.wr-tt,.wr-ts,.wr-cnt,.wr-cnt2,.wr-seen,.wr-allok,.wr-stk,.wr-ss,.wr-sh,.passn,.tfix,.tst,.ent-ph,.ent-sc,.ent-tag,.ent-ask,.ent-act,.ent-sub,.gmeta,.gcl,.gcvrt,.gnrh,.gtkh,.gtckh,.calc,.gcalt,.gwty,.gwmh,.gall,.rdh,.rdv,.tro,.must,.wsu,.tpsgh,.pplead,.pph,.tdp,.dg-pl,.dg-pc,.dg-tm,.dg-pill,.dg-fs,.eo-hint,.erp,.gnchh,.gnyb,.gnyc,.gnyr,.gnR,.gcn,.gpvl,.score,.redon,.nwl,.wsd,.asnote';
 const __FD='.sel,.ch button,.tvr,.wsr,.rdr summary,.eo button,.dg-nm,.dg-sn,.katex,svg,ruby,rt,textarea,input,select,script,style,[data-nf]';
 try{window.ktFuri.attach(sh,__FA,__FD);}catch(e){}
 const __bare=window.ktFuri.bare;
 try{const sy3=__realDoc.createElement('style');sy3.textContent='.tgl::after{content:"";display:inline-block;width:6px;height:6px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-3px) rotate(45deg);margin-left:7px}.tgl.up::after,.rdr[open] .rdv.tgl::after{transform:translateY(1px) rotate(-135deg)}.rdr[open] .rdv.tgl{font-size:0}.rdr[open] .rdv.tgl::before{content:"閉じる";font-size:12px}.rdr[open] .rdv.tgl::after{width:5px;height:5px}';sh.appendChild(sy3);}catch(x){}   /* 2026-11-27 開く・閉じるの矢印（fix1127_toggle）。数学・英語の両方 */
 /* 2026-11-03 ぐるぐる英語：英語の CSS・音のボタン（.eau の data-au）。数学（opt.en なし）では何もしない */
 if(opt.en){const __es=__realDoc.createElement('style');__es.textContent='.eaf{display:none}.wres .eaf,.tr .eaf,.tfl .eaf,.rdr .eaf,.gtr .eaf,.wr-q .eaf{display:block;margin:8px 0 2px;padding:8px 10px;border-radius:8px;background:var(--tk-bg);font-size:14px;line-height:1.6}.eafh{font-size:12px;font-weight:700;color:var(--tk-ink2);margin-bottom:2px}.ejp{font-size:16px;font-weight:700;line-height:1.6;margin:2px 0 6px}.een{font-size:19px;line-height:1.7;font-family:inherit}.ebl{display:inline-block;min-width:3.2em;text-align:center;color:var(--acink,var(--tk-blue-ink))}.ebl.wide{min-width:5em}.eword{font-size:26px;font-weight:700;letter-spacing:.02em;margin:4px 0 8px}.edlg{display:grid;gap:4px;margin:4px 0 8px}.edl{display:flex;gap:8px;align-items:baseline;font-size:17px;line-height:1.6}.esp{flex:none;min-width:2.6em;font-weight:700;color:var(--tk-ink2)}.edoc{border:1.5px solid var(--tk-faint);border-radius:10px;padding:8px 10px;margin:4px 0 10px;background:var(--tk-surface)}.edoct{font-weight:700;text-align:center;margin-bottom:4px}.edtb{border-collapse:collapse;width:100%;font-size:15px}.edtb td{border:1px solid var(--tk-line2);padding:4px 8px}.ememo{border-collapse:collapse;margin:6px 0 8px;font-size:15px}.ememo th,.ememo td{border:1px solid var(--tk-line2);padding:4px 10px;text-align:left}.ememo th{background:var(--tk-bg2);font-weight:700}.eqq{font-weight:700;margin:6px 0 2px}.egh{font-weight:700;margin:2px 0 8px}:host{--kk-bg:var(--tk-blue-soft);--kk-ink:var(--tk-blue);--kk-line:var(--tk-0a6cff-a28);--kk-sub:var(--sub);--kk-on:var(--tk-blue);--kk-onsub:var(--tk-blue-soft);--kk-offbg:var(--tk-bg);--kk-off:var(--tk-sub);--kk-offline:var(--tk-000000-a09)}'+__KK_CSS+'.eex{font-size:18px;font-weight:700}.eexj{font-size:14px;color:var(--tk-ink2);margin-left:4px}.eo{margin:8px 0 4px}.eo-ex{display:inline-block;margin:0 0 8px;padding:2px 9px;border-radius:20px;background:var(--tk-e0574b-a12);border:1px solid var(--tk-e0574b-a3);color:var(--tk-ng-ink);font-size:12px;font-weight:800}:host{--nk-bg:var(--tk-bg);--nk-line:var(--tk-faint);--nk-chipbg:var(--tk-blue-soft);--nk-chip:var(--acink);--nk-tokline:var(--tk-line2);--nk-sf:var(--tk-surface);--nk-ink:var(--tk-ink);--nk-shadow:0 1px 2px var(--tk-000000-a08);--nk-ghost:var(--tk-0a6cff-a28)}'+__NK_CSS+'.eo-chip:disabled{cursor:default;opacity:1}.eo-fx{font-size:17px;font-weight:700;padding:0 2px;white-space:normal;overflow-wrap:anywhere}.eo-hint{text-align:center;font-size:12px;color:var(--sub,var(--tk-sub));margin-top:6px}@media (max-width:380px){.eo-chip,.eo-tok{padding:0 8px;font-size:16px;min-width:44px}.eo-sl{min-width:44px}}';sh.appendChild(__es);
  const __eAu=(base,au,el)=>{const L=[];String(au||'').split('|').filter(Boolean).forEach(x=>{if(x.charAt(0)==='@'){if(L.length)L[L.length-1].g=+x.slice(1)||0;return;}L.push({u:base+x,g:700});});const A=el||ktAudio_();if(L.length<2){A.src=(L[0]&&L[0].u)||'';return A;}let i=0,stop=false;const o={prog(){const d=A.duration;const f=(isFinite(d)&&d>0)?A.currentTime/d:0;return Math.min(1,(Math.max(0,i-1)+f)/L.length);},onended:null,pause(){stop=true;try{A.pause();}catch(x){}},play(){return new Promise((ok,ng)=>{const nx=()=>{if(stop)return;if(i>=L.length){if(o.onended)o.onended();return;}const c=L[i++];A.src=c.u;A.onended=()=>setTimeout(nx,c.g);const first=(i===1);const p=A.play();if(first)p.then(ok,ng);else p.catch(()=>setTimeout(nx,0));};nx();});}};return o;};   /* 2026-11-14 iPad：押したときに作った1つの音の部品（el）を、続きの音と2回目にも使い回す（iPad は押した直後に作った部品でないと鳴らさない） */   /* 2026-11-13 英検のまとめテスト：「|」で区切った音を続けて流す */
  let __eA=null,__eAB=null;const __eT=!opt.guru&&!(opt.preview&&!opt.live);   /* 章まとめテスト（opt.guru なし）＝放送は2回まで（2026-11-03 20:45 川上さん）。先生のプレビューは何回でも流せる */
const __tkK=()=>(typeof window._stuKey_==='function'?window._stuKey_('gg_tk_used'):'gg_tk_used');   /* 2026-11-30 3-d：使い方の案内を見た印は生徒ごと（先生のプレビューでは端末で1つ） */
  const __eAK=()=>(opt.tkey||'gg')+'_au';const __eAG=()=>{try{return JSON.parse(localStorage.getItem(__eAK())||'{}')||{};}catch(x){return {};}};const __eAS=o=>{try{localStorage.setItem(__eAK(),JSON.stringify(o));}catch(x){}};
  const __eIC='<span class="eau-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 8a5 5 0 0 1 0 8"/><path d="M17.7 5a9 9 0 0 1 0 14"/><path d="M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5"/></svg></span>';   /* 2026-11-30 スピーカーの印（本体の _LX_IC_.vol と同じ絵） */const __eLab=(b,t,sm,d)=>{b.innerHTML=(/^\s*■/.test(t)?'':__eIC)+t+(sm?'<small>'+sm+'</small>':'')+(d==null?'':'<span class="eau-dots">'+[0,1].map(k=>'<i class="'+(k<d?'f':'')+'"></i>').join('')+'</span>');};let __eBarT=0;const __eBar=b=>{try{let r=b.nextElementSibling;if(!r||!r.classList.contains('eau-bar')){r=__realDoc.createElement('div');r.className='eau-bar';r.innerHTML='<i></i>';b.after(r);}const w=r.firstChild;clearInterval(__eBarT);__eBarT=setInterval(()=>{const a=__eA;if(!a||!b.classList.contains('on'))return;let p=0;try{p=a.prog?a.prog():((isFinite(a.duration)&&a.duration>0)?a.currentTime/a.duration:0);}catch(x){}w.style.width=Math.round(p*100)+'%';},200);}catch(x){}};
  const __eDone=b=>{b.disabled=true;b.classList.remove('on');b.classList.add('done');__eLab(b,'放送は終わりました','もう聞けません',2);};
  let __eTm=0,__eWd=0,__eTok=0;   /* 2026-11-14 放送：2回目の予約タイマーと再生中の音を、画面を閉じる・別の放送を押すときに止める */
  const __eRst=b=>{__eLab(b,'放送を聞く','押すと2回流れます。押せるのは1回だけ',__eT?0:null);};
  const __eLog=(k,v,ms)=>{try{if(opt.live&&LIVE()&&window.ktMana&&ktMana.oto)ktMana.oto(k,v,ms);}catch(x){}};   /* 2026-12-24 放送を2回目まで聞いたか・飛ばしたかの記録（kyotsu/manabi.js の oto） */
  const __eStop=()=>{__eTok++;clearTimeout(__eTm);__eTm=0;try{clearInterval(__eBarT);sh.querySelectorAll('.eau-skip,.eau-bar').forEach(x=>x.remove());sh.querySelectorAll('.eau.eau-lock').forEach(x=>x.classList.remove('eau-lock'));}catch(x){}if(__eWd){window.clearInterval(__eWd);__eWd=0;}if(__eA){try{__eA.pause();}catch(x){}__eA=null;}
   try{const g=__eAG();sh.querySelectorAll('.eau.on').forEach(b=>{b.classList.remove('on');if(g[b.dataset.ak||b.dataset.au])__eDone(b);else __eRst(b);});}catch(x){}};
  if(__eT){   /* 先生用の隠し操作：使用済みになった放送ボタンを2秒長押し→確認→回数を戻す（音が出なかった・聞こえなかったとき）。無効なボタンは操作を受けないので、ボタンの上は pointer-events:none にして下の要素で位置を見分ける */
   try{const sy=__realDoc.createElement('style');sy.textContent='.eau-dots{display:inline-flex;gap:5px;margin-left:10px;vertical-align:middle}.eau-dots i{width:12px;height:12px;border-radius:50%;border:2px solid currentColor;box-sizing:border-box;display:inline-block}.eau-dots i.f{background:currentColor}.eau.eau-lock{opacity:.4;pointer-events:none}.eau-skip{display:block;margin:6px 0 0;padding:8px 14px;border:1px solid var(--tk-faint);border-radius:10px;background:var(--tk-surface);color:var(--tk-ink2);font-size:14px;font-weight:700;cursor:pointer}.eau.done{pointer-events:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}';sh.appendChild(sy);}catch(x){}
   let lpT=0,lpX=0,lpY=0,lpOk=0;const lpC=()=>{clearTimeout(lpT);lpT=0;};
   sh.addEventListener('pointerdown',e=>{lpC();const hit=[...sh.querySelectorAll('.eau.done')].find(b=>{const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;});if(!hit)return;lpX=e.clientX;lpY=e.clientY;
    lpT=setTimeout(()=>{lpT=0;if(!hit.isConnected||!hit.classList.contains('done'))return;if(!window.confirm('先生用のコマンドです。\n実行してよいですか？'))return;
     lpOk=Date.now();const k=hit.dataset.ak||hit.dataset.au,g=__eAG();delete g[k];__eAS(g);hit.classList.remove('done');__eLog(k,'modosu',0);hit.disabled=false;__eRst(hit);},2000);},true);
   sh.addEventListener('pointerup',lpC,true);sh.addEventListener('pointermove',e=>{if(lpT&&(Math.abs(e.clientX-lpX)>40||Math.abs(e.clientY-lpY)>40))lpC();},true);   /* 2026-12-23 12px → 40px・画面の動きでは取り消さない（紙の QR の音の画面 index.html shLisDraw_ と同じ） */
   sh.addEventListener('click',e=>{if(Date.now()-lpOk<800){e.stopPropagation();e.preventDefault();}},true);}
  if(__eT){const mark=()=>{const g=__eAG();sh.querySelectorAll('.eau[data-ak]').forEach(b=>{if(b.closest('.wr-q,.gnote'))return;if(b.dataset.au&&!b.classList.contains('t2')){b.classList.add('t2');if(!b.classList.contains('on'))__eLab(b,'放送を聞く','押すと2回流れます。押せるのは1回だけ',0);}if(g[b.dataset.ak]&&!b.classList.contains('on')&&!b.classList.contains('done'))__eDone(b);});};   /* done の付いたボタンは描き直さない（描き直すと見張りがまた動いて止まらなくなる） */
   try{new MutationObserver(mark).observe(sh,{childList:true,subtree:true});}catch(x){}setTimeout(mark,0);
   sh.addEventListener('click',function(e){const n=e.target&&e.target.closest?e.target.closest('[data-a=new]'):null;if(n){try{localStorage.removeItem(__eAK());}catch(x){}}},true);}   /* 「はじめから」「準備ができたらスタート」＝新しく受ける：放送の回数を戻す（「続きから」は戻さない） */
  try{const __eNo=()=>{sh.querySelectorAll('.eau').forEach(b=>{let t=b.firstChild;if(!(t&&t.nodeType===3)){try{const w=__realDoc.createTreeWalker(b,4);let x;while((x=w.nextNode())){if(x.nodeValue.trim()){t=x;break;}}}catch(y){}}   /* 2026-11-30 ふりがなが付くと字が span の中に入り、▶ が外れずに残っていた */if(t&&t.nodeType===3&&/^\s*▶\s*/.test(t.nodeValue))t.nodeValue=t.nodeValue.replace(/^\s*▶\s*/,'');if(!b.querySelector('.eau-ic')&&!/^\s*■/.test(b.textContent))b.insertAdjacentHTML('afterbegin',__eIC);if(typeof window.ktOtoHelpBtn_==='function'&&b.dataset.au&&b.parentNode&&![...b.parentNode.children].some(x=>x.classList.contains('kt-oh')))b.insertAdjacentHTML('afterend',window.ktOtoHelpBtn_());});};new MutationObserver(__eNo).observe(sh,{childList:true,subtree:true});setTimeout(__eNo,0);}catch(x){}   /* 2026-11-18 Kア ▶ を出さない */
  try{const EX='.wres,.tr,.tfl,.rdr,.gtr,.wr-q';const sy2=__realDoc.createElement('style');   /* 2026-11-26 S9 並べかえの記号・読解のめくり */
   sy2.textContent='.ero{margin:4px 0 8px}.erow{display:flex;flex-wrap:wrap;gap:6px 4px;align-items:flex-end}.erw{display:inline-flex;flex-direction:column;align-items:center;min-width:26px}.erk{font-size:13px;font-weight:700;color:var(--tk-ink2);line-height:1.2}.ere{font-size:18px;padding:1px 6px;border:2px solid transparent;border-radius:7px;line-height:1.35}.erp{font-size:11px;font-weight:700;height:14px;color:var(--tk-warn);white-space:nowrap}.erw.ask .ere{border-color:var(--tk-amber);background:var(--tk-amber-soft)}.erw.ask .erk{color:var(--tk-warn)}.eru{font-size:14px;color:var(--tk-ink2);margin-top:4px}.eru b{display:inline-block;border:1.5px solid var(--tk-line2);border-radius:6px;padding:0 8px;margin-left:4px;color:var(--tk-ink2);font-weight:600}.eru i{font-style:normal;color:var(--tk-ng-ink);font-weight:700;margin-left:4px}'
   +'.eaf.ejh{display:none!important}.ejbar{display:flex;gap:8px;justify-content:flex-end;margin:4px 0 6px}.ejbar button{font:inherit;font-size:13px;font-weight:700;border:1.5px solid var(--ac,var(--tk-blue));color:var(--ac,var(--tk-blue));background:var(--tk-surface);border-radius:8px;padding:5px 12px;cursor:pointer}'
   +'.ejon .een[data-ja],.ejon .edoct[data-ja],.ejon tr[data-ja]{cursor:pointer}.ejon .een[data-ja]::after,.ejon .edoct[data-ja]::after{display:block;margin:3px 0 6px;padding:3px 8px;border-radius:6px;font-size:14px;line-height:1.6;font-weight:400;text-align:left;content:"押すと意味";color:var(--sub,var(--tk-sub));background:var(--tk-line)}'
   +'.ejon .een.ejo::after,.ejon .edoct.ejo::after{content:attr(data-ja);color:var(--tk-ink2);background:var(--tk-bg)}.ejtr td{border:0!important;padding:2px 0 6px!important;cursor:pointer}.ejj{padding:3px 8px;border-radius:6px;font-size:14px;line-height:1.6;color:var(--sub,var(--tk-sub));background:var(--tk-line)}.ejj::before{content:"押すと意味";font-weight:700;font-size:12px}.ejj>span{display:none}.ejtr.ejo .ejj{color:var(--tk-ink2);background:var(--tk-bg)}.ejtr.ejo .ejj::before{content:none}.ejtr.ejo .ejj>span{display:inline}'
   +'.ejon .ebl.ejf{min-width:0;color:var(--acink,var(--tk-blue-ink));font-weight:700;border-bottom:2px solid var(--acink,var(--tk-blue-ink));padding:0 2px}.ejk{font-size:11px;color:var(--sub,var(--tk-sub));margin-right:2px;font-weight:400}';sh.appendChild(sy2);
   const mk=()=>{sh.querySelectorAll('.edoc,.edlg').forEach(d=>{if(d.classList.contains('ejon')||!d.closest(EX)||!d.querySelector('[data-ja]'))return;d.classList.add('ejon');
     d.querySelectorAll('tr[data-ja]').forEach(tr=>{const n=__realDoc.createElement('tr');n.className='ejtr';const td=__realDoc.createElement('td');td.colSpan=9;const j=__realDoc.createElement('div');j.className='ejj';const sp=__realDoc.createElement('span');sp.textContent=tr.dataset.ja;j.appendChild(sp);td.appendChild(j);n.appendChild(td);tr.after(n);});
     d.querySelectorAll('.ebl[data-a]').forEach(b=>{b.classList.add('ejf');b.innerHTML='<span class="ejk"></span>';b.firstChild.textContent=b.dataset.k||'';b.appendChild(__realDoc.createTextNode(b.dataset.a));});
     let p=d.parentNode;while(p&&p.querySelector&&![...p.children].some(c=>c.classList&&c.classList.contains('eaf'))&&p.parentNode&&!(p.matches&&p.matches(EX)))p=p.parentNode;
     [...(p&&p.children||[])].forEach(c=>{if(c.classList&&c.classList.contains('eaf')&&(c.querySelector('.eafh')||{}).textContent==='本文の和訳')c.classList.add('ejh');});
     const P=d.parentNode;if(![...P.children].some(c=>c.classList.contains('ejbar'))){const br=__realDoc.createElement('div');br.className='ejbar';br.innerHTML='<button type="button" data-ej="1">全部開く</button><button type="button" data-ej="0">全部閉じる</button>';P.insertBefore(br,P.querySelector(':scope > .ejon')||d);}});};
   new MutationObserver(mk).observe(sh,{childList:true,subtree:true});setTimeout(mk,0);
   sh.addEventListener('click',function(e){const t=e.target&&e.target.closest?e.target:null;if(!t)return;const bb=t.closest('.ejbar button');
    if(bb){e.preventDefault();e.stopPropagation();const P=bb.closest('.ejbar').parentNode,o=bb.dataset.ej==='1';P.querySelectorAll('.ejon .een[data-ja],.ejon .edoct[data-ja],.ejon .ejtr').forEach(x=>x.classList.toggle('ejo',o));return;}
    const h=t.closest('.ejon .een[data-ja],.ejon .edoct[data-ja],.ejon tr[data-ja],.ejon .ejtr');if(!h)return;e.preventDefault();e.stopPropagation();
    const g=h.matches('tr[data-ja]')?h.nextElementSibling:h;if(g)g.classList.toggle('ejo');},true);}catch(x){}
  sh.addEventListener('click',function(e){const b=e.target&&e.target.closest?e.target.closest('.eau'):null;if(!b||!b.dataset.au||b.disabled)return;
   if(__eT&&!b.closest('.wr-q,.gnote')){if(b.classList.contains('on'))return;if(sh.querySelector('.eau.on'))return;const k=b.dataset.ak||b.dataset.au;const g=__eAG();if(g[k]){__eDone(b);return;}   /* 使用済みにするのは、音が実際に鳴り始めたとき（2026-11-14）。鳴らなかったときは回数を減らさない */
    __eStop();b.classList.add('on');try{sh.querySelectorAll('.eau').forEach(x=>{if(x!==b)x.classList.add('eau-lock');});}catch(x){}const src=b.dataset.au;const el=ktAudio_();let n=0;const t0=Date.now();const mine=__eTok;const alive=()=>mine===__eTok&&root.isConnected;
    const fail=nm=>{if(mine!==__eTok)return;__eStop();b.classList.remove('on');__eLab(b,'放送を聞く','音が出ませんでした。もう一度押してください'+(nm?'（'+nm+'）':''));};   /* 2026-11-14 端末が断った理由（NotAllowedError など）を小さく出す */
    const one=()=>{if(!alive()){__eStop();return;}n++;__eLab(b,n+'回目を放送中','2回のうち'+n+'回目'+(n===2?'（最後）':''),n);__eA=__eAu(opt.audioBase||'',src,el);__eBar(b);
     __eA.onended=()=>{if(!alive()){__eStop();return;}if(n<2){__eLab(b,'まもなく2回目','2回のうち1回目が終わりました',1);__eTm=setTimeout(one,3000);try{if(!b.nextElementSibling||!b.nextElementSibling.classList.contains('eau-skip')){const sk=__realDoc.createElement('button');sk.type='button';sk.className='eau-skip';sk.textContent='2回目をスキップ';sk.onclick=e=>{e.stopPropagation();if(alive()){__eStop();__eLog(k,'skip',Date.now()-t0);}};const br=(b.nextElementSibling&&b.nextElementSibling.classList.contains('eau-bar'))?b.nextElementSibling:b;br.after(sk);}}catch(x){}}else{__eStop();__eDone(b);__eLog(k,'end',Date.now()-t0);}};
     __eA.play().then(()=>{if(mine===__eTok){const g2=__eAG();if(!g2[k]){g2[k]=1;__eAS(g2);}}}).catch(er=>{if(mine!==__eTok)return;if(n===1&&!__eAG()[k])fail(er&&er.name);else{__eStop();__eDone(b);}});};
    __eWd=window.setInterval(()=>{if(!root.isConnected)__eStop();},400);one();return;}
   const __nOff=x=>{if(!x)return;x.classList.remove('on');__eLab(x,'もう一度聞く','最初から流れます');try{clearInterval(__eBarT);const r=x.nextElementSibling;if(r&&r.classList.contains('eau-bar'))r.remove();}catch(y){}};   /* 2026-11-18 21:15 文字で分かるように（色だけにしない） */
   if(__eA){try{__eA.pause();}catch(x){}const pb=__eAB;__nOff(pb);if(pb===b){__eA=null;__eAB=null;return;}}
   __eA=__eAu(opt.audioBase||'',b.dataset.au);__eAB=b;b.classList.add('on');__eLab(b,'■ 止める','放送中');__eBar(b);__eA.onended=function(){__nOff(b);__eA=null;__eAB=null;};__eA.play().catch(function(){__nOff(b);__eLab(b,'放送を聞く','音が出ませんでした。もう一度押してください');});});}
 var document={getElementById:function(id){return sh.getElementById(id);},querySelector:function(q){return sh.querySelector(q);},querySelectorAll:function(q){return sh.querySelectorAll(q);},
   createElement:function(t){return __realDoc.createElement(t);},createElementNS:function(a,b){return __realDoc.createElementNS(a,b);},createTextNode:function(t){return __realDoc.createTextNode(t);},createDocumentFragment:function(){return __realDoc.createDocumentFragment();},createRange:function(){return __realDoc.createRange();},get defaultView(){return window;},get hidden(){return __realDoc.hidden;},
   addEventListener:function(a,b,c){return sh.addEventListener(a,b,c);},removeEventListener:function(a,b,c){return sh.removeEventListener(a,b,c);},
   get body(){return sh.querySelector('.wsbody');},get head(){return sh;},get documentElement(){return sh.querySelector('.wsbody');},get activeElement(){return sh.activeElement;}};
 var setInterval=function(f,t){var id=window.setInterval(function(){if(!root.isConnected){window.clearInterval(id);return;}f();},t);return id;};
 const UNIT_TITLE=D.UNIT_TITLE, PATS=D.PATS||[], REVIEW=D.REVIEW||undefined, TEST=D.TEST, POOL=D.POOL||{};
 /* ===== ぐるぐる英語（2026-11-03）：並び替え・答えの出し方・配点。数学の問題（st.ord なし・TEST.wpt なし）では今までと同じ値を返す ===== */
 const __EN=!!opt.en;
 /* ===== 作図を指でかく（2026-12-15。川上さん 04:44「解くときは補助なし・解き直しは補助あり・類題は補助なし」04:57「Aア Bア Cア」）=====
    問題（小問）に sk（作図の図の設定）があり、部品 kyotsu/sakuzu.js（ktSakuzu）がかける型のときだけ、選択肢のかわりにかく画面を出す。部品は作図のある回を開いたときだけ読む（toku_app.js には入れない）。
    答えの持ち方：かいた線が正しい＝tans[j] に正解の番号（st.a）・ちがう＝-1・何もかいていない＝未回答。かいた線の文字列は tans.__sk[j]（下書きと TSTATE.sk）・類題は __gR.sk。
    描き直しの道がいくつもある（ぐるぐるの類題・解き直しは drawPhone の外側で描く）ので、影（sh）の中が変わったら入れる。
    部品が読めなかったとき（__skFail）と、かけない型は、今までどおり6択を出す。 */
 let __skFail=false,__skLd=false,__skPU=null;
 const __skGD={};
 /* 解き直しの［解き直した］：作図の補助ありが全部かき終わるまで、うすくして押せない形に（押したら、まだの作図へ動いて知らせる） */
 const __skWait=b=>(b&&b.dataset.skk?b.dataset.skk.split(',').filter(k=>k&&!__skGD[k]):[]);
 function __skNoteBtn(){const ph=document.getElementById('ph');if(!ph)return;ph.querySelectorAll('.tsgo[data-skk]').forEach(b=>{const w=__skWait(b);b.classList.toggle('skwait',w.length>0);});}
 const __skHas=st=>!!(st&&st.sk);
 const __skUse=st=>__skHas(st)&&!__skFail&&(!window.ktSakuzu||window.ktSakuzu.can(st.sk));
 const __skH=(m,key)=>`<div class="skzh" data-sk${m}="${key}">${window.ktSakuzu?'':'<div class="tsd">作図の画面を読み込み中…</div>'}</div>`;
 function __skLoad(){if(window.ktSakuzu||__skLd||__skFail)return;__skLd=true;const sc=__realDoc.createElement('script');sc.src=(opt.skSrc||'kyotsu/sakuzu.js')+'?v='+(window.KYOTSU_V||'');
  sc.onload=()=>{__skLd=false;try{drawPhone();}catch(e){}};sc.onerror=()=>{__skLd=false;__skFail=true;try{console.error('kyotsu/sakuzu.js が読めない');}catch(e){}try{drawPhone();}catch(e){}};__realDoc.head.appendChild(sc);}
 function __skOf(key){const c=key.charAt(0);
  if(c==='t'||c==='n'){const j=+key.slice(1),x=TFL[j];if(!x)return null;return {st:x.st,get:()=>(tans.__sk&&tans.__sk[j])||'',got:()=>(tans.__sk&&tans.__sk[j])||(TSTATE&&TSTATE.sk&&TSTATE.sk[j])||'',
    set:v=>{(tans.__sk=tans.__sk||{})[j]=v;tans[j]=!v?undefined:(window.ktSakuzu.judge(x.st.sk,v).ok?x.st.a:-1);tDraftSave();const ph=document.getElementById('ph'),s=ph&&ph.querySelector('.tstrip');if(s){s.outerHTML=tStrip();bindStrip(ph);}}};}
  if(c==='p'){const j=+key.slice(1),x=TFL[j];if(!x||!__PA)return null;return {st:x.st,get:()=>(__PA.__sk&&__PA.__sk[j])||'',got:()=>(__PA.__sk&&__PA.__sk[j])||'',
    set:v=>{(__PA.__sk=__PA.__sk||{})[j]=v;__PA[j]=!v?undefined:(window.ktSakuzu.judge(x.st.sk,v).ok?x.st.a:-1);__PLAST=j;__pdSave();try{__skPU&&__skPU();}catch(e){}}};}
  if(c==='r'){const g=__gR,m=/^r(\d)_(\d+)$/.exec(key);if(!g||!m)return null;const two=m[1]==='2',L=__gFlat(two?g.list2:g.list),A=two?g.ans2:g.ans,i=+m[2],x=L[i];if(!x)return null;g.sk=g.sk||{};
   return {st:x,get:()=>g.sk[key]||'',got:()=>g.sk[key]||'',set:v=>{g.sk[key]=v;A[i]=!v?null:(window.ktSakuzu.judge(x.sk,v).ok?x.a:-1);__gRSave();}};}
  return null;}
 /* 2026-12-22 02:48 川上さん「推奨でいい」（作図の逃げ道・KWT_生徒アプリ.md「★知らせるボタンとテストの画面のヘッダー」7）：
    補助ありの作図を置けても、3秒たって図が描けていなければ（canvas の大きさが0か、何も描かれていない）「作図の画面を出せなかったので…」を出し、［解き直した］を押せるようにする。
    あとで描けたら（2秒ごと・1分まで見る）知らせを外して、かく形に戻す。逃げ道を出したら自動の知らせ（bug_reports「自動：作図の画面が出なかった」・生徒の名前つき）を1回送る。
    元＝12-21 大浦（No.1641〜1648）。白くなる元は端末で再現していない（12-21 19:3x の ResizeObserver は元の見立ての1つ） */
 function __skEscWatch(el,key){const t0=Date.now(),blank=()=>{const cv=el.querySelector('canvas');if(!cv||!cv.width||!cv.height||!cv.clientWidth||!cv.clientHeight)return true;try{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;for(let i=3;i<d.length;i+=64)if(d[i])return false;return true;}catch(e){return false;}};
  const note=()=>el.parentNode&&el.parentNode.querySelector('.skesc[data-k="'+key+'"]');
  const tick=()=>{if(!el.isConnected)return;const b=blank(),n=note();
   if(b&&!n&&!__skGD[key]){el.insertAdjacentHTML('beforebegin','<div class="tsd skesc" data-k="'+key+'">作図の画面を出せなかったので、ノートに解き直せば先へ進めます。</div>');__skGD[key]='esc';__skNoteBtn();
     try{window._kwtAutoSend_&&window._kwtAutoSend_('skesc_'+key+'_'+((TEST&&TEST.part_id)||''),'作図の画面が出なかった（ノートで先へ）',{scr:'ぐるぐる・解き直し',pid:(TEST&&TEST.part_id)||'',key:key});}catch(e){}}
   else if(!b&&n){n.remove();if(__skGD[key]==='esc'){delete __skGD[key];__skNoteBtn();}}
   if(Date.now()-t0<60000)setTimeout(tick,2000);};
  setTimeout(tick,3000);}
 /* 2026-12-22 川上さん 20:32（横向きの作図がせまい）：作図の問題を開いたとき、図の下が画面から出ていたら、出ている分だけ上へ送る（問題の番号の帯が隠れない所まで）。1つの入れ物につき1回だけ */
 function __skSee(el){const go=()=>{try{if(!el.isConnected)return;const cv=el.querySelector('.skz-cvw'),ph=document.getElementById('ph'),st=ph&&ph.querySelector('.tstrip');if(!cv||!st)return;
   let n=el,sc=null;while(n){const p=n.parentNode||n.host;n=p&&p.nodeType===11?p.host:p;if(n&&n.nodeType===1&&n.scrollHeight>n.clientHeight+4&&/auto|scroll/.test(getComputedStyle(n).overflowY)){sc=n;break;}}
   if(!sc)return;const R=sc.getBoundingClientRect(),rw=el.querySelector('.skz-row'),d=Math.min(Math.max(cv.getBoundingClientRect().bottom,rw?rw.getBoundingClientRect().bottom:0)+10-Math.min(R.bottom,innerHeight),st.getBoundingClientRect().top-R.top-6);if(d>2)sc.scrollTop+=d;}catch(e){}};requestAnimationFrame(()=>requestAnimationFrame(go));}
 function __skFill(){const ph=document.getElementById('ph');if(!ph||!ph.querySelector('[data-skz],[data-skg],[data-skr],[data-skm],[data-skx]'))return;const KS=window.ktSakuzu;if(!KS){__skLoad();return;}
  const each=(a,f)=>ph.querySelectorAll('['+a+']').forEach(el=>{if(el.__sk)return;el.__sk=1;const o=__skOf(el.getAttribute(a));if(!o||!KS.can(o.st.sk)){el.innerHTML='';return;}el.__skSpec=o.st.sk;try{f(el,o);}catch(e){try{console.error(e);}catch(_){}}});
  each('data-skz',(el,o)=>{el.__skM=KS.mount(el,o.st.sk,{mode:'free',value:o.get(),onChange:v=>o.set(v),onUndo:()=>{const k=String(el.getAttribute('data-skz')||'');if(k.charAt(0)==='t'){const j=+k.slice(1);(tans.__ud=tans.__ud||{})[j]=(tans.__ud[j]||0)+1;}}});__skSee(el);});
  /* 2026-12-15 12:33 川上さん「解き直しは作図系だけ（アプリで解かせる）」：補助ありを最後までかき終えたら印（__skGD）。全部そろうまで［解き直した］は押せない */
  each('data-skg',(el,o)=>{const key=el.getAttribute('data-skg');let m=null;try{m=KS.mount(el,o.st.sk,{mode:'guide',onDone:()=>{__skGD[key]=1;__skNoteBtn();}});}catch(e){m=null;try{console.error(e);}catch(_){}}el.__skM=m;if(!m){__skGD[key]=1;__skNoteBtn();el.innerHTML='<div class="tsd">作図の画面を出せなかったので、ノートに解き直せば先へ進めます。</div>';}else __skEscWatch(el,key);});   /* 2026-12-21 19:29 川上さん「作図の画面バグってるのにとき直ししてない判定で先に進めない」：作図の画面が出せないときは待たせない */
  __skNoteBtn();
  each('data-skr',(el,o)=>{const v=o.got();if(v)KS.result(el,o.st.sk,v,{kai:false,mk:false});else el.innerHTML='';});
  each('data-skm',(el,o)=>KS.model(el,o.st.sk,{w:o.st.w}));
  ph.querySelectorAll('[data-skx]').forEach(el=>{if(el.__sk)return;el.__sk=1;const st=__skReg[+el.getAttribute('data-skx')];try{if(st&&KS.can(st.sk))KS.model(el,st.sk,{w:st.w});}catch(e){}});}
 /* 作図の問題の「正解」の中（2026-12-28 19:37 川上さん「ア」＝質問HO）：条件とたとえの箱 → 動く図（交わる所が答えになるわけ）→ 作図のしかた（再生）→ 補足 → よくあるまちがい。m＝再生の入れ物・pre＝前に置く箱。
    採点のあと・類題・類題の一覧・先生の「間違いを見る」が、全部これを使う。紙（__eRW だけ）は今までの順のまま。「作図のしかた」の行が無い問題も、今までの順 */
 function __skUg(st){const sk=st.sk,S=(sk&&sk.steps)||[],n=S.length-1;if(n<1||n>2||S[n].k!=='meet'||!S.slice(0,n).every(z=>/^(bis|abis|pon)$/.test(z.k)&&!/^_/.test(z.a||'')&&!/^_/.test(z.b||'')))return [];const R=window.ktUgReg=window.ktUgReg||[];let i=R.findIndex(x=>x.sk===sk);if(i<0)i=R.push({sk:sk,w:st.w})-1;return ['交わる所が '+(S[n].nm||'P')+' になるわけ','@動く図:作図|'+i];}
 function __skX(st,m,pre){const w=st.w||[],c=w.findIndex(l=>/^作図のしかた|垂線の作図$/.test(l)),X=(L,p)=>L.length||p?`<div class="wr-x trw">${p||''}${__eRW(Object.assign({},st,{w:L}),-1)}</div>`:'';if(c<1)return m+X(w,pre);
  return X(w.slice(0,c).concat(__skUg(st)),pre)+m+X(w.slice(c).filter(l=>/^#/.test(l)||(/^>/.test(l)&&!/^>図に付いた番号/.test(l))));}
 const __skReg=[];const __skHx=st=>{__skReg.push(st);return `<div class="skzh" data-skx="${__skReg.length-1}"></div>`;};
 let __skQ=false;const __skLater=()=>{if(__skQ)return;__skQ=true;Promise.resolve().then(()=>{__skQ=false;__skFill();});};
 try{new MutationObserver(()=>{if(sh.querySelector('.skzh'))__skLater();}).observe(sh,{childList:true,subtree:true});}catch(e){}
 const __eO=st=>!!(st&&st.ord);
 const __eE=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function __eK(st,v){return __eO(st)?(v==null||v===-1?'':__eE(v)):__eM(st)?(v==null?'':String(v).split(',').map(i=>+i<0?'□':KANA[+i]).join(st.op?'→':'・')):KANA[v];}
 /* 2026-11-17 ぐるぐる英語：2つ選ぶ問題（st.m2）。値は '1,4'（小さい順）。__eIs＝選んでいるか・正解に入っているか */
 const __eM=st=>!!(st&&(st.m2||st.op));
 /* 並べかえの位置の印（3番目・5番目）を選んだボタンに付ける */
 const __eOpA=(st,v,k)=>{if(!st||!st.op||v==null)return '';const a=String(v).split(',').map(Number),n=a.indexOf(k);return n>=0?` data-op="${st.op[n]}番目"`:'';};
 const __eIs=(st,v,k)=>__eM(st)?(v!=null&&String(v).split(',').map(Number).includes(k)):v===k;
 const __eMS={};
 function __eMTap(st,key,cur,k){let a=__eMS[key]||(cur!=null&&__eM(st)?String(cur).split(',').map(Number):[]);
  if(st.op){a=a.length===2?a.slice():[-1,-1];const n=a.indexOf(k);if(n>=0)a[n]=-1;else{const e=a.indexOf(-1);if(e>=0)a[e]=k;else a=[k,-1];}__eMS[key]=a;return a[0]>=0&&a[1]>=0?a.join(','):undefined;}if(a.includes(k))a=a.filter(x=>x!==k);else{if(a.length>=2)a=a.slice(1);a=a.concat([k]);}__eMS[key]=a;return a.length===2?a.slice().sort((x,y)=>x-y).join(','):undefined;}
 /* 2026-12-20 並べかえ（◯番目）は、2か所を答える共通の部品（kyotsu/sentaku.js の ktCh.rowsHtml）で出す。段＝聞かれた位置ごと（上下）・選び直せる・この問題だけのボタンは出さない（採点はパートの最後）。
    川上さん 11:46「共通部品化」・12:04「ぐるぐるは全部解いてから採点する形式だからボタンは要らない」・12:12「上下でいい」。決まりの正本＝ジョブス用/仕様書/単語教材_アプリと紙の決まり.md §9。値の形は今のまま 'i,j'（そろうまで null） */
 function __eRowsSel(st,key,cur){const a=__eMS[key]||(cur!=null?String(cur).split(',').map(Number):[]);return st.op.map((_,n)=>a[n]!=null?a[n]:-1);}
 function __eRowsH(st,key,cur,ans,hint){return `<div class="wr-opl" style="display:flex;flex-wrap:wrap;gap:4px 14px;font-size:15px;margin:4px 0 2px">${st.c.map((c,k)=>`<span>${__gCK(c,k)}</span>`).join('')}</div>`+ktCh.rowsHtml(st.op.map(o=>({tag:o+'番目',tc:'a',c:st.c,kana:true})),{sel:__eRowsSel(st,key,cur),ans:ans!=null?String(ans).split(',').map(Number):null,hint:hint!=null?String(hint).split(',').map(Number):null,label:(c,k)=>KANA[k]});}
 function __eRowsOn(root,st,key,set){const b=root&&root.querySelector('.ktr');if(!b)return;ktCh.rows(b,{onChange:S=>{__eMS[key]=S;set(S.every(k=>k>=0)?S.join(','):null);}});}
 function __eRowsRes(st,v,cv){const V=v==null?[]:String(v).split(','),A=String(st.a).split(',');return ktCh.rowsRes(st.op.map((o,n)=>({tag:o+'番目',v:(V[n]==null||+V[n]<0)?'—':__gCK(cv?cv(st.c[+V[n]]):st.c[+V[n]],+V[n]),ok:V[n]!=null&&+V[n]===+A[n]})));}
 function __eROK(st){try{if(!st||!st.op||!st.full||!Array.isArray(st.c))return '';const K='アイウエオカキクケコサシスセソ',T=String(st.full).trim().split(/\s+/),U=new Set(),R=[];
  const nm=t=>String(t).replace(/^[“"'(（]+|[.,!?;:”"')）]+$/g,'').toLowerCase(),es=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  for(let p=0;p<T.length;){let b=-1,bl=0;st.c.forEach((c,i)=>{if(U.has(i))return;const w=String(c).trim().split(/\s+/);if(w.length<=bl||p+w.length>T.length)return;for(let j=0;j<w.length;j++)if(nm(T[p+j])!==w[j].toLowerCase())return;b=i;bl=w.length;});
   if(b<0)return '';U.add(b);R.push({k:b,t:T.slice(p,p+bl).join(' ')});p+=bl;}
  const ask=st.op.map(Number),av=String(st.a).split(',').map(Number);if(ask.some((n,i)=>!R[n-1]||R[n-1].k!==av[i]))return '';
  const un=st.c.map((c,i)=>i).filter(i=>!U.has(i));
  return `<div class="ero"><div class="erow">${R.map((x,n)=>{const q=ask.includes(n+1);return `<span class="erw${q?' ask':''}"><span class="erk">${K[x.k]}</span><span class="ere">${es(x.t)}</span><span class="erp">${q?(n+1)+'番目':''}</span></span>`;}).join('')}</div>${un.length?`<div class="eru">使わない語：${un.map(i=>`<b>${K[i]} ${es(st.c[i])}</b><i>×</i>`).join(' ')}</div>`:''}</div>`;}catch(x){return '';}}
 function __eRW(st,k){let w=st&&st.w;if(k!==undefined&&Array.isArray(w)&&typeof ktWd==='function'){const v=ktWd(w,st.q);if(v.join('\n')!==w.join('\n'))return __eROK(st)+ktWdStyle+WTXT(v,k);}return __eROK(st)+WTXT(w,k);}   /* k がある＝画面・無い＝紙。画面だけ、解説の行を絵や動きに置きかえる（kyotsu/kaisetsu_kaki.js）2026-12-27 */
 function __eAV(st,v,cv){if(__skUse(st))return v==null?'未回答':'作図をかいた';if(__eO(st))return v==null?'未回答':__eE(v);if(__eM(st))return v==null?'未回答':String(v).split(',').map((i,n)=>(st.op?st.op[n]+'番目 ':'')+(+i<0?'—':__gCK(cv?cv(st.c[+i]):st.c[+i],+i))).join('<br>');return __gCK(cv?cv(st.c[v]):st.c[v],v);}
 const __eN=x=>String(x).replace(/\s+/g,' ').trim();
 const __eNeed=o=>o.tok.length-(+o.ex||0);
 /* 2026-12-21 川上さん（単語教材_アプリと紙の決まり.md §12・スタートダッシュのまとめテスト）：ord.sep===''＝文字ずつ並べる（空白でつながず、頭の字を大文字にしない＝札の字のまま）。渡さなければ今までどおり語ずつ */
 const __eL=o=>o&&o.sep==='';
 function __eS(o,ids){if(__eL(o))return ids.map(i=>o.tok[i]).join('')+(o.post||'');let w=ids.map(i=>o.tok[i]).join(' ');w=w.charAt(0).toUpperCase()+w.slice(1);const p=o.post||'';return !p?w:/^[A-Za-z]/.test(p)?w+' '+p:w+p;}
 function __eNorm(st,s){const c=x=>__eN(String(x).replace(/,/g,' '));if(c(s)===c(st.a)||(st.ord.alt||[]).some(x=>c(x)===c(s)))return st.a;return s;}
 const __eOS={};
 function __eIds(st,v){if(v==null)return [];const o=st.ord,p=o.post||'';if(__eL(o)){let s=String(v);if(p&&s.endsWith(p))s=s.slice(0,s.length-p.length);const ids=[];for(const ch of s){const k=o.tok.findIndex((t,j)=>t===ch&&!ids.includes(j));if(k<0)return [];ids.push(k);}return ids.length===__eNeed(o)?ids:[];}let s=__eN(v);if(p&&s.endsWith(p))s=s.slice(0,s.length-p.length).trim();s=__eN(s.replace(/,/g,' '));const ids=[];
  /* 2026-11-17：頭から札を当てる（長い札から・最初の語は大文字小文字を見ない・2語の札も当てる） */
  while(s.length){let best=-1,bl=0;o.tok.forEach((t,k)=>{if(ids.includes(k))return;t=__eN(String(t).replace(/,/g,' '));/* 2026-11-29 コンマ付きの札（First, など）も当てる＝答えの側はコンマを外してあるので札の側も外す */const a=ids.length?s:s.charAt(0).toLowerCase()+s.slice(1),tt=ids.length?t:t.charAt(0).toLowerCase()+t.slice(1);if((a===tt||a.startsWith(tt+' '))&&tt.length>bl){best=k;bl=tt.length;}});if(best<0)return [];ids.push(best);s=s.slice(bl).trim();}
  return ids.length===__eNeed(o)?ids:[];}
 /* 並び替えの札の画面。mode＝''（解く）｜'show'（先生のプレビューの答え）｜'note'（解き直しのノート＝使う語だけ） */
 function __eUI(st,key,v,mode){const o=st.ord,n=__eNeed(o),dis=mode==='note'||mode==='show';
  const ids=mode==='show'?__eIds(st,st.a):(__eOS[key]=__eOS[key]||__eIds(st,v));
  const H=ktNarabe.html(__eNO(o,n,ids,dis));   /* 札と枠の HTML は共通の部品（kyotsu/narabe.js）2026-12-01 番号4③ */
  if(mode==='note')return `<div class="eo"><div class="eo-bank">${H.bank}</div></div>`;
  return `<div class="eo" data-ek="${key}"><div class="eo-slots">${H.slots}</div><div class="eo-bank">${H.bank}</div>${dis?'':`<div class="eo-hint">${__eL(o)?'文字':'語'}をタップして並べる。枠の中の${__eL(o)?'文字':'語'}はタップで戻る・ドラッグで入れかえ</div>`}</div>`;}
 const __eNO=(o,n,ids,dis)=>({p:'eo',toks:o.tok,n:n,ids:ids,post:o.post||'',chipTag:'button',slTag:'span',ak:'ec',tokAttr:'et',dis:dis});
 /* 札を押したとき：__eOS[key] を変えて、全部並んだら set(key, 英文)・途中なら set(key, undefined) */
 function __eBind(ph,find,set){ph.querySelectorAll('.eo[data-ek]').forEach(box=>{const key=box.dataset.ek,st=find(key);if(!st||!st.ord)return;const o=st.ord,n=__eNeed(o);
  /* 押す・ドラッグ・枠の外へ出すは共通の部品（kyotsu/narabe.js）。変わるたびに __eOS[key] を変えて、全部並んだら set(key, 英文)・途中なら set(key, undefined) */
  ktNarabe.mount(box.querySelector('.eo-slots'),box.querySelector('.eo-bank'),Object.assign(__eNO(o,n,__eOS[key]||[],false),{onChange:ids=>{__eOS[key]=ids;set(key,ids.length===n?__eNorm(st,__eS(o,ids)):undefined);}}));});}
 /* 配点が問題ごと（章まとめテスト・TEST.wpt）のときの点。無いときは 問題の数×T.pt（今まで） */
 const __ePt=j=>{const x=TFL[j];return +(x.st.pt||x.it.pt||TEST.pt)||0;};
 function __eGot(ok,T){if(!(T||TEST).wpt)return ok*(T||TEST).pt;return TFL.reduce((s,x,j)=>s+(tans[j]===x.st.a?__ePt(j):0),0);}
 function __eJs(js,T){return (T||TEST).wpt?js.reduce((s,j)=>s+__ePt(j),0):js.length*(T||TEST).pt;}

 /* ===== ぐるぐる（2026-10-21 川上さん）：1パート＝表紙 → ポイント → ぐるぐる（7問・A1〜C2。2026-10-31 に8問から7問へ）→ 丸つけ → 解説 → 解き直し → 類題 → 旗 =====
    opt.guru＝{id, no, name, unit, catch, cover:[{q}], round:'A', pointDone:bool, onPoint(), onCover()}。1回分（TEST）ごとに開く */
 const GURU=opt.guru||null;let __gStage=GURU&&GURU.cover!==false?'cover':'';
 const __gI={cov:'<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z"/><path d="M9 13h6"/><path d="M9 17h4"/>',gg:'<path d="M9.828 9.172a4 4 0 1 0 0 5.656a10 10 0 0 0 2.172 -2.828a10 10 0 0 1 2.172 -2.828a4 4 0 1 1 0 5.656a10 10 0 0 1 -2.172 -2.828a10 10 0 0 0 -2.172 -2.828"/>'};
 function GHEAD(){if(!WD1I.gg)Object.assign(WD1I,__gI);return [{ic:'cov',t:'表紙'},{ic:'gg',t:'ぐるぐる'}];}/* ポイントのページはなくした（15:35） */
 const GREST=[{ic:'book',t:'解説'},{ic:'note',t:'解き直し'},{ic:'rep',t:'類題'}];
 /* 全体の進み具合（1本のバー）。st＝'cover'｜'point'｜'guru'。o.k・o.n＝今の段の何番目／全部 */
 function GBAR(st,o){o=o||{};const H=GHEAD(),at={cover:0,point:0,guru:1}[st];
  const nodes=H.map((x,i)=>i<at?Object.assign({},x,{cls:'done'}):i===at?Object.assign({},x,{cls:'now',t:o.n?`${x.t} <b>${Math.min((o.k||0)+(st==='point'?1:0),o.n)}/${o.n}</b>`:x.t,v:o.n?(o.k||0)/o.n:0}):Object.assign({},x)).concat(GREST.map(x=>Object.assign({},x)));
  return WD1(nodes.concat([WD1G]));}
 /* 採点後のバー（2026-11-01 採点画面を統一ルールにする）：要件定義 18:12「本物どおりあとの段まで」＝本番のテストの段（丸つけ・解説・解き直し・類題）＋最後の旗を「完了」。
    前は前に 表紙・ぐるぐる を済みで足していた（§4 11:29・14:47 の古い行）。統一の見本（gg1）に無いのでやめた */
 function GBAR2(nodes){return WD1(nodes.map(x=>/に解き直し$/.test(String(x.t||''))?Object.assign({},x,{t:'解き直し'}):x));}   /* 2026-12-21 17:27 川上さん「ア」：上の札は短く「解き直し」（社員の報告：まとめテストで札の字が重なって読めない）。まとめテストも GBAR2 を通す */
 function __gPeekBtn(){return '';}
 function __gCover(ph){const g=GURU,R=TEST.ver||'A';
  const ex=__gCvEx(g.cover);
  ph.innerHTML=`<div class="phone gcov"><div class="prog"><span class="tag X">ぐるぐる</span>　${g.unit||UTN()}${g.pointDone?__gPeekBtn():''}</div>${GBAR('cover')}`
   +`<div class="gch"><div class="gcno">(${g.no})</div><div class="gct">${g.name}</div><div class="gcc">${g.catch||''}</div></div>`
   +`<div class="gcl">${__gCvNY(g.cover)?'この回で解けるようになる入試問題':'こんな問題が解けるようになる'}</div><div class="gcxs">${ex}</div>`
   +(g.pointDone?`<button class="next gcgo" data-g="guru">ぐるぐる ${__gRD(R)} へ</button>`:`<button class="next gcgo" data-g="point">ポイントへ</button>`)+`</div>`;
  K(ph);ph.querySelector('.gcgo').onclick=()=>{__gStage='';if(g.onCover){try{g.onCover();}catch(e){}}
   if(ph.querySelector('.gcgo').dataset.g==='point'){cur={n:0,i:0,s:0,pt:0};tans=[];drawPhone();}else __gToTest();};}
 const __gRD=r=>kaiNa(r);/* 画面に出す回の名前＝A教室・A宿題…（2026-12-08 川上さん「すべて統一」。作るのは kyotsu/kyozai_shiki.js の kaiNa だけ）。中の記号は A1 のまま */

 /* どのページも上の1行＝左に「ぐるぐる A1 ｜ (1) パート名」、右上に大きく「5 / 7 正解」（11:14「点数をどこに書くのか、違うページでもそろえて」） */
 /* 結果の点数（14:47「右上は見づらい」→ 上の1行の下に、真ん中に大きく。はんこは点数の右に押す） */
 
 const __gTI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/></svg>';
 
 /* 2026-11-01 見出しの形と名前の決まり：呼び名＝単元名＋丸数字＋回（例「1次方程式① A-1」＝上の黒い札。shell2 が TEST.name に入れる）。
    GURU.hd＝{grade, unit, k（単元の中で何番目）, n（単元のパートの数）, maru（①）, main（パート名＝単元表の name の最初の「（」より前）, sub（（ ）の中。無ければ ''）}。hd が無いときは今までの「(1) パート名」 */
 function __gPN(){if(!GURU)return TEST.range||TEST.name||'';const h=GURU.hd;return h?`${h.main}`:`(${GURU.no}) ${GURU.name}`;}
 function __gPM(){const h=GURU.hd;return h?h.main:GURU.name;}
 /* 2026-12-07 始める前の画面の内訳：GURU.kubun（[[問題の数,呼び名],…]＝今回のパートより前の区分）があればその数で出す。無ければ今までどおり「復習 3問」 */
 function __gKb(){const kb=GURU.kubun;if(Array.isArray(kb)&&kb.length){let n=0;const a=kb.map(x=>{n+=+x[0];return x[1]+' '+(+x[0])+'問';});return a.join('・')+'・'+__gPM()+' '+(TFL.length-n)+'問';}return (GURU.hd&&GURU.hd.unit==='小学校の総復習'?'基礎計算':'復習')+' 3問・'+__gPM()+' '+(TFL.length-3)+'問';}
 function __gCvHd(){const h=GURU.hd;if(!h)return __gHd(TEST.name,null,TFL.length);
  const dots=Array.from({length:h.n},(_,i)=>`<span class="${i+1===h.k?'on':''}">${i+1}</span>`).join('');
  return `<div class="gcvh"><div class="gcvk">${h.grade}${GURU.en?'英語':(h.sjn||'数学')}　ぐるぐる${h.pno?`　${h.n?'':'入試 '}<b>${h.pno}</b>`:''}</div><div class="gcvt">${h.n?`${h.unit}${h.n>1?`<span class="gdots gdi" aria-label="${h.unit}の${h.k}番目のパート（全${h.n}パート）">${dots}</span>`:''}`:`${h.unit} ${h.maru}`}</div><div class="gcvs">${h.main}${h.sub?`<small>${h.sub}</small>`:''}</div>`
   +(__gCvNY(GURU.examples)?'<div class="gnyb">神奈川県 公立高校入試に出た形</div>':'')
   +(h.n?'':(h.aft?`<div class="gcvk" style="margin-top:6px">${h.aft} が終わったら挑戦</div>`:''))  /* 2026-11-01 入試パターン（hd.n＝0）：丸の列の代わりに「○○ のあと」 */
   +`<div class="gcvr"><span class="gcvrd">${__gRD(TEST.ver||'A1')}</span><span class="gcvrt">${TFL.length}問・${TEST.min||10}分</span></div></div>`;}
 function __gHd(lab,sc,n,pre){return `<div class="ghd"><div class="ghl"><span class="tag X">${lab}</span><span class="ghn">${__gPN()}</span></div>${sc!=null?`<div class="ghs">${pre?`<small class="ghp">${pre}</small>`:''}<b>${sc}</b><span> / ${n}</span><small>正解</small></div>`:''}</div>`;}
 /* 2026-12-23 11:06 川上さん「いいね」：グラフを選ぶ問題で、6つのグラフを1つの座標にまとめた図（st.g1＝guru/gg_load.js の ggG1_ が作る）。選ぶのは記号だけのボタン。正解・記録・解説は今までの c と a のまま */
 const __gCV=c=>/<svg/.test(String(c))?`<span class="gsv">${c}</span>`:c;
 
 
 /* 解説のページ＝先生を呼ぶ所（11:14「1回目解いたら先生に見せようと言ってほしい。先生が1つの画面で、何問中何問正解か・どこをまちがえたか・解説を一緒に追う」）。7問全部を問題文つきで */
 
 /* ×の問題のそばに、その型のポイントのカード（12:01 ポイントの減らし方 A。「このパートの前に」のカードもここで出る） */
 
 /* 基本のこと（14:47「解説で省いている基本的な用語や補足を、キャラかアイコンを押すと吹き出しで」）。型ごと。見たい人だけ・先生の説明の資料 */
 const __gMS='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="23" r="13" fill="#fff" stroke="#1f2937" stroke-width="2"/><circle cx="15.5" cy="22" r="1.8" fill="#1f2937"/><circle cx="24.5" cy="22" r="1.8" fill="#1f2937"/><path d="M15.5 27.5q4.5 3.5 9 0" fill="none" stroke="#1f2937" stroke-width="1.8" stroke-linecap="round"/><path d="M8 11l12-5 12 5-12 5z" fill="#1f2937"/><path d="M29 12v6" stroke="#1f2937" stroke-width="1.6"/><circle cx="29" cy="19" r="1.4" fill="#1f2937"/></svg>';
 function __gKiso(ty){return '';}
 /* 言葉の意味（14:59 川上さん「英検の語句をタップして和訳を見るのと同じに」）。問題文と解説の中の言葉に薄い灰色の下地。押すとその場に吹き出し（中身はずれない）。初めて見た日に1回だけ案内 */
 let __gTkPop=null,__gTkOn=null;
 function __gTkClose(){if(__gTkPop){__gTkPop.remove();__gTkPop=null;}if(__gTkOn){__gTkOn.classList.remove('on');__gTkOn=null;}}
 function __gTkWrap(root){const D=GURU.kiso||{};const W=Object.keys(D).sort((a,b)=>b.length-a.length);if(!W.length)return;
  root.querySelectorAll('.gtr,.rdr,.wr-q').forEach(row=>{const used={};row.querySelectorAll('.trw,.rdd').forEach(el=>{
   const tw=__realDoc.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('.katex,.gtk,button,summary .rdv')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});const T=[];let t;while((t=tw.nextNode()))T.push(t);
   const inM=(v,k)=>{const h=v.slice(0,k);return (h.split('\\(').length-h.split('\\)').length)>0;};
   T.forEach(n=>{let v=n.nodeValue;for(const w of W){if(used[w])continue;const inL=(v,k)=>W.some(L=>L.length>w.length&&L.includes(w)&&(()=>{let o=L.indexOf(w);while(o>=0){if(v.slice(k-o,k-o+L.length)===L)return true;o=L.indexOf(w,o+1);}return false;})());let k=v.indexOf(w);while(k>=0&&(inM(v,k)||inL(v,k)))k=v.indexOf(w,k+1);if(k<0)continue;
     const a=__realDoc.createTextNode(v.slice(0,k)),sp=__realDoc.createElement('span'),b=__realDoc.createTextNode(v.slice(k+w.length));sp.className='gtk';sp.dataset.w=w;sp.innerHTML='<span class="gtkw"></span>';sp.lastChild.textContent=w;
     const par=n.parentNode;par.insertBefore(a,n);par.insertBefore(sp,n);par.insertBefore(b,n);par.removeChild(n);used[w]=1;n=b;v=b.nodeValue;}});});});}
 /* 言葉の印は青い点線だけ（2026-12-27 11:30 川上さん「EB いいね」。前はニコちゃんマーク＝10-21 16:01）。押すと説明が出るのは同じ */
 function __gTkOpen(el,ph){__gTkClose();const w=el.dataset.w,d=(GURU.kiso||{})[w];if(!d)return;const o=typeof d==='string'?{q:w,t:d}:d;
  const P=el.closest('.phone')||ph,box=el.closest('.gtr,.rdr,.wr-q,.tstep')||P;const pr=P.getBoundingClientRect(),br=box.getBoundingClientRect(),r=el.getBoundingClientRect();
  const p=__realDoc.createElement('div');p.className='gtk-pop';
  p.innerHTML=`<div class="gtk-bub"><div class="gtk-q">${o.q||w}</div><div class="gtk-in"><div class="gtk-t">${o.t}</div>${o.fig?`<div class="gtk-fig">${o.fig}</div>`:''}</div></div><button type="button" class="gtk-x" aria-label="閉じる">×</button>`;
  /* 右があいていれば、言葉の右に出す（16:23「重ならない右のスペースに出せない？」）。せまいとき（スマホ）は下に出す */
  const boxR=br.right-pr.left-6,sideL=r.right-pr.left+14,sideW=Math.min(440,boxR-sideL);
  if(sideW>=300){p.classList.add('gside');p.style.left=sideL+'px';p.style.width=sideW+'px';P.appendChild(p);K(p);
   const h2=p.getBoundingClientRect().height;let top=r.top-pr.top+r.height/2-30;const vh=window.innerHeight;const absBottom=r.top+r.height/2-30+h2;if(absBottom>vh-8)top-=absBottom-(vh-8);if(top+pr.top<8)top=8-pr.top;
   p.style.top=top+'px';p.style.setProperty('--ay',Math.max(14,Math.min(h2-24,r.top-pr.top+r.height/2-top-7))+'px');}
  else{const left=Math.max(4,br.left-pr.left+4),width=Math.min(br.width-8,pr.width-left-4);p.style.left=left+'px';p.style.width=width+'px';p.style.top=(r.bottom-pr.top+10)+'px';
  p.style.setProperty('--ax',Math.max(14,Math.min(width-28,r.left+r.width/2-pr.left-left-7))+'px');P.appendChild(p);K(p);
  const h2=p.getBoundingClientRect().height,vh=window.innerHeight;if(r.bottom+10+h2>vh-8&&r.top-h2-10>8){p.style.top=(r.top-pr.top-h2-10)+'px';p.classList.add('up');}}
  p.querySelector('.gtk-x').onclick=e=>{e.stopPropagation();__gTkClose();};el.classList.add('on');__gTkPop=p;__gTkOn=el;}
 function __gTkBind(ph){__gTkWrap(ph);ktWdGo(ph);
  if(!ph.__gtkb){ph.__gtkb=1;ph.addEventListener('click',e=>{const t=e.target;if(t.closest('.gtk-pop'))return;const c=t.closest('.gtk');
   if(c){e.stopPropagation();e.preventDefault();if(c===__gTkOn){__gTkClose();return;}__gTkOpen(c,ph);return;}if(__gTkPop)__gTkClose();},true);}
  __gTkCoach(ph);}
 /* 案内：その日はじめて言葉が見えたときに1回（英検の「分からない英語は押すと意味」と同じ）。解説を開いたときにも見る */
 function __gTkCoach(ph){if(!ph.__gtkc){ph.__gtkc=1;ph.addEventListener('click',e=>{if(e.target.closest('.trh,.rdr summary,.wr-hid'))setTimeout(()=>__gTkCoach(ph),450);});}
  const g=[...ph.querySelectorAll('.gtk')].find(x=>x.getBoundingClientRect().width>0&&(!x.checkVisibility||x.checkVisibility({checkVisibilityCSS:true}))&&!x.closest('.wr-hid:not(.peel)')&&!x.closest('details:not([open])'));if(!g)return;let used='';try{used=localStorage.getItem(__tkK())||'';}catch(e){}
  if(used||ph.querySelector('.gtk-coach'))return;
  const P=g.closest('.phone')||ph,pr=P.getBoundingClientRect(),r=g.getBoundingClientRect();const c=__realDoc.createElement('div');c.className='gtk-coach';
  c.innerHTML='<b>青い点線の言葉</b>を押すと、説明が出る';c.style.top=(r.bottom-pr.top+8)+'px';P.appendChild(c);const cw=c.offsetWidth||220,lf=Math.max(8,Math.min(pr.width-cw-8,r.left-pr.left-10));c.style.left=lf+'px';
  c.style.setProperty('--ax',Math.max(10,Math.min(cw-22,r.left-pr.left+Math.min(r.width,40)/2-lf-6))+'px');
  const kill=()=>{try{c.remove();}catch(e){}};ph.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.gtk')){try{localStorage.setItem(__tkK(),'1');}catch(x){}kill();}},true);setTimeout(kill,15000);}
 /* 進み具合のバーを押すと、その段を見返せる（14:47「再入力ではなく見返す用」）。済んだ段と今の段だけ */
 function __gBarNav(ph,L,at,go){const ws=[...ph.querySelectorAll('.sbar .sb-s')];const cur=(()=>{const i=L.findIndex(x=>!x.done&&!x.opt);return i<0?L.length:i;})();
  const lock=false; /* 17:20 に解き直し中は戻れなくしたが、17:37「解き直しは自己管理なので、やっぱり戻る制限なしで、解説に戻ってもよい」で戻した */
  ws.forEach((n,i)=>{let f=null;
   const H=0;/* 2026-11-01 バーの前の 表紙・ぐるぐる をやめた */
   if(i>=H&&i<H+L.length){const k=i-H;if(k<=cur&&k!==at&&!(lock&&k<nt))f=()=>go(k);}
   else if(i===H+L.length&&cur>=L.length&&at!==L.length)f=()=>go(L.length);
   if(f){n.classList.add('gnav');n.onclick=f;}});}
 function __gRNav(ph){if(__gN)return;const ws=[...ph.querySelectorAll('.sbar .sb-s')];const L=tSteps(TSUM());const MAP={'丸つけ':'mark','解説':'read','解き直し':'note','ノートに解き直し':'note'};
  ws.forEach((n,i)=>{let f=null;const t=__bare(n.querySelector('.sb-n')||n).replace(/^\d+\s*/,'');
   {const k=MAP[t];const j=k?L.findIndex(x=>x.k===k):-1;if(j>=0)f=()=>{__gR=null;TSTEP=j;drawPhone();};}
   if(f){n.classList.add('gnav');n.onclick=f;}});}
 
 /* ===== 2026-11-01 採点画面を統一ルールにする（川上さん 19:48。正＝要件定義書_パートのあとの先生チェック §2・決まり §4 の 2026-10-31 01:24）=====
    本番の ws_app の wr- の形（__wrTHead・__wrTeach・__wrTList・__wrTBind・wresHtml）をそのまま使う。ぐるぐるで変えた所：
    ・上のカード＝点数は「n / 7 問 正解」（合格なし・何問中何問＝wresHtml と同じ形）。札＝呼び名（1次関数① A-1）＋パート名。はんこ＝完了したら緑「完了」、1回目で全問正解なら金「全問正解」
    ・先生に見せよう＝本番の wr-teach に「ノートも見せる」の行（決まり §4 17:18。類題は「右側に解き直し」も）
    ・×のシール＝「タップして解説を読む」。はがした解説は戻せない（要件定義 18:13）。全部はがすまで下のボタンは「まちがえた問題を確かめよう（あと n 問）」（押すとまだの問題まで動く・18:11）、全部はがすと「解き直しへ」（類題は「つぎへ」） */
 function __gWrCard(lb,ok,n,st,pop,sub){   /* 2026-12-01 番号5：結果のカードは kyotsu/kekka.js の ktKc.card（本体の終わりの画面と同じ） */
  return `<div class="wres wr-in">${ktKc.card({lb,pt:__gPN(),sub,stamp:st?ktKc.stamp(st[0],st[1],pop?'pop'+(ok===n?' gpf':''):''):'',score:ktKc.score(ok,n),state:ok===n?'全問正解！おめでとう':(st?'この回、終わり！':ok*7>=n*5?'あと少しで全問正解':ok*2>=n?'半分以上できた':'解説で確かめよう'),cm:ok!==n,foot:(st&&pop)?`<div class="dfx-ring go" style="animation-delay:${ok===n?'1.25s':'.45s'};border-color:${ok===n?'#d4a017'/*iro:演出*/:'var(--hk-g)'}"></div>`:''})}</div>`;}
 function __gWrTeach(nw,fix){const en=(GURU?GURU.en:__EN);return `<div class="wres wr-in">${window.ktGyo.teach({tt:(!en||fix)?'先生に見せよう（ノートも）':'',ts:'',cnt:'',extra:en?(fix?'<span class="gtck"><i>右側に解き直し</i></span>':''):`<span class="gtck"><i>＝が縦にそろっている</i><i>途中式が1行ずつ</i><i>分数が2行</i>${fix?'<i>右側に解き直し</i>':''}</span>`})}</div>`;}   /* 2026-12-15 川上さん Z（AD イ・AK ア）：先生に見せようは「先生に見せよう（ノートも）」とノートの3点の1行だけ。「先生を呼んで…」「この下に まちがえた問題 ●問」（すぐ下の見出しと同じ）は出さない。nw は呼ぶ側との形をそろえるため残す */
 const __gSTK=()=>__WR_STK.replace('タップしてはがす','タップして解説を読む');
 const __gLeftT=n=>`まちがえた問題を確かめよう（あと ${n} 問）`;
 function __gReadCard(R,no){const wr=R.wr,sn=wr.filter(j=>TSEEN[j]).length,left=wr.length-sn;
  if(!wr.length)return __gWrTeach(0,false)+`<div class="tstep tcur">${__wrTList()}<button class="next tsgo" data-go="read">つぎへ</button></div>`;
  return __gWrTeach(wr.length,false)
   +`<div class="tstep tcur"><div class="tsh"><span class="tsno">${no}</span>まちがえた問題 ${wr.length}問<span class="tsc">${sn} / ${wr.length} 見た</span></div><div class="tsd">シールをはがして解説を読もう</div>${__wrTList()}`
   +`<button type="button" class="next tsgo gwnx${left?' left':''}" data-go="read">${left?__gLeftT(left):'解き直しへ'}</button></div>`;}
 /* 下のボタン：シールが残っているあいだは、まだはがしていない問題まで動く。全部はがすと本来の「次へ」（drawTRes の .tsgo） */
 function __gWrLeft(ph){return [...ph.querySelectorAll('.wr-q[data-j]')].filter(q=>!TSEEN[+q.dataset.j]);}
 function __gWrUpd(ph){const b=ph.querySelector('.gwnx');if(!b)return;const n=__gWrLeft(ph).length;b.textContent=n?__gLeftT(n):(GURU?'解き直しへ':'つぎへ');b.classList.toggle('left',!!n);}
 function __gWrNav(ph){const b=ph.querySelector('.gwnx');if(!b)return;const f=b.onclick;
  b.onclick=e=>{const L=__gWrLeft(ph);if(L.length){try{L[0].scrollIntoView({behavior:'smooth',block:'center'});}catch(x){}__gWrTip(L[0],L.length);return;}if(f)f.call(b,e);};}
 /* 2026-12-11 18:34 川上さん「あ」（質問C ア・修正メモ箱 2xgd「シールをはがさないと解き直しに進めない理由が分からない」）：シールが残っているのに下のボタンを押したら、
    動いた先のシールのすぐ下に「解説を読むと、解き直しに進める（あと n 問）」を 2 秒出し、シールを 2 回だけ光らせる。見本＝モック\20261211_シールの案内\ */
 function __gWrTip(q,n){try{const st=q.querySelector('.wr-stk'),hd=st&&st.parentElement;if(!hd)return;  ktMada.go(q,st,GURU?`解説を読むと、解き直しに進める（あと ${n} 問）`:`解説を読むと、つぎへ進める（あと ${n} 問）`,hd);}catch(x){}}   /* 2026-12-21 23:33 案内と光らせるのは共通の部品 kyotsu/mada.js（単語テストも同じ） */
 /* 解き直し（11:14「元の画面の間違えたやつだけを集めた画面に。後ろから先生が見ても解き直しの画面と分かるように」） */
 /* 2026-12-09 17:46 川上さん「イ　解答用紙ありが前提のものに関しては、解答用紙の裏を使うことをどこかに案内で出してください。解き直しパートの冒頭と類題パートの冒頭」（修正メモ箱 n86n・x798・t309）。紙で解いた（S.paper）まとめテスト・章まとめ（opt.guru なし）だけ。アプリだけで解いたときは今までどおりノート（12-10 02:08 川上さん「Aア」） */
 function __gNoteCard(R){const wr=R.wr,G=[],PB=!GURU&&!!TSR().paper;wr.forEach(j=>{const b=TFL[j].b;let g=G.find(x=>x.b===b);if(!g){g={b,js:[]};G.push(g);}g.js.push(j);});
  const body=G.map(g=>{const b=TEST.blocks[g.b],x0=TFL[g.js[0]];const q=`<div class="q">${DN(b.num)}${b.grp?b.head:x0.it.q}</div>`;
   const subs=g.js.map(j=>{const x=TFL[j],st=x.st;const sq=b.ren?`${SN(x.k)}${STRIP(st.s)}`:b.grp?`${SNB(b,x.k)}${x.it.q}`:(x.it.ins||TEST.ins||'');
    return `<div class="tsq">${sq?`<div class="stepq">${sq}</div>`:''}${__skUse(st)?`<div class="gnchh">手順を確かめながら、もう一度かこう</div>${__skH('g','n'+j)}`:__eO(st)?__eUI(st,'n'+j,undefined,'note'):`<div class="gnchh">選択肢：自分の答えがあるか確かめる</div>${st.g1?__g1h(st):`<div class="gnch">${st.c.map((c,k)=>`<span>${__gCK(c,k)}</span>`).join('')}</div>`}`}</div>`;}).join('');
   return `<div class="gnb">${q}${subs}</div>`;}).join('');
  return `<div class="gnote-h kg-host">${window.ktGyo.kaku()}<b>解き直し</b><small>まちがえた ${wr.length}問を、解説を閉じて、${PB?'ノート（または問題用紙の最後の欄）':'ノート'}にもう一度解こう。</small>${PB?'<div class="gnfx"><b>ノート（または問題用紙の<span class="gnR">最後の欄</span>）に解き直す</b></div>':''}${GURU&&GURU.noteSvg?`<div class="gnfx"><b>始める前にあけておいた、ノートの<span class="gnR">右側</span>に解き直す</b><span>左の自分の式は消さない。どこでまちがえたか、ポイントを赤で書く。</span><div class="gnfs" role="img" aria-label="見本：左の×の問題を、右側に解き直したノート">${GURU.noteSvg.fix}</div></div>`:""}</div><div class="gnote">${body}</div><button class="next tsgo" data-go="note" data-skk="${wr.filter(j=>__skUse(TFL[j].st)).map(j=>'n'+j).join(',')}">${PB?'解き直した':'ノートに解き直した'}</button>`;}
 /* 見直しのしかた（11:14。ぐるぐる・章まとめ・類題の見直しの画面）。2026-12-15 川上さん Z（「見直しのところとか簡潔になったのは良い」）：数学は短い2行。英語も 2026-12-16 18:27 川上さん「D OK」で短い2行（並び替えの1行は外した） */
 const __gMinao=__EN?`<div class="tvg"><b>見直しのしかた</b><ol><li>問題の番号と答えがずれていないか見る</li><li>自信のない問題は、英文をもう一度読む（聞く）</li></ol></div>`:`<div class="tvg"><b>見直しのしかた</b><ol><li>問題の番号と答えがずれていないか見る</li><li>自信のない問題は、ノートで計算し直す</li></ol></div>`;
 /* 表紙の前回の結果（右上の小さい点数＋1行） */
 function __gPrev(){const S=(TSTATE&&TSTATE.got!=null)?TSTATE:null;if(!S)return null;const L=__entSteps(S),dn=L.every(x=>x[1]);return {S,dn,dt:__entDate(S.at),n:Math.round(S.got/TEST.pt)};}

 /* 表紙の例題（2026-12-02 から kyotsu/hyoshi.js に1つ。紙の表紙＝guru/gg_paper.js も同じものを使う） */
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
 const __gCvNY=ktHsNY,__gCvEx=c=>ktHsEx(c,TEST.ver||'A1');
 function __gPvCov(){const g=GURU,ex=__gCvEx(g.examples);return `<div class="gpvcov"><div class="gcc">${g.catch||''}</div>`+(ex?`<div class="gcl">${__gCvNY(g.examples)?'この回で解けるようになる入試問題':'こんな問題が解けるようになる'}</div><div class="gcxs">${ex}</div>`:'')+'</div>';}   /* 2026-11-25 Hア：プレビューの開始画面に出す表紙の中身 */
 function __gEntHead(){const g=GURU,R=TEST.ver||'A1',P=__gPrev();
  const ex=__gCvEx(g.examples);
  return __gCvHd()
   +(P?`<div class="gprev"><span class="gpvl">前回 ${P.dt}</span><b class="gpvs">${P.n} / ${TFL.length}<small> 正解</small></b><span class="ent-tag ${P.dn?'ok':'fx'}">${P.dn?'完了':'直しの途中'}</span>${P.dn?'<button type="button" class="next sub" data-e="read">前回の解説を見る</button>':''}</div>${P.dn?'':'<button type="button" class="ent-big gcont" data-e="cont" style="margin:2px 0 14px">前回の続きから</button>'}`:'')
   +`<div class="gcc">${g.catch||''}</div>`
   +(ex?`<div class="gcl">${__gCvNY(g.examples)?'この回で解けるようになる入試問題':'こんな問題が解けるようになる'}</div><div class="gcxs">${ex}</div>`:'')
   +(GURU.en&&GURU.en.meta?`<div class="gmeta">${GURU.en.meta}</div>`:`<div class="gmeta">ノートと鉛筆を用意しよう。</div>`)
   +(g.onPoint?`<button type="button" class="gpt">ポイントを見る<small>問題を解く前に、使う言葉と考え方を確かめる</small></button>`:'');}
 function __gToTest(){cur={n:NAV.length-1,i:0,s:0,pt:0};tans=[];TSEEN={};TSTEP=null;try{__entPass=false;}catch(e){}drawPhone();}
 /* 次の回（終わったあとの［次へ進む］の行き先）。まだ完了していないときは無い */
 function __gNext(){if(!(LIVE()&&TSTATE&&tDone(TSTATE)))return null;const q=(GURU&&GURU.nextOf)?GURU.nextOf(TEST.ver||'A1'):undefined;if(q===undefined){const nx=NEXTV(TEST.ver||'A1');return {t:`ぐるぐる ${__gRD(nx)}`,r:nx};}return q?{t:q.lab,r:`${q.id}|${q.r}`}:null;}
 function __gPass(got){const d=LIVE()&&TSTATE?tDone(TSTATE):false;const nx=NEXTV(TEST.ver||'A1'),n=Math.round(got/TEST.pt),N=TFL.length,same=/1$/.test(TEST.ver||'');
  /* 合格・クリアは置かない（2026-10-21 02:27 川上さん「合格とかは別にいらん。何問中何問」）。最後まで行ったら完了 */
  /* 完了のスタンプは、合格のはんこと同じ右上（drawTRes の .hanko。2026-10-21 10:39 川上さん「合格スタンプってどこに押されてた？」） */
  const _q=(GURU&&GURU.nextOf)?GURU.nextOf(TEST.ver||'A1'):undefined;const _qt=same?`${__gRD(String(TEST.ver||'A1').replace(/1$/,'2'))}は、${__gRD(TEST.ver||'A1')}と同じ型の問題。`   /* 2026-12-08 15:26 川上さん「Hア」 */:(_q?`次の ${_q.lab} は、ちがう型の問題（もっと練習）。`:'');
  const h=d?(_q===undefined?`<div class="tsd">${same?`${__gRD(nx)}は、${__gRD(TEST.ver||'A1')}と同じ型の問題。`:`次の ${__gRD(nx)} は、ちがう型の問題（もっと練習）。`}</div>`:(_qt?`<div class="tsd">${_qt}</div>`:''))
   :`<div class="passn">解説・ノートに解き直し・類題が終わると完了。</div>`;
  return `<div class="tpass gpz">${h}</div>`;}

 /* ===== 類題（ぐるぐる・2026-10-21 03:47 川上さん「類題もテストっぽく。採点の画面で何問中何問。先生が見られるように」）=====
    ×だった型ごとに1問（GURU.rui[型][k]・A1/B1/C1 は k=0、A2/B2/C2 は k=1、もう1問は k=2）。全部答えてから採点。×の型は解説のあと同じ型からもう1問（1回まで）。
    途中は端末に残す（TKEY+'_gr'）。閉じても［続きから］で戻る */
 /* 2026-12-25 opt.note＝{lab, list:[{ty,k}], sig, score(結果), end()}：間違いノート。類題の画面だけを使う（解く→採点して解説→終わり。もう1問・解き直し・記録の送信はなし）。結果の1つずつに li（list の何番目か）を付けて score に渡す */
 const __gN=opt.note||null;
 let __gR=null;const __gRK=()=>TKEY+'_gr';
 function __gRLoad(){try{return JSON.parse(localStorage.getItem(__gRK())||'null');}catch(e){return null;}}
 function __gRSave(){try{localStorage.setItem(__gRK(),JSON.stringify(__gR));}catch(e){}}
 const __gTyOf=j=>{const x=TFL[j];return x.st.ty||x.it.ty||'';};
 const __gRuiMT={};   /* 2026-12-01 番号5 質問BS ア：まとめテスト（GURU なし）も類題はこの作り。型＝大問の id（BACK）・k＝問題の指紋 H32(q)。在庫＝POOLOF(大問) */
 const __gRui=(ty,k)=>{if(GURU){const L=(GURU.rui&&GURU.rui[ty])||[];return L.length?L[k%L.length]:null;}
  const key=ty+'|'+k;if(__gRuiMT[key])return __gRuiMT[key];const it=POOLOF(ty).find(x=>H32(x.q)===k);if(!it)return null;
  const o=it.steps.length>1?{ren:true,q:it.q,steps:it.steps.map(st=>Object.assign({},st,{s:STRIP(st.s)})),_it:it}:Object.assign({},it.steps[0],{q:it.q,s:STRIP(it.steps[0].s),_it:it});return (__gRuiMT[key]=o);};
 function __gPlan(){return TFL.map((x,j)=>tans[j]===x.st.a?-1:j).filter(j=>j>=0).map(j=>({id:__gTyOf(j),it:{q:'',steps:[0]}}));}
 function __gFlat(list){const o=[];list.forEach((x,li)=>{const it=__gRui(x.ty,x.k);if(!it)return;if(it.ren)it.steps.forEach((st,si)=>o.push({ty:x.ty,k:x.k,li,si,q:it.q,s:st.s,c:st.c,g1:st.g1,a:st.a,w:st.w,gh:it.gh,ord:st.ord,m2:st.m2,op:st.op,full:st.full,_it:it._it,sk:st.sk}));else o.push({ty:x.ty,k:x.k,li,si:0,q:it.q,s:GURU?'':(it.s||''),c:it.c,g1:it.g1,a:it.a,w:it.w,gh:it.gh,ord:it.ord,m2:it.m2,op:it.op,full:it.full,_it:it._it,sk:it.sk});});return __gKeep(o);}
 /* 2026-12-22 修正メモ箱 30fw「⑪ C宿題の類題：問10 の本文を見ると問9 の答えが分かる」：類題は小問ごとに1問ずつ並ぶので、同じ英文の続きの問題では、前の問題の穴（（A）（B））が埋まった英文が出ていた。
    前の問題に穴のある文があり、あとの問題に同じ文が埋まって出ていて、ほかに同じ文が2つ以上ある（＝同じ英文）ときは、あとの問題でもその文を穴のままにする。データは直さない（1問だけ出るときは埋まった英文のまま） */
 function __gKeep(o){try{const SP=/(<br\s*\/?>|<\/?(?:div|p|li|tr|td|table|tbody)\b[^>]*>)/i,T=t=>String(t).replace(/<[^>]+>/g,'').replace(/[\s　]+/g,' ').trim(),HO=/（ ?[A-D] ?）/;
  const L=o.map(x=>/[a-z]{3}/i.test(T(x.q||''))?String(x.q).split(SP).map(h=>({h,t:T(h)})):null);
  L.forEach((B,j)=>{if(!B)return;let ch=0;for(let i=0;i<j;i++){const A=L[i];if(!A||o[i].q===o[j].q)continue;const H=A.filter(l=>HO.test(l.t));if(!H.length)continue;
    if(A.filter(l=>/[a-z]{3}/i.test(l.t)&&!HO.test(l.t)&&B.some(m=>m.t===l.t)).length<2)continue;
    H.forEach(l=>{const re=new RegExp('^'+l.t.split(/ ?（ ?[A-D] ?） ?/).map(z=>z.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join(" ?[A-Za-z'’ ]+? ?")+'$');const m=B.find(q=>!HO.test(q.t)&&re.test(q.t));if(m){m.h=l.h;m.t=l.t;ch=1;}});}
   if(ch)o[j]=Object.assign({},o[j],{q:B.map(l=>l.h).join('')});});}catch(e){}return o;}
 function __gRedoStart(){const S=TSR();let g=__gRLoad();
  if(!g||g.at!==S.at){const k0=/2$/.test(TEST.ver||'')?1:0;g={at:S.at,round:1,ph:'solve',i:0,list:REDO_PLAN.map(x=>({ty:x.id,k:GURU?k0:H32(x.it.q)})),ans:[],res:[],list2:null,ans2:[],res2:[]};}
  __gR=g;__gRSave();drawPhone();}
 /* もう1問の並び：ぐるぐる＝×の問題ごとに k=2。まとめテスト＝×の大問ごとに1問（前の drawRedo と同じ選び方＝在庫のうち、まだ出していない1問だけの問題・1つの大問に1回まで） */
 function __gRList2(wr){if(GURU)return wr.map(r=>({ty:r.ty,k:2}));const used=new Set(__gR.list.map(x=>x.k)),seen={},o=[];
  wr.forEach(r=>{if(seen[r.ty])return;seen[r.ty]=1;const pool=POOLOF(r.ty).filter(it=>!used.has(H32(it.q))&&it.steps.length===1);if(!pool.length)return;const it=pool[H32(r.ty+used.size)%pool.length];used.add(H32(it.q));o.push({ty:r.ty,k:H32(it.q)});});return o;}
 /* 記録の形：ぐるぐる＝{ty,k,o,p,r,w}（今のまま）。まとめテスト＝{id,h,k,o,p}（前の drawRedo と同じ＝GAS の ekMtRedoResClean_・ekmt_rui_log がこの形で受け取る。k＝何問目の小問） */
 function __gRRec(res){return GURU?res.map(r=>{const o=Object.assign({},r);delete o.si;return o;}):res.map(r=>({id:r.ty,h:r.k,k:r.si||0,o:r.o,p:r.p==null?0:r.p}));}
 const __gTn=ty=>GURU?((GURU.types&&GURU.types[ty])||''):((BACK(ty)||{}).name||'');
 function __gRBar(cur,n,two){if(__gN)return GBAR2([{cls:'now',ic:'rep',t:`${__gN.lab}${n?` <b>${cur}/${n}</b>`:''}`,v:n?(cur-1)/n:0},WD1G]);const S=TSR();const L=[];if(S.paper)L.push({cls:'done',ic:'pen',t:'丸つけ'});L.push({cls:'done',ic:'book',t:'解説'},{cls:'done',ic:'note',t:GURU?'解き直し':'ノートに解き直し'});if(two)L.push({cls:'done',ic:'rep',t:'類題'});L.push({cls:'now',ic:'rep',t:`${two?'もう1問':'類題'}${n?` <b>${cur}/${n}</b>`:''}`,v:n?(cur-1)/n:0});return (GURU?GBAR2:WD1)(L.concat([WD1G]));}
 /* 類題は［採点する］を押した時に記録へ入れて送る（2026-12-23 22:42 川上さん「次へじゃないとダメ？一覧に戻るとかでもダメなの？」。前は最後の［つぎへ］まで進まないと、解いた端末の中にしか無かった）。終わった印（redo）は今までどおり［つぎへ］で付く。gg_rui_log は GAS が同じ問題を2回書かない（ggRuiLog_） */
 function __gRSend(g){const S=TSR();S.redo_res=__gRRec(g.res.concat(g.res2||[]));if(LIVE()&&TSTATE)tSave();}
 /* この回の類題がこの端末でどこまで進んでいるか（ボタンの字） */
 function __gRMid(){const g=__gRLoad(),S=TSR();if(!g||g.at!==S.at||g.done)return '';if(g.ph==='res')return '類題の結果の続きから';const two=g.round===2,A=((two?g.ans2:g.ans)||[]).filter(x=>x!=null).length;return (A||two)?`${two?'もう1問':'類題'}の続きから`:'';}
 function __gRDraw(ph){const g=__gR,two=g.round===2,L=__gFlat(two?g.list2:g.list),A=two?g.ans2:g.ans,n=L.length,LB=__gN?__gN.lab:`類題 ${TEST.name.replace('ぐるぐる ','')}${two?'（もう1問）':''}`;
  const head=__gHd(LB,null,L.length);
  if(g.ph==='solve'){if(g.i>n)g.i=n;
   const strip=`<div class="tstrip">${L.map((x,i)=>`<button type="button" data-g="${i}" class="${g.i===i?'on ':''}${A[i]!=null?'done':''}">${i+1}</button>`).join('')}<button type="button" data-g="${n}" class="rv ${g.i===n?'on':''}">${__RV_LAB}</button></div>`;
   if(g.i===n){const un=L.map((x,i)=>A[i]==null?i:-1).filter(i=>i>=0);
    ph.innerHTML=`<div class="phone">${head}${__gRBar(n,n,two)}${strip}<div class="tvh">見直し${un.length?`<span class="tvu">未回答 ${un.length}問</span>`:'<span class="tvok">全部答えた</span>'}</div>${__gMinao}<div class="tvl">${L.map((x,i)=>`<button type="button" class="tvr ${A[i]==null?'un':''}" data-g="${i}"><span class="dn">${i+1}</span><span class="tva">${A[i]==null?'未回答':(x.g1?KANA[A[i]]:__eAV(x,A[i]))}</span></button>`).join('')}</div><button class="next gsub" ${un.length?'disabled':''}>採点する</button>${un.length?'<div class="tsneed">全部答えると採点できる</div>':''}</div>`;}
   else{const x=L[g.i];
    ph.innerHTML=`<div class="phone">${head}${__gRBar(g.i+1,n,two)}${strip}<div class="q"><div class="gqh"><span class="dn">${g.i+1}</span><span class="gqht">${x.gh||''}</span></div>${x.q}${x.s?`<div class="stepq">${x.s}</div>`:''}</div><div class="tsd">${__gTn(x.ty)}</div>${__skUse(x)?__skH('z','r'+g.round+'_'+g.i):__eO(x)?__eUI(x,'r'+g.round+'_'+g.i,A[g.i],''):(__eM(x)&&x.op)?__eRowsH(x,'r'+g.round+'_'+g.i,A[g.i],null):__g1h(x)+(x.g1?'<div class="g1b">':'')+ktCh.html(__g1c(x),{cls:k=>__eIs(x,__eM(x)&&__eMS['r'+g.round+'_'+g.i]?__eMS['r'+g.round+'_'+g.i].join(','):A[g.i],k)?'sel':'',attr:k=>__eOpA(x,__eM(x)&&__eMS['r'+g.round+'_'+g.i]?__eMS['r'+g.round+'_'+g.i].join(','):A[g.i],k),label:__gCK})+(x.g1?'</div>':'')}<button class="next gnx2">${g.i<n-1?'次の問題 ▶':'見直しへ ▶'}</button></div>`;
    ph.querySelectorAll('.ch button').forEach(b=>b.onclick=()=>{if(__eM(x)){const v=__eMTap(x,'r'+g.round+'_'+g.i,A[g.i],+b.dataset.k);A[g.i]=v===undefined?null:v;__gRSave();const __a=__eMS['r'+g.round+'_'+g.i]||[];ph.querySelectorAll('.ch button').forEach(z=>{z.classList.toggle('sel',__a.includes(+z.dataset.k));const n=__a.indexOf(+z.dataset.k);if(x.op&&n>=0)z.dataset.op=x.op[n]+'番目';else delete z.dataset.op;});return;}A[g.i]=+b.dataset.k;__gRSave();ph.querySelectorAll('.ch button').forEach(z=>z.classList.toggle('sel',z===b));});
    if(__eM(x)&&x.op)__eRowsOn(ph,x,'r'+g.round+'_'+g.i,v=>{A[g.i]=v;__gRSave();});
    if(__EN)__eBind(ph,()=>x,(k,v)=>{A[g.i]=v===undefined?null:v;__gRSave();});
    ph.querySelector('.gnx2').onclick=()=>{g.i++;__gRSave();drawPhone();};}
   ph.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{g.i=+b.dataset.g;__gRSave();drawPhone();});
   const sb=ph.querySelector('.gsub');if(sb)sb.onclick=()=>{const R=L.map((x,i)=>({ty:x.ty,k:x.k,si:x.si,o:A[i]===x.a?1:0,p:A[i],r:g.round,w:(!x.s&&(__gRui(x.ty,x.k)||{}).wid)||'',li:__gN?x.li:undefined}));   /* 2026-11-29 w＝類題の words の id（みんなの正答率を数えるため。小問に分かれる類題は付けない） */if(two)g.res2=R;else g.res=R;g.ph='res';__gRSave();if(__gN)__gN.score(R);else __gRSend(g);drawPhone();};
   K(ph);__gRNav(ph);return;}
  /* 採点の画面（先生が見る）。2026-11-01 1回目の採点ページと同じ形（統一の見本 gg2）：上のカード → バー → 先生に見せよう（右側に解き直し）→ まちがえた問題（シール）→ 正解した問題（たたむ）→ つぎへ */
  const R=two?g.res2:g.res,ok=R.filter(r=>r.o).length,wr=R.filter(r=>!r.o);const SK=two?'seen2':'seen';g[SK]=g[SK]||{};const SN_=g[SK];
  const wi=R.map((r,i)=>r.o?-1:i).filter(i=>i>=0),leftN=()=>wi.filter(i=>!SN_[i]).length,LM=(two||__gN)?[]:__gRList2(wr),more=LM.length>0;
  const nxt=n0=>n0?__gLeftT(n0):'つぎへ';
  ph.innerHTML=`<div class="phone tres">${__gWrCard(LB,ok,n,null,false)}${__gRBar(n,n,two)}${__gN?'':__gWrTeach(wr.length,true)}`
   +`<div class="tstep tcur">${wr.length?`<div class="tsh"><span class="tsno">1</span>まちがえた問題 ${wr.length}問<span class="tsc">${wi.length-leftN()} / ${wi.length} 見た</span></div><div class="tsd">シールをはがして解説を読もう</div>`:''}${__gRWrList(L,A,R,SN_)}`
   +`<div class="tsd gwnd" ${leftN()?'hidden':''}>${more?`つぎは、×だった型を、同じ型の問題でもう1問ずつ解く（${LM.length}問）。`:__gN?'':GURU?'つぎへ進むと、このぐるぐるは完了。':'つぎへ進むと、類題は終わり。'}</div><button type="button" class="next gwrnx${leftN()?' left':''}">${nxt(leftN())}</button></div></div>`;
  K(ph);__wrTBind(ph);__gRNav(ph);
  const upd=()=>{const l=leftN();const sc=ph.querySelector('.tsc');if(sc)sc.textContent=`${wi.length-l} / ${wi.length} 見た`;const b=ph.querySelector('.gwrnx');if(b){b.textContent=nxt(l);b.classList.toggle('left',!!l);}const d=ph.querySelector('.gwnd');if(d)d.hidden=!!l;};
  ph.querySelectorAll('.wr-q[data-r] .wr-hid').forEach(e=>e.onclick=()=>{if(e.classList.contains('peel'))return;e.classList.add('peel');const i=+e.closest('.wr-q').dataset.r;if(SN_[i])return;
   const my=++TRACE_RUN;traceEls([...e.querySelectorAll('.trw .we,.trw .wn,.trw .wt,.trw .eql,.trw .eqr')],my,6000).then(()=>{SN_[i]=1;__gRSave();const s=e.querySelector('.wr-seen');if(s)s.hidden=false;upd();});});
  ph.querySelector('.gwrnx').onclick=()=>{const L2=[...ph.querySelectorAll('.wr-q[data-r]')].filter(q=>!SN_[+q.dataset.r]);if(L2.length){try{L2[0].scrollIntoView({behavior:'smooth',block:'center'});}catch(x){}return;}
   if(more){g.round=2;g.ph='solve';g.i=0;g.list2=LM;g.ans2=[];__gRSave();drawPhone();return;}
   if(__gN){g.done=true;__gRSave();__gN.end();return;}
   TSR().redo=true;__gRSend(g);g.done=true;__gRSave();__gR=null;TSTEP=null;drawPhone();};}
 /* 類題の一覧（wr- の形）。×＝問題・選択肢の中の自分の答え（赤い枠と「あなた」）・シールの下に正解と解説。○＝たたむ（答えもシール・［全部はがす］） */
 function __gRWrRow(L,A,R,SN_,i,okm){const x=L[i];if(__skUse(x)){const kk='r'+(R[i].r===2?2:1)+'_'+i;return ktGyo.row({ok:okm,no:i+1,attr:`${okm?'data-ro':'data-r'}="${i}"`,you:A[i]==null?'未回答':null,peel:!okm&&SN_[i],body:`${R[i].r===2?'<div class="gwty">もう1問</div>':''}${x.gh?`<div>${x.gh}</div>`:''}<div>${x.q}</div>${x.s?`<div class="wr-sq">${x.s}</div>`:''}${__skH('r',kk)}`,ans:`<div class="wr-a"><small>正解</small></div>${__skX(x,__skH('m',kk),__gKiso(x.ty))}<div class="wr-seen"${SN_[i]?'':' hidden'}>見た</div>`,stk:okm?__WR_STK:__gSTK()});}return ktGyo.row({ok:okm,no:i+1,attr:`${okm?'data-ro':'data-r'}="${i}"`,you:A[i]==null?'未回答':null,peel:!okm&&SN_[i],body:`${R[i].r===2?'<div class="gwty">もう1問</div>':''}${x.gh?`<div>${x.gh}</div>`:''}<div>${x.q}</div>${x.s?`<div class="wr-sq">${x.s}</div>`:''}<div class="wr-chs${(!x.op&&!__eO(x)&&ktGyo.long(x.c))?' col':''}">${x.op?`<div class="wr-opl" style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px">${x.c.map((c,k)=>`<span>${__gCK(c,k)}</span>`).join('')}</div>`:''}${(__eM(x)&&x.op)?(A[i]==null?'':__eRowsRes(x,A[i])):__eO(x)?(A[i]==null?'':`<span class="me">${__eAV(x,A[i])}</span>`):(x.g1?`<div style="flex:0 0 100%;width:100%">${__g1h(x)}</div>`:'')+__g1c(x).map((c,k)=>`<span${__eIs(x,A[i],k)?(' class="me'+(!okm&&__eM(x)&&__eIs(x,x.a,k)?' hit':'')+'"'):''}>${__gCK(__wrTCV(c),k)}</span>`).join('')}</div>`,ans:`<div class="wr-a"><small>正解</small>${__eAV(x,x.a,__wrTCV)}</div>${GURU?'':__aaBtn(x._it||{})}<div class="wr-x trw">${__gKiso(x.ty)}${__eRW(x,__gPk(A[i]))}</div><div class="wr-seen"${SN_[i]?'':' hidden'}>見た</div>`,stk:okm?__WR_STK:__gSTK()});}   /* 2026-11-19 Pア */
 function __gRWrList(L,A,R,SN_){const ng=[],okk=[];L.forEach((x,i)=>(R[i].o?okk:ng).push(i));let h='<div class="wres wr-in">';
  if(ng.length)h+='<div class="wr-sec">'+ng.map(i=>__gRWrRow(L,A,R,SN_,i,false)).join('')+'</div>';
  else h+='<div class="wr-sec"><div class="wr-allok">まちがえた問題はありません</div></div>';
  if(okk.length)h+='<div class="wr-sec">'+__wrFold(__wrOkH(okk.length),okk.map(i=>()=>__gRWrRow(L,A,R,SN_,i,true)),'',1)+'</div>';
  return h+'</div>';}
 function bindRdr(ph){ph.querySelectorAll('details.rdr').forEach(d=>d.addEventListener('toggle',()=>{if(d.open&&!d.dataset.k){K(d);d.dataset.k=1;}}));}
 function __gRedoResHtml(res,open){if(!res||!res.length)return '';const n=res.filter(r=>r.o).length;   /* 類題の結果の一覧（ぐるぐる・まとめテストで1つ。2026-12-01 番号5 質問BS ア）。記録＝ぐるぐる {ty,k,o,p,r,w}／まとめテスト {id,h,k,o,p}（前の記録もこのまま読む） */
  const rows=res.map((r,i)=>{const mt=r.ty===undefined&&r.id!==undefined;let it,st,ren,ty;
   if(mt){ty=r.id;const raw=POOLOF(r.id).find(x=>H32(x.q)===r.h);if(!raw||!raw.steps[r.k])return `<details class="rdr ${r.o?'o':'x'}"><summary><span class="rdm">${r.o?'○':'×'}</span><span class="rdb"><span class="rdp">${i+1}．${__gTn(ty)}</span></span><span class="rdv tgl">解説</span></summary><div class="rdd"><div class="tsd">この問題は読み込めなかった。</div></div></details>`;
    ren=raw.steps.length>1;it={q:raw.q,ren};st=raw.steps[r.k];st=Object.assign({},st,{s:(ren?SN(r.k):'')+STRIP(st.s)});}
   else{ty=r.ty;it=__gRui(r.ty,r.k);if(!it)return '';st=it.ren?it.steps[0]:it;ren=it.ren;}
   return `<details class="rdr ${r.o?'o':'x'}"${(!mt&&it.wid&&!it.ren&&__mzHk('rates'))?` data-mw="${it.wid}" data-mo="${r.o?1:0}"`:''}><summary><span class="rdm">${r.o?'○':'×'}</span><span class="rdb"><span class="rdp">${i+1}．${__gTn(ty)}${r.r===2?'（もう1問）':''}</span><span class="rdq">${it.q}${(ren||mt)&&st.s?`<div class="stepq">${st.s}</div>`:''}</span></span><span class="rdv tgl">解説</span></summary><div class="rdd">${__skUse(st)?`<div class="rda">正解</div>${__skX(st,__skHx(st),__gKiso(ty))}`:`${__gKiso(ty)}<div class="rda">正解 ${__eAV(st,st.a)}${r.o?'':`<span class="rdy">あなたは ${r.p==null?'未回答':__eK(st,r.p)}</span>`}</div>${__eRW(st,r.o?-1:__gPk(r.p))}`}</div></details>`;}).join('');
  return `<div class="rdl">${open?'':`<div class="rdh">類題の結果　<b>${n}</b> / ${res.length}問 正解</div>`}${rows}</div>`;}
 
const HAJIKI=`<svg viewBox="0 0 160 120" width="150" aria-label="はじきの図"><circle cx="80" cy="60" r="56" fill="#fff" stroke="#6b21a8" stroke-width="2.5"/><line x1="24" y1="60" x2="136" y2="60" stroke="#6b21a8" stroke-width="2.5"/><line x1="80" y1="60" x2="80" y2="116" stroke="#6b21a8" stroke-width="2.5"/><text x="72" y="46" text-anchor="middle" font-size="26" font-weight="700" fill="#1a1a1a">み</text><text x="100" y="45" text-anchor="middle" font-size="13" fill="#555">(き)</text><text x="54" y="96" text-anchor="middle" font-size="26" font-weight="700" fill="#1a1a1a">は</text><text x="106" y="96" text-anchor="middle" font-size="26" font-weight="700" fill="#1a1a1a">じ</text></svg>`;

const BLRE=/\[\[(.+?)\]\]/g;
const HJ_TXT='み＝道のり、は＝速さ、じ＝時間。求めたいものを指でかくす。残りの2つが上下なら「÷」、横に並んでいれば「×」。<br>み（道のり）をかくす → は × じ　／　じ（時間）をかくす → み ÷ は　／　は（速さ）をかくす → み ÷ じ<br><span style="font-size:12px;color:var(--tk-ink2)">「き・は・じ」（き＝きょり）と覚えている人も、中身は同じ。</span>';
const EQSPLIT=l=>{const m=/^\\\((.*)\\\)$/.exec(l);if(!m)return null;const t=m[1];if(t.indexOf('\\(')>=0||t.indexOf('\\begin')>=0)return null;let d=0;for(let i=0;i<t.length;i++){const c=t[i];if(c==='{')d++;else if(c==='}')d--;else if(c==='='&&d===0)return [t.slice(0,i),t.slice(i+1)];}return null;};
const TERMS=t=>{t=t.replace(/\s+/g,'');const r=[];let d=0,cur='';for(let i=0;i<t.length;i++){const c=t[i];if(c==='{'||c==='(')d++;else if(c==='}'||c===')')d--;if((c==='+'||c==='-')&&d===0&&cur!==''&&!/\\times$|\\div$/.test(cur)){r.push(cur);cur=c==='-'?'-':'';continue;}cur+=c;}if(cur!=='')r.push(cur);return r.map(x=>x[0]==='+'?x.slice(1):x);};
const NEG=x=>x[0]==='-'?x.slice(1):'-'+x;
const TX=x=>`\\(${x}\\)`;
const AUTONOTE=(p,c)=>{const pl=p[0].trim(),pr=p[1].trim(),cl=c[0].trim(),cr=c[1].trim();
 if(/\\dfrac\{y|\\text\{ の/.test(cr))return null;
 if(/\\quad/.test(pl+pr)&&/\\quad/.test(cl+cr))return null;
 if(/\\text/.test(cl)&&cl!==pl)return null;
 if(/\\text/.test(pl)&&!/\\text/.test(cl))return null;
 if(pl===cl&&/\\text\{/.test(pr)&&!/\\text\{/.test(cr))return '数を入れる';
 if(/ax/.test(pr)&&!/ax/.test(cr)){if(cl===pl)return 'わかった数を入れる';return '通る点の座標を代入';}
 if(pl===cl&&pr.replace(/\+0$/,'')===cr)return '＋0 は書かない';
 if(/ax/.test(cr)&&!/ax/.test(pr))return null;
 if(/^[a-z]$/.test(pl)&&/^-?\d+(\.\d+)?$/.test(cl)&&pr.replace(/\s+/g,'')===cr.replace(/\s+/g,''))return `${TX(pl+'='+cl)} を代入`;
 const A=/^(-?\d+(?:\.\d+)?)([a-z])$/,m1=A.exec(pl),m2=A.exec(pr);
 if(m1&&cl===m1[2])return `${TX(m1[2])} の係数 ${TX(m1[1])} で両辺をわる`;if(m2&&cl===m2[2])return `${TX(m2[2])} の係数 ${TX(m2[1])} で両辺をわって、左右を入れかえる`;if(pl==='-'+cl&&cl.length===1)return `両辺に ${TX('-1')} をかける`;if(pr==='-'+cl&&cl.length===1)return `両辺に ${TX('-1')} をかけて、左右を入れかえる`;
 if(/^[a-z]$/.test(pl)&&pl!==cl&&new RegExp('(^|[^a-z\\\\])'+pl+'($|[^a-z])').test(cr.replace(/\\[a-z]+/g,'')))return null;
 if(/^[a-z]$/.test(pl)&&/^[a-z]$/.test(cl)&&pl!==cl&&!/[a-z]/.test(pr.replace(/\\[a-z]+/g,''))){const pv=pr.split('=').pop();return /^[ab]$/.test(pl)?`${TX(pl+'='+pv)} を式に入れる`:`${TX(pl+'='+pv)} を代入`;}
 if(pl===cr&&pr===cl)return '左右を入れかえる';
 if(pl===cl&&/(^|[^a-z\\])x/.test(cr.replace(/\\[a-z]+/g,''))&&!/(^|[^a-z\\])x/.test(pr.replace(/\\[a-z]+/g,'')))return null;
 if(/\\times|\\div/.test(cl)&&cl!==pl)return null;
 if(pl===cl){const ub=t=>t.replace(/\\underbrace\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}_\{\\color\{#c2410c\}\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}\}/g,'$1').replace(/\s+/g,'');
  const P=ub(pr),Cc=ub(cr);
  if(/(^|[^a-z\\])x/.test(P)&&!/x/.test(Cc.replace(/\\[a-z]+/g,''))){
   const V='(\\(?-?(?:\\d+|\\\\dfrac\\{\\d+\\}\\{\\d+\\})\\)?|\\\\left\\(-?\\\\dfrac\\{\\d+\\}\\{\\d+\\}\\\\right\\))';
   const rxs=P.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/x/g,'(?:\\\\times)?'+V);
   let m=null;try{m=new RegExp('^'+rxs+'$').exec(Cc);}catch(e){}
   if(m){let v=m.slice(1).find(z=>z)||'';v=v.replace(/^\\left\(|\\right\)$/g,'').replace(/^\((.*)\)$/,'$1');return `${TX('x='+v)} を代入`;}
   return '\\(x\\) に数を代入';}}
 if(/\\underbrace/.test(p.join('')))return cl===pl?'':null;
 const dm=/\\dfrac\{[^{}]*[a-z][^{}]*\}\{(\d+)\}|\\dfrac\{[^{}]*\}\{(\d+)\}\s*[a-z(]/.exec(p.join('').replace(/\\text\{[^{}]*\}/g,''));if(dm&&!/\\dfrac/.test(c.join('')))return `両辺に ${dm[1]||dm[2]} をかける`;
 const PL=TERMS(pl),PR=TERMS(pr),CL=TERMS(cl),CR=TERMS(cr);
 if(/^[a-z]$/.test(cl)&&/^-?(\d+(\.\d+)?|\\dfrac\{\d+\}\{\d+\})$/.test(cr)&&pl!==cl){
  if(PR.indexOf(cl)>=0){const o=PR.filter(x=>x!==cl);return o.length?`${o.map(TX).join('、')} を左へ移して計算し、左右を入れかえる`:'左辺を計算して、左右を入れかえる';}
  if(PL.indexOf(cl)>=0){const o=PL.filter(x=>x!==cl);if(o.length)return `${o.map(TX).join('、')} を右へ移して計算する`;}}
 const toL=CL.filter(x=>PL.indexOf(x)<0&&PR.indexOf(NEG(x))>=0).map(NEG),toR=CR.filter(x=>PR.indexOf(x)<0&&PL.indexOf(NEG(x))>=0).map(NEG);
 const a=[];if(toL.length)a.push(toL.map(TX).join('、')+' を左へ');if(toR.length)a.push(toR.map(TX).join('、')+' を右へ');
 if(a.length)return a.join('、')+'移す';
 if(pl===cl){const P2=pr.replace(/\s+/g,''),C2=cr.replace(/\s+/g,'');
  const md=/^(-?\d+)\\times\((.*)\)\\div(\d+)$/.exec(P2);if(md)return `${TX(md[1]+'\\div '+md[3])} を先に計算する`;
  const mk=/^(-?\d+)\((.*)\)$/.exec(P2);if(mk&&!/\(/.test(C2))return `かっこをはずす（${TX(mk[1])} をかっこの中の両方にかける）`;
  if(PR.length>1&&PR.slice().sort().join()===CR.slice().sort().join()){const v=(CR[0].match(/[a-z]/)||['x'])[0];return `${TX(v)} の項を前に書く`;}}
 if(pr===cr)return '左辺を計算する';if(pl===cl)return '右辺を計算する';return 'それぞれの辺を計算する';};
const EQROW=(lh,rh,nt)=>`${nt?`<div class="eqnt">${nt}</div>`:''}<div class="eql">${lh}</div><div class="eqr">${rh}</div><div class="eqn">${nt||''}</div>`;
/* 数の計算は下かっこ（2026-10-16 川上さん）。UBTOK＝深さ0の＋−で分ける（元の文字のまま） */
const UBTOK=t=>{const r=[];let d=0,cur='',op='';for(let i=0;i<t.length;i++){const c=t[i];if(c==='{'||c==='(')d++;else if(c==='}'||c===')')d--;
  if((c==='+'||c==='-')&&d===0&&cur.trim()!==''&&!/(\\times|\\div|\\cdot)\s*$/.test(cur)){r.push([op,cur]);op=c;cur='';continue;}
  if((c==='+'||c==='-')&&d===0&&cur.trim()===''&&r.length===0&&op===''){cur+=c;continue;}cur+=c;}
 if(cur.trim()!=='')r.push([op,cur]);return r;};
const UBN=t=>(t[0]+t[1]).replace(/\s+/g,'');
const UBJ=(a,first)=>a.map((t,i)=>(i===0&&first?(t[0]==='-'?'-':''):t[0])+t[1]).join('');
const UBLET=t=>t.replace(/\\text\{[^{}]*\}/g,'').replace(/\\[a-z]+/g,'').replace(/[^a-z]/g,'');
const UB=(ps,cs)=>{if(/\\underbrace/.test(ps))return null;const P=UBTOK(ps),C=UBTOK(cs);let i=0;while(i<P.length&&i<C.length&&UBN(P[i])===UBN(C[i]))i++;
 let j=0;while(j<P.length-i&&j<C.length-i&&UBN(P[P.length-1-j])===UBN(C[C.length-1-j]))j++;
 if(i===0&&j>0&&C.length-j===0)j--;const Pm=P.slice(i,P.length-j),Cm=C.slice(i,C.length-j);if(!Pm.length)return null;if(/\\text\{/.test(Pm.map(t=>t[1]).join('')))return null;if(!Cm.length){if(i===0)return null;Cm.push(['','0']);}
 if(Pm.map(UBN).sort().join()===Cm.map(UBN).sort().join())return null;
 const lets=UBLET(Pm.map(t=>t[1]).join(''));
 if(lets){if(Pm.some(t=>/[()]/.test(t[1])))return null;const L=new Set(lets.split(''));if(L.size!==1)return null;if(Pm.length===1&&Cm.length===1){}else{
  const v=[...L][0];if(!Pm.every(t=>new RegExp('^\\s*-?[\\d.\\s]*'+v+'\\s*$|^\\s*-?0\\s*$').test(t[1].replace(/\\dfrac\{\d+\}\{\d+\}/g,'1'))))return null;if(Cm.length!==1)return null;}}
 const mid=UBJ(Pm,i===0),lab=UBJ(Cm,i===0);
 return UBJ(P.slice(0,i),true)+`\\underbrace{${mid}}_{\\color{#c2410c}{${lab}}}`+(P.length-j<P.length?UBJ(P.slice(P.length-j),false):'');};
const EQS=rows=>{rows=rows.map(r=>r.slice());const raw=x=>{const m=/^\\\((?:\{\}=)?([\s\S]*)\\\)$/.exec(x||'');return m&&x.indexOf('[[')<0&&x.indexOf('\\(',2)<0?m[1]:null;};
 for(let i=1;i<rows.length;i++){const r=rows[i],p=rows[i-1],nt=r[2]||'';if(nt==='計算して、左右を入れかえる'&&r[1].indexOf('[[')>=0){const pl0=raw(p[0]);if(pl0!==null&&!/[a-z]/.test(UBLET(pl0))&&!/\\underbrace/.test(pl0)){p[0]=`\\(\\underbrace{${pl0}}_{\\color{#c2410c}{\\square}}\\)`;r[2]='左右を入れかえる';}continue;}if(!/^((右辺|左辺|それぞれの辺)を)?計算する$/.test(nt))continue;
  const pl=raw(p[0]),pr=raw(p[1]);if(pr===null||/\\underbrace/.test(p[0]+p[1]))continue;const cl=raw(r[0]),cr=raw(r[1]);let ok=false;
  if(cr===null&&r[1].indexOf('[[')>=0){if(nt!=='左辺を計算する'&&!/[()]/.test(pr)&&new Set(UBLET(pr).split('').filter(z=>z)).size<=1){p[1]=`\\({}=\\underbrace{${pr}}_{\\color{#c2410c}{\\square}}\\)`;ok=true;}}
  else if(cr!==null){const nr=UB(pr,cr);if(nr){p[1]=`\\({}=${nr}\\)`;ok=true;}if(pl!==null&&cl!==null&&pl!==cl){const nl=UB(pl,cl);if(nl){p[0]=`\\(${nl}\\)`;ok=true;}}}
  if(ok)r[2]='';}
 return `<div class="eqg">${rows.map(r=>EQROW(r[0],r[1],r[2])).join('')}</div>`;};
const UBCALC=/^(左辺|右辺|それぞれの辺)を計算する$/;
/*KT-KZ:ここから（正＝kyotsu/kimari_zu.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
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
/*KT-KZ:ここまで*/
/*KT-KE:ここから（正＝kyotsu/kaisetsu_kaki.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
/* kyotsu/kaisetsu_kaki.js：数学の解説の行を、見て分かる形に置きかえる（2026-12-26 修正メモ箱 cxjj・yc1k・0i9a・ijf3。川上さん 12-27 11:30「DX OK」「DZ いいね」「EA いいね」・11:55「DY 推奨で」。見本＝作業\20261226_修正メモ箱の見本5つ\見本_1227_1140.html）。
   表示のときだけ置きかえる。シートの解説は書きかえない。画面だけ＝紙の解答解説は今のまま（toku_app.js の __eRW が、画面のときだけ呼ぶ）。
   直すのはここだけ → 道具 gyo_kumikomu.py（印 KT-KE）で toku_app.js に入れる。
   ktWd(解説の行の配列, 問題文)＝置きかえた配列。合う形だけを置きかえ、合わない行・こわれた行はそのまま返す
   - ktWdKabu 過不足の帯の図 → 人と物の絵 ／ ktWdZou 増加量 → x・y の表に矢印 ／ ktWdHiki ①−② を「ひく」「符号をかえてたす」の筆算2つ ／ ktWdSwap 左右を入れかえる動き */
const ktWdS=String.raw;
const ktWdUn=s=>{let r='',i=0;while(i<s.length){const m=/^\\U[AB R]\{|^\\U[ABR]\{/.exec(s.slice(i));if(m){let d=1,j=i+m[0].length,st=j;while(j<s.length&&d){if(s[j]==='{')d++;else if(s[j]==='}')d--;j++;}r+=ktWdUn(s.slice(st,j-1));i=j;}else r+=s[i++];}return r;};
/* 1つの辺（2x-3y など）の符号を全部かえる */
const ktWdFlip=s=>{let d=0,o='',first=true;for(let i=0;i<s.length;i++){const c=s[i];if('{('.includes(c))d++;if('})'.includes(c))d--;if(first&&c!==' '){first=false;if(c==='-'){continue;}o+='-'+(c==='+'?'':c);continue;}if(d===0&&(c==='+'||c==='-')&&!/(\\times|\\div)\s*$/.test(o)){o+=c==='+'?'-':'+';continue;}o+=c;}return o;};
/* 筆算の下の段（&で区切った字）の符号を全部かえる */
const ktWdRow=cs=>{let st=true;return cs.map(x=>{const c=ktWdUn(x).trim();if(c===''||c==='=' ){if(c==='=')st=true;return c;}if(c==='+'||c==='-'){st=false;return c==='+'?'-':'+';}if(st){st=false;return ktWdFlip(c);}return c;});};
const ktWdHiki=L=>{for(let k=1;k<L.length-1;k++){const m=typeof L[k]==='string'&&/^>(.+?) に −(.+?) をたす$/.exec(L[k]);if(!m)continue;const a=/^\\\(\\begin\{array\}\{([rcl]+)\}([\s\S]*?)\\\\\s*\+\)&([\s\S]*?)\\\\\s*\\hline([\s\S]*?)\\end\{array\}\\\)$/.exec(L[k+1]||'');if(!a||!/\\UR/.test(a[3]))continue;
  let s=-1;for(let i=k-1;i>=Math.max(0,k-9);i--)if(L[i][0]==='>'&&/ は、.+＋（−.+）と同じ。/.test(L[i])){s=i;break;}if(s<0)continue;
  const org=ktWdRow(a[3].split('&')),two=ktWdRow(org),n=x=>ktWdUn(x).replace(/\s/g,'');if(two.join('')!==a[3].split('&').map(n).join(''))continue;
  const flat=n(org.join(''));if(!L.slice(0,k).some(x=>n(String(x)).includes(flat)))continue;   /* 元の式が前に出ている形だけ */
  const pre=L[s].replace(/[^。>：]*? は、.+?＋（−.+?）と同じ。.*$/,'');const keep=L.slice(s+1,k).filter(x=>x[0]==='&'&&!/A-B=A\+\(-B\)/.test(x));
  const l=ktWdS`\(\begin{array}{${a[1]}}${a[2]}\\-)&`+org.map(x=>x&&x!=='='?ktWdS`\UB{${x}}`:x).join('&')+ktWdS`\\\hline\end{array}\)`,r=L[k+1];
  const h='<div class="ktnb"><div class="ktnb-c"><div class="ktnb-h">'+m[1]+' から '+m[2]+' をひく</div>'+l+'</div><div class="ktnb-y"><i></i><span>下の段の符号を<br>全部かえて、たす</span></div><div class="ktnb-c"><div class="ktnb-h">'+m[1]+' に −'+m[2]+' をたす</div>'+r+'</div></div>';
  return ktWdHiki([...L.slice(0,s),...(pre.length>1?[pre]:[]),...keep,h,...L.slice(k+2)]);}return L;};
/* 増加量の表：2つの x・y の表に、いくつ増えたかの矢印を足す */
const ktWdNum=s=>/^-?\d+(\.\d+)?$/.test(s)?+s:null,ktWdSg=v=>(v<0?'−':'+')+Math.abs(Math.round(v*1e6)/1e6);
const ktWdZouT=(x,y)=>{const X=[92,206],c='#D93A00',f=v=>String(v).replace('-','−'),it='font-family="Times New Roman,serif" font-style="italic"',t=(a,b,v,z,w,cl,e)=>`<text x="${a}" y="${b}" text-anchor="middle" font-size="${z||16}" font-weight="${w||'bold'}" fill="${cl||'#111'}" ${e||''}>${v}</text>`,
 ar=(y0,y1,y2)=>`<path d="M${X[0]} ${y0}V${y1}H${X[1]}V${y2}" fill="none" stroke="${c}" stroke-width="1.8"/><polygon points="${X[1]},${y0} ${X[1]-5},${y0+(y1<y0?-9:9)} ${X[1]+5},${y0+(y1<y0?-9:9)}" fill="${c}"/>`,lab=(n,v)=>`<tspan ${it} font-weight="normal" font-size="16">${n}</tspan> の増加量 <tspan font-size="16">${ktWdSg(v)}</tspan>`;
 return `<svg class="ktzt" viewBox="0 0 250 122" width="250" height="122" role="img" aria-label="増加量の表"><line x1="20" y1="61" x2="236" y2="61" stroke="#111" stroke-width="1.3"/><line x1="52" y1="38" x2="52" y2="84" stroke="#111" stroke-width="1.3"/>${t(36,55,'x',18,'normal','',it)}${t(36,78,'y',18,'normal','',it)}${t(X[0],55,f(x[0]))}${t(X[1],55,f(x[1]))}${t(X[0],79,f(y[0]))}${t(X[1],79,f(y[1]))}${ar(38,25,31)}${ar(85,98,92)}${t(149,18,lab('x',x[1]-x[0]),14,'bold',c)}${t(149,115,lab('y',y[1]-y[0]),14,'bold',c)}</svg>`;};
const ktWdZou=L=>{if(!L.some(x=>/増加量/.test(x)))return L;return L.map(x=>{if(x[0]!=='&')return x;const m=/\\\(\\begin\{array\}\{lrr\}x&([^&]*)&([^&\\]*)\\\\\\hline y&([^&]*)&([^&\\]*)\\end\{array\}\\\)/.exec(x);if(!m)return x;const v=m.slice(1).map(ktWdNum);if(v.includes(null))return x;return x.replace(m[0],()=>ktWdZouT(v.slice(0,2),v.slice(2)));});};
/* 左右を入れかえる */
const ktWdSwap=L=>L.map((x,k)=>{if(x[0]!=='>'||!/^>左右を入れかえる/.test(x)||k+1>=L.length)return x;
 const eq=s=>{const m=/^\\\(([\s\S]*?)(?:\\mathrel\{=\}|=)([\s\S]*)\\\)$/.exec(s||'');return m?[m[1],m[2]].map(z=>ktWdUn(z).replace(/\\A[FT]B?(\{[^{}]*\})?\{((?:[^{}]|\{[^{}]*\})*)\}/g,'$2').replace(/\\quad.*$/,'').trim()):null;};
 const b=eq(L[k+1]);if(!b||/\\(begin|underbrace|cancel)/.test(b.join(''))||b.some(z=>z.includes('=')||!z))return x;
 return '>左右を入れかえる<span class="ktsw" onclick="this.classList.remove(\'go\');void this.offsetWidth;this.classList.add(\'go\')"><svg viewBox="0 0 100 16" preserveAspectRatio="none" class="u" aria-hidden="true"><path d="M25 14 C35 1,65 1,74 12"/></svg><i class="u"></i><svg viewBox="0 0 100 16" preserveAspectRatio="none" class="d" aria-hidden="true"><path d="M75 2 C65 15,35 15,26 4"/></svg><i class="d"></i><b class="a">\\('+b[1]+'\\)</b><b class="e">\\(=\\)</b><b class="b">\\('+b[0]+'\\)</b></span>';});
/* 過不足：人とあめの絵 */
const ktWdKabu=(q,L)=>{const t=String(q||'').replace(/\\\(|\\\)|<[^>]*>/g,''),m=/1人(?:に|\s)*\s*([\d]+)\s*(個|枚|本|冊)ずつ配ると\s*(\d+)\s*\2余り、(?:1人に)?\s*(\d+)\s*\2ずつ配ると\s*(\d+)\s*\2足り/.exec(t);if(!m)return L;const [,a,u,r,b,s]=[m[0],+m[1],m[2],+m[3],+m[4],+m[5]];if(b>9||s>b*2||r>7*Math.floor((28+Math.ceil(a/3)*13)/13))return L;const mono=(/に(あめ|カード|鉛筆|えんぴつ|クッキー|みかん|シール|画用紙|色紙|ノート|折り紙)を配/.exec(t)||[])[1]||'もの',W=360,PX=[66,122,206],K='#111';
 const hito=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="${K}" stroke-width="1.6"/><path d="M${x-11} ${y+20}c0-15 22-15 22 0z" fill="#fff" stroke="${K}" stroke-width="1.6"/>`;
 const tx=(x,y,z,o)=>`<text x="${x}" y="${y}" text-anchor="${(o||{}).a||'middle'}" font-size="${(o||{}).s||13}" font-weight="bold" fill="${(o||{}).c||K}">${z}</text>`;
 const dots=(x,y,n,no,cl,co)=>{const N=co||3;let h='';for(let i=0;i<n;i++){const cx=x-6.5*(N-1)+(i%N)*13,cy=y+Math.floor(i/N)*13,ka=i>=n-no;h+=ka?`<circle cx="${cx}" cy="${cy}" r="4.6" fill="#fff" stroke="#FF4B00" stroke-width="1.6" stroke-dasharray="2.4 2"/>`:`<circle cx="${cx}" cy="${cy}" r="5" fill="${cl||'#6b7280'}"/>`;}return h;};
 const X=`<tspan font-family="Times New Roman,serif" font-style="italic" font-size="16">x</tspan>`;
 const dan=(y,n,short,lab)=>{let h=tx(8,y-32,lab,{a:'start',s:14});PX.forEach((x,i)=>{const no=i===2?Math.min(short,n):i===1?Math.max(0,short-n):0;h+=hito(x,y)+dots(x,y+34,n,no)+tx(x,y-12,i===2?X+' 人目':(i+1)+'人目',{s:11.5});});h+=tx(164,y+38,'…',{s:20})+tx(164,y+6,'…',{s:20});return h;};
 const hh=n=>34+Math.ceil(n/3)*13,y1=54,h1=hh(a),y2=y1+h1+90,h2=hh(b),H=y2+h2+34;
 let g=dan(y1,a,0,`1人に ${a} ${u}ずつ`)+tx(300,y1-12,'余り',{c:'#005AFF'})+dots(300,y1+10,r,0,'#005AFF',Math.max(3,Math.ceil(r/Math.floor((h1-6)/13))))+tx(300,y1+h1+17,`${r} ${u}`,{c:'#005AFF'});
 const br=(y,z)=>`<path d="M46 ${y}v5H226v-5" fill="none" stroke="${K}" stroke-width="1.4"/>`+tx(136,y+20,z);
 g+=br(y1+h1-1,`配った数 ${a}${X} ${u}`)+tx(256,y1+h1+18,'＋',{s:16});
 g+=`<line x1="8" y1="${y2-52}" x2="${W-8}" y2="${y2-52}" stroke="#d1d5db"/>`+dan(y2,b,s,`1人に ${b} ${u}ずつ`)+br(y2+h2-1,`配りたい数 ${b}${X} ${u}`)+tx(256,y2+h2+18,'−',{s:16,c:'#FF4B00'})+tx(300,y2+10,'足りない',{c:'#FF4B00'})+tx(300,y2+28,'（点線）',{c:'#FF4B00',s:12})+tx(300,y2+h2+17,`${s} ${u}`,{c:'#FF4B00'});
 const f=`&<svg class="ktkb" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="sans-serif" role="img" aria-label="配り方の絵">${g}</svg>|\\(\\underbrace{${a}x+${r}}_{\\text{${a} ${u}ずつ}}=\\underbrace{${b}x-${s}}_{\\text{${b} ${u}ずつ}}\\)|!${mono}の数は、どちらの配り方でも同じ`;
 const i=L.findIndex(x=>/aria-label="過不足の帯の図"/.test(x));if(i>=0){const R=L.slice();R[i]=f;return R;}const p=L.findIndex(x=>/^解き方：/.test(x));return [...L.slice(0,p+1),f,...L.slice(p+1)];};
const ktWd=(L,q)=>{try{if(!Array.isArray(L)||!L.every(x=>typeof x==='string'))return L;return ktWdSwap(ktWdZou(ktWdHiki(ktWdKabu(q,L))));}catch(e){return L;}};
const ktWdStyle='<style>.ktnb{display:flex;align-items:stretch;gap:10px;flex-wrap:wrap;margin:10px 0 14px}.ktnb-c{border:1.5px solid var(--tk-line2);border-radius:12px;padding:10px 12px 12px;min-width:200px;flex:0 1 auto;box-sizing:border-box}.ktnb-h{font-size:14px;font-weight:700;margin-bottom:6px}.ktnb-y{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:13.5px;font-weight:700;line-height:1.5;text-align:center;color:var(--tk-c2410c)}.ktnb-y i{width:0;height:0;border:13px solid transparent;border-left:20px solid #FF4B00/*iro:図*/;border-right:0}@media(max-width:719px){.ktnb{flex-direction:column;align-items:stretch}.ktnb-y{flex-direction:row;gap:10px}.ktnb-y br{display:none}.ktnb-y i{border:11px solid transparent;border-top:16px solid #FF4B00/*iro:図*/;border-bottom:0}}.ktsw{position:relative;display:inline-grid;grid-template-columns:1fr auto 1fr;align-items:center;justify-items:center;column-gap:8px;margin:4px 0 4px 12px;padding:22px 14px;border:1.5px solid var(--tk-line2);border-radius:12px;vertical-align:middle;cursor:pointer;white-space:nowrap;color:var(--ink);font-size:17px}.ktsw b{font-weight:400;width:100%;text-align:center;position:relative;z-index:1}.ktsw .a{grid-column:1}.ktsw .e{grid-column:2}.ktsw .b{grid-column:3}.ktsw b{grid-row:1}.ktsw svg{position:absolute;left:0;width:100%;height:16px}.ktsw svg.u{top:5px}.ktsw svg.d{bottom:5px}.ktsw path{fill:none;stroke:#FF4B00/*iro:図*/;stroke-width:2;vector-effect:non-scaling-stroke;stroke-linecap:round}.ktsw i{position:absolute;width:0;height:0;border:5px solid transparent}.ktsw i.u{left:calc(75% - 5px);top:15px;border-top:9px solid #FF4B00/*iro:図*/;border-bottom:0}.ktsw i.d{left:calc(25% - 5px);bottom:15px;border-bottom:9px solid #FF4B00/*iro:図*/;border-top:0}.ktsw.go .a{animation:ktswa 1.8s ease-in-out .6s both}.ktsw.go .b{animation:ktswb 1.8s ease-in-out .6s both}@keyframes ktswa{0%{transform:none}50%{transform:translate(calc(50% + 14px),-22px)}100%{transform:translate(calc(100% + 28px),0)}}@keyframes ktswb{0%{transform:none}50%{transform:translate(calc(-50% - 14px),22px)}100%{transform:translate(calc(-100% - 28px),0)}}.ktnb .katex{font-size:1.12em}@media(prefers-reduced-motion:reduce){.ktsw b{animation:none!important}}.gbfig svg.ktzt,.gbrow svg.ktzt,.gbfig svg.ktkb,svg.ktkb{max-width:100%;height:auto}</style>';
/* 画面に出た「左右を入れかえる」を1回だけ動かす（あとは押すとまた動く）。シールをはがす前・開く前のものは、はがしてから */
const ktWdGo=ph=>{try{if(!ph.__ktg){ph.__ktg=1;ph.addEventListener('click',e=>{if(e.target.closest('.trh,.rdr summary,.wr-hid'))setTimeout(()=>ktWdGo(ph),450);});}const a=[...ph.querySelectorAll('.ktsw')].filter(e=>!e.__go&&!e.closest('.wr-hid:not(.peel)')&&!e.closest('details:not([open])'));if(!a.length)return;const io=new IntersectionObserver(E=>E.forEach(x=>{if(x.isIntersecting){x.target.classList.add('go');io.unobserve(x.target);}}),{threshold:1,rootMargin:'0px 0px -12% 0px'});a.forEach(e=>{e.__go=1;io.observe(e);});}catch(e){}};
/*KT-KE:ここまで*/
const __gBH=t=>{let R=t.split('|'),n='';const m=/^\[([^\]]+)\]/.exec(R[0]);if(m){n=m[1];R[0]=R[0].slice(m[0].length);}else{const tx=R.filter(r=>r[0]!=='!');if(tx.some(r=>r[0]==='<'||/begin\{array\}/.test(r)))n='図で見る';else if(tx.some(r=>/＝[^｜]*こと$/.test(r)||/^[^＝=]{1,30}：/.test(r.replace(/\\\([^)]*\\\)/g,'A'))))n='用語';else n='公式・決まり';}R=R.filter((r,i)=>!(i===0&&r===''));return [n,R];};
const __gBX=(l,c)=>{{const eb=(typeof window!=='undefined'&&window.ggEnBox)?window.ggEnBox(l):null;if(eb)return eb;}const [n0,R0]=__gBH((typeof ktKzKetsu==='function')?ktKzKetsu(l.slice(1)):l.slice(1));const kz=(typeof ktKzMake==='function')?ktKzMake(n0,R0):null;const [n,R]=(typeof ktKzHead==='function')?ktKzHead(n0,R0):[n0,R0];const WE=(typeof ktKzWrapEq==='function')?ktKzWrapEq:(x=>x);const kzR=kz&&kz.rows?kz.rows.map(x=>`<div class="gbrow kzr">${x}</div>`).join(''):'';let kzI=R.findIndex(r=>r[0]==='!');if(kzI<0||(kz&&kz.ato))kzI=R.length;const kzB=R.map((r,i)=>(i===kzI?kzR:'')+(r[0]==='!'?`<div class="gbtag">${r.slice(1)}</div>`:r[0]==='<'?`<div class="gbfig">${r}</div>`:`<div class="gbrow">${WE(r)}</div>`)).join('')+(kzI===R.length?kzR:'');return `<div class="gbox ${c||''}${kz?' kzb':''}">${kz?ktKzStyle:''}<div class="gbh">${n}</div>${kz&&kz.fig?`<div class="kzw"><div class="gbfig kzf">${kz.fig}${kz.cap||''}</div><div class="kzt">${kzB}</div></div>`:kzB}</div>`;};   /* 2026-12-04 公式・決まりの箱：図・くらべ（ktKzMake）・見出しを決まりの名前に（ktKzHead）・長い式を＝で折り返す（ktKzWrapEq）。正＝kyotsu/kimari_zu.js */
const __gPk=v=>typeof v==='number'&&v>=0?v:-1;
const __gWM=(L,pk)=>{const all=pk===undefined||!!(opt.preview&&!opt.live);const R=[];L.forEach(t=>{const m=/^\{(\d+)\}/.exec(t);const x=m?t.slice(m[0].length):t;if(all||(m&&pk>=0&&+m[1]===pk))R.push(x);});if(!R.length)return '';
 return `<div class="gwm"><div class="gwmh">${all?'よくあるまちがい':`あなたの答え（${KANA[pk]}）は、よくあるまちがい`}</div>${(()=>{const nl=R.filter(x=>/^まちがい[0-9０-９]*：/.test(x)).length;let q=0;return R.map(x=>{if(/^まちがい[0-9０-９]*：/.test(x)){q++;return `<div class="wt gwmr gwmk">${x.replace(/^まちがい[0-9０-９]*：/,nl>1?'まちがい'+q+'：':'まちがい：')}</div>`;}return `<div class="wt gwmr${/^❌/.test(x)?' gwmx':''}">${x}</div>`;}).join('');})()}</div>`;};
const __gTK=l=>{const P=l.replace(/^解き方：\s*/,'').split(/\s*　(?=手順\d)|\s+(?=手順\d+　)/).filter(x=>x.trim());return `<div class="we gtkw" style="font-weight:400;white-space:normal"><div class="gtkh" style="font-weight:700">解き方</div>${P.map(x=>{const m=/^(手順\d+)\s*　?\s*/.exec(x);return m?`<div class="gtkr" style="padding-left:.5em"><b style="font-weight:700">${m[1]}</b>　${x.slice(m[0].length)}</div>`:`<div class="gtkr" style="padding-left:.5em">${x}</div>`;}).join('')}</div>`;};
const __gIsF=x=>typeof x==='string'&&/^<svg\b/.test(x);const __gPair=L=>{if(!L.some(__gIsF))return L;const R=[];for(let i=0;i<L.length;i++){const x=L[i];if(__gIsF(x)){let j=i+1;while(j<L.length&&j<=i+4&&typeof L[j]==='string'&&L[j][0]==='>')j++;if(j<L.length&&j<=i+4&&__gIsF(L[j])){const nt=/aria-label="[^"]*展開図/.test(x);R.push(`<div class="gpair"><div class="gpf">${x}</div>${nt?'<div class="gpa">組み立て<br>→</div>':''}<div class="gpf">${L[j]}</div></div>`);for(let k=i+1;k<j;k++)R.push(L[k]);i=j;continue;}}R.push(x);}return R;};const WTXT=(w,pk)=>{const L=__gPair(Array.isArray(w)?w:[w]);let h='',g=null,pend=null,BQ=[],WM=[];const wmOut=()=>{if(WM.length)h+=__gWM(WM,pk);WM=[];};const rg=()=>g.map(r=>EQROW(`\\(${r[0]}\\)`,`\\({}=${r[1]}\\)`,r[2])).join('');
 const emit=()=>{if(BQ.length){let ph='',st=0;BQ.forEach(([b,at])=>{const gg=g;g=gg.slice(st,at);if(g.length)ph+=`<div class="eqg">${rg()}</div>`;g=gg;st=at;ph+=__gBX(b,'');});const gg=g;g=gg.slice(st);if(g.length)ph+=`<div class="eqg">${rg()}</div>`;g=gg;h+=`<div class="gdesk">${BQ.map(([b])=>__gBX(b,'')).join('')}<div class="eqg">${rg()}</div></div><div class="gphone">${ph}</div>`;}else h+=`<div class="eqg">${rg()}</div>`;BQ=[];};const flush=()=>{L._p=null;if(g){emit();g=null;}if(pend!==null){h+=`<div class="wn">${pend}</div>`;pend=null;}};
 L.forEach((l,k)=>{const isW=typeof l==='string'&&l[0]==='#';if(WM.length&&!isW)wmOut();if(isW){flush();WM.push(l.slice(1));return;}if(typeof l==='string'&&l.slice(0,5)==='@動く図:'){flush();h+=ktUgHtml_(l.slice(5));return;}const sp=typeof l==='string'?EQSPLIT(l):null;
  if(sp){let nt=(g&&pend!==null)?pend:null;
   if(!nt&&g&&L._p){const _an=AUTONOTE(L._p,sp);nt=_an===null?null:'';if(nt===null){emit();g=[];nt='';}}
   L._p=sp;if(!g){if(pend!==null){h+=`<div class="wn">${pend}</div>`;}g=[];}pend=null;g.push([sp[0],sp[1],nt]);return;}
  if(typeof l==='string'&&l.slice(0,4)==='@立体:'){flush();h+=ktRtBtn_(l.slice(4));return;}
  if(typeof l==='string'&&l.slice(0,2)==='&+'){flush();const mb='&'+l.slice(2);h+=`<button type="button" class="gmore tgl" onclick="var b=this.nextElementSibling;b.hidden=!b.hidden;this.textContent=b.hidden?'もっと見る':'閉じる';this.classList.toggle('up',!b.hidden)">もっと見る</button><div class="gmorebox" hidden>${__gBX(mb,'')}</div>`;return;}if(typeof l==='string'&&l[0]==='&'&&g){BQ.push([l,g.length]);return;}
  if(typeof l==='string'&&l[0]==='>'){const nx=L[k+1];if(g&&typeof nx==='string'&&EQSPLIT(nx)){pend=l.slice(1);return;}flush();h+=`<div class="wn">${l.slice(1)}</div>`;return;}
  flush();h+=l[0]==='&'?__gBX(l,''):l[0]==='<'?`<div class="wtb">${l}</div>`:l[0]==='#'?`<div class="wt">${l.slice(1)}</div>`:(/^解き方：/.test(l)?__gTK(l):`<div class="we">${l}</div>`);});
 flush();wmOut();return `<div class="dv">${h}</div>`;};
const pointCardHtml=(c,mode)=>{let n=0;const body=c.rows.map(r=>`<div class="pr"><span class="lb ${r.lb==='文字にする'?'x':''}">${r.lb}</span><div class="pt">${r.t.replace(BLRE,(m,g)=>{n++;const p=g.split('|');return mode==='paper'?`<span class="pbl">${'①②③④⑤⑥'[n-1]}</span>`:mode==='ans'?`<span class="ans">${'①②③④⑤⑥'[n-1]} ${p[0]}</span>`:`<span class="bl" data-n="${n}" data-c="${encodeURIComponent(g)}">${'①②③④⑤⑥'[n-1]}</span>`})}</div></div>`).join('');
 return `<div class="pc"><div class="pch">${c.h}</div>${c.hajiki&&mode!=='ans'?`<div class="hj">${HAJIKI}<div class="hjt">${HJ_TXT}</div></div>`:''}${body}</div>`;};

/* 式の矢印（__gMAC〜__gArrObs）は 2026-12-05 に部品の外側へ出した（ぐるぐるの一覧 gg_shell.js も window.ktArr から使う＝1か所）。中身は上の「式の矢印」の所 */
const __gArrPaper=el=>{if(!el||!el.querySelectorAll)return 0;const H=[];el.querySelectorAll('.katex').forEach(k=>{if(!k.querySelector('[data-af],[data-afb]'))return;const host=k.closest('.we,.eqr,.eqc,div')||k.parentNode;host.classList.add('garh');if(k.querySelector('[data-atd],[data-atdb]'))host.classList.add('garhd');if(host.closest('.gbox')){k.classList.add('garK');if(k.querySelector('[data-atd],[data-atdb]'))k.classList.add('garKd');}if(!H.includes(host))H.push(host);});
 let n=0;H.forEach(h=>{__gArrDraw(h);if(h.querySelector(':scope>svg.garsv'))n++;__gArrObs(h);});return n;};
const __gRC={'rgb(194, 65, 12)'/*iro:図*/:'#FF4B00'/*iro:図*/,'rgb(37, 99, 235)'/*iro:図*/:'#005AFF'/*iro:図*/,'rgb(21, 128, 61)'/*iro:図*/:'#03AF7A'/*iro:図*/,'rgb(22, 163, 74)'/*iro:図*/:'#03AF7A'/*iro:図*/,'rgb(217, 119, 6)'/*iro:図*/:'#F6AA00'/*iro:図*/};const __gRH={'#c2410c'/*iro:図*/:'#FF4B00'/*iro:図*/,'#2563eb'/*iro:図*/:'#005AFF'/*iro:図*/,'#15803d'/*iro:図*/:'#03AF7A'/*iro:図*/,'#16a34a'/*iro:図*/:'#03AF7A'/*iro:図*/,'#d97706'/*iro:図*/:'#F6AA00'/*iro:図*/};const __gIsBr=e=>{const mu=e.closest('.munder,.mover');if(!mu)return false;const vl=mu.querySelector(':scope>.vlist-t>.vlist-r>.vlist');if(!vl)return false;const rows=[...vl.children];const r=rows.find(x=>x.contains(e));if(!r||r.classList.contains('svg-align')||r.querySelector('.svg-align'))return false;return rows.some(x=>x!==r&&!x.classList.contains('svg-align')&&x.querySelector('.svg-align'));};const __gRecol=el=>{try{if(!el||!el.querySelectorAll)return;el.querySelectorAll('[style]').forEach(e=>{if(e.closest('.gwm')||e.closest('svg')||e.closest('.katex-mathml')||!e.closest('.katex-html,.gbox,.trw,.wr-x,.wr-a,.exp,.dv,.q,.tsq'))return;const st=e.style;const c=st.color;if(c){if(c==='rgb(194, 65, 12)'/*iro:図*/&&e.closest('.katex-html')&&__gIsBr(e))st.color='#374151';else if(__gRC[c])st.color=__gRC[c];}['borderTopColor','borderRightColor','borderBottomColor','borderLeftColor'].forEach(k=>{const v=st[k];if(v&&__gRC[v])st[k]=__gRC[v];});});el.querySelectorAll('svg [stroke],svg [fill],svg [style]').forEach(e=>{if(e.closest('.gwm'))return;['stroke','fill'].forEach(k=>{const v=(e.getAttribute(k)||'').toLowerCase();if(__gRH[v])e.setAttribute(k,__gRH[v]);const sv=e.style&&e.style[k];if(sv&&__gRC[sv])e.style[k]=__gRC[sv];});if(e.style&&e.style.color&&__gRC[e.style.color])e.style.color=__gRC[e.style.color];});}catch(x){}};const K=el=>{try{renderMathInElement(el,{delimiters:[{left:'\\(',right:'\\)',display:false}],throwOnError:false,trust:true,strict:false,macros:__gMAC});__gDeco(el)}catch(e){}__gRecol(el);try{window.ktCh&&ktCh.fitAll(el)}catch(e){}try{window.ktAna&&ktAna.sync(el)}catch(e){}};   /* 2026-12-01 番号4③：「（　）」の穴を部品の穴にして選んだ語を入れる（kyotsu/ana.js） */   /* 2026-12-01 番号4②：選択肢の並べ方は共通の部品（kyotsu/sentaku.js） */
const esc=s=>s;
const TBA=(xs,ys,yn,xn)=>{const n=xs.length;const gap=(arr,cls)=>arr?`<tr class="${cls}"><th></th><td class="g"></td>${arr.map(t=>`<td colspan="2" class="g">${t?`<span>${t}</span>`:''}</td>`).join('')}<td class="g"></td></tr>`:'';
 return `<table class="tb tba">${gap(xn,'xn')}<tr><th>\\(x\\)</th>${xs.map(v=>`<td colspan="2">${v}</td>`).join('')}</tr><tr><th>\\(y\\)</th>${ys.map(v=>`<td colspan="2">${v}</td>`).join('')}</tr>${gap(yn,'yn')}</table>`;};


 
/* ---- 穴埋め（Point と表で共通） ---- */
const NUM='①②③④⑤⑥⑦⑧⑨';
const needCalc=w=>(Array.isArray(w)?w:[w]).filter(l=>typeof l==='string'&&l.startsWith('\\(')).length>=3;
const CALC='<div class="calc">✎ ノートに式を書いて計算しよう</div>';
const blHtml=(t,mode)=>{let n=0;return t.replace(BLRE,(m,g)=>{n++;const p=g.split('|');return mode==='paper'?`<span class="pbl">${NUM[n-1]}</span>`:mode==='ans'?`<span class="ans">${NUM[n-1]} ${p[0]}</span>`:mode==='done'?`<span class="bl fill">${p[0]}</span>`:`<span class="bl" data-c="${encodeURIComponent(g)}">${NUM[n-1]}</span>`})};
function fillRun(box,onDone){
 const chs=box.querySelector('.pt-chs'),left=box.querySelector('.pt-left');let busy=false;
 const sync=()=>{const r=box.querySelectorAll('.bl:not(.fill)').length;if(left)left.textContent=r?`あと${r}つ`:'';if(!r){const pk=box.querySelector('.pt-pick');if(pk)pk.remove();onDone();}return r;};
 const openBl=b=>{box.querySelectorAll('.bl.open').forEach(x=>x.classList.remove('open'));b.classList.add('open');
  const p=decodeURIComponent(b.dataset.c).split('|'),ans=p[0];const o=p.slice().sort(()=>Math.random()-.5);
  chs.innerHTML=o.map(v=>`<button class="pt-ch" data-v="${encodeURIComponent(v)}">${v}</button>`).join('');K(chs);
  chs.querySelectorAll('.pt-ch').forEach(btn=>btn.onclick=()=>{if(busy)return;busy=true;const ok=decodeURIComponent(btn.dataset.v)===ans;
   chs.querySelectorAll('.pt-ch').forEach(x=>{x.disabled=true;x.classList.add(decodeURIComponent(x.dataset.v)===ans?'hit':'dim')});
   const fb=document.createElement('span');fb.className='pt-fb'+(ok?'':' miss');fb.textContent=ok?'正解！':'こっちだね';b.appendChild(fb);
   setTimeout(()=>{b.className='bl fill'+(ok?'':' miss');b.innerHTML=ans;K(b);busy=false;if(sync())openBl(box.querySelector('.bl:not(.fill)'));},ok?700:900);});};
 box.querySelectorAll('.bl').forEach(b=>b.onclick=()=>{if(!b.classList.contains('fill')&&!busy)openBl(b)});
 if(sync())openBl(box.querySelector('.bl'));
}
/* ===== 2026-10-17 ③ 共通の部品（作り方の決まり E-30・E-35・F-26・F-27・F-29〜F-35） ===== */
/* 名前（E-30・F-26）：「単元2 直線の式を求める」→「②直線の式を求める」。本の名前は BOOK に1回だけ */
const BOOK=opt.book||'中2数学 1次関数';
const CIRC='①②③④⑤⑥⑦⑧⑨';
const UTN=()=>{const m=/^単元(\d+)\s*(.*)$/.exec(UT());return m?CIRC[+m[1]-1]+m[2]:'';};
const HEAD1=()=>UTN()?`${BOOK} ${UTN()}`:BOOK;
const PNO=no=>GURU?`<span class="pno">(${no})</span>`:`<span class="pno">パターン${no}</span>`;
const HAS_RV=()=>typeof REVIEW!=='undefined'&&REVIEW&&REVIEW.items&&REVIEW.items.length>0;
/* ---- なぞり（F-35）：音は鳴らさない。英語の解説と同じく、文字数に合わせて金の下線を伸ばす。数式・穴・図は1かたまり ---- */
function wrapKC(el){const units=[];const walk=n=>{[...n.childNodes].forEach(ch=>{
  if(ch.nodeType===3){if(!ch.textContent.trim())return;const f=document.createDocumentFragment();[...ch.textContent].forEach(c=>{const s=document.createElement('span');s.className='kc';s.textContent=c;f.appendChild(s);if(c.trim())units.push(s);});ch.replaceWith(f);}
  else if(ch.nodeType===1){if(ch.classList.contains('katex')){const lv=[...ch.querySelectorAll('.katex-html *')].filter(e=>!e.children.length&&e.textContent.trim());
    if(lv.length){const R=lv.map(e=>{const r=e.getBoundingClientRect();return [e,Math.round(r.left/6),r.top];});R.sort((a,b)=>a[1]-b[1]||a[2]-b[2]);R.forEach(([e])=>{e.classList.add('kl');units.push(e);});}else{ch.classList.add('kk');units.push(ch);}}
   else if(ch.classList.contains('bl')){ch.classList.add('kk');units.push(ch);}
   else if(ch.tagName.toLowerCase()!=='svg'&&!ch.classList.contains('kc')&&!ch.classList.contains('eqn'))walk(ch);}});};walk(el);return units;}
let TRACE_RUN=0;const TRACE_MS=120;const KEYLB=/^(覚える|言葉の式|公式)$/;
function traceEls(els,my,cap){return new Promise(res=>{let ri=0;let PER=0;if(cap){PER=85;setTimeout(()=>{if(my===TRACE_RUN)res(true);},cap);}
  const nextRow=()=>{if(my!==TRACE_RUN)return res(false);if(ri>=els.length)return res(true);
   const el=els[ri++];const units=cap?[...el.querySelectorAll('.kc,.kk')].filter(u=>u.classList.contains('kk')||u.textContent.trim()):wrapKC(el);if(!units.length)return nextRow();
   if(!cap){let i=0;const row=el.closest('.pr'),lbt=row&&row.querySelector('.lb')?row.querySelector('.lb').textContent.trim():'',key=KEYLB.test(lbt),SP=TRACE_MS*(key?1.3:1);
    const W=u=>u.classList.contains('kl')?Math.max(1,Math.min(4,u.textContent.replace(/\s/g,'').length)):u.classList.contains('kk')?3:1;
    const step=()=>{if(my!==TRACE_RUN)return res(false);if(i>=units.length){if(key&&row)row.classList.add('keyf');setTimeout(()=>{units.forEach(u=>{u.classList.remove('on');u.style.transitionDuration='';});nextRow();},key?420:200);return;}
     const u=units[i++];
     if(u.classList.contains('bl')&&!u.classList.contains('fill')){u.classList.remove('lock');u.classList.add('on');if(!u.classList.contains('open'))u.click();
      const wait=()=>{if(my!==TRACE_RUN)return res(false);if(u.classList.contains('fill'))setTimeout(step,250);else setTimeout(wait,150);};wait();return;}
     const d=SP*W(u);u.style.transitionDuration=d+'ms';u.classList.add('on');setTimeout(step,d);};
    setTimeout(step,key?300:0);return;}
   const per=PER;let i=0;
   const t=setInterval(()=>{if(my!==TRACE_RUN){clearInterval(t);return res(false);}if(i>=units.length){clearInterval(t);setTimeout(()=>{units.forEach(u=>u.classList.remove('on'));nextRow();},cap?40:180);return;}units[i++].classList.add('on');},per);};
  nextRow();});}
/* ---- Point の区切りと流れ（F-30・F-31・F-35） ---- */
const PST={};const pst=pa=>PST[pa.no]||(PST[pa.no]={miss:0,seen:{}});
function autoChunks(n){if(n<=3)return [[...Array(n).keys()]];const k=Math.ceil(n/3),out=[];let s=0;for(let g=0;g<k;g++){const sz=Math.floor(n/k)+(g<n%k?1:0);out.push([...Array(sz).keys()].map(x=>x+s));s+=sz;}return out;}
function PSL(pa){if(pa._psl)return pa._psl;const ch=pa.point.chunks||autoChunks(pa.point.cards.length);const L=ch.map((ids,ci)=>({t:'chunk',ci,ids}));
 if(pa.easy){L.push({t:'ok'});(pa.easy.items||[]).forEach((x,k)=>L.push({t:'easy',k}));if(pa.easy.sort)L.push({t:'sort'});}
 if(pa.touch)L.push({t:'touch'});pa._psl=L;pa._nch=ch.length;return L;}
const firstEasy=pa=>PSL(pa).findIndex(x=>x.t==='easy'||x.t==='sort');
/* カードを区切りの画面用に描く。穴は ①② の札（押すと、その行のすぐ下に選択肢） */
function chunkCardHtml(c,ci,show){let n=0;const rows=c.rows.map((r,ri)=>`<div class="pr" data-ri="${ri}"><span class="lb ${r.lb==='文字にする'?'x':''}">${r.lb}</span><div class="pt">${r.t.replace(BLRE,(m,g)=>{n++;const a=g.split('|')[0];return show?`<span class="bl fill">${a}</span>`:`<span class="bl lock" data-c="${encodeURIComponent(g)}">${CIRC[n-1]}</span>`})}</div></div>`).join('');
 return `<div class="pc" data-card="${ci}"><div class="pch">${c.h}</div>${c.hajiki?`<div class="hj">${HAJIKI}<div class="hjt">${HJ_TXT}</div></div>`:''}${rows}</div>`;}
/* 答えの入った1行（確認でまちがえたとき・Point を見るの窓） */
function ansRowHtml(pa,ci,lb){const c=pa.point.cards[ci];if(!c)return '';const ri=lb?c.rows.findIndex(r=>r.lb===lb):-1;
 const rs=ri>=0?[c.rows[ri]]:c.rows;return `<div class="pc"><div class="pch">${c.h}</div>${rs.map(r=>`<div class="pr"><span class="lb">${r.lb}</span><div class="pt">${r.t.replace(BLRE,(m,g)=>`<span class="bl fill">${g.split('|')[0]}</span>`)}</div></div>`).join('')}</div>`;}
function shuf(a){return a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);}
function goWU(){if(GURU){GURU.pointDone=true;if(GURU.onPoint){try{GURU.onPoint();}catch(e){}}__gToTest();return;}const pa=curPat();cur.pt=PSL(pa).length;drawPhone();}
function ptNext(){const pa=curPat(),L=PSL(pa),x=L[cur.pt];
 if(x.t==='chunk'){if(x.ci<pa._nch-1){cur.pt++;return drawPhone();}
  if(!pa.easy)return goWU();cur.pt=pst(pa).miss>0?firstEasy(pa):L.findIndex(y=>y.t==='ok');return drawPhone();}
 if(cur.pt+1>=L.length)return goWU();cur.pt++;drawPhone();}
/* パートの中の進み具合（2026-10-17 15:06 川上さん：Point は題数に入らない・やさしい説明に飛ぶと、今どこか分からない） */
/* 進み具合（2026-10-19 作業4の5：全画面共通の D1＋EB にそろえた。川上さん 2026-10-18 18:46「全教材・全画面で1つの形」）。
   学ぶパート＝ 要点（Point）→ 問題（WarmUp のステップ＋Try の題の通し）→ 旗。札＝「WarmUp 2/4」「Try 3/4」「やさしい説明 2/3（寄り道）」。
   練習・もっと練習＝ 問題 → 旗。復習パート＝ 問題 → もう一度（まちがえた問題・黄）→ 旗。類題＝ 類題 → 旗。テストは番号の帯のまま。
   右はしの「N連続」は WD1CMB()（本番だけ数を返す＝live_patch で差しかえ） */
const WD1I={chk:'<path d="M5 12l5 5l10 -10"/>',bulb:'<path d="M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7"/><path d="M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3"/><path d="M9.7 17l4.6 0"/>',pen:'<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/>',book:'<path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6l0 13"/><path d="M12 6l0 13"/><path d="M21 6l0 13"/>',note:'<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-11a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1m3 0v18"/><path d="M13 8l2 0"/><path d="M13 12l2 0"/>',rep:'<path d="M4 12v-3a3 3 0 0 1 3 -3h13m-3 -3l3 3l-3 3"/><path d="M20 12v3a3 3 0 0 1 -3 3h-13m3 3l-3 -3l3 -3"/>',flag:'<path d="M5 5a5 5 0 0 1 7 0a5 5 0 0 0 7 0v9a5 5 0 0 1 -7 0a5 5 0 0 0 -7 0v-9z"/><path d="M5 21v-7"/>'};
const WD1SVG=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${WD1I[k]}</svg>`;
var WD1CMB=function(){return 0;};
function WD1(nodes,chip,ez){return window.ktSb.html(nodes,{cmb:WD1CMB(),chip:chip||'',chipCls:ez?'ez':''});}   /* 2026-11-30 進み具合は名前つきの帯（kyotsu/shinchoku.js）。前の丸と線はやめた */
const WD1G={ic:'flag',cls:'goal'};
/* 学ぶパートの問題の数＝WarmUp のステップ数＋Try の題数 */
function WD1NUM(pa){const wu=pa.parts.find(p=>p.wu),t=pa.parts.find(p=>p.k==='T');return {nw:wu&&wu.items[0]?wu.items[0].steps.length:0,nt:t?t.items.length:0};}
function PPROG(pa,g,k){if(GURU&&g==='P'){PSL(pa);return GBAR('point',{k,n:pa._nch});}PSL(pa);const S=pst(pa);if(g==='Y'||g==='T')S.ez=1;const E=pa.easy,ny=E?(E.items||[]).length+(E.sort?1:0):0;
 const {nw,nt}=WD1NUM(pa),N=nw+nt,np=pa._nch;
 if(g==='P'){const fin=k>=np;return WD1([fin?{cls:'done',ic:'bulb',t:'要点'}:{cls:'now',ic:'bulb',t:`要点 <b>${k+1}/${np}</b>`,v:k/np},{ic:'pen',t:'問題'},WD1G]);}
 if(g==='Y'||g==='T')return WD1([{cls:'now',ic:'bulb',t:'要点',v:0},{ic:'pen',t:'問題'},WD1G],g==='Y'?`やさしい説明 ${Math.min(k+1,ny)}/${ny}（寄り道）`:'さわってみよう（寄り道）',1);
 /* W＝WarmUp の k ステップ目 */
 return WD1([{cls:'done',ic:'bulb',t:'要点'},{cls:'now',ic:'pen',t:`問題 <b>${k+1}/${N}</b>`,v:k/N},WD1G],nt?`WarmUp ${k+1}/${nw}`:'');}
/* 学ぶパート以外（Try・練習・もっと練習・復習パート）の進み具合 */
function WPROG(pa,P){
 if(P.k==='T'&&pa){const {nw,nt}=WD1NUM(pa),N=nw+nt;return WD1([{cls:'done',ic:'bulb',t:'要点'},{cls:'now',ic:'pen',t:`問題 <b>${nw+cur.i+1}/${N}</b>`,v:(nw+cur.i)/N},WD1G],`Try ${cur.i+1}/${nt}`);}
 if(isRV(P)&&RV.round){const m=RV.round.length,q=RV.round.indexOf(cur.i);return WD1([{cls:'done',ic:'pen',t:'問題'},{cls:'fx',ic:'rep',t:`もう一度 <b>${q+1}/${m}</b>`,v:q/m},WD1G]);}
 const n=P.items.length;return WD1([{cls:'now',ic:'pen',t:`問題 <b>${cur.i+1}/${n}</b>`,v:cur.i/n},WD1G]);}
function drawPoint(ph,pa,P){const L=PSL(pa),x=L[cur.pt],S=pst(pa),show=typeof pvShowAns!=='undefined'&&pvShowAns&&typeof SCR!=='undefined'&&SCR.length>0;
 const top=t=>`<div class="prog"><span class="tag ${t.k}">${t.name}</span>　${PNO(pa.no)} ${pa.name}</div>`;
 if(x.t==='chunk'){const ids=x.ids;const dots=PPROG(pa,'P',x.ci)+(x.ci===0&&!GURU?`<div class="wsrole">① 学ぶ：${ROLETXT(pa,P)}${NOTE1}</div>`:'');
  const ck=pa.point.checks&&pa.point.checks[x.ci];
  ph.innerHTML=`<div class="phone wu">${top({k:'P',name:GURU?'ポイント':'Point'})}${dots}<div class="ptitle">${pa.point.title}</div><div class="chunk">${ids.map(k=>chunkCardHtml(pa.point.cards[k],k,show)).join('')}</div><button type="button" class="again">もう一度なぞる</button><div class="ckarea"></div><button class="next" style="display:none">${x.ci<pa._nch-1?'次へ':(GURU?'ぐるぐるへ':'Point おわり')}</button></div>`;
  K(ph);const box=ph.querySelector('.phone'),go=box.querySelector('.next'),ckA=box.querySelector('.ckarea');go.onclick=ptNext;
  const holes=()=>[...box.querySelectorAll('.chunk .bl')];
  const unlock=()=>holes().forEach(h=>h.classList.remove('lock'));
  const showCheck=()=>{if(!ck){go.style.display='';return;}if(ckA.innerHTML)return;
   ckA.innerHTML=`<div class="ck"><div class="ckh">確認</div><div class="ckq">${ck.q}</div><div class="pt-chs ckc"></div><div class="ckb"></div></div>`;
   const cc=ckA.querySelector('.ckc');const order=show?ck.c.map((_,i)=>i):shuf(ck.c.map((_,i)=>i));
   order.forEach(i=>{const b=document.createElement('button');b.className='pt-ch';b.innerHTML=ck.c[i];
    if(show&&i===(ck.a||0))b.classList.add('hit');
    b.onclick=()=>{if(i===(ck.a||0)){b.classList.add('hit');cc.querySelectorAll('.pt-ch').forEach(z=>z.disabled=true);ckA.querySelector('.ckb').innerHTML='';go.style.display='';}
     else{if(b.classList.contains('ng'))return;b.classList.add('ng');S.miss++;const bk=ck.back||[];ckA.querySelector('.ckb').innerHTML=`<div class="ckback">${ansRowHtml(pa,bk[0]!==undefined?bk[0]:ids[0],bk[1])}</div>`;K(ckA.querySelector('.ckb'));}};cc.appendChild(b);});
   K(ckA);if(show)go.style.display='';};
  const check=()=>{if(holes().every(h=>h.classList.contains('fill')))showCheck();};
  holes().forEach(h=>h.onclick=()=>{if(h.classList.contains('fill'))return;if(h.classList.contains('lock')){h.animate([{transform:'translateX(0)'},{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'translateX(0)'}],{duration:240});return;}
   box.querySelectorAll('.chunk .pick').forEach(z=>z.remove());box.querySelectorAll('.chunk .bl.open').forEach(z=>z.classList.remove('open'));h.classList.add('open');
   const p=decodeURIComponent(h.dataset.c).split('|'),ans=p[0];const row=h.closest('.pr');const pick=document.createElement('div');pick.className='pick pt-chs';row.after(pick);
   shuf(p).forEach(v=>{const b=document.createElement('button');b.className='pt-ch';b.innerHTML=v;b.dataset.v=encodeURIComponent(v);b.onclick=()=>{
     if(v===ans){h.className='bl fill'+(h.dataset.m?' miss':'');h.innerHTML=ans;K(h);pick.remove();const nx=holes().find(z=>!z.classList.contains('fill'));check();}
     else{if(b.classList.contains('ng'))return;b.classList.add('ng');b.disabled=true;h.dataset.m=1;S.miss++;}};pick.appendChild(b);});K(pick);});
  if(show){box.querySelectorAll('.chunk .pr').forEach(r=>{const l=r.querySelector('.lb');if(l&&KEYLB.test(l.textContent.trim()))r.classList.add('keyf');});check();return;}
  const first=!S.seen[x.ci];if(!first)unlock();
  const run=()=>{const my=++TRACE_RUN;traceEls([...box.querySelectorAll('.chunk .pr .pt')],my).then(done=>{if(done){S.seen[x.ci]=1;unlock();}});};
  box.querySelector('.again').onclick=()=>{box.querySelectorAll('.chunk .kc.on,.chunk .kk.on').forEach(z=>z.classList.remove('on'));run();};
  run();check();return;}
 if(x.t==='ok'){const q=(pa.easy&&pa.easy.okq)||`${pa.name}、分かった？`;
  ph.innerHTML=`<div class="phone wu">${top({k:'P',name:GURU?'ポイント':'Point'})}${PPROG(pa,'P',pa._nch)}<div class="okbox"><div class="okq">${q}</div><div class="two"><button class="next" data-a="ok">分かった</button><button class="next sub" data-a="ng">まだ分からない</button></div></div></div>`;
  K(ph);ph.querySelector('[data-a=ok]').onclick=goWU;ph.querySelector('[data-a=ng]').onclick=()=>{cur.pt=firstEasy(pa);drawPhone();};return;}
 if(x.t==='easy'||x.t==='sort'){const E=pa.easy,its=E.items||[];const tot=its.length+(E.sort?1:0),k=x.t==='easy'?x.k:its.length;
  const dots=PPROG(pa,'Y',k);
  let body='';
  if(x.t==='easy'){const it=its[x.k];body=`<div class="ezlead">${it.lead||''}</div>${it.fig?`<div class="ezfig">${it.fig}</div>`:''}<div class="stepq">${it.q}</div><div class="pt-chs ezc"></div>`;}
  else{const cats=E.cats||['\\(a\\)','\\(b\\)'];body=`<div class="ezlead">${E.sortq||'どちらに入るか、分けよう'}</div>${E.sort.map((w,j)=>`<div class="ezsort" data-a="${w[1]}"><span>${w[0]}</span><span class="ab">${cats.map((c,ci)=>`<button class="pt-ch" data-c="${ci}">${c}</button>`).join('')}</span></div>`).join('')}`;}
  ph.innerHTML=`<div class="phone ez">${top({k:'Y',name:'やさしい説明'})}${dots}<div class="ezcard">${body}</div><div class="fb"></div><button class="next" style="display:none">次へ</button></div>`;
  K(ph);const go=ph.querySelector('.next'),fb=ph.querySelector('.fb');go.onclick=ptNext;
  if(x.t==='easy'){const it=its[x.k],cc=ph.querySelector('.ezc');(show?it.c.map((_,i)=>i):shuf(it.c.map((_,i)=>i))).forEach(i=>{const b=document.createElement('button');b.className='pt-ch';b.innerHTML=it.c[i];
    b.onclick=()=>{if(i===it.a){b.classList.add('hit');cc.querySelectorAll('.pt-ch').forEach(z=>z.disabled=true);fb.className='fb ok';fb.innerHTML=`<div class="okm">正解！</div>${Array.isArray(it.w)?WTXT(it.w,-1):(it.w||'')}`;K(fb);go.style.display='';}else{b.classList.add('ng');b.disabled=true;}};
    if(show&&i===it.a)setTimeout(()=>b.click(),0);cc.appendChild(b);});K(cc);}
  else{const rows=[...ph.querySelectorAll('.ezsort')];let done=0;rows.forEach(r=>r.querySelectorAll('.pt-ch').forEach(b=>{b.onclick=()=>{if(r.dataset.ok)return;
     if(+b.dataset.c===+r.dataset.a){b.classList.add('hit');r.dataset.ok=1;if(++done===rows.length){fb.className='fb ok';fb.innerHTML='<div class="okm">全部正解！</div>';go.style.display='';}}else{b.classList.add('ng');b.disabled=true;}};
     if(show&&+b.dataset.c===+r.dataset.a)setTimeout(()=>b.click(),0);}));}
  return;}
 if(x.t==='touch'){ph.innerHTML=`<div class="phone ez">${top({k:'Y',name:'さわってみよう'})}${PPROG(pa,'T',0)}<div class="ezlead">${(pa.touch&&pa.touch.lead)||'\\(a\\) と \\(b\\) を動かして、直線がどう変わるか見よう'}</div><div class="eqc"></div><div class="ezfig tfig"></div>
  <div class="sl"><span>\\(a\\)（傾き）</span><input type="range" class="sa" min="-3" max="3" step="1" value="2"><b class="sav"></b></div>
  <div class="sl"><span>\\(b\\)（切片）</span><input type="range" class="sb" min="-4" max="4" step="1" value="-1"><b class="sbv"></b></div><button class="next">WarmUp へ</button></div>`;
  const sa=ph.querySelector('.sa'),sb=ph.querySelector('.sb');const d=()=>{const a=+sa.value,b=+sb.value;ph.querySelector('.sav').textContent=a;ph.querySelector('.sbv').textContent=b;ph.querySelector('.tfig').innerHTML=TGR(a,b);
   ph.querySelector('.eqc').innerHTML=`\\(y=${a===0?'':a===1?'x':a===-1?'-x':a+'x'}${a===0?b:b===0?'':(b<0?'-':'+')+Math.abs(b)}\\)`;K(ph.querySelector('.eqc'));};
  sa.oninput=d;sb.oninput=d;d();K(ph);ph.querySelector('.next').onclick=goWU;return;}
}
/* さわってみよう のグラフ（−5〜5・1マス＝1。切片の点と「右へ1・上へ a」の階段） */
function TGR(a,b){const R=5,U=22,W=(2*R+1)*U,c=W/2,X=x=>c+x*U,Y=y=>c-y*U;let s=`<svg viewBox="0 0 ${W} ${W}" width="230" height="230">`;
 for(let i=-R;i<=R;i++)s+=`<line x1="${X(i)}" y1="0" x2="${X(i)}" y2="${W}" stroke="#e5e7eb"/><line x1="0" y1="${Y(i)}" x2="${W}" y2="${Y(i)}" stroke="#e5e7eb"/>`;
 s+=`<line x1="0" y1="${c}" x2="${W}" y2="${c}" stroke="#111" stroke-width="1.6"/><line x1="${c}" y1="0" x2="${c}" y2="${W}" stroke="#111" stroke-width="1.6"/><text x="${W-10}" y="${c-6}" font-size="12" font-style="italic">x</text><text x="${c+6}" y="12" font-size="12" font-style="italic">y</text><text x="${c-12}" y="${c+14}" font-size="11">O</text>`;
 s+=`<clipPath id="tgc"><rect x="0" y="0" width="${W}" height="${W}"/></clipPath><line clip-path="url(#tgc)" x1="${X(-R-1)}" y1="${Y(a*(-R-1)+b)}" x2="${X(R+1)}" y2="${Y(a*(R+1)+b)}" stroke="#111" stroke-width="2.6"/>`;
 if(a!==0)s+=`<polyline points="${X(0)},${Y(b)} ${X(1)},${Y(b)} ${X(1)},${Y(b+a)}" fill="none" stroke="#111" stroke-width="2.4" stroke-dasharray="5 3"/><text x="${X(1)+5}" y="${Y(b+a/2)+4}" font-size="12" font-weight="700">${a>0?'上へ'+a:'下へ'+(-a)}</text><text x="${X(.5)}" y="${Y(b)+(a>0?15:-6)}" font-size="12" font-weight="700" text-anchor="middle">右へ1</text>`;
 s+=`<circle cx="${X(0)}" cy="${Y(b)}" r="5" fill="#111"/><text x="${X(0)-8}" y="${Y(b)+4}" font-size="12" font-weight="700" text-anchor="end">切片 ${b}</text>`;return s+'</svg>';}
/* ---- 紙のやさしい説明（F-34）：書き込んで答える形。QR は付けない ---- */
function easyPaper(pa,ans){const E=pa.easy;if(!E)return '';let h=`<div data-sel="p${pa.no}-Y"><div class="sec"><span class="tag Y">やさしい説明</span><span style="font-weight:400;font-size:12px">Point で分からなかったら</span></div><div class="ezp">`;
 (E.items||[]).forEach((it,k)=>{h+=`<div class="qi"><div class="qq">${CIRC[k]} ${it.lead||''}</div>${it.fig?`<div class="ezfig p">${it.fig}</div>`:''}<div class="row">${it.q}　${ans?`<span class="ans">${it.c[it.a]}</span>`:'<span class="blank"></span>'}</div></div>`;});
 if(E.sort){const cats=E.cats||['\\(a\\)','\\(b\\)'];h+=`<div class="qi"><div class="qq">${CIRC[(E.items||[]).length]} ${E.sortq||'どちらに入るか、分けよう'}（${cats.join(' か ')}を○で囲む）</div><table class="eztb">${E.sort.map(w=>`<tr><td>${w[0]}</td>${cats.map((c,ci)=>`<td class="${ans&&+w[1]===ci?'ezans':''}">${c}</td>`).join('')}</tr>`).join('')}</table></div>`;}
 return h+'</div></div>';}
/* ---- テストの結果（E-35）：全部の小問を並べ、押すと解説（なぞり）。まちがえた小問は「必ず見る」→ 見ると「見た」。全部見るまで類題は押せない ---- */
let TSEEN={};
/* 直しの進み具合（E-35 ⑦⑧・2026-10-17 02:20）：最後に受けた回の答え・見た解説・類題が済んだか。本番はサーバーに残す。モックはこの端末の中だけ */
const TKEY=opt.tkey||'kwtws_'+decodeURIComponent(location.pathname.split('/').pop())+'_'+TEST.name;
let TSTATE=null,TFRESH=false;try{TSTATE=opt.tstate!==undefined?(opt.tstate||null):JSON.parse(localStorage.getItem(TKEY)||'null');}catch(e){}
const LIVE=()=>!(typeof pvShowAns!=='undefined'&&pvShowAns);
const tSave=()=>{if(!LIVE()||!TSTATE)return;TSTATE.pass=!GURU&&!!((TEST.ver||opt.live)&&TSTATE.got>=80&&tDone(TSTATE));__tSideUpd();if(opt.onTestSubmit){__tSend();return;}try{localStorage.setItem(TKEY,JSON.stringify(TSTATE));}catch(e){}};
const RANGE=()=>TEST.range||(TEST.ver?TEST.name.replace(/\s*[ABC]$/,''):'');
const VD=v=>TEST.vers?kaiNa(v):v;   /* 2026-12-08 回の名前は kaiNa */
/* 同じ範囲の A・B・C のうち、合格したもの（この端末の記録から） */
function rangePass(){if(!TEST.ver)return null;if(opt.rangePass)return opt.rangePass();const r=RANGE();try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/^kwtws_/.test(k)||/_draft$/.test(k)||k.indexOf(r)<0)continue;const v=JSON.parse(localStorage.getItem(k)||'null');if(v&&v.pass)return k.slice(-1);}}catch(e){}return null;}
const tWrongOf=ans=>TFL.map((x,j)=>ans[j]!==x.st.a?j:-1).filter(j=>j>=0);
const tNoteOk=S=>S.v===2?!!S.note:true;
const tDone=S=>{if(!S)return false;const w=tWrongOf(S.ans);return w.every(j=>S.seen[j])&&(w.length===0||(tNoteOk(S)&&(!S.nq||S.redo)));};
function tFixHtml(){const S=LIVE()&&TSTATE?TSTATE:Object.assign({ans:tans,seen:TSEEN,redo:false,nq:REDO_PLAN.length},TLOC);const w=tWrongOf(S.ans);if(!w.length)return '<div class="tfix done">直し済み（まちがいなし）</div>';
 const sn=w.filter(j=>S.seen[j]).length;if(tDone(S))return '<div class="tfix done">直し済み</div>';
 return `<div class="tfix">直し途中：解説 ${sn} / ${w.length} 見た・ノート ${tNoteOk(S)?'済み':'まだ'}・類題 ${S.nq?(S.redo?'済み':'まだ'):'なし'}</div>`;}
function tPassHtml(got){if(GURU)return __gPass(got);if(!TEST.ver&&opt.live)return __tPassU(got);if(!TEST.ver)return '';const d=LIVE()&&TSTATE?tDone(TSTATE):false;const rp=LIVE()?rangePass():null;const nx=NEXTV(TEST.ver);
 if(got>=80)return d?`<div class="okm tpass">合格！　${RANGE()}に合格した。</div>`:`<div class="passn tpass">80点以上取れた。直し（解説・ノート・類題）が終わると、${RANGE()}に合格。</div>`;
 if(rp)return `<div class="passn tpass">${RANGE()}は ${rp} で合格している。直しをして、まちがえた所を残さないようにしよう。</div>`;
 return `<div class="passn tpass">まだ合格ではない。直しが終わったら、${VD(nx)} で80点以上を目指そう（${RANGE()}は ${TEST.vers?TEST.vers.map(VD).join('・'):'A・B・C'} のどれかで80点以上を取って直しを終えれば合格）。</div>`;}
function tSideTxt(){if(!LIVE())return '';const rp=rangePass();if(!TSTATE)return rp?`<span class="tst done">${RANGE()}は ${rp} で合格</span>`:'';const d=tDone(TSTATE);return `<span class="tst ${d?'done':''}">${TSTATE.got}点・${d?'直し済み':'直し途中'}${rp?'・範囲は合格':''}</span>`;}

/* ===== 練習の採点画面（2026-10-31 川上さん 01:24「モックで作った採点画面・完了画面・演出、モック通りに」）=====
   見本＝KWT\20261030_モック_採点ページの統一.html の「ws」。② 練習・③ もっと練習・おさらい を解き終えたら出す（① 学ぶ は出さない）。
   はじめて答えたときの○×（選ぶ問題だけ・うめる問題は数えない）で、何問正解・まちがえた問題（あなたの答え・シールの下に正解と解説）・正解した問題（たたむ）。
   全部正解は黄色の「全問正解」、それ以外は緑の「完了」。音と紙吹雪は __WO.resFx（生徒アプリ）が鳴らす */
let WREC=null,__WRESG=null,__wrCo=null;const __WO=(typeof opt!=='undefined'&&opt)||{};
const WRES_ON=g=>g==='rv'||/^p\d+[ep]$/.test(String(g));
const WGOF=n=>PGROUPS().find(x=>x.ns.indexOf(n)>=0)||null;
const __wrKey=()=>__WO.resumeKey?__WO.resumeKey+'_wres':'';
function __wrSave(){const k=__wrKey();if(!k||!__WO.live)return;try{localStorage.setItem(k,JSON.stringify({day:(new Date()).toDateString(),r:WREC}));}catch(e){}}
function __wrLoad(g){const k=__wrKey();if(!k)return null;try{const o=JSON.parse(localStorage.getItem(k)||'null');return o&&o.day===(new Date()).toDateString()&&o.r&&o.r.g===g?o.r:null;}catch(e){return null;}}
function __wrecAdd(P,ok,pick){const x=WGOF(cur.n);if(!x||!WRES_ON(x.g))return;const key=cur.n+'_'+cur.i+'_'+cur.s;
 if(!WREC||WREC.g!==x.g)WREC=__wrLoad(x.g)||{g:x.g,rows:{},ord:[]};
 /* パートの一覧・前のパートから入り直した（goPart は cur を新しく作る）＝前の記録を捨てる。同じ問題で選び直したときは cur が同じなので捨てない */
 if(cur.n===x.ns[0]&&cur.i===0&&cur.s===0&&__wrCo!==cur&&WREC.ord.length)WREC={g:x.g,rows:{},ord:[]};
 __wrCo=cur;
 if(WREC.rows[key])return;WREC.rows[key]={n:cur.n,i:cur.i,s:cur.s,ok:!!ok,p:pick};WREC.ord.push(key);__wrSave();}
const __wrP=n=>{const v=NAV[n];return v.test?null:v.rv?REVIEW:PATS[v.pi].parts[v.k];};
const __wrCV=c=>/<svg/.test(String(c))?`<span class="tfsv">${c}</span>`:c;
const __wrCVs=c=>/<svg/.test(String(c))?'（グラフ）':c;
const __WR_STK=window.ktGyo.stk;   /* 2026-11-29 段2：シールは kyotsu/saiten_gyo.js が正 */
const __WR_USER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/></svg>';
const __WR_DOWN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6l6 -6"/></svg>';
const __WR_UP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6 -6l6 6"/></svg>';
const __WR_ARR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l14 0"/><path d="M13 18l6 -6"/><path d="M13 6l6 6"/></svg>';
function __wrQ(r){const P=__wrP(r.n),it=P.items[r.i],st=it.steps[r.s],bm=P.bmap&&P.bmap[r.i],blk=bm?P.blocks[bm.b]:{};
 let q=blk.grp?`${blk.head}<div class="wr-gq">${SNB(blk,bm.k)}${it.q}</div>`:it.q,sq=STRIP(st.s||'');
 if(blk.ren)sq=`${SN(r.s)}${sq}`;else if(it.steps.length>1)sq=`ステップ${r.s+1}　${sq}`;
 const no=blk.num!=null?`${blk.num}${blk.ren?'('+(r.s+1)+')':(blk.grp&&blk.items.length>1?'('+(bm.k+1)+')':'')}`:String(r.no);
 return {P,it,st,q,sq,no};}
function wresHtml(g){const x=PGROUPS().find(y=>y.g===g),rows=WREC.ord.map(k=>WREC.rows[k]);
 const ng=[],ok=[];rows.forEach((r,j)=>{r.no=j+1;(r.ok?ok:ng).push(r);});rows.forEach(r=>{r.no=__wrQ(r).no;});const tot=rows.length,okN=ok.length,perf=okN===tot;
 const pa=g==='rv'?null:PATS[+String(g).slice(1,-1)];const sub=g==='rv'?REVIEW.name:`パターン${pa.no} ${pa.name} ${x?x.sub:''}`;
 const st=perf?['y','全問正解']:['g','完了'];
 let h=ktKc.card({lb:TEST.lb||'ワークシート',pt:`${BOOK} ${UTN()}`,sub,stamp:ktKc.stamp(st[0],st[1],'pop'),score:ktKc.score(okN,tot),state:perf?'全問正解！':null}).replace(/<\/div>$/,'')
  +`${window.ktGyo.teach({cnt:ng.length?`この下に　まちがえた問題 <b>${ng.length}</b>問`:''})}</div>`;
 let n=0;
 if(ng.length){n++;h+=`<div class="wr-sec"><div class="wr-sh"><span class="wr-n">${n}</span>まちがえた問題 <span class="wr-num">${ng.length}</span>問</div><p class="wr-ss">先生と1問ずつ確かめよう。シールをタップすると答えが出る。</p>`
  +ng.map(r=>{const Q=__wrQ(r),c=Q.st.c||[];return ktGyo.row({ok:false,no:r.no,you:(r.p==null||!c[r.p])?'未回答':null,body:`<div>${Q.q}</div>${Q.sq?`<div class="wr-sq">${Q.sq}</div>`:''}`+ktGyo.chs(c.map(t=>__wrCV(t)),r.p),ans:`<div class="wr-a"><small>正解</small>${__wrCV(c[Q.st.a])}</div><div class="wr-x">${__eRW(Q.st,__gPk(r.p))}</div>`,stk:__WR_STK});}).join('')+'</div>';}
 h+=`<div class="wr-sec">${ng.length?'':`<div class="wr-sh"><span class="wr-n">${++n}</span>まちがえた問題</div><div class="wr-allok">まちがえた問題はありません</div>`}`
  +(ok.length?`<button type="button" class="wr-fold"><span class="wr-mk ok">○</span>正解した問題 <span class="wr-num">${ok.length}</span>問<span class="wr-c">${__WR_DOWN}</span></button><div class="wr-fl"><div class="wr-bkr"><button type="button" class="wr-bk">全部はがす</button></div>${ok.map(r=>{const Q=__wrQ(r);return `<div class="wr-fr"><span class="wr-mk ok">○</span><span class="wr-no">${r.no}</span><span class="wr-p">${PLAIN(Q.it.q)}</span><span class="wr-r wr-hid">${__wrCVs((Q.st.c||[])[Q.st.a])}${__WR_STK}</span></div>`;}).join('')}</div>`:'')+'</div>';
 h+=`<button type="button" class="wr-next">つぎへ ${__WR_ARR}</button>`;
 return {h,perf};}
const wresCan=g=>!!(WRES_ON(g)&&WREC&&WREC.g===g&&WREC.ord.length&&document.getElementById('ph'));
function wresShow(g){if(!wresCan(g))return false;
 const ph=document.getElementById('ph');if(!ph)return false;const R=wresHtml(g);
 {const x=PGROUPS().find(y=>y.g===g);const sb=x&&document.querySelector(`.side .wsr[data-n="${x.ns[0]}"] .wsgo`);if(sb&&pdGet(g))sb.outerHTML=WSGO(true,'まだ');}
 ph.innerHTML=`<div class="phone wres">${R.h}</div>`;K(ph);try{if(window.ktGyo&&ktGyo.lz)ktGyo.lz(ph);if(window.ktGyo&&ktGyo.vz)ktGyo.vz(ph);}catch(eLz){}
 ph.querySelectorAll('.wr-hid').forEach(e=>e.onclick=()=>e.classList.toggle('peel'));
 const fd=ph.querySelector('.wr-fold');if(fd)fd.onclick=()=>{const a=fd.nextElementSibling;a.classList.toggle('on');fd.querySelector('.wr-c').innerHTML=a.classList.contains('on')?__WR_UP:__WR_DOWN;};
 const bk=ph.querySelector('.wr-bk');if(bk)bk.onclick=()=>{const hs=[...ph.querySelectorAll('.wr-fl .wr-hid')],all=hs.every(e=>e.classList.contains('peel'));hs.forEach(e=>e.classList.toggle('peel',!all));bk.textContent=all?'全部はがす':'全部隠す';};
 ph.querySelector('.wr-next').onclick=()=>{WREC=null;try{const k=__wrKey();if(k)localStorage.removeItem(k);}catch(e){}goPart(cur.n+1);try{ph.scrollIntoView({block:'start'});}catch(e){}};
 try{ph.scrollIntoView({block:'start'});}catch(e){}
 if(__WO.resFx){try{__WO.resFx(R.perf?'perfect':'done');}catch(e){}}
 return true;}
/* ===== 単元まとめテストの採点画面（2026-10-31・見本＝同じモックの wst）=====
   上のカード：ワークシート・単元名・テストの名前・合格の赤いはんこ（今までと同じく、80点以上で直しが終わったとき）・点数（合格は点で決めるので点のまま）と「何問中 何問正解」。
   ② 解説：先生に見せよう ＋ まちがえた問題（あなたの答え・シールの下に正解と解説）＋ 正解した問題（たたむ）。シールをはがして解説を最後まで読むと「見た」（今までの［解説 ▼］と同じ数え方） */
const __wrTNo=j=>{const x=TFL[j],b=TEST.blocks[x.b];return `${b.num}${(b.ren||(b.grp&&b.items.length>1))?'('+(x.k+1)+')':''}`;};
const __wrTCV=c=>/<svg/.test(String(c))?`<span class="tfsv">${c}</span>`:c;
/* 記録の札（2026-12-01 番号5・川上さん：タイムは全部・正答率は●点で出すテスト以外・コンボは1問ずつ答え合わせする形だけ）。かかった時間＝TSTATE.el（提出のときの TEL）。前の記録で el が無いときはタイムを出さない */
function __tTiles(ok,n,rate){const el=(typeof TSTATE!=='undefined'&&TSTATE&&TSTATE.el)||0;const h=ktKc.tiles({rate:rate&&n?Math.round(ok/n*100):null,time:el>0?el:null,play:true});return h?`<div class="wres">${h}</div>`:'';}
function __wrTHead(ok,ov,PASS,POP){const T=TEST,n=TFL.length;   /* 2026-12-01 番号5：ktKc.card */
 return `<div class="wres wr-in">${ktKc.card({lb:TEST.lb||'ワークシート',pt:(BOOK+' '+(UTN()||'')).trim(),sub:T.name,stamp:PASS?ktKc.stamp(ok===n?'y':'r',GURU?'完了':(ok===n?'全問正解':'合格'),POP?'pop':''):'',score:ktKc.pt(__eGot(ok,T)),state:ok===n?'全問正解！おめでとう':(PASS?(GURU?'この回、終わり！':'合格！'):ok*7>=n*5?'あと少しで全問正解':ok*2>=n?'半分以上できた':'解説で確かめよう'),cm:ok!==n,foot:`<div class="wr-cnt2">${n}問中 <b>${ok}</b>問正解</div>${typeof __tDelta==='function'?__tDelta(__eGot(ok,T)):''}${ov?`<div class="tover">時間切れ（制限時間を ${mmss(ov)} こえた）</div>`:''}`})}</div>`;}   /* 2026-11-17 川上さん「Aア」：点数の下の一言を全教材の結果のカードでそろえる（統一の決まり：全問正解！おめでとう・終えたら このパート（回）、終わり！・合格！／直しの途中は あと少しで全問正解・半分以上できた・解説で確かめよう） */
function __wrTeach(nw){return `<div class="wres wr-in">${window.ktGyo.teach({cnt:nw?`この下に　まちがえた問題 <b>${nw}</b>問`:''})}</div>`;}
/* 2026-11-26 答えの英文の音（要件定義書_パートのあとの先生チェック 10-31「音のボタン」・11-26 追記）。一覧＝eiken_mt\answer_audio.json（作り方＝ジョブス用\作業\20261126_まとめテストの答えの音\mk_aa.py）。英文がぴったり同じ音だけ出す（ちがう音は出さない） */
let __AA=null;if(opt.ekmt)try{(typeof window.ktJson_==='function'?window.ktJson_('eiken_mt/answer_audio.json',window.EKMT_V||'1'):Promise.reject(new Error('ktJson_'))).then(d=>{__AA=d||{};}).catch(()=>{__AA={};});}catch(e){__AA={};}
const __aaN=s=>String(s||'').toLowerCase().replace(/[.?!,]/g,'').replace(/\s+/g,' ').trim();
/* 2026-11-26 答えの音（質問A ア）：答えの英文＝「英文と和訳：」の次から英語で始まる行を全部（会話は「話し手：英文」を / でつなぐ）。並べかえは答え＋後ろの語（答えに後ろの語まで入っていればそのまま）。
   キーの作り方は ジョブス用\作業\20261126_まとめテストの答えの音\mk_aa_oto.py の key と同じ。値は音の並び（女と男など）＝毎回どちらかを鳴らす */
function __aaOf(it){if(!__AA||!it)return '';if(/eau/.test(String(it.q||'')))return '';const w=it.w||[];let L=[];
 for(let i=0;i<w.length;i++){if(String(w[i]).indexOf('英文と和訳')===0){for(let k=i+1;k<w.length;k++){const en=String(w[k]).split('　')[0].trim();if(!en||!/^[A-Za-z(“"'0-9]/.test(en))break;const m=en.match(/^([A-Za-z][A-Za-z .]{0,20})：(.+)$/);L.push(m?[m[1].trim(),m[2].trim()]:[null,en]);}break;}}
 if(!L.length&&it.ord){const A=String(it.a||'').trim(),P=String((it.ord||{}).post||'').trim();L=[[null,(!P||A.endsWith(P))?A:A+' '+P]];}
 if(!L.length)return '';const v=__AA[__aaN(L.map(x=>(x[0]?x[0]+': ':'')+x[1]).join(' / '))];if(!v)return '';return Array.isArray(v)?v.join('|'):v;}
function __aaBtn(it){const u=__aaOf(it);return u?`<button type="button" class="wr-au" data-wau="${u}">🔊 音を聞く</button>`:'';}
/* 2026-11-30 段4（質問W の C・D）：小問が2つ以上ある大問（同じ指示文の組・1つの本文に小問が続く問題）は、大問の番号と指示文・本文を、その大問の最初の行の上に1回だけ出す（まちがえた問題・正解した問題の段ごと）。行には小問の番号（札の1回だけ）と小問の中身だけ */
let __wrSeenB={};
/* 2026-12-22 川上さん 11:23「正解した問題のトグルの反応がめっちゃ悪い」：たたんだ一覧（.wr-fold の下の .wr-fl）は、前は開く前から全部の問題を作って画面に置いていた（診断テストは 60 問ぶん＝採点の画面の部品の大半）。
   いまは開いたときに作る：押したら先に矢印を変えて「読み込み中」を出し、6問ずつ足す。rows＝1問ぶんの HTML を返す関数の並び。結びつけは __wrTBind → __wfBind。診断・まとめテスト・ぐるぐる・類題で同じ1つ */
let __WF={},__WFn=0;
function __wrFold(head,rows,cls,bk){const id=++__WFn;__WF[id]=rows;return `<button type="button" class="wr-fold${cls?' '+cls:''}" data-wf="${id}">${head}<span class="wr-c">${__WR_DOWN}</span></button><div class="wr-fl">${bk?'<div class="wr-bkr"><button type="button" class="wr-bk">全部はがす</button></div>':''}</div>`;}
const __wrOkH=n=>`<span class="wr-mk ok">○</span>正解した問題 <span class="wr-num">${n}</span>問`;
function __wrTFns(js,okm){const B={};return js.map(j=>()=>{const sv=__wrSeenB;__wrSeenB=B;try{return __wrTBlk(j)+__wrTRow(j,okm);}finally{__wrSeenB=sv;}});}
function __wfBind(ph){
 ph.querySelectorAll('.wr-fold[data-wf]').forEach(b=>{const fl=b.nextElementSibling,rows=__WF[b.dataset.wf]||[];delete __WF[b.dataset.wf];let k=-1;const bk=fl.querySelector('.wr-bk');let all=false;
  const more=()=>{if(!b.isConnected)return;const wt=fl.querySelector('.wr-ld');const t=__realDoc.createElement('div');let h='';for(const e=Math.min(rows.length,k+6);k<e;k++)h+=rows[k]();t.innerHTML=h;
   const N=[...t.children];N.forEach(n=>fl.insertBefore(n,wt));N.forEach(n=>{K(n);__wrAuB(n);n.querySelectorAll('.wr-hid').forEach(e=>{e.classList.add('lz');if(all)e.classList.add('peel');e.onclick=()=>e.classList.toggle('peel');});});
   if(k<rows.length){setTimeout(more,30);return;}
   if(wt)wt.remove();try{ktGyo.vz(ph);}catch(x){}try{__mzDeco();}catch(x){}};
  b.onclick=()=>{const on=fl.classList.toggle('on');b.querySelector('.wr-c').innerHTML=on?__WR_UP:__WR_DOWN;if(!on||k>=0)return;k=0;const w=__realDoc.createElement('div');w.className='wr-ld tsd';w.textContent='読み込み中…';fl.appendChild(w);requestAnimationFrame(()=>setTimeout(more,0));};
  if(bk)bk.onclick=()=>{all=!all;fl.querySelectorAll('.wr-hid').forEach(e=>e.classList.toggle('peel',all));bk.textContent=all?'全部隠す':'全部はがす';};});}
const __wrTGrp=b=>!!((b.grp&&b.items.length>1)||b.ren);
function __wrTBlk(j){const x=TFL[j],b=TEST.blocks[x.b];if(!__wrTGrp(b)||__wrSeenB[x.b])return '';__wrSeenB[x.b]=1;return `<div class="wr-bh${b.ren?' r':''}">${DN(b.num)}<div class="wr-bhq">${b.grp?b.head:x.it.q}</div></div>`;}
function __wrTRows(js,okm){__wrSeenB={};return js.map(j=>__wrTBlk(j)+__wrTRow(j,okm)).join('');}
function __wrTRow(j,okm){const x=TFL[j],b=TEST.blocks[x.b],st=x.st,G=__wrTGrp(b);const q=G?(b.ren?'':x.it.q):(b.grp?`${b.head}<div class="wr-gq">${x.it.q}</div>`:x.it.q);const sq=b.ren?STRIP(st.s):'';
  if(__skUse(st))return ktGyo.row({ok:okm,no:G?`(${x.k+1})`:__wrTNo(j),attr:`${okm?'data-jo':'data-j'}="${j}"`,you:tans[j]===undefined?'未回答':null,peel:!okm&&GURU&&TSEEN[j],body:`${q?`<div>${q}</div>`:''}${sq?`<div class="wr-sq"${q?'':' style="margin-top:0"'}>${sq}</div>`:''}${__skH('r','t'+j)}`,ans:`<div class="wr-a"><small>正解</small></div>${__skX(st,__skH('m','t'+j))}<div class="wr-seen"${TSEEN[j]?'':' hidden'}>見た</div>`,stk:GURU&&!okm?__gSTK():__WR_STK});
  return ktGyo.row({ok:okm,no:G?`(${x.k+1})`:__wrTNo(j),attr:`${okm?'data-jo':'data-j'}="${j}"`,you:tans[j]===undefined?'未回答':null,peel:!okm&&GURU&&TSEEN[j],body:`${q?`<div>${q}</div>`:''}${sq?`<div class="wr-sq"${q?'':' style="margin-top:0"'}>${sq}</div>`:''}<div class="wr-chs${(!st.op&&!__eO(st)&&ktGyo.long(st.c))?' col':''}">${st.op?`<div class="wr-opl" style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px">${st.c.map((c,k)=>`<span>${__gCK(c,k)}</span>`).join('')}</div>`:''}${(__eM(st)&&st.op)?(tans[j]===undefined?'':__eRowsRes(st,tans[j])):__eO(st)?(tans[j]===undefined?'':`<span class="me">${__eAV(st,tans[j])}</span>`):(st.g1?`<div style="flex:0 0 100%;width:100%">${__g1h(st)}</div>`:'')+__g1c(st).map((c,k)=>`<span${__eIs(st,tans[j],k)?(' class="me'+(!okm&&__eM(st)&&__eIs(st,st.a,k)?' hit':'')+'"'):''}>${__gCK(__wrTCV(c),k)}</span>`).join('')}</div>`,ans:`<div class="wr-a"><small>正解</small>${__eAV(st,st.a,__wrTCV)}</div>${__aaBtn(x.it)}<div class="wr-x trw">${__eRW(st,__gPk(tans[j]))}</div><div class="wr-seen"${TSEEN[j]?'':' hidden'}>見た</div>`,stk:GURU&&!okm?__gSTK():__WR_STK});}   /* 2026-11-19 Pア まちがえた問題と正解した問題で同じ形 */
function __wrTList(){const ng=[],ok=[];TFL.forEach((x,j)=>(tans[j]===x.st.a?ok:ng).push(j));
 let h='<div class="wres wr-in">';
 if(ng.length)h+=`<div class="wr-sec">`+__wrTRows(ng,false)+'</div>';
 else h+=`<div class="wr-sec"><div class="wr-allok">まちがえた問題はありません</div></div>`;
 if(ok.length)h+='<div class="wr-sec">'+__wrFold(__wrOkH(ok.length),__wrTFns(ok,true),'',1)+'</div>';
 return h+'</div>';}
function __wrAuB(ph){ph.querySelectorAll('.wr-au').forEach(b=>b.onclick=e=>{e.stopPropagation();try{if(window.__wrAuEl)window.__wrAuEl.pause();const _L=String(b.dataset.wau).split('|');const a=ktAudio_(_L[Math.floor(Math.random()*_L.length)]);window.__wrAuEl=a;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(x){}});}
function __wrTBind(ph){
 try{if(window.ktGyo&&ktGyo.lz)ktGyo.lz(ph);if(window.ktGyo&&ktGyo.vz)ktGyo.vz(ph);}catch(eLz){}   /* 2026-12-17 川上さん 11:12「ア」：はがしていないシールの下を画面から外す（iPad で指で触るたびの止まりを短くする・正＝kyotsu\saiten_gyo.js lz） */
 __wrAuB(ph);
 ph.querySelectorAll('.wr-q[data-j] .wr-hid').forEach(e=>e.onclick=()=>{if(GURU&&e.classList.contains('peel'))return;e.classList.toggle('peel');if(!e.classList.contains('peel'))return;const j=+e.closest('.wr-q').dataset.j;if(TSEEN[j])return;
  const my=++TRACE_RUN;traceEls([...e.querySelectorAll('.trw .we,.trw .wn,.trw .wt,.trw .eql,.trw .eqr')],my,6000).then(done=>{
   /* 別のシールをはがして途中で止まった・途中で貼り直した＝「見た」にせず、シールを貼り直して読み直してもらう */
   if(!GURU&&(!done||!e.classList.contains('peel'))){if(!TSEEN[j])e.classList.remove('peel');return;}
   if(tans[j]!==TFL[j].st.a){TSEEN[j]=1;const s=e.querySelector('.wr-seen');if(s)s.hidden=false;tbind(ph);if(GURU||TEST.lb)__gWrUpd(ph);}});});
 __wfBind(ph);}
/* 先生に見せる解説の一覧（2026-10-21 川上さん「先生が1つの画面で、何点か・どこをまちがえたか・解説を一緒に追う」）。大問ごとに問題文を1回、その下に小問ごとの○×・あなたの答え・正解・［解説］ */
const TEACH='<div class="teach"><b>先生に見せよう</b><small>先生を呼んで、この画面で一緒に、まちがえた問題の解説を確かめよう。</small></div>';

function tbind(ph){const wrong=TFL.map((x,j)=>tans[j]!==x.st.a?j:-1).filter(j=>j>=0);
 const upd=()=>{const sc=ph.querySelector('.tsc');if(sc)sc.textContent=`${wrong.filter(j=>TSEEN[j]).length} / ${wrong.length} 見た`;const bb=ph.querySelector('.sbar .sb-s.c .sb-n b:not(.sb-k)');if(bb)bb.textContent=`${wrong.filter(j=>TSEEN[j]).length}/${wrong.length}`;if(LIVE()&&TSTATE){TSTATE.seen=Object.assign({},TSEEN);tSave();}const f=ph.querySelector('.tfix');if(f)f.outerHTML=tFixHtml();const nb=ph.querySelector('.tsgo[data-need]');if(nb){const ok=wrong.every(j=>TSEEN[j]);nb.disabled=!ok;const hn=ph.querySelector('.tsneed');if(hn)hn.hidden=ok;}const p=ph.querySelector('.tpass');if(p){const got=__eGot(TFL.filter((x,j)=>tans[j]===x.st.a).length,TEST);p.outerHTML=tPassHtml(got);}};
 ph.querySelectorAll('.tr').forEach(tr=>{const j=+tr.dataset.j,bd=tr.querySelector('.trb');tr.querySelector('.trh').onclick=()=>{bd.hidden=!bd.hidden;{const _tg=tr.querySelector('.tro');_tg.textContent=bd.hidden?'解説':'閉じる';_tg.classList.toggle('up',!bd.hidden);}
   if(!bd.hidden){if(!bd.dataset.k){K(bd);bd.dataset.k=1;}const my=++TRACE_RUN;traceEls([...bd.querySelectorAll('.trw .we,.trw .wn,.trw .wt,.trw .eql,.trw .eqr')],my,6000).then(done=>{if((done||!bd.hidden)&&tans[j]!==TFL[j].st.a){TSEEN[j]=1;const m=tr.querySelector('.must');if(m){m.textContent='見た';m.classList.add('seen');}upd();}});}};});
 upd();}

const ALLP=()=>[...(HAS_RV()?[REVIEW]:[]),...PATS.flatMap(pa=>pa.parts)];
if(HAS_RV()){REVIEW.k=REVIEW.k||'R';REVIEW.name=REVIEW.name||'復習パート';}
/* ---- アプリ ---- */
/* ===== 大問と小問（作り方の決まり E-13〜E-16・F-16） =====
   連問（it.ren）＝大問1つ。小問＝it.steps（(1)(2)(3)）
   WarmUp の連問でない問題・ステップが2つ以上の問題＝大問1つ（手助けのステップ）
   それ以外の1問で終わる問題＝となり合うものを「次の問いに答えなさい。」の大問にまとめる（小問＝(1)(2)…）
   大問番号は単元の中で通し。単元まとめテストは1から */
const STRIP=t=>String(t).replace(/^ステップ\s*\d+\s*/,'');
const PLAIN=h=>String(h).replace(/<div class="grq">[\s\S]*$/,'').replace(/<(?:div|p|br)\b[^>]*>/g,'　　').replace(/<[^>]+>/g,'').replace(/^[\s　]+/,'');   /* 2026-12-25 15:13 川上さん「丸1と丸2の間に隙間がなくて見づらい」：改行で並べた ①② は、1行にするとき間をあける */
const SHORT=t=>{t=PLAIN(t).replace(/次の問いに答えなさい。?$/,'').replace(/を(求め|選び)なさい。?$/,'').replace(/[。？?]$/,'');   /* 2026-12-25「なさい」だけを消すと「式を選び」「方程式を解き」で切れて見えた → 求める・選ぶは丸ごと消し、ほかは文の終わりまで出す */
 /* 長いときは、数式の外の区切り（。、）で切る。数式の途中では切らない */
 let vis=0,inM=false,cut=-1;for(let i=0;i<t.length;i++){if(t.startsWith('\\(',i)){inM=true;i++;continue;}if(t.startsWith('\\)',i)){inM=false;i++;vis+=3;continue;}if(!inM){vis++;if((t[i]==='。'||t[i]==='、')&&vis<=48)cut=i;}}
 if(vis<=48)return t;return cut>0?t.slice(0,cut)+'…':t;};
function mkBlocks(items,wu,start){const B=[];let g=null,num=start;
 items.forEach((it,i)=>{const n=(it.steps||[]).length;
  if(it.ren||wu||n>1){B.push({ren:!!it.ren,one:!it.ren,items:[i]});g=null;return;}
  if(!g||g.key!==(it.g||'')){g={grp:true,items:[],key:it.g||'',head:it.gh||'次の問いに答えなさい。'};B.push(g);}g.items.push(i);});
 B.forEach(b=>{if(b.grp&&b.items.length===1&&!items[b.items[0]].gh){b.grp=false;b.one=true;}b.num=++num;});
 const map=[];B.forEach((b,bi)=>b.items.forEach((i,k)=>map[i]={b:bi,k}));
 return {B,map,last:num};}
/* 選択肢の並び：正解の位置が同じに続かないように、問題文から決まる順番で並べかえる（毎回同じ並び。テストは E-10 で並べてあるので触らない。記号で選ぶ pc は並びを変えない） */
{const H=t=>{let h=7;for(const ch of String(t))h=(h*31+ch.charCodeAt(0))>>>0;return h;};let prev=-1;
 ALLP().forEach(P=>P.items.forEach(it=>it.steps.forEach(st=>{if(st.fill||st.pc||!Array.isArray(st.c)||st.c.length<2)return;
  const n=st.c.length;let sh=H(it.q+st.s)%n;if((st.a+sh)%n===prev)sh=(sh+1)%n;
  st.c=st.c.map((_,k)=>st.c[(k-sh+n)%n]);st.a=(st.a+sh)%n;prev=st.a;})));}
{let num=0;if(HAS_RV()){const r=mkBlocks(REVIEW.items,false,num);REVIEW.blocks=r.B;REVIEW.bmap=r.map;num=r.last;}PATS.forEach(pa=>pa.parts.forEach(P=>{const r=mkBlocks(P.items,P.wu,num);P.blocks=r.B;P.bmap=r.map;num=r.last;}));}
/* テストは小問を1列に並べる（1問＝5点） */
TEST.items.forEach(it=>{if(it.ren&&!it.steps)it.steps=it.subs;});
{const r=mkBlocks(TEST.items.map(it=>it.ren?it:{steps:[0],g:it.g,gh:it.gh}),false,0);TEST.blocks=r.B;TEST.bmap=r.map;}
const TFL=[];TEST.items.forEach((it,i)=>{if(it.ren)it.steps.forEach((st,k)=>TFL.push({it,st,i,k,b:TEST.bmap[i].b}));else TFL.push({it,st:it,i,k:TEST.bmap[i].k,b:TEST.bmap[i].b});});
/* 選択肢の見た目の長さ（数式の命令をのぞいた文字数）。短いときだけ3列にする */
const OPTLEN=cs=>Math.max(...cs.map(c=>String(c).replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g,'$1$2').replace(/\\[a-z]+/g,'').replace(/[\\(){} ]/g,'').length));
/* ===== クロトレの単元の一覧（戻る所の正本・作り方の決まり E-25） =====
   問題の back に 'm2c3u4p3'（中2数学 第3章 単元4 パターン3）を書く。名前はここから引くので、パターン名を変えてもテストは直さなくてよい。
   単元を新しく作ったら、ここに1行足す。クロトレに教材が無い所（前の章など）は back を書かない */
const KWT_UNITS={m2c3:{title:'中2数学 1次関数',units:{
 1:{name:'文章を式にする',file:'20261016_モック_単元ワークシート_中2数学_単元1パターン1.html',p:{1:'言葉の式を作る',2:'表で見分ける',3:'式の形で見分ける'}},
 2:{name:'直線の式を求める',file:'20261016_モック_単元ワークシート_中2数学_単元2.html',p:{1:'a と b を読み取る',2:'1点を代入して b を出す',3:'2点から求める'}},
 3:{name:'変域',file:'20261016_モック_単元ワークシート_中2数学_単元3.html',p:{1:'y の変域を求める',2:'線分のグラフを読む・かく',3:'変域から式の文字を求める'}},
 4:{name:'交点と面積',file:'20261016_モック_単元ワークシート_中2数学_単元4.html',p:{1:'2直線の交点',2:'x 軸・y 軸との交点',3:'三角形の面積',4:'中点と面積を2等分する直線'}},
 5:{name:'グラフを読む利用問題',file:'20261016_モック_単元ワークシート_中2数学_単元5.html',p:{1:'文章から式を作って使う',2:'グラフを読む・単位の直し方',3:'動点'}}}}};
const BACK=id=>{if(D.BACKN&&id&&Object.prototype.hasOwnProperty.call(D.BACKN,id))return {id,name:D.BACKN[id]};const m=/^(m\d+c\d+)u(\d+)p(\d+)$/.exec(id||'');if(!m)return null;const C=KWT_UNITS[m[1]];const U=C&&C.units[m[2]];if(!U||!U.p[m[3]])return null;return {id,u:+m[2],p:+m[3],name:`${CIRC[+m[2]-1]}${U.name} › ${U.p[m[3]]}`,file:U.file};};
const DN=n=>`<span class="dn">${n}</span>`;
const SN=k=>`<span class="sn">(${k+1})</span>`;
/* 小問が1つだけの大問では (1) を付けない */
const SNB=(b,k)=>b.items.length>1?SN(k):'';
const NAV=[];if(HAS_RV())NAV.push({rv:true});PATS.forEach((pa,pi)=>pa.parts.forEach((p,k)=>NAV.push({pi,k})));NAV.push({test:true});
let cur={n:0,i:0,s:0,pt:0},tans=[];
const curPart=()=>{const v=NAV[cur.n];return v.test?TEST:v.rv?REVIEW:PATS[v.pi].parts[v.k]};
const curPat=()=>{const v=NAV[cur.n];return (v.test||v.rv)?null:PATS[v.pi]};
const navName=n=>{const v=NAV[n%NAV.length];return v.test?TEST.name:v.rv?REVIEW.name:`パターン${PATS[v.pi].no} ${PATS[v.pi].parts[v.k].name}`};
let RV={miss:new Set(),round:null};
const isRV=P=>typeof REVIEW!=='undefined'&&P===REVIEW;
function RVORD(P,st){const o=st.c.map((_,k)=>k);if(!(isRV(P)&&RV.round))return __ord(st,o);for(let t=0;t<20;t++){const r=shuf(o);if(r.indexOf(st.a)!==o.indexOf(st.a))return r;}return o.slice(1).concat(o[0]);}
function goPart(n){RV={miss:new Set(),round:null};cur={n:n%NAV.length,i:0,s:0,pt:0};tans=[];TSEEN={};TRACE_RUN++;__enter(true);__entPass=false;appView();}
/* パートの一覧（2026-10-17 16:23 川上さん「パートがどこで分かれているか分からない。スマホの教材パートを選ぶ所を再現して」）。
   本番のワークシートを開いた画面と同じ区切り：復習パート／パターンごとに「Point・WarmUp・Try」「Exercise」「Exercise＋」／単元まとめテスト */
const PDKEY=g=>'kwtws_'+decodeURIComponent(location.pathname.split('/').pop())+'_done_'+g;
const pdGet=g=>{if(opt.done)return !!opt.done(__gPid(g));try{return localStorage.getItem(PDKEY(g))==='1';}catch(e){return false;}};
const pdSet=g=>{if(typeof LIVE==='function'&&!LIVE())return;if(opt.onPartDone){__partDone(g);return;}try{localStorage.setItem(PDKEY(g),'1');}catch(e){}};
function PGROUPS(){const G=[];if(HAS_RV())G.push({g:'rv',pno:'',name:REVIEW.name,sub:'',ns:[NAV.findIndex(x=>x.rv)]});
 PATS.forEach((pa,pi)=>{const ns=k=>NAV.findIndex(x=>x.pi===pi&&x.k===k);const ks=pa.parts.map((p,k)=>[p,k]);
  const a=ks.filter(([p])=>p.wu||p.k==='T').map(([p,k])=>ns(k)),e=ks.filter(([p])=>p.k==='E').map(([p,k])=>ns(k)),ep=ks.filter(([p])=>p.k==='EP').map(([p,k])=>ns(k));
  if(a.length)G.push({g:'p'+pi+'a',pno:PNO(pa.no),name:pa.name,sub:'Point・WarmUp・Try',ns:a});
  if(e.length)G.push({g:'p'+pi+'e',pno:PNO(pa.no),name:pa.name,sub:'Exercise',ns:e});
  if(ep.length)G.push({g:'p'+pi+'p',pno:PNO(pa.no),name:pa.name,sub:'Exercise＋',ns:ep,opt:1});});
 return G;}
/* 2026-10-17 16:35 川上さん「いいね」：パターンごとに1枚のカード。中に ①学ぶ ②練習 ③もっと練習。役割は日本語、英語の名前は小さく右に */
const NOTE1='<ul class="wsnote"><li>ノートと鉛筆を用意しよう。</li><li>計算はノートに書いてから答えを選ぼう。</li></ul>';
const ROLE={a:['学ぶ','Point・WarmUp・Try'],e:['練習','Exercise'],p:['もっと練習','Exercise＋']};
function ROLETXT(pa,P){if(P.k==='R'||(typeof REVIEW!=='undefined'&&P===REVIEW))return '前回の内容と、大事な計算のおさらい。まちがえた問題は最後にもう一度出て、全問正解で終わる';
 if(P.k==='E')return '同じやり方の問題を、1人で解く';if(P.k==='EP')return '同じやり方の問題を、もっと解いて力をつける（宿題にもなる）';
 const t=pa&&pa.parts.find(q=>q.k==='T');return `やり方を読んで、先生と一緒に1問、自分で${t?t.items.length:4}問`;}
const WSGO=(d,t,c)=>d?`<span class="wsgo"><span class="wsd ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 12l2 2l4 -4"/></svg> できた</span></span>`:`<span class="wsgo"><span class="${c||'wsd'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16l13 -8z"/></svg> ${t}</span><span class="wsar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l14 0"/><path d="M13 18l6 -6"/><path d="M13 6l6 6"/></svg></span></span>`;
/* 幅900px以上で、問題の画面・類題・テストの入口（前の結果あり）・紙の入力を左右2列にする（2026-10-20 川上さん「解説系のレイアウトが無駄」）。
   左＝問題（入口は前の結果・紙はマス）、右＝選択肢と解説と［次へ］（入口はもう一度受ける・紙はキー）。あとから足される［次へ］も右へ。スマホは何もしない */
const __W2Q=()=>{try{return window.matchMedia('(min-width:900px)').matches;}catch(e){return false;}};
function __w2(ph){if(!__W2Q())return;const P=[...ph.children].find(x=>x.classList&&x.classList.contains('phone'));if(!P||P.classList.contains('two'))return;
 const kids=[...P.children];let at=-1;
 /* 2026-12-23 19:34 川上さん「ぐるぐるタブレット横向きなのにスクロール必要なの？」：ぐるぐるの表紙（.gent）も2列（左＝表紙・右＝受け方3つ）。前は ent-prev が無いので1列のままだった */
 if(P.classList.contains('tent')){if(!P.classList.contains('gent')&&!kids.some(x=>x.classList.contains('ent-prev')))return;at=kids.findIndex(x=>x.classList.contains('ent-ask'));}
 else if(P.classList.contains('ppaper'))at=kids.findIndex(x=>x.classList.contains('ppad'));
 if(at<0)return;
 const L=document.createElement('div'),R=document.createElement('div');L.className='w2l';R.className='w2r';
 kids.forEach((x,i)=>{if(i>=at)R.appendChild(x);else if(!x.matches('.prog,.sbw,.pplead,.pdres,.ghd'))L.appendChild(x);});
 P.appendChild(L);P.appendChild(R);P.classList.add('two');
 new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1&&n.parentNode===P&&n!==L&&n!==R)R.appendChild(n);}))).observe(P,{childList:true});}
/* ===== iPad の横向きで、1画面に入らない小問だけを左＝問題・右＝選択肢に分ける（2026-12-23 20:02・20:15 川上さん「Aア」。見本＝20261223_見本1〜3_横向きで左右に分ける.png）=====
   目的（19:34）：「ぐるぐるタブレット横向きなのにスクロール必要なの？」
   決まり：分けるのは、問題と選択肢を合わせた高さが画面に入らない小問だけ。入る小問（計算だけの問題など）は今までどおり上下。カードの幅は 1000px まで（2026-11-17 に全問の左右分けをやめた元＝問題文の幅が狭い）
   分けても低くならない小問は元にもどす。並べかえ・作図・表の答え（.ch が直に無いもの）は分けない。CSS は .lr（横向き・900px 以上だけ効く）＝縦に回すと元の上下になる */
const __LRQ=()=>{try{return window.matchMedia('(min-width:900px) and (orientation:landscape)').matches;}catch(e){return false;}};
function __w2S(ph){if(!__LRQ())return;const P=[...ph.children].find(x=>x.classList&&x.classList.contains('phone'));if(!P||P.classList.contains('two')||P.classList.contains('tres')||!P.getBoundingClientRect().width)return;
 const kids=[...P.children],q=kids.find(x=>x.classList.contains('q')),T=kids.filter(x=>x.classList.contains('tsq')),H=innerHeight-(__NKR()?__NKR().ue(P):90)-14;if(!q)return;
 const isC=x=>x.matches('.ch,.g1b,.g1w'),div=c=>{const d=document.createElement('div');d.className=c;return d;},top=e=>e.getBoundingClientRect().top,btm=e=>e.getBoundingClientRect().bottom;
 const jobs=[];
 if(T.length){T.forEach(t=>{const k=[...t.children],at=k.findIndex(isC);if(t.classList.contains('lr')||at<1||!k.some(x=>x.matches('.ch,.g1b')))return;const one=T.length===1;if(btm(t)-(one?top(q):top(t))>H)jobs.push({t,L:k.slice(0,at),R:k.slice(at),one});});}
 else{const a=kids.indexOf(q),at=kids.findIndex((x,i)=>i>a&&isC(x));if(at>0&&kids.some(x=>x.matches('.ch,.g1b'))&&btm(kids[kids.length-1])-top(q)>H)jobs.push({t:null,L:kids.slice(a,at),R:kids.slice(at)});}
 if(!jobs.length)return;P.classList.add('lrw');let n=0;
 jobs.forEach(j=>{const L=div('lrl'),R=div('lrr');let t=j.t;const h0=t?btm(t)-(j.one?top(q):top(t)):btm(kids[kids.length-1])-top(q);
  if(!t){t=div('lrb');P.insertBefore(t,q);}
  const hint=j.one?kids.find(x=>x.classList.contains('tpsgh')):null;
  if(j.one){L.appendChild(q);if(hint)L.appendChild(hint);}
  j.L.forEach(x=>L.appendChild(x));j.R.forEach(x=>R.appendChild(x));t.appendChild(L);t.appendChild(R);t.classList.add('lr');
  const cap=j.one&&q.classList.contains('tpsg');
  if(cap){q.style.maxHeight='none';const over=L.getBoundingClientRect().height-H;if(over>60)q.style.maxHeight=Math.max(200,Math.floor(q.getBoundingClientRect().height-over-26))+'px';if(hint)hint.style.display=q.scrollHeight>q.clientHeight+2?'':'none';}
  if(t.getBoundingClientRect().height<h0*0.95){n++;return;}
  /* 低くならない → 元の並びにもどす */
  q.style.maxHeight='';if(hint)hint.style.display='';
  if(j.t){if(j.one){P.insertBefore(q,t);if(hint)P.insertBefore(hint,t);}j.L.concat(j.R).forEach(x=>t.appendChild(x));L.remove();R.remove();t.classList.remove('lr');}
  else{j.L.concat(j.R).forEach(x=>P.insertBefore(x,t));t.remove();}});
 if(!n)P.classList.remove('lrw');}
/* 下へ進んでも教材名・進み具合・残り時間を上に残す＝共通部品 kyotsu/nokoru.js（ktNokoru・2026-12-23 20:35）。ぐるぐるはパートと回の名前をヘッダーに足し、中の題の行（.ghd）は同じ字なので出さない。表紙（.tent・.gcov）は今までどおり */
const __NKR=()=>{try{return opt.live&&!opt.preview&&window.ktNokoru&&ktNokoru.host(root)?ktNokoru:null;}catch(e){return null;}};   /* 上に残す部品（kyotsu/nokoru.js）。ここは「どれを残すか」だけを渡す */
function __pin(ph){const N=__NKR();if(!N)return;
 N.dai([String(TEST.tag||TEST.name||'').replace(/<[^>]*>/g,'').replace('ぐるぐる ',''),(GURU&&innerWidth>=600)?__gPN():'']);
 const P=[...ph.children].find(x=>x.classList&&x.classList.contains('phone'));if(!P||P.matches('.tent,.gcov')||P.querySelector(':scope>.kt-nkr'))return;
 const b=P.querySelector(':scope>.sbw'),g=P.querySelector(':scope>.ghd'),r=P.querySelector(':scope>.prog');
 if(b){N.tome(b);if(g&&typeof opt.backList!=='function'){const t=g.querySelector('.ghs');if(!t||t.classList.contains('gtt')){if(t)b.appendChild(t);g.style.display='none';}}}
 else if(r)N.tome(r);}
function __w2Init(v){const ph=v.querySelector('#ph');if(!ph||ph.__w2o)return;const go=()=>{__w2(ph);try{__pin(ph);}catch(e){}try{__w2S(ph);}catch(e){}};ph.__w2o=new MutationObserver(go);ph.__w2o.observe(ph,{childList:true});
 ph.addEventListener('load',e=>{if(e.target&&e.target.tagName==='IMG')try{__w2S(ph);}catch(x){}},true);const rz=()=>{if(!ph.isConnected){window.removeEventListener('resize',rz);return;}try{__w2S(ph);}catch(e){}};window.addEventListener('resize',rz);}
function appView(){
 const v=document.getElementById('v-app');const G=PGROUPS();const req=G,dn=req.filter(x=>pdGet(x.g)).length;
 let side=`<div class="wsh"><div class="wst">${BOOK} ${UTN()}</div><div class="wss"><span class="wsb">ワークシート</span>できたパート ${dn} / ${req.length}</div><div class="wsbar"><i style="width:${req.length?Math.round(dn/req.length*100):0}%"></i></div></div>`;
 const row=(x,lab,sub,cnt)=>{const on=x.ns.includes(cur.n),d=pdGet(x.g);return `<button type="button" class="wsr ${on?'on':''}" data-n="${x.ns[0]}"><span class="wsm"><b>${lab}</b><span class="wsu">${sub}${cnt?`　${cnt}`:''}</span></span>${WSGO(d,'まだ')}</button>`;};
 G.filter(x=>x.g==='rv').forEach(x=>{side+=`<div class="wsc">${row(x,REVIEW.name,`前回の内容と、大事な計算のおさらい<br>${REVIEW.items.length}題・全問正解で終わり`,'')}</div>`;});
 PATS.forEach((pa,pi)=>{const gs=G.filter(x=>x.g.indexOf('p'+pi)===0);if(!gs.length)return;const rq=gs.filter(x=>!x.opt),d=rq.filter(x=>pdGet(x.g)).length;
  side+=`<div class="wsc"><div class="wsch">${PNO(pa.no)} <b>${pa.name}</b></div>`;
  gs.forEach((x,k)=>{const t=x.g.slice(-1),r=ROLE[t];const P0=NAV[x.ns[0]]&&!NAV[x.ns[0]].test&&!NAV[x.ns[0]].rv?PATS[NAV[x.ns[0]].pi].parts[NAV[x.ns[0]].k]:null;
   side+=row(x,`${CIRC[k]} ${r[0]}`,r[1],t==='a'?'':(P0?P0.items.length+'題':''));});
  side+='</div>';});
 const tn=NAV.length-1;side+=`<div class="wsc"><button type="button" class="wsr wst2 ${tn===cur.n?'on':''}" data-n="${tn}"><span class="wsm"><b>${TEST.name}</b><span class="wsu">${TFL.length}問・${TEST.min||20}分・80点で合格</span>${tSideTxt()}</span>${WSGO(false,'受ける','wsd '+__tRdy())}</button></div>`;
 v.innerHTML=`<div class="app ${opt.live?'live '+(__mv==='list'?'ml':'mq'):''}${G.length?'':' nopt'}${GURU?' gg':''}"><div class="side ws">${side}</div><div class="phw">${opt.live&&opt.innerBack!==false?'<div class="wsbk"><button type="button" class="wsbkb">← パートの一覧</button></div>':''}<div id="ph"></div></div></div>`;{const bk=v.querySelector('.wsbkb');if(bk)bk.onclick=()=>{__mv='list';appView();try{v.scrollIntoView();}catch(e){}};}
 K(v.querySelector('.side'));__w2Init(v);
 v.querySelectorAll('.side button').forEach(b=>b.onclick=()=>{__mv='q';goPart(+b.dataset.n);try{v.scrollIntoView();}catch(e){}});
 drawPhone();
}
function nextBtn(ph,P,it){
 const last=isRV(P)?(cur.s===it.steps.length-1&&(RV.round?RV.round.indexOf(cur.i)===RV.round.length-1:cur.i===P.items.length-1)&&!RV.miss.size):cur.s===it.steps.length-1&&cur.i===P.items.length-1;
 const nb=document.createElement('button');nb.className='next';nb.textContent=last?((()=>{const x=WGOF(cur.n);return x&&WRES_ON(x.g)&&x.ns[x.ns.length-1]===cur.n;})()?'結果を見る':`次へ：${navName(cur.n+1)}`):'次へ';
 nb.onclick=()=>{if(cur.s<it.steps.length-1)cur.s++;
 else if(isRV(P)){const seq=RV.round||P.items.map((_,j)=>j),pos=seq.indexOf(cur.i);
  if(pos<seq.length-1){cur.i=seq[pos+1];cur.s=0;}
  else if(RV.miss.size){RV.round=[...RV.miss].sort((a,b)=>a-b);RV.miss=new Set();cur.i=RV.round[0];cur.s=0;}
  else{const __c=wresCan('rv');__WRESG=__c?'rv':null;pdSet('rv');__WRESG=null;RV={miss:new Set(),round:null};if(__c&&wresShow('rv'))return;goPart(cur.n+1);return}}
 else if(cur.i<P.items.length-1){cur.i++;cur.s=0}else{const g=PGROUPS().find(x=>x.ns[x.ns.length-1]===cur.n);const __c=!!(g&&wresCan(g.g));if(g){__WRESG=__c?g.g:null;pdSet(g.g);__WRESG=null;}if(__c&&wresShow(g.g))return;goPart(cur.n+1);return}drawPhone()};
 ph.querySelector('.phone').appendChild(nb);
}
var drawPhone=function(){
 const P=curPart(),pa=curPat(),ph=document.getElementById('ph');
 if(P.test)return drawTest(ph);
 if(P.wu&&cur.pt<PSL(pa).length)return drawPoint(ph,pa,P);
 TRACE_RUN++;
 const it=P.items[cur.i],st=it.steps[cur.s];
 const bm=P.bmap[cur.i],blk=P.blocks[bm.b];
 const ansTxt=x=>x.fill?blHtml(x.t,'done'):x.c[x.a];
 let qh,doneSteps='',stq=STRIP(st.s);
 if(blk.ren){qh=`<div class="q">${DN(blk.num)}${it.q}<div class="sqs">${it.steps.map((x,k)=>`<div class="sq ${k<cur.s?'fin':k===cur.s?'cur':'fut'}">${SN(k)}${STRIP(x.s)}${k<cur.s?`<span class="sa">${ansTxt(x)}</span>`:k===cur.s?'<span class="now">いまここ</span>':''}</div>`).join('')}</div></div>`;stq=`${SN(cur.s)}${STRIP(st.s)}`;}
 else if(blk.grp){qh=`<div class="q">${DN(blk.num)}${blk.head}<div class="gq">${SNB(blk,bm.k)}${it.q}</div></div>`;}
 else{qh=`<div class="q">${DN(blk.num)}${it.q}</div>`;doneSteps=it.steps.slice(0,cur.s).map((x,k)=>`<div>ステップ${k+1}　${STRIP(x.s).replace(/（ ）をうめよう/,'')}：<b>${ansTxt(x)}</b></div>`).join('');if(it.steps.length>1)stq=`ステップ${cur.s+1}　${STRIP(st.s)}`;}
 const head=`<div class="prog"><span class="tag ${P.k}">${P.name}</span>　${pa?PNO(pa.no):''}${P.wu?'　（先生と一緒に）':''}${P.wu?'<button class="peek" type="button">Point を見る</button>':''}</div>${P.wu&&pa?PPROG(pa,'W',cur.s):WPROG(pa,P)}${cur.i===0&&cur.s===0&&!P.wu&&P.k!=='T'?`<div class="wsrole">${P.k==='E'?'② 練習':P.k==='EP'?'③ もっと練習':P.name}：${ROLETXT(pa,P)}${NOTE1}</div>`:''}${qh}${doneSteps?`<div class="done">${doneSteps}</div>`:''}`;
 if(st.fill){
  ph.innerHTML=`<div class="phone ${P.wu?'wu':''}">${head}<div class="stepq">${stq}</div><div class="fillbox">${blHtml(st.t,'app')}<div class="pt-left"></div><div class="pt-pick"><div class="pt-chs"></div></div></div><div class="fb"></div></div>`;
  K(ph);fillRun(ph.querySelector('.fillbox'),()=>{const fb=ph.querySelector('.fb');fb.className='fb ok';fb.innerHTML=`<div class="okm">うまった！</div>${__eRW(st,-1)}`;K(fb);nextBtn(ph,P,it);});return}
 ph.innerHTML=`<div class="phone ${P.wu?'wu':''}">${head}<div class="stepq">${blk.ren?'':stq}</div>${needCalc(st.w)?(GURU?'':CALC):''}${ktCh.html(st.c,{order:RVORD(P,st)})}<div class="fb"></div></div>`;
 K(ph);
 ph.querySelectorAll('.ch button').forEach(b=>b.onclick=()=>{
  const k=+b.dataset.k,fb=ph.querySelector('.fb');__first(P,it,st,k===st.a);__fx(k===st.a,cur.n+'_'+cur.i+'_'+cur.s,null);
  __wrecAdd(P,k===st.a,k);if(k===st.a){ktCh.mark(b.parentElement,b,true);fb.className='fb ok';fb.innerHTML=`<div class="okm">正解！</div>${__eRW(st,-1)}`;nextBtn(ph,P,it);}
  else if(isRV(P)){RV.miss.add(cur.i);ktCh.mark(b.parentElement,b,false,z=>+z.dataset.k===st.a);fb.className='fb ng';fb.innerHTML=`<div>正解は ${st.c[st.a]}（緑の枠）。解説を読もう。この問題は、あとでもう一度出る。</div>${__eRW(st,k)}`;nextBtn(ph,P,it);}
  else{b.classList.add('ng');fb.className='fb ng';fb.innerHTML='もう一度。'+(P.wu?'先生と一緒に確かめよう。<div style="font-size:13px">右上の「Point を見る」で確かめられる。</div>':'<div style="font-size:13px">式をもう一度たどってみよう。</div>');}
  K(fb);
 });
}
/* ===== スマホで横にはみ出す物を収める（2026-10-18 川上さん「Point の図がスマホではみ出す」）=====
   ①はみ出した Point の行（.pr）があるカードだけ、札を上・中身を下にして横幅を空ける ②それでもはみ出す図（SVG）は幅に合わせて縮める
   ③表・縦の式・筆算・長い数式は zoom で縮める（0.55 倍まで）。はみ出していない物は触らない＝PC の画面と紙は今までどおり */
function __gEqFit(el){if(innerWidth>600)return;const zm=(k,f)=>{const z=parseFloat(k.style.zoom||'1')||1;k.style.zoom=String(Math.max(0.5,Math.floor(z*f*1000)/1000));k.setAttribute('data-fz','1');};
 el.querySelectorAll('.eqg').forEach(g=>{for(let it=0;it<6;it++){const W=g.clientWidth;if(!W||g.scrollWidth<=W+1)break;
  /* 左の列の幅＝いちばん長い左辺、右の列＝いちばん長い右辺。合計が幅をこえた分を、長いほうの列の、長い式だけ縮めて減らす */
  const rows=[...g.querySelectorAll(':scope>.eql')].map(l=>{const r=l.nextElementSibling;const kl=l.querySelector('.katex'),kr=r&&r.classList.contains('eqr')?r.querySelector('.katex'):null;return {kl,kr,wl:kl?kl.getBoundingClientRect().width:0,wr:kr?kr.getBoundingClientRect().width:0};});
  const mL=Math.max(0,...rows.map(x=>x.wl)),mR=Math.max(0,...rows.map(x=>x.wr)),ex=mL+mR+8-W;if(ex<=0)break;const L=mL>=mR;const m=L?mL:mR,t=Math.max(m*0.5,m-ex);let n=0;
  rows.forEach(x=>{const k=L?x.kl:x.kr,w=L?x.wl:x.wr;if(k&&w>t+0.5){zm(k,t/w);n++;}});if(!n)break;}});}
function __gWide(el){el.querySelectorAll('.gbox.gwide').forEach(b=>b.classList.remove('gwide','gnar'));el.querySelectorAll('.gbox').forEach(b=>{if(!b.offsetWidth||b.classList.contains('gnar')||b.closest('.gdesk,.gphone')||getComputedStyle(b).float==='none')return;const r=b.getBoundingClientRect();let mb=r.top,x=b.nextElementSibling;while(x){const q=x.getBoundingClientRect();if(x.classList.contains('gwm')||(q.height>0&&q.top>=r.bottom-1))break;if(q.height>0)mb=Math.max(mb,q.bottom);x=x.nextElementSibling;}const gap=r.bottom-mb;if(gap>80&&gap>r.height*0.4)b.classList.add('gnar','gwide');});}function __gNar(el){const SEL='.katex,.eqn,svg:not(.garsv),table,img,.garsv path,.garsv text';const ov=(r,q)=>q.width>0&&Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1;el.querySelectorAll('.gnar').forEach(x=>x.classList.remove('gnar'));for(let t=0;t<6;t++){const C=[...el.querySelectorAll(SEL)].filter(x=>!x.closest('.gbox')).map(x=>x.getBoundingClientRect()).filter(q=>q.width>0);let ch=0;el.querySelectorAll('.gbox').forEach(b=>{if(b.classList.contains('gnar')||!b.offsetWidth||getComputedStyle(b).float==='none')return;const d=b.parentElement;const pr=d&&d.classList.contains('gdesk')?d:null;const ph=pr&&pr.nextElementSibling&&pr.nextElementSibling.classList.contains('gphone')?pr.nextElementSibling:null;if(pr&&!ph)return;const r=b.getBoundingClientRect();const e=pr&&pr.querySelector(':scope>.eqg');if((e&&e.scrollWidth>e.clientWidth+1)||C.some(q=>ov(r,q))){if(pr){pr.classList.add('gnar');ph.classList.add('gnar');}else b.classList.add('gnar');ch++;}});if(!ch)break;}}
function __fit(el){if(!el||!el.getBoundingClientRect().width)return;
 el.querySelectorAll('.pr.stk').forEach(e=>e.classList.remove('stk'));
 el.querySelectorAll('[data-fz]').forEach(e=>{e.style.zoom='';e.style.width='';e.style.height='';e.removeAttribute('data-fz');});__gNar(el);__gWide(el);
 el.querySelectorAll('.pr').forEach(pr=>{const t=pr.querySelector(':scope>.pt');if(t&&t.scrollWidth>t.clientWidth+1)pr.classList.add('stk');});
 el.querySelectorAll('.pr.stk').forEach(pr=>{const c=pr.closest('.pc');if(c)c.querySelectorAll('.pr').forEach(x=>x.classList.add('stk'));}); /* 同じカードの行は並べ方をそろえる */
 /* 入れ物＝いちばん近いブロックの箱。使える幅＝その箱の中身の右端から、この物の左端まで（行の途中から始まる数式もはかれる） */
 const box=e=>{let p=e.parentElement;while(p&&p!==el&&/^inline/.test(getComputedStyle(p).display))p=p.parentElement;return p;};
 const avl=(e,r)=>{const p=box(e);if(!p)return 1e9;const pr=p.getBoundingClientRect(),cs=getComputedStyle(p);return pr.left+p.clientLeft+p.clientWidth-(parseFloat(cs.paddingRight)||0)-r.left;};
 const C=[...el.querySelectorAll(innerWidth<=600?'svg,table,.pt>span,.katex-display,.katex':'svg,table,.eqg,.pt>span,.katex-display,.katex')].filter(e=>!(e.parentElement&&e.parentElement.closest('.katex'))&&!e.closest('.ch'));
 C.forEach(e=>{if(C.some(a=>a!==e&&a.contains(e)&&a.hasAttribute('data-fz')))return;const r=e.getBoundingClientRect();if(!r.width)return;const a=avl(e,r),w=Math.max(r.width,e.scrollWidth||0);if(!(w>a+1)||a<=0)return;
  const vb=e.tagName.toLowerCase()==='svg'&&e.viewBox&&e.viewBox.baseVal&&e.viewBox.baseVal.width;
  if(vb){e.style.width=a+'px';e.style.height=(r.height*a/r.width)+'px';}else e.style.zoom=String(Math.max(0.55,Math.floor(a/w*1000)/1000));
  e.setAttribute('data-fz','1');});
 __gEqFit(el);}
/* 描いたあと・字の読み込みのあと・幅や高さが変わったとき（答えて解説が出た・Point のなぞりで行が出た）に __fit */
function __fitL(el){if(!el)return;__fit(el);try{requestAnimationFrame(()=>__fit(el));}catch(e){}
 try{const FD=window.document;if(FD.fonts&&FD.fonts.status!=='loaded')FD.fonts.ready.then(()=>__fit(el));}catch(e){}
 if(!el.__fro&&typeof ResizeObserver!=='undefined'){let lw=0,q=0;let lh=0;el.__fro=new ResizeObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;const w=el.clientWidth,h=el.scrollHeight;if(w!==lw||h!==lh){lw=w;__fit(el);lh=el.scrollHeight;}});});el.__fro.observe(el);}}
/* ページ（問題・Point の区切り・テストの画面）が替わったら、いちばん上へ（2026-10-18 川上さん）。答えて解説が出ただけでは動かさない。
   本番は Shadow DOM の外の箱（生徒アプリの #ws-host）が動くので、外まで上って scrollTop を0にする */
function __toStrip(){const ph=document.getElementById('ph');const st=ph&&ph.querySelector('.tstrip');if(!st){__toTop();return;}try{__pin(ph);const __p=ph.querySelector('.phone>.kt-nkr');st.style.scrollMarginTop=((__p?__p.offsetHeight:0)+8)+'px';st.scrollIntoView({block:'start'});}catch(e){__toTop();}}   /* 2026-11-19 修正メモ箱 Rア */
function __toTop(){const ph=document.getElementById('ph');if(!ph)return;let e=ph;
 while(e){const p=e.parentNode;e=p&&p.nodeType===11?p.host:p;if(!e||e.nodeType!==1)break;const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowY)&&e.scrollTop>0)e.scrollTop=0;}
 try{const r=ph.getBoundingClientRect();if(window.scrollY>0&&r.top<0)window.scrollTo(0,Math.max(0,window.scrollY+r.top-8));}catch(e){}}
{const _dpF=drawPhone;let _pk=null;drawPhone=function(){const r=_dpF.apply(this,arguments);
 try{const P=curPart();const k=(P&&P.test)?['t',cur.n,cur.i,cur.s,cur.pt].join('_'):[cur.n,cur.i,cur.pt,RV&&RV.round?RV.round.join(','):''].join('_');if(k!==_pk){const _sm=!!(P&&P.test&&_pk&&cur.i<TFL.length&&_pk.split('_').slice(0,3).join('_')===k.split('_').slice(0,3).join('_'));_pk=k;if(_sm)__toStrip();else __toTop();}}catch(e){}
 __fitL(document.getElementById('ph'));return r;};}
/* WarmUp だけ Point を見られる（2026-10-16 川上さん。Try・Exercise・テストでは見せない） */
document.addEventListener('click',e=>{const b=e.target.closest('.peek');if(!b)return;const pa=curPat()||(GURU?PATS[0]:null);if(!pa)return;
 const ov=document.createElement('div');ov.className='peekov';const _P=curPart(),_st=_P&&_P.items&&_P.items[cur.i]&&_P.items[cur.i].steps[cur.s];ov.innerHTML=`<div class="peekin"><div class="peekh"><b>${GURU?'ポイント':'Point'}</b>　${pa.point.title}<button type="button" class="peekx">閉じる</button></div>${_st&&_st.pk?_st.pk.map(r=>ansRowHtml(pa,r[0],r[1])).join(''):pa.point.cards.map(c=>pointCardHtml(c,'ans')).join('').replace(/id="/g,'id="pk_').replace(/url\(#/g,'url(#pk_')}</div>`;
 document.body.appendChild(ov);K(ov);__fitL(ov.querySelector('.peekin'));ov.addEventListener('click',ev=>{if(ev.target===ov||ev.target.closest('.peekx'))ov.remove();});});
/* テストの結果：大問ごとの点と、TEST.secs（小問の数で区切る。例 [{name:'前の章',n:6},{name:'1次関数',n:14}]）ごとの点（2026-10-16 川上さん ④推奨で OK） */
function TSUM(){const T=TEST;const okAt=j=>tans[j]===TFL[j].st.a;
 const bl=T.blocks.map((b,bi)=>{const js=TFL.map((x,j)=>x.b===bi?j:-1).filter(j=>j>=0);const got=__eJs(js.filter(okAt),T);return `<tr><td>${DN(b.num)}</td><td>${(()=>{const bs=js.map(j=>(TFL[j].st.back||TFL[j].it.back)||'');if(D.BACKN){const ns=[...new Set(bs.map(x=>{const B=BACK(x);return B?B.name:'';}).filter(Boolean))];if(ns.length)return ns.join('<br>');}const B=bs.every(x=>x&&x===bs[0])?BACK(bs[0]):null;return B?B.name:(b.grp?b.head:SHORT(T.items[b.items[0]].q));})()}</td><td style="text-align:right;white-space:nowrap">${got} / ${__eJs(js,T)}</td></tr>`;}).join('');
 let sec='';if(T.secs){let j0=0;sec='<div class="tsec">'+T.secs.map(c=>{const js=[...Array(c.n).keys()].map(k=>k+j0);j0+=c.n;return `<span>${c.name} <b>${__eJs(js.filter(okAt),T)}</b> / ${__eJs(js,T)}</span>`;}).join('')+'</div>';}
 const miss={};TFL.forEach((x,j)=>{if(okAt(j))return;const B=BACK(x.st.back||x.it.back);if(!B)return;(miss[B.id]=miss[B.id]||{B,n:0}).n++;});
 const ms=Object.values(miss).sort((a,b)=>b.n-a.n).slice(0,3);
 const got=__eJs(TFL.map((x,j)=>j).filter(okAt),T);
 REDO_PLAN=GURU?__gPlan():redoPlan(ms);const nq=REDO_PLAN.reduce((a,x)=>a+x.it.steps.length,0);
 const wr=TFL.map((x,j)=>okAt(j)?-1:j).filter(j=>j>=0),rt=TFL.map((x,j)=>okAt(j)?j:-1).filter(j=>j>=0);
 return {bl,sec,ms,nq,got,wr,rt};}
/* ===== 採点後の画面（2026-10-19 川上さん「解いてる時のような感じで、何をやるのかはっきり」）=====
   上に進み具合のバー（問題を解くときと同じ・名前つきの帯）。やることを1つずつ出す：
   ①丸つけ（紙で解いたとき＝自動採点・○×入力のどちらも。2026-10-19 16:10 川上さん「丸つけして点数を書こうで統一」）→ ②解説 → ③ノート → ④類題 → 旗（このあと）。
   アプリで受けたときは①を飛ばす。どこまで済んだかは TSTATE（本番）／TLOC（モック）に残す */
let TSTEP=null,TLOC={},__tGoRead=false;
const TSR=()=>LIVE()&&TSTATE?TSTATE:TLOC;
function tSteps(R){const S=TSR(),L=[];
 if(S.paper)L.push({k:'mark',ic:'pen',t:'丸つけ',done:!!S.mark});
 if(R.wr.length){const sn=R.wr.filter(j=>TSEEN[j]).length;L.push({k:'read',ic:'book',t:'解説',done:sn===R.wr.length,c:`${sn}/${R.wr.length}`});
  L.push({k:'note',ic:'note',t:(!GURU&&S.paper)?'ノート（または問題用紙の最後の欄）に解き直し':'ノートに解き直し',done:tNoteOk(S)});   /* 2026-12-09 17:46 川上さん「イ」：解答用紙で解いたまとめテスト・章まとめは解答用紙の裏に解き直す → 2026-12-20 17:42 V ア・17:45 W ア：英検などのまとめテストは問題用紙に書く形になり裏が無い＝ノート（または問題用紙の最後の欄） */
  if(R.nq)L.push({k:'redo',ic:'rep',t:'類題',done:!!S.redo});}
 else L.push({k:'read',ic:'book',t:'解説',done:true,opt:1});
 return L;}
const TLAB=j=>{const x=TFL[j],b=TEST.blocks[x.b];return b.ren?`${DN(b.num)}${SN(x.k)}`:b.grp?`${DN(b.num)}${SNB(b,x.k)}`:DN(b.num);};
/* ノートに解き直す問題（2026-10-20 川上さん「ノートに解き直せと出るが、問題が表示されない」）：大問ごとに、大問の問題文と図（解くときと同じ）→ まちがえた小問を全文で。解説は出さない */
/* 類題の結果（2026-10-20 川上さん「どういう類題が出て、正解できたのかをその場で見たい」）。res＝[{id,h:問題の指紋,k:何問目の小問,o:1/0,p:選んだ記号}]。押すと問題・正解・解説が開く */
function redoResHtml(res){return __gRedoResHtml(res);}   /* 2026-12-01 番号5：類題の結果の一覧は __gRedoResHtml の1つ（前のまとめテスト用の一覧は消した） */
/* 終わったあとのボタン（kyotsu/owari.js・2026-12-23）。一覧・ホームは生徒アプリが渡す（window.ktHooks。先生のプレビューでは出ない） */
function __owH(n){const o=k=>!!__mzHk(k);return ktOwari.html({next:n&&n.t,list:o('owList'),home:o('owHome'),again:'もう一回やる',cls:{next:'gnx',again:'tagain'},attr:{next:n&&n.r?`data-r="${n.r}"`:''}});}
/* 類題は、宿題の提出日を1回押すまで待たせる（2026-12-31 19:16 川上さん「推奨で」・修正メモ箱 ieen）。欄が出たときだけ。候補が無い・読めない・送れないときは欄の部品が 0 を返すか、何も言わない＝待たせない */
function __tdWait(ph,v){const b=ph.querySelector('.redogo'),c=b&&b.closest('.tstep');if(!c)return;b.disabled=!!v;let m=c.querySelector('.tdwm');if(v&&!m){m=document.createElement('div');m.className='tdwm';m.textContent='日にちを押すと、ここから解ける';c.appendChild(m);}if(!v&&m)m.remove();[...c.children].forEach(e=>{if(!e.classList.contains('tsh')&&!e.classList.contains('tdwm'))e.style.display=v?'none':'';});c.style.opacity=v?'.75':'';}
function __owB(ph){const td=ph.querySelector('.td-slot'),tf=td&&LIVE()&&__mzHk('tdSlot');if(tf&&TEST)try{tf(td,TEST.part_id,!!td.dataset.ln,td.dataset.wt?v=>__tdWait(ph,v):null);}catch(e){}   /* 宿題の提出日を選ぶ欄（kyotsu/teishutsu.js・本体が置く）2026-12-24。解説・解き直しの間は1行の知らせだけ（data-ln）・解き直しが終わったら選ぶ欄（川上さん 12-25 17:09「CMア」） */
 [['.ow-l','owList'],['.ow-h','owHome']].forEach(([q,k])=>{const b=ph.querySelector('.ow '+q);if(b)b.onclick=()=>{const f=__mzHk(k);if(f)f();};});
 const gx=ph.querySelector('.gnx[data-r]');if(gx)gx.onclick=()=>{if(GURU&&GURU.onNext)GURU.onNext(gx.dataset.r);};
 const ag=ph.querySelector('.tagain');if(ag)ag.onclick=()=>{if(!(opt.live&&LIVE()))TFRESH=true;TSTEP=null;goPart(cur.n);};}
function drawTRes(ph,ok,ov){const T=TEST,R=TSUM(),S=TSR(),L=tSteps(R),pp=S.paper||'';
 if(__tGoRead){__tGoRead=false;const j=L.findIndex(x=>x.k==='read');if(j>=0)TSTEP=j;}
 if(TSTEP===null||TSTEP>L.length){const i=L.findIndex(x=>!x.done&&!x.opt);TSTEP=i<0?L.length:i;}
 const at=TSTEP,st=L[at];
 const bar=GBAR2(L.map((x,i)=>({cls:i===at?'now':x.done?'done':'',ic:x.ic,t:(i===at&&x.k==='read'&&!x.opt)?`解説 <b>${x.c}</b>`:x.t,v:(i===at&&x.k==='read'&&!x.opt&&/^(\d+)\/(\d+)$/.test(String(x.c)))?(+RegExp.$1)/Math.max(1,+RegExp.$2):0})).concat((at<L.length&&L.every(x=>x.done||x.opt))?[{t:GURU?'完了':'直し済み'}]:[]));   /* 2026-11-30 ゴールの四角はやめた。全部終わったあとに前の段を見返しているときだけ「完了」を出す（押すと完了の画面へ戻る） */
 const head=GURU?'':`<div class="trs"><div class="score">${GURU?`${ok}<span> / ${TFL.length}問 正解</span>`:`${__eGot(ok,T)}点 <span>／100点</span>`}</div>${__tDelta(__eGot(ok,T))}${ov?`<div class="tover">時間切れ（制限時間を ${mmss(ov)} こえた）</div>`:''}${ok===TFL.length?'<div class="okm" style="text-align:center">全問正解！おめでとう</div>':''}</div>`;
 const no=at+1,card=(t,d,body,btn)=>`<div class="tstep tcur"><div class="tsh"><span class="tsno">${no}</span>${t}</div>${d?`<div class="tsd">${d}</div>`:''}${body||''}${btn||''}</div>`;
 /* ①を飛ばしたときは、なぜ飛ばしたかを1行で */
 const lead='';
 let h='';
 const PASS=!st&&(GURU?true:R.got>=80)&&tDone(Object.assign({ans:tans,seen:TSEEN},S)),POP=PASS&&!S.stamp;
 if(!st){h=(GURU&&!R.wr.length?__gWrTeach(0,false)+`<div class="tstep">${__wrTList()}</div>`:'')+`<div class="tstep tcur tnext"><div class="tsh">次にやること</div>${tPassHtml(R.got)||`<div class="passn tpass">${R.wr.length?(tDone(Object.assign({ans:tans,seen:TSEEN},S))?'直し済み。':'直しが残っている。上のバーで残りを確かめよう。'):'直し済み。'}</div>`}${tFixHtml()}${S.redo_res&&S.redo_res.length?`<details class="tdet rdbox"><summary>類題の結果を見る（${GURU?(()=>{const a=S.redo_res.filter(r=>r.r!==2),b=S.redo_res.filter(r=>r.r===2);return a.filter(r=>r.o).length+' / '+a.length+'問 正解'+(b.length?'・もう1問 '+b.filter(r=>r.o).length+' / '+b.length:'');})():S.redo_res.filter(r=>r.o).length+' / '+S.redo_res.length+'問 正解'}）</summary>${redoResHtml(S.redo_res)}</details>`:''}${T.diag?'':'<div class="td-slot"></div>'}${__owH(GURU?__gNext():null)}</div><details class="tdet tsec"><summary>大問ごとの点</summary>${R.sec}<table class="tsum">${R.bl}</table></details>`;}
 else if(st.k==='mark'){const rows=T.blocks.map((b,bi)=>`<div class="tmr"><div class="tmn">${DN(b.num)}</div><div class="tmc">${tJs(bi).map(j=>{const o=tans[j]===TFL[j].st.a;const sb=b.ren?SN(TFL[j].k):b.grp?SNB(b,TFL[j].k):'';return `<span class="tmx ${o?'o':'x'}">${sb}<b>${o?'○':'×'}</b></span>`;}).join('')}</div></div>`).join('');
  h=card('丸つけして点数を書こう',`答えを書いた紙${GURU?'（プリント・ノート）':'（解答用紙・ノート・プリント）'}に○×をつけて、${GURU?`上に <b>${ok} / ${TFL.length}</b> と書こう（${TFL.length}問中 ${ok}問 正解）。`:`上に <b>${__eGot(ok,T)}点</b> と書こう。`}`,`<div class="tmk">${rows}</div>`,`<button class="next tsgo" data-go="mark">丸つけした</button>`);}
 else if(st.k==='read'&&GURU){h=__gReadCard(R,no);}
 else if(st.k==='read'&&!st.opt){const all=R.wr.every(j=>TSEEN[j]);
  h=__wrTeach(R.wr.length)+card(`まちがえた問題の解説を読もう<span class="tsc">${R.wr.filter(j=>TSEEN[j]).length} / ${R.wr.length} 見た</span>`,'×の問題のシールをタップすると、正解と解説が出る。×の解説を全部読むと、次へ進める。',__wrTList(),`${TEST.lb?`<button type="button" class="next tsgo gwnx${all?'':' left'}" data-go="read">${all?'つぎへ':__gLeftT(R.wr.filter(j=>!TSEEN[j]).length)}</button>`:`<div class="tsneed" ${all?'hidden':''}>まだ読んでいない解説がある</div><button class="next tsgo" data-go="read" data-need="1" ${all?'':'disabled'}>次へ</button>`}`);}
 else if(st.k==='read'){h=__wrTeach(0)+card('解説を見よう','全問正解。先生に見せてから、次へ進もう。',__wrTList(),`<button class="next tsgo" data-go="read">次へ</button>`);}
 else if(st.k==='note'){h=`<div class="tstep tcur">${__gNoteCard(R)}</div>`;}   /* 2026-12-04 修正メモ箱 n50mg：英検まとめ・章まとめも ぐるぐると同じ解き直しの部品に（前の tNoteHtml は選択肢を出していなかった） */
 else if(st.k==='redo'&&S.redo){h=`<div class="tstep tcur"><div class="tsh">類題の結果</div>${__gRedoResHtml(S.redo_res||[],false)}</div>`;}
 else if(st.k==='redo'){h=card('類題を解こう',`まちがえた所から ${R.nq}問。同じ型の問題で、できるようになったかを確かめる。`,((!GURU&&S.paper)?'<div class="gnfx"><b>類題もノート（または問題用紙の<span class="gnR">最後の欄</span>）に解く</b></div>':'')+R.ms.map(m=>`<div class="redor"><span>${m.B.name}</span><span class="redon">× ${m.n}問</span></div>`).join(''),`<button type="button" class="next redogo" data-n="${R.nq}">${__gRMid()||`類題 ${R.nq}問`}</button>`)+((S.redo_res&&S.redo_res.length)?`<div class="tstep tcur"><div class="tsh">ここまでの類題の結果</div>${__gRedoResHtml(S.redo_res,false)}</div>`:'');}
 const back=(at>0&&st)?`<button type="button" class="tsback">← ひとつ前にもどる</button>`:'';
 if(POP){S.stamp=true;if(LIVE()&&TSTATE)tSave();if(GURU&&opt.resFx){const lv=ok===TFL.length?'perfect':'done';setTimeout(()=>{try{opt.resFx(lv,{t:lv==='perfect'?'全問正解':'完了',score:ok,total:TFL.length});}catch(e){}},0);}}
 ph.innerHTML=`<div class="phone tres">${GURU?'':`<div class="prog"><span class="tag X">${T.tag||T.name}</span></div>`}${GURU?__gWrCard(T.name,ok,TFL.length,PASS?(ok===TFL.length?['y','全問正解']:['g','完了']):null,POP):__wrTHead(ok,ov,PASS,POP)}${__tTiles(ok,TFL.length,!!GURU)}${bar}${lead}${st&&st.k!=='redo'&&!T.diag?'<div class="td-slot" data-ln="1"></div>':''}${st&&st.k==='redo'&&!S.redo&&!T.diag?'<div class="td-slot" data-wt="1"></div>':''}${h}${st&&st.k==='redo'&&S.redo&&!T.diag?'<div class="td-slot"></div>':''}${back}</div>`;
 K(ph);tbind(ph);__wrTBind(ph);
 __owB(ph);
 ph.querySelectorAll('.tsgo').forEach(b=>b.onclick=()=>{const k=b.dataset.go,S=TSR();if(k==='note'){const w=__skWait(b);if(w.length){const t=ph.getRootNode().querySelector('[data-skg="'+w[0]+'"]');try{(t||b).scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}let m=b.parentElement.querySelector('.skwmsg');if(!m){m=document.createElement('div');m.className='skwmsg gwtip';b.insertAdjacentElement('beforebegin',m);}m.textContent='作図の解き直しを、最後までかいてから押す（あと '+w.length+' 問）';return;}}if(k==='mark')S.mark=true;if(k==='note')S.note=true;if(LIVE()&&TSTATE)tSave();TSTEP=null;drawTRes(ph,ok,ov);try{ph.scrollIntoView({block:'start'});}catch(e){}});
 if(GURU||TEST.lb)__gWrNav(ph);
 const bk=ph.querySelector('.tsback');if(bk)bk.onclick=()=>{TSTEP=at-1;drawTRes(ph,ok,ov);};
 {try{__gBarNav(ph,L,at,i=>{TSTEP=i;drawTRes(ph,ok,ov);try{ph.scrollIntoView({block:'start'});}catch(e){}});}catch(e){}}}
/* ===== スタート診断（2026-11-24 川上さん・決まり ぐるぐる英語_作り方の決まり.md の E2〜E15。見本＝KWT 直下 20261124_モック_スタート診断.html）=====
   TEST.diag があるテストは、採点のあとこの画面を出す（まとめテストの「丸つけ→解説→解き直し→類題」は使わない＝E10）。
   ・学習するパートは自動で決める（E15）：区切りが line 問未満ならその区切りのパートを学習。ただしパートの判定をする区切り（part）で、all 問以上出したパートを全問正解していれば「診断で合格」。
     区切りが line 問以上でも、パートの判定をする区切りで1つのパートを miss 問以上まちがえていれば学習
   ・先生の調整（E14）：パートの行を2秒長押し→「先生用のコマンドです。実行してよいですか？」→ 学習する／診断で合格 を入れかえる。画面に説明は出さない
   ・見直し（E10）：飛ばすパート（診断で合格）でまちがえた問題を上に出し、シールで先生と確かめる。学習するパートのまちがいは「これから習う所」に畳む
   ・記録：TSTATE.dg＝{learn:[学習するパートの番号], adj:{番号:'月/日'}, ok:見直しが済んだら1}。サーバー（ekmt_state）に送り、一覧と先生画面が読む */
const __dgOk=j=>tans[j]===TFL[j].st.a;
function __dgAuto(){const G=TEST.diag,cnt={},got={};TFL.forEach((x,j)=>{const n=+x.it.sp;cnt[n]=(cnt[n]||0)+1;got[n]=(got[n]||0)+(__dgOk(j)?1:0);});
 const L=[],sec=[];G.secs.forEach((s,si)=>{const sc=s.parts.reduce((a,n)=>a+(got[n]||0),0),tot=s.parts.reduce((a,n)=>a+(cnt[n]||0),0),pass=sc>=G.line;sec.push({sc,tot,pass});
  s.parts.forEach(n=>{let l=!pass;if(s.part){if(!pass&&(cnt[n]||0)>=G.all&&got[n]===cnt[n])l=false;if(pass&&(cnt[n]||0)-(got[n]||0)>=G.miss)l=true;}if(l)L.push(n);});});
 return {L,sec,cnt,got};}
function __dgState(){const S=TSR();const A=__dgAuto();
 if(!S.dg||!Array.isArray(S.dg.learn)){S.dg={learn:A.L.slice(),adj:{},ok:0};if(LIVE()&&TSTATE)tSave();}
 return {S,A,learn:new Set(S.dg.learn.map(Number))};}
const __dgNm=n=>{const p=TEST.diag.parts[n]||{};return p.sn!=null?String(p.sn):String(p.name||'').replace(/（[\s\S]*$/,'');};   /* 2026-12-17 英検の診断テスト：sn（回の名前を外した名前）があれば使う。無ければ今までどおり「（」で切る（スタート診断） */
function drawDiag(ph,ok,ov){const G=TEST.diag,{S,A,learn}=__dgState(),n=TFL.length;
 const order=[];G.secs.forEach(s=>s.parts.forEach(p=>order.push(p)));const LL=order.filter(p=>learn.has(p)),first=LL[0];
 const wr=TFL.map((x,j)=>__dgOk(j)?-1:j).filter(j=>j>=0),up=wr.filter(j=>!learn.has(+TFL[j].it.sp)),dn=wr.filter(j=>learn.has(+TFL[j].it.sp));
 const adj=S.dg.adj||{};
 let h=`<div class="wres wr-in">${ktKc.card({lb:TEST.lb||'英検',pt:BOOK||'',sub:TEST.name,score:ktKc.score(ok,n),foot:ov?`<div class="tover">時間切れ（制限時間を ${mmss(ov)} こえた）</div>`:''})}</div>${__tTiles(ok,n,true)}`;   /* 2026-12-01 番号5：ktKc.card・記録の札（正答率・タイム） */
 h+=__wrTeach(up.length);   /* 2026-11-26 決まり E16：結果カードのすぐ下（ほかの教材と同じ順） */
 h+=`<div class="dg-plan"><div class="dg-pl">あなたが学習するパート</div><div class="dg-pt1">${first?`まずは No.${first}　${__dgNm(first)} から`:'全部合格！ まとめテストに進もう'}</div>${LL.length?`<div class="dg-pc">${LL.length}パートを学習する（No.${LL.join('・')}）</div>`:''}</div>`;
 h+=G.secs.map((s,si)=>{const q=A.sec[si];return `<div class="dg-sec"><div class="dg-sh"><span class="dg-sn">${si+1}　${s.name}</span><span class="dg-ss ${q.pass?'ok':'ng'}">${q.sc}/${q.tot}</span></div>`
  +s.parts.map(p=>{const l=learn.has(p),here=p===first;return `<div class="dg-pr" data-p="${p}"><span class="dg-no">No.${p}</span><span class="dg-nm">${__dgNm(p)}${adj[p]?'<span class="dg-tm">先生</span>':''}</span><span class="dg-ox">${A.got[p]||0}/${A.cnt[p]||0}</span><span class="dg-pill ${l?(here?'here':'lr'):'ps'}">${l?(here?'ここから':'学習する'):'診断で合格'}</span></div>`;}).join('')+'</div>';}).join('');
 h+=`<div class="wres wr-in"><div class="wr-sec dg-rv"><div class="wr-sh">飛ばすパートでまちがえた問題 <span class="wr-num">${up.length}</span>問</div>${up.length?`<p class="wr-ss">先生と1問ずつ確かめよう。シールをタップすると答えが出る。</p>`+__wrTRows(up,false):'<div class="wr-allok">ありません</div>'}</div>`;
 if(dn.length)h+='<div class="wr-sec">'+__wrFold(`<span class="wr-mk ng">×</span>これから習う所のまちがい <span class="wr-num">${dn.length}</span>問<span class="dg-fs">パートで習います</span>`,__wrTFns(dn,false),'dg-fold',0)+'</div>';
 const okj=TFL.map((x,j)=>__dgOk(j)?j:-1).filter(j=>j>=0);
 if(okj.length)h+='<div class="wr-sec">'+__wrFold(__wrOkH(okj.length),__wrTFns(okj,true),'dg-okf',1)+'</div>';   /* 2026-11-26 決まり E16 */
 h+=`<button type="button" class="next dgnx gwrnx"></button><div class="dg-ow" style="display:none">${__owH(first?{t:`No.${first}　${__dgNm(first)}`}:null)}</div></div>`;
 ph.innerHTML=`<div class="phone tres"><div class="prog"><span class="tag X">${TEST.tag||TEST.name}</span></div>${h}</div>`;
 K(ph);tbind(ph);__wrTBind(ph);
 ph.querySelectorAll('.wr-q[data-j]').forEach(q=>{if(TSEEN[+q.dataset.j]){const e=q.querySelector('.wr-hid');if(e)e.classList.add('peel');}});
 const nb=ph.querySelector('.dgnx'),ow=ph.querySelector('.dg-ow');__owB(ph);
 const left=()=>[...ph.querySelectorAll('.dg-rv .wr-q[data-j]')].filter(q=>!TSEEN[+q.dataset.j]);
 let nt='';const upd=()=>{const L=left(),t=L.length?__gLeftT(L.length):'-';if(t!==nt){nt=t;nb.textContent=t;nb.classList.toggle('left',!!L.length);nb.style.display=L.length?'':'none';ow.style.display=L.length?'none':'';}   /* 2026-12-22 変わったときだけ書く（前は 0.5 秒ごとに毎回書き直し、そのたびにふりがなと並べ直しが走っていた） */
  if(!L.length&&!S.dg.ok){S.dg.ok=1;if(LIVE()&&TSTATE)tSave();}};
 upd();const tm=setInterval(()=>{if(!nb.isConnected){clearInterval(tm);return;}upd();},500);
 nb.onclick=()=>{const L=left();if(L.length){try{L[0].scrollIntoView({behavior:'smooth',block:'center'});}catch(x){}}};
 const gn=ow.querySelector('.ow-n');if(gn)gn.onclick=()=>{
  const pid=first&&G.parts[first]?G.parts[first].pid:'';if(opt.openPart&&pid){try{opt.openPart(pid);}catch(e){console.log(e);}}else if(opt.openPart){try{opt.openPart('');}catch(e){}}};
 /* 先生用の隠し操作（章まとめテストの放送ボタンの戻し方と同じ＝2秒長押し→確認） */
 let lpT=0,lpX=0,lpY=0;const lpC=()=>{clearTimeout(lpT);lpT=0;};
 ph.querySelectorAll('.dg-pr').forEach(r=>{r.addEventListener('pointerdown',e=>{lpC();lpX=e.clientX;lpY=e.clientY;
   lpT=setTimeout(()=>{lpT=0;if(!window.confirm('先生用のコマンドです。\n実行してよいですか？'))return;const p=+r.dataset.p,s2=new Set(S.dg.learn.map(Number));if(s2.has(p))s2.delete(p);else s2.add(p);
    S.dg.learn=order.filter(x=>s2.has(x));const au=new Set(A.L);S.dg.adj=Object.assign({},S.dg.adj||{});if(au.has(p)===s2.has(p))delete S.dg.adj[p];else{const d=new Date();S.dg.adj[p]=(d.getMonth()+1)+'/'+d.getDate();}
    S.dg.ok=0;if(LIVE()&&TSTATE)tSave();clearInterval(tm);drawDiag(ph,ok,ov);const r2=ph.querySelector(`.dg-pr[data-p="${p}"]`);if(r2)try{r2.scrollIntoView({block:'center'});}catch(x){}},2000);});
  r.addEventListener('pointerup',lpC);r.addEventListener('pointercancel',lpC);r.addEventListener('pointerleave',lpC);r.addEventListener('pointermove',e=>{if(lpT&&(Math.abs(e.clientX-lpX)>40||Math.abs(e.clientY-lpY)>40))lpC();});
  r.addEventListener('contextmenu',e=>e.preventDefault());});
 try{ph.scrollIntoView({block:'start'});}catch(e){}}
function __dgEnt(S){const G=TEST.diag,dt=__entDate(S.at),md=S.paper==='ox'?'○×入力':S.paper==='sym'?'自動採点':'クロトレで解いた';
 /* 川上さん指示(2026-12-19 15:37 質問R ア)：前の結果は受けたときの点（S.got）を出す＝英検タブの帯と同じ。前は残った答えを今の問題で採点し直していて、問題を作り直したあと帯（49）と表紙（29）が食いちがった。got が無い古い記録だけ今までどおり数え直す */
 const ok=(S.got!=null&&isFinite(+S.got)&&!TEST.wpt)?Math.round(+S.got/(TEST.pt||1)):TFL.filter((x,j)=>(S.ans||[])[j]===x.st.a).length,dg=S.dg||null,LL=dg&&Array.isArray(dg.learn)?dg.learn.map(Number):null,f=LL&&LL[0];
 return `<div class="ent-prev"><div class="ent-ph">前の結果${dt?'（'+dt+'）':''}</div><div class="ent-sc">${ok} / ${TFL.length}問<small>${md}</small></div>`
  +`<span class="ent-tag ${dg&&dg.ok?'ok':'fx'}">${dg&&dg.ok?'見直し済み':'見直しの途中'}</span>`
  +(LL?`<div class="ent-dg">${LL.length?`学習する ${LL.length}パート → No.${f} ${__dgNm(f)} から`:'全部合格'}</div>`:'')
  +`<button type="button" class="ent-big" data-e="cont">結果と見直しを見る</button></div>`;}
{const _dT=drawTRes;drawTRes=function(ph,ok,ov){if(TEST.diag)return drawDiag(ph,ok,ov);return _dT.apply(this,arguments);};}
/* ===== 2026-11-29 共通部品化 段3 順5 ④：みんなの正答率と難問クリア（正本＝ジョブス用\仕様書\要件定義書_みんなの正答率_Kurofune-Word-Trainer.md）=====
   ・出すのは採点のあと。問題ごとの行の、自分の答えの下に「みんなの正答率 ◯%」。サーバーが決まった回数以上解かれた問題だけ返す（返らない問題には何も出さない）
   ・難問（正答率が hard 未満）を正解した行には札「難問クリア！」。採点した直後だけ、点数の下に「難問クリア ◯問」を出し、ほかの音と演出が落ち着いてから 1→2→3 とピーンと光る（5回まで）
   ・正答率と音は本体から受け取る（window.ktHooks.rates・pin。opt.rates・opt.pin でも渡せる）。無いとき（先生画面のプレビューなど）・読めなかったときは何も出さない
   ・問題の名前＝回の id ＋ '#' ＋ 問題の番号（提出のときにサーバーへ送る miss_no と同じ番号） */
let __mzFresh=false,__mzP={},__mzT=[],__mzN={};
const __mzHk=k=>{try{return opt[k]||(window.ktHooks&&window.ktHooks[k])||null;}catch(e){return null;}};
/* 問題の番号が 1〜問題数 に1つずつそろっているときだけ出す（サーバーは 1〜問題数 と、まちがえた番号 miss_no で数えるため） */
function __mzNos(){return TFL.map((x,j)=>+(x.it.no||(j+1)));}
function __mzNoOk(){const s={};return __mzNos().every(n=>n>=1&&n<=TFL.length&&n===Math.floor(n)&&!s[n]&&(s[n]=1));}
function __mzGet(){const pid=TEST&&TEST.part_id,f=__mzHk('rates');if(!pid||!f||!LIVE()||!__mzNoOk())return null;
 if(!__mzP[pid]){let p=null;try{p=Promise.resolve(f(pid,TFL.length,__mzNos())).then(r=>(__mzP[pid].v=(r&&r.m)?r:null)).catch(()=>null);}catch(e){p=Promise.resolve(null);}__mzP[pid]={p:p,v:undefined};}
 return __mzP[pid];}
function __mzDeco(){try{const g=__mzGet();if(!g)return;
  if(g.v===undefined){const pid=TEST.part_id;g.p.then(()=>{try{if(TEST&&TEST.part_id===pid&&sh.querySelector('.wr-q'))__mzDeco();}catch(e){}});return;}
  const R=g.v;if(!R||!R.m)return;const hard=+R.hard||70;let nh=0;
  TFL.forEach((x,j)=>{const r=R.m[String(x.it.no||(j+1))];if(r==null)return;const ok=tans[j]===x.st.a,hd=ok&&r<hard;if(hd)nh++;
   const q=sh.querySelector('.wr-q[data-j="'+j+'"],.wr-q[data-jo="'+j+'"]'),qb=q&&q.querySelector('.wr-qb');if(!qb||qb.querySelector('.mz-rate'))return;
   const d=__realDoc.createElement('div');d.className='mz-rate';d.innerHTML='みんなの正答率 <b>'+(+r)+'%</b>'+(hd?'<span class="mz-hard">難問クリア！</span>':'');qb.appendChild(d);});
  const fresh=__mzFresh;__mzFresh=false;const pid0=TEST.part_id;if(fresh)__mzN[pid0]=nh;
  if(!nh||__mzN[pid0]!==nh)return;   /* 札は、採点してからこの画面を開いている間だけ出す（描き直しても残す）。あとで開き直したときは出さない */
  const sc=sh.querySelector('.wr-score');if(!sc||sh.querySelector('.mz-hcw'))return;
  if(!fresh){const w0=__realDoc.createElement('div');w0.className='mz-hcw';w0.innerHTML='<span class="mz-hc in">難問クリア <b>'+nh+'</b> 問</span>';sc.parentNode.insertBefore(w0,sc.nextSibling);return;}
  const w=__realDoc.createElement('div');w.className='mz-hcw';w.innerHTML='<span class="mz-hc">難問クリア <b>0</b> 問</span>';sc.parentNode.insertBefore(w,sc.nextSibling);
  const hc=w.querySelector('.mz-hc'),hb=hc.querySelector('b'),pin=__mzHk('pin'),n=Math.min(nh,5),settle=(GURU&&opt.resFx&&sh.querySelector('.wr-hk'))?1980:600;
  __mzT.forEach(clearTimeout);__mzT=[];
  __mzT.push(setTimeout(()=>{hc.classList.add('in');},settle-150));
  for(let k=0;k<n;k++)__mzT.push(setTimeout(()=>{if(!hc.isConnected)return;hb.textContent=(k===n-1)?nh:(k+1);hc.classList.remove('glint');void hc.offsetWidth;hc.classList.add('glint');try{pin&&pin(k);}catch(e){}},settle+k*220));
 }catch(e){}}
/* 類題（ぐるぐるの回）：類題の結果の行（.rdr）を開いた中、正解の行の下に同じ形で出す。問題の名前＝類題の words の id。札の音と点数の下の札は出さない */
let __mzW={},__mzWt=null;
function __mzRui(){try{const f=__mzHk('rates');if(!f||!LIVE())return;const E=[...sh.querySelectorAll('.rdr[data-mw]')].filter(e=>!e.dataset.mzd);if(!E.length)return;
  const need=[];E.forEach(e=>{const w=e.dataset.mw;if(!(w in __mzW)&&need.indexOf(w)<0)need.push(w);});
  const put=()=>{E.forEach(e=>{if(!e.isConnected||e.dataset.mzd)return;const v=__mzW[e.dataset.mw];if(!v)return;e.dataset.mzd='1';if(v.r==null)return;const a=e.querySelector('.rda');if(!a)return;
    const d=__realDoc.createElement('div');d.className='mz-rate';d.innerHTML='みんなの正答率 <b>'+(+v.r)+'%</b>'+((e.dataset.mo==='1'&&v.r<v.h)?'<span class="mz-hard">難問クリア！</span>':'');a.parentNode.insertBefore(d,a.nextSibling);});};
  if(!need.length){put();return;}
  need.forEach(w=>{__mzW[w]=null;});
  Promise.resolve(f(TEST&&TEST.part_id,0,null,need)).then(R=>{const m=(R&&R.w)||{},h=+(R&&R.hard)||70;need.forEach(w=>{__mzW[w]={r:(m[w]==null?null:m[w]),h:h};});put();}).catch(()=>{});
 }catch(e){}}
try{if(__mzHk('rates'))new MutationObserver(()=>{if(__mzWt)return;__mzWt=setTimeout(()=>{__mzWt=null;__mzRui();},120);}).observe(sh,{childList:true,subtree:true});}catch(e){}
{const _dM=drawTRes;drawTRes=function(ph,ok,ov){const r=_dM.apply(this,arguments);try{__mzDeco();}catch(e){}return r;};}
/* ===== やり直し（作り方の決まり E-27）：まちがえた戻る所ごとに、そのパターンの Try・Exercise（POOL）から類題。最大5問。まちがえたら同じパターンからもう1問 ===== */
const NEXTV=v=>(!GURU&&TEST.vers&&TEST.vers.includes(v))?TEST.vers[(TEST.vers.indexOf(v)+1)%TEST.vers.length]:((GURU?{A1:'A2',A2:'B1',B1:'B2',B2:'C1',C1:'C2',C2:'A1'}:{A:'B',B:'C',C:'A'})[v]||(GURU?'A2':'B'));
let REDO_PLAN=[];
const POOLOF=id=>(typeof POOL!=='undefined'&&POOL[id])?POOL[id]:[];
const H32=t=>{let h=7;for(const ch of String(t))h=(h*31+ch.charCodeAt(0))>>>0;return h;};
function redoPlan(ms){const out=[];let n=0;const used=new Set();
 ms.forEach((m,mi)=>{const pool=POOLOF(m.B.id).slice().sort((a,b)=>H32(a.q+mi)-H32(b.q+mi));const want=mi===0?2:1;let k=0;
  for(const it of pool){if(k>=want||n>=5)break;if(n+it.steps.length>5&&out.length)continue;out.push({id:m.B.id,it});used.add(it.q);n+=it.steps.length;k++;}});
 return out;}
document.addEventListener('click',e=>{if(!e.target.closest('.redogo'))return;__gRedoStart();});   /* 2026-12-01 番号5 質問BS ア：まとめテストの類題もぐるぐると同じ作り（前の drawRedo＝1問ずつすぐ解説・「類題 おわり！」は消した） */
function drawTest(ph){if(__PAPER)return __drawPaper(ph);if(__entNeed())return __drawEntry(ph);
 const T=TEST;
 if(cur.i===0&&cur.s===0&&!tans.length&&!TFRESH&&LIVE()&&TSTATE){__tPerm(TSTATE.perm||null);__tMarkFix();tans=TSTATE.ans.map(a=>a===null?undefined:a);TSEEN=Object.assign({},TSTATE.seen);cur.i=TFL.length;cur.loaded=true;}
 if(cur.i>=TFL.length){const ok=TFL.filter((x,j)=>tans[j]===x.st.a).length;const ov=cur.loaded&&TSTATE?(TSTATE.over||0):(window._ggTOver||0);
  if(!cur.loaded){TSUM();TSTEP=null;TLOC={v:2,note:false,mark:false,paper:''};}
  if(!cur.loaded&&LIVE()){__tNew=true;__mzFresh=true;TSTATE={prev:(TSTATE&&TSTATE.got!=null?TSTATE.got:null),got:__eGot(ok,T),ans:tans.slice(),sk:(tans.__sk&&Object.keys(tans.__sk).length)?Object.assign({},tans.__sk):undefined,seen:{},redo:false,nq:REDO_PLAN.length,over:window._ggTOver||0,el:TEL||0,tj:__tjOut(tans.__tj),ud:__tjOut(tans.__ud),perm:__TP,paper:__tPaperMode||'',at:new Date().toLocaleString('ja-JP'),v:2,note:false,mark:false};TFRESH=false;cur.loaded=true;tSave();}
  cur.loaded=true;drawTRes(ph,ok,ov);return}
 return drawTestTaking(ph);
}
/* ===== テストの解き方（E-36・2026-10-17 02:40 川上さん）：開始画面 → 大問ごとの画面（番号の帯で行き来・選び直せる・正誤は出さない）→ 見直し → ［提出して採点］ ===== */
const TDKEY=()=>TKEY+'_draft';
let TEL=0,TDRAFT=null,__PZ=false;   /* __PZ＝一時停止中（kyotsu/teishi.js の ktPause・2026-12-22）。テストの「残り」を進めない */
/* 2026-12-22 21:17 川上さん「Dア」：1問ごとの時間（秒）＝tj・作図の［1つ戻す］［最初から］の回数＝ud を記録に残す。{小問の番号:数}。
   小問が何問もある大問を1画面で出しているときは、その大問のいちばん前の小問に入れる。見直し・答えの一覧の画面の時間は入れない（全体の時間 el には入る）。サーバーは Supabase の kwt_f_gg_clean_ が受ける（kwtGAS.gs の ggStateClean_ だけ直しても残らない） */
function __tjAdd(){try{const js=tJs(cur.s-1);if(cur.s<1||!js.length)return;const b=TEST.blocks[cur.s-1],j=__tSp(b,js)?js[Math.min(__TK,js.length-1)]:js[0];(tans.__tj=tans.__tj||{})[j]=(tans.__tj[j]||0)+1;}catch(e){}}
function __tjOut(o){return o&&Object.keys(o).length?Object.assign({},o):undefined;}
function tDraftLoad(){try{return JSON.parse(localStorage.getItem(TDKEY())||'null');}catch(e){return null;}}
function tDraftSave(){if(!LIVE())return;try{localStorage.setItem(TDKEY(),JSON.stringify({ans:tans.slice(),el:TEL,perm:__TP,sk:tans.__sk||undefined,tj:__tjOut(tans.__tj),ud:__tjOut(tans.__ud)}));}catch(e){}__tProg();}
function tDraftClear(){try{localStorage.removeItem(TDKEY());}catch(e){}}
const tJs=bi=>TFL.map((x,j)=>x.b===bi?j:-1).filter(j=>j>=0);
const tUnans=()=>TFL.map((x,j)=>tans[j]===undefined?j:-1).filter(j=>j>=0);
const mmss=ms=>{const s=Math.floor(Math.abs(ms)/1000);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
function tTimeHtml(){const lim=(TEST.min||20)*60000,left=lim-TEL;return left>=0?`<span class="ttime">残り ${mmss(left)}</span>`:`<span class="ttime over">時間切れ ＋${mmss(-left)}</span>`;}
setInterval(()=>{const el=document.querySelector('#ph .ttime');if(!el||!LIVE()||__PZ)return;TEL+=1000;__tjAdd();el.outerHTML=tTimeHtml();if((TEL/1000)%5===0)tDraftSave();},1000);
var __TK=0;function __tSp(b,js){return !!(b&&b.ren&&js&&js.length>1);}   /* 2026-11-19 Oア 連問を小問ごとのページに */
function tStrip(){const B=TEST.blocks;return `<div class="tstrip">${B.map((b,bi)=>{const js=tJs(bi),n=js.filter(j=>tans[j]!==undefined).length;if(__tSp(b,js))return js.map((j,k)=>`<button type="button" data-s="${bi+1}" data-k="${k}" class="${cur.s===bi+1&&__TK===k?'on ':''}${tans[j]!==undefined&&tans[j]!==null?'done':''}">${b.num}(${k+1})</button>`).join('');return `<button type="button" data-s="${bi+1}" class="${cur.s===bi+1?'on ':''}${n===js.length?'done':n?'part':''}">${b.num}</button>`;}).join('')}<button type="button" data-s="${B.length+1}" class="rv ${cur.s===B.length+1?'on':''}">${__RV_LAB}</button></div>`;}
/* 2026-12-19 01:4x 英語の開始画面の「リスニングがあります。」は、音のボタン（.eau）のある問題があるときだけ出す（前は英語なら必ず出していた＝音のない回にも出た。英検3級ライティングの見本で見つけた）。12-19 12:40 直し：TFL の行は {it,st,…} なので st.q・it.q を見る（01:4x の版は x.q を見ていて、音のある回でも出なくなっていた＝英検5級の診断テストで見つけた） */
function drawTestTaking(ph){const T=TEST,B=T.blocks,show=!LIVE();
 const head=GURU?`<div class="ghd"><div class="ghl"><span class="tag X">${T.tag||T.name}</span><span class="ghn">${__gPN()}　${TFL.length}問</span></div>${cur.s>0?`<div class="ghs gtt">${tTimeHtml()}</div>`:''}</div>`:`<div class="prog"><span class="tag X">${T.tag||T.name}</span>　${GURU?TFL.length+'問':TFL.length+'問（各'+T.pt+'点）'}${cur.s>0?'　'+tTimeHtml():''}</div>`;
 /* 開始画面 */
 if(cur.s===0){const d=LIVE()?tDraftLoad():null;
  ph.innerHTML=`<div class="phone">${GURU?GBAR('guru',{k:0,n:TFL.length}):''}${GURU&&!opt.live?__gPvCov():''}<div class="tstart${GURU&&GURU.noteSvg?' tn':''}"><div class="tsn">${T.name}</div><div class="tsr">${HEAD1()}</div>
  <table class="tsinfo"><tr><th>問題</th><td>${GURU&&__EN?TFL.length+'問':GURU?TFL.length+(GURU.hd&&GURU.hd.aft?'問（基礎 5問・入試の形 '+(TFL.length-5)+'問）':'問（'+__gKb()+'）'):(T.diag?TFL.length+'問':B.length+'題（小問 '+TFL.length+'問）')}</td></tr>${(GURU||T.diag)?'':`<tr><th>配点</th><td>${T.wpt?T.wpt:'各'+T.pt+'点'}（100点満点）</td></tr>`}<tr><th>制限時間</th><td>${T.min||20}分</td></tr></table>
  ${__EN?(TFL.some(x=>/class="eau[ "]/.test(String((x.st||{}).q||'')+String((x.it||{}).q||'')))?'<ul class="tsl"><li>リスニングがあります。</li><li>ノートと鉛筆を用意しよう。</li></ul>':'<ul class="tsl"><li>ノートと鉛筆を用意しよう。</li></ul>'):'<ul class="tsl"><li>ノートと鉛筆を用意しよう。</li><li>計算はノートに書いてから答えを選ぼう。</li></ul>'}${GURU&&GURU.noteSvg?`<div class="gnr"><div class="gnrh">ノートの書き方</div><div class="gnri"><div class="gnrs" role="img" aria-label="ノートの例：左で解き、右側はあけておく">${GURU.noteSvg.start}</div><ol class="gnrl"><li>＝は縦にそろえる</li><li>途中式は1行ずつ書く</li><li>分数は2行で書く</li><li><b>右側は少しあけておく</b><span>たて線を1本引く。まちがえた問題を、あとでここに解き直す</span></li></ol></div></div>`:""}
  ${d?`<div class="tsd">前の続きがあります（答えた問題 ${d.ans.filter(a=>a!==undefined&&a!==null).length} / ${TFL.length}・${mmss(d.el)} 経過）</div><button class="next" data-a="cont">続きから</button> <button class="next sub" data-a="new">はじめから</button>`:`<button class="next tsgo" data-a="new">準備ができたらスタート</button>`}</div></div>`;
  ph.querySelectorAll('[data-a]').forEach(bt=>bt.onclick=()=>{if(bt.dataset.a==='cont'){tans=d.ans.map(a=>a===null?undefined:a);if(d.sk)tans.__sk=d.sk;if(d.tj)tans.__tj=d.tj;if(d.ud)tans.__ud=d.ud;TEL=d.el;__tPerm(d.perm||null);}else{tans=[];TEL=0;tDraftClear();__tPerm('new');}cur.s=1;if(opt.live&&opt.onTestStart){try{opt.onTestStart(TEST.part_id);}catch(e){}}drawPhone();});K(ph);return;}
 /* 見直し */
 if(cur.s===B.length+1){const un=tUnans();
  const rows=TFL.map((x,j)=>{const b=B[x.b];const lab=b.ren?`${DN(b.num)}${SN(x.k)}`:b.grp?`${DN(b.num)}${SNB(b,x.k)}`:DN(b.num);const a=tans[j];
   return `<button type="button" class="tvr ${a===undefined?'un':''}" data-s="${x.b+1}"${b.ren?` data-k="${x.k}"`:''}>${lab}<span class="tva">${a===undefined?'未回答':x.st.g1?KANA[a]:__eAV(x.st,a)}</span></button>`;}).join('');
  ph.innerHTML=`<div class="phone">${head}${GURU?GBAR('guru',{k:tans.filter(a=>a!==undefined&&a!==null).length,n:TFL.length}):''}${tStrip()}<div class="tvh">見直し${un.length?`<span class="tvu">未回答 ${un.length}問</span>`:'<span class="tvok">全部答えた</span>'}</div>${typeof __gMinao!=='undefined'?__gMinao:''}<div class="tvl">${rows}</div><div class="tconf"></div><button class="next tsub">提出して採点</button></div>`;
  K(ph);bindStrip(ph);ph.querySelectorAll('.tvr').forEach(r=>r.onclick=()=>{cur.s=+r.dataset.s;__TK=r.dataset.k?+r.dataset.k:0;drawPhone();});
  ph.querySelector('.tsub').onclick=()=>{const u=tUnans().length;const cf=ph.querySelector('.tconf');
   if(u&&!cf.innerHTML){cf.innerHTML=`<div class="tcf">未回答が ${u}問あります。このまま提出しますか？<div class="two"><button class="next" data-a="go">提出する</button><button class="next sub" data-a="back">もどる</button></div></div>`;
    cf.querySelector('[data-a=go]').onclick=tSubmit;cf.querySelector('[data-a=back]').onclick=()=>{cf.innerHTML='';};return;}
   tSubmit();};return;}
 /* 大問の画面 */
 const bi=cur.s-1,b=B[bi],js=tJs(bi),it0=TFL[js[0]].it;
 const __gqr=DN(b.num);const __sp=__tSp(b,js);if(!__sp)__TK=0;else if(__TK>=js.length)__TK=js.length-1;const q=b.ren?`<div class="q${__sp?' tpsg':''}">${__gqr}${it0.q}</div>`:b.grp?`<div class="q">${DN(b.num)}${b.head}</div>`:`<div class="q">${__gqr}${it0.q}</div>`;
 const subs=(__sp?'<div class="tpsgh">本文は枠の中でスクロールできます</div>':'')+(__sp?[js[__TK]]:js).map(j=>{const x=TFL[j],st=x.st;const sq=b.ren?`${SN(x.k)}${STRIP(st.s)}`:b.grp?`${SNB(b,x.k)}${x.it.q}`:(x.it.ins||T.ins||'');
  return `<div class="tsq" data-j="${j}"><div class="stepq">${sq}</div>${needCalc(st.w)?(GURU?'':CALC):''}${__skUse(st)?__skH('z','t'+j):__eO(st)?__eUI(st,'t'+j,tans[j],show?'show':''):(__eM(st)&&st.op)?__eRowsH(st,'t'+j,tans[j],null,show?st.a:null):__g1h(st)+(st.g1?'<div class="g1b">':'')+ktCh.html(__g1c(st),{cls:k=>(__eIs(st,__eM(st)&&__eMS['t'+j]?__eMS['t'+j].join(','):tans[j],k)?'sel':'')+(show&&__eIs(st,st.a,k)?' ok':''),attr:k=>__eOpA(st,__eM(st)&&__eMS['t'+j]?__eMS['t'+j].join(','):tans[j],k),label:__gCK})+(st.g1?'</div>':'')}</div>`;}).join('');
 const last=bi===B.length-1;
 ph.innerHTML=`<div class="phone">${head}${GURU?GBAR('guru',{k:tans.filter(a=>a!==undefined&&a!==null).length,n:TFL.length}):''}${tStrip()}${q}${subs}<div class="tnav">${__sp&&__TK>0?'<button class="next sub" data-a="prev">◀ 前の小問</button>':bi>0?'<button class="next sub" data-a="prev">◀ 前の大問</button>':''}<button class="next" data-a="next">${__sp&&__TK<js.length-1?'次の小問 ▶':last?'見直しへ':'次の大問 ▶'}</button></div></div>`;
 K(ph);bindStrip(ph);
 ph.querySelectorAll('.tsq').forEach(sq=>{const j=+sq.dataset.j;sq.querySelectorAll('.ch button').forEach(bt=>bt.onclick=()=>{const __st=TFL[j]&&TFL[j].st;if(__eM(__st)){tans[j]=__eMTap(__st,'t'+j,tans[j],+bt.dataset.k);const __a=__eMS['t'+j]||[];sq.querySelectorAll('.ch button').forEach(z=>{z.classList.toggle('sel',__a.includes(+z.dataset.k));const n=__a.indexOf(+z.dataset.k);if(__st.op&&n>=0)z.dataset.op=__st.op[n]+'番目';else delete z.dataset.op;});}else{tans[j]=+bt.dataset.k;sq.querySelectorAll('.ch button').forEach(z=>z.classList.toggle('sel',z===bt));}tDraftSave();const st=ph.querySelector('.tstrip');if(st){st.outerHTML=tStrip();bindStrip(ph);}});
  const __st2=TFL[j]&&TFL[j].st;if(__eM(__st2)&&__st2.op)__eRowsOn(sq,__st2,'t'+j,v=>{tans[j]=v===null?undefined:v;tDraftSave();const st=ph.querySelector('.tstrip');if(st){st.outerHTML=tStrip();bindStrip(ph);}});});
 if(__EN)__eBind(ph,k=>{const x=TFL[+k.slice(1)];return x&&x.st;},(k,v)=>{tans[+k.slice(1)]=v;tDraftSave();const st=ph.querySelector('.tstrip');if(st){st.outerHTML=tStrip();bindStrip(ph);}});
 ph.querySelectorAll('.tnav [data-a]').forEach(bt=>bt.onclick=()=>{{const __p=bt.dataset.a==='prev';if(__sp&&(__p?__TK>0:__TK<js.length-1))__TK+=__p?-1:1;else{cur.s+=__p?-1:1;__TK=0;if(__p&&cur.s>=1&&cur.s<=B.length){const __j2=tJs(cur.s-1);if(__tSp(B[cur.s-1],__j2))__TK=__j2.length-1;}}}drawPhone();});   /* 2026-11-19 Rア：いちばん上へ戻さない（番号の並びの位置で止める＝__toStrip） */}
function bindStrip(ph){ph.querySelectorAll('.tstrip button').forEach(bt=>bt.onclick=()=>{cur.s=+bt.dataset.s;__TK=bt.dataset.k?+bt.dataset.k:0;drawPhone();});}
function tSubmit(){const over=TEL-(TEST.min||20)*60000;TFRESH=false;cur.i=TFL.length;cur.loaded=false;tDraftClear();window._ggTOver=over>0?over:0;drawPhone();}

/* ---- 紙 ---- */
const KANA='アイウエオカキクケコ';
const __g1h=st=>st&&st.g1?`<div class="g1w">${st.g1}</div>`:'',__g1c=st=>st&&st.g1?st.c.map((_,k)=>KANA[k]):st.c;   /* 2026-12-23 まとめたグラフ（上の __gCV の注） */
const __gCK=(c,k)=>String(c)===KANA[k]?KANA[k]:KANA[k]+'　'+c;   /* 2026-11-14 選択肢が放送で読まれる問題（c＝ア・イ・ウ）は記号だけ。「ア　ア」と重ねない */
const blankFor=(s)=>s.s.includes('言葉の式')?'<span class="blank w"></span>':'<span class="blank"></span>';
function stepPaper(s,P,ans,L){
 const lab=L!==undefined?L:s.s.replace(/^ステップ(\d)\s*/,'ステップ$1　');
 if(s.fill)return ans?`<div class="row">${lab}</div><div class="row">${blHtml(s.t,'ans')}</div><div class="exp">${__eRW(s)}</div>`:`<div class="row">${lab}</div><div class="row">${blHtml(s.t,'paper')}</div>`;
 if(s.pc){const opts=s.c.map((c,k)=>`${KANA[k]} ${c}`).join('　');return ans?`<div class="row">${P.k==='E'?'':lab+'　'}<span class="ans">${__eO(s)?__eE(s.a):__eM(s)?__eK(s,s.a):KANA[s.a]+' '+s.c[s.a]}</span></div><div class="exp">${__eRW(s)}</div>`:`<div class="row">${P.k==='E'?'':lab+'　'}<span class="opts">${opts}</span>　記号 <span class="blank s"></span></div>`;}
 if(P.k==='E')return ans?`<div class="row"><span class="ans">${s.c[s.a]}</span></div><div class="exp">${__eRW(s)}</div>`:(/^\\\(y=/.test(s.c[s.a])?`<div class="row">\\(y=\\) <span class="blank"></span></div>`:`<div class="row">${s.s.replace(/は？$/,'')}：<span class="blank w"></span></div>`)+`<div class="memo s">計算</div>`;
 return ans?`<div class="row">${lab}　<span class="ans">${s.c[s.a]}</span></div><div class="exp">${__eRW(s)}</div>`:`<div class="row">${lab}　${blankFor(s)}</div>`;
}
const pointAns=pa=>`<div class="pans"><b style="color:var(--p)">Point の答え</b>${pa.point.cards.map(c=>{let n=0;const a=[];c.rows.forEach(r=>{String(r.t).replace(BLRE,(m,g)=>{n++;a.push(`${'①②③④⑤⑥'[n-1]} ${g.split('|')[0]}`);return m;});});return a.length?`<div>${c.h}：${a.join('　')}</div>`:'';}).join('')}</div>`;
const UT=()=>typeof UNIT_TITLE!=='undefined'?UNIT_TITLE:'単元1'+' 文章を式にする';
/* 小問（連問の (1)(2)・まとめた (1)(2)）の答え欄 */
function subPaper(st,P,ans,lab){
 if(st.fill)return ans?`<div class="row">${lab}${blHtml(st.t,'ans')}</div><div class="exp">${__eRW(st)}</div>`:`<div class="row">${lab}${blHtml(st.t,'paper')}</div>`;
 if(st.pc){const opts=st.c.map((c,k)=>`${KANA[k]} ${c}`).join('　');return ans?`<div class="row">${lab}<span class="ans">${__eO(st)?__eE(st.a):__eM(st)?__eK(st,st.a):(st.sk?st.c[st.a]:KANA[st.a]+' '+st.c[st.a])}</span></div><div class="exp">${__eRW(st)}</div>`:`<div class="row">${lab}<span class="opts">${opts}</span>　記号 <span class="blank s"></span></div>`;}
 const isY=/^\\\(y=/.test(st.c[st.a]);
 return ans?`<div class="row">${lab}<span class="ans">${st.c[st.a]}</span></div><div class="exp">${__eRW(st)}</div>`:`<div class="row">${lab}${isY?'\\(y=\\) <span class="blank"></span>':'<span class="blank w"></span>'}</div>`;
}
/* 問題文の図を右の計算欄と横に並べる。幅が足りなければ計算欄は図の下に回る（flex-wrap） */
const QFIG=(head,q,cls,nm)=>{   /* nm＝図の横に計算の枠を置かない（作図を選ぶ問題 2026-12-04） */
 const i=String(q).indexOf('<div class="grq">');if(i<0)return {h:`<div class="qq${cls||''}">${head}${q}</div>`,fig:false};
 return {h:`<div class="qq${cls||''}">${head}${q.slice(0,i)}</div><div class="fgrow">${q.slice(i)}${nm?'':'<div class="memo fm">計算</div>'}</div>`,fig:true};};
const NOMEMO=h=>h.replace(/<div class="memo s">計算<\/div>/g,'');
function blockPaper(P,b,ans){
 const its=b.items.map(i=>P.items[i]);let h='';
 const memo=(!ans&&P.k!=='W')?'<div class="memo s">計算</div>':'';
 if(b.ren){const it=its[0];
  if(ans){h+=`<div class="qi"><div class="ah">${DN(b.num)}<span class="st">${SHORT(it.q)}</span></div>`;it.steps.forEach((st,k)=>{h+=`<div class="qs"><div class="ah sqp">${SN(k)}<span class="st">${SHORT(STRIP(st.s))}</span></div>${subPaper(st,P,true,'')}</div>`;});return h+'</div>';}
  const F=QFIG(DN(b.num),it.q);h+=`<div class="qi qm dq">${F.h}`;it.steps.forEach((st,k)=>{h+=`<div class="qs"><div class="sqp">${SN(k)}${STRIP(st.s)}</div>${subPaper(st,P,false,'')}</div>`;});return h+(F.fig?'':memo)+'</div>';}
 if(b.grp){
  if(ans){h+=`<div class="ah">${DN(b.num)}<span class="st">${b.head}</span></div>`;its.forEach((it,k)=>{const st=it.steps[0];h+=`<div class="qi"><div class="ah sqp">${SN(k)}<span class="st">${SHORT(it.q)}</span></div>${subPaper(st,P,true,'')}</div>`;});return h;}
  h+=`<div class="qq gh">${DN(b.num)}${b.head}</div>`;its.forEach((it,k)=>{const st=it.steps[0];const F=QFIG(SN(k),it.q,' sqp');h+=`<div class="qi">${F.h}${subPaper(st,P,false,'')}${F.fig?'':memo}</div>`;});return h;}
 const it=its[0];const multi=it.steps.length>1;
 if(ans){h+=`<div class="qi${multi?' qm':''}"><div class="ah">${DN(b.num)}<span class="st">${SHORT(it.q)}</span></div>`;it.steps.forEach((st,k)=>{h+=`<div class="qs">${stepPaper(st,P,true,multi?`ステップ${k+1}　${STRIP(st.s)}`:STRIP(st.s))}</div>`;});return h+'</div>';}
 const F=QFIG(DN(b.num),it.q);h+=`<div class="qi${multi?' qm':''}">${F.h}`;it.steps.forEach((st,k)=>{const sp=stepPaper(st,P,false,multi?`ステップ${k+1}　${STRIP(st.s)}`:STRIP(st.s));h+=`<div class="qs">${F.fig?NOMEMO(sp):sp}</div>`;});
 return h+(!F.fig&&P.k==='T'?'<div class="memo s">計算</div>':'')+'</div>';
}
function paper(ans){
 const kk=ans?'a':'q';let h='';
 if(HAS_RV()){h+=`<div class="sheet" data-sel="rv" style="page:${kk}r"><div class="sh-top"><div class="t">${HEAD1()}<br><span class="tt">${REVIEW.name}</span><span class="kind">${ans?'解答解説':'問題用紙'}</span></div>${ans?'':'<div class="f">日付 <span></span> 名前 <span style="min-width:110px"></span></div>'}</div>${ans?'<div class="acol">':''}<div class="sec"><span class="tag R">${REVIEW.name}</span><span style="font-weight:400;font-size:12px">${REVIEW.sub||'前に習ったことを思い出そう'}</span></div>`;REVIEW.blocks.forEach(b=>{h+=blockPaper(REVIEW,b,ans);});h+=(ans?'</div>':'')+'</div>';}
 PATS.forEach(pa=>{
  h+=`<div class="sheet" data-pat="${pa.no}" style="page:${kk}p${pa.no}"><div class="sh-top"><div class="t">${HEAD1()}<br><span class="tt"><span class="pnb">パターン${pa.no}</span>${pa.name}</span>${ans?'<span class="kind">解答解説</span>':'<span class="kind">問題用紙</span>'}</div>${ans?'':'<div class="f">日付 <span></span> 名前 <span style="min-width:110px"></span></div>'}</div>`;
  h+=`<div data-sel="p${pa.no}-P">`+(ans?pointAns(pa):`<div class="pbox"><b style="color:var(--p)">Point</b>　${pa.point.title}　（ ）に入るものを書こう<div class="pgrid">${pa.point.cards.map(c=>pointCardHtml(c,'paper')).join('')}</div>${pa.hj?`<div style="font-size:12px">はじき：${HJ_TXT}</div>`:''}${pa.point.foot?`<div style="font-size:12px">${pa.point.foot}</div>`:''}</div>`)+'</div>';
  h+=easyPaper(pa,ans);
  if(ans)h+='<div class="acol">';
  pa.parts.forEach(P=>{
   const sub=P.wu?'先生と一緒に解こう':P.k==='T'?'自分で解こう':P.k==='EP'?'自分で解こう（順番はばらばら・宿題にもできる）':'自分で解こう（順番はばらばら）';
   h+=`<div data-sel="p${pa.no}-${P.k==='EP'?'EP':'Q'}"><div class="sec"><span class="tag ${P.k}">${P.name}</span><span style="font-weight:400;font-size:12px">${sub}</span></div>`;
   P.blocks.forEach(b=>{h+=blockPaper(P,b,ans);});
   h+='</div>';
  });
  if(ans)h+='</div>';
  h+='</div>';
 });
 /* 2026-12-10 02:39 川上さん「Aア」（02:22「通常回じゃないやつは、そのテストのやつだよって、通常回じゃないんだよっていうのがわかるようにしてほしい」・02:17「Bア」上の小さい帯は消す・修正メモ箱 2gfc）：章まとめテスト・単元テスト（TEST.gr なし）の紙の頭を、ぐるぐるの通常回と同じ形（.ggp .sh-h.gm）にして、単元名の横に黒い札（ggPaper.TK）。QR は解答用紙だけ・右の端から 40mm の内（.sh-h.gm .sh-qr）。通常回の解答解説（TEST.gr）は今までどおり */
 /* 2026-12-11 17:2x 直し：生徒アプリは guru/gg_paper.js（ggPaper）を読まないので、ggPaper.TK が無くて章まとめ・単元テストを開くと「問題を読めませんでした（window.ggPaper.TK）」で止まっていた（12-10 22:34 の push から・川上さんの iPad の写真＝分数のたし算、ひき算① A宿題）。ggPaper が無いときは同じ札の形を出す */
 const __CTH=k=>{const nm=String(TEST.name||''),kl=/^単元テスト/.test(nm)?'単元テスト':'章まとめテスト',rd=__gRD(TEST.ver||'A1');let rest=nm.replace(/^(章まとめテスト|単元テスト)\s*/,'');if(rest.endsWith(rd))rest=rest.slice(0,-rd.length);rest=rest.trim();
  const sk=String(BOOK).split(' ')[0],un=String(BOOK).slice(sk.length).trim();if(rest===un)rest='';const pn=k==='s'?'解答用紙':k==='a'?'解答解説':'問題用紙';
  return `<div class="ggp ctph">${ktAtH({cls:'gm',k:`${sk}<b>ぐるぐる</b>`,tt:`${un}${ktAtTK(kl)}`,ttc:'tkw',ps:`${rest}${rest?'　':''}${pn}`,rd,rt:`${TFL.length}問・${TEST.min||20}分・100点`,qr:k==='s'?'QR':null,qrc:'big',f:k==='s'?{sc:['点数','／100']}:null})}<div class="sh-pt" style="display:flex;justify-content:space-between;align-items:flex-end"><span>配点：${TEST.wpt||('各'+(TEST.pt||5)+'点')}（100点満点）／制限時間：${TEST.min||20}分</span>${k==='q'?'<span style="font-weight:400">名前 <span style="display:inline-block;width:55mm;border-bottom:1px solid #111"></span></span>':''}</div></div>`;};   /* 2026-12-10 04:20 川上さん「推奨で」（質問A ア）：問題用紙の名前は配点の行の右に下線（前の紙と同じ置き方。枠の行にすると小6 の単元テストが 6→7 ページ）。枠で書くのは解答用紙だけ。B ア＝それでも 7 ページの小6（cts6u5 A1・A2）はそのまま */
 const TT=!TEST.gr?__CTH(ans?'a':'q'):TEST.at?`<div class="ggp ctph">${ktAtH({cls:'gm',...TEST.at,ps:(TEST.at.ps?TEST.at.ps+'　':'')+(ans?'解答解説':'問題用紙'),rt:`${(TEST.items||[]).reduce((n,it)=>n+(it.ren?it.steps.length:1),0)}問・${TEST.min||10}分`,f:ans?null:{}})}</div>`:`<div class="sh-top"><div class="t">${HEAD1()}<br><span class="tt">${String(TEST.name).replace(/（([^）]*)）([A-C])$/,(m,r,v)=>'<b class="trg">（'+r+'）</b><svg class="tv" viewBox="0 0 100 100">'+(v==='A'?'<circle cx="50" cy="50" r="48" fill="#111"/>':v==='B'?'<rect x="3" y="3" width="94" height="94" rx="10" fill="#111"/>':'<polygon points="50,2 98,96 2,96" fill="#111"/>')+'<text x="50" y="'+(v==='C'?88:68)+'" text-anchor="middle" font-size="'+(v==='C'?52:54)+'" font-weight="800" fill="#fff">'+v+'</text></svg>')}</span>${ans?'<span class="kind">解答解説</span>':'<span class="kind">問題用紙</span>'}<div class="tinfo">${TEST.gr?`${(TEST.items||[]).reduce((n,it)=>n+(it.ren?it.steps.length:1),0)}問・${TEST.min||10}分`:`配点：${TEST.wpt||('各'+(TEST.pt||5)+'点')}（100点満点）／ 制限時間：${TEST.min||20}分`}</div></div>${ans?'':'<div class="f">名前 <span style="min-width:110px"></span></div>'}</div>`;   /* 2026-12-20 20:39 川上さん「Aア」：ぐるぐるの通常回の紙（数学の解答解説）の頭も紙の頭の部品（kyotsu/kami_atama.js）。中身は guru/gg_shell.js の paperMount が TEST.at に入れる。at の無い古い TEST だけ前の .sh-top */
 /* 2026-12-23 解答解説の頭の答えの一覧（kyotsu/kami_atama.js の ktAtKotae）。作図でかく問題は記号が無いので「作図」と出す（答えの図は下の解説） */
 const __KOT=()=>ktAtKotae(TEST.blocks.map((b,bi)=>({n:b.num,a:TFL.filter(x=>x.b===bi).map((x,k,L)=>{const st=x.st,s=L.length>1?`(${k+1})`:'';return __eO(st)?{s,t:__eE(st.a)}:st.sk?{s,k:'作図'}:{s,k:__eM(st)?__eK(st,st.a):KANA[st.a]};})})));
 h+=`<div class="sheet" data-sel="test" style="page:${kk}t">${TT}${ans?__KOT()+'<div class="acol">':`<div style="font-size:13px;margin-bottom:4px">正しいものを、ア〜カから1つずつ選び、解答用紙に記号で答えなさい。</div>`}`;
 /* 作図を選ぶ問題（選択肢が図で、問題文に「作図」）は計算の枠を出さない＝ぐるぐるの通常回の紙（guru/gg_paper.js の zuOf）と同じ決まり（ぐるぐる_作り方の決まり §0c 2026-11-01 18:41・§5）。2026-12-04 */
 const __g1q=it=>it.q+(it.g1?`<div class="grq">${it.g1}</div>`:'');   /* 2026-12-23 まとめたグラフは問題文の図として出す（選択肢の行は出さない） */
 const ZU=(st,q)=>(st.c||[]).some(c=>/<svg/.test(c))&&/作図/.test(String(q||'')+String(st.s||''));
 const tsub=(st,lab,bk,nc,q)=>ans?`<div class="row">${lab}<span class="ans">${__eO(st)?__eE(st.a):__eM(st)?__eK(st,st.a):(st.sk?st.c[st.a]:KANA[st.a]+' '+st.c[st.a])}</span>${TEST.gr?'':'　（'+(st.pt||TEST.pt||5)+'点）'}</div><div class="exp">${__eRW(st)}</div>${BACK(bk)?`<div class="bk">戻る所：${BACK(bk).name}</div>`:''}`:`<div class="row">${lab}</div>${st.g1?'':`<div class="opt6${OPTLEN(st.c)<=14?' c3':''}">${st.c.map((c,k)=>`<div>${__gCK(c,k)}</div>`).join('')}</div>`}${!nc&&needCalc(st.w)&&!ZU(st,q)?`<div class="tcalc"><div class="memo tm">計算</div></div>`:''}`;
 TEST.blocks.forEach(b=>{const its=b.items.map(i=>TEST.items[i]);
  if(b.ren){const it=its[0];const __F=ans?{fig:false}:QFIG(DN(b.num),it.q,' dq',it.steps.every(st=>ZU(st,it.q)));h+=ans?`<div class="ah">${DN(b.num)}<span class="st">${SHORT(it.q)}</span></div>`:__F.h;it.steps.forEach((st,k)=>{h+=`<div class="qi">${ans?`<div class="ah sqp">${SN(k)}<span class="st">${SHORT(STRIP(st.s))}</span></div>`:`<div class="sqp">${SN(k)}${STRIP(st.s)}${st.g1?`<div class="grq">${st.g1}</div>`:''}</div>`}${tsub(st,'',st.back||it.back,__F.fig,it.q)}</div>`;});return;}
  if(b.grp){h+=`<div class="qq gh">${DN(b.num)}${ans?`<span class="st">${b.head}</span>`:b.head}</div>`;its.forEach((it,k)=>{h+=`<div class="qi">${ans?`<div class="ah sqp">${SNB(b,k)}<span class="st">${SHORT(it.q)}</span></div>`:QFIG(SNB(b,k),__g1q(it),' sqp',ZU(it,it.q)).h}${tsub(it,'',it.back,!ans&&QFIG(SNB(b,k),__g1q(it),' sqp').fig,it.q)}</div>`;});return;}
  const it=its[0];h+=`<div class="qi">${ans?`<div class="ah">${DN(b.num)}<span class="st">${SHORT(it.q)}</span></div>`:QFIG(DN(b.num),__g1q(it),'',ZU(it,it.q)).h}${tsub(it,'',it.back,!ans&&QFIG(DN(b.num),__g1q(it)).fig,it.q)}</div>`;});
 h+=(ans?'</div>':'')+'</div>';
 if(!ans){let g='';TEST.blocks.forEach((b,bi)=>{const js=TFL.map((x,j)=>x.b===bi?j:-1).filter(j=>j>=0);g+=`<div class="asrow"><div class="asn">${DN(b.num)}</div><div class="ascells">${js.map((j,k)=>`<div class="ascell"><span>${js.length>1?`(${k+1})`:''}</span><b></b></div>`).join('')}</div></div>`;});
  if(!TEST.gr)h+=`<div class="sheet asheet" data-sel="ansheet" style="page:qs">${__CTH('s')}<div class="asbody"><div class="asnote">答えは記号（ア〜カ）で書く。</div></div>${g}</div>`;else
  h+=`<div class="sheet asheet" data-sel="ansheet" style="page:qs"><div class="sh-top"><div class="t">${HEAD1()}<br><span class="tt">${String(TEST.name).replace(/（([^）]*)）([A-C])$/,(m,r,v)=>'<b class="trg">（'+r+'）</b><svg class="tv" viewBox="0 0 100 100">'+(v==='A'?'<circle cx="50" cy="50" r="48" fill="#111"/>':v==='B'?'<rect x="3" y="3" width="94" height="94" rx="10" fill="#111"/>':'<polygon points="50,2 98,96 2,96" fill="#111"/>')+'<text x="50" y="'+(v==='C'?88:68)+'" text-anchor="middle" font-size="'+(v==='C'?52:54)+'" font-weight="800" fill="#fff">'+v+'</text></svg>')}</span><span class="kind">解答用紙</span><div class="tinfo">${TEST.gr?`${(TEST.items||[]).reduce((n,it)=>n+(it.ren?it.steps.length:1),0)}問・${TEST.min||10}分`:`配点：${TEST.wpt||('各'+(TEST.pt||5)+'点')}（100点満点）／ 制限時間：${TEST.min||20}分`}</div></div><div class="f">日付 <span></span> 名前 <span style="min-width:110px"></span> 点数 <span></span>／100</div></div><div class="asbody"><div class="qr">QR<br><span>（本番では、読むと答えを入れる画面が開く）</span></div><div class="asnote">答えは記号（ア〜カ）で書く。</div></div>${g}</div>`;}
 return h;
}
/* ページの上（単元・パターン）と下（問題 5／20）＝作り方の決まり F-17。名前つきのページで切りかえる */
(function(){const TXT=t=>String(t).replace(/\\\(|\\\)/g,'').replace(/\\[a-z]+/g,'').replace(/[{}"]/g,'');const ut=TXT(UTN()||BOOK);let css='';
 const top=t=>`@top-left{content:"${t}";font-size:9pt;color:#333/*iro:紙*/;vertical-align:bottom;padding-bottom:2mm}`;
 const bot=l=>`@bottom-center{content:"${l} " counter(page) "／" counter(pages);font-size:9pt;color:#333/*iro:紙*/}`;
 PATS.forEach(pa=>{['q','a'].forEach(k=>{css+=`@page ${k}p${pa.no}{${top(`${ut}／パターン${pa.no}｜${TXT(pa.name)}`)}${bot(k==='q'?'問題用紙':'解答解説')}}\n`;});});
 if(HAS_RV())['q','a'].forEach(k=>{css+=`@page ${k}r{${top(`${ut}／${TXT(REVIEW.name)}`)}${bot(k==='q'?'問題用紙':'解答解説')}}\n`;});
 ['q','a'].forEach(k=>{css+=`@page ${k}t{${top(`${ut}／${TXT(TEST.name)}`)}${bot(k==='q'?'問題用紙':'解答解説')}}\n`;});css+=`@page qs{${top(`${ut}／${TXT(TEST.name)}`)}${bot('解答用紙')}}\n`;
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);})();
document.getElementById('v-q').innerHTML=paper(false);
document.getElementById('v-a').innerHTML=paper(true);
/* 印刷の選択（作り方の決まり F-19）：通し／カット／抜粋。問題用紙と解答解説で同じ選び方 */
const SEL={};
function selApply(){document.querySelectorAll('[data-sel]').forEach(e=>e.classList.toggle('cut',SEL[e.dataset.sel]===false));
 document.querySelectorAll('.sheet[data-pat]').forEach(sh=>{const ks=[...sh.querySelectorAll('[data-sel]')];sh.classList.toggle('cut',ks.length>0&&ks.every(e=>e.classList.contains('cut')));});}
function selPanel(){const d=document.getElementById('selp');const cb=(k,nm)=>`<label><input type="checkbox" data-k="${k}" ${SEL[k]===false?'':'checked'}> ${nm}</label>`;
 let h='<b>印刷するところ</b>（チェックを外すと印刷しない。問題番号は変わらない。ページ番号は刷った束の中で通し）<table>';
 if(HAS_RV())h+=`<tr><td>はじめに</td><td colspan="4">${cb('rv',REVIEW.name)}</td></tr>`;
 PATS.forEach(pa=>{const hasEP=pa.parts.some(P=>P.k==='EP');h+=`<tr><td>パターン${pa.no} ${pa.name}</td><td>${cb('p'+pa.no+'-P','Point')}</td><td>${pa.easy?cb('p'+pa.no+'-Y','やさしい説明'):''}</td><td>${cb('p'+pa.no+'-Q','WarmUp・Try・Exercise')}</td><td>${hasEP?cb('p'+pa.no+'-EP','Exercise＋'):''}</td></tr>`;});
 h+=`<tr><td>まとめ</td><td colspan="3">${cb('test',TEST.name+'（問題用紙・解答解説）')}</td><td>${cb('ansheet','解答用紙')}</td></tr></table><div class="sb"><button type="button" data-a="all">全部選ぶ</button><button type="button" data-a="none">全部外す</button><button type="button" data-a="test">テストだけ</button><button type="button" data-a="ws">テストを外す</button>${PATS.some(pa=>pa.parts.some(P=>P.k==='EP'))?'<button type="button" data-a="ep">Exercise＋だけ（宿題）</button>':''}<button type="button" class="pr" data-a="print">この内容で印刷</button></div>`;
 d.innerHTML=h;K(d);
 d.querySelectorAll('input').forEach(c=>c.onchange=()=>{SEL[c.dataset.k]=c.checked;selApply();});
 d.querySelectorAll('.sb button').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='print'){window.print();return;}
  d.querySelectorAll('input').forEach(c=>{const k=c.dataset.k;SEL[k]=a==='all'?true:a==='none'?false:a==='test'?(k==='test'||k==='ansheet'):a==='ep'?/-EP$/.test(k):(k!=='test'&&k!=='ansheet');});selPanel();selApply();});}
selPanel();
document.querySelectorAll('.bar button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('.bar button').forEach(x=>x.classList.toggle('on',x===b));
 ['app','q','a'].forEach(k=>document.getElementById('v-'+k).hidden=(k!==b.dataset.v));document.getElementById('selp').hidden=(b.dataset.v==='app');const pb=document.getElementById('pv-bar');if(pb)pb.style.display=(b.dataset.v==='app'?'':'none');
});
/* ===== 先生用プレビューと同じ送り（◀ ▶）2026-10-16 川上さん「モックの原則」 =====
   解かずに全画面を順に見られる。「答え・解説を出す」を入れると、穴は埋めた状態・選択肢は正解を押した状態で出る */
const SCR=[];
NAV.forEach((v,n)=>{if(v.rv){REVIEW.items.forEach((it,i)=>it.steps.forEach((st,s)=>SCR.push({n,i,s,pt:99})));return;}if(v.test){for(let k=0;k<=TEST.blocks.length+1;k++)SCR.push({n,i:0,s:k,pt:99});SCR.push({n,i:TFL.length,s:0,pt:99});return;}
 const pa=PATS[v.pi],P=pa.parts[v.k];if(P.wu)PSL(pa).forEach((x,k)=>SCR.push({n,i:0,s:0,pt:k}));
 P.items.forEach((it,i)=>it.steps.forEach((st,s)=>SCR.push({n,i,s,pt:99})));});
let pvShowAns=true;
const scrIdx=()=>SCR.findIndex(x=>x.n===cur.n&&x.i===cur.i&&x.s===cur.s&&(x.pt===cur.pt||(x.pt===99&&cur.pt>=99)));
function pvGo(k){k=Math.max(0,Math.min(SCR.length-1,k));const x=SCR[k];const prevN=cur.n;cur={n:x.n,i:x.i,s:x.s,pt:x.pt};
 if(NAV[x.n].test&&x.i<TFL.length)tans=pvShowAns?TFL.map(y=>y.st.a):[];
 if(NAV[x.n].test&&x.i>=TFL.length)tans=TFL.map((y,i)=>pvShowAns?(i%4===1?(y.st.a+1)%6:y.st.a):undefined);
 if(prevN!==x.n||!document.querySelector('#ph'))appView();else{document.querySelectorAll('.side button').forEach(b=>b.classList.toggle('on',+b.dataset.n===cur.n));drawPhone();}}
function pvAuto(){
 if(!pvShowAns)return;const ph=document.getElementById('ph');if(!ph)return;
 const bls=ph.querySelectorAll('.bl:not(.fill)');
 if(bls.length){bls.forEach(b=>{const a=decodeURIComponent(b.dataset.c).split('|')[0];b.className='bl fill';b.innerHTML=a;});K(ph);
  const pk=ph.querySelector('.pt-pick');if(pk)pk.remove();const l=ph.querySelector('.pt-left');if(l)l.textContent='';
  const go=ph.querySelector('.phone > .next, .phone > .w2r > .next');if(go)go.disabled=false;
  const P=curPart();if(!P.test&&!(P.wu&&cur.pt<99)){const st=P.items[cur.i].steps[cur.s];if(st.fill){const fb=ph.querySelector('.fb');fb.className='fb ok';fb.innerHTML=`<div class="okm">うまった！</div>${__eRW(st,-1)}`;K(fb);}}
 }
 const P=curPart();
 if(P.test)return;
 if(P.wu&&cur.pt<99)return;
 const st=P.items[cur.i].steps[cur.s];if(!st.fill){const b=ph.querySelectorAll('.ch button')[st.a];if(b&&!b.disabled)b.click();}
}
/* 2026-12-14 川上さん 01:05・01:31：プレビューのバーにいつも［修正依頼］。欄はページの部品（kyotsu/shusei_irai.js の window.ktSi）。ここは「いま出している所」を渡すだけ */
let __rpI=null;
function pvSiCtx(){const k=scrIdx();let P=null,it=null,I=null,tx='';
 try{P=curPart();if(P&&!P.test&&P.items){it=P.items[cur.i]||null;}}catch(e){}
 try{I=__rpI?__rpI():null;}catch(e){}
 try{const ph=sh.querySelector('.phone')||sh.querySelector('.wsbody');tx=String((ph&&(ph.innerText||ph.textContent))||'').replace(/\s+/g,' ').trim().slice(0,700);}catch(e){}
 let nm='';try{nm=navName(cur.n);}catch(e){}
 return {kyozai:String(BOOK||''),part:String(nm||''),nanmon:((I&&I.no)?(I.no+'（'+(I.screen||'')+'）・'):'')+(k+1)+' / '+SCR.length+' 画面目',hikae:((I&&I.q)?('問題：'+I.q+' ／ '):'')+(tx?('画面の字：'+tx):''),
  ids:{part_id:String((P&&P.part_id)||(I&&I.pid)||''),word_id:String((it&&it.wid)||''),n:cur.n,i:cur.i,s:cur.s,scr:k,j:(I&&I.j!=null)?I.j:'',ver:String((I&&I.ver)||'')}};}
function pvBar(){
 const d=document.createElement('div');d.id='pv-bar';setTimeout(()=>{try{const h=d.getRootNode&&d.getRootNode().host;if(h)h.classList.add('pvon');}catch(eH){}},0);   /* 2026-12-21 19:52 川上さん（下の白い所が無駄）：下の 56px の空きは先生のプレビューの帯（#pv-bar）があるときだけ */
 d.innerHTML='<button type="button" id="pv-p10">◀◀</button><button type="button" id="pv-prev">◀</button><span id="pv-pos"></span><button type="button" id="pv-next">▶</button><button type="button" id="pv-n10">▶▶</button><label><input type="checkbox" id="pv-ans" checked> 答え・解説を出す</label><span class="pvn">プレビュー（解かずに送れる）</span>';
 document.body.appendChild(d);
 try{if(window.ktSi)window.ktSi.barBtn(d,()=>{window.ktSi.open(pvSiCtx());},d.querySelector('.pvn'));}catch(e){console.log(e);}
 const pos=()=>{const k=scrIdx();document.getElementById('pv-pos').textContent=`${k+1} / ${SCR.length}　${navName(cur.n)}`;};
 document.getElementById('pv-prev').onclick=()=>{pvGo(scrIdx()-1)};document.getElementById('pv-next').onclick=()=>{pvGo(scrIdx()+1)};
 document.getElementById('pv-p10').onclick=()=>{const k=scrIdx();const n=SCR.findIndex(x=>x.n===cur.n);pvGo(n<k?n:SCR.findIndex(x=>x.n===Math.max(0,cur.n-1)))};
 document.getElementById('pv-n10').onclick=()=>{const k=SCR.findIndex(x=>x.n===cur.n+1);pvGo(k<0?SCR.length-1:k)};
 const a=document.getElementById('pv-ans');a.onchange=()=>{pvShowAns=a.checked;appView();};if(/[?&]live/.test(location.search)||/^#live$/.test(location.hash)){a.checked=false;pvShowAns=false;}
 const _dp=drawPhone;drawPhone=function(){_dp.apply(this,arguments);try{pvAuto()}catch(e){console.log(e)}pos();};
 document.addEventListener('keydown',e=>{if(document.getElementById('v-app').hidden)return;if(e.key==='ArrowRight')pvGo(scrIdx()+1);if(e.key==='ArrowLeft')pvGo(scrIdx()-1);});
 pos();
}

const __WS_BOOT=()=>{appView();{const m=/^#p(\d+)$/.exec(location.hash);if(m){const pi=PATS.findIndex(pa=>pa.no===+m[1]);const n=NAV.findIndex(v=>!v.test&&v.pi===pi&&PATS[v.pi].parts[v.k].k==='T');if(n>=0)goPart(n);}}K(document.getElementById('v-q'));K(document.getElementById('v-a'))};

/* 紙：中身がカードの幅に入らないカードは横いっぱいに広げる */
setInterval(()=>document.querySelectorAll('.pgrid .pc').forEach(c=>{if(!c.style.gridColumn&&c.scrollWidth>c.clientWidth+2){c.style.gridColumn='1/-1';c.classList.add('wide');}}),400);

/* ===== 紙（先生画面の練習プリントの窓で使う・2026-10-18 段③）=====
   モックの paper()（#v-q・#v-a に書いたもの）をそのまま渡す。ページの上の帯の文字（F-17）と、範囲の選択（selPanel と同じ行）も返す */
function __paperBand(sh){const TXT=t=>String(t).replace(/\\\(|\\\)/g,'').replace(/\\[a-z]+/g,'').replace(/[{}"]/g,'');const ut=TXT(UTN()||BOOK);
 const sel=sh.getAttribute('data-sel'),pat=sh.getAttribute('data-pat');
 if(pat){const pa=PATS.find(x=>String(x.no)===String(pat));return pa?`${ut}／パターン${pa.no}｜${TXT(pa.name)}`:ut;}
 if(sel==='rv')return `${ut}／${TXT(REVIEW.name)}`;
 if(sel==='test'||sel==='ansheet')return TEST.gr?`${ut}／${TXT(TEST.name)}`:'';   /* 2026-12-10 02:17 川上さん「Bア」：章まとめ・単元テストの紙は上の小さい帯を出さない（頭に同じ題がある） */
 return ut;}
function __selRows(){const R=[];if(HAS_RV())R.push({t:'はじめに',ks:[['rv',REVIEW.name]]});
 PATS.forEach(pa=>{const hasEP=pa.parts.some(P=>P.k==='EP');const ks=[['p'+pa.no+'-P','Point']];if(pa.easy)ks.push(['p'+pa.no+'-Y','やさしい説明']);ks.push(['p'+pa.no+'-Q','WarmUp・Try・Exercise']);if(hasEP)ks.push(['p'+pa.no+'-EP','Exercise＋']);R.push({t:'パターン'+pa.no+' '+pa.name,ks:ks});});
 R.push({t:'まとめ',ks:[['test',TEST.name+'（問題用紙・解答解説）'],['ansheet','解答用紙']]});return R;}
/* ===== 本番のつなぎ口（mkapp.py の live_patch.py が足す・2026-10-17 段③） =====
   opt.live＝生徒アプリ。opt.done(part_id)→できたか／opt.onPartDone(part_id, 記録)／opt.onRush()→適当押しのポップ／
   opt.shuffle＝選択肢を毎回入れかえる／opt.resumeKey＝続きからの保存の名前／opt.capMs＝1問の時間の上限 */
var __mv='list';
function __gOf(n){const G=PGROUPS();return G.find(x=>x.ns.includes(n))||null;}
function __gPid(g){const x=PGROUPS().find(y=>y.g===g);if(!x)return null;const v=NAV[x.ns[0]];const P=v.test?TEST:v.rv?REVIEW:PATS[v.pi].parts[v.k];return P&&P.part_id||null;}
let __S=null;
function __newS(g){return {g,pid:__gPid(g),tot:0,ok:0,miss:[],wids:[],act:0,t0:Date.now(),hid:0,rw:0,pops:0,run:0,seen:{}};}
function __enter(u){const x=__gOf(cur.n);const g=x?x.g:null;if(!__S||__S.g!==g){__S=g?__newS(g):null;if(u&&__S&&opt.live&&opt.onStart){try{opt.onStart(__S.pid);}catch(e){}}}}
let __shownAt=Date.now();
function __first(P,it,st,ok){if(!opt.live||!LIVE())return;if(!__S)__enter();if(!__S)return;
 const key=cur.n+'_'+cur.i+'_'+cur.s;if(__S.seen[key])return;__S.seen[key]=1;
 const dt=Date.now()-__shownAt;__S.act+=Math.min(dt,opt.capMs||30000);__S.tot++;if(ok)__S.ok++;
 const wid=it&&it.wid;if(wid&&__S.wids.indexOf(wid)<0)__S.wids.push(wid);if(!ok&&wid&&__S.miss.indexOf(wid)<0)__S.miss.push(wid);
 if(!ok&&dt<2000){__S.rw++;__S.run++;if(__S.run>=3&&__S.pops<2&&opt.onRush){__S.pops++;__S.run=0;try{const _t0=Date.now();opt.onRush(()=>{const d=Date.now()-_t0;__shownAt+=d;if(__S)__S.hid+=d;});}catch(e){}}}else __S.run=0;
 __resSave();}
function __partDone(g){if(!__S||__S.g!==g)__S=__newS(g);const P0=__S;__S=null;__resClear();
 const x=PGROUPS().find(y=>y.g===g);const wids=[];if(x)x.ns.forEach(n=>{const v=NAV[n];const P=v.test?null:v.rv?REVIEW:PATS[v.pi].parts[v.k];if(P&&P.items)P.items.forEach(it=>{if(it.wid&&wids.indexOf(it.wid)<0)wids.push(it.wid);});});
 try{opt.onPartDone(P0.pid,{total:P0.tot,correct:P0.ok,miss_word_ids:P0.miss,word_ids:wids.length?wids:P0.wids,active_ms:Math.round(P0.act),duration_ms:Math.max(0,Date.now()-P0.t0-P0.hid),rush_wrong_count:P0.rw,rush_pops:P0.pops,started_at:new Date(P0.t0).toISOString()},{res:typeof __WRESG!=='undefined'&&__WRESG===g});}catch(e){console.log(e);}}
const __ORD={};
function __ord(st,o){if(!opt.shuffle||(st&&st.g1))return o;const c=st.c||[];if(c.length&&c.every(x=>/^\s*(\\\(\s*)?[ア-ンA-Za-z①-⑳]\s*(\\\))?\s*$/.test(String(x))))return o;
 const key=cur.n+'_'+cur.i+'_'+cur.s;if(!__ORD[key])__ORD[key]=shuf(o);return __ORD[key];}
function __day(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function __resSave(){if(!opt.resumeKey||!opt.live)return;const v=NAV[cur.n];if(!v||v.test)return;if(!(cur.i||cur.s||cur.pt||(__S&&__S.tot)||RV.round)){__resClear();return;}
 try{localStorage.setItem(opt.resumeKey,JSON.stringify({day:__day(),n:cur.n,i:cur.i,s:cur.s,pt:cur.pt,rv:{miss:[...RV.miss],round:RV.round},S:__S?Object.assign({},__S,{el:Date.now()-__S.t0-__S.hid}):null}));}catch(e){}}
function __resClear(){if(!opt.resumeKey)return;try{localStorage.removeItem(opt.resumeKey);}catch(e){}}
function __resLoad(){if(!opt.resumeKey)return null;try{const r=JSON.parse(localStorage.getItem(opt.resumeKey)||'null');if(!r||r.day!==__day()||!NAV[r.n]||NAV[r.n].test){__resClear();return null;}return r;}catch(e){return null;}}
/* 2026-12-22 08:34 川上さん（★一時停止とヘッダーの2行）：一時停止は共通の部品 ktPause。止めている間はテストの「残り」（TEL）・パートの学習時間（__S.hid）・1問の時間（__shownAt）を進めない。音は部品が止めて続きから鳴らす。先生のプレビューは止めない */
 {const W=window;if(W.ktPause&&opt.live&&!opt.preview){let __pzUn=W.ktPause.reg({au:true,
   /* 2026-12-23 20:21 川上さん：表紙（受け方を選ぶ所）・始める前・採点の画面では止めるものが無いので、一時停止にしない（前は開いているだけで「止められる」にしていて、学習履歴から戻ると「一時停止中」になった） */
   can:()=>{if(!(root.isConnected&&__mv==='q'&&LIVE()))return false;const h=document.getElementById('ph'),P=h&&h.querySelector('.phone');return !!P&&!P.matches('.tent,.gcov,.tres,.wres')&&!P.querySelector('.tstart');},
   where:()=>{let h='';try{const t=__realDoc.getElementById('ws-ttl');if(t&&t.textContent)h+='<div class="pz-q"><b>'+t.innerHTML+'</b></div>';const o=__rpI?__rpI():null;if(o&&o.test&&!(t&&t.textContent.indexOf(o.test)>=0))h+='<div class="pz-q">'+__he(o.test)+'</div>';if(o&&o.no)h+='<div class="pz-q"><ruby>問題<rt class="uf">もんだい</rt></ruby> <b>'+__he(o.no)+'</b></div>';}catch(e){}return h;}   /* 2026-12-22 どこ＝教材・パートと回・何問目（前は教材の名前だけ） */,
   stop:()=>{__PZ=true;},
   go:ms=>{__PZ=false;if(__S)__S.hid+=ms;__shownAt+=ms;}});
  const __pzW=W.setInterval(()=>{if(!root.isConnected){W.clearInterval(__pzW);if(__pzUn){__pzUn();__pzUn=null;}}},2000);}}
 {let __hidAt=0;__realDoc.addEventListener('visibilitychange',()=>{if(!root.isConnected)return;if(__realDoc.hidden)__hidAt=Date.now();else if(__hidAt){const d=Date.now()-__hidAt;__hidAt=0;if(__S)__S.hid+=d;__shownAt+=d;}});}
{const _d0=drawPhone;drawPhone=function(){__shownAt=Date.now();const r=_d0.apply(this,arguments);if(opt.live)__resSave();return r;};}

/* ===== テスト（段④ 2026-10-18）=====
   opt.tstate＝サーバーにある最後の回の記録／opt.onTestSubmit(part_id, 記録, 送るもの)＝提出／opt.onTestState(part_id, 記録)＝直しの進み／
   opt.onTestStart(part_id)＝［スタート］を押した／opt.onTestProg(part_id, 答えた数, 全部)＝途中の様子（5問ごと）／opt.rangePass()＝範囲で合格した版（A・B・C）／opt.testReady(part_id)＝'go'(青の塗り)・'can'(枠)・'late'(点線)／opt.tkey＝下書きの保存の名前 */
let __TP=null,__tNew=false;
/* テストの途中の様子（リアルタイムモード 2026-10-19 作業5の残り）：答えた小問の数が5の倍数か全部になったら opt.onTestProg(part_id, 答えた数, 全部)。正誤は送らない（テストは提出まで採点しない） */
let __tPA=-1;
function __tProg(){if(!opt.live||!opt.onTestProg||!LIVE()||typeof TEST==='undefined'||!TEST||!TFL||!TFL.length)return;const a=tans.filter(x=>x!==undefined&&x!==null).length;if(a===__tPA)return;const up=a>__tPA;__tPA=a;if(up&&(a%5===0||a===TFL.length)){try{opt.onTestProg(TEST.part_id,a,TFL.length);}catch(e){}}}

/* ===== 答えたときの音とコンボ（F-43・2026-10-18 川上さん「全部音とか演出を合わせるべき」）=====
   1問ずつ答えるもの（復習パート・WarmUp・Try・Exercise・Exercise＋・類題）の選択肢だけ。穴埋め（fillRun）とテストの答えている間は鳴らさない。
   opt.fx(t, n)：'hit'＝1回目で正解（n＝連続の数）／'miss'＝1回目でまちがい（連続は0に）／'ok'・'ng'＝2回目からの答え（連続は数えない）。
   連続はパートの区切り（学ぶ／練習／もっと練習／復習・類題のひとまとまり）ごとに0から。毎日学習の「記録とコンボは1回目で済んでいる」と同じ */
let __FXS={},__CMB=0,__CMBG=undefined;
function __fx(ok,key,redo){if(!opt.live||!opt.fx||!LIVE())return;
 const g=redo||((__gOf(cur.n)||{}).g);if(g!==__CMBG){__CMBG=g;__CMB=0;__FXS={};}
 const first=!__FXS[key];__FXS[key]=1;
 try{if(!first)opt.fx(ok?'ok':'ng',__CMB);else if(ok){__CMB++;opt.fx('hit',__CMB);}else{__CMB=0;opt.fx('miss',0);}}catch(e){}
 try{const c=document.querySelector('#ph .sbcmb');if(c)c.textContent=__CMB>=2?__CMB+'連続':'';}catch(e){}}
/* 進み具合の右はしの「N連続」（2026-10-19 作業4の5）。描き直したときも同じ数を出す。ひとまとまり（学ぶ／練習／もっと練習／復習・類題）が替わったら出さない */
WD1CMB=function(){if(!opt.live||!opt.fx||!LIVE())return 0;const g=(__gOf(cur.n)||{}).g;return g===__CMBG?__CMB:0;};
const __TKEEP=st=>{const c=st.c||[];return !c.length||!!st.g1||c.every(x=>/^\s*(\\\(\s*)?[ア-ンA-Za-z①-⑳]\s*(\\\))?\s*$/.test(String(x)));};
/* 選択肢の順（E-31）：問題・小問の順は変えず、選択肢だけを受けるたびに入れかえる。ア〜カ は見えている順に付く。perm[j]＝その小問の「見せる順 → 元の番号」 */
function __tPerm(p){TFL.forEach(x=>{if(!x.st0)x.st0=x.st;});
 if(p==='new'){p=(opt.live&&opt.shuffle)?TFL.map(x=>__TKEEP(x.st0)?null:shuf(x.st0.c.map((_,k)=>k))):null;}
 __TP=p&&p.length===TFL.length?p:null;
 TFL.forEach((x,j)=>{const s0=x.st0,o=__TP&&__TP[j];if(!o||o.length!==s0.c.length){x.st=s0;return;}x.st=Object.assign({},s0,{c:o.map(k=>s0.c[k]),a:o.indexOf(s0.a)});});}
/* 左の欄のテストの行（「◯点・直し途中」）を、いまの TSTATE に合わせる。採点（アプリ・紙）・解説を見た・類題のたびに呼ぶ。
   前は左の欄を描き直さなかったので、紙の答えを採点したあとも前の点が残っていた（川上さん 2026-10-18 12:50「直して」） */
function __tSideUpd(){try{const w=document.querySelector('.wst2 .wsm');if(!w)return;const o=w.querySelector('.tst'),h=tSideTxt();if(o){if(h)o.outerHTML=h;else o.remove();}else if(h)w.insertAdjacentHTML('beforeend',h);}catch(e){}}
function __tSend(){const pid=TEST.part_id,S=Object.assign({},TSTATE,{done:tDone(TSTATE)});
 if(__tNew){__tNew=false;const ok=TFL.filter((x,j)=>TSTATE.ans[j]===x.st.a).length;const miss=[];TFL.forEach((x,j)=>{if(TSTATE.ans[j]!==x.st.a&&x.it.wid&&miss.indexOf(x.it.wid)<0)miss.push(x.it.wid);});
  const missNo=[];TFL.forEach((x,j)=>{if(TSTATE.ans[j]!==x.st.a)missNo.push(x.it.no||(j+1));});   /* 2026-11-14 英検のまとめテスト：まちがえた番号とかかった時間（TEL）も送る */
  try{opt.onTestSubmit(pid,S,{score:TSTATE.got,correct:ok,total:TFL.length,miss_word_ids:miss,over_ms:TSTATE.over||0,paper:TSTATE.paper||'',el_ms:TEL,miss_no:missNo});}catch(e){console.log(e);}return;}
 if(opt.onTestState){try{opt.onTestState(pid,S);}catch(e){console.log(e);}}}
/* 単元まとめテストの「このあと」（合格＝80点以上を取って直しを終える・川上さん 2026-10-18 02:11 A）。文は章まとめテスト（E-38）と同じ形 */
function __tPassU(got){const d=TSTATE?tDone(TSTATE):false;const nm=TEST.name;
 const was=!!(opt.unitPassed&&opt.unitPassed(TEST.part_id));
 if(got>=80)return d?`<div class="okm tpass">合格！　${nm}に合格した。</div>`:`<div class="passn tpass">80点以上取れた。直し（解説・ノート・類題）が終わると、${nm}に合格。</div>`;
 if(was)return `<div class="passn tpass">${nm}には前に合格している。直しをして、まちがえた所を残さないようにしよう。</div>`;
 return `<div class="passn tpass">まだ合格ではない。直しが終わったら、もう一度受けて80点以上を目指そう（${nm}は80点以上を取って直しを終えれば合格）。</div>`;}
function __tRdy(){if(!opt.live||!opt.testReady)return '';try{const r=opt.testReady(TEST.part_id);return r?'rdy-'+r:'';}catch(e){return '';}}

/* ===== 紙のテストの答え（段⑤ 2026-10-18）=====
   opt.paper＝'sym'（自動採点：紙に書いた記号を入れる・2026-12-20 川上さん U2 ア＝問題用紙に書く紙も解答用紙の紙もあるので「紙」）／'ox'（○×入力：丸付けした正誤を入れる）。
   紙の選択肢は決まった並び（入れかえない）なので、ア〜カは紙と同じ。入れ終わったら、アプリで受けたのと同じ結果画面・記録 */
let __PAPER=null,__PA=null,__tPaperMode='';

/* 入力＝解答用紙と同じ形の表＋下にいつも出ている記号のボタン（2026-10-18 03:42 川上さん「解答用紙に合わせた方がわかりやすい」・モック\20261018_モック_紙の答えの入力_2案.html の案B）。
   押すと青いマスに入って次のマスへ進む。直すときはマスを押す。ボタンは画面の下に固定し、表と重ならないように下に空きを取り、入れるマスはボタンより上に見える位置まで動かす */
let __PCUR=0,__PLAST=-1;   /* __PLAST＝紙の答えを最後に入れた（押した）マス。［知らせる］の番号に使う（2026-12-11 修正メモ箱 flj5・川上さん 20:04「知らせるOK」）。○×を押すと __PCUR は次のマスへ進むので、今のマスでなくこちらを送る */
function __psub(x){const b=TEST.blocks[x.b];return b.ren?SN(x.k):b.grp?SNB(b,x.k):'';}
function __pval(j){const v=__PA[j];return v===undefined?'':(__PAPER!=='ox'&&__skUse(TFL[j].st))?'作図':(__PAPER==='ox'?(v==='o'?'○':'×'):(__eM(TFL[j].st)?__eK(TFL[j].st,v):typeof v==='string'?'✓':KANA[v]));}
function __pnext(j){let n=j+1;while(n<TFL.length&&__PA[n]!==undefined)n++;if(n>=TFL.length){n=__PA.findIndex(v=>v===undefined);}return n;}
/* 入れるマスが下のボタンに隠れないように、外側のスクロールを動かす（Shadow DOM の外の箱も見る） */
function __pscroller(el,any){let n=el;while(n){n=n.parentElement||(n.getRootNode&&n.getRootNode().host)||null;if(!n||n===__realDoc.body||n===__realDoc.documentElement)break;const s=getComputedStyle(n);if(/(auto|scroll)/.test(s.overflowY)&&(any||n.scrollHeight>n.clientHeight))return n;}return null;}
function __pshow(c,pad){try{const r=c.getBoundingClientRect(),pt=pad&&getComputedStyle(pad).position==='sticky'?pad.getBoundingClientRect().top:innerHeight,sc=__pscroller(c);let d=0;
 if(r.bottom>pt-12)d=r.bottom-(pt-12);else if(r.top<60)d=r.top-60;if(!d)return;if(sc)sc.scrollTop+=d;else window.scrollBy(0,d);}catch(e){}}
function __drawPaper(ph){const T=TEST,ox=__PAPER==='ox',B=T.blocks;__tPerm(null);if(!__PA){__PA=TFL.map(()=>undefined);__PCUR=0;__PLAST=-1;__pdLoad();}
 const nk=ox?2:Math.max(...TFL.map(x=>x.st.c.length));
 /* 2026-12-17 修正メモ箱 7pa6（川上さん 16:35「自分の答えを入力するボタンが枠からはみ出てない？」・iPad 横の写真）：ア〜カ のボタンの列が 1fr（最小＝中身の幅）で、右の枠からはみ出た。列を minmax(0,1fr)・ボタンを min-width:0・padding:0 にして枠に収める */
 const keys=ox?[['o','○'],['x','×']]:[...Array(nk).keys()].map(k=>[k,KANA[k]]);
 const rows=B.map((b,bi)=>{const js=tJs(bi);return `<div class="pcr"><div class="pcn">${DN(b.num)}</div><div class="pcc">${js.map(j=>`<span class="pcx" data-j="${j}">${__psub(TFL[j])}<b></b></span>`).join('')}</div></div>`;}).join('');
 ph.innerHTML=`<div class="phone ppaper"><div class="prog"><span class="tag X">${T.tag||T.name}</span>　紙の答え（${ox?'○×入力':'自動採点'}）</div>
  <div class="pplead">${ox?'丸付けした紙を見て、○×を入力しよう。':(TFL.some(x=>x.st.ord)?'紙に書いた記号と、並べかえの英文を入力しよう。':'紙に書いた記号を入力しよう。')}</div>${__pdN?`<div class="pdres"><span>前に入れたところから（${__pdN}／${TFL.length}）</span><button type="button" class="pdclr">最初から入れ直す</button></div>`:''}
  <div class="pck">${rows}</div><div class="tvh"></div><div class="tconf"></div>
  <div class="ppad"><div class="pph"></div><div class="ppo" style="display:none"></div><div class="ppk${ox?' ox':''}" style="grid-template-columns:repeat(${keys.length>6?Math.ceil(keys.length/2):keys.length},minmax(0,1fr))">${keys.map(([v,l])=>`<button type="button" data-v="${v}">${l}</button>`).join('')}</div>
  <button class="next ppgo">${ox?'記録する':'採点する'}</button></div></div>`;
 K(ph);
 const upd=(scroll,keepO)=>{const u=__PA.filter(v=>v===undefined).length;
  ph.querySelectorAll('.pcx').forEach(c=>{const j=+c.dataset.j;c.classList.toggle('un',__PA[j]===undefined);c.classList.toggle('cur',j===__PCUR);c.querySelector('b').textContent=__pval(j)||'　';});
  const x=TFL[__PCUR];const h=ph.querySelector('.pph');
  h.innerHTML=x?`いま入れる所：<b>${DN(TEST.blocks[x.b].num)} ${__psub(x)}</b>${!ox&&__eM(x.st)?`　<span class="pm2">${x.st.op?`${x.st.op[0]}番目→${x.st.op[1]}番目の順に押す${(__eMS['p'+__PCUR]||[]).filter(v=>v>=0).length===1?'（あと1つ）':''}`:`2つ選ぶ${(__eMS['p'+__PCUR]||[]).length===1?'（あと1つ）':''}`}</span>`:''}`:'全部のマスに入った。解答用紙と見比べてから採点しよう';K(h);
  if(!keepO){const po=ph.querySelector('.ppo'),pk=ph.querySelector('.ppk');if(po&&pk){if(!ox&&x&&__skUse(x.st)){po.style.display='';pk.style.display='none';__skPU=()=>upd(false,true);po.innerHTML='<div class="tsd">解答用紙にかいた作図を、同じようにかこう</div>'+__skH('z','p'+__PCUR);}
   else if(!ox&&x&&x.st.ord){po.style.display='';pk.style.display='none';
   po.innerHTML=__eUI(x.st,'p'+__PCUR,typeof __PA[__PCUR]==='string'?__PA[__PCUR]:undefined,'')+'<button type="button" class="next sub ppnx" style="margin-top:8px">次の問題へ</button>';
   /* 2026-12-21 17:27 川上さん「ア」（社員の報告：並べかえで最後の語を入れると同時に次の問題が出て、正しく入れたか確かめられない）：全部埋まってもこのマスに残り、［次の問題へ］で進む */
   {const nx=po.querySelector('.ppnx');if(nx)nx.onclick=()=>{__PCUR=__pnext(__PCUR);upd(true);};}
   __eBind(po,k=>TFL[+k.slice(1)].st,(k,v)=>{const j=+k.slice(1);__PA[j]=v;__PLAST=j;__pdSave();upd(true,true);});}
   else{po.style.display='none';po.innerHTML='';pk.style.display='';}}}
  ph.querySelector('.tvh').innerHTML=u?`<span class="tvu">まだ ${u}問</span>`:'<span class="tvok">全部入れた</span>';
  if(scroll){const c=ph.querySelector('.pcx.cur');if(c)__pshow(c,ph.querySelector('.ppad'));}};
 ph.querySelectorAll('.pcx').forEach(c=>c.onclick=()=>{__PCUR=+c.dataset.j;__PLAST=__PCUR;upd(true);});
 ph.querySelectorAll('.ppk button').forEach(b=>b.onclick=()=>{if(__PCUR<0||__PCUR>=TFL.length)return;const v=b.dataset.v;
  /* 2つ選ぶ（st.m2）：1つ目を押したらそのマスに残り、2つ目でマスが埋まって次へ。同じ記号をもう一度押すと外す */
  if(!ox&&__eM(TFL[__PCUR].st)){if(+v>=TFL[__PCUR].st.c.length)return;const r=__eMTap(TFL[__PCUR].st,'p'+__PCUR,__PA[__PCUR],+v);__PA[__PCUR]=r;__PLAST=__PCUR;__pdSave();if(r!==undefined){__PCUR=__pnext(__PCUR);}const cf=ph.querySelector('.tconf');if(cf)cf.innerHTML='';upd(true);return;}
  if(!ox&&+v>=TFL[__PCUR].st.c.length)return; /* その小問に無い記号は入れない */
  __PA[__PCUR]=ox?v:+v;__PLAST=__PCUR;__pdSave();__PCUR=__pnext(__PCUR);const cf=ph.querySelector('.tconf');if(cf)cf.innerHTML='';upd(true);});
 ph.querySelector('.ppgo').onclick=()=>{const u=__PA.filter(v=>v===undefined).length;const cf=ph.querySelector('.tconf');
  /* ○×入力は全部入れてから記録する。ボタンは押せるままにし、押したら最初の未入力のマスへ連れていく（仕上げプリントの「送る」と同じ・2026-09-01 の決まり） */
  if(u&&ox){__PCUR=__PA.findIndex(v=>v===undefined);upd(true);const c=ph.querySelector('.pcx.cur');if(c){c.classList.remove('miss');void c.offsetWidth;c.classList.add('miss');setTimeout(()=>c.classList.remove('miss'),1600);}
   if(opt.toast){try{opt.toast(u);}catch(e){}}return;}
  if(u&&!ox&&!cf.innerHTML){cf.innerHTML=`<div class="tcf">まだ入れていない問題が ${u}問あります。未回答として採点しますか？<div class="two"><button class="next" data-a="go">採点する</button><button class="next sub" data-a="back">もどる</button></div></div>`;
   cf.querySelector('[data-a=go]').onclick=__paperDone;cf.querySelector('[data-a=back]').onclick=()=>{cf.innerHTML='';};try{cf.scrollIntoView({block:'nearest'});}catch(e){}return;}
  __paperDone();};
 {const pd=ph.querySelector('.ppad'),sc=__pscroller(pd,true);if(sc){const pb=parseFloat(getComputedStyle(sc).paddingBottom)||0;pd.style.bottom=(-pb)+'px';}} /* 外の箱の下の余白のぶん下げて、画面のいちばん下に付ける */
 {const pc=ph.querySelector('.pdclr');if(pc)pc.onclick=()=>{__pdClear();__pdN=0;__PA=TFL.map(()=>undefined);__PCUR=0;__PLAST=-1;drawPhone();};}
 upd(false);__ptip(ph);}
/* 初めて開いたときだけ、使い方の吹き出しを2つ（青いマス＝ここに入る／下のボタン＝ここで選ぶ）。吹き出しは生徒アプリの「ヒント」（_gdTip_）と同じ見た目で出す＝opt.tip に任せる（2026-10-18 03:56・04:01 川上さん） */
function __ptip(ph){if(!opt.live||!opt.tip)return;try{opt.tip([ph.querySelector('.pcx.cur'),ph.querySelector('.ppk')],__PAPER);}catch(e){}}
function __paperDone(){const ox=__PAPER==='ox';__pdClear();__pdN=0;tans=__PA.map((v,j)=>ox?(v==='o'?TFL[j].st.a:-1):v);if(!ox&&__PA.__sk)tans.__sk=Object.assign({},__PA.__sk);__tPaperMode=__PAPER;__PAPER=null;__PA=null;
 window._ggTOver=0;TFRESH=false;cur.i=TFL.length;cur.s=0;cur.loaded=false;tDraftClear();drawPhone();try{root.scrollIntoView&&window.scrollTo(0,0);}catch(e){}}

/* ===== 紙の答えの入力の途中を、この端末に残す（2026-10-20 川上さん「閉じたら戻ってこれない」）=====
   置き場＝TKEY（生徒・テストごと）＋自動採点／○×入力ごと。送ったら消す。別の端末には残らない */
let __pdN=0;
const __pdKey=()=>TKEY+'_pd_'+(__PAPER||'');
function __pdSave(){if(!opt.live||!LIVE()||!__PAPER)return;try{localStorage.setItem(__pdKey(),JSON.stringify({a:__PA.map(v=>v===undefined?null:v),n:TFL.length,sk:__PA.__sk||undefined}));}catch(e){}}
function __pdClear(){try{localStorage.removeItem(__pdKey());}catch(e){}}
function __pdLoad(){__pdN=0;if(!opt.live||!LIVE()||!__PAPER)return;let d=null;try{d=JSON.parse(localStorage.getItem(__pdKey())||'null');}catch(e){d=null;}
 if(!d||!Array.isArray(d.a)||d.n!==TFL.length||d.a.length!==TFL.length)return;
 const a=d.a.map(v=>v===null?undefined:v),n=a.filter(v=>v!==undefined).length;if(!n)return;
 if(d.sk)a.__sk=d.sk;__PA=a;__pdN=n;const f=a.findIndex(v=>v===undefined);__PCUR=f<0?0:f;}

/* ===== テストの入口（2026-10-20 川上さん 02:53〜03:10）=====
   ワークシートのタブ・章まとめの行・解答用紙の QR・アプリの中の一覧、どこから開いても、テストに入るときはこの画面。
   前に受けていれば上に前の結果と［続きから］（直し済みなら［点数と解説を見る］）。その下に受け方3つ＝クロトレで解く・自動採点・○×入力。
   選ぶところは生徒アプリの「答え合わせのしかたを選ぶ」画面（shWsChoose_ の .shw-c）と同じ形。opt.entryHead＝{code, who}（QR から開いたとき） */
let __entPass=false;
function __tMarkFix(){const S=TSTATE;if(S&&S.paper&&!S.mark&&(S.done===true||S.paper==='ox'||Object.keys(S.seen||{}).length>0))S.mark=true;}  /* サーバーから読んだ記録には丸つけの印が無いことがある（2026-10-20 まで GAS が mark を捨てていた）。直し済み・○×入力・解説を見た記録は、丸つけは済みとする */
function __entNeed(){return !!(opt.live&&LIVE()&&!__entPass&&cur.i===0&&cur.s===0&&!tans.length);}
const __he=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function __entDate(at){const m=String(at||'').match(/(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/);return m?(+m[2])+'/'+(+m[3]):'';}
function __entSteps(S){const L=[],w=tWrongOf(S.ans||[]),D=S.done===true,sn0=Object.keys(S.seen||{}).length;
 /* サーバーの記録には mark（丸つけ）が残らないことがあるので、○×入力・解説を1つでも見た・直し済みなら丸つけは済みとみなす */
 if(S.paper)L.push(['丸つけ',D||!!S.mark||S.paper==='ox'||sn0>0]);
 if(w.length){const sn=w.filter(j=>S.seen&&S.seen[j]).length;L.push(['解説',D||sn===w.length]);L.push(['ノートに解き直し',D||tNoteOk(S)]);if(S.nq)L.push(['類題',D||!!S.redo]);}else L.push(['解説',true]);return L;}
const __EIC={app:'<path d="M5 4a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v16a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1z"/><path d="M11 17a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/>',
 sym:'<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/>',
 ox:'<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 12l2 2l4 -4"/>'};
const __eic=k=>`<svg class="ent-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${__EIC[k]}</svg>`;
function __drawEntry(ph){const T=TEST,S=(TSTATE&&TSTATE.got!=null)?TSTATE:null,H=opt.entryHead||null;
 /* 2026-12-23 17:56 川上さん「設定画面とか見に行くとすぐホーム画面に戻ってしまう…面倒くさい」：iPad がページを捨てて読み直しになったとき、入口を出さずに、いた画面（解く・紙の答えを入れる・採点のあと）から始める。
    渡すのは生徒アプリの _wsResume_（window.__ktBkGo＝{m:いた画面, s:大問の番号, pid, t}）。1回だけ・途中の答えがこの端末に無ければ今までどおり入口 */
 {const bg=window.__ktBkGo;if(bg&&opt.live&&LIVE()){window.__ktBkGo=null;if(Date.now()-bg.t<60000&&bg.pid===T.part_id){
   if(bg.m==='app'){const d=tDraftLoad();if(d&&Array.isArray(d.ans)){__entPass=true;TFRESH=true;TSTEP=null;tans=d.ans.map(a=>a===null?undefined:a);if(d.sk)tans.__sk=d.sk;if(d.tj)tans.__tj=d.tj;if(d.ud)tans.__ud=d.ud;TEL=d.el||0;__tPerm(d.perm||null);cur.s=Math.max(1,Math.min(T.blocks.length+1,+bg.s||1));if(opt.onTestStart){try{opt.onTestStart(T.part_id);}catch(e){}}return drawTest(ph);}}
   else if(bg.m==='sym'||bg.m==='ox'){__entPass=true;__PAPER=bg.m;__PA=null;TFRESH=true;return drawTest(ph);}
   else if(bg.m==='kk'&&S){__entPass=true;TFRESH=false;TSTEP=null;return drawTest(ph);}}}}
 /* 2026-12-22 学習履歴：opt.toKekka＝入口を出さず、前の結果（表紙の［前回の解説を見る］・［続きから］の先）を最初に開く。1回だけ（そのあとの「もう一度解く」などは今までどおり） */
 if(opt.toKekka&&S){opt.toKekka=0;__entPass=true;TFRESH=false;TSTEP=null;if(!T.diag&&__entSteps(S).every(x=>x[1]))__tGoRead=true;return drawTest(ph);}
 let top='';
 if(H&&H.code)top+=`<div class="ent-h"><span class="ent-cd">${__he(H.code)}</span></div>`;
 if(H&&H.who)top+=`<div class="ent-who"><b>${__he(H.who)}</b>さんとして記録します。</div>`;
 if(S&&GURU){}else if(S&&T.diag){top+=__dgEnt(S);}else if(S){const L=__entSteps(S),ci=L.findIndex(x=>!x[1]),dn=ci<0,ps=!!(S.pass||(S.got>=80&&dn));
  const md=S.paper==='ox'?'○×入力':S.paper==='sym'?'自動採点':'クロトレで解いた',dt=__entDate(S.at);
  top+=`<div class="ent-prev"><div class="ent-ph">前の結果${dt?'（'+dt+'）':''}</div><div class="ent-sc">${GURU?Math.round(S.got/T.pt)+' / '+TFL.length+'問':S.got+'点'}<small>${md}</small></div>`
   +`<span class="ent-tag ${dn?'ok':'fx'}">${ps?'合格':dn?'直し済み':'直しの途中'}</span>`
   +`<div class="ent-st">${L.map((x,i)=>`<span class="${x[1]?'d':i===ci?'cur':''}">${x[0]}</span>`).join('')}<span class="${dn?'d':''}">ゴール</span></div>`
   +`<button type="button" class="ent-big" data-e="cont">${dn?'点数と解説を見る':'続きから（解説・類題）'}</button></div>`;}
 const v=T.ver||'',nx=v&&v!==(GURU?'C2':TEST.vers?TEST.vers[TEST.vers.length-1]:'C')?NEXTV(v):'';
 const ask=GURU?(S?'もう一度解く':'解く　答え合わせのしかたを選ぶ'):(S&&T.diag)?(String(T.name||'スタート診断').replace(/テスト$/,'')+'テストをもう一度受ける'):S?(v?`<span class="ent-v">${VD(v)}</span>をもう一度受ける`:'このテストをもう一度受ける'):'答え合わせのしかたを選ぶ';
 const sub=GURU?'':(S&&T.diag)?'<p class="ent-sub">新しい回として記録し、学習するパートを出し直します。今の結果は「前回」として残ります。</p>':S?`<p class="ent-sub">${v?(nx?`次の ${VD(nx)} ではなく、同じ ${VD(v)} のテストをもう一度受けます。`:`同じ ${VD(v)} のテストをもう一度受けます。`):'同じテストをもう一度受けます。'}新しい回として記録し、今の点数は「前回」として残ります。</p>`:'';
 /* 2026-12-21 17:27 川上さん「ア」（社員の報告：クロトレから離れると解答の画面に戻れない・一覧から開くと○×の画面になる）：この端末に入れている途中の答え（__pdSave）があれば、上に［〇〇の途中から］ */
 let pdh='';if(opt.live&&LIVE()){['sym','ox'].forEach(m=>{try{const d=JSON.parse(localStorage.getItem(TKEY+'_pd_'+m)||'null');if(d&&Array.isArray(d.a)&&d.n===TFL.length){const n=d.a.filter(v=>v!==null).length;if(n)pdh+=`<button type="button" class="ent-big" data-e="${m}">${m==='sym'?'自動採点':'○×入力'}の途中から（${n}／${TFL.length}問）</button>`;}}catch(e){}});}
 const card=(k,t,d,a,w)=>`<button type="button" class="ent-c${w?' wide':''}" data-e="${k}">${__eic(k)}<b>${t}</b><small>${d}</small><span class="ent-act">${a}</span></button>`;
 ph.innerHTML=`<div class="phone tent${GURU?' gent':''}"><div class="prog"><span class="tag X">${T.tag||T.name}</span>${GURU?'　'+__gPN():''}</div>${GURU?__gEntHead():''}${top}${pdh}<div class="ent-ask">${ask}</div>${sub}<div class="ent-go">`
  +card('app','クロトレで解く','このタブレット・スマホで問題を解く',GURU?'解きはじめる':'テストを始める',true)
  +(false?'':card('sym','自動採点','紙に書いた記号を入れる','採点する')
  +card('ox','○×入力','丸付けが終わった紙の○×を入れる','結果を入力する'))+`</div></div>`;
 {const gp=ph.querySelector('.gpt');if(gp)gp.onclick=()=>{try{GURU.onPoint();}catch(e){}};}
 ph.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{const e=b.dataset.e;if(opt.onShin&&e!=='cont'&&e!=='read'){opt.onShin();return;}   /* 2026-12-24 中身を直す前の結果を見ているとき（index.html openEikenMt_）：もう一度受けるときは新しい問題で開き直す */
  __entPass=true;
  if(e==='cont'){TFRESH=false;TSTEP=null;}
  else if(e==='read'){TFRESH=false;TSTEP=null;__tGoRead=true;}   /* 2026-12-11 川上さん（修正の報告・iPad の写真）：完了したパートで［前回の解説を見る］を押すと、解説でなく類題のあとの完了の画面へ飛んでいた。解説の段から開く */
  else if(e==='app'){TFRESH=true;TSTEP=null;}
  else{__PAPER=e;__PA=null;TFRESH=true;}
  drawPhone();try{ph.scrollIntoView({block:'start'});}catch(err){}});}

/* 結果の点の下に、前回との差（確認テストと同じ色と言い方：初めての受験／前回より ＋◯点／前回より −◯点／前回と同じ） */
function __tDelta(got){if(!opt.live)return '';const p=cur.loaded?(TSTATE?TSTATE.prev:null):(TSTATE&&TSTATE.got!=null?TSTATE.got:null);
 if(p==null||p===undefined)return '<div class="tdl"><span class="tdp same">初めての受験</span></div>';const d=got-p;
 return `<div class="tdl"><span class="tdp ${d>0?'up':d<0?'dn':'same'}">${d>0?'前回より ＋'+d+'点':d<0?'前回より '+d+'点':'前回と同じ'}</span></div>`;}

 /* 図の文字が点・赤丸・線・ほかの文字と重ならないように置き直す */
function lfFix(svg){const all=[...svg.querySelectorAll('text')];if(!all.length)return true;
 let bbx;try{bbx=svg.getBBox();}catch(e){return false;}if(!bbx.width)return false;
 const vb=(svg.getAttribute('viewBox')||'0 0 0 0').split(/\s+/).map(Number),W=vb[2],H=vb[3];
 const __ring=c=>+c.getAttribute('r')>14&&(c.getAttribute('fill')||'').toLowerCase()==='none';const C=[...svg.querySelectorAll('circle')].filter(c=>!__ring(c)).map(c=>({x:+c.getAttribute('cx'),y:+c.getAttribute('cy'),r:+c.getAttribute('r')}));const RG=[...svg.querySelectorAll('circle')].filter(__ring).map(c=>({x:+c.getAttribute('cx'),y:+c.getAttribute('cy'),r:+c.getAttribute('r')}));
 const Ls=[...svg.querySelectorAll('line')].map(l=>({x1:+l.getAttribute('x1'),y1:+l.getAttribute('y1'),x2:+l.getAttribute('x2'),y2:+l.getAttribute('y2'),w:+(l.getAttribute('stroke-width')||1)})).filter(l=>l.w>=1.5);
 const mov=all.filter(t=>t.getAttribute('font-weight')==='700');const fixed=all.filter(t=>mov.indexOf(t)<0);
 const R=t=>{const b=t.getBBox();return {x:b.x-1,y:b.y,w:b.width+2,h:b.height};};
 const rr=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
 const rc=(a,c)=>{const nx=Math.max(a.x,Math.min(c.x,a.x+a.w)),ny=Math.max(a.y,Math.min(c.y,a.y+a.h));return (nx-c.x)**2+(ny-c.y)**2<(c.r+1)**2;};
 const seg=(p,q,r)=>{const ccw=(a,b,c)=>(c.y-a.y)*(b.x-a.x)>(b.y-a.y)*(c.x-a.x);const x=(a,b,c,d)=>ccw(a,c,d)!==ccw(b,c,d)&&ccw(a,b,c)!==ccw(a,b,d);const s=[[{x:r.x,y:r.y},{x:r.x+r.w,y:r.y}],[{x:r.x+r.w,y:r.y},{x:r.x+r.w,y:r.y+r.h}],[{x:r.x+r.w,y:r.y+r.h},{x:r.x,y:r.y+r.h}],[{x:r.x,y:r.y+r.h},{x:r.x,y:r.y}]];const inside=p.x>r.x&&p.x<r.x+r.w&&p.y>r.y&&p.y<r.y+r.h;return inside||s.some(e=>x(p,q,e[0],e[1]));};
 const placed=fixed.map(R);
 const rg=(a,k)=>{const nx=Math.max(a.x,Math.min(k.x,a.x+a.w)),ny=Math.max(a.y,Math.min(k.y,a.y+a.h)),dn=Math.hypot(nx-k.x,ny-k.y),df=Math.max(...[[a.x,a.y],[a.x+a.w,a.y],[a.x,a.y+a.h],[a.x+a.w,a.y+a.h]].map(p=>Math.hypot(p[0]-k.x,p[1]-k.y)));return dn<=k.r+1&&df>=k.r-1;};
 const cost=(a)=>{let c=0;RG.forEach(k=>{if(rg(a,k))c+=3;});if(a.x<0||a.y<0||a.x+a.w>W||a.y+a.h>H)c+=6;C.forEach(k=>{if(rc(a,k))c+=4;});placed.forEach(b=>{if(rr(a,b))c+=4;});Ls.forEach(l=>{if(seg({x:l.x1,y:l.y1},{x:l.x2,y:l.y2},a))c+=(l.w>=2?3:1);});return c;};
 mov.forEach(t=>{const a=R(t);const cx=a.x+a.w/2,cy=a.y+a.h/2;let an=null,best=1e9;C.forEach(k=>{const d=Math.hypot(k.x-cx,k.y-cy);if(d<Math.max(30,a.w*0.75)&&d<best){best=d;an=k;}});
  const now=cost(a);if(now===0){placed.push(a);return;}
  const ax=an?an.x:cx,ay=an?an.y:cy,ar=an?an.r:0;let bc=now,bp=null,bd=0;
  for(const d of [4,9,15,22,30,40,52,66])for(let i=0;i<16;i++){const th=i*Math.PI/8,ux=Math.cos(th),uy=Math.sin(th);
   const px=ax+ux*(ar+d+a.w/2)-a.w/2,py=ay+uy*(ar+d+a.h/2)-a.h/2;const b={x:px,y:py,w:a.w,h:a.h};const c=cost(b);const dd=Math.hypot(px+a.w/2-cx,py+a.h/2-cy);
   if(c<bc||(c===bc&&bp&&dd<bd)){bc=c;bp=b;bd=dd;}}
  if(bp&&bc<now){const dx=bp.x-a.x,dy=bp.y-a.y;t.setAttribute('x',(+t.getAttribute('x'))+dx);t.setAttribute('y',(+t.getAttribute('y'))+dy);placed.push(bp);}else placed.push(a);});
 return true;}
function lfRun(){document.querySelectorAll('svg.gr:not([data-lf])').forEach(s=>{if(s.getBoundingClientRect().width>0&&lfFix(s))s.setAttribute('data-lf','1');});}
setInterval(lfRun,300);document.addEventListener('click',()=>setTimeout(lfRun,60));

/* 図をタップで拡大（アプリの画面だけ） */
document.addEventListener('click',e=>{const z=document.querySelector('.gzoom');if(z){z.remove();return;}
 const g=e.target.closest&&e.target.closest('#ph svg.gr');if(!g)return;
 const d=document.createElement('div');d.className='gzoom';const c=g.cloneNode(true);c.removeAttribute('width');c.removeAttribute('height');
 c.querySelectorAll('[id]').forEach(n=>n.id+='z');c.querySelectorAll('[clip-path]').forEach(n=>n.setAttribute('clip-path',n.getAttribute('clip-path').replace(')','z)')));
 d.appendChild(c);document.body.appendChild(d);});



 if(!GURU){const _dn=drawPhone;drawPhone=function(){const ph=document.getElementById('ph');if(__gR){__gRDraw(ph);try{__fitL(ph);__toTop();}catch(e){}return;}return _dn.apply(this,arguments);};}   /* 2026-12-01 番号5：まとめテストの類題もぐるぐると同じ画面（__gRDraw） */
 if(GURU){const _dg=drawPhone;drawPhone=function(){const ph=document.getElementById('ph');
   if(__gStage==='cover'){__gCover(ph);try{__fitL(ph);}catch(e){}return;}
   if(__gR){__gRDraw(ph);try{__fitL(ph);__toTop();}catch(e){}return;}
   const r=_dg.apply(this,arguments);
   try{const solving=ph.querySelector('.tstrip,.ppk,.chunk,.ezcard');const pg=ph.querySelector('.phone>.prog');
    const ge=ph.querySelector('.gent');if(ge)K(ge);
    if(!solving&&!ge&&pg&&!pg.querySelector('.peek'))pg.insertAdjacentHTML('beforeend',__gPeekBtn());
    if(solving){const pk=ph.querySelector('.phone>.prog .peek');if(pk&&!ph.querySelector('.chunk'))pk.remove();}
    __gTkClose();try{__gTkBind(ph);}catch(e){console.log(e);}
    /* 解説は問題の枠のどこを押しても開く（16:22「解説ボタン押しづらい」） */
    ph.querySelectorAll('.gtr .gtq,.gtr .gta').forEach(e=>{e.style.cursor='pointer';e.onclick=ev=>{if(ev.target.closest('.gtk'))return;const b=e.closest('.gtr').querySelector('.trh');if(b)b.click();};});
    if(ph.querySelector('details.rdr'))try{bindRdr(ph);}catch(e){}
    ph.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{try{GURU.onPoint(b.dataset.pc);}catch(e){}});
    const tw=__realDoc.createTreeWalker(ph,NodeFilter.SHOW_TEXT);let t;const L=[];while((t=tw.nextNode()))L.push(t);
    L.forEach(n=>{let v=n.nodeValue,o=v;v=v.replace(/解答用紙/g,'プリント').replace(/直し済み/g,'完了').replace(/100点満点/g,TFL.length+'問').replace(/([＋−\-+]?)(\d+(?:\.\d+)?)点/g,(m,sg,x)=>{const q=Math.round((+x)/TEST.pt);return Math.abs(q*TEST.pt-(+x))<0.01?sg+q+'問':m;});if(v!==o)n.nodeValue=v;});}catch(e){console.log(e);}
   return r;};}

 if(opt.dark){const wb=sh.querySelector('.wsbody');if(wb)wb.classList.add('dk');/* 2026-11-30：暗い画面の地は外側の入れ物の色をそのまま見せる（.wsbody.dk は透明）。まとめテストの入れ物 .gg-root は明るい地なので、ここで透明にしてページの地を見せる */try{const hh=sh.host;if(hh&&hh.classList&&hh.classList.contains('gg-root'))hh.style.background='transparent';}catch(e){}}
 try{if(opt.dark){sh.host.setAttribute('data-tk-dk','');sh.__tkW=1;__tkDkWatch(sh);}else sh.host.removeAttribute('data-tk-dk');}catch(e){}   /* 2026-12-01 番号7：暗い画面のしるし（toku_iro.css の :host([data-tk-dk])） */
 if(opt.live){
  pvShowAns=false;__PAPER=(opt.paper==='sym'||opt.paper==='ox')?opt.paper:null;
  if(opt.shuffle){Object.keys(POOL).forEach(id=>POOL[id].forEach(it=>it.steps.forEach(s=>{if(__TKEEP(s))return;const o=shuf(s.c.map((_,k)=>k));const c0=s.c.slice();s.c=o.map(k=>c0[k]);s.a=o.indexOf(s.a);})));}
  const r=__PAPER?null:__resLoad();
  /* 生徒アプリのワークシートの一覧でパートを押したとき（opt.startPid・2026-10-19 川上さん「他の教材に合わせて」）：その パートから始める。続きの記録が同じパートなら続きから */
  const __SPN=opt.startPid?NAV.findIndex(v=>{const P=v.test?TEST:v.rv?REVIEW:PATS[v.pi].parts[v.k];return P&&String(P.part_id)===String(opt.startPid);}):-1;
  if(__PAPER){cur={n:NAV.length-1,i:0,s:0,pt:0};tans=[];__mv='q';appView();}
  else if(__SPN>=0&&!(r&&r.n===__SPN)){RV={miss:new Set(),round:null};cur={n:__SPN,i:0,s:0,pt:0};tans=[];TSEEN={};__enter(true);__mv='q';appView();}
  else if(r){RV={miss:new Set(r.rv&&r.rv.miss||[]),round:r.rv&&r.rv.round||null};cur={n:r.n,i:r.i,s:r.s,pt:r.pt};tans=[];TSEEN={};__S=r.S||null;if(__S&&!__S.seen)__S.seen={};if(__S){__S.t0=Date.now()-(__S.el||0);__S.hid=0;if(opt.onStart){try{opt.onStart(__S.pid);}catch(e){}}}__mv='q';appView();}
  else{const G=PGROUPS();const g=G.find(x=>!x.opt&&!pdGet(x.g))||G[0];cur={n:g?g.ns[0]:0,i:0,s:0,pt:0};__enter();__mv='list';appView();}
 } else __WS_BOOT();
 /* 先生のプレビュー（opt.preview）：モックのプレビューのバー（◀ ▶・答え・解説を出す）をそのまま出す。opt.startPid のパートから */
 if(opt.preview&&!opt.live){try{pvBar();}catch(e){console.log(e);}
  if(opt.startPid){const n=NAV.findIndex(v=>{const P=v.test?TEST:v.rv?REVIEW:PATS[v.pi].parts[v.k];return P&&String(P.part_id)===String(opt.startPid);});const k=SCR.findIndex(x=>x.n===n);if(k>=0)pvGo(k);}}
 /* 2026-12-15 川上さん Z（「一覧はこれだけで1行占有してて無駄」）：opt.backList（関数）があれば［← 一覧］を教材名の行（.ghl）か結果のカードの上の行（.wr-top）の頭に入れる（どちらも無い表紙は、進捗カードの行 .sbw の左。22:3x 本番の確かめで表紙に無かったのを直した）。渡すのは guru/gg_shell.js（ホームの中で開く形 NOL のときは渡さない） */
 {const __gBkPut=()=>{try{if(typeof opt.backList==='function'){const ph=document.getElementById('ph');const t=ph&&(ph.querySelector('.ghl')||ph.querySelector('.wr-top')||ph.querySelector('.sbw'));if(t&&!t.querySelector('.ghbk')){t.insertAdjacentHTML('afterbegin','<button type="button" class="ghbk">← 一覧</button>');t.querySelector('.ghbk').onclick=()=>{try{opt.backList();}catch(e){console.log(e);}};}}}catch(e){console.log(e);}};
  const _dB=drawPhone;drawPhone=function(){const r=_dB.apply(this,arguments);__gBkPut();return r;};__gBkPut();}
 if(__gN){const g=__gRLoad();__gR=(g&&g.sig===__gN.sig&&!g.done)?g:{sig:__gN.sig,round:1,ph:'solve',i:0,list:__gN.list,ans:[],res:[],ans2:[],res2:[]};__gRSave();drawPhone();}   /* 途中で閉じた続き（同じ日・同じ問題）は、答えたところから */   /* 23:1x：はじめの1枚（表紙）はこの外側を足す前に描かれているので、足したときにも1回入れる */
 if(opt.live)window.ktTokuIma_=function(){try{const P=curPart();if(!root.isConnected||!LIVE()||!P||!P.test||__entNeed())return null;const m=__PAPER||(__gR?'':cur.i>=TFL.length?'kk':cur.s>0?'app':'');if(m==='app')tDraftSave();return m?{m:m,s:cur.s,pid:TEST.part_id}:null;}catch(e){return null;}};   /* いまいる画面（裏に回るときに生徒アプリが覚える・2026-12-23） */
 return {pvHook:function(){const _dp=drawPhone;drawPhone=function(){_dp.apply(this,arguments);try{pvAuto()}catch(e){}};},pvGo:function(k){return pvGo(k);},SCR:SCR,setShowAns:function(v){pvShowAns=!!v;},appView:function(){return appView();},cur:function(){return cur;},back:function(){if(!GURU||!opt.live||__entNeed())return false;try{if(cur.s>0&&tans.length)tDraftSave();}catch(e){}TSTEP=null;goPart(NAV.length-1);return true;},   /* 2026-12-11 19:03 川上さん「戻るを1つ前に戻るにすべき」：ぐるぐるの回の中（解く・採点のあと）から、その回の入口へ。入口にいるときは false（外の一覧へ戻す） */goList:function(){__mv='list';appView();},paperHtml:function(a){const e=sh.getElementById(a?'v-a':'v-q');return e?e.innerHTML:'';},paperBand:function(el){return __paperBand(el);},selRows:function(){return __selRows();},lfFix:function(s){try{return lfFix(s);}catch(e){return false;}},K:function(el){K(el);},arr:function(el){try{return __gArrPaper(el);}catch(e){return 0;}},mv:function(){return __mv;},goPart:function(n){return goPart(n);},testPid:function(){return TEST&&TEST.part_id||'';},
  /* 2026-12-23 教材を良くするための記録（kyotsu/manabi.js）に渡す「いまどの画面か」。1秒に1回呼ばれるので、画面の大きさは測らず、持っている値だけで答える */
  mnInfo:function(){try{if(!LIVE())return null;const P=curPart(),pid=(TEST&&TEST.part_id)||(P&&P.part_id)||'';let s='',g='';
   if(__gN)s=g=__gN.lab;else if(__PAPER)s=g='紙の答えを入れる';else if(__entNeed())s=g='入口';
   else if(P&&P.test){if(__gR){s=g='類題';}
    else if(cur.i>=TFL.length){const L=tSteps(TSUM()),t=TSTEP!=null&&L[TSTEP]?L[TSTEP].t:'完了';s=g='採点のあと '+t;}
    else if(cur.s===0)s=g='始める前';else if(cur.s>TEST.blocks.length)s=g='見直し';else{g='解く';s='解く '+cur.s;}}
   else if(__mv==='list')s=g='一覧';
   else if(P&&P.wu&&NAV[cur.n].pi!=null&&cur.pt<PSL(PATS[NAV[cur.n].pi]).length){g='Point';s=navName(cur.n)+' Point'+cur.pt;}
   else{g='練習';s=navName(cur.n)+' '+(cur.i+1)+'-'+(cur.s+1);}
   return {pid:pid,s:s,g:g};}catch(e){return null;}},
  /* 2026-11-29 共通部品化 段3 順5：［おかしい所を知らせる］に入れる「いま見ている所」。画面のまん中にいちばん近い問題（解く画面の .tsq・採点後の .wr-q）を返す。問題の無い画面（表紙・類題など）は画面の文の頭 */
  rpInfo:__rpI=function(jF){try{   /* 2026-12-22 jF＝採点のあとの行の［おかしい所を知らせる］（kyotsu/shiraseru.js ktRpRow）から、その行の番号（data-j）を渡す */
   const vh=window.innerHeight||800,strip=s=>{const d=__realDoc.createElement('div');d.innerHTML=String(s||'');return (d.textContent||'').replace(/\s+/g,' ').trim();};
   let best=null,bd=1e9;[...sh.querySelectorAll('.tsq[data-j],.wr-q[data-j]')].forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;const d=Math.abs((r.top+r.bottom)/2-vh/2);if(d<bd){bd=d;best=e;}});
   /* 2026-12-11 flj5：紙の答えを入れる画面（自動採点・○×入力）では、最後に入れたマス（なければ今のマス）の問題を送る。番号を選び直す口（pick）と、入れた答え（ans）も渡す */
   const onPaper=!best&&__PA&&__PAPER&&!!sh.querySelector('.pcx');
   const j=(jF!=null&&!isNaN(+jF))?+jF:best?+best.dataset.j:(onPaper?(__PLAST>=0?__PLAST:(__PCUR>=0&&__PCUR<TFL.length?__PCUR:null)):null),x=(j!=null&&typeof TFL!=='undefined'&&TFL[j])?TFL[j]:null;
   const noOf=jj=>{const y=TFL[jj];return (y&&TEST&&TEST.blocks&&TEST.blocks[y.b])?strip(String(TEST.blocks[y.b].num))+strip(__psub(y)):'';};
   const qOf=jj=>{const y=TFL[jj];return y?strip(((y.it&&y.it.q)||'')+' '+((y.st&&y.st.s)||'')).slice(0,160):'';};
   let no=x?noOf(j):'';
   const ph=sh.querySelector('.phone')||sh.querySelector('.wsbody');
   let scr=(jF!=null&&!isNaN(+jF))?'採点のあと':best?(best.classList.contains('tsq')?'解く画面':'採点のあと'):(onPaper?(__PAPER==='ox'?'○×入力':'自動採点'):'');
   /* 2026-12-11 川上さん（iPad の写真）「どこがおかしい？の「」の中の文が長く、どの範囲を示しているか不明」：問題が決まらない画面（点数の画面・入口など）では、画面の字をまるごと入れない。画面の名前だけ（採点のあとは段の名前） */
   if(!best&&!onPaper){try{const ws=sh.querySelector('.wres,.sbar');if(ws&&ws.offsetParent){const L=tSteps(TSUM()),st=(TSTEP!=null)?L[TSTEP]:null;scr='採点のあと（'+(st?st.t:'点数')+'）';}else if(sh.querySelector('.tent,.tstart'))scr='始める前の画面';}catch(eS){}}
   const o={test:(TEST&&(TEST.tag||TEST.name))||'',pid:(TEST&&TEST.part_id)||'',ver:(TEST&&TEST.ver)||'',screen:scr,j:j,no:no,q:x?qOf(j):''};
   if(onPaper){o.ans=(j!=null?__pval(j):'');o.nos=TFL.map((y,jj)=>noOf(jj));o.pick=jj=>({j:jj,no:noOf(jj),q:qOf(jj),ans:__pval(jj)});}
   return o;
  }catch(e){return null;}},
  /* 2026-12-28 先生画面の「間違いを見る」（kyotsu/machigai.js）：間違えた問題だけを、採点のあとの画面と同じ行（__wrTRow）で並べる。o＝{ans:答えの並び,perm,no:番号,miss:問題の id}。返り＝{n:出した数}・問題の数がちがう前の版は {old:その数} */
  miru:function(o){const ph=document.getElementById('ph');if(!ph||!TFL.length)return null;drawPhone=appView=function(){__skLater();};/* あとから始まる描き直し（作図の部品を読んだあとなど）で、並べた問題が消えないようにする。作図の再生だけは、部品を読み終わったら出す */const A=o.ans||[],M=(o.miss||[]).map(String),N=(o.no||[]).map(String);if(A.length>TFL.length||(A.length&&A.length<TFL.length&&!M.some(m=>TFL.some(x=>String(x.it.wid)===m))&&!N.some(n=>+n>A.length)))return {old:A.length};   /* 短いだけなら、最後の問題が未回答（後ろの空きは記録に残らない） */
   __tPerm(o.perm||null);tans=TFL.map((x,j)=>A[j]===null||A[j]===undefined?undefined:A[j]);if(o.sk)tans.__sk=o.sk;TSEEN={};
   let ng=A.length?TFL.map((x,j)=>j).filter(j=>tans[j]!==TFL[j].st.a):[];if(!ng.length)ng=TFL.map((x,j)=>j).filter(j=>M.includes(String(TFL[j].it.wid))||N.includes(String(TFL[j].it.no||j+1)));
   ph.innerHTML='<div class="phone wres mi">'+__wrTRows(ng,false)+'</div>';K(ph);try{ktGyo.lz(ph);ktGyo.vz(ph);}catch(e){}__wrAuB(ph);ph.querySelectorAll('.wr-hid').forEach(e=>e.onclick=()=>e.classList.add('peel'));return {n:ng.length};},
  sh:sh};
};
})();
