/* kyotsu/kami_waku.js：紙の枠（2026-12-08 川上さん 質問K ア・L ア・M ア・N ア／2026-12-09 02:36 下の行の形を決定）。正＝このファイル。手で直すのはここだけ。直したら 道具 gyo_kumikomu.py kumikomu で teacher.html の印 KT-KW の間に入れる。
   紙の一覧と枠の決まりの正本＝ジョブス用\仕様書\KWT_紙の一覧.md の「枠の決まり」。
   下の行（紙の側が置くもの）：<div class="sh-ft kw-ft" data-kw-g="まとまりの印"><span class="kw-l">教材と紙の名前と回</span><span class="kw-c"></span><span class="kw-r"></span></div>
   ・kw-l＝左（紙の側が書く。例「中3数学 入試パターン　問題用紙　A教室」）
   ・kw-c＝真ん中に大きく「パートの中のページ」（1 / 2）。数えるまとまり＝data-kw-g が同じページ（回ごと）。1ページだけのまとまり（表紙など）は出さない（12-09 質問B ア）
   ・kw-r＝右に小さく灰色「12月9日 刷」。通し番号にチェックがあるとき「　通し 3 / 12」を足す（1回の印刷全体・白紙は数えない）
   ・真ん中の番号は下の行の高さを変えない（絶対位置で下の行の上へはみ出す）＝紙の組み方（下の行の位置で測る gLay・limOf）を変えない
   ktWaku.fill(host[,opt])：印刷する直前（両面の白紙を入れたあと）に、host の中の下の行（.kw-ft）1つ＝1ページとして数えて番号を入れる（2026-12-09 係C案）
   ktWaku.ui()：印刷の窓に置くチェック2つの HTML（全部の印刷の窓でこれを使う）。ktWaku.opt()＝今の選び（端末に覚える・はじめは ページだけ）
   2026-12-09 係D の案（v20261209b）：ktWaku.flow(src,o)＝流して組む紙（学習状況レポート・生徒一覧・リアルタイムの生徒ごとの紙）を1ページずつの箱 .kw-pg に分ける。ktWaku.blank(o)＝白紙の箱。
   下の行の無いページ（白紙）は数えない。v20261209d＝係C（下の行で数える）と係D（flow・blank）をジョブスが1つにした */
