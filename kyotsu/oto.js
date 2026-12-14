/* 音を鳴らす部品（全部の画面で1つ）。2026-12-01 共通部品化 3-b。
   ktAudio_(src)  mp3 を鳴らす部品（HTMLAudioElement）を作る。new Audio を書くのはここだけ。
                  ★音の決まり（KWT_生徒アプリ.md「音を鳴らす作りの決まりと事故の記録」）はそのまま：押したあと時間をおいて鳴らす音は、押したときに作った部品を1つ持って src を替えて使い回す（続きのたびに作らない）。
   ktAc_()        効果音（はんこ・ピロロン・波の音など）の AudioContext を1つだけ作って使い回す（前は効果音と演出で2つ作っていた）。無い端末は null。
                  マイク（発音の練習の音量）は聞き取る側で役目がちがうので別（index.html の micInit_）。
   ktSay_(言葉, {lang, rate, onEnd})  端末の読み上げ。前の読み上げを止めてから読む。読めない端末・言葉が空のときは false を返す（呼び出し元が mp3 や次へ進む）。
   ★直すのはこのファイルだけ。直したら KWT 直下で python3 ジョブス用/道具/共通部品化/gyo_kumikomu.py kumikomu（印 KT-OT）。音を変えたら audio_lint.py を回し、川上さんにタブレットで押してもらう。 */
function ktAudio_(src){var a=(src===undefined)?new Audio():new Audio(src);
 /* 2026-12-02 質問DM エ：音のファイルが読めなかったら、ページが用意した受け口（window.ktAudioErr_）に知らせる。受け口が無いページでは何もしない */
 try{if(window.ktAudioErr_)a.addEventListener('error',function(){try{window.ktAudioErr_(a.currentSrc||a.src||'');}catch(_e){}});}catch(_e2){}
 /* 2026-12-10 00:4x 知らせ No.823（結果画面の［音を聞く］を5秒に4回・画面は変わらない）：音のボタンは押しても画面が変わらないので、鳴ったかどうかを見張りが分かるように、鳴り始めた時刻と読めなかった時刻を覚える（mihari_kiroku.js の押しても反応しない が見る） */
 try{a.addEventListener('playing',function(){window.__ktAuPlayT=Date.now();});a.addEventListener('error',function(){window.__ktAuErrT=Date.now();
   try{window.__ktAuErrK='mp3:e'+((a.error&&a.error.code)||0)+':n'+a.networkState+':r'+a.readyState;}catch(_e5){}});}catch(_e3){}
 /* 2026-12-14 川上さん 17:43「Aア」（知らせ No.823・1094・1209）：知らせに音の失敗の種類を入れる。play() が断られた名前と時刻を覚える（NotAllowedError＝端末が鳴らすのを止めた など）。
    聞くだけ：play() の返す約束はそのまま返す＝鳴らし方・呼び出し元の受け取り方は変えない。押し直しで前の音を止めたときの AbortError もここに入るので、「読めなかった」（__ktAuErrT）とは別に覚える */
 try{var _p0=a.play;a.play=function(){var p=_p0.apply(a,arguments);try{if(p&&p['catch'])p['catch'](function(e){try{window.__ktAuRejT=Date.now();window.__ktAuRejK=String((e&&e.name)||e).slice(0,30);}catch(_e7){}});}catch(_e6){}return p;};}catch(_e4){}
 return a;}
var _ktAc=null;
function ktAc_(){if(!_ktAc){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;_ktAc=new C();}
  try{if(_ktAc.state==='suspended')_ktAc.resume();}catch(e){}   /* 共有なので、先に押していない時に作られて止まったままのことがある（iPad）＝渡すたびに起こす。押した瞬間なら起きる */
  return _ktAc;}
function ktSay_(t,o){o=o||{};try{if(!window.speechSynthesis||!t)return false;var u=new SpeechSynthesisUtterance(String(t));u.lang=o.lang||'en-US';u.rate=o.rate||0.9;
  /* 2026-12-14 川上さん 17:43「Aア」：読み上げも、鳴り始め（onstart）と失敗（onerror の種類）を覚える。前は mp3 だけ覚えていたので、読み上げで鳴らすボタンは「鳴ったか」が見張りに分からなかった。onEnd の呼ばれ方は前と同じ（終わり・失敗のどちらでも1回） */
  u.onstart=function(){try{window.__ktAuPlayT=Date.now();}catch(_s){}};
  u.onerror=function(e){try{var k=String((e&&e.error)||'');if(k!=='interrupted'&&k!=='canceled'){window.__ktAuErrT=Date.now();window.__ktAuErrK='tts:'+k;}else{window.__ktAuRejT=Date.now();window.__ktAuRejK='tts:'+k;}}catch(_s2){}if(o.onEnd)o.onEnd(e);};
  if(o.onEnd)u.onend=o.onEnd;
  speechSynthesis.cancel();speechSynthesis.speak(u);return true;}catch(e){return false;}}
try{if(typeof window!=='undefined'){window.ktAudio_=ktAudio_;window.ktAc_=ktAc_;window.ktSay_=ktSay_;window.ktAcState_=function(){try{return _ktAc?String(_ktAc.state):'none';}catch(e){return '?';}};}}catch(e){}   /* ktAcState_＝効果音の出口の状態（知らせ用・聞くだけ） */
