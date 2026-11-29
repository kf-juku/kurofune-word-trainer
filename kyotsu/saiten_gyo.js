/* クロトレの共通部品：採点後の「1問の行」（○×・番号・問題・あなたの答え・答えと解説のシール）。2026-11-29 共通部品化 段2 の1つ目。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用\道具\共通部品化\gyo_kumikomu.py で index.html と kyotsu\toku_app.js の印の間に入れる（1字でもちがえば dodai_tenken.py が止める）。
   使う所＝本体（単元別・確認テストの採点後 teachRender_）／解く画面の部品（まとめテスト・章まとめテスト・スタート診断テスト __wrTRow、ぐるぐるの類題 __gRWrRow、練習 wresHtml）。
   見本＝モック\20261030_モック_採点ページの統一.html。決まり＝ジョブス用\仕様書\共通部品_kyotsu_作りと決まり.md「採点後の1問の行」。
   色は入れ物が決める：--wr-sf（面）--wr-line（線）--wr-ink（文字）--wr-sub（うすい文字）--wr-ok --wr-ng --wr-chip --wr-stk1 --wr-stk2 --wr-stki --wr-ac --wr-acbg（音を聞くボタン）。入れ物には class に wres か kg-host を付ける。
   row(o)：o.ok 正解か／o.no 番号／o.body 問題の中身の HTML／o.you あなたの答えを箱で出すときの HTML（出さないときは null）／o.ans シールの下の中身の HTML（正解・解説）／o.stk シールの HTML（書かなければ「タップしてはがす」）／o.peel 最初からはがしておく／o.attr 行に付ける属性
   chs(list,me,o)：選んだ答えに印を付けた選択肢の並び。list＝HTML の配列、me＝選んだ番号（無ければ -1） */
