/* 音を鳴らす部品（全部の画面で1つ）。2026-12-01 共通部品化 3-b。
   ktAudio_(src)  mp3 を鳴らす部品（HTMLAudioElement）を作る。new Audio を書くのはここだけ。
                  ★音の決まり（KWT_生徒アプリ.md「音を鳴らす作りの決まりと事故の記録」）はそのまま：押したあと時間をおいて鳴らす音は、押したときに作った部品を1つ持って src を替えて使い回す（続きのたびに作らない）。
   ktAc_()        効果音（はんこ・ピロロン・波の音など）の AudioContext を1つだけ作って使い回す（前は効果音と演出で2つ作っていた）。無い端末は null。
                  マイク（発音の練習の音量）は聞き取る側で役目がちがうので別（index.html の micInit_）。
   ktSay_(言葉, {lang, rate, onEnd})  端末の読み上げ。前の読み上げを止めてから読む。読めない端末・言葉が空のときは false を返す（呼び出し元が mp3 や次へ進む）。
   ktOtoHelpBtn_()・ktOtoHelp_()  ［音が小さい場合］のボタンと、案内の窓（2026-12-23）。
   ★直すのはこのファイルだけ。直したら KWT 直下で python3 ジョブス用/道具/共通部品化/gyo_kumikomu.py kumikomu（印 KT-OT）。音を変えたら audio_lint.py を回し、川上さんにタブレットで押してもらう。 */
/* 2026-12-31 知らせ No.2120・2121・2123・2124（iPhone で、音を鳴らすたびに画面が 3〜9 秒止まる）：その端末には「鳴らしている扱い」のままの部品が 3〜4 個残っていた（ふつうは 0〜1）。
   「終わり」の合図が来ない・読めなかった部品は、だれも止めないので残る。残ったものは次の音を鳴らす前にここで止める。いま鳴っている途中の音と、くり返しの音（loop）は止めない */
var _ktAuL=[];
function _ktAuKata_(me){_ktAuL=_ktAuL.filter(function(r){var a=r.a;if(a===me)return true;try{if(a.paused)return false;if(a.loop)return true;var d=a.duration,c=a.currentTime;
  if(a.ended||a.error||(isFinite(d)&&d>0&&c>=d-0.05)||(!(c>0)&&Date.now()-r.t>30000)){a.pause();return false;}return true;}catch(e){return false;}});}
function ktAudio_(src){var a=(src===undefined)?new Audio():new Audio(src);
 try{a.addEventListener('ended',function(){try{if(!a.paused&&a.ended&&!a.loop)a.pause();}catch(_k){}});a.addEventListener('error',function(){try{if(!a.paused)a.pause();}catch(_k2){}});}catch(_k3){}
 /* 2026-12-02 質問DM エ：音のファイルが読めなかったら、ページが用意した受け口（window.ktAudioErr_）に知らせる。受け口が無いページでは何もしない */
 try{if(window.ktAudioErr_)a.addEventListener('error',function(){try{window.ktAudioErr_(a.currentSrc||a.src||'');}catch(_e){}});}catch(_e2){}
 /* 2026-12-10 00:4x 知らせ No.823（結果画面の［音を聞く］を5秒に4回・画面は変わらない）：音のボタンは押しても画面が変わらないので、鳴ったかどうかを見張りが分かるように、鳴り始めた時刻と読めなかった時刻を覚える（mihari_kiroku.js の押しても反応しない が見る） */
 try{a.addEventListener('playing',function(){window.__ktAuPlayT=Date.now();});a.addEventListener('error',function(){window.__ktAuErrT=Date.now();
   try{window.__ktAuErrK='mp3:e'+((a.error&&a.error.code)||0)+':n'+a.networkState+':r'+a.readyState;}catch(_e5){}});}catch(_e3){}
 /* 2026-12-14 川上さん 17:43「Aア」（知らせ No.823・1094・1209）：知らせに音の失敗の種類を入れる。play() が断られた名前と時刻を覚える（NotAllowedError＝端末が鳴らすのを止めた など）。
    聞くだけ：play() の返す約束はそのまま返す＝鳴らし方・呼び出し元の受け取り方は変えない。押し直しで前の音を止めたときの AbortError もここに入るので、「読めなかった」（__ktAuErrT）とは別に覚える */
 try{var _p0=a.play;a.play=function(){try{_ktAuKata_(a);if(!_ktAuL.some(function(r){if(r.a===a){r.t=Date.now();return true;}return false;}))_ktAuL.push({a:a,t:Date.now()});}catch(_k4){}var p=_p0.apply(a,arguments);try{if(p&&p['catch'])p['catch'](function(e){try{window.__ktAuRejT=Date.now();window.__ktAuRejK=String((e&&e.name)||e).slice(0,30);}catch(_e7){}});}catch(_e6){}return p;};}catch(_e4){}
 return a;}
