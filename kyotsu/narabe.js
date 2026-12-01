/* クロトレの共通部品：並べかえの札を並べる所（枠・空き・入れた札・下の札）と、その動き。2026-12-01 共通部品化 番号4 の③（質問BJ ア）。見た目は kyotsu/narabekae.css。
   正＝このファイル。手で直すのはここだけ。直したら 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py で index.html（＝student.html）と kyotsu/toku_app.js の印 KT-NB の間に入れる。
   決まり（全部の画面で同じ）：
     ・下の札を押すと、枠のいちばん前の空きに入る。入れた札は下のその場に薄く残る（押せない）。
     ・枠の札を押すと下に戻る。後ろの札は前に詰まる（keep のときは空きのまま＝単語タブ。語の途中の空白や ' の前後がずれないように）。
     ・枠の札はドラッグで入れかえられる。枠の外（まわり 16px より外）へ出して離すと下に戻る。
     ・答え合わせのしかた（これでいい・まとめて採点・全部入ると答え合わせ）は使う側が決める（onChange で受け取る）。
   ktNarabe.mount(枠, 下, o) → {get(), set(ids, toks), lock(真偽), draw()}。ktNarabe.html(o) → {slots, bank}（最初の画面と、動かさない画面の HTML）。
   o：p（クラスの頭 'ro'|'eo'）・toks（下の札の字・並びのまま）・n（空きの数）・ids（入れた札の番号。keep なら長さ n で空きは null）・keep・pre・post（枠の外の動かない語）・
      lay（keep のとき：[{fx:'字',cls:'クラス'} か 'S'] の並び。'S' が空き）・tc(字)（札に足すクラス）・chipTag・slTag（'div'|'span'|'button'）・
      ak（真なら札と空きに data-s／data-ec を付ける形：'s'＝data-s（単語タブ）・'ec'＝data-ec（部品））・tokAttr（'et'＝data-et・'i'＝data-i・''）・dis（全部押せない）・onChange(ids)。 */
