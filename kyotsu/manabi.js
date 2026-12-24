/* kyotsu/manabi.js：教材とアプリを良くするための記録（2026-12-23 川上さん 02:18「画面が映ってる時間…解説とかも含めて」「押されてないボタンとかも」・02:19「進め方は任せます」。正本＝ジョブス用\仕様書\要件定義書_教材を良くするデータ.md）。
   正＝このファイル → gyo_kumikomu.py が印 KT-MN の間に入れる（index.html・student.html）。手で直すのはここだけ。
   ・残すもの：①ans＝毎日学習・単元別・確認テスト・おさらい・間違いノートの1問ずつ（選んだ答え・答えるまでの時間・解説を見ていた時間）②scr＝画面ごとに映っていた秒 ③btn＝ボタンが見えた回数と押した回数
     ぐるぐる・まとめテスト・単語テストの答えはここでは残さない（Supabase の kwt_kaito に1回ごとに残る）
     ④oto＝2回だけの放送1問ごと（2026-12-24 川上さん 09:59「２回限定の音声がどれくらいスキップされてるかもデータ取った方が良い」）。[放送の名前, skip＝2回目を飛ばした／end＝2回とも最後まで／modosu＝先生が長押しで戻した, 鳴り始めてからの ms]。同じ名前が2回あれば聞き直し
   ・画面を止めない・遅くしない：端末にためておき、5分に1回と、出るときに1本だけ送る。送れなくても何も出さない・学習の記録には触らない
   ・秒に数えないとき：画面が隠れている・一時停止中・5分間どこにも触っていない（紙やノートに書く時間は数えたいので5分）
   ・ログインしていないときも残す（2026-12-24 11:00 川上さん「すべてのデータにおいてログインしてなくても拾えるものは拾うべき」）。だれかは分からないので、端末ごとの番号（_ で始まる。名前やログインとは結びつけない）で送る。ログインしたあとに、ログイン前の分も端末の番号のまま送る
   ・名前は入れない。ボタンの字を入れるのは、解いている画面（where().t が true）だけ
   ・使う側：ktMana.start({on,who,send,where,ver}) → ktMana.ans({...})・ktMana.next()・ktMana.flush()。on() が false の間は何もしない（ver.json の yomi に mana が無いとき） */