(function(){
  if(window.ktGyo&&window.ktGyo.v==='20261129b')return;
  var S=':is(.wres,.kg-host) ';
  var CSS=[
   '.wr-q{background:var(--wr-sf);border:1px solid var(--wr-line);border-radius:16px;padding:12px 14px;margin-bottom:10px;overflow:hidden;line-height:1.6}',
   '.wr-fl .wr-q{margin-top:10px}',
   '.wr-qh{display:flex;gap:8px;align-items:flex-start}',
   '.wr-mk{font-weight:800;font-size:18px;line-height:1.3;width:18px;flex:none}',
   '.wr-mk.ng{color:var(--wr-ng)}',
   '.wr-mk.ok{color:var(--wr-ok)}',
   ".wr-no{border:1.5px solid var(--wr-ink);border-radius:4px;font-family:Manrope,'Noto Sans JP',sans-serif;font-variant-numeric:tabular-nums;font-weight:800;font-size:13px;padding:0 6px;flex:none;line-height:1.5}",
   '.wr-qb{flex:1;min-width:0;overflow-x:auto;padding:3px;margin:-3px;box-sizing:content-box}',   /* 3px＝選んだ答えの赤いわく（外に2px）が切れないように */
   '.wr-gq{margin-top:4px}',
   '.wr-sq{font-size:14px;font-weight:700;margin-top:6px}',
   '.wr-chs{display:flex;flex-wrap:wrap;gap:12px 6px;margin-top:10px}',
   '.wr-chs>span{background:var(--wr-chip);border-radius:8px;padding:3px 9px;font-size:13.5px;line-height:1.7}',
   '.wr-chs>span.me{outline:2px solid var(--wr-ng);color:var(--wr-ng);font-weight:700;position:relative;padding-left:20px}',
   ".wr-chs>span.me::before{content:'×';position:absolute;left:6px;top:50%;transform:translateY(-52%);font-weight:800}",
   ".wr-chs>span.me::after{content:'あなた';position:static;display:inline-block;margin-left:8px;vertical-align:middle;white-space:nowrap;background:var(--wr-sf);color:var(--wr-ng);font-size:9.5px;font-weight:800;padding:0 4px;border-radius:4px;line-height:1.4;border:1px solid var(--wr-ng)}",
   '.wr-okq .wr-chs>span.me{outline-color:var(--wr-ok);color:var(--wr-ok)}',
   ".wr-okq .wr-chs>span.me::before{content:'○'}",
   '.wr-okq .wr-chs>span.me::after{color:var(--wr-ok);border-color:var(--wr-ok)}',
   '.wr-you{margin-top:8px;border:2px solid var(--wr-ng);border-radius:10px;padding:6px 10px;color:var(--wr-ng);font-weight:700;font-size:14px}',
   '.wr-you b{font-size:11px;margin-right:6px}',
   '.wr-ansb{display:block;margin-top:10px;border-top:1px dashed var(--wr-line);padding-top:8px}',
   '.wr-ansb .wr-hid{padding:6px 2px;min-height:44px}',
   '.wr-a{font-weight:800;font-size:15px}',
   '.wr-a small{color:var(--wr-sub);font-weight:700;margin-right:6px}',
   '.wr-x{font-size:13.5px;margin-top:4px;overflow-x:auto}',
   '.wr-au{display:inline-flex;align-items:center;gap:4px;border:1.5px solid var(--wr-ac);color:var(--wr-ac);background:var(--wr-acbg);border-radius:999px;padding:3px 12px;font-weight:700;font-size:13px;font-family:inherit;cursor:pointer;margin:4px 0}',   /* 行の中の「音を聞く」の小さいボタン（2026-11-29） */
   '.wr-hid{position:relative;cursor:pointer}',
   '.wr-stk{position:absolute;inset:-2px;border-radius:10px;background:repeating-linear-gradient(135deg,var(--wr-stk1) 0 10px,var(--wr-stk2) 10px 20px);display:flex;align-items:center;justify-content:center;gap:4px;color:var(--wr-stki);font-size:12px;font-weight:700;transform-origin:100% 0;transition:transform .35s ease,opacity .35s ease;box-shadow:0 1px 3px rgba(0,0,0,.12);z-index:1}',
   '.wr-stk svg{width:15px;height:15px}',
   '.wr-hid.peel>.wr-stk{transform:rotate(-14deg) translate(30%,-60%);opacity:0;pointer-events:none}'
  ].map(function(r){return S+r;}).join('\n')
   +'\n@media (max-width:640px){'+S+'.wr-qh{flex-wrap:wrap;row-gap:6px}'+S+'.wr-qb{flex-basis:calc(100% - 6px)}}';
  var STK='<span class="wr-stk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13v-8.5a1.5 1.5 0 0 1 3 0v7.5"/><path d="M11 11.5v-2a1.5 1.5 0 0 1 3 0v2.5"/><path d="M14 10.5a1.5 1.5 0 0 1 3 0v1.5"/><path d="M17 11.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7l-.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47"/></svg>タップしてはがす</span>';   /* 答えと解説をかくすシール */
  function row(o){
    return '<div class="wr-q'+(o.ok?' wr-okq':'')+'"'+(o.attr?' '+o.attr:'')+'><div class="wr-qh">'+(o.ok?'<span class="wr-mk ok">○</span>':'<span class="wr-mk ng">×</span>')+'<span class="wr-no">'+o.no+'</span><div class="wr-qb">'+o.body+(o.you!=null?'<div class="wr-you"><b>× あなた</b>'+o.you+'</div>':'')+'</div></div><div class="wr-ansb"><div class="wr-hid'+(o.peel?' peel':'')+'"'+(o.hattr?' '+o.hattr:'')+'>'+o.ans+(o.stk||STK)+'</div></div></div>';
  }
  function chs(list,me,pre){
    return '<div class="wr-chs">'+(pre||'')+(list||[]).map(function(c,k){return '<span'+(k===me?' class="me"':'')+'>'+c+'</span>';}).join('')+'</div>';
  }
  window.ktGyo={v:'20261129b',css:CSS,row:row,chs:chs,stk:STK};
})();
