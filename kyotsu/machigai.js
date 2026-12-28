/* kyotsu/machigai.js：先生画面「授業のチェック」の、間違えた問題を1画面で見る窓（2026-12-28 川上さん 15:15「ひとつずつ読み込みはいるのめんどい」「書くツール入れてその画面で解説できるようにしたい」・15:21「解説の画面と同じのにしてよ共通部品で」「タップでシール」・16:59 OK）。先生画面だけが読む
   ・終わった宿題を上から続けて並べる。上の宿題名を押すとそこへ動く
   ・ぐるぐる・章まとめ・まとめテスト＝生徒の採点のあとと同じ1行（toku_app.js の miru → __wrTRow → ktGyo.row）。シールをタップすると正解と解説
   ・英検・かけはし・単元別の1回分＝チェックプリントの部品（呼ぶ側の pt）
   ・書く＝kyotsu/kakikomi.js（書ける所は window.ktKpCtx で渡す）。書いた線は保存しない
   ・読むだけ。記録は送らない
   ktMiru.open({nm:生徒の名前, list:[{id,t:宿題名,s:下の行,n:間違いの数,get:→Promise(kwt_jc_miss の data),pt:function(D,入れ物)}], at:はじめに見る id, key:線の名前の頭}) */
(function(){
var W=null,L=[],run=0,A=[],tgt=null;
var CSS='#ktMi{position:fixed;inset:0;z-index:100;background:#f4f5f8;color:#16181d;display:none;flex-direction:column}#ktMi.on{display:flex}#ktMi .mih{background:#fff;border-bottom:1px solid #d5dae2;padding:8px 14px;display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap}#ktMi .mih>b{font-size:19px}#ktMi .mit{display:flex;gap:6px;flex-wrap:wrap;flex:1}#ktMi .mit button{border:1.5px solid #cbd5e1;background:#fff;border-radius:20px;padding:6px 14px;min-height:44px;font:inherit;font-size:14px;font-weight:700;color:#374151;cursor:pointer}#ktMi .mit button.on{background:#16181d;color:#fff;border-color:#16181d}#ktMi .mix{width:44px;height:44px;border-radius:50%;border:1px solid #cbd5e1;background:#fff;color:#16181d;font-size:20px;cursor:pointer}#ktMi .mis{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}#ktMi .mil{max-width:860px;margin:0 auto;padding:0 6px 110px}#ktMi .mig{padding-top:6px}#ktMi h2{font-size:18px;margin:12px 6px 8px;display:flex;gap:4px 12px;align-items:baseline;flex-wrap:wrap}#ktMi h2 small{font-size:13px;color:#5b6472;font-weight:600}#ktMi .min{margin:4px 6px 10px;font-weight:700}#ktMi .mip{background:#fff;border-radius:14px;padding:10px 12px}'
 +'@media(max-width:1100px){#ktMi .mit{flex-wrap:nowrap;overflow:auto;order:4;flex:1 1 100%}#ktMi .mit button{white-space:nowrap}#ktMi .mih>b{flex:1}}';
var e2=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
var SCSS='.app>.side,.wsbk,.wr-seen,:has(>#pv-n10){display:none!important}.app{display:block!important}.phone.wres.mi{max-width:none!important;width:100%!important;margin:0!important;padding:0!important;box-sizing:border-box;min-height:0!important;border:0!important;background:none!important;box-shadow:none!important}';
function box(){if(W)return W;var s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);W=document.createElement('div');W.id='ktMi';W.setAttribute('role','dialog');W.innerHTML='<div class="mih"><b></b><div class="mit"></div><button type="button" class="mix" aria-label="閉じる">✕</button></div><div class="mis"><div class="mil"></div></div>';document.body.appendChild(W);
  W.querySelector('.mix').onclick=close;W.querySelector('.mit').onclick=function(e){var b=e.target.closest('button');if(b)go(+b.getAttribute('data-i'));};W.querySelector('.mis').addEventListener('scroll',mark);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&W.classList.contains('on'))close();});return W;}
function close(){run++;W.classList.remove('on');document.body.style.overflow='';A.forEach(function(a){try{a.destroy&&a.destroy();}catch(e){}});A=[];W.querySelector('.mil').innerHTML='';}
var sec=function(){return [].slice.call(W.querySelectorAll('.mig'));};
function go(i){var c=W.querySelector('.mis'),s=sec()[i];if(!s)return;tgt=i;c.scrollTop+=s.getBoundingClientRect().top-c.getBoundingClientRect().top;mark();}
function mark(){var c=W.querySelector('.mis'),y=c.getBoundingClientRect().top+90,n=0;sec().forEach(function(s,i){if(s.getBoundingClientRect().top<=y)n=i;});if(tgt!=null&&c.scrollTop+c.clientHeight>=c.scrollHeight-4)n=Math.max(n,tgt);
  [].forEach.call(W.querySelectorAll('.mit button'),function(b,i){var o=i===n;if(o!==b.classList.contains('on')){b.classList.toggle('on',o);if(o&&b.parentNode.scrollWidth>b.parentNode.clientWidth)b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.offsetLeft-20;}});}
