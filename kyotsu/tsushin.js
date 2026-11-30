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
   ★直すのはこのファイルだけ。直したら KWT 直下で python3 ジョブス用/道具/共通部品化/gyo_kumikomu.py kumikomu（印 KT-TS）。 */
function ktSleep_(ms){return new Promise(function(r){setTimeout(r,ms);});}
function ktGasBad_(d){if(!d||typeof d!=='object')return true;return !!(d.ok===true&&d.data&&typeof d.data==='object'&&d.data.method==='GET'&&d.data.service);}
function ktGas_(url,b,o,_try){
  o=o||{};_try=_try||1;
  if(_try>1&&b.send_id)b.resend=true;
  var ac=null,tid=null,timedOut=false;
  if(o.timeoutMs){try{if(window.AbortController){ac=new AbortController();tid=setTimeout(function(){timedOut=true;try{ac.abort();}catch(e){}},o.timeoutMs);}}catch(e){ac=null;}}
  var opt={method:'POST',body:JSON.stringify(b)};if(ac)opt.signal=ac.signal;
  var clr=function(){if(tid){clearTimeout(tid);tid=null;}};
  var rec=function(d){try{if(o.onRec)o.onRec(b.action,d);}catch(e){}};
  var again=function(){return ktSleep_(600*_try).then(function(){return ktGas_(url,b,o,_try+1);});};
  return fetch(url,opt).then(function(r){
    return r.text().then(function(t){var d=null;try{d=JSON.parse(t);}catch(e){d=null;}return d;},function(e){if(timedOut)throw e;return null;});
  }).then(function(d){
    clr();
    if(ktGasBad_(d)){
      rec({ok:false,error:'bad_reply'});
      if(o.retryBad&&o.retryBad(b)&&_try<3)return again();
      return o.badMsg?o.badMsg(b,_try):{ok:false,error:'通信に失敗しました'};
    }
    try{if(o.onOk)o.onOk(b,d);}catch(e){}
    rec(d);return d;
  },function(e){
    clr();
    if(!timedOut&&o.retryNet&&o.retryNet(b)&&_try<3)return again();
    rec({ok:false,error:(timedOut?'timeout':'network')});
    if(o.netThrow)throw e;
    return o.netMsg?o.netMsg(b,timedOut):{ok:false,error:'通信に失敗しました'};
  });
}
function ktBeacon_(url,body){try{return !!navigator.sendBeacon(url,new Blob([typeof body==='string'?body:JSON.stringify(body)],{type:'text/plain;charset=UTF-8'}));}catch(e){return false;}}
function ktJson_(path,v){return fetch(path+(v?((path.indexOf('?')<0?'?':'&')+'v='+encodeURIComponent(v)):''),{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(path+' '+r.status);return r.json();});}
try{if(typeof window!=='undefined'){window.ktGas_=ktGas_;window.ktJson_=ktJson_;window.ktBeacon_=ktBeacon_;}}catch(e){}
