/* kyotsu/kami_waku.js：紙の枠（2026-12-08 川上さん 質問K ア・L ア・M ア・N ア／2026-12-09 02:36 下の行の形を決定）。正＝このファイル。手で直すのはここだけ。直したら 道具 gyo_kumikomu.py kumikomu で teacher.html の印 KT-KW の間に入れる。
   紙の一覧と枠の決まりの正本＝ジョブス用\仕様書\KWT_紙の一覧.md の「枠の決まり」。
   下の行（紙の側が置くもの）：<div class="sh-ft kw-ft" data-kw-g="まとまりの印"><span class="kw-l">教材と紙の名前と回</span><span class="kw-c"></span><span class="kw-r"></span></div>
   ・kw-l＝左（紙の側が書く。例「中3数学 入試パターン　問題用紙　A教室」）
   ・kw-c＝真ん中に大きく「パートの中のページ」（1 / 2）。数えるまとまり＝data-kw-g が同じページ（回ごと）。1ページだけのまとまり（表紙など）は出さない（12-09 質問B ア）
   ・kw-r＝右に小さく灰色「12月9日 刷」。通し番号にチェックがあるとき「　通し 3 / 12」を足す（1回の印刷全体・白紙は数えない）
   ・真ん中の番号は下の行の高さを変えない（絶対位置で下の行の上へはみ出す）＝紙の組み方（下の行の位置で測る gLay・limOf）を変えない
   ktWaku.fill(host[,opt])：印刷する直前（両面の白紙を入れたあと）に、host のすぐ下の子＝1ページずつを数えて番号を入れる
   ktWaku.ui()：印刷の窓に置くチェック2つの HTML（全部の印刷の窓でこれを使う）。ktWaku.opt()＝今の選び（端末に覚える・はじめは ページだけ） */
(function(){
  if(window.ktWaku&&window.ktWaku.v==='20261209a')return;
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
    var pages=[].slice.call(host.children).filter(function(p){return p.nodeType===1&&p.tagName!=='STYLE'&&p.tagName!=='SCRIPT'&&p.querySelector('.kw-ft');});
    var N=pages.length,dd=day(),G={},n=0;
    var gOf=function(p){var f=p.querySelector('.kw-ft');var g=f&&f.getAttribute('data-kw-g');if(g)return g;var l=f&&f.querySelector('.kw-l');return 'l:'+(l?l.textContent:'');};
    pages.forEach(function(p){var g=gOf(p);(G[g]=G[g]||[]).push(p);});
    pages.forEach(function(p,i){var g=G[gOf(p)],j=g.indexOf(p)+1;
      [].slice.call(p.querySelectorAll('.kw-ft')).forEach(function(f){
        var c=f.querySelector('.kw-c');if(!c){c=document.createElement('span');c.className='kw-c';var r0=f.querySelector('.kw-r');f.insertBefore(c,r0||null);}
        c.textContent=(o.page&&g.length>1)?(j+' / '+g.length):'';
        var r=f.querySelector('.kw-r');if(r)r.textContent=dd+(o.tsu?'　通し '+(i+1)+' / '+N:'');n++;});});
    return n;
  }
  var CSS='.kw-ft{display:flex!important;justify-content:space-between;align-items:flex-end;text-align:left}'
    +'.kw-ft .kw-l{color:#475569}'
    +'.kw-ft .kw-c{position:absolute;left:50%;bottom:0;transform:translateX(-50%);font-size:15px;font-weight:700;color:#111;line-height:1;white-space:nowrap}'
    +'.kw-ft .kw-r{color:#94a3b8;font-size:.9em;white-space:nowrap}'
    +'.kw-opts{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;font-size:13px;margin:6px 0}.kw-opts .kw-oh{font-weight:700;color:#334155}.kw-opts label{display:inline-flex;gap:5px;align-items:center;cursor:pointer}';
  try{if(!document.getElementById('kt-waku-css')){var st=document.createElement('style');st.id='kt-waku-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);}}catch(e){}
  window.ktWaku={v:'20261209a',day:day,fill:fill,ui:ui,opt:opt};
})();
