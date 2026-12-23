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
