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
   +'.ow .ow-m{display:flex;align-items:center;justify-content:center;margin:8px auto 0;padding:4px 14px;background:none;border:0;min-height:44px;color:var(--accent);font-weight:700;font-size:14px;text-decoration:underline;text-underline-offset:3px}';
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
