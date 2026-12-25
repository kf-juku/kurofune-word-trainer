/* kyotsu/naoshi.js：間違い直しプリント（2026-12-25 川上さん・決まりの正本＝ジョブス用\仕様書\要件定義書_先生画面の再編_Kurofune-Word-Trainer.md §12-11）。先生画面だけが読む（初めて開いたとき）。
   ・だれに何を：Supabase の kwt_nao_list（人ごとの間違いの数・前の紙・宿題）／kwt_nao_pool（紙に出す問題）／kwt_nao_issue（紙の番号を取る）／kwt_nao_get（同じ紙を刷り直す）
   ・紙：1問の描き方は今ある部品だけを使う。ぐるぐる＝guru/gg_paper.js・gg_paper_en.js（問題用紙と同じ1問）／英検・単元別＝練習プリントの _ppBuild1_（_ppKigo_ をオンにして、選択肢のある問題は記号で答える形）
   ・どの問題を入れるか：新しい間違いから、教科ごとに同じ割合。選んだ枚数に入るところまで。入らない分は次の紙に回る
   ・答え：生徒アプリで QR を読んで記号か○×を入れる（index.html の nao の節）。途中まででも記録する */
(function(){
var S={L:null,day:'t',lim:2,pk:{},ov:{},one:null,busy:false,at:0};
var SJ={math:'数学',english:'英語',science:'理科',geography:'地理',history:'歴史',civics:'公民',social:'社会',japanese:'国語'},SO=['math','english','science','geography','history','civics','social','japanese'];
var KN='アイウエオカキクケコ';
var md=function(d){var a=String(d||'').slice(0,10).split('-');return a.length===3?(+a[1])+'/'+(+a[2]):'';};
var rpc=function(a,b){return ktSb_(SB_URL_KWT,SB_PUB_KWT,'kwt_nao_'+a,{p_token:token,p_body:b||{}},40000).then(function(r){return (r&&r.st===200&&r.d&&typeof r.d.ok==='boolean')?r.d:{ok:false,error:'通信できませんでした。もう一度押してください'};},function(){return {ok:false,error:'通信できませんでした。もう一度押してください'};});};
var stu=function(sid){return (_students||[]).filter(function(s){return String(s.student_id)===String(sid);})[0]||null;};
var esc_=function(s){return esc(String(s==null?'':s));};

/* ===== だれに刷れるか ===== */
function load(sids){return rpc('list',{sids:sids||[]}).then(function(d){if(d.ok){S.L=d.data;S.at=Date.now();}return d;});}
var kid=function(sid){return ((S.L&&S.L.kids)||[]).filter(function(k){return k.sid===sid;})[0]||null;};
/* 全部刷ると両面で何枚か（だいたい。実際に組んだ紙で合わせた）：頭が1ページの4分の1・数学は1ページ約2.6問（図の大きい問題は横いっぱい）・ほかは約6問 */
function maiOf(k){var c=k.cnt||{},m=+c.math||0,o=0;Object.keys(c).forEach(function(s){if(s!=='math')o+=c[s];});return k.n?Math.max(1,Math.ceil((0.25+m/2.6+o/6)/2)):0;}
/* 組：ok 刷れる／mae 前の紙の答えがまだ／hw 宿題がまだ／zero 間違い0／nai まだ解いていない */
var maeOf=function(k){return k.mae&&k.mae.st==='open'&&k.mae.ans<k.mae.total?k.mae:null;};
function kindOf(k){if(!k.n)return k.toita>0?'zero':'nai';if(k.hw&&k.hw.n>0)return 'hw';return maeOf(k)?'mae':'ok';}
var noNew=function(k){var m=maeOf(k);return !!(m&&m.ans===0&&!m.atarashii);};
var use=function(k){var a=maiOf(k),v=S.ov[k.sid]!=null?S.ov[k.sid]:S.lim;return v===99?a:Math.min(a,v);};
function kids(){var T=S.L.today,tm=(function(){var d=new Date(T+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10);})();
  return (S.one?S.L.kids.filter(function(k){return k.sid===S.one;}):S.L.kids.filter(function(k){return S.day==='n'?k.days.length:k.days.indexOf(S.day==='t'?T:tm)>=0;})).filter(function(k){return stu(k.sid);})
    .sort(function(a,b){var x=stu(a.sid),y=stu(b.sid);return (S.day==='n'&&!S.one?String(a.days[0]).localeCompare(String(b.days[0])):0)||(gradeRank(x.grade)-gradeRank(y.grade))||_nmCmp_(x,y);});}
function reset(){S.pk={};S.ov={};kids().forEach(function(k){if(kindOf(k)==='ok'||(S.one&&k.n&&!noNew(k)&&kindOf(k)==='mae'&&false))S.pk[k.sid]=1;});}

/* ===== 窓 ===== */
var G=[['ok','刷れる子',''],['mae','前の紙の答えがまだの子','□にチェックを入れると、前の紙の問題も入れた新しい紙を刷る'],['hw','宿題がまだの子','紙も渡すときは□にチェックを入れる'],['zero','間違い0の子（ほめる）',''],['nai','まだ解いていない子（声をかける）','']];
function css(){if($('naoCss'))return;var s=document.createElement('style');s.id='naoCss';s.textContent=
  '#naoModal .modal{width:min(96vw,960px);max-width:none}.nao-r{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.nao-r>b{font-size:13px;min-width:62px}'
  +'.nao-t{width:100%;border-collapse:collapse}.nao-t th{font-size:12px;color:var(--text-muted);text-align:left;padding:5px 8px;border-bottom:2px solid var(--border-strong);white-space:nowrap}.nao-t td{padding:7px 8px;border-bottom:1px solid var(--border);vertical-align:middle}.nao-t tr.g td{background:var(--surface2);font-weight:800;font-size:13px;padding:6px 8px}.nao-t tr.g small,.nao-s{font-size:12.5px;font-weight:400;color:var(--text-muted)}.nao-t input{width:20px;height:20px;vertical-align:middle}.nao-t select{padding:5px 8px;border:1.5px solid var(--border-strong);border-radius:7px;background:var(--surface-soft);color:var(--text);font:inherit}.nao-nm{font-weight:800;white-space:nowrap}.nao-l{color:var(--ng-ink);font-weight:700;font-size:12.5px}'
  +'.nao-un{border:0;background:none;color:var(--blue-dark);font:inherit;font-size:12.5px;font-weight:700;text-decoration:underline;padding:3px 0;cursor:pointer}#naoSum{font-weight:800;font-size:16px}'
  /* 紙 */
  +'.na .pp-body{display:block}.na .pp-it.half{display:inline-flex;vertical-align:top;margin-right:6mm}.na .pp-it.half.r{margin-right:0}.na-ox{float:right;font-weight:700;margin-left:4mm;white-space:nowrap}'
  +'.na .sheet{width:auto!important;height:auto!important;padding:0!important;margin:0!important;box-shadow:none!important;overflow:visible!important;min-height:0!important;page:auto!important;break-after:auto!important}.na-row{display:flex;gap:4mm;margin:0 0 3mm;align-items:stretch}.na-b{flex:1 1 0;min-width:0;border:1.4px solid #333/*iro:紙*/;border-radius:2mm;padding:1.5mm 2.5mm;display:flex;flex-direction:column}.na-b>.ggp,.na-b>.ggp>.sheet,.na-b .sbody,.na-b .su{flex:1;display:flex;flex-direction:column;min-width:0}.na-b .su{border:0!important;padding:0!important;margin:0!important}.na-b .sq{border:0!important}.na-b .su .calc{flex:1 1 auto;min-height:44mm;height:auto!important;border:0!important;border-top:1px dashed #94a3b8/*iro:紙*/!important;margin:1mm 0 0!important}.na-b.w .su .calc{min-height:26mm}.na-b .su .calc::before,.na-b .su .calc::after{display:none!important}.na-b .su .calc>span{display:none}'
  +'.na-b .sq .an{order:9}.na-b .su>.an{align-self:flex-end}.na-en{border-bottom:1px dotted #ccc/*iro:紙*/}.na-xr{display:flex;gap:2.5mm;width:100%}.na .pp-ar .a .katex,.na .pp-ar .x .katex{font-size:1em}.na-h2{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1.5px solid #1a1a1a/*iro:紙*/;padding-bottom:1.2mm;margin-bottom:1.5mm}.na-h2 b{font-size:15pt}.na-h2 i{font-style:normal;border:1.5px solid #1a1a1a/*iro:紙*/;border-radius:3px;padding:0 2mm;font-size:10pt;font-weight:700;margin-left:3mm}.na-ins{font-size:9.5pt;margin:1mm 0 0}';
  s.textContent+='.nami .up-q,.nami .up-a{flex:1 1 50%;min-width:0}.nami .up-a{border-left:1px dashed #9aa2ad/*iro:紙*/;padding:10px 14px}.nami .up-item{background:#fff/*iro:紙*/}.nami .calc,.nami .an,.nami .sh-sec{display:none!important}.nami .su{border:0!important}.nami-a{font-weight:800;font-size:17px;line-height:2;margin-bottom:4px}.nami-x{font-size:14px;line-height:1.7}.nami-x ol{margin:0;padding-left:1.4em}';
  document.head.appendChild(s);}
function box(){css();var m=$('naoModal');if(m)return m;
  document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="naoModal"><div class="modal" style="position:relative"><h3 style="margin-bottom:8px">🖨 間違い直しプリント</h3><div class="err" id="naoErr"></div><div class="nao-r"><b>だれの分</b><span id="naoDay"></span></div><div class="nao-r"><b>1人の枚数</b><span id="naoLim"></span><span class="nao-s">両面。1人ずつ変えられる</span></div><div id="naoTb"></div><div class="modal-actions" style="align-items:center"><span id="naoSum"></span><span style="flex:1"></span><button type="button" class="btn-ghost" onclick="closeModal(\'naoModal\')">閉じる</button><button type="button" class="btn-primary" style="width:auto" id="naoGo" onclick="ktNao.go()">🖨 印刷</button></div></div></div>');return $('naoModal');}
function open(sid){var m=box();S.one=sid||null;S.lim=2;$('naoErr').textContent='';$('naoSum').textContent='';$('naoGo').disabled=true;$('naoDay').innerHTML=$('naoLim').innerHTML='';$('naoTb').innerHTML='<div style="padding:24px;text-align:center">'+ktLoadHtml_('読み込み中…')+'</div>';m.classList.add('show');
  load(sid?[sid]:[]).then(function(d){if(!d.ok){$('naoTb').innerHTML='';$('naoErr').textContent=d.error;return;}reset();draw();});}
var chip=function(on,t,js){return '<button type="button" class="filter-chip'+(on?' active':'')+'" onclick="'+js+'">'+t+'</button> ';};
function draw(){
  var T=S.L.today,d1=new Date(T+'T00:00:00Z');d1.setUTCDate(d1.getUTCDate()+1);
  $('naoDay').innerHTML=S.one?'<b>'+esc_((stu(S.one)||{}).name)+'</b>':chip(S.day==='t','今日来る子 '+md(T),"ktNao.day('t')")+chip(S.day==='m','明日来る子 '+md(d1.toISOString()),"ktNao.day('m')")+chip(S.day==='n','次に来る日の分（全員）',"ktNao.day('n')");
  $('naoLim').innerHTML=[[1,'1枚'],[2,'2枚'],[3,'3枚'],[99,'全部']].map(function(x){return chip(S.lim===x[0],x[1],'ktNao.lim('+x[0]+')');}).join('');
  var A=kids(),nx=S.day==='n'&&!S.one,h='<table class="nao-t"><tr><th>刷る</th><th>生徒</th><th>'+(S.day==='t'&&!S.one?'':'次に来る日')+'</th><th>間違い</th><th>全部だと</th><th>刷る枚数</th></tr>';
  G.forEach(function(g){var a=A.filter(function(k){return kindOf(k)===g[0];});if(!a.length)return;
    h+='<tr class="g"><td colspan="6">'+g[1]+'　'+a.length+'人'+(g[2]?'　<small>'+g[2]+'</small>':'')+'</td></tr>';
    a.forEach(function(k){var s=stu(k.sid),on=!!S.pk[k.sid],all=maiOf(k),u=use(k),m=maeOf(k),no=noNew(k),q="'"+k.sid+"'";
      var c=SO.concat(Object.keys(k.cnt).filter(function(x){return SO.indexOf(x)<0;})).filter(function(x){return k.cnt[x];}).map(function(x){return (SJ[x]||x)+k.cnt[x];}).join('・');
      var t=k.n?k.n+'問 <span class="nao-s">'+esc_(c)+'</span>':'<span class="nao-s">'+(g[0]==='zero'?md(k.since)+' から解いて、間違い0':md(k.since)+' から1問も解いていない')+'</span>';
      if(m){t+='<br><span class="nao-l">'+md(m.at)+' に刷った紙'+(m.pages?'（'+Math.ceil(m.pages/2)+'枚）':'')+(m.ans?'の答えが途中（'+m.ans+' / '+m.total+'問）':'の答えがまだ')+(m.kai>1?'（'+md(m.kara)+' から'+m.kai+'回続けて）':'')+'</span><br>';
        t+=on?'<b>新しい紙：'+(u<all?'新しい間違いから '+u+'枚に入る分':k.n+'問（'+md(m.at)+' の紙の '+(k.n-m.atarashii)+'問＋まだ刷っていない '+m.atarashii+'問）')+'</b><br><span class="nao-s">'+md(m.at)+' の紙は、やらなくてよくなる</span> ':'<span class="nao-s">まだ刷っていない間違い '+m.atarashii+'問</span> ';
        t+='<button type="button" class="nao-un" onclick="ktNao.again('+"'"+esc_(m.code)+"'"+')">'+md(m.at)+' の紙をなくした：同じ紙を刷る</button>';}
      else if(on&&u<all)t+='<br><span class="nao-s">'+u+'枚に入らない分は、次の紙に回る</span>';
      if(k.hw&&k.hw.n)t+='<br><span class="nao-l">まだの宿題 '+k.hw.n+(k.hw.n<10?'つ':'個')+(k.hw.over?'（遅れ '+k.hw.over+(k.hw.over<10?'つ':'個')+'・いちばん古い提出日 '+md(k.hw.old)+'）':'')+'</span>';
      h+='<tr><td>'+(k.n?'<input type="checkbox" '+(no?'disabled ':'')+(on?'checked ':'')+'onchange="ktNao.pick('+q+',this.checked)" aria-label="'+esc_(s.name)+'の紙を刷る">':'')+'</td><td><span class="nao-nm">'+esc_(s.name)+'</span> <span class="nao-s">'+esc_(s.grade||'')+'</span></td><td style="white-space:nowrap">'+(nx||S.one||S.day==='m'?esc_(k.days.length?md(k.days[0]):'—'):'')+'</td><td>'+t+'</td><td style="white-space:nowrap">'+(all?'約 '+all+'枚':'')+'</td><td>'
        +(all?'<select '+(no?'disabled ':'')+'onchange="ktNao.mai('+q+',+this.value)">'+Array.from({length:all},function(_,i){return '<option value="'+(i+1)+'"'+(i+1===u?' selected':'')+'>'+(i+1)+'枚'+(i+1===all?'（全部）':'')+'</option>';}).join('')+'</select>':'')+'</td></tr>';});});
  $('naoTb').innerHTML=A.length?h+'</table>':'<p class="nao-s" style="padding:16px">'+(S.one?'この子の記録を読めませんでした':'来る予定の子はいません')+'</p>';sum();}
function sum(){var P=kids().filter(function(k){return S.pk[k.sid];}),n=P.reduce(function(a,k){return a+use(k);},0);$('naoSum').textContent=P.length?P.length+'人・約 '+n+'枚（ほかに解答と解説）':'';$('naoGo').disabled=!P.length||S.busy;}

/* ===== 問題を集める ===== */
var BD={};   /* パートの中身（この画面を開いている間は覚えておく） */
function bodies(ids,kind){ids=ids.filter(function(x,i,a){return x&&a.indexOf(x)===i&&!BD[kind+x];});var jobs=[];for(var i=0;i<ids.length;i+=20)jobs.push(ids.slice(i,i+20));
  return jobs.reduce(function(p,L){return p.then(function(){prCut_();return ktSb_(SB_URL_KWT,SB_PUB_KWT,'kwt_get_parts',{p_token:token,p_ids:L,p_kind:kind},40000).then(function(r){if(!r||r.st!==200||!Array.isArray(r.d))throw new Error('問題を読めませんでした');r.d.forEach(function(x){BD[kind+x.id]=x.body;});});});},Promise.resolve());}
var gzMk=function(D){var ms=D.materials.filter(function(m){return m.content_type==='guruguru';});return ms.length?ggBuildData({materials:ms,parts:D.parts.filter(function(p){return ms.some(function(m){return m.id===p.material_id;});}),words:[]},{lazy:true}):null;};
var find=function(L,id){return (L||[]).filter(function(x){return x.id===id;})[0]||null;};
/* D＝pool か get の返事。kids＝[{sid,items:[{r,w,p,m,s,at,(q)}]}] */
function prep(D,kids){
  var M={},P={},GG=null,gi=[],si=[];D.materials.forEach(function(m){M[m.id]=m;});D.parts.forEach(function(p){P[p.id]=p;});
  var all=kids.reduce(function(a,k){return a.concat(k.items);},[]);all.forEach(function(i){(/^gg_/.test(i.p)?gi:si).push(i.p);});
  var ld=_ggprLibs_().then(function(){return bodies(si,'st');}).then(function(){if(!gi.length)return;
    GG=gzMk(D);var pt={},ct={};GG.parts.forEach(function(x){pt[x.id]=x;});GG.cts.forEach(function(x){ct[x.id]=x;});
    var fill=function(L){return bodies(L,'gg').then(function(){var ws=[];L.forEach(function(id){var b=BD['gg'+id];if(b)ws=ws.concat((b.words||[]).map(function(w,i){return Object.assign({part_id:id,display_order:i+1},w,{part_id:id});}));});if(ws.length)ggFillWords(GG,ws);});};
    var one=function(){var L=[];gi.forEach(function(id){var m=GG.pid[id];if(!m)return;L.push(id);var p=m.k==='CT'?null:pt[m.pid];if(p&&p.rowIds.RU)L.push(p.rowIds.RU);});return L.filter(function(x,i,a){return a.indexOf(x)===i;});};
    GG._pt=pt;GG._ct=ct;return fill(one()).then(function(){   /* 章まとめテストの問題は、つながっているパートの類題も読む */
      var L=[];all.forEach(function(i){var o=orig(GG,i),b=o&&back(o);if(b&&pt[b.pid]&&pt[b.pid].rowIds.RU)L.push(pt[b.pid].rowIds.RU);});L=L.filter(function(x,i,a){return a.indexOf(x)===i;});return L.length?fill(L):null;});});
  return ld.then(function(){kids.forEach(function(k){k.Q=mk(k,M,P,GG);});
    var urls=[];kids.forEach(function(k){k.Q.forEach(function(q){if(q.fig&&urls.indexOf(q.fig)<0)urls.push(q.fig);});});
    return Promise.all(urls.filter(function(u){return !_ppImgDim[u];}).map(function(u){return new Promise(function(ok){var im=new Image();im.onload=function(){_ppImgDim[u]=[im.naturalWidth,im.naturalHeight];ok();};im.onerror=function(){ok();};im.src=u;setTimeout(ok,8000);});}));}).then(function(){return document.fonts&&document.fonts.ready;});}
function orig(GG,i){var m=GG.pid[i.p];if(!m)return null;var p=m.k==='CT'?GG._ct[m.pid]:GG._pt[m.pid];if(!p)return null;var L=m.k==='CT'?((p.rounds[m.r]||{}).items||[]):(p.rounds[m.r]||[]);return L.filter(function(x){return x.wid===i.w;})[0]||null;}
var back=function(it){var b=it.back||((it.steps||[])[0]||{}).back||'',m=/^gg:([^:]+):(.+)$/.exec(b);return m?{pid:m[1],ty:m[2].split(',')}:null;};
/* 1問ずつ → {r,w,p,m,s,q（刷った問題）,k（c 記号／o ○×）,a,n,mm（記号の数）,u（順番を問わない）,t,l,…描くための中身} */
function mk(k,M,P,GG){
  var day=Math.floor((Date.now()+9*36e5)/864e5),used={},out=[];
  k.items.forEach(function(i){var m=M[i.m]||M[(P[i.p]||{}).material_id];if(!m)return;var o={r:i.r,w:i.w,p:i.p,m:m.id,s:i.s||m.subject||'english',at:i.at,mt:m,pt:P[i.p]||{}};
    if(/^gg_/.test(i.p)){var it=GG&&orig(GG,i);if(!it)return;var b=back(it),g=GG.pid[i.p],p=b?GG._pt[b.pid]:(g.k==='CT'?null:GG._pt[g.pid]),ty=b?b.ty:[it.ty||((it.steps||[])[0]||{}).ty||''],c=[];
      if(p)ty.forEach(function(t){c=c.concat((p.rui||{})[t]||[]);});var pool=c.concat([it]),x=null;
      if(i.q)x=pool.filter(function(z){return z.wid===i.q;})[0]||null;
      else{for(var n=0;n<c.length&&!x;n++){var z=c[(day+n)%c.length];if(!used[z.wid])x=z;}if(!x)x=used[it.wid]?(c[day%c.length]||it):it;}
      if(!x)return;used[x.wid]=1;o.q=x.wid;o.gg=x;o.en=m.subject==='english';o.rui=x!==it;gans(o,x);out.push(o);return;}
    var bd=BD['st'+i.p];if(!bd)return;var w=(bd.words||[]).filter(function(z){return z.id===i.w;})[0];if(!w)return;
    if(!bd._A){bd._A={};Object.keys(bd.assets||{}).forEach(function(z){var a=bd.assets[z],pl=null;try{pl=JSON.parse(a.payload||'null');}catch(e){}bd._A[z]={p:pl,url:a.url||(pl&&pl.url)||''};});}
    var r=null;try{_ppKigo_=true;r=_ppBuild1_({id:m.id,title:m.title,subject:m.subject,ct:m.content_type,assets:bd._A,parts:[]},Object.assign({part_id:i.p},w),'');}finally{_ppKigo_=false;}
    if(!r||r.skip)return;o.q=i.w;o.bx=r;o.fig=r.fig||'';o.psg=r.psg||null;var h=/^([ア-ク1-9])(?:　|$)/.exec(String(r.a||''));
    if(r.cn&&h){o.k='c';o.a=h[1];o.n=r.cn;o.dg=/[1-9]/.test(h[1])?1:0;}else o.k='o';
    var tx=document.createElement('div');tx.innerHTML=String(r.a||'').replace(/<br>/g,' ');o.t=tx.textContent.replace(/^[ア-ク1-9]　/,'').slice(0,200);
    if(r.aud&&r.aud.length)o.l={en:'',audios:[],seq:r.aud.map(function(u){return {en:'',audio:u};}).concat(r.lx?[{en:'@lx:'+r.lx}]:[])};
    out.push(o);});
  return out;}
function gans(o,x){var t='';o.k='o';if(!x.ren&&x.c&&x.a!=null&&!x.sk){var a=String(x.a).split(',').map(Number);if(a.every(function(z){return z>=0&&z<x.c.length&&z<KN.length;})){if(x.m2&&!x.op)a.sort(function(p,q){return p-q;});o.k='c';o.a=a.map(function(z){return KN.charAt(z);}).join('');o.n=x.c.length;if(a.length>1)o.mm=a.length;if(x.m2&&!x.op)o.u=1;}}
  /* (1)(2)(3) に分かれた問題＝(1) から順に記号を入れる */
  if(x.ren&&(x.steps||[]).length>1&&x.steps.every(function(z){return z.c&&!z.m2&&!z.op&&/^\d$/.test(String(z.a))&&+z.a<z.c.length;})){o.k='c';o.a=x.steps.map(function(z){return KN.charAt(+z.a);}).join('');o.n=Math.max.apply(null,x.steps.map(function(z){return z.c.length;}));o.mm=x.steps.length;}
  if(x.full)t=x.full;else if(!x.ren&&x.c&&String(x.a).indexOf(',')<0){var c=String(x.c[+x.a]||'');if(c.indexOf('<')<0&&c.indexOf('\\')<0)t=c;}o.t=t;
  var h=JSON.stringify([x.q,(x.steps||[]).map(function(z){return z.q||z.s||'';})]),au=[];h.replace(/data-au=\\"([^"\\]+)\\"/g,function(_,v){au=au.concat(v.split('|'));return '';});if(au.length)o.l={en:'',audios:[],seq:au.map(function(u){return {en:'',audio:u};})};}   /* ぐるぐる英語の放送 */

/* ===== 紙に置く ===== */
/* ぐるぐるの1問＝今の問題用紙と同じ部品で作り、1問ずつ取り出す */
function ggUnits(L,en){if(!L.length)return [];var its=L.map(function(o,i){return Object.assign({},o.gg,{g:'na'+i});});
  var D={units:[],ny:[],cts:[],pid:{},parts:[{id:'na',subj:en?'en':'ma',rounds:{A1:its},cover:[],rui:{},types:{}}]},d=document.createElement('div');d.innerHTML=en?ggPaper.roundEn(D,'na','A1'):ggPaper.round(D,'na','A1');
  return [].slice.call(d.querySelectorAll('.su')).map(function(u){[].slice.call(u.querySelectorAll('.sh-sec')).forEach(function(e){e.remove();});return u;});}
var node=function(h){var t=document.createElement('div');t.innerHTML=h;return t.firstChild;};
var wrap=function(u,en){var g=node('<div class="ggp"><div class="sheet sf'+(en?' en gge':'')+'"><div class="sbody"></div></div></div>');g.querySelector('.sbody').appendChild(u);return g;};
function order(L){var mi={};return L.slice().sort(function(a,b){var x=SO.indexOf(a.s),y=SO.indexOf(b.s);return (x<0?99:x)-(y<0?99:y)||((+a.mt.display_order||0)-(+b.mt.display_order||0))||String(a.m).localeCompare(String(b.m))||((b.ht||0)-(a.ht||0))||((+a.pt.part_order||0)-(+b.pt.part_order||0))||String(a.p).localeCompare(String(b.p))||((a.psg?a.psg.id:'')<(b.psg?b.psg.id:'')?-1:(a.psg?a.psg.id:'')>(b.psg?b.psg.id:'')?1:0)||String(a.w).localeCompare(String(b.w));});}
var ttl=function(o){return esc_((SJ[o.s]||'')+'　'+o.mt.title)+(o.gg?'<small>間違えた問題と同じ型の問題</small>':'');};
var foot=function(pg,k,t){var f=pg.querySelector('.pp-ft');f.className='pp-ft kw-ft';f.setAttribute('data-kw-g','na|'+k.sid+'|'+t);f.innerHTML='<span class="kw-l"><span class="kwl-t">間違い直しプリント　'+esc_(k.nm)+'　'+t+'</span></span><span class="kw-c"></span><span class="kw-r"></span>';};
/* L＝紙の番号の順。host に問題用紙を組み、ページの箱の配列を返す。units＝ぐるぐるの1問（組み直しても同じものを使うので写しを置く） */
function layQ(host,k,L){
  host.innerHTML='';_ppPages=[];_ppCur=null;var np=function(){_ppNewPage_(host,'q','');_ppCur.el.classList.add('na');foot(_ppCur.el,k,'問題用紙');},put=function(ns,re){
    ns.forEach(function(n){_ppCur.body.appendChild(n);});if(_ppFits_()||_ppCur.fresh){_ppCur.fresh=false;return;}
    ns.forEach(function(n){n.remove();});np();if(re)_ppCur.body.appendChild(re());ns.forEach(function(n){_ppCur.body.appendChild(n);});_ppCur.fresh=false;};
  np();_ktAtCssOnce_();var lis=L.some(function(o){return o.l;}),ox=L.some(function(o){return o.k==='o';});
  _ppCur.body.appendChild(node('<div class="ggp pp-at">'+ktAtH({cls:'gm',k:md(k.since)+' から '+md(k.today)+' までに間違えた問題',tt:'間違い直しプリント',ps:'問題用紙',rt:L.length+'問',qr:'<span class="na-qr"></span>',qrc:'big has',f:{sc:['正解','／'+L.length]}})+'<div class="sh-ins na-ins">選ぶ問題は記号を書く。'+(ox?'書く問題は、答えを見て○か×をつける。':'')+(lis?'リスニングの音は QR から聞く。':'')+'終わったら QR を読んで、答えを入れる。途中まででも入れられる。</div></div>'));qr([_ppCur.el],'N-000000');_ppCur.fresh=false;   /* QR と番号の高さを先に取る（番号が決まってから入れかえる） */
  var nm=_ppCur.body.querySelector('.sh-f .nm');if(nm)nm.innerHTML='名前　<b class="ggpr-nm">'+esc_(k.nm)+'</b>';
  var i=0,last='',row=null;while(i<L.length){var o=L[i],hd=null;if(o.m!==last){hd=node('<div class="pp-sec">'+ttl(o)+'</div>');last=o.m;row=null;}
    if(o.gg&&!o.en){var a=[o];if(!o.wide&&L[i+1]&&L[i+1].m===o.m&&!L[i+1].wide)a.push(L[i+1]);var r=node('<div class="na-row"></div>');r.style.minHeight='94mm';a.forEach(function(q,j){var u=q.u0.cloneNode(true),n=u.querySelector('.no:not(.sub)');if(n)n.textContent=i+j+1;var b=node('<div class="na-b'+(q.wide?' w':'')+'"></div>');b.appendChild(wrap(u,false));r.appendChild(b);});
      if(a.length===1&&!o.wide)r.appendChild(node('<div style="flex:1 1 0"></div>'));put(hd?[hd,r]:[r]);i+=a.length;continue;}
    if(o.gg){var ue=o.u0.cloneNode(true),ne=ue.querySelector('.no:not(.sub)');if(ne)ne.textContent=i+1;var ge=wrap(ue,true);ge.classList.add('na-en');put(hd?[hd,ge]:[ge]);i++;continue;}
    var ns=hd?[hd]:[],pre=null;
    if(o.fig&&(!L[i-1]||L[i-1].fig!==o.fig||hd)){ns.push(_ppMk_(_ppFigHtml_(o.fig)));}
    if(o.psg){pre=(function(ps){return function(){return _ppMk_(_ppPsgHtml_(ps));};})(o.psg);if(!L[i-1]||!L[i-1].psg||L[i-1].psg.id!==o.psg.id||hd)ns.push(pre());}
    if(o.bx.lead&&(hd||!L[i-1]||!L[i-1].bx||L[i-1].bx.lead!==o.bx.lead))ns.push(_ppMk_('<div class="pp-lead">'+esc_(o.bx.lead)+'</div>'));
    var qh=String(o.bx.q).replace(/<span class="pp-qrcap">[^<]*<\/span>/g,'').replace(/^<i class="pp-lism"><\/i>/,''),half=false;
    ns.push(_ppMk_('<div class="pp-it"><div class="no">'+(i+1)+'</div><div class="q">'+(o.l?'<span class="ggp">'+ktAtLis()+'</span>':'')+(o.k==='o'?'<span class="na-ox">○ ・ ×</span>':'')+qh+'<div style="clear:both"></div></div></div>'));
    put(ns,ns.length===1?pre:null);i++;}
  /* 数学だけのページは、計算する所をページの下まで広げる */
  _ppPages.forEach(function(p){var R=[].slice.call(p.body.querySelectorAll('.na-row'));if(!R.length)return;var bb=p.body.getBoundingClientRect(),fr=(bb.bottom-Math.max.apply(null,[].map.call(p.body.children,function(c){return c.getBoundingClientRect().bottom;}))-14)/R.length;if(fr>8)R.forEach(function(r){r.style.minHeight=(r.offsetHeight+Math.min(fr,400)-1)+'px';});});
  return _ppPages.map(function(p){return p.el;});}
/* ぐるぐるの解き方＝解説の「>」の行（手順）だけ。無ければ「解き方：」の行か、はじめの2行 */
function stepsOf(x){var one=function(w){w=(w||[]).map(String);var s=w.filter(function(l){return /^>/.test(l)&&l.indexOf('⟦')<0;}).map(function(l){return l.slice(1);});if(s.length)return '<ol style="margin:0;padding-left:1.4em">'+s.map(function(l){return '<li>'+l+'</li>';}).join('')+'</ol>';
    return w.filter(function(l){return !/^[&#!^%|]/.test(l)&&l.indexOf('⟦')<0&&!/^正解：/.test(l);}).slice(0,3).join('<br>');};
  if(x.ord||x.op||/^正解：/.test(String((x.w||[])[0]||''))){return (x.w||[]).map(String).filter(function(l){return !/^[&#!^%|]/.test(l)&&l.indexOf('⟦')<0;}).slice(0,4).map(function(l){return l.replace(/^>/,'');}).join('<br>');}
  return x.ren?x.steps.map(function(s,i){return '('+(i+1)+') '+one(s.w);}).join(''):one(x.w);}
function ansHtml(o){if(!o.gg)return String(o.bx.a);var x=o.gg;if(x.ren)return x.steps.map(function(s,i){var a=String(s.a).split(',').map(Number);return '('+(i+1)+') '+(s.c?a.map(function(z){return KN.charAt(z);}).join('・')+'　'+(a.length===1&&String(s.c[a[0]]).indexOf('<svg')<0?s.c[a[0]]:''):'');}).join('<br>');
  var c=x.c&&String(x.a).indexOf(',')<0?String(x.c[+x.a]||''):'';return (o.k==='c'?(o.mm?o.a.split('').join('・'):o.a)+'　':'')+(x.full?esc_(x.full):c.indexOf('<svg')<0?c:'');}
function layA(host,k,L){host.innerHTML='';_ppPages=[];_ppCur=null;
  var np=function(){_ppNewPage_(host,'a','<div class="na-h2"><span><b>間違い直しプリント</b><i>解答と解説</i></span><span>'+esc_(k.nm)+'　全'+L.length+'問</span></div>');_ppCur.el.classList.add('na');foot(_ppCur.el,k,'解答と解説');};np();var last='';
  L.forEach(function(o,i){var ns=[];if(o.m!==last){ns.push(node('<div class="pp-sec a">'+ttl(o)+'</div>'));last=o.m;}
    var r=node('<div class="pp-ar"><div class="no">'+(i+1)+'</div><div class="a">'+ansHtml(o)+'</div><div class="x">'+(o.gg?stepsOf(o.gg):o.bx.x)+'</div></div>');ns.push(r);ns.forEach(function(n){_ppCur.body.appendChild(n);});if(o.gg)ggPaper.KX(r);
    if(!_ppFits_()&&!_ppCur.fresh){ns.forEach(function(n){n.remove();});np();ns.forEach(function(n){_ppCur.body.appendChild(n);});}_ppCur.fresh=false;});
  return _ppPages.map(function(p){return p.el;});}
/* 1人ぶん。mai＝両面の枚数（0＝全部）。fix＝同じ紙を刷り直す（問題と順番を変えない） */
function build(host,k,mai,fix){var Q=k.Q;if(!Q.length)return null;
  var ma=Q.filter(function(o){return o.gg&&!o.en;}),en=Q.filter(function(o){return o.gg&&o.en;});ggUnits(ma,false).forEach(function(u,i){ma[i].u0=u;});ggUnits(en,true).forEach(function(u,i){en[i].u0=u;});
  /* 式・図・選択肢の列を、紙に置く幅で決めておく */
  var me=document.createElement('div');me.className='na';me.style.cssText='position:absolute;left:-99999px;top:0;width:186mm';document.body.appendChild(me);
  ma.concat(en).forEach(function(o){var w=node('<div></div>');w.style.width=o.en?'186mm':'85mm';var g=wrap(o.u0,o.en);w.appendChild(g);me.appendChild(w);ggPaper.KX(g);});ggPaper.fitU(me);
  ma.forEach(function(o){var w=o.u0.closest('.ggp').parentNode,R=w.getBoundingClientRect().right,bad=[].some.call(w.querySelectorAll('svg:not(.katex svg),.ch>span,.katex-html,table,img'),function(e){return e.getBoundingClientRect().right>R+1;})||w.offsetHeight>118*96/25.4||!!w.querySelector('.ch svg:not(.katex svg)');   /* 半分の幅に入らない問題は、横いっぱいに置く */
    if(!bad){var F=[].slice.call(w.querySelectorAll('svg')).filter(function(e){return !e.closest('.katex')&&!e.closest('.ch');});bad=[].some.call(w.querySelectorAll('.ch>span'),function(c){var a=c.getBoundingClientRect();return F.some(function(e){var z=e.getBoundingClientRect();return a.left<z.right-1&&a.right>z.left+1&&a.top<z.bottom-1&&a.bottom>z.top+1;});});}   /* 図と選択肢が重なる問題も */
    if(bad){o.wide=1;w.style.width='180mm';}});if(ma.some(function(o){return o.wide;}))ggPaper.fitU(me);
  ma.forEach(function(o){var w=o.u0.closest('.ggp').parentNode;o.ht=(o.wide?1e5:0)+w.offsetHeight;});   /* 並べる順：横いっぱいの問題→背の高い問題（同じ高さどうしが横に並び、紙がむだにならない） */
  ma.concat(en).forEach(function(o){o.u0.remove();});document.body.removeChild(me);
  var pick=Q,pages;host.style.cssText='position:absolute;left:-99999px;top:0;width:186mm';
  if(!fix&&mai){var cn={},ix={};Q.forEach(function(o){cn[o.s]=(cn[o.s]||0)+1;});var R=Q.map(function(o,i){ix[o.s]=(ix[o.s]||0)+1;return {o:o,v:(ix[o.s]-0.5)/cn[o.s],i:i};}).sort(function(a,b){return a.v-b.v||a.i-b.i;}).map(function(z){return z.o;});   /* Q は新しい間違いの順。教科ごとに同じ割合になるように並べる */
    var fit=function(n){return layQ(host,k,order(R.slice(0,n))).length<=mai*2;};
    if(!fit(R.length)){var lo=1,hi=R.length;while(hi-lo>1){var m=(lo+hi)>>1;if(fit(m))lo=m;else hi=m;}pick=R.slice(0,lo);
      for(var j=lo;j<Math.min(R.length,lo+14);j++){var T=pick.concat([R[j]]);if(layQ(host,k,order(T)).length<=mai*2)pick=T;}}}   /* 大きくて入らない問題はとばして、空いた所に入る次の問題を入れる */
  var L=fix?Q:order(pick);pages=layQ(host,k,L);var hA=document.createElement('div');hA.style.cssText=host.style.cssText;host.parentNode.appendChild(hA);var ans=layA(hA,k,L);
  var out=[].slice.call(pages),A=[].slice.call(ans);out.concat(A).forEach(function(p){p.remove();});hA.remove();
  return {L:L,q:out,a:A,rest:Q.length-L.length};}
function qr(pages,code){pages.forEach(function(p){[].slice.call(p.querySelectorAll('.na-qr')).forEach(function(e){var b=e.parentNode;b.innerHTML='<div class="na-qr ggqr-ls">答えを入れる</div>'+fsQrHtml_(code.replace('-',''))+'<div class="ggqr-cd">'+esc_(code)+'</div>';});});}
var itemOf=function(o){var r={r:o.r,w:o.w,p:o.p,q:o.q,k:o.k,s:(SJ[o.s]||'')+'　'+o.mt.title,t:o.t||''};if(o.k==='c'){r.a=o.a;r.n=o.n;if(o.dg)r.d=1;if(o.mm)r.m=o.mm;if(o.u)r.u=1;}if(o.l)r.l=o.l;return r;};
function finish(sets,title){var host=$('printArea');host.innerHTML='';sets.forEach(function(s,i){s.q.forEach(function(p){host.appendChild(p);});if(s.q.length%2)host.appendChild(_ppBlankPg_());s.a.forEach(function(p){host.appendChild(p);});if(s.a.length%2&&i<sets.length-1)host.appendChild(_ppBlankPg_());});
  printWhenImagesReady_(host,title);}
var tmp=function(){var d=document.createElement('div');document.body.appendChild(d);return d;};
function fail(e){try{hideLoading();}catch(x){}S.busy=false;var m=$('naoErr');if(prCutOf_(e)){if(m)m.textContent='やめました';}else if(m)m.textContent='紙を組めませんでした：'+String(e&&e.message||e);try{sum();}catch(x){}}
function go(){if(S.busy)return;var P=kids().filter(function(k){return S.pk[k.sid];});if(!P.length)return;S.busy=true;sum();$('naoErr').textContent='';prBusy_('問題を集めています…');
  var mai={};P.forEach(function(k){var u=use(k);mai[k.sid]=u>=maiOf(k)?0:u;});var sets=[],msg=[];
  rpc('pool',{sids:P.map(function(k){return k.sid;})}).then(function(d){if(!d.ok)throw new Error(d.error);var D=d.data;return prep(D,D.kids).then(function(){
    return P.reduce(function(p,pk,i){return p.then(function(){prCut_();prBusyT_((i+1)+' / '+P.length+'人目の紙を組んでいます…');return new Promise(function(r){setTimeout(r,20);});}).then(function(){
      var k=D.kids.filter(function(z){return z.sid===pk.sid;})[0];k.nm=(stu(k.sid)||{}).name||'';k.today=D.today;var h=tmp(),lim=S.ov[k.sid]!=null?S.ov[k.sid]:S.lim,b=null;try{b=build(h,k,lim===99?0:(mai[k.sid]===0&&S.ov[k.sid]!=null?0:lim),false);}finally{h.remove();}
      if(!b){msg.push(k.nm+'：紙に出せる問題がありませんでした');return;}
      return rpc('issue',{sid:k.sid,mai:lim===99?0:lim,pages:b.q.length,items:b.L.map(itemOf)}).then(function(r){if(!r.ok){msg.push(k.nm+'：'+r.error);return;}qr(b.q,r.data.code);sets.push(b);});});},Promise.resolve());});})
  .then(function(){S.busy=false;try{hideLoading();}catch(e){}window.__naoDone={n:sets.length,q:sets.map(function(s){return s.q.length;}),a:sets.map(function(s){return s.a.length;}),k:sets.map(function(s){return s.L.length;}),rest:sets.map(function(s){return s.rest;}),msg:msg};
    if(sets.length)finish(sets,_rpToday().replace(/-/g,'')+'_間違い直しプリント');
    load(S.one?[S.one]:[]).then(function(){reset();draw();if(msg.length)$('naoErr').textContent=msg.join('／');try{_naoSync_(S.L);}catch(e){}});},fail);}
/* 同じ紙を刷る（なくしたとき）。番号も問題も同じ */
function again(code){if(S.busy)return;S.busy=true;$('naoErr').textContent='';prBusy_('同じ紙を組んでいます…');
  rpc('get',{code:code}).then(function(d){if(!d.ok)throw new Error(d.error);var D=d.data,k={sid:D.sid,since:D.since,today:String(D.at).slice(0,10),nm:(stu(D.sid)||{}).name||'',items:D.items.map(function(i){return {r:i.r,w:i.w,p:i.p,q:i.q};})};
    return prep(D,[k]).then(function(){var g=k.Q.map(function(o){return o.r+o.q+o.k+(o.a||'');}).join(),w=D.items.map(function(i){return i.r+i.q+i.k+(i.a||'');}).join();if(g!==w)throw new Error('問題が直されたので、同じ紙は刷れません。□にチェックを入れて、新しい紙を刷ってください');
      var h=tmp(),b;try{b=build(h,k,0,true);}finally{h.remove();}qr(b.q,D.code);S.busy=false;hideLoading();sum();window.__naoDone={n:1,q:[b.q.length],a:[b.a.length],k:[b.L.length],same:1};finish([b],_rpToday().replace(/-/g,'')+'_間違い直しプリント');});})['catch'](fail);}
var prBusyT_=function(t){try{showLoading(t,true);}catch(e){}};
/* ===== 先生が間違いを見る（授業のチェックの［間違い◯問を見る］・ぐるぐるの回と章まとめ）。左＝問題・右＝正解と解き方。D＝kwt_jc_miss の返事・R＝_wsRowsFromPreview_(D) ===== */
function miru(D,R){css();return _ggprLibs_().then(function(){
  var G=ggBuildData({material:R.mat,parts:R.parts,words:R.words},{lazy:true}),m=G.pid&&G.pid[D.part_id];if(!m||!D.body)return null;
  ggFillWords(G,(D.body.words||[]).map(function(w,i){return Object.assign({display_order:i+1},w,{part_id:D.part_id});}));
  var p=(m.k==='CT'?G.cts:G.parts).filter(function(z){return z.id===m.pid;})[0],L=p&&p.rounds[m.r];if(L&&!Array.isArray(L))L=L.items;if(!L||!L.length)return null;
  var ms=(D.miss||[]).map(String),A=(D.state||{}).ans||[],n=0,en=D.subject==='english',X=[];
  L.forEach(function(it,i){var st=it.ren?it.steps:[it],ng=false;st.forEach(function(z){if(A[n]!==undefined&&A[n]!==null?String(A[n])!==String(z.a):false)ng=true;n++;});if(ms.length?ms.indexOf(String(it.wid))>=0:ng){var o={gg:it,no:i+1};gans(o,it);X.push(o);}});
  var d=document.createElement('div');d.className='print-preview-wrap na nami';if(!X.length){d.innerHTML='<p class="jc-sub">どの問題を間違えたかの記録なし</p>';return d;}
  ggUnits(X,en).forEach(function(u,i){var o=X[i],e=u.querySelector('.no:not(.sub)');if(e)e.textContent=o.no;var r=node('<div class="up-item"><div class="up-q"></div><div class="up-a"><div class="nami-a">'+ansHtml(o)+'</div><div class="nami-x">'+stepsOf(o.gg)+'</div></div></div>');r.firstChild.appendChild(wrap(u,en));d.appendChild(r);});
  return d;});}
/* 式と選択肢の列は、画面に置いてから決める */
function miruFit(d){[].slice.call(d.querySelectorAll('.up-item')).forEach(function(e){ggPaper.KX(e);});if(d.querySelector('.ggp'))ggPaper.fitU(d);}
window.ktNao={miru:miru,miruFit:miruFit,open:open,go:go,again:again,load:load,kindOf:kindOf,maiOf:maiOf,maeOf:maeOf,S:S,
  day:function(d){S.day=d;reset();draw();},lim:function(n){S.lim=n;S.ov={};draw();},pick:function(s,on){if(on)S.pk[s]=1;else delete S.pk[s];draw();},mai:function(s,n){S.ov[s]=n;S.pk[s]=1;draw();}};
})();