(function(){
  if(window.ktWaku&&window.ktWaku.v==='20261209g')return;
  var KEY='kwt_t_kw_opt';
  function day(){var d=new Date(Date.now()+9*3600*1000);return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日 刷';}
  function opt(){var o={page:true,tsu:false};try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object'){if(s.page!==undefined)o.page=!!s.page;if(s.tsu!==undefined)o.tsu=!!s.tsu;}}catch(e){}return o;}
  function save(o){try{localStorage.setItem(KEY,JSON.stringify({page:!!o.page,tsu:!!o.tsu}));}catch(e){}}
  function ui(){var o=opt();
    return '<div class="kw-opts"><span class="kw-oh">紙の下の番号</span>'
      +'<label><input type="checkbox" data-kw-opt="page"'+(o.page?' checked':'')+'> パートの中のページ（1 / 2）</label>'
      +'<label><input type="checkbox" data-kw-opt="tsu"'+(o.tsu?' checked':'')+'> 通し番号（いっしょに刷る紙の全部の中の何枚目か）</label></div>';}
  try{document.addEventListener('change',function(e){var t=e.target;if(!t||!t.getAttribute||!t.hasAttribute('data-kw-opt'))return;var o=opt();o[t.getAttribute('data-kw-opt')]=!!t.checked;save(o);
    [].forEach.call(document.querySelectorAll('input[data-kw-opt="'+t.getAttribute('data-kw-opt')+'"]'),function(x){x.checked=!!t.checked;});},true);}catch(e){}
  function fill(host,o){
    if(!host)return 0;o=o||opt();
    /* 1ページ＝下の行（.kw-ft）1つ（2026-12-09 係C案・ジョブスが係D の箱 .kw-pg と1つにした）。紙の側は1ページに下の行を1つだけ置く。
       生徒ごとの箱 .p-unit の中にページが並ぶ紙（仕上げ・ペラ）も、1ページずつの箱 .kw-pg で組んだ紙も、これで同じに数える。白紙は下の行が無いので数えない */
    var fts=[].slice.call(host.querySelectorAll('.kw-ft'));
    var N=fts.length,dd=day(),G={},n=0;
    var gOf=function(f){var g=f.getAttribute('data-kw-g');if(g)return g;var l=f.querySelector('.kw-l');return 'l:'+(l?l.textContent:'');};
    fts.forEach(function(f){var g=gOf(f);(G[g]=G[g]||[]).push(f);});
    fts.forEach(function(f,i){var g=G[gOf(f)],j=g.indexOf(f)+1;
      var c=f.querySelector('.kw-c');if(!c){c=document.createElement('span');c.className='kw-c';var r0=f.querySelector('.kw-r');f.insertBefore(c,r0||null);}
      c.textContent=(o.page&&g.length>1)?(j+' / '+g.length):'';
      var r=f.querySelector('.kw-r');if(r)r.textContent=dd+(o.tsu?'　通し '+(i+1)+' / '+N:'');n++;});
    return n;
  }
  /* 2026-12-09 係D の案：流して組む紙を1ページずつの箱 .kw-pg に分ける（学習状況レポート・生徒一覧・リアルタイムの生徒ごとの紙＝KWT_紙の一覧.md 16・18・19）。
     ページの外の余白を 0（@page kwz・横は kwzy）にし、余白は箱の中で取る＝Chrome のヘッダーとフッターが出ない（枠の決まり・12-09 02:55 に確かめた形）。
     箱（縦）＝210×296.5mm。中で上16・右8・左16mm をあけ、中身は 186×270mm。下の 10.5mm に下の行。箱（横 .kw-yoko）＝297×209.5mm。上右左 7mm・中身 283×192mm。
     flow(src,o)：src の子を順に箱へ入れ、はみ出したら次の箱へ送る。はみ出した子は中身で分ける（Chrome と同じ）。o.keep に合う子と表の行・図は分けずに次の箱へ送る。
       表は行で分け、見出しの行（thead）を毎ページくり返す。列の幅は分ける前の幅に止める（ページごとに列の幅が変わらないように）。
       o.host＝箱を入れる所（画面に出ているか、画面の外で幅を持つ所）・o.cls＝'kw-yoko' で横・o.g＝data-kw-g・o.l＝下の行の左の字・o.css＝箱の中の src の写しに足す style・o.keep＝分けない子（CSS のセレクタ）
       返す＝作った箱の配列。src の子は箱へ移る（src は空になる）。1ページより高い「分けられない物」（図・表の1行）は下が切れる
     blank(o)：白紙の箱（下の行なし＝番号を数えない・右下に小さな印＝プリンタの白紙とばしで消えない） */
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function pg0(cls){var p=document.createElement('div');p.className='kw-pg'+(cls?' '+cls:'');return p;}
  function blank(o){o=o||{};var p=pg0(o.cls);p.innerHTML='<div class="kw-bd"></div><i class="kw-mk"></i>';if(o.host)o.host.appendChild(p);return p;}
  function fixCols(root){[].forEach.call(root.querySelectorAll('table'),function(t){
    if(t.querySelector('colgroup')||!t.tHead||t.tHead.rows.length!==1)return;
    var cs=[].slice.call(t.tHead.rows[0].cells);if(!cs.length||cs.some(function(c){return (c.colSpan||1)!==1;}))return;
    var w=cs.map(function(c){return c.getBoundingClientRect().width;}),tw=t.getBoundingClientRect().width;if(!tw)return;
    var cg=document.createElement('colgroup');cg.innerHTML=w.map(function(x){return '<col style="width:'+x.toFixed(2)+'px">';}).join('');
    t.insertBefore(cg,t.firstChild);t.style.tableLayout='fixed';t.style.width=tw.toFixed(2)+'px';});}
  function flow(src,o){
    o=o||{};var host=o.host,pages=[],path=[src],cps=[],bd=null,fresh=true,HEAD=/^(COLGROUP|THEAD|CAPTION)$/,NOSPLIT=/^(TR|IMG|SVG|svg|CANVAS)$/;
    if(!host||!src)return pages;
    function shell(n){var c=n.cloneNode(false);if(n.tagName==='TABLE')[].forEach.call(n.children,function(k){if(HEAD.test(k.tagName))c.appendChild(k.cloneNode(true));});return c;}
    function newPage(){var p=pg0(o.cls);
      p.innerHTML='<div class="kw-bd"></div><div class="kw-ft" data-kw-g="'+esc(o.g||'')+'"><span class="kw-l">'+esc(o.l||'')+'</span><span class="kw-c"></span><span class="kw-r"></span></div>';
      host.appendChild(p);pages.push(p);bd=p.firstChild;cps=[];var par=bd;
      path.forEach(function(n,i){var c=shell(n);if(i===0&&o.css)c.style.cssText+=';'+o.css;par.appendChild(c);cps.push(c);par=c;});fresh=true;}
    function over(){return bd.scrollHeight>bd.clientHeight+1;}
    function empty(c){if(c.tagName==='TABLE')return ![].some.call(c.rows,function(r){return r.parentNode.tagName!=='THEAD';});return !c.firstElementChild&&!String(c.textContent||'').trim();}
    function prune(){for(var i=cps.length-1;i>=1;i--){var c=cps[i];if(c.parentNode&&empty(c))c.parentNode.removeChild(c);else break;}}
    function canSplit(n){return !!n.firstElementChild&&!NOSPLIT.test(n.tagName);}
    function whole(n){return NOSPLIT.test(n.tagName)||!!(o.keep&&n.matches&&n.matches(o.keep));}
    function split(n,d){cps[d].removeChild(n);var sh=shell(n);cps[d].appendChild(sh);path[d+1]=n;cps[d+1]=sh;
      [].slice.call(n.childNodes).forEach(function(k){if(n.tagName==='TABLE'&&k.nodeType===1&&HEAD.test(k.tagName))return;put(k,d+1);});
      path.length=d+1;cps.length=d+1;}
    function put(n,d){
      cps[d].appendChild(n);
      if(n.nodeType!==1)return;
      if(!over()){fresh=false;return;}
      if(!whole(n)&&canSplit(n)){split(n,d);return;}
      if(!fresh){cps[d].removeChild(n);prune();newPage();cps[d].appendChild(n);if(!over()){fresh=false;return;}}
      if(canSplit(n)){split(n,d);return;}   /* 1ページより高い「分けない子」は、しかたなく中で分ける */
      fresh=false;}   /* 分けられない物が1ページより高い＝下が切れる */
    newPage();
    var keep=src.style.cssText;if(o.css)src.style.cssText+=';'+o.css;bd.replaceChild(src,cps[0]);fixCols(src);bd.replaceChild(cps[0],src);src.style.cssText=keep;
    [].slice.call(src.childNodes).forEach(function(k){put(k,0);});prune();
    return pages;}
  var CSS='.kw-ft{display:flex!important;justify-content:space-between;align-items:flex-end;text-align:left}'
    +'.kw-ft .kw-l{color:#475569}'
    +'.kw-ft .kw-c{position:absolute;left:50%;bottom:0;transform:translateX(-50%);font-size:15px;font-weight:700;color:#111;line-height:1;white-space:nowrap}'
    +'.kw-ft .kw-r{color:#94a3b8;font-size:.9em;white-space:nowrap}'
    +'.kw-opts{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;font-size:13px;margin:6px 0}.kw-opts .kw-oh{font-weight:700;color:#334155}.kw-opts label{display:inline-flex;gap:5px;align-items:center;cursor:pointer}';
  CSS+='.kw-pg{position:relative;width:210mm;height:296.5mm;box-sizing:border-box;padding:16mm 8mm 0 16mm;overflow:hidden;background:#fff/*iro:紙*/;page:kwz;break-after:page;page-break-after:always;break-inside:avoid}'
    +'.kw-pg:last-child{break-after:auto;page-break-after:auto}'
    +'.kw-pg>.kw-bd{height:270mm;overflow:hidden}'
    +'.kw-pg>.kw-ft{position:absolute;left:16mm;right:8mm;bottom:4mm;font-size:9px;line-height:1.2}'
    +'.kw-pg.kw-yoko{width:297mm;height:209.5mm;padding:7mm 7mm 0 7mm;page:kwzy}'
    +'.kw-pg.kw-yoko>.kw-bd{height:192mm}.kw-pg.kw-yoko>.kw-ft{left:7mm;right:7mm}'
    +'.kw-pg>.kw-mk{position:absolute;right:8mm;bottom:8mm;width:30mm;height:1.4mm;background:#cbd5e1/*iro:紙*/}'
    +'@page kwz{size:A4 portrait;margin:0;@bottom-center{content:none}}@page kwzy{size:A4 landscape;margin:0;@bottom-center{content:none}}'
    +'@media screen{.kw-pg{margin:0 auto 12px;box-shadow:0 1px 4px rgba(0,0,0,.2)/*iro:影*/}}@media print{.kw-pg{margin:0!important;box-shadow:none!important}}';   /* 2026-12-09 係D の案：1ページずつの箱 */
  try{if(!document.getElementById('kt-waku-css')){var st=document.createElement('style');st.id='kt-waku-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);}}catch(e){}
  /* 2026-12-09 ジョブス（川上さん 03:15 質問A ア）：生徒ごとの箱 .p-unit の中の1人ぶんの紙（o.sel）を、箱 .kw-pg に分ける（チェックプリント＝teacher.html・リアルタイム＝realtime.html の両方がこれを呼ぶ。前は realtime.html の _rtPages_ にだけあった）。
     o＝{sel:1人ぶんの紙のセレクタ, name:名前のセレクタ, g:まとまりの印の頭, l:下の行の左の頭, keep, css}。下の行の左＝「頭　名前」（名前入りの紙は名前を入れる＝質問C ア）。まとまり＝1人ずつ */
  function units(host,o){o=o||{};if(!host)return 0;var n=0;
    var hid=false,keep0=host.style.cssText;try{hid=getComputedStyle(host).display==='none';}catch(e){}
    if(hid)host.style.cssText='display:block;position:absolute;left:-99999px;top:0;';   /* 画面で隠れている所（#printArea）は高さを測れない＝測るあいだだけ画面の外に出す（学習状況レポートの rpPrint と同じ） */
    [].forEach.call(host.querySelectorAll('.p-unit'),function(u,i){
      if(u.querySelector('.kw-pg'))return;
      var sh=u.querySelector(o.sel);if(!sh||sh.parentNode!==u)return;
      var nm=String((sh.querySelector(o.name||'.up-name')||{}).textContent||'').trim();
      u.removeChild(sh);
      flow(sh,{host:u,g:(o.g||'u')+'|'+i,l:(o.l||'')+(nm?'　'+nm:''),keep:o.keep,css:o.css});n++;});
    if(hid)host.style.cssText=keep0;
    return n;}
  /* 2026-12-09 12:5x ジョブス：flow・units は高さを測って分けるので、図（img）が読み込み終わってから呼ぶ。読み込み前に分けると、あとで図が入って箱からあふれ、下が切れて紙に出ない（本番のチェックプリントで 40問中 9問が切れた）。
     imgs(host,ms)＝host の中の図が全部読み込み終わる（またはエラー）か ms（はじめ 6000）たったら進む Promise */
  function imgs(host,ms){var L=host?[].slice.call(host.querySelectorAll('img')).filter(function(im){return !(im.complete&&im.naturalWidth>0);}):[];
    if(!L.length)return Promise.resolve();
    return new Promise(function(res){var d=0,t=setTimeout(res,ms||6000),on=function(){d++;if(d>=L.length){clearTimeout(t);res();}};
      L.forEach(function(im){im.addEventListener('load',on,{once:true});im.addEventListener('error',on,{once:true});});});}
  /* 2026-12-09 13:3x ジョブス（12-08 質問N「全部の印刷の窓で同じ部分はそろえる」）：印刷の窓に <div data-kw-ui></div> を置けば、ここがチェック2つを入れる（窓ごとに書かない）。開くたびに今の選びで入れ直す＝ mount() */
  function mount(root){[].forEach.call((root||document).querySelectorAll('[data-kw-ui]'),function(el){el.innerHTML=ui();});}
  try{if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){mount();});else setTimeout(function(){mount();},0);}catch(e){}
  /* 2026-12-09 15:xx 修正メモ箱 tv1t（名前の長い子が名前の欄からはみ出る）・紙の一覧の正本「名前が枠に入りきらないときだけ字を小さくする」。
     名前入りの紙の名前（.as-nm＝数学の解答用紙・.ggpr-nm／.ekpr-nm＝ぐるぐる・英検の解答用紙の頭）を、入りきらないときだけ 8% ずつ小さくする（はじめの大きさの半分まで）。
     印刷の直前に printWhenImagesReady_ が呼ぶ。隠れた #printArea は測るあいだだけ画面の外へ出す */
  function fitNames(host){if(!host)return 0;var n=0;
    var hid=false,keep0=host.style.cssText;try{hid=getComputedStyle(host).display==='none';}catch(e){}
    if(hid)host.style.cssText='display:block;position:absolute;left:-99999px;top:0;';
    [].forEach.call(host.querySelectorAll('.as-nm,.ggpr-nm,.ekpr-nm'),function(el){var box=el.classList.contains('as-nm')?el:el.parentElement;if(!box)return;
      if(box!==el){el.style.whiteSpace='nowrap';box.style.minWidth='0';box.style.overflow='hidden';}   /* 頭の名前の欄（.nm）は折り返さず、横に入りきるかで測る */
      var fs=parseFloat(getComputedStyle(el).fontSize)||0,f0=fs,k=0;
      while(fs>f0*0.5&&k<30&&box.scrollWidth>box.clientWidth+1){fs*=0.92;el.style.fontSize=fs.toFixed(2)+'px';k++;}
      if(k)n++;});
    if(hid)host.style.cssText=keep0;
    return n;}
  window.ktWaku={v:'20261209g',fitNames:fitNames,mount:mount,day:day,fill:fill,ui:ui,opt:opt,flow:flow,blank:blank,units:units,imgs:imgs};
})();
