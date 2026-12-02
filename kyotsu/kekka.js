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