var _ktAc=null;
function ktAc_(){if(!_ktAc){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;_ktAc=new C();}
  try{if(_ktAc.state==='suspended'){var _rp=_ktAc.resume();if(_rp&&_rp['catch'])_rp['catch'](function(){});}}catch(e){}   /* 2026-12-28 No.2071・2073：resume() が断られると「Failed to start the audio device」が受け止められずエラーの知らせになっていた → ここで受ける。効果音を起こすのはここだけ（呼ぶ側で resume しない） */   /* 共有なので、先に押していない時に作られて止まったままのことがある（iPad）＝渡すたびに起こす。押した瞬間なら起きる */
  return _ktAc;}
function ktSay_(t,o){o=o||{};try{if(!window.speechSynthesis||!t)return false;var u=new SpeechSynthesisUtterance(String(t));u.lang=o.lang||'en-US';u.rate=o.rate||0.9;
  /* 2026-12-14 川上さん 17:43「Aア」：読み上げも、鳴り始め（onstart）と失敗（onerror の種類）を覚える。前は mp3 だけ覚えていたので、読み上げで鳴らすボタンは「鳴ったか」が見張りに分からなかった。onEnd の呼ばれ方は前と同じ（終わり・失敗のどちらでも1回） */
  u.onstart=function(){try{window.__ktAuPlayT=Date.now();}catch(_s){}};
  u.onerror=function(e){try{var k=String((e&&e.error)||'');if(k!=='interrupted'&&k!=='canceled'){window.__ktAuErrT=Date.now();window.__ktAuErrK='tts:'+k;}else{window.__ktAuRejT=Date.now();window.__ktAuRejK='tts:'+k;}}catch(_s2){}if(o.onEnd)o.onEnd(e);};
  if(o.onEnd)u.onend=o.onEnd;
  speechSynthesis.cancel();speechSynthesis.speak(u);return true;}catch(e){return false;}}
/* 音が小さいときの案内（2026-12-23 17:50 川上さん「リスニングある問題にはかならず今の案内載せてください。音が小さい場合みたいなのを押すと、指示が出るようにして、できれば画像付きで」）
   きっかけ＝iPad の「大きな音量を低減」（サウンド→ヘッドフォンの安全性）がオンで、音量を最大にしても小さかった（英検4級 診断テスト・17:44）。
   ktOtoHelpBtn_()＝［音が小さい場合］のボタンの HTML（聞く問題の音のボタンのすぐ下に置く）／ktOtoHelp_()＝案内の窓を開く。絵は川上さんの iPad の写真（12-23 18:01）と同じ並び・言葉でかいた図（写真は反射と名前・Wi-Fi 名が写るので使わない） */
