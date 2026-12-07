/* kyotsu/kami_waku.js：紙の枠（2026-12-08 川上さん 質問K ア・L ア・M ア・N ア）。正＝このファイル。手で直すのはここだけ。直したら 道具 gyo_kumikomu.py kumikomu で teacher.html の印 KT-KW の間に入れる。
   紙の一覧と枠の決まりの正本＝ジョブス用\仕様書\KWT_紙の一覧.md。
   いま入っているもの（段③＝ぐるぐる通常回の問題用紙から試す）：
   ・下の行の右：「12月8日 刷　5／36」＝刷った日（日本の時刻）と、1回の印刷全体の通し番号。紙の側は下の行に <span class="kw-r"></span> を置くだけ（.kw-ft の中）
   ・ktWaku.fill(host)：印刷する直前（両面の白紙を入れたあと）に、host の中のページを数えて番号を入れる。host のすぐ下の子1つ＝1ページの紙だけに使う（ぐるぐるの紙・白紙）
   これから入れるもの：頭・月日名前点数の欄・名前を枠に合わせて縮める・QR の置き場（端から 40mm の内）・@page の余白 0 と中の余白 */
(function(){
  if(window.ktWaku&&window.ktWaku.v==='20261208a')return;
  function day(){var d=new Date(Date.now()+9*3600*1000);return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日 刷';}
  function fill(host){
    if(!host)return 0;
    var pages=[].slice.call(host.children).filter(function(p){return p.nodeType===1&&p.tagName!=='STYLE'&&p.tagName!=='SCRIPT';});
    var N=pages.length,dd=day(),n=0;
    pages.forEach(function(p,i){[].slice.call(p.querySelectorAll('.kw-ft .kw-r')).forEach(function(r){r.textContent=dd+'　'+(i+1)+'／'+N;n++;});});
    return n;
  }
  window.ktWaku={v:'20261208a',day:day,fill:fill};
})();