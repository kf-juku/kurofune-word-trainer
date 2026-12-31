/* クロトレの共通部品：採点後の「1問の行」（○×・番号・問題・あなたの答え・答えと解説のシール）。2026-11-29 共通部品化 段2 の1つ目。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用\道具\共通部品化\gyo_kumikomu.py で index.html と kyotsu\toku_app.js の印の間に入れる（1字でもちがえば dodai_tenken.py が止める）。
   使う所＝本体（単元別・確認テストの採点後 teachRender_）／解く画面の部品（まとめテスト・章まとめテスト・スタート診断テスト __wrTRow、ぐるぐるの類題 __gRWrRow、練習 wresHtml）。
   見本＝モック\20261030_モック_採点ページの統一.html。決まり＝ジョブス用\仕様書\共通部品_kyotsu_作りと決まり.md「採点後の1問の行」。
   色は入れ物が決める：--wr-sf（面）--wr-line（線）--wr-ink（文字）--wr-sub（うすい文字）--wr-ok --wr-ng --wr-chip --wr-stk1 --wr-stk2 --wr-stki --wr-ac --wr-acbg（音を聞くボタン）。入れ物には class に wres か kg-host を付ける。
   row(o)：o.ok 正解か／o.no 番号／o.body 問題の中身の HTML／o.you あなたの答えを箱で出すときの HTML（出さないときは null）／o.ans シールの下の中身の HTML（正解・解説）／o.stk シールの HTML（書かなければ「タップしてはがす」）／o.peel 最初からはがしておく／o.attr 行に付ける属性
   chs(list,me,o)：選んだ答えに印を付けた選択肢の並び。list＝HTML の配列、me＝選んだ番号（無ければ -1。配列でもよい）。
     o（書かなくてよい）：o.lab 頭の記号（'kana'＝ア・イ／'num'＝1・2／配列／無し。解いたときの画面と同じにする）・o.w 長さを数える元の文字（書かなければ list のタグを外して数える）・o.col 並べ方を決め打ち（true＝1行に1つ）・o.head(k) 選択肢の頭に置く HTML（返事ごとの音のボタン）・o.pre 並びの頭に置く HTML。o に文字を渡すと o.pre と同じ（前の書き方）。
     並べ方（2026-11-30 川上さん 質問V・W）：いちばん長い選択肢が半角20字（全角10字）以上なら1行に1つ（.col）。短ければ横に並べる。印の形（わく・×か○・「あなた」）は同じ。数字の出どころ＝changelog 2026-11-30 01:52・01:56。
   long(list)：1行に1つにする長さか（解く画面の部品が自分で並びを組む所で使う）
   psg(title,lines,o)：読解の本文（題・英文・訳）。同じ本文の最初の小問の上に1回だけ置く。lines＝[{en:HTML,ja:HTML}]。o.label＝見出しの字（書かなければ「本文」）
   loc(lines,o)：答えのある文と訳。シールの下（o.ans の中）に置く＝はがす前は見えない。o.label＝見出しの字（書かなければ「答えのある文」） */
