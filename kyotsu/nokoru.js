/* kyotsu/nokoru.js：下へ進んでも、教材名・進み具合を画面の上に残す（2026-12-23 20:35 川上さん「ア　今後起きないように原則ルールもふくめて対策して」）。
   正＝このファイル → gyo_kumikomu.py が印 KT-NKR の間に入れる（index.html・student.html）。手で直すのはここだけ。決まり＝仕様書\KWT_生徒アプリ.md「★解く画面で下へ進んだとき…」。
   前は「残す」作りが3つ別々にあった：単元別など（index.html の _miniSync_）・単語（tango_app.js が #ws-band へ移す）・ぐるぐるとテスト（toku_app.js の __pin）。12-22 の直しが単語だけに入り、ほかが残ったままになった。
   形は2つ（どちらもここだけで作る）：
   ・全画面の窓（#ws-ov）の中：教材名はヘッダー（#ws-ttl）。帯は tome(要素) で、進む所（#ws-host）の上に止める。使う所＝toku_app.js・tango_app.js
   ・ページごと進む画面（scr-practice＝毎日学習・単元別・英検・確認テスト）：帯が上に隠れたら、教材名と進みの細い帯を出す。hoso({t:教材とパート, n:今の段の HTML, v:0〜1})
   mieru()＝いまの画面で教材名と進み具合が見えているか {na,ba,doko}。push の前の点検（gamen_tenken.py）が全部の画面で呼ぶ */
(function(){
 if(window.ktNokoru)return;
 function $(id){return document.getElementById(id);}
 var CSS='.kt-nkr{position:sticky!important;top:-12px;z-index:7;background:var(--nkr-bg,var(--bg));margin:-12px -12px 8px;padding:5px 12px;border-bottom:1px solid var(--line)}'
  +'.phone>.kt-nkr{--nkr-bg:var(--tk-surface);margin:-4px -16px 8px;padding:5px 16px}'
  +'.sbw.kt-nkr>.ghs.gtt{flex:none;margin:0}.prog.kt-nkr>.tag{display:none}'
  +'@media (max-width:599px){.kt-nkr .ghs.gtt .ttime{font-size:13px;padding:0 5px}.sbw.kt-nkr .sb-s.c,.kt-nkr .sbw .sb-s.c{flex:none;font-size:13px}.sbw.kt-nkr .sb-s.c .sb-n,.kt-nkr .sbw .sb-s.c .sb-n{white-space:nowrap}}';
 var PAGE='.minibar{position:fixed;left:50%;top:0;width:100%;max-width:430px;z-index:40;transform:translate(-50%,-110%);transition:transform .18s ease;background:var(--glass);backdrop-filter:saturate(160%) blur(14px);-webkit-backdrop-filter:saturate(160%) blur(14px);border-bottom:1px solid var(--line);padding:7px 16px 9px;pointer-events:none;}'
  +'.minibar.on{transform:translate(-50%,0);}.minibar .mb-r{display:flex;align-items:center;gap:10px;line-height:1.35;}.minibar .mb-n{flex:0 0 auto;font-size:13px;font-weight:800;color:var(--ink);}.minibar .mb-n b{color:var(--accent);}'
  +'.minibar .mb-t{flex:1;min-width:0;font-size:12px;font-weight:700;color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.minibar .mb-p{position:absolute;left:0;right:0;bottom:0;height:3px;background:var(--ring-track);}.minibar .mb-p i{display:block;height:100%;background:var(--accent);transition:width .25s ease;}'
  +'@media print{.minibar{display:none}}';
 try{var st=document.createElement('style');st.setAttribute('data-kt','nokoru');st.textContent=PAGE+CSS;document.head.appendChild(st);}catch(e){}
 function host(n){while(n){if(n.id==='ws-host')return n;n=n.parentNode||n.host;}return null;}
 var M={t:'',n:'',v:0};
 /* 帯の下の端が画面の上に隠れたら、細い帯を出す */
 function sync(){var el=$('mini-bar');if(!el)return;
  var pr=$('scr-practice'),act=!!(pr&&pr.classList.contains('active')),d=$('d1q'),nb=$('now-bar'),an=(d&&d.innerHTML)?d:((nb&&nb.style.display!=='none')?nb:null);
  var on=act&&!!an&&an.getBoundingClientRect().bottom<0&&!!(M.n||M.t);
  if(on){var q=document.createElement('i');q.textContent=M.t;
   var h='<div class="mb-r">'+(M.n?'<span class="mb-n">'+M.n+'</span>':'')+'<span class="mb-t">'+q.innerHTML+'</span></div><div class="mb-p"><i style="width:'+Math.round(Math.max(0,Math.min(1,M.v))*100)+'%"></i></div>';
   if(el._h!==h){el.innerHTML=h;el._h=h;}}
  el.classList.toggle('on',on);}
 window.addEventListener('scroll',function(){try{sync();}catch(e){}},{passive:true});
 function deep(r,sel){var a=r.querySelector(sel);if(a)return a;var L=r.querySelectorAll('*');for(var i=0;i<L.length;i++)if(L[i].shadowRoot){a=deep(L[i].shadowRoot,sel);if(a)return a;}return null;}
 function seen(e,top){if(!e)return false;var r=e.getBoundingClientRect();return r.height>0&&r.bottom>(top||0)+4&&r.top<innerHeight-4;}
 window.ktNokoru={css:CSS,host:host,
  /* 帯を上に止める。#ws-host の中でだけ効く（試す画面・先生のプレビューでは何もしない）。止めたら true */
  tome:function(el){if(!el||!host(el))return false;el.classList.add('kt-nkr');return true;},
  /* ヘッダーの2行目に、教材名のあとへパート・回の名前を足す（同じ教材で回が変わっても重ねない） */
  dai:function(L){var el=$('ws-ttl');if(!el)return;if(el.textContent!==el.__f)el.__b=el.textContent;
   var f=el.__b;(L||[]).forEach(function(x){x=String(x||'').replace(/<[^>]*>/g,'').trim();if(!x||f.indexOf(x)>=0)return;f=x.indexOf(f)>=0?x:f+'　'+x;});
   if(el.textContent!==f)el.textContent=f;el.__f=el.textContent;},
  /* 問題に使える場所の上の端（ヘッダーと止めた帯の下） */
  ue:function(P){var h=P&&host(P),x=P&&P.querySelector(':scope>.kt-nkr');return (h?h.getBoundingClientRect().top:78)+(x?x.offsetHeight:0);},
  hoso:function(o){for(var k in o)M[k]=o[k];},sync:sync,
  mieru:function(){var ov=$('ws-ov'),on=ov&&ov.classList.contains('on');
   if(on){var h=$('ws-host'),t=$('ws-ttl'),b=deep(h,'.kt-nkr');return {na:!!(t&&t.textContent.trim())&&seen(t),ba:!!b&&seen(b,h.getBoundingClientRect().top),t:t?t.textContent:'',doko:'ws-ov'};}
   var pr=$('scr-practice');if(pr&&pr.classList.contains('active')){sync();var mb=$('mini-bar'),m=mb.classList.contains('on'),nb=$('now-bar'),d=$('d1q');
    return {na:m?!!M.t:seen(nb),ba:m?!!(M.n||M.v):seen(d&&d.innerHTML?d:nb),t:M.t,doko:'scr-practice'};}
   return {na:null,ba:null,doko:''};}};
})();
