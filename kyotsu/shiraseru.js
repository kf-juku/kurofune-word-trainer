/* kyotsu/shiraseru.js：おかしい所を知らせるボタン（2026-12-22 03:12 川上さん決定。正本＝ジョブス用\仕様書\KWT_生徒アプリ.md「★知らせるボタンとテストの画面のヘッダー」）。
   正＝このファイル → gyo_kumikomu.py が印 KT-SR の間に入れる（index.html・student.html）。手で直すのはここだけ。
   前は作る所が5通りあった（index.html の _rpHdFill_・単元別の問題の下の .rp-row・#ws-ov の帯の ws-rp・tango_app.js の rpRow・採点のあとの各問題には無し）。
   ・ktRp.btn(押したときの式)＝上の帯の右に置く「⚠ 知らせる」の HTML（どの画面も同じ形）。index.html の [data-rp-hd]（data-rp-on に式）に _rpHdFill_ が入れる
   ・ktRp.CATS_TOP／CATS_Q＝押したあとの窓の選ぶボタン。上の帯から開いたとき＝画面のこと先・採点のあとの問題から開いたとき＝問題のこと先（kwtReport の ctx.from==='q'）
   ・window.ktRpRow(ボタン)＝採点のあとの1問の行（kyotsu/saiten_gyo.js の row）の「⚠ おかしい所を知らせる」から呼ぶ。行の番号・問題の字・ids を拾って kwtReport を開く */
(function(){
 var R=function(k,y){return '<ruby>'+k+'<rt class="uf">'+y+'</rt></ruby>';};
 var CSS='.kt-rp{display:inline-flex;align-items:center;gap:3px;height:32px;padding:0 10px;border-radius:16px;border:1.5px solid color-mix(in srgb,var(--sub) 45%,transparent);background:transparent;color:var(--sub);font:inherit;font-size:12px;font-weight:700;white-space:nowrap;flex:none;cursor:pointer;line-height:1}'
  +'.kt-rp i{font-size:15px}';
 var ST=function(t){var d=document.createElement('div');d.innerHTML=String(t||'');[].forEach.call(d.querySelectorAll('rt,.wr-rp,.wr-mk,button'),function(x){x.remove();});return (d.textContent||'').replace(/\s+/g,' ').trim();};
 window.ktRp={css:CSS,
  btn:function(on){return '<button type="button" class="kt-rp" onclick="'+String(on||'kwtReport(null)')+'" aria-label="おかしい所を知らせる"><i class="ti ti-alert-triangle"></i><span>'+R('知','し')+'らせる</span></button>';},
  CATS_TOP:[['画面が動かない・押せない',''],['表示がくずれる','字が重なる・はみ出す・映らない'],['音が鳴らない・おかしい',''],['問題・答え・解説がおかしい',''],['そのほか','ログインできない など']],
  CATS_Q:[['答えが正しいのに×になった',''],['解説・選択肢がおかしい','正解がちがう・字のまちがい'],['音・図がおかしい','鳴らない・見えない'],['そのほか','']]};
 window.ktRpRow=function(b){try{
  var row=b&&b.closest&&b.closest('.wr-q');if(!row||!window.kwtReport)return;
  var noEl=row.querySelector('.wr-no'),no=noEl?ST(noEl.innerHTML):'',qb=row.querySelector('.wr-qb'),q=qb?ST(qb.innerHTML).slice(0,160):'';
  var j=row.getAttribute('data-j'),ids={};if(j!=null&&j!=='')ids.j=+j;['data-wid','data-pid','data-id'].forEach(function(a){var v=row.getAttribute(a);if(v)ids[a.slice(5)]=v;});
  var t='';try{var ov=document.getElementById('ws-ov');var tt=document.getElementById('ws-ttl');if(ov&&ov.offsetParent!==null&&getComputedStyle(ov).display!=='none'&&tt)t=ST(tt.innerHTML);if(!t){var nb=document.getElementById('now-bar');if(nb&&nb.style.display!=='none')t=ST(nb.innerHTML);}}catch(e0){}
  /* 解く画面の部品（ぐるぐる・まとめテスト）は、その問題の番号と中身をもらう（toku_app.js の rpInfo の pick） */
  try{if(j!=null&&j!==''){var api=(typeof _ekMtOn!=='undefined'&&_ekMtOn)?_ekMtApi:((typeof _ggApi!=='undefined'&&_ggApi&&_ggApi.app)?_ggApi.app():null);var I=api&&api.rpInfo?api.rpInfo(+j):null;
    if(I){if(I.pid)ids.part_id=I.pid;if(I.q)q=I.q;if(I.no)no=I.no;if(I.test&&t.indexOf(I.test)<0)t=(t?t+'　':'')+I.test;}}}catch(e1){}
  window.kwtReport({from:'q',screen:'採点のあと',where:(t?t+'　':'')+(no?'問題 '+no:'')+'（採点のあと）',q:q,ids:Object.keys(ids).length?ids:null});
 }catch(e){try{window.kwtReport&&window.kwtReport(null);}catch(e2){}}};
 try{if(typeof document!=='undefined'&&document.head&&!document.getElementById('kt-shiraseru')){var s=document.createElement('style');s.id='kt-shiraseru';s.textContent=CSS;document.head.appendChild(s);}}catch(e){}
})();
