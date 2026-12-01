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
