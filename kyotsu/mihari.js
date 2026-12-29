/* kyotsu/mihari.js：止まった・落ちた・エラー・遅い通信を記録して自動で知らせる見張り（生徒アプリ・先生画面・授業中の画面で共通）。2026-12-05 3か所で1つ
   正＝このファイル。手で直すのはここだけ → 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py が index.html・student.html・teacher.html・realtime.html の印 KT-MH の間に入れる。
   つづき＝kyotsu/mihari_kiroku.js（通り道・持ち物・立ち上がり・押しても反応しない。印 KT-MK）・頭の印＝kyotsu/mihari_atama.js（印 KT-MA）。
   使う側は <head> で window.KT_MH を決める（決めなければ生徒アプリの決まり）：
     p＝端末に覚える名前の頭（生徒 'kwt_'・先生画面 'kwt_t_'・授業中の画面 'kwt_r_'。同じ PC で両方を開いても記録がまざらない）
     ver()＝版・tok()＝知らせを送るときのトークン・scr()＝今の画面の名前・ses()＝解いている所・ready()＝画面が出たか・nick()＝名前・sid()＝生徒の id */
var __MH=window.KT_MH||{},__MP=__MH.p||'kwt_';
function __mhV(){try{return __MH.ver?__MH.ver():APP_VERSION;}catch(e){return '';}}
function __mhScr(){try{return __MH.scr?__MH.scr():currentScreenName();}catch(e){return '';}}
function __mhTok(){try{return (__MH.tok?__MH.tok():localStorage.getItem('kwt_token'))||'';}catch(e){return '';}}
function __mhNick(){try{return (__MH.nick?__MH.nick():localStorage.getItem('kwt_nick'))||'';}catch(e){return '';}}
function __mhPE(o){try{if(typeof _kwtPushErr==='function')_kwtPushErr(o);}catch(e){}}
/* ===== 止まった記録と自動の知らせ（2026-12-02 川上さん「iPad でボタンが全部押せなくなる・更新ボタンも・ブラウザの更新も重い」・質問DM アイウエ）=====
   生徒が「知らせる」を押さなくても、こちらが気づけるようにする。どれも何かが起きたときだけ動き、送るのは種類ごとに1台1日1回まで（GAS bugReportAdd は記録だけ・メールは飛ばない）。
   ①止まった記録：1秒ごとに今の画面・パート・何問目・直前に押した所（6つ）・返事を待っている通信を localStorage kwt_hb_v1 に書く。閉じる・裏に回るときは closed の印。
     開いたとき前のページが印なしで30分以内に終わっていて解く画面だった（＝固まってブラウザの更新で閉じた見込み）→「自動：前の画面が止まったまま閉じられた」。
     1秒ごとの見張りが8秒より遅れて動いた（画面は前に出ていた）→「自動：画面が◯秒止まった」。3秒より長い止まりは diag の errs にも入る
   ②サーバー待ち（ア）：call が出した通信を数え、待っている数・いちばん長く待っている秒数と種類を①に入れる＝「端末が固まった」と「サーバー待ち」を見分ける
   ③エラー（イ）：画面のエラー（error・unhandledrejection）→「自動：エラー」。同じ文は1日1回・1台1日3種類まで
   ④遅い通信（ウ）：15秒より長くかかった通信・時間切れを日ごとにためる（kwt_slow_v1）。次の日に開いたときに前の日の分を「自動：遅い通信」で1行
   ⑤読めなかった画像・音（エ）：img の読み込みの失敗と ktAudio_ の失敗（kyotsu/oto.js の受け口 ktAudioErr_）を日ごとにためる（kwt_miss_v1）。次の日に「自動：読めなかった画像・音」で1行 */
