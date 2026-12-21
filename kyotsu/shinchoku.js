/* クロトレの共通部品：学習中の画面の進み具合（名前つきの帯）。2026-11-30 共通部品化 段4。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用\道具\共通部品化\gyo_kumikomu.py で index.html（＝student.html）と kyotsu\toku_app.js の印の間に入れる（1字でもちがえば dodai_tenken.py が止める）。
   使う所＝本体の解く画面（_d1Sync_）／解く画面の部品（WD1＝ぐるぐる・類題・解き直し・採点後の段）／単語タブ（tango\tango_app.js の bar0）。
   決まり＝ジョブス用\仕様書\KWT_生徒アプリ.md「進み具合の出し方（全画面共通）」の 2026-11-30 の書きかえ（川上さん：名前が全部見える・済んだ段は灰色・今の段は黒・進みはわくの内側の棒・ゴールの四角は無し・N連続は金の地に黒い字）。
   形：済んだ段＝灰色の地にチェックと名前／今の段＝黒いわく・名前と「今/全部」・内側の棒／これからの段＝白い地に名前。番号は段が3つ以上のときだけ。
   色は入れ物が渡す：--sb-sf（面）--sb-ink（文字・今の段のわくと棒）--sb-sub（済んだ段の字）--sb-dn（済んだ段の地・棒の下地）--sb-line（これからの段のわく）--sb-gold（N連続の地）--sb-fx --sb-fxbg --sb-fxink --sb-fxtr（もう一度＝黄色）。
   html(nodes,o)：nodes＝[{cls:'done'|'now'|'fx'|''|'goal', t:名前の HTML（数は <b>3/14</b> の形）, v:今の段の中の進み 0〜1}]。名前の無い goal（旗）は出さない。名前のある goal（ぐるぐるの「完了」）は段として出す。
     o.cmb＝連続の数（2以上で出す）・o.cmbU＝「連続」の HTML・o.chip＝今の問題の形の札の HTML・o.chipCls＝札に足すクラス。 
   2026-12-15 川上さん Z（AK ア「字の大きさ」）：段の名前の字を 10.5px（今の段 12px）→ 14.5px。カードの高さは変えない。*/
(function(){
  if(window.ktSb&&window.ktSb.v==='20261222a')return;
  var CSS=[
   '.sbw{display:flex;align-items:center;gap:8px;min-height:22px}',
   '.sbar{flex:1;min-width:0;display:flex;gap:4px;align-items:stretch}',
   ".sb-s{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 3px;text-align:center;font-size:14.5px;font-weight:700;line-height:1.25;padding:6px 2px;border-radius:8px;box-sizing:border-box;white-space:normal;word-break:keep-all}",
   ".sb-s b{font-family:Manrope,'Noto Sans JP',sans-serif;font-weight:800;font-variant-numeric:tabular-nums}",
   '.sb-s.d{background:var(--sb-dn);color:var(--sb-sub);font-weight:500;flex-wrap:nowrap}',
   ".sb-s.d::before{content:'';flex:none;width:4px;height:8px;border:solid currentColor;border-width:0 1.8px 1.8px 0;transform:rotate(45deg);margin:-3px 3px 0 0}",
   '.sb-s.f{background:var(--sb-sf);color:var(--sb-ink);box-shadow:inset 0 0 0 1.5px var(--sb-line)}',
   '.sb-s.c{flex:1.9 1 0;flex-direction:column;flex-wrap:nowrap;gap:3px;background:var(--sb-sf);color:var(--sb-ink);box-shadow:inset 0 0 0 2px var(--sb-ink);font-size:14.5px;font-weight:800;padding:5px 8px 6px}',
   '.sb-s.c.fx{background:var(--sb-fxbg);color:var(--sb-fxink);box-shadow:inset 0 0 0 2px var(--sb-fx)}',
   '.sb-p{display:block;width:100%;height:4px;border-radius:2px;background:var(--sb-dn);overflow:hidden;text-decoration:none}',
   '.sb-p>u{display:block;height:100%;border-radius:2px;background:var(--sb-ink);text-decoration:none;transition:width .25s}',
   '.sb-s.fx .sb-p{background:var(--sb-fxtr)}.sb-s.fx .sb-p>u{background:var(--sb-fx)}',
   '.sbcmb{flex:none;white-space:nowrap;font-size:11.5px;font-weight:800;line-height:1.5;background:var(--sb-gold);color:var(--sb-cmbink,#15161a/*iro:予備*/);border-radius:999px;padding:2px 9px}',
   '.sbcmb:empty{display:none}',
   '.sb-fuda{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:var(--sb-sub);background:var(--sb-dn);border-radius:999px;padding:2px 9px;margin-top:4px}',
    '.sb-s.d .sb-k{display:none}',
    /* 2026-12-22 00:4x 川上さん 12-21 21:45（英単語300 の写真「進捗バーがなんかずれたりおかしい」＝「3 聞いて和訳」が2行に折れ、終わった「単語テスト」が左で切れていた）：帯の幅が 640px までは今の段のほかの字を 12px に、500px までは今の段だけ名前を出し、ほかの段は番号だけにする（コンテナで 360〜700px を組んで見て決めた） */
    '.sbw{container-type:inline-size}',
    '@container (max-width:640px){.sb-s:not(.c){font-size:12px;padding:6px 1px}.sb-s.d::before{margin-right:2px}}',
    '@container (max-width:500px){.sb-s:not(.c) .sb-t{display:none}.sb-s.d .sb-k{display:inline}}'
  ].join('\n');
  function html(nodes,o){o=o||{};
    var L=(nodes||[]).filter(function(n){return n&&!(n.cls==='goal'&&!n.t);});
    var num=L.length>=3,h='';
    L.forEach(function(n,k){
      var st=(n.cls==='done')?'d':((n.cls==='now'||n.cls==='fx')?'c':'f');
      var t=String(n.t||''),cur=(st==='c');
      var bar=cur&&typeof n.v==='number'&&/<b[ >]/.test(t);
      h+='<span class="sb-s '+st+(n.cls==='fx'?' fx':'')+'"'+(n.a?' '+n.a:'')+'><span class="sb-n">'+(num?'<b class="sb-k">'+(k+1)+'</b> ':'')+'<span class="sb-t">'+t+'</span></span>'
        +(bar?'<u class="sb-p"><u style="width:'+Math.round(Math.max(0,Math.min(1,n.v))*100)+'%"></u></u>':'')+'</span>';
    });
    var c=+o.cmb||0;
    return '<div class="sbw"><div class="sbar">'+h+'</div><span class="sbcmb">'+(c>=2?c+(o.cmbU||'連続'):'')+'</span></div>'
      +(o.chip?'<div><span class="sb-fuda'+(o.chipCls?' '+o.chipCls:'')+'">'+o.chip+'</span></div>':'');
  }
  window.ktSb={v:'20261222a',css:CSS,html:html};
})();
