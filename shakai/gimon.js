/* 疑問の箱（全教科で使う1つの部品・見本）。2026-12-30。社会の見本（app.html）と数学の見本（mk_su.py）が、このファイルをそのまま読む。直すのはここだけ
   c＝{q 疑問, z 絵(svg), t[文3つまで], rei 例・たとえ話}／ktGc.card(c,i)
   12-30 02:22 川上さん：先生だけが開くヒントはやめ、例・たとえ話は生徒の解説の箱に入れる。覚える1枚の青い点線からも同じ箱が開く（授業の始めに映すとき）。2択と開閉のボタンもやめた */
(function(){
var CSS=[
'.gc{border:1px solid #b9c7dd;border-left:4px solid #1d3f72;border-radius:8px;background:#fff;color:#111;padding:10px 14px 12px;margin:4px 0 12px;font:400 16px/1.7 "Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;text-align:left}',
'.gc p{margin:0}.gc rt{font-size:.55em}.gc .gc-t{font-weight:700;font-size:17px;color:#1d3f72;margin:0}.gc .cz svg{display:block;width:100%;max-width:400px;margin:6px 0}',
'.gc .gr{margin-top:8px;padding-top:7px;border-top:1px solid #d5dae3}.gc .gr b{font-size:13px;color:#59606c;margin-right:8px}'].join('\n');
function card(c,i){return '<div class="gc card" data-cd="'+i+'"><div class="gc-t">'+c.q+'</div>'+(c.z?'<div class="cz">'+c.z+'</div>':'')+c.t.map(function(x){return '<p>'+x+'</p>'}).join('')+(c.rei?'<div class="gr"><p><b>例</b>'+c.rei+'</p></div>':'')+'</div>'}
window.ktGc={v:'20261230b',css:CSS,card:card};
})();
