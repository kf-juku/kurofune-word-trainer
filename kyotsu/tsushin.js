/* サーバー（GAS）を呼ぶ部品と、問題データ（json）を読む部品（全部の画面で1つ）。2026-12-01 共通部品化 3-a（質問BA ア）。
   ktGas_(GAS の場所, 送る中身, 決まり)：送る・受ける・返事の形を確かめる・やり直す、をここだけでやる。
   画面ごとの call は「合言葉（token）を付ける」と「その画面の決まり（下の o）」だけを持つ。
   o.timeoutMs   この時間で打ち切る（無ければ打ち切らない）
   o.retryBad(b) 返事の形がおかしい（JSON でない・doGet の返事）とき、やり直してよいか（3回まで・600ms×回数あけて）
   o.retryNet(b) 通信が切れたとき（時間切れはのぞく）、やり直してよいか
   o.badMsg(b,回) / o.netMsg(b,時間切れか)  やり直さない・やり直しが尽きたときの返事（無ければ {ok:false,error:'通信に失敗しました'}）
   o.netThrow    通信が切れたら、呼び出し元の catch に渡す（リアルタイムモード）
   o.onRec(action,d) 返事の記録（生徒アプリの _netRec）  o.onOk(b,d) ふつうの返事のときに呼ぶ（先生画面の No. の表など）
   2回目からのやり直しには、send_id を持つ呼び出しだけ resend:true を付ける（サーバーで二重に入れない印・2026-09-02）。
   ktBeacon_(GAS の場所, 送る中身)：ページを閉じるときに送る（navigator.sendBeacon・text/plain）。送れたら true。
   ktJson_(道, 版)：同じ場所の json は {cache:'no-cache'} で読み、読めなければ Error を投げる。覚えておく（memo）のは呼び出し元。
   混んでいるとき（2026-12-09 18:49 川上さん「Aア」・詰まりをそれ以上悪くしないための最後の手。詰まりの解消ではない）：
   o.busyRead(b)  読むだけの通信か。混んでいる間は送らずに待たせ、混んでいる時間が終わったら1回だけ送る（同じ中身は1本にまとめる）
   o.sameKey(b)   同じ中身とみなす印（無ければ null）。同じ印の通信が送っている途中なら、もう1本出さずに同じ返事を返す（連打・二重の提出）
   o.onBusy(b)    混んでいて待たせたときに呼ぶ（画面に「混んでいます」を出す）
   混んでいる＝どれかの通信が o.busyMs（無ければ 34 秒＝生徒アプリの打ち切り 35 秒の手前）をこえた。わけ：_lock_log（12-05〜12-09・8 秒以上の通信 2,557 本）で、ふつうの時間の 90% が 14〜28 秒・混んだ時間（12-09 18 時）は真ん中 102 秒・90% 287 秒。
   混んだら、待つ時間（30 秒→60 秒→120 秒まで・端末ごとに ±30% ずらす）のあとに軽い通信（o.probeBody・無ければ ping）を1本だけ送り、o.probeOkMs（無ければ 6 秒）より速く返れば戻ったとみなす（12-09 18:43 の ping は 1.8〜3.9 秒）。
   戻ったら、待たせていた読みを 0〜3 秒ずらして送る。学習の記録を送る通信は待たせない
   o.waitMaxMs    （2026-12-09 23:40 川上さん「推奨で」＝案1）読むだけの通信（o.busyRead）が、時間切れ・通信が切れた・返事の形がおかしい・サーバーが混んで断った
                  （ktTransient_）で終わったとき、失敗を返さずに「混んでいる」に入り、戻ったら読み直す。最初に送ってからこの時間をこえたら失敗を返す（無ければ今までどおりすぐ返す）。
                  目的＝教材が開けない・ホームで選べない を起こさない（川上さん 12-09 22:13・23:28）。すぐ送り直すと同じ秒に送り直しが集まって詰まりを大きくする（12-09 18:29 の実行数）ので、ping で戻ったのを確かめてから送る
   o.noWait(b)    混んでいる間も待たせずにすぐ送り、失敗したら読み直しを待たずにすぐ返す通信（2026-12-22 23:13 川上さん「Lア」）。ログインに使う。わけ：12-22 18:55 共用の iPad で、前の通信の時間切れのあとログインが送られないまま 63 秒止まり、画面を開き直した（田渕和さん）
   ktBusyInfo_()  混み待ちの今（見張りの知らせに入れる）：on・sec＝混み待ちに入ってからの秒・ping＝最後の ping のミリ秒（-1＝返らない）・hold＝送らずに待たせている通信（名前:秒）
直したら KWT 直下で python3 ジョブス用/道具/共通部品化/gyo_kumikomu.py kumikomu（印 KT-TS）。 */
function ktSleep_(ms){return new Promise(function(r){setTimeout(r,ms);});}
function ktGasBad_(d){if(!d||typeof d!=='object')return true;return !!(d.ok===true&&d.data&&typeof d.data==='object'&&d.data.method==='GET'&&d.data.service);}
var KT_BUSY_={on:false,wait:0,wt:[],fly:{},probing:false,at:0,ping:0,hold:{},hn:0};
function ktHold_(b){var i=++KT_BUSY_.hn;KT_BUSY_.hold[i]={a:String((b&&b.action)||''),t:Date.now()};return function(){delete KT_BUSY_.hold[i];};}
function ktBusyInfo_(){var n=Date.now(),h=[];for(var k in KT_BUSY_.hold){if(h.length<10)h.push(KT_BUSY_.hold[k].a+':'+Math.round((n-KT_BUSY_.hold[k].t)/1000));}if(!KT_BUSY_.on&&!h.length)return undefined;return {on:KT_BUSY_.on?1:0,sec:KT_BUSY_.at?Math.round((n-KT_BUSY_.at)/1000):0,ping:KT_BUSY_.ping,hold:h};}
function ktBusyNow_(){return KT_BUSY_.on;}
function ktBusyWait_(){return KT_BUSY_.on?new Promise(function(r){KT_BUSY_.wt.push(r);}):Promise.resolve();}
function ktBusyOff_(){KT_BUSY_.on=false;KT_BUSY_.wait=0;var w=KT_BUSY_.wt;KT_BUSY_.wt=[];w.forEach(function(r){setTimeout(r,Math.floor(Math.random()*3000));});}   /* 待たせていた分は 0〜3 秒ずらして送る（一斉に出さない） */
function ktBusyProbe_(url,o){
  if(KT_BUSY_.probing)return;KT_BUSY_.probing=true;
  KT_BUSY_.wait=Math.min(KT_BUSY_.wait?KT_BUSY_.wait*2:30000,120000);
  var w=Math.round(KT_BUSY_.wait*(0.7+Math.random()*0.6));
  setTimeout(function(){
    var t0=Date.now();
    ktGasRaw_(url,o.probeBody||{action:'ping'},{timeoutMs:o.probeOkMs||6000},1).then(function(d){
      KT_BUSY_.probing=false;KT_BUSY_.ping=(d&&d.ok)?Date.now()-t0:-1;
      if(d&&d.ok&&Date.now()-t0<(o.probeOkMs||6000))ktBusyOff_();else ktBusyProbe_(url,o);
    },function(){KT_BUSY_.probing=false;KT_BUSY_.ping=-1;ktBusyProbe_(url,o);});
  },w);
}
var KT_TR_RE_=/^(timeout|network|bad_reply)$|通信に失敗|locked|timed out|Service|too many|同時に/i;
function ktTransient_(d){return !!(d&&d.ok===false&&(d._kt_tr||KT_TR_RE_.test(String(d.error||''))));}
function ktBusyOn_(url,o){if(KT_BUSY_.on)return;KT_BUSY_.on=true;KT_BUSY_.at=Date.now();KT_BUSY_.ping=0;KT_BUSY_.wait=0;ktBusyProbe_(url,o);}
function ktGas_(url,b,o,_try){
  o=o||{};_try=_try||1;
  if(_try===1&&(o.sameKey||o.busyRead)){
    var key=null;try{key=o.sameKey?o.sameKey(b):null;}catch(e){key=null;}
    if(key&&KT_BUSY_.fly[key])return KT_BUSY_.fly[key];
    var rd=false;try{rd=!!(o.busyRead&&o.busyRead(b))&&!(o.noWait&&o.noWait(b));}catch(e){rd=false;}
    var lim=o.busyMs||34000;
    var send=function(){
      var t0=Date.now();
      return ktGasRaw_(url,b,o,1).then(function(d){if(Date.now()-t0>=lim)ktBusyOn_(url,o);return d;},
        function(e){if(Date.now()-t0>=lim)ktBusyOn_(url,o);throw e;});
    };
    var maxW=(rd&&o.waitMaxMs)||0,t00=Date.now();
    var att=function(){return send().then(function(d){
      if(maxW&&ktTransient_(d)&&Date.now()-t00<maxW){ktBusyOn_(url,o);try{if(o.onBusy)o.onBusy(b);}catch(e){}var rl=ktHold_(b);return Promise.race([ktBusyWait_(),ktSleep_(Math.max(0,maxW-(Date.now()-t00)))]).then(function(){rl();return att();});}   /* 戻らないまま waitMaxMs をこえたら、もう1回だけ送って、その答えを返す（通信が切れたままでも、くるくるを終わらせる） */
      return d;});};
    var p;
    if(rd&&KT_BUSY_.on){try{if(o.onBusy)o.onBusy(b);}catch(e){}var rl0=ktHold_(b);p=ktBusyWait_().then(function(){rl0();return att();});}else p=att();
    if(key){KT_BUSY_.fly[key]=p;var cl=function(){if(KT_BUSY_.fly[key]===p)delete KT_BUSY_.fly[key];};p.then(cl,cl);}
    return p;
  }
  return ktGasRaw_(url,b,o,_try);
}
function ktGasRaw_(url,b,o,_try){
  o=o||{};_try=_try||1;
  if(_try>1&&b.send_id)b.resend=true;
  var ac=null,tid=null,timedOut=false;
  if(o.timeoutMs){try{if(window.AbortController){ac=new AbortController();tid=setTimeout(function(){timedOut=true;try{ac.abort();}catch(e){}},o.timeoutMs);}}catch(e){ac=null;}}
  var opt={method:'POST',body:JSON.stringify(b)};if(ac)opt.signal=ac.signal;
  var clr=function(){if(tid){clearTimeout(tid);tid=null;}};
  var rec=function(d){try{if(o.onRec)o.onRec(b.action,d);}catch(e){}};
  var again=function(){return ktSleep_(600*_try).then(function(){return ktGasRaw_(url,b,o,_try+1);});};
  return fetch(url,opt).then(function(r){
    return r.text().then(function(t){var d=null;try{d=JSON.parse(t);}catch(e){d=null;}return d;},function(e){if(timedOut)throw e;return null;});
  }).then(function(d){
    clr();
    if(ktGasBad_(d)){
      rec({ok:false,error:'bad_reply'});
      if(o.retryBad&&o.retryBad(b)&&_try<3)return again();
      return o.badMsg?o.badMsg(b,_try):{ok:false,error:'通信に失敗しました',_kt_tr:1};
    }
    try{if(o.onOk)o.onOk(b,d);}catch(e){}
    rec(d);return d;
  },function(e){
    clr();
    if(!timedOut&&o.retryNet&&o.retryNet(b)&&_try<3)return again();
    rec({ok:false,error:(timedOut?'timeout':'network')});
    if(o.netThrow)throw e;
    return o.netMsg?o.netMsg(b,timedOut):{ok:false,error:'通信に失敗しました',_kt_tr:1};
  });
}
function ktBeacon_(url,body){try{return !!navigator.sendBeacon(url,new Blob([typeof body==='string'?body:JSON.stringify(body)],{type:'text/plain;charset=UTF-8'}));}catch(e){return false;}}
function ktJson_(path,v){return fetch(path+(v?((path.indexOf('?')<0?'?':'&')+'v='+encodeURIComponent(v)):''),{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(path+' '+r.status);return r.json();});}
/* 2026-12-13 引っ越し 段B-4 の1歩目（設計 §49・川上さん 20:12「ア」）：Supabase の入口（rpc）を呼ぶ。ここは送って受けるだけ（決まりは呼ぶ側）。
   ktSb_(Supabase の場所, 公開用のキー, 入口の名前, 送る中身, 打ち切る ms) → {st: 返事の番号（0＝通信が切れた・時間切れ）, d: 返事の中身（JSON でなければ null）}。落ちても投げない */
function ktSb_(url,key,fn,arg,timeoutMs){
  var ac=null,tid=null;
  try{if(timeoutMs&&window.AbortController){ac=new AbortController();tid=setTimeout(function(){try{ac.abort();}catch(e){}},timeoutMs);}}catch(e){ac=null;}
  var opt={method:'POST',cache:'no-store',headers:{'apikey':key,'Content-Type':'application/json'},body:JSON.stringify(arg)};if(ac)opt.signal=ac.signal;
  var clr=function(){if(tid){clearTimeout(tid);tid=null;}};
  var ng=function(){clr();return {st:0,d:null};};
  try{
    return fetch(url+'/rest/v1/rpc/'+fn,opt).then(function(r){
      return r.text().then(function(t){clr();var d=null;try{d=JSON.parse(t);}catch(e){d=null;}return {st:r.status,d:d};},ng);
    },ng);
  }catch(e){return Promise.resolve(ng());}
}
try{if(typeof window!=='undefined'){window.ktBusyNow_=ktBusyNow_;window.ktBusyInfo_=ktBusyInfo_;window.ktGas_=ktGas_;window.ktJson_=ktJson_;window.ktBeacon_=ktBeacon_;window.ktSb_=ktSb_;}}catch(e){}
