/* kyotsu/kakikomi.js：解く画面と解説に書くペン（2026-12-26〜27 川上さん。見本の OK＝12-27 07:33「書くのツールもよさそうです。実装して」）。生徒アプリだけが読む（index.html の _kpLoad_）。直す所はこの1つ
   ・解く画面＝［書く］の黒いボタン／解説＝小さい丸いボタン。はじめの色は青。書いた線は保存しない（送らない・端末にも残さない）
   ・線は「どの問題か」の名前（ctx の k）で持ち、その問題の入れ物（e）の左上からの位置で置く＝次の問題では出ない・戻ると出る
   ・図（.imgq-fig）と、中だけ動く箱（長文など）に書いた線は、その図・箱の中身につける＝図を指で大きくしても、長文を送っても、線が一緒に動く（枠の外は切る）
   ・出さない所＝発音・なぞる・見ないで書く・作図・回せる立体（指でかくこと自体が答えの画面）・始める前の画面・ほかの窓が開いている間
   ・書いている間も1問ごとの制限時間は止めない（質問DP〜DR ア）。画面の向きを変えて幅が変わったら、文の折り返しが変わるので線を隠す（元の向きに戻すと出る） */
(function(){
if(window.__kp)return;
var IC={pen:'<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4M13.5 6.5l4 4"/>',er:'<path d="M19 20H8.5l-4.2-4.3a1 1 0 0 1 0-1.4l10-10a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4L11.5 20M18 13.3 11.7 7"/>',un:'<path d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3"/>',de:'<path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'};
var ic=function(k){return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>';};
var st=document.createElement('style');st.textContent='#kpR{--b:#005aff;--r:#ff4b00;--k:#16181d}[data-theme=dark] #kpR{--b:#6ea8ff;--r:#ff7a45;--k:#fff}[data-theme=dark] .kp-b{box-shadow:0 0 0 1.5px #6b7690}[data-theme=dark] .kp-b.sm{background:#1b2130;color:#fff;border-color:#59627a}#kpR *{box-sizing:border-box}'
+'.kp-wr{position:fixed;left:0;right:0;bottom:0;top:0;overflow:hidden;pointer-events:none;z-index:105}.kp-ov{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}.kp-ov path{fill:none;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}.on>.kp-wr>.kp-ov{pointer-events:auto;touch-action:none;cursor:crosshair}.zm>.kp-ui{position:fixed;left:0;top:0;transform-origin:0 0;pointer-events:none;z-index:107}.zm>.kp-ui>.kp-b,.zm>.kp-ui>.kp-t{pointer-events:auto}.zm>.kp-ui>.kp-b{right:14px}.zm.on>.kp-wr>.kp-ov{touch-action:pinch-zoom}'
+'.kp-tp{position:fixed;left:0;right:0;top:0;height:0;pointer-events:none;z-index:105}.on>.kp-tp:not(.no){pointer-events:auto;touch-action:none}.kp-fr{position:fixed;inset:0;border:4px solid #ff4b00;pointer-events:none;z-index:106;display:none}.on .kp-fr{display:block}'
+'.kp-b{position:fixed;right:max(12px,calc(50vw - 470px));bottom:calc(14px + env(safe-area-inset-bottom));z-index:107;display:none;align-items:center;justify-content:center;gap:5px;height:46px;padding:0 17px 0 13px;border-radius:23px;border:0;background:#16181d;color:#fff;font-family:inherit;font-weight:700;line-height:1;font-size:16px;box-shadow:0 3px 12px rgba(0,0,0,.28);cursor:pointer;touch-action:manipulation}.kp-b.see{display:flex}.kp-b.sm{width:38px;height:38px;padding:0;border:1px solid #c3ccd8;background:rgba(255,255,255,.92);color:#16181d}.kp-b.sm span{display:none}.kp-b.sm svg{width:19px;height:19px}.on .kp-b{display:none}'
+'.kp-t{position:fixed;left:0;right:0;bottom:0;z-index:107;display:none;align-items:center;justify-content:center;gap:4px;padding:6px 6px calc(6px + env(safe-area-inset-bottom));background:#16181d;color:#fff;box-shadow:0 -2px 14px rgba(0,0,0,.25)}.on .kp-t{display:flex}'
+'.kp-t button{flex:none;width:46px;height:50px;border:2px solid transparent;border-radius:12px;background:none;color:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-family:inherit;font-weight:700;line-height:1;font-size:11px;padding:0;white-space:nowrap;cursor:pointer;touch-action:manipulation}.kp-t button.c{border-color:#fff;background:#3a3f4a}.kp-t button:disabled{opacity:.35}.kp-t i{width:22px;height:22px;border-radius:50%;border:2px solid #fff}.kp-t .end{width:auto;padding:0 12px;background:#fff;color:#16181d;font-size:14px;margin-left:2px}'
+'@media(max-width:400px){.kp-t{gap:1px;padding-left:5px;padding-right:5px}.kp-t button{width:41px}.kp-t .end{padding:0 8px;font-size:13px}}'
+'.kp-tip{max-width:96%;text-align:center;position:fixed;left:50%;transform:translateX(-50%);bottom:86px;z-index:107;background:#16181d;color:#fff;border-radius:10px;padding:9px 14px;font-family:inherit;font-weight:700;line-height:1.4;font-size:14px;opacity:0;transition:opacity .3s;pointer-events:none;width:max-content}.kp-tip.s{opacity:.95}';
document.head.appendChild(st);
var R=document.createElement('div');R.id='kpR';R.innerHTML='<div class="kp-tp"></div><div class="kp-wr"><svg class="kp-ov" xmlns="http://www.w3.org/2000/svg"></svg></div><div class="kp-ui"><div class="kp-fr"></div><button type="button" class="kp-b" aria-label="書く">'+ic('pen')+'<span>書く</span></button><div class="kp-t">'+[['b','青'],['r','赤'],['k','黒']].map(function(c){return '<button type="button" data-c="'+c[0]+'"><i style="background:var(--'+c[0]+')"></i>'+c[1]+'</button>';}).join('')+'<button type="button" data-k="er">'+ic('er')+'消す</button><button type="button" data-k="un">'+ic('un')+'戻す</button><button type="button" data-k="de">'+ic('de')+'全消し</button><button type="button" class="end" data-k="ok">終わる</button></div><div class="kp-tip"></div>'+'</div>';
document.body.appendChild(R);
/* 2本の指で画面を大きくしているときも、［書く］と道具の帯を、いま見えている所の下に、同じ大きさで出す（2026-12-28 17:55 川上さん「拡大すると書くマークも画面外へ消える。図を大きくしてそこに書きたいでしょ」）。
   大きくしている間に書くときは、1本の指＝書く・2本の指＝Safari の動かす・拡大（.zm の touch-action:pinch-zoom）。大きくしていないときは今までどおり */
var VV=window.visualViewport,ZM=false;function fit(){if(!VV)return;var z=VV.scale>1.02,u=R.querySelector('.kp-ui');if(z!==ZM){ZM=z;R.classList.toggle('zm',z);if(!z)u.style.cssText='';}if(!z)return;u.style.width=(VV.width*VV.scale)+'px';u.style.height=(VV.height*VV.scale)+'px';u.style.transform='translate('+VV.offsetLeft+'px,'+VV.offsetTop+'px) scale('+1/VV.scale+')';}
if(VV)['resize','scroll'].forEach(function(n){VV.addEventListener(n,fit);});
var q=function(s){return R.querySelector(s);},ov=q('.kp-ov'),wr=q('.kp-wr'),tp=q('.kp-tp'),wy=0,B=q('.kp-b'),T=q('.kp-t'),P=q('.kp-tip'),NS='http://www.w3.org/2000/svg';
var S=[],U=[],col='b',er=false,cur=null,pts={},pen=false,sc=null,C=null,ek=false,FM={},fid=0,hot=0,wsWas=false,sesWas=null;
var vis=function(e){return !!(e&&e.getClientRects().length);};
/* 教材の中の囲い（shadow）は2段まで＝#ws-host の中 → その中の #host。全部の要素は見ない（iPad を重くしない） */
function roots(){var h=document.getElementById('ws-host'),L=[];if(!h)return L;L.push(h);[].forEach.call(h.children,function(c){var s=c.shadowRoot;if(!s)return;L.push(s);var n=s.getElementById('host');if(n&&n.shadowRoot)L.push(n.shadowRoot);});return L;}
function deep(s){for(var L=roots(),i=L.length-1;i>=0;i--){var a=L[i].querySelector(s);if(a)return a;}return null;}
function bare(e){if(!e)return '';var c=e.cloneNode(true);c.querySelectorAll('rt').forEach(function(x){x.remove();});return c.textContent.replace(/\s+/g,'');}
/* ほかの窓が上に出ているか＝画面の上の方のまん中に見えているものが、今の画面の外のものか */
function covered(box){var L=document.elementsFromPoint(innerWidth/2,innerHeight*.35);for(var i=0;i<L.length;i++){if(R.contains(L[i]))continue;return !(L[i]===document.body||L[i]===document.documentElement||box.contains(L[i])||L[i].contains(box));}return false;}
/* 今の画面の、書ける問題。{a:[{e,k}],sc:動かす入れ物,sm:解説（小さいボタン）}。k の頭＝w ぐるぐるなど（s 解く画面・k 解説）／p 単元別など */
function ctx(){
  if(window.ktKpCtx){var z=ktKpCtx();if(z!==undefined)return z;}   /* 先生画面の「間違いを見る」（kyotsu/machigai.js）が、書ける所を渡す（2026-12-28） */
  var ws=document.getElementById('ws-ov');
  if(ws&&ws.classList.contains('on')){if(covered(ws))return null;var h=document.getElementById('ws-host'),p=deep('.phone')||deep('.tg'),t=bare(document.getElementById('ws-ttl'));if(!vis(p))return null;
    var dan=bare(deep('.sb-s.c .sb-t')).replace(/[0-9\/]/g,''),W=[].filter.call(p.querySelectorAll('.wr-q'),vis),cn={};
    if(W.length)return {a:W.map(function(e){var n=bare(e.querySelector('.wr-no'));cn[n]=(cn[n]||0)+1;return {e:e,k:'wk|'+t+'|'+dan+'|'+n+'|'+cn[n]};}),sc:h,sm:true};
    if([].some.call(p.querySelectorAll('canvas,.skz'),vis))return null;   /* なぞる・書く・作図 */
    var on=p.querySelector('.tstrip .on');if(on&&!on.classList.contains('rv'))return {a:[{e:p,k:'ws|'+t+'|'+dan+'|'+bare(on)}],sc:h};
    var tg=p.matches('.tg')?p:p.querySelector('.tg');if(tg){var f=[].filter.call(tg.children,vis)[0];return {a:[{e:tg,k:'ws|'+t+'|'+dan+'|'+bare(f).slice(0,60)}],sc:h};}
    return null;}
  var pr=document.getElementById('scr-practice');if(pr&&pr.classList.contains('active')){var c=[].filter.call(pr.querySelectorAll('.card'),vis)[0],s=ses();if(!c||!s||c.id==='step-listen'||covered(pr))return null;
    var w=s.words&&s.words[s.idx||0];return {a:[{e:c,k:'p|'+(s.listId||'note')+'|'+(w?w.id||w.word_id:s.idx)+'|'+c.id+'|'+(s.fixMode?'f'+(s.retryRounds||1):'')+(w&&w.qtype==='reading'?'|'+bare(document.getElementById('sent-ask')).slice(0,14)+bare(document.getElementById('sent-body')).slice(0,14):'')}],sc:document.scrollingElement,sm:vis(document.getElementById('explain'))};}
  return null;}
function ses(){return (typeof noteSes!=='undefined'&&noteSes)||(typeof session!=='undefined'&&session)||null;}
/* 書き始めた所の、中だけ動く箱（図・長文など）。{q:見つけ方,i:何番目,e} */
function frameAt(x,y,root){ov.style.pointerEvents='none';var n=document.elementFromPoint(x,y);while(n&&n.shadowRoot){var m=n.shadowRoot.elementFromPoint(x,y);if(!m||m===n)break;n=m;}ov.style.pointerEvents='';
  for(;n&&n!==root&&root.contains(n);n=n.parentElement){var c=n.classList&&n.classList[0];if(!c)continue;var o=c==='imgq-fig';
    if(!o){var g=getComputedStyle(n);o=(/auto|scroll/.test(g.overflowY)&&n.scrollHeight>n.clientHeight+4)||(/auto|scroll/.test(g.overflowX)&&n.scrollWidth>n.clientWidth+4);}
    if(o){var q='.'+CSS.escape(c);return {q:q,i:[].indexOf.call(root.querySelectorAll(q),n),e:n};}}
  return null;}
/* 線を置く場所：左上と倍率。図＝画像の幅を 1000 とした位置 */
function geo(e,f){if(!f){var r=e.getBoundingClientRect();return {x:r.left,y:r.top,z:1,w:r.width};}
  var b=e.querySelectorAll(f.q)[f.i];if(!vis(b))return null;var o=b.getBoundingClientRect(),im=f.q==='.imgq-fig'&&b.querySelector('img');
  if(im){var g=im.getBoundingClientRect();return g.width?{x:g.left,y:g.top,z:g.width/1000,w:0,c:o,b:b}:null;}
  return {x:o.left-b.scrollLeft,y:o.top-b.scrollTop,z:1,w:o.width,c:o,b:b};}
function layer(k,f){if(!f)return ov;var n=k+f.q+f.i;if(!FM[n]){var cp=document.createElementNS(NS,'clipPath'),rc=document.createElementNS(NS,'rect'),g=document.createElementNS(NS,'g');cp.id='kpc'+(++fid);cp.appendChild(rc);g.setAttribute('clip-path','url(#'+cp.id+')');ov.appendChild(cp);ov.appendChild(g);FM[n]={g:g,r:rc};}return FM[n];}
function place(){var m={},G={};if(C)C.a.forEach(function(x){m[x.k]=x.e;});S.forEach(function(s){var e=m[s.k],n=s.k+(s.f?s.f.q+s.f.i:''),r=e?(n in G?G[n]:(G[n]=vis(e)?geo(e,s.f):null)):null;
    if(!r||(s.w&&Math.abs(r.w-s.w)>24)){s.g.style.display='none';return;}s.g.style.display='';s.ox=r.x;s.oy=r.y;s.z=r.z;s.g.setAttribute('transform','translate('+r.x.toFixed(1)+' '+r.y.toFixed(1)+')'+(r.z!==1?' scale('+r.z+')':''));
    if(r.c&&!r.d){r.d=1;var q=layer(s.k,s.f).r;q.setAttribute('x',r.c.left);q.setAttribute('y',r.c.top);q.setAttribute('width',r.c.width);q.setAttribute('height',r.c.height);}});
  var y=0;if(C&&(C.sc.id==='ws-host'||C.top))y=C.sc.getBoundingClientRect().top;
  /* 見出しの下に止めた進み具合の帯（kyotsu/nokoru.js の .kt-nkr。［1 解説 1/2］など）と、ページごと進む画面の細い帯（#mini-bar）にも、線をかけない（2026-12-28 川上さん「書いたのが貫通してる」修正メモ箱 beaf） */
  if(C&&S.length){var nb=C.sc.id==='ws-host'?deep('.kt-nkr'):C.top?null:document.querySelector('#mini-bar.on');var nr=vis(nb)&&nb.getBoundingClientRect();if(nr&&nr.top<=y+2)y=nr.bottom;}   /* 上に止まっているときだけ。まだ下に見えている帯では切らない */
  /* 線が上の見出しにかからないよう、線の入れ物（.kp-wr）の上を y だけ下げて切る。書いている間は、切った所に指が当たって見出しのボタンが押されないよう、.kp-tp で受ける（先生画面の「間違いを見る」は前から押せる＝C.top）。svg に clip-path を付けない＝iPad の Safari で、いちばん上の線から y だけ切れて線が欠けた（2026-12-27 19:18 川上さんの写真） */
  y=y>0?Math.round(y):0;if(y!==wy){wy=y;tp.style.height=y+'px';wr.style.top=y+'px';ov.style.top=-y+'px';ov.style.height=y?'calc(100% + '+y+'px)':'';}}
/* 片づけ：全画面を閉じたらその線、別の回を始めたらその線を捨てる */
function drop(f){var a=S.filter(function(s){return s!==cur&&f(s.k);});if(!a.length)return;a.forEach(del);U=[];}
/* 右下のボタンが［見直しへ］［次へ］などに重なったまま押せなくならないよう、ボタンが出ている間は画面の下に余白を足す（上へ動かせば重ならない）2026-12-27 */
var padE=null;function pad(){var e=!C?null:C.sc.id==='ws-host'?C.sc:document.getElementById('scr-practice');if(e===padE)return;if(padE)padE.style.paddingBottom='';padE=e;if(e)e.style.paddingBottom='76px';}
function look(){var ws=document.getElementById('ws-ov'),on=!!(ws&&ws.classList.contains('on')),s=ses();if(wsWas&&!on)drop(function(k){return k.charAt(0)==='w';});wsWas=on;if(s!==sesWas){if(s)drop(function(k){return k.charAt(0)==='p';});sesWas=s;}
  C=ctx();pad();tp.classList.toggle('no',!!(C&&C.top));B.classList.toggle('see',!!C);B.classList.toggle('sm',!!(C&&C.sm));if(!C&&R.classList.contains('on')){stop();R.classList.remove('on');}place();}
document.addEventListener('click',function(e){var b=(e.composedPath()||[]).filter(function(x){return x.tagName==='BUTTON';})[0];if(b&&!R.contains(b)&&/はじめから|最初から|準備ができたら/.test(bare(b)))drop(function(k){return k.slice(0,2)==='ws';});setTimeout(look,30);setTimeout(look,200);},true);
setInterval(function(){if(!document.hidden)look();},300);
/* 線があるときだけ、動かしている間は毎回置き直す */
var go=false,tick=function(){if(S.length&&(R.classList.contains('on')||Date.now()<hot)){place();requestAnimationFrame(tick);}else go=false;},warm=function(){if(!S.length)return;hot=Date.now()+1500;if(!go){go=true;requestAnimationFrame(tick);}};
['scroll','pointermove','touchmove','wheel','resize'].forEach(function(n){window.addEventListener(n,warm,{capture:true,passive:true});});
function paint(){T.querySelector('[data-c=k]').lastChild.nodeValue=document.documentElement.getAttribute('data-theme')==='dark'?'白':'黒';T.querySelectorAll('[data-c]').forEach(function(b){b.classList.toggle('c',!er&&b.dataset.c===col);});T.querySelector('[data-k=er]').classList.toggle('c',er);T.querySelector('[data-k=un]').disabled=!U.length;T.querySelector('[data-k=de]').disabled=!S.some(function(s){return s.g.style.display!=='none';});}
var tip=function(t){P.textContent=t;P.classList.add('s');clearTimeout(tip.t);tip.t=setTimeout(function(){P.classList.remove('s');},2200);};
var d=function(p){if(p.length<2)return 'M'+p[0]+'l.01 0';var s='M'+p[0][0].toFixed(1)+' '+p[0][1].toFixed(1);for(var i=1;i<p.length-1;i++){var a=p[i],b=p[i+1];s+='Q'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' '+((a[0]+b[0])/2).toFixed(1)+' '+((a[1]+b[1])/2).toFixed(1);}var z=p[p.length-1];return s+'L'+z[0].toFixed(1)+' '+z[1].toFixed(1);};
var del=function(s){s.g.remove();S.splice(S.indexOf(s),1);};
var near=function(x,y){return S.filter(function(s){if(s.g.style.display==='none')return false;var a=(x-s.ox)/s.z,b=(y-s.oy)/s.z;for(var i=0;i<s.p.length;i++){var p=s.p[i],o=s.p[Math.max(0,i-1)],vx=p[0]-o[0],vy=p[1]-o[1],L=vx*vx+vy*vy,t=L?Math.max(0,Math.min(1,((a-o[0])*vx+(b-o[1])*vy)/L)):0;if(Math.hypot(a-o[0]-t*vx,b-o[1]-t*vy)<13/s.z)return true;}return false;});};
var add=function(e){(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]).forEach(function(v){var x=(v.clientX-cur.ox)/cur.z,y=(v.clientY-cur.oy)/cur.z,l=cur.p[cur.p.length-1];if(!l||Math.hypot(x-l[0],y-l[1])>1.2/cur.z)cur.p.push([x,y]);});cur.h.setAttribute('d',d(cur.p));};
var stop=function(){if(cur){del(cur);U.pop();cur=null;}};
/* いちばん近い問題 */
function pick(y){var b=null,bd=1e9;C.a.forEach(function(c){var r=c.e.getBoundingClientRect(),z=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0;if(z<=bd){bd=z;b=c;}});return b;}
ov.addEventListener('pointerdown',function(e){if(e.button||!C)return;e.preventDefault();e.stopPropagation();try{ov.setPointerCapture(e.pointerId);}catch(x){}
  if(e.pointerType==='pen')pen=true;pts[e.pointerId]=[e.clientX,e.clientY];
  if((e.pointerType==='touch'&&pen)||Object.keys(pts).length>1){stop();sp0=span();if(!sc){var q0=pick(e.clientY),fr=q0&&frameAt(e.clientX,e.clientY,q0.e);sc={e:fr&&fr.q!=='.imgq-fig'?fr.e:null};}return;}   /* 2本の指・（ペンを使っているときの）指＝動かす */
  if(er){ek=true;near(e.clientX,e.clientY).forEach(function(s){del(s);U.push({x:[s]});});paint();return;}
  var g=document.createElementNS(NS,'g'),h=document.createElementNS(NS,'path');h.style.stroke='var(--'+col+')';g.appendChild(h);var q=pick(e.clientY);if(!q)return;var f=frameAt(e.clientX,e.clientY,q.e),o=geo(q.e,f);if(!o)return;if(f)f={q:f.q,i:f.i};var L=layer(q.k,f);(L.g||L).appendChild(g);if(o.z!==1)h.style.strokeWidth=3.2/o.z;cur={k:q.k,f:f,g:g,h:h,p:[],ox:o.x,oy:o.y,z:o.z,w:o.w,L:L.g||L};S.push(cur);U.push({a:cur});place();add(e);warm();});
ov.addEventListener('pointermove',function(e){var o=pts[e.pointerId];if(!o)return;e.preventDefault();pts[e.pointerId]=[e.clientX,e.clientY];
  if(sc&&Object.keys(pts).length>1){if(ZM)return;if(sp0&&span()>sp0*1.35&&span()>sp0+40){sp0=0;tip('図を大きくするときは、［終わる］を押してから2本の指で広げ、もう一度［書く］');}}
  if(sc){var dy=(o[1]-e.clientY)/Object.keys(pts).length,z=sc.e,t0=z&&z.scrollTop;if(z)z.scrollTop+=dy;if(C&&(!z||z.scrollTop===t0))C.sc.scrollTop+=dy;return;}
  if(ek){near(e.clientX,e.clientY).forEach(function(s){del(s);U.push({x:[s]});});paint();return;}if(cur)add(e);});
var sp0=0,span=function(){var k=Object.keys(pts);return k.length<2?0:Math.hypot(pts[k[0]][0]-pts[k[1]][0],pts[k[0]][1]-pts[k[1]][1]);};
var up=function(e){delete pts[e.pointerId];ek=false;if(!sc&&cur){cur=null;paint();}if(!Object.keys(pts).length)sc=null;};
ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',function(e){stop();up(e);});['touchstart','touchmove'].forEach(function(n){ov.addEventListener(n,function(e){if(e.cancelable&&(!ZM||e.touches.length<2))e.preventDefault();},{passive:false});});
ov.addEventListener('wheel',function(e){if(C){e.preventDefault();C.sc.scrollTop+=e.deltaY;}},{passive:false});   /* パソコン：書いている間もホイールで動かせる */
B.onclick=function(){look();R.classList.add('on');er=false;paint();tip(ZM?'1本の指で書く・2本の指で動かす・拡大':'1本の指で書く・2本の指で上下に動かす');};
T.onclick=function(e){var b=e.target.closest('button');if(!b)return;var k=b.dataset.k;if(b.dataset.c){col=b.dataset.c;er=false;}if(k==='er')er=true;
  if(k==='un'){var u=U.pop();if(u&&u.a&&S.indexOf(u.a)>=0)del(u.a);if(u&&u.x)u.x.forEach(function(s){s.L.appendChild(s.g);S.push(s);});place();}
  if(k==='de'){var v=S.filter(function(s){return s.g.style.display!=='none';});if(v.length)U.push({x:v});v.forEach(del);}
  if(k==='ok'){R.classList.remove('on');P.classList.remove('s');}paint();};
window.__kp={n:function(){return S.filter(function(s){return s.g.style.display!=='none';}).length;},all:function(){return S.length;},k:function(){return C&&C.a.map(function(x){return x.k;});},look:look};
})();
