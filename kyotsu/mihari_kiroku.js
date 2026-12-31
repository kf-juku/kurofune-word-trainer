/* kyotsu/mihari_kiroku.js：見張りのつづき（どこで止まったかの通り道・持ち物・立ち上がらなかった印・押しても反応しない）。kyotsu/mihari.js のあとで読む（__MH・__MP・__mhScr を使う）。
   正＝このファイル → gyo_kumikomu.py が印 KT-MK の間に入れる。ページのいちばん後ろに置く（前に置くと、あとから付く見張りまで全部包んで重くなる） */
/* ===== 2026-12-05 どんな止まり方・落ち方でも場所が分かる記録（川上さん 16:54「あらゆる状況で原因が特定できるように検知する仕組みをいれろ」） =====
   ①通り道：このページの関数（グローバル）を全部包み、呼ばれた順に名前を覚える（同じ名前が続いたら回数だけ増やす＝止まらないくり返しは回数で分かる）。
     最後の40個を 0.25 秒ごとと、押したときに端末（kwt_hb_crumb）に書く。ページごと落ちても、次に開いたときの知らせに crumb として入る。
   ②持ち物：1秒ごとに 部品の数・画像・音・キャンバス・動き（アニメーション）・端末の保存の字数 を覚え、最後の10回分を kwt_hb_res に書く（ふくらんで落ちる形が分かる）。
   包んだ関数を removeEventListener に渡しても、元の関数でも外す（包む前に付けた見張りが外れなくなるのを防ぐ）。 */
