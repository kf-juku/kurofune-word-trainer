/* 社会の回を解く画面（2026-12-30）。図でつかむ → 要点まとめ（同じ1枚の穴うめ）→ 問題 → 解説・解き直し・類題 → 完了。
   見本＝mock_endaka_app.html（12-30 04:26 川上さん「サンプルOKです」）をそのまま部品にした。中身は shakai/d/<回>.js の D だけ。直すのはこのファイル（画面）か d/（中身）。
   共通の部品：結果のカード kekka.js・1問の行 saiten_gyo.js・進み具合の帯 shinchoku.js・色 dodai.css（どれも kyotsu\ のものをそのまま読む） */
/* 類題の1問ずつの箱。回の類題と、間違いノートの両方がこれを使う。L＝[{n:番号,c:類題}]・RV＝選んだ番号・RG＝1 正解・0 まちがい */
window.skRui=function(L,RV,RG){return L.map(function(x){var n=x.n,c=x.c,g=RG[n];return '<div class="rq" data-rn="'+n+'"><p>'+c.q+'</p>'+c.o.map(function(o,j){return '<button data-rj="'+j+'" class="'+(g!=null?(j===c.a?'ok':j===RV[n]?'ng':''):RV[n]===j?'on':'')+'">'+(g!=null&&j===c.a?'○ ':g===0&&j===RV[n]?'× ':'')+o+'</button>'}).join('')+(g!=null?'<div class="k2">'+c.k+'</div>':'')+'</div>'}).join('')};
/* 間違いノート（川上さん 12-30 14:32「全部入れんだよ、全て。単語以外ね」）：まちがえた問題の類題だけを出す。L＝[{n:並びの番号,c:類題}]。
   1回目の丸つけで HO.score([1,0,…]) を送る → ×があればもう一度 → ［完了］で HO.end() */
window.skNote=function(L,HO){var r=document.getElementById('res'),RV={},RG={},sent=false;
 ['bar','zu','wrap','obi'].forEach(function(i){document.getElementById(i).style.display='none'});r.hidden=false;
 function draw(){var dn=L.every(function(x){return RG[x.n]!=null}),bad=L.filter(function(x){return RG[x.n]===0}).length,fl=L.every(function(x){return RV[x.n]!=null});
  r.innerHTML=skRui(L,RV,RG)+(!dn?'<button class="nx" data-rm '+(fl?'':'disabled')+'>丸つけ</button>':bad?'<button class="nx" data-rr>×の'+bad+'問を、もう一度</button>':'<button class="nx" data-end>完了</button>')}
 r.addEventListener('click',function(ev){var t=ev.target,x,b=t.closest('button');if(b&&b.disabled)return;
  if(x=t.closest('[data-rj]')){var n=+x.closest('.rq').dataset.rn;if(RG[n]==null){RV[n]=+x.dataset.rj;draw()}return}
  if(t.closest('[data-rm]')){L.forEach(function(y){if(RG[y.n]==null)RG[y.n]=RV[y.n]===y.c.a?1:0});if(!sent){sent=true;HO.score(L.map(function(y){return {n:y.n,o:RG[y.n]}}))}draw();scrollTo(0,0);return}
  if(t.closest('[data-rr]')){L.forEach(function(y){if(!RG[y.n]){delete RG[y.n];delete RV[y.n]}});draw();scrollTo(0,0);return}
  if(t.closest('[data-end]')){b.disabled=true;HO.end()}});
 draw()};