(function(){
 if(window.ktMana)return;
 var O=null,K='kwt_mana',D=null,who='',cur=null,lastT=Date.now(),touch=Date.now(),hid=0,hidAt=0,seen={},g='',lastScan=0,want=0,sending=false,sentAt=Date.now(),lab=(typeof WeakMap==='function')?new WeakMap():null;
 var MAX={ans:500,scr:250,btn:300,oto:200},SKIP='.choice,.ch,.ch *,[data-val],.tstrip *,.bank *,.slots *,.nb-bank *,.tpad *,.pcx *';
 function neu(){return {t0:Date.now(),ans:[],scr:{},btn:{},oto:[]};}
 function has(d){return !!(d&&(d.ans.length||Object.keys(d.scr).length||Object.keys(d.btn).length||(d.oto&&d.oto.length)));}
 function nk(o,k,m){return Object.prototype.hasOwnProperty.call(o,k)||Object.keys(o).length<m;}
 function box(){try{var a=JSON.parse(localStorage.getItem(K)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
 function put(a){try{if(a.length)localStorage.setItem(K,JSON.stringify(a));else localStorage.removeItem(K);}catch(e){try{localStorage.removeItem(K);}catch(e2){}}}   /* いっぱいで書けないときは、この記録のほうを捨てる（学習の記録の置き場を空ける） */
 function on(){try{return !!(O&&O.on());}catch(e){return false;}}
 function stopped(){try{return !!(window.ktPause&&ktPause.paused());}catch(e){return false;}}
 function gone(){return hid+(hidAt?Date.now()-hidAt:0);}
 function id(){return 'mn'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
 /* いまの分を端末の箱に移す（だれの分かを付ける）。箱は6つまで＝古いものから捨てる */
 function pack(){close();if(!has(D)||!who){D=neu();return;}var a=box();a.push({w:who,at:Date.now(),b:{send_id:id(),v:String((O&&O.ver)||''),t0:D.t0,t1:Date.now(),ans:D.ans,scr:D.scr,btn:D.btn,oto:D.oto}});while(a.length>6)a.shift();put(a);D=neu();}
 function send(){if(sending||!on())return;var w='';try{w=O.who();}catch(e){}if(!w)return;var a=box().filter(function(x){return x&&x.b&&Date.now()-x.at<7*864e5;});var x=null;for(var i=0;i<a.length;i++)if(a[i].w===w){x=a[i];break;}if(!x)for(i=0;i<a.length;i++)if(String(a[i].w).charAt(0)==='_'){x=a[i];break;}if(!x)return;
  sending=true;var fin=function(ok){sending=false;if(ok){put(box().filter(function(y){return !(y&&y.b&&y.b.send_id===x.b.send_id);}));setTimeout(send,1500);}};
  try{O.send(x.b,x.w).then(function(r){fin(!!(r&&(r.ok||r.drop)));},function(){fin(false);});}catch(e){sending=false;}}
 function close(){if(!cur)return;try{cur.q[6]=Math.max(0,Math.min(600000,Date.now()-cur.at-(gone()-cur.h)));}catch(e){}cur=null;}
 /* ボタンの名前：id → data-a など → onclick の関数の名前 → class。解いている画面だけ、字も10字まで付ける。同じ class が5つ以上並ぶもの（一覧の行など）は class だけ */
 function name(el,many,t){var n=el.id||el.getAttribute('data-a')||el.getAttribute('data-act')||el.getAttribute('data-go')||'';
  if(!n){var m=/([A-Za-z_$][\w$]*)\s*\(/.exec(el.getAttribute('onclick')||'');if(m&&m[1]!=='if')n=m[1];}
  var c=(typeof el.className==='string'?el.className:'').split(/\s+/).filter(function(x){return x&&!/^(on|sel|cur|active|done|dis|ok|ng)$/.test(x);}).slice(0,2).join('.');
  if(!n)n=c?'.'+c:el.tagName.toLowerCase();
  if(t&&!many){var x=el.cloneNode(true);[].forEach.call(x.querySelectorAll('rt,svg,style'),function(r){r.remove();});var s=String(x.textContent||'').replace(/[\s\d０-９]+/g,'').slice(0,10);if(s)n+=' '+s;}
  return String(n).slice(0,48);}
 function roots(){var L=[document];try{[].forEach.call(document.querySelectorAll('.gg-root'),function(r){var s=r.shadowRoot;if(!s)return;L.push(s);[].forEach.call(s.querySelectorAll('#host'),function(h){if(h.shadowRoot)L.push(h.shadowRoot);});});}catch(e){}return L;}
 function hit(k,i){var key=g+'›'+k;if(!nk(D.btn,key,MAX.btn))return;var v=D.btn[key]||(D.btn[key]=[0,0]);v[i]++;}
 function scan(){if(!D||!g||document.hidden)return;lastScan=Date.now();want=0;var w=info(),H=window.innerHeight,L=[],N={};
  roots().forEach(function(r){[].forEach.call(r.querySelectorAll('button,[role=button]'),function(b){if(L.length>=160||b.matches(SKIP))return;var q=b.getBoundingClientRect();if(!q.width||q.bottom<0||q.top>H)return;L.push(b);var c=String(b.className);N[c]=(N[c]||0)+1;});});
  L.forEach(function(b){var k=name(b,N[String(b.className)]>=5,w.t);if(lab)lab.set(b,k);if(!seen[k]){seen[k]=1;hit(k,0);}});}
 function info(){var w=null;try{w=O.where();}catch(e){}return w||{k:'',g:'',t:false};}
 function idle(f){if(window.requestIdleCallback)requestIdleCallback(f,{timeout:3000});else setTimeout(f,50);}
 function tick(){var n=Date.now(),d=n-lastT;lastT=n;if(!on())return;var w='';try{w=O.who();}catch(e){}
  if(w!==who){if(who)pack();who=w;D=neu();g='';sentAt=n-240000;}   /* ログインして1分で、前に送れなかった分を送る */
  if(!who||document.hidden||stopped()||d>5000||n-touch>300000)return;   /* d>5000＝端末が眠っていた */
  var i=info();if(i.k&&nk(D.scr,i.k,MAX.scr))D.scr[i.k]=Math.round(((D.scr[i.k]||0)+d/1000)*10)/10;
  if(i.g!==g){g=i.g;seen={};want=n+1500;}
  if(want&&n>=want&&n-lastScan>3000){want=0;idle(function(){try{scan();}catch(e){}});}
  if(n-sentAt>300000){sentAt=n;pack();send();}}
 document.addEventListener('pointerdown',function(){touch=Date.now();},true);
 document.addEventListener('keydown',function(){touch=Date.now();},true);
 document.addEventListener('scroll',function(){if(!want)want=Date.now()+1000;touch=Date.now();},{capture:true,passive:true});
 document.addEventListener('click',function(e){try{if(!D||!who||!on())return;want=Date.now()+1200;var p=(e.composedPath&&e.composedPath())||[],b=null;for(var i=0;i<p.length&&i<12;i++){if(p[i].nodeType===1&&p[i].matches('button,[role=button]')){b=p[i];break;}}
   if(!b||b.matches(SKIP)||!g)return;var k=(lab&&lab.get(b))||name(b,true,false);if(!seen[k]){seen[k]=1;hit(k,0);}hit(k,1);}catch(x){}},true);
 document.addEventListener('visibilitychange',function(){if(document.hidden){hidAt=Date.now();if(on()&&has(D))pack();}else{if(hidAt)hid+=Date.now()-hidAt;hidAt=0;lastT=touch=Date.now();}});
 window.ktMana={
  start:function(o){if(O)return;O=o;D=neu();setInterval(function(){try{tick();}catch(e){}},1000);},
  /* 1問：p＝パート・m＝種類・w＝問題の id・k＝向き（e2j など）・ok・a＝選んだ答え・ms＝答えるまで・f＝直しの回 → [w,k,ok,a,ms,f,解説を見ていたms] */
  ans:function(o){try{if(!on()||!D||!who)return;close();if((D.n=(D.n||0)+1)>MAX.ans)return;var q=[String(o.w||''),String(o.k||''),o.ok?1:0,String(o.a==null?'':o.a).slice(0,80),Math.round(Math.min(o.ms||0,600000)),o.f?1:0,0],s=D.ans[D.ans.length-1];
    if(!s||s.p!==o.p||s.m!==o.m){s={p:String(o.p||''),m:String(o.m||''),q:[]};D.ans.push(s);}s.q.push(q);cur={q:q,at:Date.now(),h:gone()};}catch(e){}},
  oto:function(k,v,ms){try{if(!on()||!D||!who||D.oto.length>=MAX.oto)return;D.oto.push([String(k||'').slice(0,80),String(v),Math.round(Math.max(0,Math.min(ms||0,3600000)))]);}catch(e){}},
  next:close,
  flush:function(){try{if(on()){pack();send();}}catch(e){}},
  _d:function(){return D;}};
})();
