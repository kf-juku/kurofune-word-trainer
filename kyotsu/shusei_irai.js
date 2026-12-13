/* kyotsu/shusei_irai.js：プレビューから修正依頼（先生用）。2026-12-14 川上さん 12-13 22:41・12-14 01:05・01:31・01:35・01:42。
   正＝このファイル → gyo_kumikomu.py が印 KT-SI の間に入れる（index.html・student.html・teacher.html）。解く画面の部品（kyotsu/toku_app.js）は、ページのこの部品（window.ktSi）を呼ぶだけ。
   目的：依頼を出す人が「どれのことか」を文で説明しなくて済むようにする。
   使い方：ktSi.open(ctx,{into:要素})。ctx＝{kyozai:教材の名前, part:No. とパート, nanmon:何問目, hikae:送ったときの中身の控え, ids:{…}}。
     into があればその要素のすぐ下に欄を開く（一覧の形）。無ければ画面の下のバーのすぐ上に開く（黒いバーの形）。
   送る所はページが決める：ktSi.send=function(b){…return call(b);}（GAS bug_report＝生徒の知らせと同じ箱）。
   送れる条件：札か文のどちらかがある。札が「その他」だけのときは文が要る（01:42「推奨で」）。 */
(function(){
 var FUDA=['問題','選択肢','答え','解説','図・音','その他'];
 var CSS='.kt-si,.kt-si-btn,.kt-si-mask{--si-bg:var(--surface,#fff/*iro:予備*/);--si-ink:var(--ink,var(--text,#15161a/*iro:予備*/));--si-sub:var(--sub,var(--text-muted,#6b717c/*iro:予備*/));--si-line:var(--border,rgba(128,128,128,.45)/*iro:予備*/);--si-ac:var(--accent,var(--kwt-blue,#0a6cff/*iro:予備*/));--si-on:#fff/*iro:塗りの上*/;--si-ng:var(--ng,#d13a22/*iro:予備*/);--si-mask:rgba(0,0,0,.35)/*iro:影*/;--si-sh:0 8px 30px rgba(0,0,0,.25)/*iro:影*/;}'
  +'.kt-si-btn{font:inherit;font-size:12px;font-weight:700;line-height:1;padding:5px 10px;border-radius:8px;border:1px solid var(--si-line);background:var(--si-bg);color:var(--si-ink);cursor:pointer;white-space:nowrap;}'
  +'.kt-si-btn.on{border-color:var(--si-ac);box-shadow:0 0 0 2px var(--si-ac);}'
  +'.kt-si-mask{position:fixed;inset:0;z-index:99998;background:var(--si-mask);}'
  +'.kt-si{box-sizing:border-box;background:var(--si-bg);color:var(--si-ink);border:1.5px solid var(--si-ac);border-radius:12px;padding:12px 14px;font-size:13px;line-height:1.6;text-align:left;white-space:normal;}'
  +'.kt-si.fl{position:fixed;z-index:99999;left:50%;transform:translateX(-50%);bottom:54px;width:min(560px,calc(100vw - 16px));max-height:calc(100vh - 70px);overflow:auto;box-shadow:var(--si-sh);}'
  +'.kt-si.in{margin:8px 0 4px;}'
  +'.kt-si *{box-sizing:border-box;}'
  +'.kt-si-t{font-size:14px;font-weight:700;}'
  +'.kt-si-w{font-size:12px;color:var(--si-sub);margin:2px 0 8px;word-break:break-all;}'
  +'.kt-si-l{font-size:12px;font-weight:700;margin:0 0 4px;}'
  +'.kt-si-f{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px;}'
  +'.kt-si-f button{font:inherit;font-size:13px;font-weight:700;line-height:1;padding:8px 12px;border-radius:999px;border:1.5px solid var(--si-line);background:var(--si-bg);color:var(--si-ink);cursor:pointer;}'
  +'.kt-si-f button[aria-pressed="true"]{background:var(--si-ac);border-color:var(--si-ac);color:var(--si-on);}'
  +'.kt-si textarea{display:block;width:100%;min-height:64px;font:inherit;font-size:14px;line-height:1.6;padding:8px 10px;border:1px solid var(--si-line);border-radius:8px;background:var(--si-bg);color:var(--si-ink);resize:vertical;}'
  +'.kt-si-n{font-size:12px;color:var(--si-sub);min-height:1.6em;margin:4px 0 0;}'
  +'.kt-si-n.ng{color:var(--si-ng);font-weight:700;}'
  +'.kt-si-b{display:flex;justify-content:flex-end;gap:8px;margin-top:6px;}'
  +'.kt-si-b button{font:inherit;font-size:14px;font-weight:700;line-height:1;padding:10px 18px;border-radius:9px;border:1px solid var(--si-line);background:var(--si-bg);color:var(--si-ink);cursor:pointer;}'
  +'.kt-si-b button.go{background:var(--si-ac);border-color:var(--si-ac);color:var(--si-on);}'
  +'.kt-si-b button:disabled{opacity:.45;cursor:default;}';
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function css(){if(document.getElementById('kt-si-css'))return;var st=document.createElement('style');st.id='kt-si-css';st.textContent=CSS;document.head.appendChild(st);}
 /* 送れるか。返すのは '' （送れる）か、送れないわけの文 */
 function dame(tags,txt){txt=String(txt||'').trim();
  if(!tags.length&&!txt)return '札を選ぶか、直したい内容を書いてください';
  if(!txt&&tags.length===1&&tags[0]==='その他')return '「その他」だけのときは、内容を書いてください';
  return '';}
 /* どこのことか（1行）。パートの名前が教材の名前で始まっていたら、教材の名前は重ねない */
 function doko(c){var k=String(c.kyozai||''),p=String(c.part||'');if(k&&p.indexOf(k)===0)k='';return [k,p,String(c.nanmon||'')].filter(function(x){return x;}).join(' ／ ');}
 /* 送る中身（GAS bug_report の形）。ページの決まり（名前・版）は ktSi.send の中でページが足す */
 function nakami(c,tags,txt){txt=String(txt||'').trim();var L=[];
  if(tags.length)L.push('【どれのこと】'+tags.join('・'));
  L.push('【依頼】'+(txt||'（文なし）'));
  if(c.hikae)L.push('【送ったときの中身】'+String(c.hikae).slice(0,1200));
  var dg={kind:'shusei_irai',tags:tags,ids:c.ids||{},where:doko(c),page:String(location.pathname||'').split('/').pop()+String(location.hash||'').slice(0,60)};
  return {action:'bug_report',screen:c.screen||'教材プレビュー',category:('先生からの修正依頼 ／ '+doko(c)).slice(0,200),message:L.join('\n').slice(0,2000),
   user_agent:navigator.userAgent,report_id:'SI_'+Date.now()+'_'+Math.random().toString(36).slice(2,10),diag:JSON.stringify(dg)};}
 /* 問題の1行（words の行の形）から、送ったときの中身の控えを作る */
 function hikae(w){if(!w)return '';var P=[],a=function(l,v){if(Array.isArray(v))v=v.join('・');v=String(v==null?'':v).replace(/\s+/g,' ').trim();if(v)P.push(l+'：'+v.slice(0,300));};
  a('答え',w.english);a('問題文',w.ask||w.japanese);if(w.ask&&w.japanese)a('日本語',w.japanese);a('選択肢',w.choices);a('誤答',w.choices_ja);a('解説',w.kaisetsu);a('形',w.qtype);return P.join(' ／ ');}
 var cur=null;
 function close(){if(!cur)return;try{if(cur.mask)cur.mask.remove();cur.box.remove();if(cur.btn)cur.btn.classList.remove('on');}catch(e){}cur=null;}
 function open(ctx,opt){
  css();close();ctx=ctx||{};opt=opt||{};
  var box=document.createElement('div');box.className='kt-si '+(opt.into?'in':'fl');
  box.innerHTML='<div class="kt-si-t">この問題の修正依頼</div>'
   +'<div class="kt-si-w">'+esc(doko(ctx)||'（場所の名前なし）')+'（自動で付きます）</div>'
   +'<div class="kt-si-l">どれのこと？（いくつでも）</div>'
   +'<div class="kt-si-f">'+FUDA.map(function(f){return '<button type="button" aria-pressed="false" data-f="'+esc(f)+'">'+esc(f)+'</button>';}).join('')+'</div>'
   +'<textarea placeholder="どう直したいか（札を選べば、空のままでも送れます）"></textarea>'
   +'<div class="kt-si-n"></div>'
   +'<div class="kt-si-b"><button type="button" data-a="x">やめる</button><button type="button" class="go" data-a="go">送る</button></div>';
  var mask=null;
  if(opt.into){opt.into.appendChild(box);}
  else{mask=document.createElement('div');mask.className='kt-si-mask';document.body.appendChild(mask);document.body.appendChild(box);}
  cur={box:box,mask:mask,btn:opt.btn||null};if(opt.btn)opt.btn.classList.add('on');
  var ta=box.querySelector('textarea'),note=box.querySelector('.kt-si-n'),go=box.querySelector('[data-a="go"]'),busy=false,touched=false;
  var tags=function(){return [].map.call(box.querySelectorAll('.kt-si-f [aria-pressed="true"]'),function(b){return b.getAttribute('data-f');});};
  var sync=function(){var d=dame(tags(),ta.value);go.disabled=busy||!!d;note.className='kt-si-n';note.textContent=(d&&touched)?d:'';};
  [].forEach.call(box.querySelectorAll('.kt-si-f button'),function(b){b.onclick=function(){touched=true;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');sync();};});
  ta.oninput=function(){touched=true;sync();};
  box.querySelector('[data-a="x"]').onclick=close;
  if(mask)mask.onclick=function(){if(busy||String(ta.value||'').trim()||tags().length)return;close();};   /* 書きかけ・選びかけは外を押しても消さない */
  go.onclick=function(){
   var d=dame(tags(),ta.value);if(busy||d){touched=true;sync();return;}
   if(typeof window.ktSi.send!=='function'){note.className='kt-si-n ng';note.textContent='この画面からは送れません（送る所が決まっていません）';return;}
   busy=true;go.textContent='送っています…';sync();
   var b=nakami(ctx,tags(),ta.value);
   var ng=function(r){busy=false;go.textContent='送る';sync();note.className='kt-si-n ng';note.textContent='送れませんでした'+((r&&r.error)?'：'+r.error:'')+'。もう一度［送る］を押してください';};   /* 成功と偽らない。同じ report_id で送り直すので2行にならない */
   var me=cur;
   Promise.resolve().then(function(){return window.ktSi.send(b);}).then(function(r){
    if(!(r&&r.ok&&r.data&&(r.data.id||r.data.duplicate))){ng(r);return;}
    box.innerHTML='<div class="kt-si-t">送りました</div><div class="kt-si-w">バグ報告の一覧に入りました。'+esc(doko(ctx))+'</div><div class="kt-si-b"><button type="button" data-a="x">閉じる</button></div>';
    box.querySelector('[data-a="x"]').onclick=close;
    setTimeout(function(){if(cur===me)close();},2500);
   },function(){ng(null);});
  };
  sync();
  if(!opt.into){try{ta.focus();}catch(e){}}else{try{box.scrollIntoView({block:'nearest'});}catch(e){}}
  return box;
 }
 window.ktSi={FUDA:FUDA,open:open,close:close,dame:dame,doko:doko,nakami:nakami,hikae:hikae,send:null,
  /* 一覧の形のボタン（文字列）。黒いバーの形のボタンは barBtn(バーの要素, 押したとき) */
  btnHtml:function(attr){css();return '<button type="button" class="kt-si-btn" '+(attr||'')+'>✎ 修正依頼</button>';},
  barBtn:function(bar,onTap,before){var b=document.createElement('button');b.type='button';b.id='pv-si';b.textContent='✎ 修正依頼';
   b.style.cssText='font:inherit;font-weight:700;line-height:1;padding:6px 11px;border-radius:999px;border:1.5px solid currentColor;background:transparent;color:inherit;cursor:pointer;white-space:nowrap;flex:none';
   bar.insertBefore(b,before||null);b.onclick=function(){try{onTap();}catch(e){try{console.log(e);}catch(e2){}}};return b;}};
})();