window.skStart=function(DT){
(function(){
var $=function(i){return document.getElementById(i)},K=$('kami'),each=function(a,f){Array.prototype.forEach.call(a,f)};
var SP=false,ph='toku',sc=1,all=false,fil=null,R1=null,KS={},RV={},RG={},CF=DT.CF||{},NQ=DT.B.length,CD=DT.CARD||[],CM=DT.CMAP||{},CA={},CO={},MAX3=3,SC=CF.sc||[[1,5],[6,9],[10,16],[17,22]],pg=CF.noyo?1:0,V=[{},{}],G=[{},{}],F=[{},{}],P=null,H=null,big=null,mawari=1,O=window.SK_OPT||{},HO=O.host||null,LK='kwtsk_'+(O.sid||'x')+'_'+O.k,EL=0,AT='',DONE=false;
function Q(n){return (pg?DT.B:DT.A)[n-1]}
function els(){return K.querySelectorAll(pg?'[data-q]':'.b')}
function num(e){return pg?+e.dataset.q:+e.querySelector('i').textContent}
function same(q,v){return JSON.stringify(q.a)===JSON.stringify(v)}
function tx(q,v){return q.t==='k'?(v===0?'書けた':'書けなかった'):q.t==='s'?'正誤'[v]:q.t==='j'?v.map(function(x){return 'アイウエ'[x]}).join('→'):q.o[v]}
function full(q,v){return q.t==='k'|| v!=null&&(q.t!=='j'||v.length===q.a.length)}
function close(){if(P){P.remove();P=null}if(H){H.remove();H=null}each(K.querySelectorAll('.sel'),function(x){x.classList.remove('sel')})}
function near(el,b){document.body.appendChild(b);var r=el.getBoundingClientRect(),w=document.documentElement.clientWidth,h=b.offsetHeight,t=r.bottom+7;if(t+h>innerHeight-54&&r.top-h-7>50)t=r.top-h-7;b.style.top=(t+scrollY)+'px';b.style.left=Math.max(8,Math.min(r.left,w-b.offsetWidth-8))+'px'}
function scOf(n){for(var i=0;i<SC.length;i++)if(n<=SC[i][1])return i+1}
function group(e){return pg?(fil?1:scOf(num(e))):+e.closest('[data-g]').dataset.g}
/* CF.nozu＝定期テスト対策。「図でつかむ」は付けず（川上さん 2026-12-30 20:49。基礎が分かっている子がやる回）、要点まとめから始める（図は解説のカードにだけ出る。社会_問題の作り方の決まり §8 の1） */
var ZU=true;function zu(v){if(CF.nozu)v=false;ZU=v;$('zu').style.display=v?'':'none';$('res').hidden=v;$('wrap').hidden=v;$('zm').style.visibility=v?'hidden':'';if(v){ZS.seito($('zu'),function(){zu(false);pg=0;setup();scrollTo(0,0)});$('ten').textContent=''}dan()}
/* 上の帯（2027-01-02 修正メモ箱 2v6z「上の進捗バーって共通部品？」）：ほかの教材と同じ部品（kyotsu/shinchoku.js の ktSb）で描く。押すとその段へ行く。前の段が全部終わったら、次の段の枠を青くする（「要点まとめへ進む」のボタンは無くした） */
function dan(){var L=[],zd=!CF.nozu&&ZS.n()&&!ZS.nokori(),yd=Object.keys(G[0]).length>=DT.A.length&&DT.A.length>0,now=ZU?0:pg?2:1;
 if(!CF.nozu)L.push([0,'図でつかむ','data-zu',zd]);if(!CF.noyo)L.push([1,CF.p1||'要点まとめ','data-pg="0"',yd]);var hz=now===2&&ph==='toku'&&!CF.mt&&SC.length>1,dn=0;if(hz)for(var n=SC[sc-1][0];n<=SC[sc-1][1];n++)if(G[1][n]!=null)dn++;   /* 問題の進み＝何画面目か（川上さん 2027-01-02 23:33「ちゃんと社会もだけど、進捗バーがあって」） */
 L.push([2,'問題'+(hz?' <b>'+sc+'/'+SC.length+'</b>':''),'data-pg="1"',DONE,hz?(sc-1+(dn&&dn===SC[sc-1][1]-SC[sc-1][0]+1?1:0))/SC.length:null]);if(L.length<2&&hz)L.push([3,'完了','',false]);
 $('dan').innerHTML=L.length<2?'':ktSb.html(L.map(function(x,i){var t=x[0]!==now&&!x[3]&&i&&L[i-1][0]===now&&L[i-1][3];return {cls:x[0]===now?'now':x[3]?'done':'',t:x[1],v:x[4]==null?undefined:x[4],a:!x[2]?'':x[2]+' role="button" tabindex="0"'+(x[0]===now?' aria-current="step"':'')+(t?' data-tsugi':'')}}));$('dan').hidden=L.length<2}
function setup(){UZ=1;K.innerHTML=pg?DT.P2:DT.P1;SP=innerWidth<700;document.body.classList.toggle('sp',SP);decor();paint();fit()}
function nen(K){each(K.querySelectorAll('.nen span br,.row .y br'),function(x){if((/年$/.test((x.previousSibling||{}).textContent||'')||x.closest('.y'))&&!/^〜/.test((x.nextSibling||{}).textContent||'')&&!/時代の$/.test((x.previousSibling||{}).textContent||''))x.insertAdjacentText('beforebegin','　')});}
function decor(){if(SP)nen(K);var g=0;each(K.querySelectorAll('.row,.fb,.so>div,.u4>div,.sk>div'),function(r){if(r.querySelector('.b'))r.dataset.g=++g})}
function paint(){var gs={};each(els(),function(e){var n=num(e),q=Q(n),v=V[pg][n],g=G[pg][n],o=e.querySelector('.mk');if(o)o.remove();
  if(q.t==='k'){e.innerHTML='<b>'+(g==null?'':g?'○':'×')+'</b>'}
  else if(q.t==='s')each(e.querySelectorAll('u'),function(u){u.classList.toggle('v',+u.dataset.j===(g===0?q.a:v))});
  else{var b=e.querySelector('b');if(!b){b=document.createElement('b');e.appendChild(b)}b.innerHTML=v==null?'':g===0?tx(q,q.a):tx(q,v)}
  e.classList.toggle('gr',g!=null);e.classList.toggle('ng',g===0);if(g!=null&&q.t!=='k')e.insertAdjacentHTML('beforeend','<span class="mk">'+(g?'○':'×')+'</span>');
  var k=group(e);gs[k]=gs[k]||{f:0,l:0};if(g==null){gs[k].l++;if(full(q,v))gs[k].f++}});
 each(K.querySelectorAll('.maru,.kk'),function(x){x.remove()});
 if(!pg){for(var k in gs)if(gs[k].f&&gs[k].f===gs[k].l)K.querySelector('[data-g="'+k+'"]').insertAdjacentHTML('beforeend','<button class="maru" data-m="'+k+'">丸<br>つけ</button>')}
 dan();
 if(pg){paintQ(gs);return}
 each(K.querySelectorAll('.gz[data-n]'),function(gz){var gd=gz.dataset.n.split(',').every(function(n){return G[0][+n]!=null});gz.querySelector('.gq').hidden=gd;gz.querySelector('.ga').hidden=!gd});
 $('res').innerHTML='';K.style.display='';$('hold').style.display='';
 var N=DT.A.length,ok=0,dn=0;for(var i=1;i<=N;i++){if(G[0][i]!=null)dn++;if(G[0][i]===1)ok++}
 $('ten').textContent=dn?'○ '+ok+' / '+N:'';var ng=N-ok;$('fin').innerHTML=dn<N?'':(ng?'<button data-again>×の'+ng+'問だけ、もう一度</button>':'全問正解！おめでとう<br>')+'<button data-pg="1">問題へ</button>'}
/* 今出す問題だけ残す。見出し・選択肢・年表・資料は、その下の問題が1つでも出ていれば出す */
function show(f){var ch=[].slice.call(K.querySelector('section').children),pend=[],h=null,hl=false,vis=function(x,v){x.classList.toggle('off',!v)};
 ch.forEach(function(x){if(x.tagName==='HEADER')return;if(x.tagName==='H2'){if(h)vis(h,hl);h=x;hl=false;pend=[];return}
  var qs=x.querySelectorAll('[data-q]');if(!qs.length){pend.push(x);vis(x,false);return}
  var any=false;each(qs,function(e){var v=f(+e.dataset.q);any=any||v;if(e.closest('.in'))vis(e.closest('.q'),v)});vis(x,any);if(any){hl=true;pend.forEach(function(p){vis(p,true)})}});if(h)vis(h,hl)}
function paintQ(gs){var F9=$('fin'),r=$('res'),paper=ph!=='rui',kz=(ph==='kekka'||ph==='owari')&&!all;if(kz)paper=false;else if(!K.querySelector('.quiz')){K.innerHTML=DT.P2;decor();paint();return}K.style.display=$('hold').style.display=paper?'':'none';F9.innerHTML='';
 if(ph==='toku'||ph==='naoshi'){r.innerHTML='';show(ph==='naoshi'?function(n){return fil.indexOf(n)>=0}:function(n){return scOf(n)===sc});
  var g=gs[ph==='naoshi'?1:sc];$('ten').textContent=ph==='naoshi'?'解き直し':SC.length>1?'':sc+' / '+SC.length;dan();
  each(els(),function(e){var n=num(e);if((G[1][n]!==0&&Q(n).t!=='k')||(Q(n).t==='k'&&!KS[n])||(ph==='toku'?scOf(n)!==sc:fil.indexOf(n)<0))return;var q=Q(n),wk=ph!=='toku',b=e.closest('.in')||e.closest('.q');/* wk＝わけを出すか。1回目の丸つけは正解だけ。わけは最後の解説で読む（川上さん 2027-01-02 23:33「OS ア」） */while(b.nextElementSibling&&b.nextElementSibling.className==='kk')b=b.nextElementSibling;b.insertAdjacentHTML('afterend',q.t==='k'?'<div class="kk jk"><b class="seik">'+q.ans+'</b>　'+(wk?q.k||'':'')+(G[1][n]==null?'<span class="jb"><button data-jm="'+n+'|1">○ 書けた</button><button data-jm="'+n+'|0">× 書けなかった</button></span>':'')+'</div>':'<div class="kk">('+n+')　<s>'+tx(q,V[1][n])+'</s> →<b class="seik">'+tx(q,q.a)+'</b>'+(wk?'　'+q.k+(q.y||''):'')+'</div>')});
  var kz0=0,kz1=0;each(els(),function(e){var n=num(e);if((ph==='toku'?scOf(n)!==sc:fil.indexOf(n)<0)||G[1][n]!=null)return;Q(n).t==='k'&&KS[n]?kz1++:kz0++});
  if(!kz0&&kz1)F9.innerHTML='<p>答えを見て、○か×を押そう（あと '+kz1+'問）</p>';
  else if(g.l)F9.innerHTML='<button class="big" data-mq '+(g.f<g.l?'disabled':'')+'>丸つけ</button>';
  else F9.innerHTML='<button class="big" data-nx>'+(ph==='naoshi'?(fil.some(function(n){return G[1][n]===0})?'×をもう一度':'類題へ'):sc<SC.length?'次へ':'結果へ')+'</button>';return}
 if(all)show(function(){return true});$('ten').textContent='';resv()}
var LBL=['解説','解き直し','類題','完了'],TM={s:Date.now(),t:0};
function bar(i){return ktSb.html(LBL.map(function(t,k){return {cls:k<i?'done':k===i?'now':'',t:t}}))}
/* 解説（12-30 02:19 川上さん「すでにあるぐるぐると違う構成なのが気になる。共通部品じゃないの？」）：ぐるぐるの採点の画面（toku_app.js の __gRWrList）と同じ並び＝
   まちがえた問題（シール）→ 正解した問題（下でたたむ・［全部はがす］）→ 解き直しへ。1問の行は ktGyo.row・chs をそのまま使う。
   年表・資料・語群を使う問題は、英語の長文の本文と同じ形で、いちばん上の問題の前に資料を1回だけ出す（.wr-psg） */
var IT=null,fold=false;
function items(){if(IT)return IT;var d=document.createElement('div');d.innerHTML=DT.P2;IT={};var m=[],k=0,mk=0;[].forEach.call(d.querySelector('section').children,function(x){if(x.tagName==='HEADER')return;if(x.tagName==='H2'){var hs=((x.querySelector('small')||{}).innerHTML||'').replace(/^[^　]*(　|$)/,'');m=hs&&!/^正しければ/.test(hs)?['<p class="to">'+hs+'</p>']:[];mk=++k;return}
  var qs=x.querySelectorAll('[data-q]');if(!qs.length){m=m.concat([x.outerHTML]);mk=++k;return}
  [].forEach.call(qs,function(e){var n=+e.dataset.q,b=e.closest('.q'),t=b.querySelector(':scope>div')||b,c=t.cloneNode(true),q=DT.B[n-1],o=null,L;each(c.querySelectorAll('[data-q]'),function(z){z.remove()});
   if(q.t==='l'){L=c.querySelectorAll('.op s,.g2>span');if(L.length===q.o.length){o=[].map.call(L,function(z){return z.innerHTML});var pr=L[0].parentNode;pr.remove()}
    else{L=c.innerHTML.split(/<i class="sb"><br><\/i><i class="pb">　　<\/i>/);if(L.length===q.o.length){var a=L[0].lastIndexOf('<br>');o=[L[0].slice(a+4)].concat(L.slice(1));c.innerHTML=L[0].slice(0,a)}
     else{var M=document.createElement('div');M.innerHTML=m.join('');L=M.querySelectorAll('.wa s,.op>span');if(L.length===q.o.length)o=[].map.call(L,function(z){return z.innerHTML})}}}
   IT[n]={t:c.innerHTML,o:o,m:m.join(''),mk:mk}})});return IT}
function rowQ(n,ok,pe){var q=DT.B[n-1],it=items()[n],v=R1.V[n],y=null,b='<div class="qt">'+it.t+'</div>',ls=q.t==='s'?['正','誤']:it.o||q.o||[];
  if(q.t==='k')y=ok?null:'書けなかった';else if(q.t==='j')y=ok?null:tx(q,v);else b+=ktGyo.chs(ls,v,q.t==='l'&&!it.o?{col:false}:{});
  var c=CM[n],cd=c!=null&&!cardU[c]&&(!ok||!cardB[c])?(cardU[c]=1,ktGc.card(CD[c],c,{})):'';
  return ktGyo.row({ok:ok,no:n,attr:'data-n="'+n+'"',body:b,you:y,peel:pe,ans:'<div class="wr-a"><small>正解</small>'+(q.t==='k'?q.ans:q.t==='j'?tx(q,q.a):ls[q.a])+'</div><div class="wr-x">'+(q.k?'<p>'+q.k+'</p>':'')+(q.y||'')+cd+'</div>'})}
var cardU={},cardB={};
function kaiH(){var ng=[],ok=[],i,w=0,box=function(L,o,pe){return L.map(function(n){var it=items()[n],h='';if(it.m&&w!==it.mk){w=it.mk;h='<div class="wr-psg siryo kami"><section class="quiz '+(CF.cls||'')+'">'+it.m+'</section></div>'}return h+rowQ(n,o,pe||!!peeled[n])}).join('')};
  for(i=1;i<=NQ;i++)(R1.G[i]===1?ok:ng).push(i);cardU={};cardB={};ng.forEach(function(n){if(CM[n]!=null)cardB[CM[n]]=1});var end=ph==='owari';
  var h='<div class="tstep">'+(ng.length?'<div class="tsh"><span class="tsno">1</span>まちがえた問題 '+ng.length+'問</div>'+(end?'':'<div class="tsd">シールをはがして解説を読もう</div>')+box(ng,false,end):'<div class="wr-allok">まちがえた問題はありません</div>');w=0;
  if(ok.length)h+='<button type="button" class="wr-fold" data-fold><span class="wr-mk ok">○</span>正解した問題 <span>'+ok.length+'</span>問<span class="wr-c">'+(fold?'▲':'▼')+'</span></button><div class="wr-fl'+(fold?' on':'')+'">'+(fold?'<div class="wr-bkr"><button type="button" class="wr-bk" data-bk>全部はがす</button></div>'+box(ok,true,end):'')+'</div>';
  var left=ng.filter(function(n){return !peeled[n]}).length;
  if(!end)h+=ng.length?'<button class="nx" data-nao '+(left?'disabled':'')+'>'+(left?'解説を全部見よう（あと '+left+'問）':'解き直しへ')+'</button>':'<button class="nx" data-end>完了</button>';
  return h+'</div>'}
var DOM2=document.createElement('div');DOM2.innerHTML=DT.P2;var peeled={};
function kard(st,stamp){var ok=0;for(var i=1;i<=NQ;i++)ok+=R1.G[i]===1?1:0;return ktKc.card({lb:CF.nm||'歴史 A教室',pt:DOM2.querySelector('header b').innerHTML,score:ktKc.score(ok,NQ),stamp:stamp||'',state:st,cm:1})}
function sw(){return '<div class="sw"><button data-all="0" class="'+(all?'':'on')+'">解説</button><button data-all="1" class="'+(all?'on':'')+'">'+NQ+'問を全部見る</button></div>'}
function resv(){resv_();if(SP)nen($('res'))}
function resv_(){var r=$('res'),ng=[],ok=[],i;for(i=1;i<=NQ;i++)(R1.G[i]===1?ok:ng).push(i);
 var ti=ktKc.tiles({rate:Math.round(ok.length/NQ*100),time:TM.t});
 if(ph==='kekka'){r.innerHTML=kard(ng.length?(ok.length/NQ>=.8?'あと少しで全問正解':'まちがえた所を確かめよう'):'全問正解！おめでとう',ng.length?'':ktKc.stamp('y','全問正解'))+ti+bar(ng.length?0:3)+ktGyo.teach({ts:''})+kaiH();return}
 if(ph==='rui'){var L=ng,dn=L.every(function(n){return RG[n]!=null}),bad=L.filter(function(n){return RG[n]===0}),fl=L.every(function(n){return RV[n]!=null});
  r.innerHTML=bar(2)+'<h4>類題　同じことを、聞き方を変えて（'+L.length+'問）</h4>'+skRui(L.map(function(n){return {n:n,c:DT.C[n-1]}}),RV,RG)+
   (!dn?'<button class="nx" data-rm '+(fl?'':'disabled')+'>丸つけ</button>':bad.length?'<button class="nx" data-rr>×の'+bad.length+'問を、もう一度</button>':'<button class="nx" data-end>完了</button>');return}
 r.innerHTML=kard('',ktKc.stamp('g','完了','pop'))+ti+bar(3)+'<div class="ow">'+(O.emb?'<button class="nx" data-tj>一覧に戻る</button>':'')+'<button class="nx sr" data-mo>もう一回やる</button></div>'+sw()+(all?'':kaiH())}
var UZ=1;   /* 指2本で大きくした倍率（1〜4） */
function fit(){if(!K.offsetWidth)return;$('wrap').style.overflowX=UZ>1?'auto':'';if(SP){K.style.zoom=UZ>1?UZ:'';K.style.setProperty('--bh',$('bar').offsetHeight+'px');K.style.transform='none';$('zm').style.display='none';return}K.style.transform='none';var w=K.offsetWidth,h=K.offsetHeight,W=document.documentElement.clientWidth-12,a=Math.min(W/w,(innerHeight-50-66)/h,1.1),b=Math.min(W/w,1.1);var z=(big==null?(a>=.86?a:b):big?b:a)*UZ;K.style.transform='scale('+z+')';var o=$('hold');o.style.width=w*z+'px';o.style.height=h*z+'px';o.style.margin='0 auto';K.style.margin=0;z/=UZ;$('zm').textContent=z>a+.01?'全体を見る':'大きくする';$('zm').style.display=Math.abs(a-b)<.02?'none':'';K.dataset.z=z.toFixed(2);fit.b=z>a+.01}
function ask(e){close();var n=num(e),q=Q(n);if(G[pg][n]!=null){if(G[pg][n]===0)hint(e,[n]);return}
 e.classList.add('sel');P=document.createElement('div');P.className='ppp'+(q.t==='w'?'':' l');P._n=n;P._e=e;
 if(q.t==='j'){V[pg][n]=[];P.innerHTML='<p></p>'+['ア','イ','ウ','エ'].slice(0,q.a.length).map(function(x,j){return '<button data-j="'+j+'">'+x+'</button>'}).join('')}
 else P.innerHTML=q.o.map(function(x,j){return '<button data-j="'+j+'">'+x+'</button>'}).join('');near(e,P)}
function nextOf(e){var L=[].slice.call(els()),i=L.indexOf(e),g=group(e);for(var j=i+1;j<L.length;j++){if(group(L[j])!==g)return null;var n=num(L[j]);if(V[pg][n]==null&&Q(n).t!=='s')return L[j]}return null}
function hint(e,ns){close();H=document.createElement('div');H.className='hint';H.innerHTML=ns.map(function(n){var q=Q(n);return '<div>('+n+')　<s>'+tx(q,V[pg][n])+'</s>　→　<b>'+tx(q,q.a)+'</b>'+(pg&&ph==='toku'?'':'<br>'+q.k)+'</div>'}).join('')+'<button>分かった</button>';near(e,H)}
function grade(k){var bad=[],fe=null;each(els(),function(e){var n=num(e),q=Q(n);if(group(e)!==k||G[pg][n]!=null||!full(q,V[pg][n]))return;if(q.t==='k'){KS[n]=1;return}var o=same(q,V[pg][n]);G[pg][n]=o?1:0;if(F[pg][n]==null)F[pg][n]=o?1:0;if(!o){bad.push(n);fe=e}});paint();fit();if(bad.length&&!pg)hint(fe,bad)}
document.addEventListener('click',function(ev){var t=ev.target,x;
 if(x=t.closest('.ppp button')){var n=P._n,e=P._e,j=+x.dataset.j,q=Q(n);if(q.t==='j'){V[pg][n].push(j);x.disabled=true;P.querySelector('p').textContent=tx(q,V[pg][n]);if(V[pg][n].length<q.a.length){paint();e.classList.add('sel');return}}else V[pg][n]=j;close();paint();var ne=nextOf(e);if(ne)ask(ne);return}
 if(t.closest('.ppp'))return;
 if(x=t.closest('[data-jm]')){var jq=x.dataset.jm.split('|');G[1][+jq[0]]=V[1][+jq[0]]=+jq[1];V[1][+jq[0]]=+jq[1]?0:1;if(F[1][+jq[0]]==null)F[1][+jq[0]]=+jq[1];paint();fit();return}
 if(x=t.closest('.tn')){close();H=document.createElement('div');H.className='hint cardw';H.innerHTML=ktGc.card(CD[+x.dataset.c],+x.dataset.c,{})+'<button>閉じる</button>';near(x,H);return}
 if(t.closest('[data-tj]')){if(HO&&HO.close)HO.close();return}
 if(t.closest('[data-mo]')){hajime();return}
 if(t.closest('.hint')){if(t.closest('button'))close();return}
 if(x=t.closest('[data-mq]')){close();grade(ph==='naoshi'?1:sc);return}
 if(t.closest('[data-nx]')){close();if(ph==='toku'){if(sc<SC.length)sc++;else{TM.t=Date.now()-TM.s;R1={G:Object.assign({},G[1]),V:Object.assign({},V[1])};ph='kekka';peeled={};fold=false;all=false;okuru(1)}}else{var bd=fil.filter(function(n){return G[1][n]===0});if(bd.length){fil=bd;bd.forEach(function(n){delete G[1][n];delete V[1][n];delete KS[n]})}else{ph='rui';RV={};RG={};okuru()}}paint();fit();scrollTo(0,0);return}
 if(x=t.closest('[data-all]')){close();all=x.dataset.all==='1';if(all){V[1]=Object.assign({},R1.V);G[1]=Object.assign({},R1.G)}paint();fit();return}
 if(t.closest('[data-fold]')){fold=!fold;var y0=t.closest('[data-fold]').getBoundingClientRect().top;resv();scrollBy(0,document.querySelector('[data-fold]').getBoundingClientRect().top-y0);return}
 if(t.closest('[data-bk]')){each(document.querySelectorAll('.wr-fl .wr-hid'),function(z){z.classList.add('peel')});return}
 if((x=t.closest('.wr-hid'))&&!x.classList.contains('peel')){x.classList.add('peel');peeled[x.closest('[data-n]').dataset.n]=1;okuru();var bt=document.querySelector('[data-nao]');if(bt){var lf=[];for(var ii=1;ii<=NQ;ii++)if(R1.G[ii]!==1&&!peeled[ii])lf.push(ii);bt.disabled=!!lf.length;bt.textContent=lf.length?'解説を全部見よう（あと '+lf.length+'問）':'解き直しへ'}return}
 if(t.closest('[data-nao]')){if(t.closest('[data-nao]').disabled)return;all=false;ph='naoshi';fil=[];for(var i=1;i<=NQ;i++)if(R1.G[i]!==1){fil.push(i);delete G[1][i];delete V[1][i];delete KS[i]}paint();fit();scrollTo(0,0);return}
 if(x=t.closest('[data-rj]')){var rn=+x.closest('.rq').dataset.rn;if(RG[rn]==null){RV[rn]=+x.dataset.rj;resv()}return}
 if(t.closest('[data-rm]')){Object.keys(RV).forEach(function(n){RG[n]=RV[n]===DT.C[n-1].a?1:0});okuru();resv();scrollTo(0,0);return}
 if(t.closest('[data-rr]')){Object.keys(RG).forEach(function(n){if(!RG[n]){delete RG[n];delete RV[n]}});resv();return}
 if(t.closest('[data-end]')){ph='owari';DONE=true;okuru();try{if(HO&&HO.fx)HO.fx()}catch(e){}all=false;fold=false;V[1]=Object.assign({},R1.V);G[1]=Object.assign({},R1.G);paint();fit();scrollTo(0,0);return}
 if(x=t.closest('[data-m]')){grade(+x.dataset.m);return}
 if(t.closest('[data-zu]')){close();zu(true);scrollTo(0,0);return}
 if(ZU&&!t.closest('[data-pg]'))return;
 if(x=t.closest('[data-pg]')){close();zu(false);pg=+x.dataset.pg;setup();scrollTo(0,0);return}
 if(t.closest('[data-again]')){for(var i in G[pg])if(G[pg][i]===0){delete G[pg][i];delete V[pg][i]}paint();fit();scrollTo(0,0);return}
 if(pg&&(ph==='kekka'||ph==='owari')&&!all&&t.closest('.a,.sg'))return;
 if(x=t.closest('.sg')){var m=num(x);if(G[pg][m]===0)hint(x,[m]);else if(G[pg][m]==null&&t.dataset.j!=null){close();V[pg][m]=+t.dataset.j;paint()}return}
 if(x=t.closest(pg?'.a[data-q]':'.b')){if(Q(num(x)).t==='k')return;ask(x);return}
 close()});
$('zm').onclick=function(e){e.stopPropagation();close();UZ=1;big=!fit.b;fit()};
function fill(ns,W){ns.forEach(function(n){var q=Q(n);if(G[pg][n]!=null)return;if(q.t==='k'){if(KS[n]){G[pg][n]=1;V[pg][n]=0}return}var w=W&&!F[pg][n]&&F[pg][n]!==0&&(pg?CF.wq||[7,14,17,19]:CF.wm||[8,17]).indexOf(n)>=0;V[pg][n]=!w?q.a:q.t==='j'?q.a.slice(1).concat(q.a[0]):q.t==='s'?1-q.a:(q.a+1)%q.o.length})}
function rng(a,b){var r=[];for(;a<=b;a++)r.push(a);return r}
if(!O.pv)$('obi').hidden=true;
$('sn').onclick=function(e){e.stopPropagation();window.open(location.pathname+'?k='+O.k+'#sensei','zs_se')};$('kp').onclick=function(e){e.stopPropagation();window.open(location.pathname+'?k='+O.k+'#kami','zs_ka')};
$('fl').onclick=function(e){e.stopPropagation();close();if(ZU){ZS.fill();zu(true);return}if(!pg)fill(rng(1,DT.A.length),1);else if(ph==='toku')fill(rng(SC[sc-1][0],SC[sc-1][1]),1);else if(ph==='naoshi')fill(fil,0);else if(ph==='rui')for(var n in R1.G){if(R1.G[n]!==1&&RG[n]==null)RV[n]=DT.C[n-1].a}else if(ph==='kekka'&&!all){for(var m in R1.G)peeled[m]=1;}paint();fit()};
$('gr').onclick=function(e){e.stopPropagation();close();if(ZU)return;if(!pg){var b=K.querySelector('.maru');while(b){grade(+b.dataset.m);close();b=K.querySelector('.maru')}return}
 if(ph!=='toku')return;fill(rng(1,NQ),1);SC.forEach(function(x,i){sc=i+1;grade(sc)});TM.t=Date.now()-TM.s;R1={G:Object.assign({},G[1]),V:Object.assign({},V[1])};ph='kekka';peeled={};fold=false;all=false;paint();scrollTo(0,0)};
function hajime(){close();V=[{},{}];G=[{},{}];F=[{},{}];KS={};RV={};RG={};peeled={};pg=CF.noyo?1:0;ph='toku';sc=1;all=false;fold=false;fil=null;R1=null;DONE=false;TM={s:Date.now(),t:0};ZS.reset();setup();zu(true);scrollTo(0,0)}
$('rs').onclick=function(e){e.stopPropagation();hajime()};
/* 記録。端末（途中もふくめて全部）と、クロトレのサーバー（問題を最後まで丸つけしたとき＝提出・そのあとの解説／解き直し／類題／完了＝進み）。
   サーバーの形はぐるぐると同じ（gg_submit・gg_state）。ans＝選んだ番号（0から）。順番の問題は、選んだ順を1からの数字でならべた数（ウ→ア→イ＝312）。紙に書く問題は 0＝書けた・1＝書けなかった */
function ima(){var d=new Date(),z=function(n){return ('0'+n).slice(-2)};return d.getFullYear()+'/'+z(d.getMonth()+1)+'/'+z(d.getDate())+' '+z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds())}   /* Safari でも読める形（空白つきの 2026-12-30 … は読めない） */
function enc(q,v){return v==null?null:q.t==='j'?+v.map(function(x){return x+1}).join(''):+v}
function dec(q,v){return v==null?null:q.t==='j'?String(v).split('').map(function(x){return +x-1}):+v}
function okuru(sub){hozon();if(!HO||!HO.put||!R1)return;if(sub)AT=ima();var ok=0,ms=[],an=[],sn={},i;for(i=1;i<=NQ;i++){an.push(enc(DT.B[i-1],R1.V[i]));if(R1.G[i]===1)ok++;else ms.push(i);if(peeled[i])sn[i-1]=1}
 if(sub&&!ms.length)DONE=true;
 var S={ans:an,got:Math.round(ok/NQ*1000000)/10000,prev:null,seen:sn,redo:ph==='rui'||ph==='owari',note:false,done:DONE,nq:NQ,el:TM.t,at:AT,redo_res:Object.keys(RG).map(function(n){return {ty:'q'+n,k:0,o:RG[n],p:RV[n],r:1,w:''}})};
 HO.put(O.k,S,sub?{score:S.got,correct:ok,total:NQ,miss_word_ids:ms.map(function(n){return O.k+'_'+('0'+n).slice(-2)}),miss_no:ms,el_ms:TM.t}:null)}
function hozon(){if(O.pv)return;try{localStorage.setItem(LK,JSON.stringify({v:DT.ver||1,V:V,G:G,F:F,KS:KS,RV:RV,RG:RG,R1:R1,ph:ph,sc:sc,fil:fil,pg:pg,zu:ZU,sr:ZS.get(),pe:peeled,t:TM.t,el:Date.now()-TM.s,at:AT,done:DONE}))}catch(e){}}
function modosu(){var d=null,s=HO&&HO.get?HO.get(O.k):null;if(!O.pv)try{d=JSON.parse(localStorage.getItem(LK)||'null')}catch(e){}
 if(d&&d.v!==(DT.ver||1))d=null;
 if(s&&s.ans&&s.ans.length===NQ&&(!d||(s.at&&String(s.at)>String(d.at||'')&&!d.R1))&&!O.kara){R1={V:{},G:{}};for(var i=1;i<=NQ;i++){var q=DT.B[i-1];R1.V[i]=dec(q,s.ans[i-1]);R1.G[i]=(q.t==='k'?R1.V[i]===0:same(q,R1.V[i]))?1:0}V=[{},Object.assign({},R1.V)];G=[{},Object.assign({},R1.G)];Object.keys(s.seen||{}).forEach(function(k){peeled[+k+1]=1});TM.t=s.el||0;AT=s.at||'';DONE=!!s.done;ph=DONE?'owari':'kekka';pg=1;setup();zu(false);return true}
 if(!d)return false;V=d.V;G=d.G;F=d.F;KS=d.KS||{};RV=d.RV||{};RG=d.RG||{};R1=d.R1;ph=d.ph;sc=d.sc;fil=d.fil;pg=d.pg;peeled=d.pe||{};TM={s:Date.now()-(d.el||0),t:d.t||0};AT=d.at||'';DONE=!!d.done;ZS.set(d.sr);setup();zu(!!d.zu);return true}
ZS.on=function(){hozon();dan()};document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('#dan [role]')){e.preventDefault();e.target.click()}});
/* 図を大きく見る（kyotsu/kakudai.js）：「図でつかむ」と解説の図＝押すか、指2本で広げると全画面。要点まとめ・問題の紙＝指2本でその場で大きくする（大きくしたまま穴をうめられる） */
ktKaku.tap($('zu'),'svg.zs');ktKaku.tap($('res'),'svg.zs');
ktKaku.pinch($('hold'),{get:function(){return UZ},set:function(z,x,y){var w=$('wrap'),r=$('hold').getBoundingClientRect(),fx=(x-r.left)/r.width,fy=(y-r.top)/r.height;close();UZ=z<1.05?1:z;fit();var q=$('hold').getBoundingClientRect();w.scrollLeft+=q.left+fx*q.width-x;scrollBy(0,q.top+fy*q.height-y)}});
document.addEventListener('click',function(){setTimeout(hozon,0)});addEventListener('pagehide',hozon);
var rw=innerWidth;addEventListener('resize',function(){if(innerWidth!==rw){rw=innerWidth;big=null;close();setup();if(ZU)zu(true)}});
if(CF.nozu){$('sn').style.display=$('kp').style.display='none'}
/* CF.noyo＝宿題（A宿題など）。図でつかむと要点まとめは教室の回にだけあり、宿題は問題から始める（社会_問題の作り方の決まり §5） */
if(CF.title)document.title=CF.title;
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
if(!modosu()){setup();zu(true)}
})()
};