(function(){
  function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function pack(S){var a=S.filter(function(x){return x!=null;});return a;}
  function slotsHtml(o,S){var p=o.p,h='',tc=o.tc||function(){return '';},ct=o.chipTag||'div',st=o.slTag||'div';
    var lay=o.lay||[].concat(o.pre?[{fx:o.pre,cls:p+'-fx pre'}]:[],Array(o.n).fill('S'),o.post?[{fx:o.post,cls:p+'-fx'+(o.p==='ro'?' post':'')}]:[]);
    var k=0;lay.forEach(function(L){
      if(L!=='S'){h+='<span class="'+L.cls+'">'+E(L.fx)+'</span>';return;}
      var i=S[k],a=o.ak==='s'?' data-s="'+k+'"':(o.ak==='ec'&&i!=null?' data-ec="'+k+'"':'');
      if(i!=null){var t=o.toks[i],x=tc(t);h+='<'+ct+(ct==='button'?' type="button"':'')+' class="'+p+'-chip'+(x?' '+x:'')+'"'+a+(o.ak?'':' data-t="'+E(t)+'"')+(ct==='button'&&o.dis?' disabled':'')+'>'+E(t)+'</'+ct+'>';}
      else h+='<'+st+' class="'+p+'-sl"'+(o.ak==='s'?a:'')+'></'+st+'>';
      k++;});
    return h;}
  function bankHtml(o,S){var p=o.p,tc=o.tc||function(){return '';},used={};S.forEach(function(i){if(i!=null)used[i]=1;});
    return o.toks.map(function(t,i){var x=tc(t),a=o.tokAttr==='et'?' data-et="'+i+'"':o.tokAttr==='i'?' data-i="'+i+'"':'';
      return '<button type="button" class="'+p+'-tok'+(x?' '+x:'')+'"'+a+((o.dis||used[i])?' disabled':'')+'>'+E(t)+'</button>';}).join('');}
  function norm(o,ids){var S=[];for(var k=0;k<o.n;k++)S.push(ids&&ids[k]!=null&&ids[k]>=0?ids[k]:null);return o.keep?S:pack(S).concat(Array(o.n).fill(null)).slice(0,o.n);}
  function html(o){var S=norm(o,o.ids);return {slots:slotsHtml(o,S),bank:bankHtml(o,S)};}
  function mount(sl,bk,o){var S=norm(o,o.ids),locked=!!o.dis,drag=null,p=o.p;
    function out(){return o.keep?S.slice():pack(S);}
    function changed(){if(o.onChange)o.onChange(out());}
    function draw(){sl.innerHTML=slotsHtml(o,S);bk.innerHTML=bankHtml(o,S);bind();}
    function chips(){return [].filter.call(sl.children,function(e){return e.classList.contains(p+'-chip');});}
    function slots(){return [].filter.call(sl.children,function(e){return e.classList.contains(p+'-chip')||e.classList.contains(p+'-sl');});}
    function take(k){S[k]=null;if(!o.keep)S=norm(o,pack(S));draw();changed();}
    function bind(){
      [].forEach.call(bk.children,function(b,i){b.onclick=function(){if(locked||b.disabled)return;var k=S.indexOf(null);if(k<0)return;S[k]=i;draw();changed();};});
      slots().forEach(function(c,k){if(!c.classList.contains(p+'-chip'))return;
        c.addEventListener('pointerdown',function(e){startDrag(e,c,k);});
        c.addEventListener('click',function(e){if(e.detail===0&&!locked)take(k);});});}   /* キーボードで押したとき（指・マウスは pointer の側で見る） */
    function startDrag(e,chip,k){if(locked)return;if(e.button!=null&&e.button>0)return;
      var r=chip.getBoundingClientRect(),R=sl.getRootNode&&sl.getRootNode();var host=(R&&R!==document&&R.appendChild)?R:document.body;
      var g=chip.cloneNode(true);g.className=chip.className+' ghost';g.style.left=r.left+'px';g.style.top=r.top+'px';g.style.width=r.width+'px';
      drag={chip:chip,k:k,g:g,host:host,snap:slots().map(function(c){var b=c.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2};}),dx:e.clientX-r.left,dy:e.clientY-r.top,x0:e.clientX,y0:e.clientY,moved:false,out:false,to:k};
      document.addEventListener('pointermove',onMove);document.addEventListener('pointerup',onUp);document.addEventListener('pointercancel',onUp);e.preventDefault();}
    function onMove(e){if(!drag)return;
      if(!drag.moved&&(Math.abs(e.clientX-drag.x0)>6||Math.abs(e.clientY-drag.y0)>6)){drag.moved=true;drag.host.appendChild(drag.g);drag.chip.classList.add('dragging');}
      if(!drag.moved)return;
      drag.g.style.left=(e.clientX-drag.dx)+'px';drag.g.style.top=(e.clientY-drag.dy)+'px';
      var R=sl.getBoundingClientRect(),M=16,out=(e.clientX<R.left-M||e.clientX>R.right+M||e.clientY<R.top-M||e.clientY>R.bottom+M);
      if(out!==drag.out){drag.out=out;drag.g.classList.toggle('out',out);drag.chip.classList.toggle('leaving',out);}
      if(out)return;
      var best=0,bd=Infinity,lim=o.keep?drag.snap.length:pack(S).length;
      for(var i=0;i<lim;i++){var s=drag.snap[i],d=(e.clientX-s.x)*(e.clientX-s.x)+(e.clientY-s.y)*(e.clientY-s.y)*4;if(d<bd){bd=d;best=i;}}   /* 縦のずれは重く見る（折り返しても行をまちがえない） */
      if(best===drag.to)return;drag.to=best;
      if(o.keep)return;   /* 空きを残す形は、離したところで入れかえる */
      var cs=chips().filter(function(c){return c!==drag.chip;});
      var ref=best<cs.length?cs[best]:(sl.querySelector('.'+p+'-sl')||sl.querySelector('.'+p+'-fx:last-child:not(.pre)')||null);   /* うしろへ動かすとき＝空きの前（後ろの動かない語より前） */
      sl.insertBefore(drag.chip,ref);}
    function onUp(){if(!drag)return;var d=drag;drag=null;
      document.removeEventListener('pointermove',onMove);document.removeEventListener('pointerup',onUp);document.removeEventListener('pointercancel',onUp);
      if(d.g.parentNode)d.g.parentNode.removeChild(d.g);d.chip.classList.remove('dragging');d.chip.classList.remove('leaving');
      if(!d.moved||d.out){take(d.k);return;}
      if(o.keep){if(d.to!==d.k){var t=S[d.to];S[d.to]=S[d.k];S[d.k]=t;}}
      else{var a=pack(S),v=a.splice(d.k,1)[0];a.splice(Math.min(d.to,a.length),0,v);S=norm(o,a);}
      draw();changed();}
    draw();
    return {get:out,set:function(ids,toks){if(toks)o.toks=toks;S=norm(o,ids||[]);draw();},lock:function(b){locked=!!b;},draw:draw};}
  window.ktNarabe={mount:mount,html:html};
})();
