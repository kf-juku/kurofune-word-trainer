/* kyotsu/fuda.js：回・パートの「できた」の札と、その見た目。2026-12-14 川上さん 03:10「Cア」（「できた」の札を1つの部品にまとめ、全部がそれを使う）。
   正＝このファイル → gyo_kumikomu.py が印 KT-FD の間に入れる（index.html・student.html・teacher.html）。ぐるぐるの窓の一覧（guru/gg_shell.js）は、ページのこの部品（window.ktFuda）を呼ぶ。
   前は、同じ形の HTML を index.html の 5 か所と guru/gg_shell.js の 2 か所に別々に書き、見た目も index.html と gg_shell.js に別々に書いていた（12-14 の直しで 3 か所を別々に直した）。
   ・ktFuda.done(中の字, 印)＝札の HTML。中の字を渡さなければ「できた」。印を渡さなければ丸にチェック（ページのアイコン）。ぐるぐるの窓は自分の印（SVG）を渡す
   ・ktFuda.isDone(札の HTML)＝できたの札か
   ・ktFuda.css＝できたの見え方（12-13 04:20 川上さん「できたマスを薄い緑の地と緑の枠にして、字も緑で大きくした形」・すべての教材で統一）。
     ホームの回のマス（.ekpr の .ekp-ok）と、ぐるぐるの窓の回のマス（.nqpr の .cd）と、ホームの1行の一覧（.nqparts。字だけ）。色は入れ物の変数（ホーム＝--ok・--ok-soft／ぐるぐるの窓＝--okg）。ぐるぐるの窓の薄い緑の地は gg_shell.js に前からある */
(function(){
 var CSS='.ekpr .nqp.ekp-s.ekp-ok{background:var(--ok-soft);border-color:var(--ok)}'
  +'.nqpr .nqp.cd{border-color:var(--okg)}'
  +'.ekpr .utag.done,.nqpr .nqp.cd .utag.done{color:var(--okg,var(--ok));font-size:12.5px}'
  +'.ekpr .utag.done i{font-size:15px}.nqpr .nqp.cd .utag.done svg{width:15px;height:15px}'
  /* 1行の一覧（宿題の回が無いパートの行・.nqparts）：字だけ緑で大きく。行の地と枠は変えない（2026-12-14 川上さん 10:23「ア」） */
  +'.nqparts .utag.done{color:var(--ok);font-size:12.5px}.nqparts .utag.done i{font-size:15px}';
 window.ktFuda={css:CSS,
  done:function(txt,ic){return '<span class="utag done">'+(ic==null?'<i class="ti ti-circle-check"></i>':ic)+(txt==null?'できた':txt)+'</span>';},
  /* 回の進み具合の字（2026-12-25 17:35 川上さん「教材の一覧での表記と同じにしましょうよ。共通部品でできたとかさ」）。一覧・やること・先生の授業のチェックと詳細は、全部ここの字を使う。
     ct＝章まとめ・まとめテスト（点で出す）か・k＝'pass'（80点以上で直しまで済み）|'done'（類題まで済み）|'fx'（途中）|'mada'・v＝'5/7問' か '80点'。返り＝{k,txt,sm} は ktIchi.ggTag にそのまま渡せる */
  kai:function(ct,k,v){if(k==='pass'||(k==='done'&&!ct))return {k:k,txt:'できた '+v,sm:''};if(k==='fx')return {k:k,txt:v,sm:'解き直しの途中'};if(k==='done')return {k:'nao',txt:v,sm:'直し済み'};return {k:'mada',txt:'',sm:''};},
  isDone:function(h){return /class="utag done"/.test(String(h||''));}};
 try{if(typeof document!=='undefined'&&document.head&&!document.getElementById('kt-fuda')){var s=document.createElement('style');s.id='kt-fuda';s.textContent=CSS;document.head.appendChild(s);}}catch(e){}
})();
