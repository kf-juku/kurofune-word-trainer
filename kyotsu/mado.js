/* 窓の閉じ方（生徒アプリの窓を閉じる共通の部品）— 正＝kyotsu/mado.js（印 KT-MD）→ index.html・student.html（道具 gyo_kumikomu.py kumikomu）
   2026-12-15 18:31 川上さん「Oア」：生徒アプリの窓の閉じ方を1つにする。決まり＝×（窓ごとのボタン）・外（暗い所）を押す・Esc で閉じる。
   書きかけの字がある窓（keep が true を返す）は、外を押しても Esc でも閉じない（12-09 の知らせる窓と同じ）。
   下のタブも暗い所の下にある＝窓が開いているときの1回目は閉じるだけ（押したつもりのない操作を起こさない）。
   使い方：ktMado.add({sel:'#nick-mask', close:関数, keep:関数（省略可）, open:関数（省略可＝.show か .on が付いていれば開いている）})
   使わない窓（選ばないと進めない窓）：再開の確認 resume-mask・お知らせ ntc-mask（［確認］で閉じる）・演出（三連星・お祝い）・最初の案内「クロトレの見方」.gd-dim（読んでほしいので外でも Esc でも閉じない。暗い所を押すと［始める］を光らせる・index.html _gdIntro_。川上さん 2026-12-15 23:33「イ」）。一時停止 pause-mask は前から外を押すと再開だったので、この部品に通す */
(function(){
  if(window.ktMado)return;
  var L=[];
  function el(o){try{return document.querySelector(o.sel);}catch(e){return null;}}
  function isOpen(o){var e=el(o);if(!e)return false;if(o.open)return !!o.open(e);return e.classList.contains('show')||e.classList.contains('on');}
  function canClose(o){try{return !(o.keep&&o.keep(el(o)));}catch(e){return true;}}
  function shut(o){try{o.close();}catch(e){}}
  document.addEventListener('click',function(ev){
    for(var i=0;i<L.length;i++){var o=L[i],e=el(o);
      if(e&&ev.target===e&&isOpen(o)){if(canClose(o))shut(o);return;}}
  });
  document.addEventListener('keydown',function(ev){
    if(ev.key!=='Escape'&&ev.key!=='Esc')return;
    var best=null,bz=0;
    L.forEach(function(o){if(!isOpen(o))return;var e=el(o),z=0;try{z=parseInt(getComputedStyle(e).zIndex,10)||0;}catch(x){}
      if(!best||z>bz||(z===bz&&(el(best).compareDocumentPosition(e)&4))){best=o;bz=z;}});
    if(best&&canClose(best)){try{ev.preventDefault();}catch(x){}shut(best);}
  });
  window.ktMado={add:function(o){if(o&&o.sel&&o.close)L.push(o);},list:function(){return L.map(function(o){return o.sel;});}};
})();
