/* kyotsu/ban_mihari.js：開いたままの古いページを見つけて「新しい版があります［読み直す］」を出す。自動では読み直さない（先生が押す）。
   入れる先＝teacher.html・realtime.html（印 KT-BM・道具 gyo_kumikomu.py）。
   根拠：川上さん 2026-12-14 22:53「Qイ」（毎日の不具合点検9回目の No.1285・1286＝開いたままの古い先生画面のエラー）。
   見方：このページを読んだときの中身の大きさ（performance の decodedBodySize）と、サーバーの今のファイルの大きさ（HEAD の ETag の後ろ＝GitHub Pages では中身のバイト数）をくらべ、ちがうときだけ出す。
     Last-Modified は使わない（GitHub Pages では、ほかのファイルだけを push しても全部のファイルの日時が変わるため・2026-12-14 23:3x に本番で確かめた）。
     大きさが同じ直し（1字の入れかえなど）は見つけられない＝出ないだけで、害はない。
   見に行く時＝タブに戻ったとき・タブが見えているあいだ1分ごとに調べて、前に見てから10分たっていれば HEAD を1回。
   ほかの所からも出せる：window.ktBan.furui('字')（例：ぐるぐるの窓で部品が無いとき）。 */
(function(){
  if(window.ktBan)return;
  var MIN=10*60000,last=0,busy=false,shown=false,mine=0;
  try{var nv=performance.getEntriesByType('navigation')[0];mine=(nv&&nv.decodedBodySize)||0;}catch(e){}
  function on(){return location.protocol==='http:'||location.protocol==='https:';}
  function sizeOf(et){var m=/-([0-9a-f]+)"?\s*$/i.exec(String(et||''));return m?parseInt(m[1],16):0;}
  function show(msg){
    if(shown)return;shown=true;
    var d=document.createElement('div');d.id='kt-ban';d.setAttribute('role','status');
    d.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483000;background:#1e3a8a;color:#fff;border-radius:10px;padding:10px 12px 10px 16px;box-shadow:0 6px 20px rgba(0,0,0,.25);font-size:14px;line-height:1.5;display:flex;align-items:center;gap:12px;max-width:92vw;';
    var t=document.createElement('span');t.textContent=msg||'新しい版があります';
    var b=document.createElement('button');b.type='button';b.textContent='読み直す';
    b.style.cssText='flex:none;background:#fff;color:#1e3a8a;border:0;border-radius:8px;padding:6px 14px;font-size:14px;font-weight:700;cursor:pointer;';
    b.onclick=function(){b.disabled=true;b.textContent='読み直しています…';var go=function(){try{location.reload();}catch(e){}};fetch(location.pathname,{cache:'reload'}).then(go,go);};
    d.appendChild(t);d.appendChild(b);(document.body||document.documentElement).appendChild(d);
  }
  function look(force){
    if(!on()||busy||shown||!mine)return;
    if(navigator.onLine===false)return;
    if(!force&&Date.now()-last<MIN)return;
    busy=true;
    fetch(location.pathname,{method:'HEAD',cache:'no-store'}).then(function(r){
      busy=false;last=Date.now();
      var sv=sizeOf(r.headers.get('etag'));
      if(sv&&sv!==mine)show('');
    },function(){busy=false;last=Date.now();});
  }
  last=Date.now();   /* 開いた直後は見ない（読んだばかり） */
  document.addEventListener('visibilitychange',function(){if(!document.hidden)look(false);});
  setInterval(function(){if(!document.hidden)look(false);},60000);
  window.ktBan={furui:show,look:function(){look(true);}};
})();