(function(){
  if(window.ktGyo&&window.ktGyo.v==='20261208a')return;
  var S=':is(.wres,.kg-host) ';
  var CSS=[
   '.wr-q{background:var(--wr-sf);border:1px solid var(--wr-line);border-radius:16px;padding:12px 14px;margin-bottom:10px;overflow:hidden;line-height:1.6}',
   '.wr-fl .wr-q{margin-top:10px}',
   '.wr-qh{display:flex;gap:8px;align-items:flex-start}',
   '.wr-mk{font-weight:800;font-size:18px;line-height:1.3;width:18px;flex:none}',
   '.wr-mk.ng{color:var(--wr-ng)}',
   '.wr-mk.ok{color:var(--wr-ok)}',
   ".wr-no{border:1.5px solid var(--wr-ink);border-radius:4px;font-family:Manrope,'Noto Sans JP',sans-serif;font-variant-numeric:tabular-nums;font-weight:800;font-size:13px;padding:0 6px;flex:none;line-height:1.5}",
   '.wr-no.sub{border:0;padding:0 1px;font-weight:700;font-size:15px;line-height:1.6;font-family:inherit}',   /* 2026-12-08 修正メモ箱 3v89 川上さん：大問の□2 の下の小問 (2) まで□で囲むと、□2 なのか (2) なのか分からない＝小問の番号は枠なし */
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
   /* 2026-12-11 川上さん（iPad の写真）「2つ選びなさいの問題で、片方だけ合っていても両方赤でバツ」：2つ選ぶ問題でまちがえた行のうち、合っていた方の選択肢は緑と○（hit） */
   '.wr-chs>span.me.hit{outline-color:var(--wr-ok);color:var(--wr-ok)}',
   ".wr-chs>span.me.hit::before{content:'○'}",
   '.wr-chs>span.me.hit::after{color:var(--wr-ok);border-color:var(--wr-ok)}',
   '.wr-okq .wr-chs>span.me::after{color:var(--wr-ok);border-color:var(--wr-ok)}',
   '.wr-chs.col{flex-direction:column;flex-wrap:nowrap;gap:6px;align-items:stretch}',   /* 長い選択肢＝1行に1つ（2026-11-30） */
   '.wr-chs.col>span{padding:5px 10px}',
   '.wr-chs.col>span.me{padding-left:26px}',
   '.wr-chs.col>span.me::before{left:9px}',
   '.wr-chs .lb{font-style:normal;font-weight:700;color:var(--wr-sub);margin-right:8px}',
   '.wr-chs>span.me .lb{color:inherit;margin-left:4px}',
   '.wr-chs>span>.wr-au{margin:0 8px 0 0;padding:1px 7px;font-size:12px;vertical-align:middle}',
   '.wr-psg{border:1px solid var(--wr-line);border-radius:14px;padding:10px 14px;margin:0 0 10px;background:var(--wr-sf);line-height:1.6}',   /* 読解の本文（2026-11-30） */
   '.wr-fl .wr-psg{margin-top:10px}',
   '.wr-psg-t{font-size:12px;font-weight:700;color:var(--wr-sub);margin-bottom:4px}',
   '.wr-psg-l{font-size:15.5px;margin-top:4px}',
   '.wr-psg-l small,.wr-loc small{display:block;font-size:12px;color:var(--wr-sub);font-weight:400;line-height:1.5}',
   '.wr-loc{margin:6px 0;padding:4px 10px;border-left:3px solid var(--wr-lcline,rgba(250,204,21,.9)/*iro:予備*/);font-size:15px}',   /* 答えのある文（シールの下） */
   '.wr-loc b.wr-loc-t{display:block;font-size:11px;color:var(--wr-sub);font-weight:700}',
   '.wr-loc mark{background:linear-gradient(transparent 60%,var(--wr-lcmk,rgba(250,204,21,.55)/*iro:予備*/) 60%);color:inherit;font-weight:700}',
   '.wr-you{margin-top:8px;border:2px solid var(--wr-ng);border-radius:10px;padding:6px 10px;color:var(--wr-ng);font-weight:700;font-size:14px}',
   '.wr-you b{font-size:11px;margin-right:6px}',
   '.wr-ansb{display:block;margin-top:10px;border-top:1px dashed var(--wr-line);padding-top:8px}',
   '.wr-ansb .wr-hid{padding:6px 2px;min-height:44px}',
   '.wr-a{font-weight:800;font-size:15px}',
   '.wr-a small{color:var(--wr-sub);font-weight:700;margin-right:6px}',
   '.wr-x{font-size:13.5px;margin-top:4px;overflow-x:auto}',
   '.wr-au{display:inline-flex;align-items:center;gap:4px;border:1.5px solid var(--wr-ac);color:var(--wr-ac);background:var(--wr-acbg);border-radius:999px;padding:3px 12px;font-weight:700;font-size:13px;font-family:inherit;cursor:pointer;margin:4px 0}',   /* 行の中の「音を聞く」の小さいボタン（2026-11-29） */
   '.wr-hid{position:relative;cursor:pointer}',
   '.wr-stk{position:absolute;inset:-2px;border-radius:10px;background:repeating-linear-gradient(135deg,var(--wr-stk1) 0 10px,var(--wr-stk2) 10px 20px);display:flex;align-items:center;justify-content:center;gap:4px;color:var(--wr-stki);font-size:12px;font-weight:700;transform-origin:100% 0;transition:transform .35s ease,opacity .35s ease;box-shadow:0 1px 3px rgba(0,0,0,.12)/*iro:影*/;z-index:1}',
   '.wr-stk svg{width:15px;height:15px}',
   '.wr-kai{margin:8px 0 0;animation:wrKaiIn .18s ease}',   /* 答えた直後の解説の箱（2026-12-01 番号5 質問BP ア）。外側は1問の行と同じ。中の解説の描き方は変えない */
   '.wr-kh{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}',
   '.wr-kh>.wr-mk{width:auto}',
   '.wr-kh>.wr-a{flex:1;min-width:0}',
   '.wr-rd{font-size:13px;color:var(--wr-sub);font-weight:400;margin-left:4px}',
   '.wr-kx{margin-top:8px;border-top:1px dashed var(--wr-line);padding-top:4px}',
   '.wr-knt{margin-top:8px;font-size:13.5px;font-weight:700;color:var(--wr-ng)}',
   '.wr-hid.peel>.wr-stk{transform:rotate(-14deg) translate(30%,-60%);opacity:0;pointer-events:none}',
   /* 2026-12-17 川上さん 11:12「ア」：はがしていないシールの下の中身は画面に出さない（lz・高さは min-height で今と同じに保つ）。iPad (35)・iOS 16 で、指で触るたびに Safari が画面に出ている部品を全部計算し直し、1 回 0.3〜0.6 秒止まっていた（シールの下の部品が画面の 74%）。はがすと（peel）出る */
   '.wr-hid.lz:not(.peel)>:not(.wr-stk){display:none!important}',
   /* 2026-12-17 川上さん 11:25「ア」：画面の外（上下に 1 画面分より遠く）の問題は、高さを保ったまま中身を外す（vz）。lz だけでは iPad の止まりが 2 割しか減らなかった（0.93→0.74〜0.80 秒） */
   '.wr-q.vz-off>*{display:none!important}',
   /* 先生に見せよう（2026-12-04 質問Z ア：3か所の作りを1つに。丸は黒＝青は「進む」の色なので使わない 質問Y ア） */
   '.wr-teach{display:flex;gap:12px;align-items:flex-start;border:1.5px solid var(--wr-ink);border-radius:14px;padding:12px;margin-top:14px;background:var(--wr-sf);text-align:left}',
   '.wr-ic{width:38px;height:38px;border-radius:50%;background:var(--wr-ink);color:var(--wr-sf);display:flex;align-items:center;justify-content:center;flex:none}',
   '.wr-ic svg{width:22px;height:22px}',
   '.wr-tt{font-weight:800;font-size:18px;color:var(--wr-ink)}',
   '.wr-ts{font-size:13px;color:var(--wr-sub)}',
   '.wr-cnt{font-size:13.5px;margin-top:4px;color:var(--wr-ink)}',
   ".wr-cnt b{font-family:Manrope,'Noto Sans JP',sans-serif;font-size:15px}",
   /* ［書く］の印＝ノート・紙に書く指示の頭に付ける（2026-12-04 質問Y ア） */
   '.kt-kaku{display:inline-flex;align-items:center;gap:3px;vertical-align:middle;margin-right:6px;padding:2px 8px 2px 6px;border-radius:6px;background:var(--wr-kk,#854f0b/*iro:演出*/);color:var(--wr-kkon,#fff/*iro:演出*/);font-size:12px;font-weight:800;line-height:1.5;white-space:nowrap}',
   '.kt-kaku svg{width:14px;height:14px}',
   '.kt-kakuw{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
   ".kt-kakuw span{border:1px solid var(--wr-line);background:var(--wr-sf);border-radius:6px;padding:1px 9px;font-family:Manrope,'Noto Sans JP',sans-serif;font-weight:700;font-size:16px;color:var(--wr-ink)}"
   ,'.wr-rp{float:right;margin:0 0 4px 8px;display:inline-flex;align-items:center;gap:3px;font:inherit;font-size:11px;font-weight:700;color:var(--wr-sub);border:1px solid color-mix(in srgb,var(--wr-sub) 40%,transparent);border-radius:14px;padding:3px 8px;background:transparent;cursor:pointer;line-height:1.2}'
  ].map(function(r){return S+r;}).join('\n')
   +'\n@keyframes wrKaiIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}'
   +'\n@media (max-width:640px){'+S+'.wr-qh{flex-wrap:wrap;row-gap:6px}'+S+'.wr-qb{flex-basis:calc(100% - 6px)}}';
  var HAND='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13v-8.5a1.5 1.5 0 0 1 3 0v7.5"/><path d="M11 11.5v-2a1.5 1.5 0 0 1 3 0v2.5"/><path d="M14 10.5a1.5 1.5 0 0 1 3 0v1.5"/><path d="M17 11.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7l-.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47"/></svg>';
  var STK='<span class="wr-stk">'+HAND+'タップしてはがす</span>';   /* 答えと解説をかくすシール */
  /* lz(root)：root の中の、はがしていないシールの今の高さを min-height に写し、中身を画面から外す（.lz）。中身は DOM に残す＝数式・色・なぞりの処理はそのまま。
     描いて数式を組んだあとに1回呼ぶ（toku_app.js の __wrTBind・wresShow）。読む→書くの順にまとめて、並べ直しを1回にする（2026-12-17） */
  function lz(root){try{var hs=[].slice.call(root.querySelectorAll('.wr-hid:not(.peel):not(.lz)'));var hh=hs.map(function(h){return h.offsetHeight;});hs.forEach(function(h,i){if(hh[i]>0)h.style.minHeight=hh[i]+'px';h.classList.add('lz');});}catch(e){}}
  /* vz(root)：root の中の問題（.wr-q）を見張り、画面から上下に 1 画面分より遠いものは、今の高さを min-height に写して中身を外す（.vz-off）。近づいたら戻す。
     高さ 0（たたんだ一覧の中など）のものは外さない。描き直すたびに呼ぶ（前の見張りは止める）。IntersectionObserver が無い端末では何もしない（2026-12-17） */
  function vz(root){try{if(root.__vzIO){root.__vzIO.disconnect();root.__vzIO=null;}if(typeof IntersectionObserver==='undefined')return;
    var io=new IntersectionObserver(function(es){var off=[],on=[];es.forEach(function(e){var q=e.target;if(e.isIntersecting){if(q.classList.contains('vz-off'))on.push(q);}else if(!q.classList.contains('vz-off'))off.push(q);});
      on.forEach(function(q){q.classList.remove('vz-off');q.style.minHeight=q.__vzMh||'';q.style.boxSizing=q.__vzBs||'';});
      var hh=off.map(function(q){return q.getBoundingClientRect().height;});
      off.forEach(function(q,i){if(!(hh[i]>0))return;q.__vzMh=q.style.minHeight;q.__vzBs=q.style.boxSizing;q.style.boxSizing='border-box';q.style.minHeight=hh[i]+'px';q.classList.add('vz-off');});},{rootMargin:'100% 0px 100% 0px'});
    root.__vzIO=io;[].forEach.call(root.querySelectorAll('.wr-q'),function(q){io.observe(q);});}catch(e){}}
  /* 2026-12-22 03:12 川上さん決定（知らせるボタン 決まり2）：採点のあとの各問題の右上に［⚠ おかしい所を知らせる］。押すと kyotsu/shiraseru.js の window.ktRpRow（生徒アプリの中だけ。先生画面のプレビューなど ktRpRow が無い所では出さない） */
  function RPB(){try{return (typeof window!=='undefined'&&window.ktRpRow)?'<button type="button" class="wr-rp" onclick="ktRpRow(this)"><i class="ti ti-alert-triangle"></i><span>おかしい<ruby>所<rt class="uf">ところ</rt></ruby>を<ruby>知<rt class="uf">し</rt></ruby>らせる</span></button>':'';}catch(e){return '';}}
  function row(o){
    return '<div class="wr-q'+(o.ok?' wr-okq':'')+'"'+(o.attr?' '+o.attr:'')+'><div class="wr-qh">'+(o.ok?'<span class="wr-mk ok">○</span>':'<span class="wr-mk ng">×</span>')+'<span class="wr-no'+(/^[(（]/.test(String(o.no))?' sub':'')+'">'+o.no+'</span><div class="wr-qb">'+RPB()+o.body+(o.you!=null?'<div class="wr-you"><b>× あなた</b>'+o.you+'</div>':'')+'</div></div><div class="wr-ansb"><div class="wr-hid'+(o.peel?' peel':'')+'"'+(o.hattr?' '+o.hattr:'')+'>'+o.ans+(o.stk||STK)+'</div></div></div>';
  }
  var LONG=20,KANA='アイウエオカキクケコ';
  function wd(s){s=String(s==null?'':s).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/\\\([\s\S]*?\\\)/g,'xxxx').replace(/<rt[^>]*>[^<]*<\/rt>/g,'').replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/g,'x').replace(/^\s+|\s+$/g,'');var n=0;for(var i=0;i<s.length;i++)n+=s.charCodeAt(i)>0x2e7f?2:1;return n;}
  function long(list){for(var i=0;i<(list||[]).length;i++)if(wd(list[i])>=LONG)return true;return false;}
  function chs(list,me,o){
    if(typeof o==='string')o={pre:o};o=o||{};list=list||[];
    var ms=(me!=null&&typeof me==='object')?me:[me],col=(o.col==null)?long(o.w||list):!!o.col;
    return '<div class="wr-chs'+(col?' col':'')+'">'+(o.pre||'')+list.map(function(c,k){var lb=o.lab==='kana'?KANA.charAt(k):o.lab==='num'?String(k+1):(o.lab&&typeof o.lab==='object'&&o.lab[k])||'';return '<span'+(ms.indexOf(k)>=0?' class="me"':'')+'>'+(o.head?o.head(k):'')+(lb?'<i class="lb">'+lb+'</i>':'')+c+'</span>';}).join('')+'</div>';
  }
  function psg(title,lines,o){o=o||{};
    return '<div class="wr-psg"><div class="wr-psg-t">'+(o.label||'本文')+(title?'　'+title:'')+'</div>'+(lines||[]).map(function(l){return '<div class="wr-psg-l">'+l.en+(l.ja?'<small>'+l.ja+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function loc(lines,o){o=o||{};if(!lines||!lines.length)return '';
    return '<div class="wr-loc"><b class="wr-loc-t">'+(o.label||'答えのある文')+'</b>'+lines.map(function(l){return '<div><mark>'+l.en+'</mark>'+(l.ja?'<small>'+l.ja+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  /* kai(o)：答えた直後の解説の箱（本体の練習の #explain。まとめテストの類題は 2026-12-01 質問BS ア でぐるぐるの流れになり使わなくなった）。2026-12-01 番号5。
     o.ok 正解か（true/false。null＝印を出さない）／o.lbl「正解」の字（ふりがな入りを渡してよい）／o.ans 正解の答えの HTML／o.rd 読み（無ければ出さない）
     o.mid 答えの下・解説の上に置く HTML（音を聞くなど）／o.body 解説の HTML（描き方は呼ぶ側のまま。1問の行と同じ見え方にするなら <div class="wr-x">…</div> で包んで渡す）／o.note 箱の下の1行／o.foot ボタンなど
     head(o) は1行目（印・正解・答え・読み）だけ。本体は決まった場所（#ex-ans）にこれだけ入れる */
  function head(o){return (o.ok===true?'<span class="wr-mk ok">○</span>':o.ok===false?'<span class="wr-mk ng">×</span>':'')+'<div class="wr-a"><small>'+(o.lbl||'正解')+'</small>'+(o.ans==null?'':o.ans)+(o.rd?'<span class="wr-rd">（'+o.rd+'）</span>':'')+'</div>';}
  function kai(o){return '<div class="wr-q wr-kai'+(o.ok===true?' wr-okq':'')+'"><div class="wr-kh">'+head(o)+'</div>'+(o.mid||'')+(o.body?'<div class="wr-kx">'+o.body+'</div>':'')+(o.note?'<div class="wr-knt">'+o.note+'</div>':'')+(o.foot||'')+'</div>';}
  /* 答えたあとの［次へ］（2026-12-01 番号5 の2つ目）。見た目は kyotsu/tsugi.css。
     nx(o)：ボタンの並びの HTML。o.id ボタンの id／o.label 字（ふりがな入りでよい・書かなければ「次へ」）／o.extra 横に並べるボタンの HTML
     waitMs(o)：押せるまでの時間（決まり＝2026-07-26 読み飛ばし防止・09-02 最後の1問は止めない）。o.ok===false＝o.read（解説を読む時間）か 2500／正解＝1000／o.last＝最後の1問は 0
     readMs(n)：解説の字の数 n から読む時間（1字85ミリ秒・1.2〜5秒）
     wait(btn,ms)：ms のあいだ押せなくして .waiting を付ける（0 なら何もしない）。2026-12-31 川上さん「Aア」（No.2119）：止まっている間に押したときだけ、ボタンの字を「解説を読もう／あと◯秒」（2行）にする。押さなければ今までどおり灰色だけ。正解の1秒のときは出さない。数字は数えおろさない（ボタンに目を引かないため。2026-07-26 の決まり）。
       .waiting は CSS で指を通すので、押したことは親（.ex-actions）で受ける（押せないボタンは、iPad で click が来ないため） */
  function nx(o){o=o||{};return '<div class="ex-actions"><button type="button" class="ex-next"'+(o.id?' id="'+o.id+'"':'')+'>'+HAND+'<span>'+(o.label||'次へ')+'</span></button>'+(o.extra||'')+'</div>';}
  function readMs(n){return Math.min(5000,Math.max(1200,(+n||0)*85));}
  function waitMs(o){return o.ok===false?(o.read||2500):(o.last?0:1000);}
  function wait(btn,ms){if(!btn||!(ms>0))return;var end=Date.now()+ms,p=btn.parentNode,sp=btn.querySelector('span'),old=null;btn.disabled=true;btn.classList.add('waiting');
    function tap(e){if(old!==null||!sp||ms<=1000)return;var r=btn.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
      old=sp.innerHTML;btn.classList.add('ktw');sp.innerHTML='<ruby>解説<rt class="uf">かいせつ</rt></ruby>を<ruby>読<rt class="uf">よ</rt></ruby>もう<br>あと'+Math.max(1,Math.ceil((end-Date.now())/1000))+'<ruby>秒<rt class="uf">びょう</rt></ruby>';}
    if(p)p.addEventListener('click',tap);
    setTimeout(function(){if(p)p.removeEventListener('click',tap);if(old!==null)sp.innerHTML=old;btn.classList.remove('ktw');btn.disabled=false;btn.classList.remove('waiting');},ms);}
  var USER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/></svg>';
  var PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/></svg>';
  /* teach(o)：先生に見せよう。o.tt 見出し（ふりがな入りを渡してよい）／o.ts 下の説明（2026-12-15 川上さん Z：'' を渡したら説明の行を出さない）／o.cnt 「この下に…」の HTML（無ければ出さない）／o.extra 中の下に足す HTML */
  function teach(o){o=o||{};return '<div class="wr-teach"><div class="wr-ic">'+USER+'</div><div><div class="wr-tt">'+(o.tt||'先生に見せよう')+'</div>'+(o.ts===''?'':'<div class="wr-ts">'+(o.ts||'先生を呼んで、この画面で一緒に確かめよう。')+'</div>')+(o.cnt?'<div class="wr-cnt">'+o.cnt+'</div>':'')+(o.extra||'')+'</div></div>';}
  /* kaku(lab)：［書く］の印。kakuw(list)：書く語を並べる（list＝HTML の配列） */
  function kaku(lab){return '<span class="kt-kaku">'+PEN+(lab||'書く')+'</span>';}
  function kakuw(list){return (list&&list.length)?'<div class="kt-kakuw">'+list.map(function(x){return '<span>'+x+'</span>';}).join('')+'</div>':'';}
  /* ft()：まだはがしていないシール（.wr-hid）を、指を離した瞬間（pointerup）にはがす。Safari の click を待たない（2026-12-17 川上さん 11:35「Aの方ね。離した瞬間に」）。
     ・はがす中身は今までと同じ：そのシールの onclick をそのまま呼ぶ（「見た」の記録の作りは変えない）。そのあとに来る本物の click は 1 秒まで捨てる（二度押しにしない）
     ・指が 10px より動いた・pointercancel（スクロール）＝タップでない。マウスは今までどおり click で。はがしたあとのシールの中（音のボタンなど）は今までどおり
     ・document に1回だけ付ける（composedPath で切り離した画面の中も拾う）。読み込みが2回でも二重にしない */
  function ft(){try{if(window.__ktFtOn)return;window.__ktFtOn=1;var st=null;
    function hid(e){var p=e.composedPath?e.composedPath():[e.target];for(var i=0;i<p.length;i++){var n=p[i];if(n&&n.classList&&n.classList.contains('wr-hid'))return n;}return null;}
    document.addEventListener('pointerdown',function(e){st=null;if(e.pointerType==='mouse'||e.button>0||e.isPrimary===false)return;var h=hid(e);if(!h||h.classList.contains('peel')||typeof h.onclick!=='function')return;st={h:h,x:e.clientX,y:e.clientY,id:e.pointerId};},true);
    document.addEventListener('pointermove',function(e){if(st&&e.pointerId===st.id&&(Math.abs(e.clientX-st.x)>10||Math.abs(e.clientY-st.y)>10))st=null;},true);
    document.addEventListener('pointercancel',function(){st=null;},true);
    document.addEventListener('pointerup',function(e){var s=st;st=null;if(!s||e.pointerId!==s.id)return;if(Math.abs(e.clientX-s.x)>10||Math.abs(e.clientY-s.y)>10)return;var h=s.h;if(h.classList.contains('peel')||typeof h.onclick!=='function'||!h.isConnected)return;h.__ktFtAt=Date.now();try{h.onclick.call(h,e);}catch(er){}},true);
    document.addEventListener('click',function(e){var h=hid(e);if(h&&h.__ktFtAt&&Date.now()-h.__ktFtAt<1000){h.__ktFtAt=0;e.stopPropagation();e.preventDefault();}},true);
  }catch(e){}}
  ft();
  window.ktGyo={v:'20261231c',ft:ft,lz:lz,vz:vz,teach:teach,kaku:kaku,kakuw:kakuw,css:CSS,row:row,chs:chs,long:long,psg:psg,loc:loc,stk:STK,kai:kai,head:head,nx:nx,readMs:readMs,waitMs:waitMs,wait:wait};
})();