(function(){if(/(^|,)mh(,|$)/.test(window._kwtOff||''))return;   /* 2026-12-07 20:3x 川上さん 20:26「ア」：?off=mh の端末は、通り道の記録（ページの関数を包む wrapAll・crumb）を動かさない＝iPad の止まり（ページの JavaScript が回り続ける・12-07 19:33 の解析データ）が見張りのせいかを切り分けるため。?off=none で戻す */
 var RNC=0,RB=[],KB=__MP+'hb_crumb',KR=__MP+'hb_res',RS=[];
 var HOT=0;
 var LP={};var DIRTY=false,INR=false;function rec(n){if(INR)return;INR=true;try{rec0(n);}finally{INR=false;}}   /* 2026-12-06 rec の中から呼んだ処理が rec を呼んでも、くり返さない（12-06c の事故の歯止め） */
 function rec0(n){DIRTY=true;var t=Date.now(),l=RB[RB.length-1];if(l&&l[1]===n){l[2]++;l[3]=t;}else{RB.push([t,n,1,t]);if(RB.length>80)RB.splice(0,RB.length-80);}var lp=LP[n]||0;if(t-lp>=250){LP[n]=t;try{if(window.__mhWKp)__mhWKp(t,n);}catch(e){}}}   /* 2026-12-06 見張りの糸（Worker）へ渡す：同じ名前は、押してから3秒の間は 0.05 秒に1回・ふだんは 0.25 秒に1回まで。初めて出た名前はその場で渡す。
   わけ：ホームを描き直すと包んだ関数が 27,210 回動く（本番で数えた）。1回ごとに渡すと約 0.1 秒（PC）余計にかかっていた。端末の保存（localStorage）へは、ここでは書かない（下の2秒ごとのまとめ書きと、閉じるときだけ） */
 window._kbcRec_=rec;
 /* 2026-12-05 記録の量：変わっていないときは書かない（前は 0.25 秒ごとに必ず書いていた） */
 var FL=false;function flush(){if(FL||!DIRTY)return;FL=true;DIRTY=false;try{localStorage.setItem(KB,JSON.stringify(RB.slice(-60)));}catch(e){}FL=false;}
 window._kbcFlush_=flush;
 window._kbcGet_=function(){return {c:RB.slice(-60),r:RS.slice()};};   /* 見張りの糸へ渡す分は、端末から読み直さずにここから渡す 2026-12-05 */
 try{var RE=EventTarget.prototype.removeEventListener;EventTarget.prototype.removeEventListener=function(t,f,o){RE.call(this,t,f,o);try{if(f&&f.__ko)RE.call(this,t,f.__ko,o);}catch(e){}};}catch(e){}
 var SKIP={$:1,esc:1,rb:1,_kbcRec_:1,_kbcFlush_:1,_kstep_:1,toastH:0,__mhWKp:1,__mhPend:1,__mhTxt:1,__mhMark:1,_kbcGet_:1};   /* 見張り自身の関数は包まない 2026-12-06 */
 function wrapAll(){var n=0;Object.getOwnPropertyNames(window).forEach(function(k){if(SKIP[k])return;var d,f;try{d=Object.getOwnPropertyDescriptor(window,k);if(!d||!d.writable||!d.configurable&&!d.writable||typeof d.value!=='function')return;f=d.value;}catch(e){return;}
   if(f.__kw||f.__ko)return;if(/^[A-Z]/.test(k))return;
   try{var src=Function.prototype.toString.call(f);if(src.indexOf('[native code]')>=0||/^class\b/.test(src))return;}catch(e){return;}
   var w=function(){rec(k);return f.apply(this,arguments);};w.__kw=1;w.__ko=f;
   try{Object.keys(f).forEach(function(p){w[p]=f[p];});if(f.prototype)w.prototype=f.prototype;}catch(e){}
   try{window[k]=w;if(window[k]===w)n++;}catch(e){}});
  rec('#wrapped:'+n);flush();}
 function res(){var o={t:Date.now()};try{o.dom=document.getElementsByTagName('*').length;o.img=document.images.length;o.au=document.querySelectorAll('audio,video').length;o.cv=document.querySelectorAll('canvas').length;o.svg=document.getElementsByTagName('svg').length;}catch(e){}
  try{o.anim=document.getAnimations?document.getAnimations().length:-1;}catch(e){}
  try{o.auNew=AUC.n;o.auPlay=AUC.p;o.auLive=AUC.live();if(o.auLive>1)o.auNokori=AUC.nokori();o.pre=(typeof _AU_PRE_!=='undefined')?Object.keys(_AU_PRE_).length:-1;o.tts=(window.speechSynthesis&&speechSynthesis.speaking)?1:0;}catch(e){}
  try{if(performance.memory)o.heap=Math.round(performance.memory.usedJSHeapSize/1e6);}catch(e){}
  /* 端末の保存の字数は1分に1回だけ数える（2026-12-05：RS は10件で止まるので %10 が毎秒になり、端末の保存を全部（多い子で 300 万字）毎秒読んでいた） */
  try{if(!(RNC++%60)){var c=0;for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);c+=k.length+(localStorage.getItem(k)||'').length;}o.ls=c;}}catch(e){}
  RS.push(o);if(RS.length>10)RS.shift();try{localStorage.setItem(KR,JSON.stringify(RS));}catch(e){}}
 /* 音：DOM に入らない Audio も数える（作った数・鳴らした回数・いま鳴っている数）。iPad は音の数でページが落ちることがあるため 2026-12-05 */
 var AUC={n:0,p:0,set:[],nokori:function(){var L=[];this.set.forEach(function(r){var a=r.deref?r.deref():r;try{if(a&&!a.paused&&L.length<3)L.push([String(a.currentSrc||a.src||'').split('?')[0].slice(-30),Math.round(a.currentTime*10)/10,isFinite(a.duration)?Math.round(a.duration*10)/10:-1,a.ended?1:0,a.readyState,a.error?a.error.code:0]);}catch(e){}});return L;},/* 2026-12-31 No.2120：止まっていない音が2つ以上あるとき、どの音か（名前の後ろ30字・鳴った秒・長さ・終わったか・読めた段階・エラー）を3つまで知らせに入れる */live:function(){var c=0;this.set=this.set.filter(function(r){var a=r.deref?r.deref():r;if(!a)return false;try{if(!a.paused)c++;}catch(e){}return true;});return c;}};
 try{var OA=window.Audio;if(OA){var NA=function(u){var a=new OA(u);AUC.n++;try{AUC.set.push(window.WeakRef?new WeakRef(a):a);if(AUC.set.length>400)AUC.set.splice(0,AUC.set.length-400);}catch(e){}rec('#audio');return a;};NA.prototype=OA.prototype;window.Audio=NA;}}catch(e){}
 try{var PL=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){AUC.p++;rec('#play');return PL.apply(this,arguments);};}catch(e){}
 setInterval(flush,2000);   /* 2026-12-05 押していない間は1秒に1回まとめて書く（押してから3秒は今までどおり 0.25 秒ごと・1つごと） */setInterval(res,5000);   /* 2026-12-06 持ち物は5秒に1回（10回分＝50秒の流れ）。前は毎秒：数える・書くを毎秒やっていた */
 try{document.addEventListener('pointerdown',function(){HOT=Date.now()+3000;rec('#tap');},true);document.addEventListener('click',function(){HOT=Date.now()+3000;rec('#click');},true);   /* 2026-12-06 押すたびの端末への書き込みをやめた（糸が持つ） */}catch(e){}
 /* 部品（ぐるぐる・解く画面・単語タブ）の中の関数は外から見えない＝押した所・見張り・保存を全部の入口で記録する 2026-12-05
    ①addEventListener と onclick などで付けた処理（どこで付けたものでも）②端末への保存（setItem）の字数と、50ms 以上かかったとき ③ResizeObserver・MutationObserver の呼び出し */
 /* 2026-12-07 18:2x 川上さん 18:21「最善でやって」：ここから下（押した処理・onclick・保存・画面の見張り・タイマーを全部包む）は止める。今日の固まりは全部、重い画面を出すボタン（ぐるぐるのスタート・類題・かけはしの［はじめる］）を押した直後に、古い iPad（第6世代）だけで起きた（iPhone 17 は動く）。その瞬間にいちばん重くのる所なので外す。ページの関数の記録（wrapAll）・押した印・持ち物・音の数は残す。戻すときは window.__KBC_ALL=true */
 if(window.__KBC_ALL){
 var EVM=new WeakMap(),INLS=false;
 try{var AE=EventTarget.prototype.addEventListener,RE2=EventTarget.prototype.removeEventListener;
  EventTarget.prototype.addEventListener=function(t,f,o){if(typeof f==='function'&&!f.__kev){var g=EVM.get(f);if(!g){var L='#ev:'+t+':'+lbl(f);g=function(){rec(L);if(this&&this!==window&&this!==document&&f.name!=='kwtNoResp')window._kWork_=(window._kWork_||0)+1;return f.apply(this,arguments);};g.__kev=1;EVM.set(f,g);}return AE.call(this,t,g,o);}return AE.call(this,t,f,o);};
  EventTarget.prototype.removeEventListener=function(t,f,o){RE2.call(this,t,f,o);try{var g=f&&EVM.get(f);if(g)RE2.call(this,t,g,o);}catch(e){}};}catch(e){}
 try{['onclick','onpointerdown','onpointerup','ontouchend','oninput','onchange','onkeydown'].forEach(function(p){var d=Object.getOwnPropertyDescriptor(HTMLElement.prototype,p);if(!d||!d.set)return;Object.defineProperty(HTMLElement.prototype,p,{configurable:true,enumerable:d.enumerable,get:function(){var v=d.get.call(this);return (v&&v.__korig)||v;},set:function(f){if(typeof f==='function'){var L='#'+p+':'+lbl(f);var g=function(){rec(L);window._kWork_=(window._kWork_||0)+1;return f.apply(this,arguments);};g.__korig=f;d.set.call(this,g);}else d.set.call(this,f);}});});}catch(e){}
 try{var SI=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(INLS)return SI.call(this,k,v);var t0=performance.now();var r=SI.call(this,k,v);var ms=performance.now()-t0;if(k!==__MP+'hb_crumb'&&k!==__MP+'hb_res'&&k!==__MP+'hb_v1'&&k!==__MP+'hb_step'){INLS=true;try{rec('#ls:'+String(k).slice(0,28)+':'+String(v).length+(ms>=50?':SLOW'+Math.round(ms):''));}finally{INLS=false;}}else if(ms>=50){INLS=true;try{rec('#lsSLOW:'+k+':'+Math.round(ms));}finally{INLS=false;}}return r;};}catch(e){}
 try{['ResizeObserver','MutationObserver','IntersectionObserver'].forEach(function(k){var O=window[k];if(!O)return;var N=function(cb,opt){var L='#'+k.slice(0,3)+':'+lbl(cb);return new O(function(){rec(L);return cb.apply(this,arguments);},opt);};N.prototype=O.prototype;window[k]=N;});}catch(e){}
 /* タイマー・描画の予約で動く処理も名前（無ければ中身の頭）で記録する 2026-12-05 */
 function lbl(f){try{return f.name||String(f).replace(/\s+/g,' ').slice(0,48);}catch(e){return '?';}}
 try{['setTimeout','setInterval','requestAnimationFrame'].forEach(function(k){var o=window[k];if(!o)return;window[k]=function(f){if(typeof f==='function'){var g=f,L=(k==='requestAnimationFrame'?'#raf:':(k==='setInterval'?'#iv:':'#to:'))+lbl(f);arguments[0]=function(){if(Date.now()<HOT)rec(L);return g.apply(this,arguments);};}return o.apply(window,arguments);};});}catch(e){}
 }
 try{window.addEventListener('pagehide',flush);}catch(e){}
 if(document.readyState==='complete')setTimeout(wrapAll,0);else window.addEventListener('load',function(){setTimeout(wrapAll,0);});
})();
/* ===== 2026-12-05 記録の抜けをふさぐ（川上さん 18:42「あらゆる状況を想定して」）=====
   ①立ち上がらない：頭で kwt_boot に印（head）。ここまで来たら script、ホームか学習の画面が出たら消す。次に開いたとき印が30分以内に残っていれば「前回は立ち上がらなかった」と、どこまで進んだかを送る
   ②新しい版：1分ごとに見に行き、入れかえてよい所（ホーム・ぐるぐるの一覧）にいれば入れかえる
   ③押しても反応しない：5秒の間に同じ所を4回以上押して、0.6 秒待っても画面が1つも変わらず（部品の中も見る）、押した所の処理も1つも動いていない（または押した所が覆い・待ちの膜）なら「押しても反応しない」を送る（その場で）。
     12-06 夕方：押せる物でない所（解説の文など。ボタン・リンク・入力・onclick・指の形のカーソルのどれでもない）を続けて押したものは送らない（ライオンさん 16:44〜16:48 毎日学習の解説の箱 3件）。ただし通信の返事を3秒以上待っている間なら、題を「返事待ちの画面を押している」にして送る（ゆいさん 15:56 紙の答え合わせ・返事 12 秒）
     12-05s：数字のキーや○×を続けて押すのを「反応しない」と送っていた（髙橋さん 19:15〜19:21 紙の答え合わせ 4件）＝画面が変わったかで見分ける。押した所は部品の中の本当の要素（composedPath）を記録する */