(function(){if(/(^|,)mh(,|$)/.test(window._kwtOff||''))return;   /* 2026-12-07 20:3x 川上さん 20:26「ア」：?off=mh の端末は、この見張り（1秒ごとの記録・見張りの糸）を動かさない＝iPad の止まり（ページの JavaScript が回り続ける・12-07 19:33 の解析データ）が見張りのせいかを切り分けるため。?off=none で戻す */var K=__MP+'hb_v1';var last=Date.now(),taps=[],stalls=[];var PEND={},pn=0,FIN=[];var SLEEP_AT=0;var LTAP=0;
 function scr(){return __mhScr();}
 /* 共有の iPad では、止まった子と次に開いた子がちがうことがある＝記録に生徒の id（kwt_sid）を入れる。送る行は今ログインしている子の名前で入るので、message の sid がだれに起きたかの正（2026-12-02 番号 3-d の仕分けで足した） */
 function sidNow(){try{return (__MH.sid?__MH.sid():localStorage.getItem('kwt_sid'))||'';}catch(e){return '';}}
 /* 2026-12-06 部品（ぐるぐる・解く画面＝切り離した中）で、いま見えている見出しを2つまで（どの画面にいたか）。切り離した中の中（2段）まで見る */
 var SRS=[];   /* 最後に押した所があった「切り離した中」（composedPath の ShadowRoot） */
 function inHead(){try{var roots=SRS.filter(function(r){return r&&r.host&&r.host.isConnected;});if(!roots.length){var h=document.querySelector('.gg-root');if(h&&h.shadowRoot)roots=[h.shadowRoot];}if(!roots.length)return undefined;
   var a=[];roots.slice(0,3).forEach(function(r){var n=0;[].slice.call(r.querySelectorAll('h1,h2,h3,[class*=ttl],[class*=title]')).some(function(x){if(x.getClientRects().length){var tx=String(x.textContent||'').replace(/\s+/g,' ').trim();if(tx){a.push(tx.slice(0,24));n++;}}return n>=2;});});return a.slice(0,4).join(' / ')||undefined;}catch(_){return undefined;}}
 var INH=null,INHT=0;function inHeadC(){var n=Date.now();if(INH===null||n-INHT>5000){INHT=n;INH=inHead()||'';}return INH||undefined;}   /* 2026-12-06 見出しを探すのは押した直後と5秒に1回（毎秒さがすと、そのたびに画面の並べ直しが走ることがある） */
 function hbDay(){try{return todayStr_();}catch(e){return new Date().toISOString().slice(0,10);}}
 function pend(){var n=0,old=0,oa='',now=Date.now(),l=[];for(var k in PEND){n++;var w=now-PEND[k].t;if(w>=old){old=w;oa=PEND[k].a;}if(l.length<10)l.push(PEND[k].a+':'+Math.round(w/1000));}var bz;try{bz=window.ktBusyInfo_?ktBusyInfo_():undefined;}catch(_b){}return {n:n,oldMs:old,oldA:oa,l:l,fin:FIN.slice(-8),bz:bz};}   /* bz＝混み待ち（送らずに待たせている通信。2026-12-22 23:13 Lア） */
 /* 2026-12-03 止まった画面の手がかりを足す（川上さん「最近頻発してて直す必要がある」）：返事待ちの通信を全部（l＝種類:秒）・終わった通信の最後の8つ（fin＝種類:ミリ秒:ok）・押したあと押した所の処理が終わったか（taps の3つ目 1＝終わった）・止まったときに動いていた関数（kwt_hb_fn）・開いていた確認の窓（kwt_hb_dlg） */
 /* 2026-12-06 要素の字を、字の節 30 個・n 字までで取る。textContent は中の字を全部つなぐので、広い所（画面全体など）を押すと 5〜14 ミリ秒（PC）かかっていた＝スクロールの始まりごとに重い */
 window.__mhTxt=function(el,n){try{if(!el)return '';if(el.tagName==='INPUT'&&(el.type==='password'||/pass|pin|pw/i.test((el.id||'')+' '+(el.name||'')+' '+(el.autocomplete||''))))return '';/* 2026-12-22 パスワードの欄を押すと、入っている字が知らせの記録（taps）に残っていた。パスワードの欄の字は取らない */if(el.value&&typeof el.value==='string')return el.value.slice(0,n||20);var s='',c=0,w=document.createTreeWalker(el,4);while(c++<30&&s.length<(n||20)+8&&w.nextNode())s+=w.currentNode.nodeValue;return s.replace(/\s+/g,' ').trim().slice(0,n||20);}catch(e){return '';}};window.__mhTxt.__kw=1;
 /* 2026-12-06 「いま中にいる処理（fn）」「［次へ］のあとの段（step）」は、端末の保存（localStorage）に書かず、ここに覚えて見張りの糸へ渡す（糸が IndexedDB に書く）。
    前は、大きな処理の入口と出口・段ごとに端末へ書いていた＝［次へ］1回で 10 回前後の書き込み */
 var MK={};window.__mhMark=function(k,v){MK[k]=v;try{if(WK)WK.postMessage({mk:[k,v]});}catch(e){}};window.__mhMark.__kw=1;
 window.__mhPend=pend;   /* 2026-12-06 押しても反応しない の知らせに返事待ちの通信を入れるため */
 window.__mhNow=function(){try{return {taps:taps.slice(-10),stalls:stalls.slice(),pend:pend()};}catch(e){return null;}};   /* 2026-12-10 毎日の点検5回目 No.909：手で送る知らせ（_buildDiag_）にも、押した所・止まり・返事待ちの通信を入れるため */
 function hhmm(){var d=new Date(Date.now()+9*3600000);return d.toISOString().slice(11,19);}
 /* 2026-12-07 夜 毎日の点検：タブの印（sessionStorage＝タブごと・読み直しても残る・新しいタブは空）。「止まったまま閉じられた」が、同じタブの読み直しなのか（st:1）、このタブは前からあって別のタブの記録なのか（st:0）、新しいタブで開いたのか（st:2＝QR を読んだ・ホームのアイコンから。前のタブは裏で生きていることがある）を知らせに入れる。12-07 の No.722・724（iPad で QR を読み直した）と本物の固まりが、知らせだけでは分けられなかった */
 var __mhTabHad='',__mhTab='';try{__mhTabHad=sessionStorage.getItem(__MP+'tab')||'';__mhTab=__mhTabHad||(Date.now().toString(36)+Math.random().toString(36).slice(2,6));if(!__mhTabHad)sessionStorage.setItem(__MP+'tab',__mhTab);}catch(_tb){}
 function snap(closed){var s=null;try{s=__MH.ses?__MH.ses():((typeof _actSes==='function'?_actSes():null)||session);}catch(e){}
  return {t:Date.now(),tb:__mhTab,v:__mhV(),off:window._kwtOff||'',sid:sidNow(),scr:scr(),part:s&&(s.quizPartId||s.part||s.partId||s.part_id||s.pid||s.listId)||(function(){try{return sessionStorage.getItem('kwt_view')||'';}catch(e){return '';}})(),idx:s&&typeof s.idx==='number'?s.idx:null,wid:(function(){try{var w=s&&s.words&&s.words[s.idx];return w?String(w.id||w.word_id||'')+':'+String(w.qtype||w.type||''):'';}catch(e){return '';}})(),taps:taps.slice(),stalls:stalls.slice(-3),pend:pend(),vw:window.innerWidth,vh:window.innerHeight,theme:document.documentElement.getAttribute('data-theme')||'',vis:document.visibilityState,foc:(function(){try{return document.hasFocus()?1:0;}catch(e){return -1;}})(),rd:!!document.getElementById('rd-box'),fl:!!(document.querySelector('.rdx-float')),dom:(function(){try{return document.getElementsByTagName('*').length;}catch(_){return null;}})(),sy:Math.round(window.scrollY||0),in:inHeadC(),closed:!!closed};}   /* 2026-12-06 sy＝スクロールの位置・in＝部品（ぐるぐる・解く画面）の中で見えている見出し2つ＝どの画面にいたか */
 function save(c){try{localStorage.setItem(K,JSON.stringify(snap(c)));}catch(e){}}
 /* 送る：key ごとに1日1回。ログインしていないときは送らない（あとで送る仕組みは持たない＝重くしない） */
 function sent(key){try{var o=JSON.parse(localStorage.getItem(__MP+'auto_sent')||'{}');return o.d===hbDay()&&o.k&&o.k[key];}catch(e){return false;}}
 function mark(key){try{var o=JSON.parse(localStorage.getItem(__MP+'auto_sent')||'{}');if(o.d!==hbDay())o={d:hbDay(),k:{}};o.k=o.k||{};o.k[key]=1;localStorage.setItem(__MP+'auto_sent',JSON.stringify(o));}catch(e){}}
 function nKeys(pre){try{var o=JSON.parse(localStorage.getItem(__MP+'auto_sent')||'{}');if(o.d!==hbDay())return 0;return Object.keys(o.k||{}).filter(function(k){return k.indexOf(pre)===0;}).length;}catch(e){return 0;}}
 window._kwtAutoSend_=function(k,c,o){send(k,c,o,3000);};
 function send(key,cat,o,wait){if(sent(key))return;mark(key);var _cr='';try{if(o&&typeof o==='object'&&!o.items){var _c1=o.crumb||JSON.parse(localStorage.getItem(__MP+'hb_crumb')||'null'),_r1=o.res||JSON.parse(localStorage.getItem(__MP+'hb_res')||'null');delete o.crumb;delete o.res;_cr=JSON.stringify({crumb:_c1,res:_r1});}}catch(_c){}
  /* 2026-12-05 すぐ端末の送る列に入れる（前は 8 秒後に入れていたので、その間に閉じると消えた）。診断は 8 秒後に足して送る */
  try{if(o&&typeof o==='object'&&!o.items&&!o.nick)o.nick=__mhNick()||'';}catch(_n){}
  var d='';var _msg=JSON.stringify(o);if(o&&o.items&&_msg.length>1990){var _all=JSON.stringify(o.items);var o2={};for(var _k2 in o)o2[_k2]=o[_k2];o2.items=o.items.slice();while(o2.items.length>1&&JSON.stringify(o2).length>1960)o2.items.pop();o2.cut=o.items.length-o2.items.length;_msg=JSON.stringify(o2);if(_msg.length>1990)_msg=_msg.slice(0,1990);_cr=_cr||'';var _itm='ITEMS'+_all.slice(0,8000)+'\n';_cr=null;window.__mhItm=_itm;}else{window.__mhItm='';}   /* 2026-12-07 知らせの中身（message）は 2000 字で切られる＝遅い通信が多い日は JSON が途中で切れ、読めない項目があった（12-07 の No.540 など）。入りきらない分は cut に数を書き、全部は diag の頭（ITEMS…）に入れる */
  var _pre=window.__mhItm||'';var b={action:'bug_report',student_name:(function(){try{return __mhNick()||'';}catch(e){return '';}})(),screen:(o&&o.scr)||scr(),category:'自動：'+cat,message:_msg.slice(0,2000),user_agent:navigator.userAgent,app_version:__mhV(),report_id:'AU_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),diag:_pre+(_cr?'TRACE'+_cr+'\nDIAG':'')+String(d).slice(0,5000),_dp:Date.now()};   /* _dp＝診断を付けている途中（付け終わるか20秒たつまで送らない）2026-12-05 */   /* 2026-12-05 通り道と持ち物は diag の頭に（サーバーは message を 2000 字で切る・diag は 12000 字まで） */
  obAdd(b);
  setTimeout(function(){try{var dd=(typeof _buildDiag_==='function')?_buildDiag_():'';var a=obGet();a.forEach(function(y){if(y.report_id===b.report_id){y.diag=_pre+(_cr?'TRACE'+_cr+'\nDIAG':'')+String(dd).slice(0,3500);delete y._dp;}});obPut(a);}catch(e){}obFlush();},wait||8000);}
 /* 2026-12-03 送れなかった知らせを捨てない（川上さん「追えなくて解決までいかない可能性があるものは全て対策」）：
    ログインしていない・通信が失敗した知らせは kwt_auto_ob に20件までためて、ログインしているときに送る。届いたら消す（report_id で2回入らない） */
 /* 2026-12-05s 端末の保存がいっぱいだと送る列（kwt_auto_ob）に書けず、知らせが消えていた（18:55 の本番のテストで「書けなかった分」が届かなかった原因）。
    書けなかった列はページの中（OBM）に持ち、送り終わるまで送り続ける */
 var OBM=null;
 function obGet(){if(OBM)return OBM.slice();try{return JSON.parse(localStorage.getItem(__MP+'auto_ob')||'[]')||[];}catch(e){return [];}}
 function obPut(a){a=a.slice(-20);try{localStorage.setItem(__MP+'auto_ob',JSON.stringify(a));OBM=null;}catch(e){OBM=a;}}
 function obAdd(b){var a=obGet();a.push(b);obPut(a);}
 var obBusy=false;
 function obFlush(){if(obBusy)return;try{if(typeof call!=='function'||!__mhTok())return;}catch(e){return;}
  var a=obGet();var nw=Date.now();a=a.filter(function(y){return !(y._dp&&nw-y._dp<20000);});if(!a.length)return;var b=a[0];obBusy=true;   /* 診断を付けている途中のものは後回し（前は、ほかの知らせの送り出しで診断なしのまま送られていた）2026-12-05 */
  try{b.student_name=(typeof nickname!=='undefined'&&nickname)||b.student_name||'';}catch(e){}
  Promise.resolve(call(b)).then(function(r){obBusy=false;if(r&&r.ok){var x=obGet().filter(function(y){return y.report_id!==b.report_id;});obPut(x);if(x.length)setTimeout(obFlush,1500);}},function(){obBusy=false;});}
 setInterval(obFlush,30000);setTimeout(obFlush,12000);
 /* 日ごとにためるもの（遅い通信・読めなかったファイル）：前の日の分を開いたときに送って消す */
 function addDay(K2,item,max){try{var o=JSON.parse(localStorage.getItem(K2)||'null');if(!o||o.d!==hbDay()){flushDay(K2,o,1);o={d:hbDay(),n:0,items:[],t0:Date.now()};}o.n++;item.at2=hhmm();item.sid=sidNow();if(o.items.length<(max||15))o.items.push(item);localStorage.setItem(K2,JSON.stringify(o));}catch(e){}}
 function flushDay(K2,o,force){try{if(!o||!o.n)return;if(!force&&o.d===hbDay()&&Date.now()-(o.t0||0)<3600000)return;   /* 2026-12-05 同じ日は1時間に1回だけ送る（前は5件たまるたびに送り、遅い日は2〜3分おきに届いていた。知らせを書くたびにサーバーの鍵を使うので、遅さを増やしていた） */var cat=K2===__MP+'slow_v1'?'遅い通信（'+o.d+'）':'読めなかった画像・音（'+o.d+'）';send(K2+o.d+'_'+(o.t0||0),cat,{day:o.d,n:o.n,items:o.items},12000);localStorage.removeItem(K2);}catch(e){}}
 setInterval(function(){[__MP+'slow_v1',__MP+'miss_v1'].forEach(function(K2){try{flushDay(K2,JSON.parse(localStorage.getItem(K2)||'null'));}catch(e){}});},600000);
 [__MP+'slow_v1',__MP+'miss_v1'].forEach(function(K2){try{flushDay(K2,JSON.parse(localStorage.getItem(K2)||'null'));}catch(e){}});
 /* 2026-12-06 夜 知らせ No.535：同じ端末で2つ目のタブを開くと、動いている1つ目のタブの記録（閉じた印なし）を「前の画面が止まったまま閉じられた」と数えていた（点検のタブを開いたときに test-s1 から届いた）。開いたときにほかのタブへ呼びかけ（BroadcastChannel）、返事が来たら送らない。固まったタブは返事ができないので、本物の固まりは今までどおり届く。呼びかけは開いたときの1回だけ（毎秒の処理・端末への書き込みは増えない） */
 var __mhOther=false;try{if(typeof BroadcastChannel==='function'){var __mhBC=new BroadcastChannel(__MP+'mh_tab');__mhBC.onmessage=function(e){try{var d=e&&e.data;if(d==='ping')__mhBC.postMessage('pong');else if(d==='pong')__mhOther=true;}catch(_){}};__mhBC.postMessage('ping');}}catch(_bc){}
 /* ①前のページ */
 var prev=null;try{prev=JSON.parse(localStorage.getItem(K)||'null');}catch(e){}
 if(prev&&!prev.closed&&Date.now()-prev.t<7*24*3600000){prev.ageMin=Math.round((Date.now()-prev.t)/60000);prev.st=__mhTabHad?(prev.tb===__mhTabHad?1:0):2;   /* 2026-12-06 30分 → 7日：止まったあと30分より後に開き直すと、知らせが出ていなかった。何分後に開いたか（ageMin）を入れる */__mhPE({kind:'prev_unclosed',prev:prev});
  try{prev.fn=JSON.parse(localStorage.getItem(__MP+'hb_fn')||'null');prev.dlg=JSON.parse(localStorage.getItem(__MP+'hb_dlg')||'null');prev.step=JSON.parse(localStorage.getItem(__MP+'hb_step')||'null');}catch(_){}
  /* 2026-12-05 どの画面でも・何回でも送る（原因を追っている間に上限や画面の絞りで記録が落ちていた） */
  /* 2026-12-06 見張りの糸の記録（wk＝固まったのか・ページごと落ちたのか）と開き方（nav）を入れてから送る。前は先に送っていて、あとで足した wk が知らせに入っていなかった。
     通り道と持ち物は今のうちに取る（このページの記録で上書きされる前） */
  try{prev.crumb=JSON.parse(localStorage.getItem(__MP+'hb_crumb')||'null');prev.res=JSON.parse(localStorage.getItem(__MP+'hb_res')||'null');}catch(_c){}
  var HS=false;window.__mhHang=function(){if(HS)return;HS=true;if(__mhOther)return;send('hang'+prev.t,'前の画面が止まったまま閉じられた',prev);};setTimeout(window.__mhHang,4000);}
 try{localStorage.removeItem(__MP+'hb_fn');localStorage.removeItem(__MP+'hb_dlg');localStorage.removeItem(__MP+'hb_step');}catch(_){}
 /* 2026-12-06 押した所は、部品（ぐるぐる・解く画面＝切り離した中）の本当の要素（composedPath）と、その字（20字）まで入れる。前は部品の外側（gg-root）しか分からず、12-06 10:34 のリスさんの固まり（紙の答え合わせ）で何を押したあとかが決められなかった。4つ目＝字 */
 document.addEventListener('pointerdown',function(e){try{try{var _sr=[];(e.composedPath?e.composedPath():[]).forEach(function(n){if(typeof ShadowRoot!=='undefined'&&n instanceof ShadowRoot)_sr.push(n);});if(_sr.length)SRS=_sr;}catch(_s){}var t=(e.composedPath&&e.composedPath()[0])||e.target;if(t&&t.nodeType===3)t=t.parentNode;var c=t&&t.closest?t.closest('button,[onclick],a,.choice,.rd-ch,[role=button],input,select,label,svg'):null;var el=c||t;var nm=String(el.id||(typeof el.className==='string'?el.className:'')||el.tagName||'').slice(0,40);var tx='';try{tx=c?__mhTxt(c,20):'';}catch(_t){}INH=null;LTAP=Date.now();taps.push([hhmm(),nm,0,tx]);if(taps.length>6)taps.shift();try{__mhMark('tap',taps[taps.length-1]);}catch(_m){}save(false);}catch(_){}},true);   /* 字は、ボタンなど押せる要素（c）のときだけ・上限つき */
 window.addEventListener('click',function(){try{var x=taps[taps.length-1];if(x&&!x[2]){x[2]=1;save(false);}}catch(_){}},false);
 /* 確認の窓（confirm・alert・prompt）を開いている間は画面の処理が止まる＝開く前に印を書き、閉じたら消す */
 ['confirm','alert','prompt'].forEach(function(nm){var f=window[nm];if(typeof f!=='function')return;window[nm]=function(m){try{localStorage.setItem(__MP+'hb_dlg',JSON.stringify({k:nm,m:String(m||'').slice(0,40),at:hhmm()}));}catch(_){}
  /* 2026-12-28 知らせ No.2004・2005（天利さん 10:06・確認の窓を 10.6 秒開いていた）：窓を開いている時間を「画面が止まった」と数えていた。印刷の窓と同じ入れ物（__mhPrB・__mhPrA・見張りの糸の印 pr）に入れて、止まりから引く */
  __mhPrB=Date.now();__mhPrA=0;try{if(WK)WK.postMessage({pr:1});}catch(_){}
  try{return f.apply(window,arguments);}finally{__mhPrA=Date.now();try{if(WK)WK.postMessage({pr:0});}catch(_){}try{localStorage.removeItem(__MP+'hb_dlg');}catch(_){}}};});
 /* 大きな処理の入口で「いまどの処理の中か」を書く（止まったら、そのとき中にいた処理が残る）。読み込みが終わってから包む */
 window.addEventListener('load',function(){var st=[];
  ['show','renderDaily','renderQ','renderQuiz','renderStep','renderIMG','renderSENT','renderRD_','renderPH_','renderRO_','renderLX_','renderDF_','nextWord','showExplain','startPractice','startQuiz','_startPracticeWith_','finishSession','finishQuizSubmit_','finishNote','finishSrs','_renderResumeCard_'].forEach(function(nm){
   var f=window[nm];if(typeof f!=='function'||f.__hb)return;
   var w=function(){st.push(nm);try{__mhMark('fn',{f:st.join('>'),at:hhmm()});}catch(_){}
    try{return f.apply(this,arguments);}finally{st.pop();try{__mhMark('fn',st.length?{f:st.join('>'),at:hhmm()}:null);}catch(_){}}};
   w.__hb=1;try{window[nm]=w;}catch(_){}});});
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')save(true);else{last=Date.now();save(false);}});
 window.addEventListener('pagehide',function(){save(true);});
 /* 2026-12-06 裏に回ったページを端末が凍らせる（Chrome の freeze）ときも閉じた印。凍ったまま捨てられると「止まったまま閉じられた」と取りちがえていた */
 try{document.addEventListener('freeze',function(){save(true);});}catch(_fz){}
 /* 2026-12-03 固まりの見分け（川上さん 14:45「ア 今できることを」・ネコさんの iPhone で［次へ］の1秒後に止まった2件＝通信待ちではない）。
    別の糸（Worker）が1秒ごとに「画面の糸が最後に動いた時刻（mainLast）」と「Worker が動いている時刻（wkLast）」を IndexedDB kwt_wk に書く。
    画面の処理が固まっても Worker は動き続ける＝次に開いたとき wk.gap（wkLast−mainLast）が大きければ「画面の処理が固まった（JS・描画）」、
    0〜2秒なら「ページごと落ちた（メモリ不足など）か端末が止めた」。開いたとき前の記録を先に読み、止まった知らせ（prev）に wk として入れてから新しく書き始める。
    あわせて nav＝今回の開き方（navigate・reload・back_forward）と、1秒ごとの記録に dom（画面の要素の数）を入れる＝要素が増え続けて重くなっていないかを見る */
 var WK=null,WT=[];   /* WT＝見張りの糸が動いていた時刻（毎秒・最後の20個）。画面の糸が止まっていた間も糸が動いていたか＝本物の固まりか、端末が眠っていた（糸も止まっていた）かを見分ける 2026-12-06 */
 window.__mhWKp=function(t,n){if(WK)WK.postMessage({cr:[t,n]});};window.__mhWKp.__kw=1;window.__mhPend.__kw=1;   /* 2026-12-06 mihari_kiroku.js の rec から（押してから3秒の間だけ）。★__kw＝通り道の記録（wrapAll）で包ませない印。12-06c はこの印が無く、包まれた __mhWKp が rec を呼び、rec が __mhWKp を呼ぶくり返しになって、押すたびに画面が約3秒止まった（本番 11:03〜。12-06d で直した） */
 (function(){try{if(!window.indexedDB||!window.Worker||!window.Blob||!window.URL)return;
  /* 2026-12-05 見張りの糸が、画面の糸が6秒以上止まったら、開き直すのを待たずにサーバーへ直接「いま固まっている」を送る（1回の止まりにつき1回）。
    あわせて、画面の糸から1秒ごとにもらう記録（通り道・持ち物・今の状態）を IndexedDB にも書く＝端末の保存（localStorage）がいっぱいでも残る */
  var src="var db=null,ml=0,inf=null,st=Date.now(),cfg=null,sentFor=0,CR=[],crD=0,MKS={},lastT=Date.now(),slept=0,prn=0;setInterval(function(){if(!crD||!db||!ml)return;crD=0;try{db.transaction('s','readwrite').objectStore('s').put({mainLast:ml,wkLast:Date.now(),start:st,i:inf,cr:CR.slice(-40),mk:MKS},'hb');}catch(_){}},250);function crAll(){var a=(inf&&inf.crumb)||[],lt=a.length?a[a.length-1][3]:0;return a.concat(CR.filter(function(x){return x[0]>lt;})).slice(-50);}var q=indexedDB.open('"+__MP+"wk',1);q.onupgradeneeded=function(){q.result.createObjectStore('s');};q.onsuccess=function(){db=q.result;};onmessage=function(e){var d=e.data;if(d.pr!==undefined){prn=d.pr;if(!d.pr)sentFor=ml;return;}if(d.mk){MKS[d.mk[0]]=d.mk[1];crD=1;return;}if(d.cr){var l=CR[CR.length-1];if(l&&l[1]===d.cr[1]){l[2]++;l[3]=d.cr[0];}else{CR.push([d.cr[0],d.cr[1],1,d.cr[0]]);if(CR.length>60)CR.shift();}crD=1;return;}ml=d.t;inf=d.i;if(d.c)cfg=d.c;};setInterval(function(){var now=Date.now();if(now-lastT>4000){slept=now;sentFor=ml;}lastT=now;try{postMessage({wt:now,sl:slept});}catch(_){}if(db&&ml){try{db.transaction('s','readwrite').objectStore('s').put({mainLast:ml,wkLast:now,start:st,i:inf,cr:CR.slice(-40),mk:MKS},'hb');}catch(_){}}if(cfg&&ml&&cfg.url&&cfg.tok&&inf&&!inf.hid&&now-ml>6000&&!prn&&sentFor!==ml){sentFor=ml;try{var m=JSON.stringify({live:1,stuckMs:now-ml,v:cfg.v,sid:cfg.sid,nick:cfg.nick,fn:MKS.fn||null,step:MKS.step||null,tap:MKS.tap||null,last:inf&&{scr:inf.scr,dom:inf.dom,tap:inf.tap,hid:inf.hid,snap:inf.snap}}).slice(0,1990);fetch(cfg.url,{method:'POST',body:JSON.stringify({action:'bug_report',token:cfg.tok,student_name:cfg.nick||'',screen:(inf&&inf.scr)||'',category:'自動：画面がいま固まっている（見張りの糸から）',message:m,user_agent:cfg.ua,app_version:cfg.v,report_id:'WK_'+ml+'_'+Math.random().toString(36).slice(2,6),diag:'TRACE'+JSON.stringify({crumb:crAll(),res:inf&&inf.res})})}).catch(function(){});}catch(_){}}},1000);";
  function go(old){try{if(prev&&!prev.closed){try{var nt=performance.getEntriesByType('navigation')[0];prev.nav=nt?nt.type:'';}catch(_){}
     if(old&&old.mainLast&&Math.abs(old.mainLast-prev.t)<9000){if(old.mainLast>prev.t)prev.t2=old.mainLast;prev.wk={gap:old.wkLast-old.mainLast,wkLast:old.wkLast,i:old.i&&{scr:old.i.scr,dom:old.i.dom,tap:old.i.tap,hid:old.i.hid}};}else prev.wk=old?{none:1,d:old.mainLast-prev.t}:{none:2};
     try{if(old&&old.mk){if(!prev.fn&&old.mk.fn)prev.fn=old.mk.fn;if(!prev.step&&old.mk.step)prev.step=old.mk.step;}}catch(_mk){}
     try{if(old&&old.cr&&old.cr.length){var _pc=prev.crumb||[],_lt=_pc.length?_pc[_pc.length-1][3]:0;prev.crumb=_pc.concat(old.cr.filter(function(x){return x[0]>_lt;})).slice(-60);}}catch(_cr){}}   /* 2026-12-06 押してから3秒の1つごとの通り道は糸（IndexedDB）にある */
     /* 端末の保存に前の記録が無い（いっぱいで書けなかった）ときは、IndexedDB の分で知らせる 2026-12-05 */
     if(old&&old.i&&old.i.snap&&!old.i.snap.closed&&(!prev||(old.i.snap.t||0)>(prev.t||0)+3000)&&Date.now()-old.mainLast<7*24*3600000&&!/^(ログイン|)$/.test(String(old.i.snap.scr||''))){try{var ps=old.i.snap;ps.fromIdb=1;ps.wk={gap:old.wkLast-old.mainLast};setTimeout(function(){if(__mhOther)return;send('hangidb'+ps.t,'前の画面が止まったまま閉じられた（端末の保存に書けなかった分）',ps);},1500);   /* 2026-12-06 夜 No.535：ほかのタブが動いているときは送らない（返事を 1.5 秒待つ） */}catch(_z){}}
   }catch(_){}
   try{if(window.__mhHang)window.__mhHang();}catch(_h){}
   try{WK=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));WK.onmessage=function(e){try{var d=e.data;if(d&&d.wt){WT.push(d.wt);if(WT.length>20)WT.shift();}}catch(_m){}};}catch(_){WK=null;}}
  var rq=indexedDB.open(__MP+'wk',1);rq.onupgradeneeded=function(){rq.result.createObjectStore('s');};
  rq.onerror=function(){go(null);};
  rq.onsuccess=function(){var g;try{g=rq.result.transaction('s','readonly').objectStore('s').get('hb');}catch(e){go(null);return;}g.onsuccess=function(){var r=g.result||null;try{rq.result.close();}catch(_){}go(r);};g.onerror=function(){go(null);};};
 }catch(_){}})();
 /* 2026-12-03 端末が眠っていた間（ふたを閉じた・画面を消した）を「画面が止まった」と数えない（イルカさんの Chromebook で 4348 秒・38 秒と出た）。
    眠っている間は performance.now() が進まず Date.now() だけ進む＝差が2秒より大きい、または10分より長い間は眠り（sleeps に入れて送らない）。眠りをまたいだ通信は遅い通信に数えない（SLEEP_AT） */
 /* 2026-12-07 夜 毎日の点検：先生画面の［印刷］（window.print()）は、印刷の窓を閉じるまで画面の糸が止まる＝「画面が◯秒止まった」「いま固まっている」が届いていた（12-07 の No.548〜574・579・580・698・699 の 29 件。411 秒は窓を開いたままの時間）。紙を組む時間と印刷の窓の時間が知らせで分けられなかった。
    beforeprint〜afterprint を覚え、止まりからその時間を引いて 8 秒より短ければ送らない。長ければ pr（印刷の窓のミリ秒）を入れて送る。糸には窓を開いている間だけ印を渡す */
 var __mhPrB=0,__mhPrA=0;try{window.addEventListener('beforeprint',function(){__mhPrB=Date.now();__mhPrA=0;try{if(WK)WK.postMessage({pr:1});}catch(_){}});window.addEventListener('afterprint',function(){__mhPrA=Date.now();try{if(WK)WK.postMessage({pr:0});}catch(_){}});}catch(_pr){}
 var SVN=0;var lastP=(window.performance&&performance.now)?performance.now():0;
 setInterval(function(){var now=Date.now(),gap=now-last;last=now;try{if(WK){var _ci=null,_ri=null;try{if(window._kbcGet_){var _g=_kbcGet_();_ci=_g.c;_ri=_g.r;}else{_ci=JSON.parse(localStorage.getItem(__MP+'hb_crumb')||'null');_ri=JSON.parse(localStorage.getItem(__MP+'hb_res')||'null');}}catch(_x){}var _sp=null;try{_sp=snap(document.visibilityState==='hidden');_sp.taps=_sp.taps.slice(-4);}catch(_y){}WK.postMessage({t:now,i:{scr:scr(),dom:document.getElementsByTagName('*').length,tap:taps.length?taps[taps.length-1]:null,hid:document.visibilityState==='hidden',crumb:_ci&&_ci.slice(-30),res:_ri&&_ri.slice(-3),snap:_sp},c:{url:(typeof GAS_URL!=='undefined'?GAS_URL:''),tok:(function(){try{return __mhTok()||'';}catch(e){return '';}})(),sid:sidNow(),nick:(function(){try{return __mhNick()||'';}catch(e){return '';}})(),v:__mhV(),ua:navigator.userAgent}});}}catch(_w){}var pn2=(window.performance&&performance.now)?performance.now():0,pgap=pn2-lastP;lastP=pn2;
  if(gap>3000&&(gap-pgap>2000||gap>600000)){SLEEP_AT=now;stalls.push({sleep:gap,at:new Date().toISOString()});if(stalls.length>5)stalls.shift();save(document.visibilityState==='hidden');return;}
  /* 2026-12-06 誤検知の直し：iPhone で画面を消した・別のアプリへ行った間（裏に回った印が届かないことがある）を「画面が258秒止まった」と送っていた（12-06 12:26 リスさん＝［解き直しへ］を押して紙で解いていた4分）。
     止まっていた間に見張りの糸が動いていたか（WT）を 0.4 秒後に見る。糸も止まっていた＝端末がページごと止めていた＝眠りとして数える（送らない） */
  if(gap>3000&&document.visibilityState==='visible'){(function(gap,now){var g0=now-gap;setTimeout(function(){try{
    if(WK){var alive=WT.filter(function(t){return t>g0+500&&t<now-500;}).length,need=Math.max(1,Math.min(5,Math.floor(gap/1000*0.4)));if(alive<need){SLEEP_AT=now;stalls.push({sleep:gap,wk:alive,at:new Date(now).toISOString()});if(stalls.length>5)stalls.shift();return;}}
    var _pd=0;if(__mhPrB&&__mhPrB>=g0-1500&&__mhPrB<=now){_pd=Math.max(0,Math.min(gap,(__mhPrA||now)-__mhPrB));if(gap-_pd<8000){stalls.push({print:_pd,gap:gap,at:new Date(now).toISOString()});if(stalls.length>5)stalls.shift();return;}}
    var o={gap:gap,scr:scr(),at:new Date(now).toISOString()};if(_pd)o.pr=_pd;stalls.push(o);if(stalls.length>5)stalls.shift();__mhPE({kind:'stall',gap:gap,scr:o.scr});if(gap>8000){var _so=snap(false);try{_so.fn=MK.fn||null;_so.step=MK.step||null;_so.net=netInfo();if(_pd)_so.pr=_pd;}catch(_m){}send('stall'+now,'画面が'+Math.round(gap/1000)+'秒止まった',_so);}}catch(_s){}},400);})(gap,now);}
  /* 2026-12-05s 裏に回っている間も1秒ごとに closed:false で書きかえていた＝Android（髙橋さん）で、QR を読みに裏へ回したページを端末が閉じると「止まったまま閉じられた」と送っていた。裏にいる間は closed の印のまま書く */
  if(!(++SVN%5))save(document.visibilityState==='hidden');},1000);   /* 2026-12-06 端末への書き込みは5秒に1回。糸（IndexedDB）には毎秒わたしている＝止まった時刻は糸の記録が正 */

 /* 2026-12-07 川上さん 14:47「知らせが届いても判別できないものは、判別できるように直して」：遅い通信の知らせだけで「生徒の画面はどう見えていたか・生徒が押して待っていたのか・端末の電波はどうだったか」を決められるようにする。
    ui＝返事待ちが5秒をこえた時点の画面（読み込み中の字・灰色の枠の数・見出し）。5秒をこえた通信のときだけ1回見る（ふだんの通信では何もしない） */
 function netInfo(){try{var c=navigator.connection||{};return {on:navigator.onLine?1:0,et:c.effectiveType||undefined,rtt:c.rtt!=null?c.rtt:undefined,dl:c.downlink!=null?c.downlink:undefined};}catch(_){return undefined;}}
 function vis1(el){try{return !!(el&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');}catch(_){return false;}}
 function uiNow(){try{var ld=[].slice.call(document.querySelectorAll('.loading')).filter(vis1),sk=[].slice.call(document.querySelectorAll('.skel')).filter(vis1);
  var hc=0;try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('kwt_hc2_')===0){hc=1;break;}}}catch(_h){}
  return {scr:scr(),ld:ld.length,ldt:ld.length?__mhTxt(ld[0],16):undefined,sk:sk.length,hc:hc,in:inHeadC(),vis:document.visibilityState};}catch(_){return undefined;}}
 /* ②④ call が出した通信（kyotsu/tsushin.js の ktGas_ に渡すところで1回だけ呼ぶ） */
 /* 2026-12-08 授業のあとの⑦：遅い通信の知らせに、サーバーの中で長かった段（上から6つ・0.3 秒以上）を入れる。サーバーは 5 秒以上かかった返事にいつも _perf を付ける（kwtGAS.gs の res）。前は debug のときだけで、しかも data._perf だけを見ていた */
 function pfTop(r){try{var P=(r&&r._perf)||(r&&r.data&&r.data._perf);if(!P||!P.steps)return undefined;var st=P.steps.filter(function(x){return x&&x[0]!=='合計'&&x[1]>=300;}).sort(function(x,y){return y[1]-x[1];}).slice(0,6);return st.length?st:undefined;}catch(e){return undefined;}}
 window._kwtNetWatch_=function(a,p,rq){if(!p||!p.then)return;var id=++pn,t0=Date.now();a=String(a||'');PEND[id]={a:a,t:t0};var pn0=0;for(var _k in PEND)pn0++;var lt0=LTAP?t0-LTAP:-1,UI5=null,NT0=null;var _tm=setTimeout(function(){try{if(PEND[id]){UI5=uiNow();NT0=netInfo();}}catch(_u){}},5000);
  var done=function(r,err){delete PEND[id];try{clearTimeout(_tm);}catch(_c){}var ms=Date.now()-t0;if(SLEEP_AT>t0){FIN.push(a+':'+ms+':sleep');if(FIN.length>8)FIN.shift();return;}FIN.push(a+':'+ms+':'+(err||(r&&r.ok===false)?'ng':'ok')+(r&&r._sv!=null?':sv'+r._sv:''));if(FIN.length>8)FIN.shift();var to=!!(r&&r.ok===false&&/時間|timeout|time out/i.test(String(r.error||'')));
   var nf=!!(r&&r.ok===false&&/通信|network|failed to fetch|load failed/i.test(String(r.error||'')));
   if(r&&r.ok===false&&!to&&!nf&&!/login|whoami|bug_report/.test(a)&&!/パスワード|already|すでに|期限|ログイン|権限|もう送りました|記録の置き場を切りかえています/i.test(String(r.error||''))&&!(r.data&&(r.data.already||r.data.denied))&&!r.same_send_running){   /* 2026-12-10 知らせ No.794・827・834：同じ送る番号の2本目を二重止めが正しく断った（same_send_running）＝記録は1本目で届いている。サーバーのエラーとして知らせない */   /* denied＝紙の QR の割り当てなし。サーバーが自分で詳しく書くので、ここでは送らない 2026-12-06 */   /* 2026-12-06「今日はもう送りました」（スタンプ・いいねの2回目）はまちがいではない＝知らせない */var ek='se:'+a+':'+String(r.error||'').slice(0,40);if(nKeys('se:')<10){var so=snap(false);so.act=a;so.error=String(r.error||'').slice(0,300);so.ms=ms;try{if(rq){var qq={};['code','part_id','material_id','mode','kind'].forEach(function(k){if(rq[k]!=null&&rq[k]!=='')qq[k]=String(rq[k]).slice(0,40);});so.req=qq;}}catch(_q){}   /* 2026-12-06 何を頼んで失敗したか（紙の番号・パートなど。トークンは入れない） */send(ek,'サーバーのエラー',so,500);}}   /* 2026-12-19 点検13回目 不具合2：GAS の「記録の置き場を切りかえています」は何も書いていない断り（call() が Supabase へ送り直す）なので、サーバーのエラーとして知らせない。12-19 に index.html の写しだけを直し、正のこのファイルに入れていなかったため 12-20 の組み込みで消えていた＝12-21 点検16回目 不具合1 で正に入れた */
   if(ms>15000||(r&&r._sv>5000)||to||err||nf)addDay(__MP+'slow_v1',{a:a,ms:ms,sv:(r&&r._sv!=null)?r._sv:undefined,lap:(r&&r.data&&(r.data._lap||r.data._t))||undefined,to:to||undefined,nf:nf||undefined,err:err?String(err).slice(0,80):undefined,at:new Date().toISOString().slice(11,19),scr:scr(),tap:(lt0>=0&&lt0<3000)?Math.round(lt0):undefined,pn:pn0,ui:UI5||undefined,ui2:uiNow(),net:NT0||netInfo(),pf:pfTop(r)});};
  p.then(function(r){done(r,null);},function(e){done(null,(e&&e.message)||e||'err');});};
 /* ⑥端末の保存領域がいっぱい（2026-12-03）：書けなかった名前と、いまの大きさ（字数）を1台1日1回。
    2026-12-09 20:34 川上さん「記録残らずに捨ててるのは絶対避けたい」：書けなかったら先に、読み直せる控え（ぐるぐるの教材一覧 kwt_ggm_・kwt_ggl_・前の kwt_ggu_・ホームの控え kwt_hc2_）を消して1回だけ書き直す。書けたら知らせない（下書き・送る列・紙の答えなど、どの書きこみにも効く） */
 try{var _si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){try{return _si.call(this,k,v);}catch(e){if(window.__qBusy)throw e;var fr=0;try{if(this===localStorage&&!/^kwt_(ggm_|ggl_|ggu_|hc2_)/.test(String(k))){var ks=[];for(var j=0;j<localStorage.length;j++){var kj=localStorage.key(j);if(kj&&/^kwt_(ggm_|ggl_|ggu_|hc2_)/.test(kj))ks.push(kj);}ks.forEach(function(x){localStorage.removeItem(x);});fr=ks.length;if(fr)return _si.call(this,k,v);}}catch(eR){e=eR;}window.__qBusy=1;try{if(!sent('quota')){var sz=0,n=0;for(var i=0;i<localStorage.length;i++){var kk=localStorage.key(i);n++;sz+=kk.length+String(localStorage.getItem(kk)||'').length;}var oq=snap(false);oq.key=String(k).slice(0,60);oq.len=String(v).length;oq.ls_chars=sz;oq.ls_keys=n;oq.freed=fr;oq.e=String(e&&e.name||e).slice(0,60);send('quota','端末の保存がいっぱいで書けなかった',oq,500);}}catch(_){}window.__qBusy=0;throw e;}};}catch(_){}
 /* ⑧送る列（kwt_sendq_v1）に書けなかった＝まだ届いていない学習記録が端末に残らない（2026-12-09 20:34 川上さん「記録残らずに捨ててるのは絶対避けたい」）。
    index.html の _sqPut_ が、読み直せる控えを消して書き直しても書けなかったときに呼ぶ。1台1日1回 */
 window.__mhSqFail=function(o){try{var oq=snap(false);if(o)for(var kk in o)oq[kk]=o[kk];send('sqfail','送る列に書けなかった（まだ届いていない学習記録が端末に残らない）',oq,500);}catch(_){}};
 /* ⑦まだ届いていない記録（未送信キュー kwt_sendq_v1）が1時間より古く残っている＝送り直しが失敗し続けている。開いたときに見て1台1日1回 */
 /* 2026-12-09 川上さん「Aア」：開いたあとの送り直し（index.html の _sqFlush_ が終わると window._sqTried_ を立てる）が1回終わってから見る。前は開いて20秒で見ていて、まだ送り直していない記録まで知らせていた（No.611・731・737・745・761＝どれも回0。611・737・745 はサーバーに届いていた）。5分たっても送り直しが終わらないときは、そのまま見る（tried:0） */
 var _sqN=0,_sqChk=function(){try{if(!window._sqTried_&&_sqN++<15){setTimeout(_sqChk,20000);return;}var q=JSON.parse((__MP==='kwt_'?localStorage.getItem('kwt_sendq_v1'):null)||'[]')||[];var old=q.filter(function(x){var t=(x&&x.at)||Date.parse((x&&x.body&&x.body.client_completed_at)||'');return t&&Date.now()-t>3600000;});   /* 2026-12-07 中身は x.body にある（前は x.action・x.client_completed_at を見ていて、この知らせは一度も出ていなかった） */
  if(old.length&&!sent('sq_old'))send('sq_old','まだ届いていない記録が残っている',{n:q.length,old:old.length,items:old.slice(0,10).map(function(x){var bd=(x&&x.body)||{};return [bd.action||'',bd.part_id||'',bd.client_completed_at||'',x.sid||'','回'+(x.nt||0),String(x.le||x.tries||'')].join('|');}),tried:window._sqTried_?1:0,scr:scr()},500);}catch(_){}};setTimeout(_sqChk,20000);
 /* ⑧開くのが遅い（「ブラウザの更新も重い」2026-12-02）：読み込みの終わりまで 8 秒より長いとき、かかった時間と端末の保存の大きさを1台1日1回 */
 window.addEventListener('load',function(){setTimeout(function(){try{var nt=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0])||null;var ms=nt?Math.round(nt.loadEventEnd||performance.now()):Math.round(performance.now());
  if(ms>8000&&!sent('slowload')){var sz=0,n=0;for(var i=0;i<localStorage.length;i++){var kk=localStorage.key(i);n++;sz+=kk.length+String(localStorage.getItem(kk)||'').length;}
   send('slowload','開くのが遅い（'+Math.round(ms/1000)+'秒）',{ms:ms,dom:nt?Math.round(nt.domContentLoadedEventEnd):null,resp:nt?Math.round(nt.responseEnd):null,ls_chars:sz,ls_keys:n,vw:innerWidth,scr:scr()},15000);}}catch(_){}},0);});
 /* ③エラー */
 function onErr(kind,msg,src,stack){var m=String(msg||'').slice(0,200);if(!m)return;if(/^ResizeObserver loop /.test(m))return;   /* 2026-12-28 No.2064：ブラウザの知らせで害は無い */
  var key='err:'+m.slice(0,60);if(sent(key)||nKeys('err:')>=10)return;var o=snap(false);o.kind=kind;o.msg=m;o.src=String(src||'').slice(0,120);o.stack=String(stack||'').slice(0,600);try{o.fn=MK.fn||null;o.step=MK.step||null;}catch(_){}send(key,'エラー',o,3000);}
 window.addEventListener('error',function(e){try{var t=e&&e.target;
   if(t&&t!==window&&(t.tagName==='IMG'||t.tagName==='AUDIO'||t.tagName==='SOURCE')){
     /* 2026-12-06 夜 知らせ No.529：ファイル名が空（ページの番地だけ）で、何が読めなかったかを記録だけで決められなかった。部品の種類（tg）・置き場所（el＝自分と親の id・class）・教材の段（part・idx・wid）を入れる。src が空のもの（src=''）は「読めなかったファイル」ではないので e:1 を付ける。読み込みの失敗のときだけ動く（ふだんの処理は増えない） */
     var _it={f:String(t.currentSrc||t.src||'').replace(/^https?:\/\/[^/]+\//,'').slice(0,120),scr:scr()};
     try{var _ga=t.getAttribute('src');_it.tg=String(t.tagName).toLowerCase();if(!_ga)_it.e=1;var _pp=t.parentNode,_nm=function(x){return x&&x.nodeType===1?((x.id?'#'+x.id:'')+(typeof x.className==='string'&&x.className?'.'+x.className.slice(0,30):'')):'';};_it.el=(_nm(t)+'<'+_nm(_pp)).slice(0,80);var _st=MK.step;if(_st){_it.part=String(_st.list||'').slice(0,40);_it.idx=_st.idx;_it.wid=String(_st.wid||'').slice(0,40);}}catch(_e){}
     try{_it.net=netInfo();}catch(_n){}addDay(__MP+'miss_v1',_it);return;}
   onErr('error',e&&e.message,(e&&e.filename||'')+':'+(e&&e.lineno||0)+':'+(e&&e.colno||0),e&&e.error&&e.error.stack);}catch(_){}},true);
 window.addEventListener('unhandledrejection',function(e){try{var r=e&&e.reason;onErr('reject',(r&&r.message)?r.message:String(r),'',r&&r.stack);}catch(_){}});
 /* ⑤音（kyotsu/oto.js の ktAudio_ が呼ぶ） */
 window.ktAudioErr_=function(src){if(!src)return;var _it={f:String(src).replace(/^https?:\/\/[^/]+\//,'').slice(0,120),au:1,scr:scr()};try{var _st=MK.step;if(_st){_it.part=String(_st.list||'').slice(0,40);_it.idx=_st.idx;_it.wid=String(_st.wid||'').slice(0,40);}}catch(_e){}addDay(__MP+'miss_v1',_it);};
})();