/* その回の問題の入れ物を、生徒の画面と同じ部品で作る（記録なし） */
function gg(D,h){var R=_wsRowsFromPreview_(D),G=ggBuildData({materials:[R.mat],parts:R.parts,words:R.words},{lazy:true}),m=G.pid&&G.pid[D.part_id];if(!m||!D.body)return null;
  ggFillWords(G,(D.body.words||[]).map(function(w,i){return Object.assign({display_order:i+1},w,{part_id:D.part_id});}));
  var t=document.createElement('div');t.style.cssText='position:absolute;left:-9999px;width:800px';document.body.appendChild(t);
  try{return ggShellMount(t,G,{preview:true,noList:true,grade:D.grade||'',imgBase:'guru/',libV:KYOTSU_V,tstateOf:function(){return null;},loadParts:function(){return Promise.resolve([]);}}).paperMount(m.k==='CT'?'ct':'part',m.pid,m.r,h);}finally{t.remove();}}
function mt(D,J,h){var T=JSON.parse(JSON.stringify(J.T));T.items=J.items;T.part_id=D.part_id;return tokuMount(h,{UNIT_TITLE:D.title||'',PATS:[],TEST:T,POOL:J.pool||{},BACKN:J.backn||{}},{katexCss:'kyotsu/katex/katex.min.css',dark:false,book:'',shuffle:false,innerBack:false,tkey:'ktmi_'+D.part_id,startPid:D.part_id,en:true,ekmt:true,audioBase:'',preview:true});}
function one(x,g){var bx=document.createElement('div');g.appendChild(bx);var say=function(t){bx.innerHTML='<p class="min">'+e2(t)+'</p>';};
  return x.get().then(function(D){
    if(D.kind!=='gg'&&D.kind!=='mt'){bx.className='mip jc-mv';x.pt(D,bx);return;}
    var S=D.state;if(!S){say('この回の答えの記録なし');return;}
    return (D.kind==='mt'?_ekMtJson_(D.part_id,S.at):Promise.resolve(null)).then(function(J){
      var api=J?mt(D,J,bx):gg(D,bx);if(!api){say('この回が教材の中に見つかりません');return;}A.push(api);
      var st=document.createElement('style');st.textContent=SCSS;bx.shadowRoot.appendChild(st);
      var r=api.miru({ans:S.ans,sk:S.sk,perm:S.perm,no:S.miss_no,miss:D.miss});
      if(!r||r.old||!r.n){var p=document.createElement('p');p.className='min';p.textContent=r&&r.old?'前の版（'+r.old+'問）のテストなので、問題を出せません':'どの問題を間違えたかの記録なし';bx.remove();g.appendChild(p);return;}
      bx.__sh=bx.shadowRoot;});
  })['catch'](function(e){bx.remove();var p=document.createElement('p');p.className='min';p.textContent='開けませんでした（'+String(e&&e.message||e)+'）';g.appendChild(p);});}
function open(o){box();close();var me=++run;L=o.list;tgt=null;W.querySelector('.mih b').textContent=o.nm;W.querySelector('.mit').innerHTML=L.map(function(x,i){return '<button type="button" data-i="'+i+'">'+e2(x.t)+'　'+x.n+'問</button>';}).join('');
  var l=W.querySelector('.mil');l.innerHTML='<div class="min" style="padding:40px 0;text-align:center">読み込み中…</div>';W.classList.add('on');document.body.style.overflow='hidden';W.__k=o.key||'';
  Promise.all([_ggLoadLibs_()].concat(L.map(function(x){return x.get().catch(function(){});}))).then(function(){if(me!==run)return;
    l.innerHTML='';return L.reduce(function(p,x,i){return p.then(function(){if(me!==run)return;var g=document.createElement('section');g.className='mig';g.innerHTML='<h2>'+e2(x.t)+'<small>'+e2(x.s)+'</small></h2>';l.appendChild(g);return one(x,g);});},Promise.resolve());
  }).then(function(){if(me!==run)return;var i=0;L.forEach(function(x,n){if(x.id===o.at)i=n;});requestAnimationFrame(function(){if(me===run)go(i);});},function(e){if(me===run)l.innerHTML='<p class="min">開けませんでした（'+e2(e&&e.message||e)+'）</p>';});}
/* 書ける所（kakikomi.js が見る） */
window.ktKpCtx=function(){if(!W||!W.classList.contains('on'))return null;var a=[];sec().forEach(function(g,i){var h=[].filter.call(g.children,function(c){return c.shadowRoot;})[0],E=h?h.shadowRoot.querySelectorAll('.wr-q'):g.querySelectorAll('.mip');[].forEach.call(E,function(e,n){a.push({e:e,k:'mi|'+W.__k+'|'+(L[i]||{}).id+'|'+n});});});return a.length?{a:a,sc:W.querySelector('.mis'),top:1}:null;};
window.ktMiru={open:open,close:close};
})();