function ktOtoHelpBtn_(){return '<button type="button" class="kt-oh" onclick="event.stopPropagation();ktOtoHelp_()" style="display:block;width:auto;margin:4px auto 8px;padding:6px 10px;border:0;background:none;color:inherit;font:inherit;font-size:13px;font-weight:700;line-height:1.4;text-decoration:underline;text-underline-offset:3px;cursor:pointer">音が小さい場合</button>';}
function ktOtoHelp_(){
  var o=document.getElementById('kt-oh-mask');if(o)o.remove();o=document.createElement('div');o.id='kt-oh-mask';
  var C={sf:'var(--surface,#fff/*iro:予備*/)',ink:'var(--ink,#111/*iro:予備*/)',sub:'var(--sub,#667/*iro:予備*/)',ln:'var(--line,#ddd/*iro:予備*/)',bg:'var(--bg,#f3f4f6/*iro:予備*/)',ac:'var(--accent,#0a6cff/*iro:予備*/)'};
  /* 図の色＝iPad の設定画面（暗い表示）の色。アプリの明るい・暗いでは変えない */
  var P={b:'#1c1c1e/*iro:図*/',c:'#3a3a3c/*iro:図*/',t:'#fff/*iro:図*/',s:'#a9a9b0/*iro:図*/',bl:'#0a63e0/*iro:図*/',gr:'#30c553/*iro:図*/',rd:'#ff3b30/*iro:図*/',pk:'#e8305a/*iro:図*/',pu:'#5856d6/*iro:図*/',g:'#8e8e93/*iro:図*/',y:'#ffd60a/*iro:図*/'};
  var ic=function(c,d){return '<svg class="oh-i" viewBox="0 0 24 24" style="background:'+c+'" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+d+'</g></svg>';};
  var I={tu:ic(P.rd,'<path d="M7 16h10l-1.5-2.5V10a3.5 3.5 0 0 0-7 0v3.5zM11 19h2"/>'),so:ic(P.pk,'<path d="M6 10v4h2.5l3.5 3V7L8.5 10zM15 10a3 3 0 0 1 0 4M17.5 8a6 6 0 0 1 0 8"/>'),sy:ic(P.pu,'<path d="M17 14.5A6 6 0 0 1 9.5 7a6 6 0 1 0 7.5 7.5z"/>'),ge:ic(P.g,'<circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/><path d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2M6.700 6.700l1.400 1.400M15.900 15.900l1.400 1.400M17.300 6.700l-1.400 1.400M8.100 15.900l-1.400 1.400"/>')};
  var L=function(i,t,on){return '<div class="oh-l'+(on?' sel':'')+'">'+i+'<span>'+t+'</span></div>';};
  var sw=function(on){return '<span class="oh-sw'+(on?' on':'')+'"></span>';};
  var R=function(t,r,on){return '<div class="oh-r'+(on?' mk':'')+'"><span>'+t+'</span>'+(r||'<i>›</i>')+'</div>';};
  var pad=function(hd,right,mk){return '<div class="oh-p" role="img" aria-label="iPad の設定の画面"><div class="oh-a"><div class="oh-ti">設定</div>'+L(I.tu,'通知')+'<div class="'+(mk?'mk':'')+'">'+L(I.so,'サウンド',1)+'</div>'+L(I.sy,'集中モード')+L(I.ge,'一般')+'</div><div class="oh-b"><div class="oh-hd">'+hd+'</div>'+right+'</div></div>';};
  var step=function(n,t,pic){return '<div class="oh-s"><div class="oh-t"><b>'+n+'</b><span>'+t+'</span></div>'+(pic||'')+'</div>';};
  var q='#kt-oh-mask ';
  o.innerHTML='<style>'+q+'{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}'+q+'.oh{background:'+C.sf+';color:'+C.ink+';border-radius:16px;width:min(600px,100%);max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);overflow:auto;-webkit-overflow-scrolling:touch;padding:0 18px 18px;box-sizing:border-box;font-family:inherit;text-align:left}'
   +q+'.oh-h{position:sticky;top:0;z-index:1;background:'+C.sf+';display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:18px;font-weight:800;padding:14px 0 8px}'+q+'.oh-x{border:1px solid '+C.ln+';background:'+C.sf+';color:'+C.ink+';border-radius:10px;min-width:44px;min-height:40px;font-size:18px;cursor:pointer}'
   +q+'.oh-s{padding:12px 0;border-top:1px solid '+C.ln+'}'+q+'.oh-t{display:flex;gap:10px;font-size:15px;font-weight:700;line-height:1.7}'+q+'.oh-t b{flex:none;width:24px;height:24px;margin-top:1px;border-radius:50%;background:'+C.ac+';color:'+C.sf+';font-size:14px;line-height:24px;text-align:center}'
   +q+'.oh-v{margin-top:8px;background:'+C.bg+';border-radius:12px;padding:8px;text-align:center}'
   +q+'.oh-p{margin-top:8px;display:flex;background:'+P.b+';color:'+P.t+';border:5px solid '+P.g+';border-radius:14px;overflow:hidden;font-size:13px;line-height:1.4}'+q+'.oh-a{flex:0 0 38%;box-sizing:border-box;padding:10px 6px;border-right:1px solid '+P.c+'}'+q+'.oh-b{flex:1;min-width:0;padding:10px 8px 14px}'
   +q+'.oh-ti{font-size:17px;font-weight:800;margin:0 0 8px 6px}'+q+'.oh-hd{text-align:center;font-weight:700;margin-bottom:10px}'+q+'.oh-l{display:flex;align-items:center;gap:6px;padding:6px;border-radius:7px}'+q+'.oh-l.sel{background:'+P.bl+'}'+q+'.oh-i{width:22px;height:22px;border-radius:5px;flex:none}'
   +q+'.oh-r{display:flex;align-items:center;justify-content:space-between;gap:6px;background:'+P.c+';border-radius:8px;padding:9px 10px;margin:4px 0}'+q+'.oh-r i{font-style:normal;color:'+P.s+'}'+q+'.oh-c{font-size:11px;color:'+P.s+';margin:8px 0 2px 6px}'
   +q+'.mk{outline:3px solid '+P.y+';outline-offset:1px;border-radius:8px}'+q+'.oh-sw{display:inline-block;width:40px;height:24px;border-radius:12px;background:'+P.g+';position:relative;flex:none}'+q+'.oh-sw:after{content:"";position:absolute;left:2px;top:2px;width:20px;height:20px;border-radius:50%;background:'+P.t+'}'+q+'.oh-sw.on{background:'+P.gr+'}'+q+'.oh-sw.on:after{left:18px}'
   +q+'.oh-m{display:inline-block;width:88px;padding:12px 0 8px;margin-top:8px;border-radius:14px;background:'+P.b+';color:'+P.t+';font-size:13px;text-align:center}'+q+'.oh-m .oh-i{width:52px;height:52px;border-radius:12px;display:block;margin:0 auto 5px}'+q+'.oh-y{text-align:center;font-size:12px;color:'+P.s+';margin:2px 0}'+q+'.oh-n{font-size:13px;line-height:1.7;color:'+C.sub+';margin:10px 0 0}</style>'
   +'<div class="oh" role="dialog" aria-label="音が小さい場合"><div class="oh-h"><span>音が小さい場合</span><button type="button" class="oh-x" aria-label="閉じる">×</button></div>'
   +step(1,'音を鳴らしながら、iPad の横の音量ボタンを押して上げる','<div class="oh-v"><svg viewBox="0 0 220 96" width="220" height="96" role="img" aria-label="iPad の音量ボタン" style="max-width:100%"><rect x="40" y="16" width="140" height="74" rx="9" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="48" y="24" width="124" height="58" rx="3" fill="none" stroke="currentColor" stroke-width="1" opacity=".4"/><rect x="58" y="10" width="20" height="6" rx="2" fill="currentColor"/><rect x="82" y="10" width="20" height="6" rx="2" fill="currentColor"/><text x="112" y="12" font-size="11" fill="currentColor">音量ボタン</text><path d="M96 46v14h8l10 8V38l-10 8z" fill="currentColor"/><path d="M120 46a9 9 0 0 1 0 14M125 41a16 16 0 0 1 0 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></div>')
   +step(2,'まだ小さいときは、ホーム画面の「設定」を開く','<div style="text-align:center"><div class="oh-m">'+I.ge+'設定</div></div>')
   +step(3,'左の「サウンド」を押し、右をいちばん下まで動かして「ヘッドフォンの安全性」を押す',pad('サウンド','<div class="oh-y">︙</div>'+R('ロック時の音',sw(1))+'<div class="oh-c">ヘッドフォンオーディオ</div>'+R('ヘッドフォンの安全性','',1),1))
   +step(4,'「大きな音量を低減」が緑色（オン）なら、押してオフにする',pad('ヘッドフォンの安全性','<div class="oh-c">オン（音が小さくなる）</div>'+R('大きな音量を低減',sw(1))+'<div class="oh-y">↓ 押す</div><div class="oh-c">オフ</div>'+R('大きな音量を低減',sw(0),1)))
   +'<p class="oh-n">iPhone は「設定」→「サウンドと触覚」→「ヘッドフォンの安全性」です。<br>オフにすると急に大きくなることがあります。音量を下げてから鳴らし、少しずつ上げましょう。</p></div>';
  var shut=function(){document.removeEventListener('keydown',ky);o.remove();},ky=function(e){if(e.key==='Escape')shut();};
  o.addEventListener('click',function(e){if(e.target===o||(e.target.closest&&e.target.closest('.oh-x')))shut();});document.addEventListener('keydown',ky);
  (document.body||document.documentElement).appendChild(o);}
try{if(typeof window!=='undefined'){window.ktAudio_=ktAudio_;window.ktOtoHelp_=ktOtoHelp_;window.ktOtoHelpBtn_=ktOtoHelpBtn_;window.ktAc_=ktAc_;window.ktSay_=ktSay_;window.ktAcState_=function(){try{return _ktAc?String(_ktAc.state):'none';}catch(e){return '?';}};}}catch(e){}   /* ktAcState_＝効果音の出口の状態（知らせ用・聞くだけ） */
