/* クロトレの共通部品：やること（宿題）を足す窓（2026-12-27 川上さん 11:30「先生画面とかもできれば同じにしてほしい」・11:56「DWア」。見本＝作業\20261226_修正メモ箱の見本5つ\見本_1227_1140.html）。
   生徒アプリの［＋ 追加］・先生画面の 授業のチェック［＋ 宿題を足す］・くわしい記録の「やること」の3か所が、この1つを使う。直すのはここだけ。
   形：上＝種類（毎日学習・単元別・英検・ぐるぐる）／左＝教材（同じ本は1行にまとめ、押すと開く）／右＝回（いくつでも選ぶ）／下＝提出日と［◯つを追加する］。
   使い方：ktTm.open(o)
     id      窓の要素の id（生徒アプリは td-sh＝戻るボタンの見張りが見ている）
     title   題名（エスケープずみの字）
     books   教材の一覧。[{key,title,kind:'daily'|'tan'|'eiken'|'gg',g:まとめる鍵,gl:まとめた行の名前,s:まとめた中の名前,rows:[{head:true,name,pno}|{name,cells:[{id,lab,st:''|'done'|'in'|'mine',tid}]}]}]
     sen     true＝先生（幅が広い・済みの回も選べる）
     only    {keys:[教材]}か{ids:[回]}＝その教材・その回だけ出す（生徒アプリの教材の画面から開いたとき）
     days    提出日の候補 [{n:'上の小さい字',t:'大きい字',s:'下の小さい字',b:渡す中身}]。はじめに選んである日＝d0 番目（無ければ先頭）
     cal     {min,max,b:function(日付){return 渡す中身}}＝カレンダーで選ぶ
     add     function(ids, 日の中身){return Promise<{ng:[足せなかった回], msg:出す字, close:true＝窓を閉じる}>}
     rm      function(cell){return Promise<{ok,error}>}＝自分で足した回を外す（無ければ外すボタンを出さない）
     R       '追加(ついか)' の形の字をふりがなに直す関数。無ければ（ ）の読みを取る
     load    まだ読み込み中のとき true。読めたら ktTm.set({books:…}) */
