/* kyotsu/ichiran.js：一覧の「回のマスのあるパートの行」（英検のパート・英検のまとめテスト・ぐるぐるのパート・入試パターン・章まとめテスト）を描く部品。
   2026-12-16 18:29 川上さん「C推奨で」＝段5 の 5-1（仕様書 KWT_生徒アプリ.md【2026-12-12】段5）。前は index.html の _ekpHtml_・_ekpBind_・_ggTag_・_ggRowHtml_ にあった（12-12 段1）。
   正＝このファイル → gyo_kumikomu.py が印 KT-IC の間に入れる（index.html・student.html。段5-2 で teacher.html にも）。手で直すのはここだけ。
   ページごとにちがう働きは env で渡す（渡さなければ何もしない）：
     env.open()＝開いている行の名前の配列／env.save(配列)＝覚える／env.go(要素)＝回のマス・→ を押したとき／env.ruby(字,教科)＝ふりがな付きの HTML
   ・ktIchi.ekp(o,env)＝パートの行の HTML。o.k＝開閉を覚える名前・o.cls＝足す class・o.nm＝名前の所の HTML・o.dots＝[[できたか,名前],…]・o.go＝右の → の HTML・
       o.note＝開いた所の頭・o.subs＝[{attr,bt(a1|a2),lab,tag,done,cls,nwl}]（2つずつ1行）・o.foot＝開いた所のおしり
   ・ktIchi.bind(入れ物,env)＝行の見出しで開閉・→ と回のマスで env.go
   ・ktIchi.ggTag(x)＝ぐるぐるの回の札／ktIchi.ggRow(r,教科,env)＝ぐるぐるのパートの行（r＝gg_shell.js の model() の行） */