(function(){
 var B=null;try{B=JSON.parse(localStorage.getItem(__MP+'boot_prev')||'null');localStorage.removeItem(__MP+'boot_prev');}catch(e){}
 try{var cur=JSON.parse(localStorage.getItem(__MP+'boot')||'null');if(cur){cur.step='script';localStorage.setItem(__MP+'boot',JSON.stringify(cur));}}catch(e){}
 function bootDone(){try{localStorage.removeItem(__MP+'boot');}catch(e){}}
 var bi=setInterval(function(){try{var a=document.querySelector('.screen.active');if(__MH.ready?__MH.ready():(a&&/^scr-(home|practice|login|done|qrv)$/.test(a.id))){bootDone();clearInterval(bi);}}catch(e){}},1000);
 /* 2026-12-06 誤検知の直し：開いて 0.4〜1.6 秒で読み直されたページ（新しい版への入れかえ・Chrome の先読み・QR からの開き直し）を「立ち上がらなかった」と送っていた（12-06 朝のひゆ・リスの2件）。
    前のページが5秒より短かったときは回数だけ数え（__MP+'boot_q'）、3回続いたときに「開いてすぐ読み直しが3回続いた」で送る。画面が出たら数を消す */
 setTimeout(function(){try{if(!B)return;var o={t:B.t,v:B.v,step:B.step,ms:B.ms,nav:B.nav,boot:1};
   /* 2026-12-10 毎日の点検5回目 No.916（744・773・814 と同じ形の4件目）：何時間も前に開いた古い版のページ（端末が裏で止めたもの）を「前回は立ち上がらなかった」と送っていた＝前のページの版が今の版とちがう、または 30 分より前のものは送らない */
   var cv='';try{cv=(window.KT_MH&&KT_MH.v0)||document.querySelector('meta[name="kwt-ver"]').content;}catch(_cv){}if((B.v&&cv&&B.v!==cv)||(B.ms||0)>30*60000)return;
   if((B.ms||0)<5000){var q=0;try{q=(parseInt(localStorage.getItem(__MP+'boot_q')||'0',10)||0)+1;localStorage.setItem(__MP+'boot_q',String(q));}catch(e2){}if(q<3)return;o.quick=q;try{localStorage.removeItem(__MP+'boot_q');}catch(e3){}if(window._kwtAutoSend_)_kwtAutoSend_('bootq'+B.t,'開いてすぐ読み直しが'+q+'回続いた（'+B.step+' まで）',o);return;}
   if(window._kwtAutoSend_)_kwtAutoSend_('boot'+B.t,'前回は立ち上がらなかった（'+B.step+' まで・'+Math.round((B.ms||0)/1000)+'秒）',o);}catch(e){}},9000);
 setTimeout(function(){try{if(!B||(B.ms||0)>=5000)localStorage.removeItem(__MP+'boot_q');}catch(e){}},30000);
 setInterval(function(){try{if(typeof verLook_==='function')verLook_(60000);}catch(e){}try{if(typeof verApply_==='function')verApply_();}catch(e){}},60000);
 var TP=[],MOS=(typeof WeakSet!=='undefined')?new WeakSet():null,MO=null;function moWatch(n){try{if(!MO){var C=MutationObserver.prototype.constructor;MO=new C(function(){window._kWork_=(window._kWork_||0)+1;});}if(MOS&&!MOS.has(n)){MOS.add(n);MO.observe(n,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','disabled','value','hidden']});}clearTimeout(moWatch.k);moWatch.k=setTimeout(function(){try{MO.disconnect();MOS=new WeakSet();}catch(_){}},6000);}catch(_){}} /* 見張るのは押してから6秒だけ（ふだんの画面の重さを増やさない） */
 document.addEventListener('pointerdown',function kwtNoResp(e){try{moWatch(document.body);try{(e.composedPath?e.composedPath():[]).forEach(function(n){if(typeof ShadowRoot!=='undefined'&&n instanceof ShadowRoot)moWatch(n);});}catch(_){}var t=(e.composedPath&&e.composedPath()[0])||e.target,k=(t&&(t.id||(typeof t.className==='string'?t.className:'')||t.tagName))+'';var now=Date.now();TP.push({t:now,k:String(k).slice(0,40),x:e.clientX,y:e.clientY,w:window._kWork_||0,p:e.pointerId});TP=TP.filter(function(q){return now-q.t<5000;});
   var same=TP.filter(function(q){return Math.abs(q.x-e.clientX)<40&&Math.abs(q.y-e.clientY)<40;});
   var top=document.elementFromPoint(e.clientX,e.clientY),blk=top&&/(guard|mask|ov\b|veil|cover|overlay)/i.test(String(top.className||'')+' '+String(top.id||''));
   if(same.length>=4&&window._kwtAutoSend_){var w0=same[0].w,cp=same.slice(),tp=t;TP=[];setTimeout(function(){try{var dw=(window._kWork_||0)-w0;if(dw>0&&(!blk||/tap-guard/.test(String(top&&top.className||''))))return;   /* 2026-12-10 No.782：［次へ］のあとの短い押し止め（guardTaps_ の .tap-guard）に当たっても、画面が変わっていれば送らない */var au=null;try{var ab=tp&&tp.closest?tp.closest('.wr-au,[data-wau],.au-btn,#btn-sound,.ex-spk,.eau,.tk-sp,.sq-spk'):null;   /* 2026-12-14 川上さん 17:43「Aア」：音のボタンの全部（前は .wr-au・[data-wau] だけ＝発音の段の［もう一回聞く］などは、鳴っていても「押しても反応しない」で届いていた） */
     if(ab){au={play:window.__ktAuPlayT?now-window.__ktAuPlayT:-1,err:window.__ktAuErrT?now-window.__ktAuErrT:-1};
       try{au.ek=String(window.__ktAuErrK||'');au.rej=window.__ktAuRejT?now-window.__ktAuRejT:-1;au.rk=String(window.__ktAuRejK||'');au.ac=window.ktAcState_?ktAcState_():'';var ss=window.speechSynthesis;au.tts=ss?((ss.speaking?'s':'')+(ss.pending?'p':'')+(ss.paused?'z':'')||'-'):'none';au.vo=(ss&&ss.getVoices)?ss.getVoices().length:-1;au.bt=String(ab.id||ab.className||'').slice(0,24);}catch(_au2){}   /* 失敗の種類：ek＝読めなかった種類／rej・rk＝play() が断られた（何ミリ秒前・名前）／ac＝効果音の出口／tts＝読み上げの今（s 話している・p 待ち・z 止まっている）／vo＝声の数／bt＝押したボタン */
       if(window.__ktAuPlayT&&window.__ktAuPlayT>=now-5000&&!(window.__ktAuErrT&&window.__ktAuErrT>=now-5000))return;}}catch(_au){}   /* 2026-12-10 No.823：音のボタンは画面が変わらない。この5秒に音が鳴り始めていれば送らない（くり返し聞いている）。鳴っていなければ au（鳴った・読めなかったのが何ミリ秒前か）を付けて送る */var fld=null;try{fld=tp&&tp.closest?tp.closest('input,textarea,select'):null;}catch(_f){}if(fld){var ae=document.activeElement;try{while(ae&&ae.shadowRoot&&ae.shadowRoot.activeElement)ae=ae.shadowRoot.activeElement;}catch(_s){}if(ae===fld)return;}   /* 2026-12-10 毎日の点検5回目 No.890：入力欄（パスコード欄など）は押しても画面が変わらない＝0.6 秒あとに欄に入れていれば送らない。入れていなければ「入力欄に入れない」で送る */var key='noresp'+Math.floor(now/30000);var bt=null;try{bt=tp&&tp.closest?tp.closest('button,[role=button],a,input,select'):null;}catch(_b){}var dis=!!(bt&&(bt.disabled||bt.getAttribute('aria-disabled')==='true'));if(dis&&bt.closest&&bt.closest('.lx-ch,.lx-play'))return;if(dis&&tp&&tp.closest&&tp.closest('.ci'))return;   /* 2026-12-30 点検24回目：答えたあとの選択肢（もう押せない）の字を続けて押したものは数えない（No.2110 ほか3件は誤検知） */   /* 2026-12-17 毎日の点検 11回目（川上さん 03:04「推奨で」）：聞き取りの番号は音が終わるまで押せない（disabled）＝画面の「質問が終わったら選ぶ」どおり。押しても数えない（12-16 教羽健太 No.1379〜1382・1413 は誤検知） */var pd=null;try{pd=window.__mhPend?__mhPend():null;}catch(_p){}var wt=!!(dis&&pd&&pd.n>0);var act=!!bt;if(!act){try{for(var an=tp,ad=0;an&&an.nodeType===1&&ad<8;an=an.parentElement,ad++){if(typeof an.onclick==='function'||(ad===0&&getComputedStyle(an).cursor==='pointer')){act=true;break;}}}catch(_a){}}var wt2=false;if(!act&&!blk&&!wt){if(pd&&pd.n>0&&(pd.oldMs||0)>=3000)wt2=true;else return;}   /* 2026-12-06 押せない印のボタン（確認中…など）を返事待ちの間に押したものは、題を分ける＝サーバーの返事が遅いのが元（12-06 朝のひゆ：ログインの返事 26 秒の間に［始める］を3回） */
     _kwtAutoSend_(key,(fld?'入力欄に入れない（':wt?'返事待ちのボタンを押している（サーバーの返事が遅い・':wt2?'返事待ちの画面を押している（サーバーの返事が遅い・':'押しても反応しない（')+'同じ所を5秒で'+cp.length+'回）',{t:now,top:tp?String(tp.tagName+'#'+tp.id+'.'+(typeof tp.className==='string'?tp.className:'')).slice(0,80):'',txt:(function(){try{return window.__mhTxt?__mhTxt(bt||tp,30):'';}catch(_t){return '';}})(),dis:dis,pend:pd,blk:!!blk,work:dw,au:au,taps:cp.map(function(q){return q.k;}),scr:__mhScr()});}catch(_){}},600);}}catch(_){}},true);
 /* 2026-12-07 夜 毎日の点検：ぐるぐるの解説を指で送って読むと（同じ所に指を置いて4回スクロール）「押しても反応しない」が届いていた（12-07 の No.595〜702 のうち 15 件。押した所が毎回ちがう部品＝画面が動いている・解説の箱は親に onclick があるので「押せる物」と見ていた）。
    スクロールになった指は pointercancel が来る＝その指の分は数えない（聞くだけ・端末への書き込みなし） */
 document.addEventListener('pointercancel',function kwtNoRespC(e){try{for(var i=TP.length-1;i>=0;i--){if(TP[i].p===e.pointerId){TP.splice(i,1);break;}}}catch(_){}},true);
})();