(function(){
  if(window.ktTm)return;
  var O=null,S=null,E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  var KN=[['daily','毎日学習'],['tan','単元別'],['eiken','英検・架(か)け橋(はし)'],['gg','ぐるぐる']];
  var CSS='.ktm{--k-sf:var(--surface);--k-bg:var(--bg);--k-tx:var(--ink);--k-sb:var(--sub);--k-ln:var(--line);--k-l2:var(--line2);--k-ac:var(--accent);--k-at:var(--accent-tint);--k-on:var(--surface);--k-ng:var(--ng);position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.42)/*iro:影*/;display:flex;align-items:flex-end;justify-content:center;color:var(--k-tx);font-size:15px;line-height:1.45}'
   +'.ktm.sen{--k-sf:white;--k-bg:var(--surface);--k-tx:var(--text);--k-sb:var(--text-muted);--k-ln:var(--border);--k-l2:var(--border-strong);--k-ac:var(--kwt-blue);--k-at:var(--blue-light);--k-on:white;z-index:9600;align-items:center;font-size:14px}'
   +'.ktm *{box-sizing:border-box}.ktm button{font:inherit;color:inherit;margin:0;cursor:pointer}.ktm-w{width:100%;max-width:720px;height:min(88dvh,760px);background:var(--k-bg);border-radius:18px 18px 0 0;display:flex;flex-direction:column;overflow:hidden}.ktm.sen .ktm-w{max-width:900px;width:calc(100% - 24px);height:min(90dvh,680px);border-radius:16px}'
   +'.ktm-h{display:flex;align-items:center;padding:8px 6px 4px 16px;font-size:17px;font-weight:800}.ktm-h span{flex:1}.ktm-h button{width:44px;height:44px;border:0;background:none;font-size:20px;color:var(--k-sb)}'
   +'.ktm-k{display:flex;gap:4px;background:var(--k-ln);border-radius:12px;padding:4px;margin:0 14px 10px}.ktm-k button{flex:1;border:0;background:none;border-radius:9px;min-height:44px;padding:0 2px;font-weight:700;font-size:14px;line-height:1.25;color:var(--k-sb)}.ktm.sen .ktm-k button{min-height:38px}.ktm-k button.on{background:var(--k-sf);color:var(--k-tx)}'
   +'.ktm-b{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,36%) minmax(0,1fr);border-top:1px solid var(--k-ln)}.ktm-b.n1{grid-template-columns:minmax(0,1fr)}.ktm-l,.ktm-r{overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}.ktm-l{border-right:1px solid var(--k-ln)}.ktm-r{background:var(--k-sf)}'
   +'.ktm-l button{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;text-align:left;border:0;border-bottom:1px solid var(--k-ln);background:none;padding:9px 12px;min-height:50px;font-weight:700}.ktm-l i{font-style:normal;font-size:12px;color:var(--k-sb)}.ktm-l .u{padding-left:24px;background:var(--k-sf);font-weight:500}.ktm-l .on{background:var(--k-at);color:var(--k-ac);font-weight:700}.ktm.sen .ktm-l button{min-height:42px;padding-top:6px;padding-bottom:6px}'
   +'.ktm-c{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:6px 12px;border:0;border-bottom:1px solid var(--k-ln);background:none;text-align:left;font-weight:500}.ktm-c>span{flex:1;min-width:0}.ktm.sen .ktm-c{min-height:42px}.ktm-x{flex:none;width:26px;height:26px;border:2px solid var(--k-l2);border-radius:7px;display:grid;place-items:center;color:var(--k-on);font-size:16px;font-weight:700;font-style:normal}.on>.ktm-x{background:var(--k-ac);border-color:var(--k-ac)}.ktm-c.on{background:var(--k-at);font-weight:700}.ktm-c em{flex:none;font-style:normal;font-size:12.5px;color:var(--k-sb);font-weight:500}.ktm button:disabled{cursor:default}.ktm-c:disabled{color:var(--k-sb)}.ktm-c:disabled .ktm-x{visibility:hidden}'
   +'.ktm-hd{padding:10px 12px 0;font-weight:700}.ktm-hd small{color:var(--k-sb);font-size:12.5px;margin-right:6px}.ktm-m{padding:8px 12px 10px;border-bottom:1px solid var(--k-ln)}.ktm-m>div{margin-bottom:6px;font-weight:500}'
   +'.ktm-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ktm-g button{min-height:46px;border:1.5px solid var(--k-l2);border-radius:10px;background:var(--k-sf);font-weight:700;padding:3px 4px;line-height:1.25}.ktm.sen .ktm-g button{min-height:40px}@media(min-width:561px){.ktm.sen .ktm-g.g3{grid-template-columns:none;grid-template-rows:repeat(2,auto);grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}}.ktm-g button.on{background:var(--k-ac);border-color:var(--k-ac);color:var(--k-on)}.ktm-g button small{display:block;font-size:11.5px;font-weight:500}.ktm-g button:disabled{color:var(--k-sb);border-color:var(--k-ln)}.ktm .rm{color:var(--k-ng)}'
   +'.ktm-f{border-top:1px solid var(--k-ln);background:var(--k-sf);padding:10px 14px calc(12px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap}.ktm-f .d{flex:1 1 300px;display:flex;align-items:stretch;gap:6px;overflow-x:auto}.ktm-f .d button,.ktm-f .d label{flex:none;min-height:52px;min-width:76px;border:1.5px solid var(--k-l2);border-radius:10px;background:var(--k-sf);padding:4px 9px;text-align:left;line-height:1.25;font-size:15px;font-weight:700}.ktm-f .d small{display:block;font-size:11.5px;font-weight:500;color:var(--k-sb)}.ktm-f .d .on{border-color:var(--k-ac);background:var(--k-at);color:var(--k-ac)}.ktm-f .d input{font:inherit;font-size:16px;border:0;background:none;color:inherit;width:140px;padding:0;min-height:24px}.ktm-f .t{flex:none;width:100%;font-size:13px;font-weight:700}'
   +'.ktm-go{flex:0 0 auto;min-width:170px;min-height:52px;border:0!important;border-radius:12px;background:var(--k-ac);color:var(--k-on)!important;font-size:16px!important;font-weight:800!important}.ktm-go:disabled{background:var(--k-ln);color:var(--k-sb)!important}.ktm-e{width:100%;color:var(--k-ng);font-weight:700;font-size:14px}.ktm-e:empty{display:none}.ktm-n{padding:24px 16px;color:var(--k-sb);text-align:center}.ktm.busy .ktm-b,.ktm.busy .ktm-k,.ktm.busy .d{opacity:.5;pointer-events:none}'
   +'@media(max-width:560px){.ktm-l button{padding-left:10px;padding-right:8px;font-size:14px}.ktm-l .u{padding-left:16px}.ktm-k button{font-size:12.5px}.ktm-go{flex:1 1 100%}}';
  var R=function(s){return O.R?O.R(s):String(s).replace(/\([ぁ-ん]+\)/g,'');};
  var el=function(){return O&&document.getElementById(O.id);};
  /* 今進んでいる所＝最後に終えた（または入れた）回の次。終えた回が無ければいちばん上 2026-12-25 00:44 川上さん。まとめテスト・診断テストはいちばん下にまとまっているので数えない */
  function now(rows){var last=-1,i,mt=function(r){return r.cells.some(function(c){return /^mt-/.test(c.id);});};rows.forEach(function(r,n){if(!r.head&&!mt(r)&&r.cells.some(function(c){return c.st;}))last=n;});
    if(last<0)return -1;if(rows[last].cells.some(function(c){return !c.st;}))return last;for(i=last+1;i<rows.length;i++)if(!rows[i].head)return i;return last;}
  function bks(){var o=O.only;return (O.books||[]).filter(function(b){return !o||(o.keys?o.keys.indexOf(b.key)>=0:b.rows.some(function(r){return (r.cells||[]).some(function(c){return o.ids.indexOf(c.id)>=0;});}));});}
  function rowsOf(b){var o=O.only,k=[];if(!o||!o.ids)return b.rows;b.rows.forEach(function(r,i){if(r.head||!r.cells.some(function(c){return o.ids.indexOf(c.id)>=0;}))return;for(var j=i-1;j>=0;j--)if(b.rows[j].head){if(k.indexOf(b.rows[j])<0)k.push(b.rows[j]);break;}k.push(r);});return k;}
  function first(k){var a=bks().filter(function(b){return b.kind===k;})[0];S.k=k;S.b=a?a.key:'';S.g=a?(a.g||''):'';}
  function sel(){var a=[];(O.books||[]).forEach(function(b){b.rows.forEach(function(r){(r.cells||[]).forEach(function(c){if(S.on[c.id]&&a.indexOf(c.id)<0)a.push(c.id);});});});return a;}
  function cell(c,nm,big){
    var on=!!S.on[c.id],w=c.st==='done'?R('済(す)み'):c.st==='in'?R('入(はい)っている'):'',of=!!c.st&&!O.sen;
    if(c.st==='mine'&&O.rm)return big?'<div class="ktm-c"><span>'+nm+'</span><em>'+R('入(はい)っている')+'</em><button type="button" class="rm" data-rm="'+E(c.id)+'" style="min-height:44px;min-width:64px;border:1.5px solid;border-radius:10px;background:none;font-weight:700">'+R('外(はず)す')+'</button></div>'
      :'<button type="button" class="rm" data-rm="'+E(c.id)+'">'+E(c.lab)+'<small>'+R('外(はず)す')+'</small></button>';
    if(c.st==='mine')w=R('入(はい)っている');
    return big?'<button type="button" role="checkbox" aria-checked="'+on+'" class="ktm-c'+(on?' on':'')+'" data-id="'+E(c.id)+'"'+(of?' disabled':'')+'><i class="ktm-x">'+(on?'✓':'')+'</i><span>'+nm+'</span>'+(w?'<em>'+w+'</em>':'')+'</button>'
      :'<button type="button" role="checkbox" aria-checked="'+on+'" class="'+(on?'on':'')+'" data-id="'+E(c.id)+'"'+(of?' disabled':'')+'>'+(on?'✓ ':'')+E(c.lab)+(w?'<small>'+w+'</small>':'')+'</button>';}
  function right(b){
    if(!b)return '';var rs=rowsOf(b),nw=rs[now(rs)],h='',i=0;
    while(i<rs.length){var r=rs[i],m=function(x){return x===nw?' data-now="1"':'';};
      if(r.head){var cs=[],n=m(r);for(i++;i<rs.length&&!rs[i].head;i++){cs=cs.concat(rs[i].cells);n=n||m(rs[i]);}
        h+='<div class="ktm-hd"'+n+'>'+(r.pno?'<small>'+E(r.pno)+'</small>':'')+E(r.name)+'</div><div class="ktm-m"><div class="ktm-g'+(cs.length===6?' g3':'')+'">'+cs.map(function(c){return cell(c,'',false);}).join('')+'</div></div>';continue;}
      if(r.cells.length>1)h+='<div class="ktm-m"'+m(r)+'><div>'+E(r.name)+'</div><div class="ktm-g">'+r.cells.map(function(c){return cell(c,'',false);}).join('')+'</div></div>';
      else h+=(m(r)?'<div'+m(r)+'>':'<div>')+cell(r.cells[0],E(r.name)+(r.cells[0].lab?' '+E(r.cells[0].lab):''),true)+'</div>';i++;}
    return h;}
  function left(a){var h='',done={};a.forEach(function(b){var g=b.g||'',m=g?a.filter(function(x){return x.g===g;}):[b];
      if(m.length<2){h+='<button type="button" data-b="'+E(b.key)+'" class="'+(b.key===S.b?'on':'')+'">'+E(b.title)+'</button>';return;}
      if(done[g])return;done[g]=1;var op=S.g===g;h+='<button type="button" data-g="'+E(g)+'" aria-expanded="'+op+'">'+E(b.gl||b.title)+'<i>'+(op?'▲':'▼')+'</i></button>';
      if(op)h+=m.map(function(x){return '<button type="button" data-b="'+E(x.key)+'" class="u'+(x.key===S.b?' on':'')+'">'+E(x.s||x.title)+'</button>';}).join('');});return h;}
  function foot(){
    var n=sel().length,D=O.days||[],c=O.cal;
    return '<div class="ktm-e" role="alert">'+E(S.er)+'</div><div class="t">'+R('提出日(ていしゅつび)')+'</div><div class="d">'+D.map(function(d,i){return '<button type="button" data-d="'+i+'" class="'+(S.d===i?'on':'')+'" aria-pressed="'+(S.d===i)+'">'+(d.n?'<small>'+R(d.n)+'</small>':'')+R(d.t)+(d.s?'<small>'+R(d.s)+'</small>':'')+'</button>';}).join('')
      +(c?'<label class="'+(S.d==='c'?'on':'')+'"><small>'+R('ほかの日(ひ)')+'</small><input type="date" min="'+c.min+'"'+(c.max?' max="'+c.max+'"':'')+' value="'+(S.cd||'')+'"></label>':'')+'</div>'
      +'<button type="button" class="ktm-go"'+(n&&!S.busy?'':' disabled')+'>'+(S.busy?R('追加中(ついかちゅう)…'):n?n+'つを'+R('追加(ついか)する'):R('回(かい)を選(えら)んでください'))+'</button>';}
  function draw(mv){
    var w=el();if(!w)return;var L=w.querySelector('.ktm-l'),r=w.querySelector('.ktm-r'),dd=w.querySelector('.d'),a0=L?L.scrollTop:0,r0=r?r.scrollTop:0,d0=dd?dd.scrollLeft:0,A=bks(),ks=KN.filter(function(k){return A.some(function(b){return b.kind===k[0];});});
    if(ks.length&&!ks.some(function(k){return k[0]===S.k;})){first(ks[0][0]);mv=1;}
    var a=A.filter(function(b){return b.kind===S.k;}),b=a.filter(function(x){return x.key===S.b;})[0];if(!b&&a.length){first(S.k);b=a[0];mv=1;}
    var one=!!O.only&&a.length<2;
    w.className='ktm'+(O.sen?' sen':'')+(S.busy?' busy':'');
    w.innerHTML='<div class="ktm-w" role="dialog" aria-modal="true"><div class="ktm-h"><span>'+O.title+'</span><button type="button" class="ktm-cl" aria-label="閉じる">✕</button></div>'
      +(O.load&&!A.length?'<div class="ktm-n">'+R('読(よ)み込(こ)み中(ちゅう)…')+'</div>':!A.length?'<div class="ktm-n">'+(O.err?E(O.err):R('追加(ついか)できる教材(きょうざい)がありません'))+'</div>'
        :(O.only?'':'<div class="ktm-k">'+ks.map(function(k){return '<button type="button" data-k="'+k[0]+'" class="'+(k[0]===S.k?'on':'')+'">'+R(k[1])+'</button>';}).join('')+'</div>')
          +'<div class="ktm-b'+(one?' n1':'')+'">'+(one?'':'<div class="ktm-l">'+left(a)+'</div>')+'<div class="ktm-r">'+right(b)+'</div></div><div class="ktm-f">'+foot()+'</div>')+'</div>';
    L=w.querySelector('.ktm-l');r=w.querySelector('.ktm-r');dd=w.querySelector('.d');if(dd)dd.scrollLeft=d0;if(!r)return;
    var top=function(p,c){p.scrollTop+=c.getBoundingClientRect().top-p.getBoundingClientRect().top-p.clientHeight/3;};
    if(L){L.scrollTop=a0;var o=L.querySelector('.on');if(mv&&o){var q=o.getBoundingClientRect(),z=L.getBoundingClientRect();if(q.top<z.top||q.bottom>z.bottom)top(L,o);}}
    if(mv){var nn=r.querySelector('[data-now]');r.scrollTop=0;if(nn)top(r,nn);}else r.scrollTop=r0;}
  function close(){var w=el(),f=O&&O.closed,k=S&&S.k;if(w)w.remove();O=S=null;if(f)f(k);}
  function go(){
    var ids=sel(),d=S.d==='c'?O.cal.b(S.cd):((O.days||[])[S.d]||{}).b,o=O;if(!ids.length||S.busy)return;if(S.d==='c'&&!S.cd){S.er='日にちを選んでください';draw();return;}
    S.busy=1;S.er='';draw();
    var end=function(x){if(O!==o)return;S.busy=0;x=x||{};if(x.close){close();return;}S.on={};(x.ng||[]).forEach(function(i){S.on[i]=1;});S.er=x.msg||'';draw();};
    o.add(ids,d).then(end,function(){end({ng:ids,msg:'通信できませんでした。もう一度押してください'});});}
  function click(e){
    var t=e.target,b=t.closest('button');if(!O)return;if(t===e.currentTarget){if(!S.busy)close();return;}if(!b)return;
    if(b.classList.contains('ktm-cl')){if(!S.busy)close();return;}if(S.busy)return;var g=function(k){return b.getAttribute('data-'+k);},x;S.er='';
    if(b.classList.contains('ktm-go')){go();return;}
    if((x=g('k'))){first(x);draw(1);return;}
    if((x=g('b'))){S.b=x;(O.books||[]).forEach(function(y){if(y.key===x&&!y.g)S.g='';});draw(1);return;}
    if((x=g('g'))){if(S.g===x)S.g='-';else{S.g=x;var f=bks().filter(function(y){return y.g===x&&y.kind===S.k;})[0];if(f)S.b=f.key;}draw(S.g===x);return;}
    if((x=g('id'))){if(S.on[x])delete S.on[x];else S.on[x]=1;draw();return;}
    if((x=g('d'))!=null){S.d=+x;draw();return;}
    if((x=g('rm'))){var c=null,o=O;O.books.forEach(function(y){y.rows.forEach(function(r){(r.cells||[]).forEach(function(z){if(z.id===x)c=z;});});});if(!c)return;S.busy=1;draw();
      var fin=function(d){if(O!==o)return;S.busy=0;if(d&&d.ok){c.st='';c.tid='';}else S.er=(d&&d.error)||'通信できませんでした。もう一度押してください';draw();};o.rm(c).then(fin,function(){fin(null);});}}
  function open(o){
    if(O)close();if(!document.getElementById('ktm-css')){var s=document.createElement('style');s.id='ktm-css';s.textContent=CSS;document.head.appendChild(s);}
    O=o;O.id=o.id||'ktm';S={k:o.kind||'',b:'',g:'',on:{},d:(o.days||[]).length?(o.d0||0):'c',cd:'',er:'',busy:0};
    if(o.only){var a=bks()[0];if(a)first(a.kind);}else if(S.k)first(S.k);
    var w=document.createElement('div');w.id=O.id;document.body.appendChild(w);w.addEventListener('click',click);
    w.addEventListener('change',function(e){if(e.target.type==='date'&&S){S.cd=e.target.value;S.d=S.cd?'c':((O.days||[]).length?0:'c');S.er='';draw();}});
    draw(1);}
  window.ktTm={open:open,close:close,set:function(p){if(!O)return;for(var k in p)O[k]=p[k];if(!S.busy)draw(!S.b);},isOpen:function(){return !!O;},kind:function(){return S?S.k:'';}};
  document.addEventListener('keydown',function(e){if(e.key!=='Escape'||!O||!O.sen)return;e.stopImmediatePropagation();if(!S.busy)close();},true);   /* 下に開いている生徒の窓まで一緒に閉じない */
})();