(function(){
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
 function opn(env){try{var o=env&&env.open?env.open():[];return Array.isArray(o)?o:[];}catch(e){return [];}}
 function done(h){return !!(window.ktFuda&&ktFuda.isDone(h));}
 function ekp(o,env){var op=opn(env).indexOf(String(o.k))>=0,S=o.subs||[],sb='';
  S.forEach(function(x,i){sb+=(i%2===0?'<div class="ekpr">':'')+'<div class="nqp ekp-s'+(x.cls?' '+x.cls:'')+(done(x.tag)?' ekp-ok':'')+'"'+(x.attr||'')+'><div class="nqp-nm"><span class="ebtag '+x.bt+'">'+x.lab+'</span>'+(x.nwl||'')+'</div>'+x.tag+(x.done?'':'<span class="ncf-go"><i class="ti ti-arrow-right"></i></span>')+'</div>'+((i%2===1||i===S.length-1)?'</div>':'');});
  return '<div class="ekp'+(o.cls?' '+o.cls:'')+(op?' open':'')+'" data-ekp="'+esc(String(o.k))+'"><div class="nqp ekp-h"><div class="nqp-nm hz">'+o.nm+'</div>'
    +'<span class="ekp-ds">'+(o.dots||[]).map(function(d){return '<span class="ekp-d'+(d[0]?' on':'')+'">'+d[1]+'</span>';}).join('')+'</span>'
    +(o.go||'')+'<i class="ti ti-chevron-down ekp-arw"></i></div><div class="ekp-b">'+(o.note||'')+sb+(o.foot||'')+'</div></div>';}
 function bind(w,env){var go=function(el){try{if(env&&env.go)env.go(el);}catch(e){}};
  w.querySelectorAll('.ekp-h').forEach(function(h){h.onclick=function(ev){ev.stopPropagation();var g=h.parentNode;g.classList.toggle('open');var o=opn(env);var k=g.getAttribute('data-ekp');var i=o.indexOf(k);if(g.classList.contains('open')){if(i<0)o.push(k);}else if(i>=0)o.splice(i,1);try{if(env&&env.save)env.save(o);}catch(e){}};
    var g2=h.querySelector('.ekp-go');if(g2)g2.onclick=function(ev){ev.stopPropagation();go(g2);};});
  w.querySelectorAll('.nqp:not(.ekp-h)').forEach(function(prow){prow.onclick=function(ev){ev.stopPropagation();go(prow);};});}
 function ggTag(x){if(x.k==='soon')return '<span class="ncf-soon">準備中</span>';
  if(x.k==='done'||x.k==='pass')return ktFuda.done(esc(x.txt));
  if(x.k==='mada')return '<span class="utag"><i class="ti ti-player-play"></i>まだ</span>';
  return '<span class="utag warn"><i class="ti ti-pencil"></i><span>'+esc(x.txt)+(x.sm?'<small style="display:block;font-size:10px">'+esc(x.sm)+'</small>':'')+'</span></span>';}
 /* パートの番号と名前の頭（2026-12-26）：No.21 ① 〜。番号の無い返事のときは今までどおり ① だけ */
 function ggNo(r){return r.pno?'<span class="pno">'+esc(r.pno)+'</span>':(r.maru?'<span class="pno">'+r.maru+'</span>':'');}
 function ggMr(r){return r.pno&&r.maru?r.maru+' ':'';}
 /* 入試パターンの札（2026-12-30 22:14 川上さん。決まり＝ぐるぐる_作り方の決まり.md「2026-11-15 18:02」緑の帯・薄い緑の地・的の札。12-12 に一覧をホームへ移したときに、枠だけの［入試］になっていた）。r.gt＝絞り込みの中（札のかわりに学年の札） */
 function nyFuda(r,rb){return r.gt?'<span class="ebtag a2 nygt">'+esc(r.gt)+'</span>':'<span class="nyl"><span class="nypill"><i class="ti ti-target"></i>'+rb('入試パターン')+'</span></span>';}
 function ggRow(r,subj,env){var kd=r.t==='ct'?'c':'p',rb=function(t){try{return env&&env.ruby?env.ruby(t,subj):esc(t);}catch(e){return esc(t);}};
  if(!r.ready)return '<div class="nqp'+(r.t==='ny'?' ekny':'')+'" style="cursor:default;opacity:.6"><div class="nqp-nm hz">'+(r.t==='ny'?nyFuda(r,rb)+ggNo(r):'<span class="imps"></span>'+ggNo(r))+'<span class="nqp-t">'+ggMr(r)+rb(r.main)+'</span></div><span class="ncf-soon">準備中</span></div>';
  var nm=r.t==='ct'?'<span class="ekmt-pill"><i class="ti ti-trophy"></i></span><span class="nqp-t">'+esc(r.tw)+'　'+rb(r.name)+'</span>'
    :r.t==='ny'?nyFuda(r,rb)+ggNo(r)+'<span class="nqp-t">'+rb(r.main)+(r.sub?'<small style="display:block;font-weight:400">'+esc(r.sub)+'</small>':'')+'</span>'
    :'<span class="imps"'+(r.imp?' aria-label="重要マーク">◆':'>')+'</span>'+ggNo(r)+(r.kaiwa?'<span class="ebtag a2" style="margin-right:6px">会話</span>':'')+(r.tk?'<span class="nyl"><span class="ebtag a2">'+rb('定期テスト対策')+'</span></span>':'')+'<span class="nqp-t">'+ggMr(r)+rb(r.main)+(r.sub?'<small style="display:block;font-weight:400">'+esc(r.sub)+'</small>':'')+'</span>';
  var on=function(x){return x.k==='done'||x.k==='pass';},nw=null;r.rounds.forEach(function(x){if(x.nw&&!nw)nw=x;});
  return ekp({k:'GG:'+r.id,cls:'gg6'+(r.t==='ct'?' ekmt':r.t==='ny'?' ekny':r.tk?' ektk':''),nm:nm,dots:r.rounds.map(function(x){return [on(x),x.lab];}),
    go:nw?'<span class="ncf-go ekp-go" data-ggo="'+kd+'|'+esc(r.id)+'|'+nw.R+'" title="'+esc(nw.lab)+' を始める"><i class="ti ti-arrow-right"></i></span>':'',
    note:r.t==='ct'?'<div class="ekmt-note">1回 '+r.nq+'問・'+r.min+'分・80点で合格</div>':'',
    subs:r.rounds.map(function(x){return {attr:x.k==='soon'?' style="cursor:default;opacity:.55"':' data-ggo="'+kd+'|'+esc(r.id)+'|'+x.R+'"',bt:/1$/.test(x.R)?'a1':'a2',lab:x.lab,tag:ggTag(x),done:on(x)||x.k==='soon'};}),
    foot:r.t!=='ct'?'<button type="button" class="gtodo-gg" data-todo="'+esc(r.id)+'">＋ やることに<ruby>入<rt class="uf">い</rt></ruby>れる</button>':''},env);}
 window.ktIchi={v:'20261230c',ekp:ekp,bind:bind,ggTag:ggTag,ggRow:ggRow};
})();
