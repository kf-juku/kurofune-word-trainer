/* クロトレの共通部品：図を大きく見る（指2本で拡大・縮小・動かす）。2027-01-02（川上さん 修正メモ箱 2v6z「社会の図でつかむと要点のまとめ、拡大できない タップしてか、ピンチしてか、共通部品で」）。
   正＝このファイル。今使う所＝社会（shakai/sk.js）。ほかの画面で使うときも、この部品を読む（別の拡大の画面を作らない）。
   ktKaku.open(el)      … el（svg・img など）の写しを全画面で開く。指2本・ホイール・［＋］［−］で大きさ、指1本・マウスで動かす。× か外を押すか Esc で閉じる
   ktKaku.tap(root,sel)  … root の中の sel を、押すか、指2本で広げると open する。root は画面を描き直しても残る要素
   ktKaku.pinch(el,{get,set}) … その場で大きくする（全画面にしない。穴うめなど、大きくしたまま押す所がある物）。get()＝今の倍率・set(倍率,指の中心x,y) を呼ぶ側が持つ
   親の画面（student.html）が user-scalable=no なので、ブラウザの拡大は効かない。そのため指の動きをここで読む */
(function(){
 if(window.ktKaku)return;
 var st=document.createElement('style');st.textContent='.ktkk{position:fixed;inset:0;z-index:9000;background:#fff;touch-action:none;overflow:hidden}.ktkk>div{position:absolute;left:0;top:0;transform-origin:0 0}.ktkk>div>*{display:block;width:100%!important;height:auto!important;max-width:none!important;margin:0!important}.ktkk button{position:absolute;width:48px;height:48px;border-radius:24px;border:1.5px solid #59606c;background:#fff;color:#1f2329;font:700 24px/1 sans-serif;cursor:pointer;touch-action:manipulation}.ktkk .x{right:10px;top:calc(env(safe-area-inset-top,0px) + 10px)}.ktkk .p{right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 68px)}.ktkk .m{right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px)}';document.head.appendChild(st);
 var V=null;
 function two(e){var a=e.touches[0],b=e.touches[1];return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1}}
 function close(){if(!V)return;V.o.remove();V=null;document.documentElement.style.overflow=''}
 function draw(){var W=innerWidth,H=innerHeight,w=V.w*V.s,h=V.h*V.s;V.x=w<=W?(W-w)/2:Math.min(0,Math.max(W-w,V.x));V.y=h<=H?(H-h)/2:Math.min(0,Math.max(H-h,V.y));V.b.style.width=w+'px';V.b.style.transform='translate('+V.x+'px,'+V.y+'px)'}   /* 幅を変える＝線と字がぼやけない */
 function zoom(s,px,py){s=Math.max(1,Math.min(6,s));V.x=px-(px-V.x)*s/V.s;V.y=py-(py-V.y)*s/V.s;V.s=s;draw()}
 function size(){var r=V.r,W=innerWidth-16,H=innerHeight-16;V.w=Math.min(W,H*r);V.h=V.w/r}
 function open(el){close();var q=el.getBoundingClientRect();if(!q.width||!q.height)return;var o=document.createElement('div'),b=document.createElement('div'),c=el.cloneNode(true);o.className='ktkk';o.setAttribute('role','dialog');o.setAttribute('aria-label','図を大きく見る');
  /* 図の中の模様（pattern・clipPath）は、元の図と同じ id のまま使える（元の図は画面に残っている） */
  c.removeAttribute('width');c.removeAttribute('height');b.appendChild(c);o.appendChild(b);o.insertAdjacentHTML('beforeend','<button class="x" aria-label="閉じる">×</button><button class="p" aria-label="大きく">＋</button><button class="m" aria-label="小さく">−</button>');document.body.appendChild(o);document.documentElement.style.overflow='hidden';
  V={o:o,b:b,r:q.width/q.height,s:1,x:0,y:0,g:null};size();draw();
  o.addEventListener('click',function(e){e.stopPropagation();var t=e.target.closest('button');if(t){if(t.className==='x')close();else zoom(V.s*(t.className==='p'?1.5:1/1.5),innerWidth/2,innerHeight/2);return}if(e.target===o&&!V.mv)close()});
  o.addEventListener('wheel',function(e){e.preventDefault();zoom(V.s*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY)},{passive:false});
  o.addEventListener('mousedown',function(e){if(e.target.closest('button'))return;e.preventDefault();V.mv=0;V.g={m:1,x:e.clientX-V.x,y:e.clientY-V.y,x0:e.clientX,y0:e.clientY}})}
 addEventListener('mousemove',function(e){if(!V||!V.g||!V.g.m)return;if(Math.hypot(e.clientX-V.g.x0,e.clientY-V.g.y0)>6)V.mv=1;V.x=e.clientX-V.g.x;V.y=e.clientY-V.g.y;draw()});
 addEventListener('mouseup',function(){if(V&&V.g&&V.g.m)V.g=null});
 /* 指の動きは document で読む：広げ始めた指が元の図の上にあっても、開いた画面がそのまま付いてくる */
 document.addEventListener('touchstart',function(e){if(!V)return;if(e.touches.length===2){var t=two(e);V.g={d:t.d,s:V.s,x:t.x,y:t.y};V.mv=1}else if(e.touches.length===1){V.mv=0;V.g={o:1,x:e.touches[0].clientX,y:e.touches[0].clientY}}},{passive:true});
 document.addEventListener('touchmove',function(e){if(!V||!V.g||V.g.m)return;if(e.cancelable)e.preventDefault();
  if(e.touches.length>=2&&V.g.d){var t=two(e);V.x+=t.x-V.g.x;V.y+=t.y-V.g.y;V.g.x=t.x;V.g.y=t.y;zoom(V.g.s*t.d/V.g.d,t.x,t.y)}
  else if(e.touches.length===1&&V.g.o){var a=e.touches[0],dx=a.clientX-V.g.x,dy=a.clientY-V.g.y;if(Math.hypot(dx,dy)>6)V.mv=1;V.x+=dx;V.y+=dy;V.g.x=a.clientX;V.g.y=a.clientY;draw()}},{passive:false});
 document.addEventListener('touchend',function(e){if(!V||!V.g||V.g.m)return;V.g=e.touches.length===1?{o:1,x:e.touches[0].clientX,y:e.touches[0].clientY}:null});
 addEventListener('keydown',function(e){if(e.key==='Escape')close()});addEventListener('resize',function(){if(V){size();draw()}});
 window.ktKaku={v:'20270102a',open:open,close:close,
  tap:function(root,sel){root.addEventListener('click',function(e){var t=e.target.closest(sel);if(!t||!root.contains(t))return;var q=t.getBoundingClientRect(),fx=(e.clientX-q.left)/q.width,fy=(e.clientY-q.top)/q.height;open(t);
    /* 縦に持ったスマホでは、図がもう画面の幅いっぱいなので、全画面にしても大きくならない → 1.8倍で、押した所を真ん中にして開く */
    if(V&&V.w<q.width*1.4){V.s=1.8*q.width/V.w;V.x=innerWidth/2-fx*V.w*V.s;V.y=innerHeight/2-fy*V.h*V.s;draw()}});
   root.addEventListener('touchstart',function(e){if(V||e.touches.length!==2)return;var t=e.target.closest(sel);if(!t||!root.contains(t))return;open(t);if(V){var q=two(e);V.g={d:q.d,s:1,x:q.x,y:q.y};V.mv=1}},{passive:true})},
  pinch:function(el,o){var g=null;el.addEventListener('touchstart',function(e){if(e.touches.length===2){var t=two(e);g={d:t.d,s:o.get()}}},{passive:true});
   el.addEventListener('touchmove',function(e){if(!g||e.touches.length<2)return;if(e.cancelable)e.preventDefault();var t=two(e);o.set(Math.max(1,Math.min(4,g.s*t.d/g.d)),t.x,t.y)},{passive:false});
   el.addEventListener('touchend',function(e){if(e.touches.length<2)g=null});
   el.addEventListener('wheel',function(e){if(!e.ctrlKey)return;e.preventDefault();o.set(Math.max(1,Math.min(4,o.get()*(e.deltaY<0?1.1:1/1.1))),e.clientX,e.clientY)},{passive:false})}};
})();
