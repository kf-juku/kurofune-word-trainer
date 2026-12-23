/* 単語タブ（中学英語スタートダッシュ）の1回分を動かす部品 2026-11-25 ジョブス
   決まり＝ジョブス用\仕様書\ぐるぐる英語_作り方の決まり.md の D3・D7・D12〜D19（見本 KWT 直下 20261125_モック_単語タブ.html）
   流れ＝見る → なぞる（指で）→ 意味（英語を見て4択）→ 英語を書く（意味を見て1文字ずつ。フレーズは語ずつ）→ 小テスト（前の回の5語を先に・その回の5語）→ 採点の画面
   練習（意味・英語を書く）は、まちがえた問題を全部正解になるまで出し直す。記録は1周目の正答数。小テストは1回きり・点は「前の回」と「その回」に分ける（D17）
   使い方：TangoApp.mount(host,{data, no, mode:'round'|'redo', rec:{記録}, onDone:function(state){…}, onClose:function(){…}})
   データ＝tango\sd_tango.json（作り方＝ジョブス用\作業\20261125_単語タブ\tango.py app）。2026-11-30 共通部品化 段4：色は土台の変数（kyotsu\\dodai.css）、カード・ボタン・選択肢・聞くボタン・語を入れる枠と札・おかしい所を知らせるは本体の部品（.card .btn .choice .ex-spk .ro-* .rp-btn）を使う＝生徒アプリ（index.html）の中で動かす。自前の CSS（.tg- で始める）は置き場所と大きさだけ。色の値をここに書かない（書き順の番号のオレンジと、青い地の上の白い字だけ別） */
(function(){
'use strict';
/*KT-MDA:ここから（正＝kyotsu/mada.js。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
/* kyotsu/mada.js：まだの所へ連れていく部品（2026-12-21 23:33 川上さん D「はい」・23:05「次に進めないときに、まだ答えてないやつあるよってアラートが出たり、シール剥がせてないやつあるよって分かる仕組みがあったと思うんだけど、なんでこれには入ってないの？共通部品化してないのかな」）。
   直すのはここだけ → 道具 gyo_kumikomu.py（印 KT-MDA）。入れ先＝kyotsu/toku_app.js（ぐるぐるのシール・作図の案内）・tango/tango_app.js（単語テストの答えていない問題）。
   前は toku_app.js の __gWrTip と WS_CSS の .gwtip にだけあった（2026-12-11 18:34 川上さん「あ」・見本＝モック\20261211_シールの案内\）。
   ktMada.css：案内の吹き出し（.gwtip）と光らせる動き（.gwpl・2回）
   ktMada.go(to,mark,text,after)：to まで動かす → after（無ければ to）のすぐ下に text を 2 秒出す → mark を 2 回光らせる */
var ktMada={css:".gwtip{position:relative;margin:10px auto 2px;width:max-content;max-width:100%;background:var(--tk-ink,#1a2535);color:var(--tk-surface,#fff);font-size:13px;font-weight:700;padding:7px 12px;border-radius:10px}.gwtip:after{content:'';position:absolute;left:50%;top:-7px;margin-left:-7px;border:7px solid transparent;border-top:0;border-bottom-color:var(--tk-ink,#1a2535)}@keyframes gwpl{0%,100%{box-shadow:0 0 0 0 rgba(59,130,246,0)/*iro:予備*/}50%{box-shadow:0 0 0 6px rgba(59,130,246,.45)/*iro:予備*/}}.gwpl{animation:gwpl .5s ease-in-out 2}",
 go:function(to,mark,text,after){try{try{to.scrollIntoView({behavior:'smooth',block:'center'});}catch(e0){}var r=to.getRootNode?to.getRootNode():document;(r.querySelectorAll?r:document).querySelectorAll('.gwtip').forEach(function(x){x.remove();});
  var t=document.createElement('div');t.className='gwtip';t.textContent=text;(after||to).insertAdjacentElement('afterend',t);
  if(mark){mark.classList.remove('gwpl');void mark.offsetWidth;mark.classList.add('gwpl');}setTimeout(function(){t.remove();if(mark)mark.classList.remove('gwpl');},2000);}catch(e){}}};
/*KT-MDA:ここまで*/
var CSS='.tg .ny-res{font-size:40px;font-weight:800}.tg .ny-res small{font-size:16px}.tg .ny-ml{text-align:left;margin-top:8px}.tg .ny-ml div{display:flex;gap:8px;padding:6px 0;border-top:1px solid var(--line);font-size:15px;flex-wrap:wrap}.tg .ny-ml .x{color:var(--ng);font-weight:800}.tg .ny-ml .o{color:var(--ok);font-weight:800}.tg .ny-ml .y{color:var(--sub);font-size:13px}.tg .tg-nx{font-size:13px;color:var(--sub);margin-top:8px}.tg{font-family:inherit;color:var(--ink);max-width:560px;margin:0 auto;padding:4px 2px 30px}.tg *{box-sizing:border-box}'
+'.tg-d1{margin:4px 0 10px}'
+'.tg-card.card{padding:16px;text-align:center;margin-bottom:0}'
+'.tg-cnt{font-size:12px;color:var(--sub)}.tg-tip{font-size:13px;margin-top:2px}.tg-big{font-size:44px;font-weight:800;margin:10px 0 4px;word-break:break-word;line-height:1.15}.tg-big.tg-phr{font-size:30px}'
+'.tg-yomi{font-size:16px;color:var(--sub)}.tg-yomi b{font-weight:800;color:var(--ink)}.tg-ja{font-size:20px;font-weight:700;margin-top:4px}'
+'.tg-hint{margin-top:12px;font-size:14px;background:var(--fix-soft);border:1px solid var(--fix);border-radius:8px;padding:9px;text-align:left;line-height:1.6}'
+'.tg .tg-spk{margin-top:10px}'
+'.tg-row{display:flex;gap:8px;margin-top:14px}.tg .tg-btn{flex:1;margin:0}.tg .tg-btn:disabled{background:var(--chip);color:var(--sub);border-color:transparent;cursor:default;opacity:1}.tg .tg-btn[hidden],.tg-row3[hidden]{display:none}'
+'.tg-q{font-size:15px;font-weight:700;text-align:left;margin-bottom:10px}'
+'.tg-cells{position:absolute;left:8px;right:8px;top:12%;bottom:9%;display:flex;gap:4px;pointer-events:none}.tg-cells span{flex:1;border:1.2px solid var(--line2);border-radius:8px}'
+'.tg-tr{position:relative;width:100%;height:210px;border:1px solid var(--line);border-radius:10px;background:var(--surface);touch-action:none;overflow:hidden}.tg-tr canvas{position:absolute;inset:0;width:100%;height:100%}'
+'.tg-chc:not(.g2) .choice:last-child{margin-bottom:0}.tg .g2.tg-chc{margin-bottom:0}'
+'.tg .tg-slots{margin:6px 0 12px}.tg-slots .tg-fix{font-size:22px;font-weight:700;min-width:10px;padding:0 1px;display:flex;align-items:center}.tg '
+'.tg-c .tg-slots{gap:5px}.tg-c .tg-slots .ro-sl,.tg-c .tg-slots .ro-chip{min-width:38px;height:46px;padding:0 6px;font-size:22px}.tg-c .tg-tiles{gap:6px}.tg-c .tg-tiles .ro-tok{min-width:44px;padding:0 10px;font-size:21px}'
+'.tg '
+'.tg-fb{margin-top:12px;font-size:15px;min-height:24px}.tg-fb.ok{color:var(--ok);font-weight:700}.tg-fb.ng{color:var(--ng)}'
+'.tg-res .tg-sc{font-size:40px;font-weight:800}.tg-res .tg-sc small{font-size:16px}.tg-two{display:flex;gap:8px;margin:12px 0}.tg-two>div{flex:1;border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--surface)}.tg-two b{font-size:26px}.tg-two .k{font-size:12px;color:var(--sub)}'
+'.tg-teach{border:2px solid var(--ink);border-radius:10px;padding:10px;text-align:center;font-weight:800;margin:10px 0;background:var(--surface)}.tg-teach small{display:block;font-weight:400;font-size:12px;color:var(--sub);margin-top:2px}'
+'.tg-ml{text-align:left;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:4px 12px}.tg-ml div{display:flex;gap:8px;padding:8px 0;border-top:1px solid var(--line);font-size:15px}.tg-ml div:first-child{border-top:0}.tg-ml .x{color:var(--ng);font-weight:800}.tg-ml .o{color:var(--ok);font-weight:800}.tg-ml .a{font-weight:800}.tg-ml .y{color:var(--sub);font-size:13px}'
+'.tg-row3{display:flex;gap:6px;margin-top:12px}.tg .tg-row3 .tg-btn{padding:12px 6px;font-size:15px}.tg .rp-row{margin:-4px 0 6px}.tg-bj{font-size:26px;font-weight:800;margin:6px 0 2px}.tg-ans{font-family:inherit;font-size:30px;font-weight:800;margin:8px 0 0;color:var(--accent);min-height:38px}'
+'.tg-perf{font-size:22px;font-weight:800;color:var(--gold-ink);margin:4px 0}';
var cssDone=false;
/* 2026-11-26 単語タブ：書き順つきの字（決まり D23）。tango_app.js の中に入れて使う部品の下書き。
   座標＝4本線：y 0＝1本目・1＝2本目・2＝3本目（下の太い線）・3＝4本目。x は字の左はしを0。
   1字＝{w:幅, s:[画, …]}。画＝点の並び（点＝[x,y]）。描く向きは並びの順＝書き順の向き。
   書き順の元（PC のフォルダ ジョブス用\データ\参考書\英語\入門\）＝大文字は はじめてのアルファベット.pdf（PDF 4〜10ページ・2026-11-26 に全部照らした）、小文字は アルファベットの名人(フォニックス付き)_本体.pdf の6ページ（はじめての〜に小文字が無いため）。 */
var ABC=(function(){
  function L(){var a=[];for(var i=0;i<arguments.length;i+=2)a.push([arguments[i],arguments[i+1]]);return a;}
  /* だ円の弧：中心 cx,cy・半径 rx,ry・角度 a0→a1（度。0＝右・90＝下・-90＝上）。a0>a1 なら反時計回り（画面で左回り） */
  function A(cx,cy,rx,ry,a0,a1,n){var o=[],k,N=n||Math.max(8,Math.round(Math.abs(a1-a0)/8));for(k=0;k<=N;k++){var t=(a0+(a1-a0)*k/N)*Math.PI/180;o.push([cx+rx*Math.cos(t),cy+ry*Math.sin(t)]);}return o;}
  function J(){var o=[];for(var i=0;i<arguments.length;i++){var p=arguments[i];if(o.length&&p.length&&Math.abs(o[o.length-1][0]-p[0][0])<1e-6&&Math.abs(o[o.length-1][1]-p[0][1])<1e-6)p=p.slice(1);o=o.concat(p);}return o;}
  var G={
  /* 2026-11-26 19:20 川上さん「アルファベットに決まった書き順は無い。本をベースに、書きやすい一筆にする」：V・W・v・w・L・Z・a・d・q・g・b・p・h・n・m・r・u は一筆（縦の線は戻って山・丸に続ける） */
  
  /* ===== 大文字（1本目〜3本目） ===== */
  A:{w:1,s:[L(.5,0,0,2),L(.5,0,1,2),L(.2,1.35,.8,1.35)]},
  B:{w:.82,s:[L(0,0,0,2),J(L(0,0,.42,0),A(.42,.5,.36,.5,-90,90),L(.42,1,0,1)),J(L(0,1,.46,1),A(.46,1.5,.36,.5,-90,90),L(.46,2,0,2))]},
  C:{w:.95,s:[A(.5,1,.48,1,-40,-320)]},
  D:{w:.9,s:[L(0,0,0,2),J(L(0,0,.32,0),A(.32,1,.56,1,-90,90),L(.32,2,0,2))]},
  E:{w:.78,s:[L(0,0,0,2),L(0,2,.78,2),L(0,0,.78,0),L(0,1,.68,1)]},
  F:{w:.75,s:[L(0,0,0,2),L(0,0,.75,0),L(0,1,.65,1)]},
  G:{w:1,s:[A(.5,1,.48,1,-40,-345),L(.55,1,.98,1),L(.98,1,.98,1.95)]},
  H:{w:.9,s:[L(0,0,0,2),L(.9,0,.9,2),L(0,1,.9,1)]},
  I:{w:.5,s:[L(.25,0,.25,2),L(0,0,.5,0),L(0,2,.5,2)]},
  J:{w:.7,s:[J(L(.65,0,.65,1.55),A(.35,1.55,.3,.45,0,170))]},
  K:{w:.85,s:[L(0,0,0,2),L(.85,0,0,1.15),L(.28,.85,.85,2)]},
  L:{w:.7,s:[L(0,0,0,2,.7,2)]},
  M:{w:1.05,s:[L(0,0,0,2),L(1.05,0,1.05,2),L(0,0,.525,2),L(1.05,0,.525,2)]},
  N:{w:.9,s:[L(0,0,0,2),L(.9,0,.9,2),L(0,0,.9,2)]},
  O:{w:1.05,s:[A(.525,1,.52,1,-90,-450)]},
  P:{w:.8,s:[L(0,0,0,2),J(L(0,0,.42,0),A(.42,.55,.38,.55,-90,90),L(.42,1.1,0,1.1))]},
  Q:{w:1.05,s:[A(.525,1,.52,1,-90,-450),L(.6,1.35,1.02,2)]},
  R:{w:.85,s:[L(0,0,0,2),J(L(0,0,.42,0),A(.42,.55,.38,.55,-90,90),L(.42,1.1,0,1.1)),L(.35,1.1,.85,2)]},
  S:{w:.8,s:[J(A(.4,.5,.38,.48,-25,-270),A(.4,1.5,.38,.5,-90,155))]},
  T:{w:.9,s:[L(.45,0,.45,2),L(0,0,.9,0)]},
  U:{w:.9,s:[J(L(0,0,0,1.45),A(.45,1.45,.45,.55,180,0),L(.9,1.45,.9,0))]},
  V:{w:.95,s:[L(0,0,.475,2,.95,0)]},
  W:{w:1.3,s:[L(0,0,.3,2,.65,0,1,2,1.3,0)]},
  X:{w:.9,s:[L(0,0,.9,2),L(.9,0,0,2)]},
  Y:{w:.9,s:[L(0,0,.45,1),L(.9,0,.45,1),L(.45,1,.45,2)]},
  Z:{w:.85,s:[L(0,0,.85,0,0,2,.85,2)]},
  /* ===== 小文字（2本目〜3本目・上は1本目・下は4本目） ===== */
  a:{w:.72,s:[J(A(.33,1.5,.33,.5,-20,-380),L(.68,1,.68,2))]},
  b:{w:.75,s:[J(L(0,0,0,2,0,1.5),A(.37,1.5,.37,.5,180,540))]},
  c:{w:.68,s:[A(.36,1.5,.34,.5,-40,-320)]},
  d:{w:.75,s:[J(A(.38,1.5,.36,.5,-20,-380),L(.74,0,.74,2))]},
  e:{w:.72,s:[J(L(.02,1.5,.7,1.5),A(.36,1.5,.34,.5,0,-310))]},
  f:{w:.55,s:[J(A(.42,.35,.18,.33,-30,-180),L(.24,.35,.24,2)),L(0,1,.5,1)]},
  g:{w:.72,s:[J(A(.34,1.5,.33,.5,-20,-380),L(.68,1,.68,2.5),A(.36,2.5,.32,.42,0,165))]},
  h:{w:.72,s:[J(L(0,0,0,2,0,1.45),A(.36,1.45,.36,.45,180,360),L(.72,1.45,.72,2))]},
  i:{w:.2,s:[L(.1,1,.1,2),L(.1,.5,.1,.56)]},
  j:{w:.45,s:[J(L(.38,1,.38,2.5),A(.1,2.5,.28,.42,0,165)),L(.38,.5,.38,.56)]},
  k:{w:.7,s:[L(0,0,0,2),L(.65,1,0,1.6),L(.18,1.48,.7,2)]},
  l:{w:.2,s:[L(.1,0,.1,2)]},
  m:{w:1.15,s:[J(L(0,1,0,2,0,1.4),A(.29,1.4,.29,.4,180,360),L(.58,1.4,.58,2,.58,1.4),A(.86,1.4,.28,.4,180,360),L(1.14,1.4,1.14,2))]},
  n:{w:.72,s:[J(L(0,1,0,2,0,1.45),A(.36,1.45,.36,.45,180,360),L(.72,1.45,.72,2))]},
  o:{w:.75,s:[A(.375,1.5,.37,.5,-90,-450)]},
  p:{w:.75,s:[J(L(0,1,0,3,0,1.5),A(.37,1.5,.37,.5,180,540))]},
  q:{w:.75,s:[J(A(.36,1.5,.35,.5,-20,-380),L(.72,1,.72,3))]},
  r:{w:.55,s:[J(L(0,1,0,2,0,1.45),A(.3,1.45,.3,.42,180,300))]},
  s:{w:.62,s:[J(A(.31,1.25,.29,.24,-25,-270),A(.31,1.75,.29,.25,-90,155))]},
  t:{w:.5,s:[J(L(.18,.4,.18,1.8),A(.38,1.8,.2,.2,180,90),L(.38,2,.48,1.95)),L(0,1,.45,1)]},
  u:{w:.72,s:[J(L(0,1,0,1.55),A(.35,1.55,.35,.45,180,0),L(.7,1.55,.7,1,.7,2))]},
  v:{w:.72,s:[L(0,1,.36,2,.72,1)]},
  w:{w:1.05,s:[L(0,1,.25,2,.52,1,.79,2,1.05,1)]},
  x:{w:.68,s:[L(0,1,.68,2),L(.68,1,0,2)]},
  y:{w:.72,s:[L(0,1,.36,2),L(.72,1,.15,3)]},
  z:{w:.68,s:[J(L(0,1,.68,1),L(.68,1,0,2),L(0,2,.68,2))]},
  /* ===== 記号 ===== */
  '.':{w:.2,s:[L(.1,1.95,.1,2)]},
  ',':{w:.2,s:[L(.12,1.92,.04,2.3)]},
  "'":{w:.2,s:[L(.12,0,.08,.35)]},
  '?':{w:.7,s:[J(A(.35,.5,.33,.45,190,450),L(.35,.95,.35,1.4)),L(.35,1.95,.35,2)]},
  '!':{w:.2,s:[L(.1,0,.1,1.45),L(.1,1.95,.1,2)]},
  '-':{w:.4,s:[L(0,1.5,.4,1.5)]},
  ' ':{w:.8,s:[]}
  };
  /* 文字列 → 置いた字の並び。gap＝字のあいだ（単位） */
  function layout(txt,gap){var x=0,o=[];gap=gap==null?.28:gap;String(txt).replace(/[～~]/g,' ').split('').forEach(function(ch){var g=G[ch];if(!g){if(/[　-￿]/.test(ch))return;g=G[' '];}o.push({ch:ch,x:x,g:g});x+=g.w+gap;});return {items:o,w:Math.max(.1,x-gap)};}
  /* 描くための変換：箱 W×H に4本線（Y＝[1本目,2本目,3本目,4本目] の高さの割合）で、左右の余白 pad */
  function fit(txt,W,H,Y,pad){var lay=layout(txt,/\s/.test(String(txt).trim())?.5:.75),u=(Y[2]-Y[0])*H/2;/* 番号の丸が箱の外に切れないように、左右の余白は字の高さの2割以上（11-26 19:0x）*/var sc=Math.min(u,(W-2*Math.max(pad||12,24))/lay.w);
    var ox=(W-lay.w*sc)/2;function yy(v){var i=Math.floor(v),f=v-i;if(i>=3)return Y[3]*H+(v-3)*(Y[3]-Y[2])*H;return (Y[i]+(Y[i+1]-Y[i])*f)*H;}
    /* 縦の目盛りは4本線にそろえ、横は sc で縮める（字が細長くならないように、縦も同じ割合でちぢめる＝ちぢんだら線の真ん中にそろえる） */
    var k=sc/u;function P(x,y){var Y0=yy(y),Yb=yy(2);return [ox+x*sc,Yb+(Y0-Yb)*k];}
    return {lay:lay,P:P,sc:sc};}
  /* 画の点を画面の点に */
  function strokes(txt,W,H,Y,pad){var f=fit(txt,W,H,Y,pad),o=[];f.lay.items.forEach(function(it,ci){it.g.s.forEach(function(st,si){o.push({ci:ci,si:si,ch:it.ch,pts:st.map(function(p){return f.P(it.x+p[0],p[1]);})});});});return {list:o,sc:f.sc};}
  /* 1文字ずつ箱の中に置く（見ないで書くの答え・2026-12-15 19:22 川上さん「V ア」見本 20261215_見本_なぞると見ないで書く）。箱＝左右 8・すき間 4 で n 等分（.tg-cells と同じ）。字の大きさは全部の字で同じ（いちばん窮屈な字に合わせる） */
  function cells(txt,n,W,H,Y){var ch=String(txt).split(''),cw=(W-16-4*(n-1))/n,u=(Y[2]-Y[0])*H/2,sc=u,o=[];
    ch.forEach(function(c){var g=G[c]||G[' '];if(g.w>0)sc=Math.min(sc,(cw-12)/g.w);});var k=sc/u;
    function yy(v){var i=Math.floor(v),f=v-i;if(i>=3)return Y[3]*H+(v-3)*(Y[3]-Y[2])*H;return (Y[i]+(Y[i+1]-Y[i])*f)*H;}
    ch.forEach(function(c,ci){var g=G[c]||G[' '],ox=8+ci*(cw+4)+(cw-g.w*sc)/2;g.s.forEach(function(st,si){o.push({ci:ci,si:si,ch:c,pts:st.map(function(p){var Y0=yy(p[1]),Yb=yy(2);return [ox+p[0]*sc,Yb+(Y0-Yb)*k];})});});});
    return {list:o,sc:sc};}
  function path(g,pts){g.beginPath();pts.forEach(function(p,i){if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);});if(pts.length===1)g.lineTo(pts[0][0]+.1,pts[0][1]);}
  /* うすい字（なぞる元）：太い灰色の線 */
  function drawGuide(g,S,col){g.save();g.strokeStyle=col||'#d1d5db'/*iro:図*/;g.lineCap='round';g.lineJoin='round';g.lineWidth=Math.max(6,S.sc*.16);S.list.forEach(function(s){path(g,s.pts);g.stroke();});g.restore();}
  /* 書き始めの番号と矢印（字ごとに 1・2・3…） */
  function drawNums(g,S){g.save();var r=Math.max(6,S.sc*.085);g.font='700 '+Math.round(r*1.25)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';
    var used=[];S.list.forEach(function(s){var p=s.pts[0],q=s.pts[Math.min(s.pts.length-1,3)];if(s.pts.length<2)return;var dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
      /* 矢印（2026-11-26 15:39 川上さん「矢印の向き分かりづらい」）：うすい字の線の上を、書き始めから画の半分ほどまでオレンジの線でなぞり、先に矢じり＝曲がる字も向きが分かる */
      var Lm=Math.min(S.sc*.62,(function(){var L=0;for(var k=1;k<s.pts.length;k++)L+=Math.hypot(s.pts[k][0]-s.pts[k-1][0],s.pts[k][1]-s.pts[k-1][1]);return L;})()*.55),run=[p],acc=0;
      for(var k=1;k<s.pts.length&&acc<Lm;k++){var e=Math.hypot(s.pts[k][0]-s.pts[k-1][0],s.pts[k][1]-s.pts[k-1][1]);if(acc+e>Lm){var f=(Lm-acc)/e;run.push([s.pts[k-1][0]+(s.pts[k][0]-s.pts[k-1][0])*f,s.pts[k-1][1]+(s.pts[k][1]-s.pts[k-1][1])*f]);acc=Lm;break;}run.push(s.pts[k]);acc+=e;}
      if(acc>r*1.5){g.strokeStyle='#f97316'/*iro:図*/;g.lineWidth=Math.max(2,r*.45);g.lineCap='round';g.lineJoin='round';g.beginPath();run.forEach(function(q,i){if(i)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1]);});g.stroke();
        var e1=run[run.length-1],e0=run[Math.max(0,run.length-3)],ex=e1[0]-e0[0],ey=e1[1]-e0[1],ed=Math.hypot(ex,ey)||1;ex/=ed;ey/=ed;var h=r*1.15;
        g.fillStyle='#f97316'/*iro:図*/;g.beginPath();g.moveTo(e1[0]+ex*h*.6,e1[1]+ey*h*.6);g.lineTo(e1[0]-ex*h*.6-ey*h*.7,e1[1]-ey*h*.6+ex*h*.7);g.lineTo(e1[0]-ex*h*.6+ey*h*.7,e1[1]-ey*h*.6-ex*h*.7);g.closePath();g.fill();}
      /* 番号：書き始めの点の、進む向きと反対側 */
      var c=[p[0]-dx*r*1.2-dy*r*.2,p[1]-dy*r*1.2+dx*r*.2],t=0;   /* 同じ所から始まる画の番号は重ならないようにずらす */
      used.push({c:c,n:s.si+1,ci:s.ci});});/* 2026-11-26 19:0x 川上さん「Wの書き順直して」：同じ所から始まる画の番号（W・w の 2 と 3 など）は、重なった組ごとに、書く順に左から右へ横に並べる。前は後の番号を左へずらしていて、w の 4 が 1 より左に出ていた */var grp=[];used.forEach(function(u){var G=null;grp.some(function(q){if(q[0].ci===u.ci&&q.some(function(v){return Math.hypot(v.c[0]-u.c[0],v.c[1]-u.c[1])<r*2.05;})){G=q;return true;}return false;});if(G)G.push(u);else grp.push([u]);});grp.forEach(function(q){var cx=q.reduce(function(a,v){return a+v.c[0];},0)/q.length,cy=Math.min.apply(null,q.map(function(v){return v.c[1];}));q.forEach(function(v,k){var x=q.length>1?cx+(k-(q.length-1)/2)*r*2.15:v.c[0],y=q.length>1?cy:v.c[1];g.fillStyle='#f97316'/*iro:図*/;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.fillStyle='#fff'/*iro:図*/;g.fillText(String(v.n),x,y+.5);});});
    g.restore();}
  /* 書き順を動かして見せる：1画ずつ線をのばす。done で終わり。返り＝止める関数 */
  function animate(g,S,redraw,done,msPer){var i=0,t0=0,stop=false,ms=msPer||520,win=g.canvas.ownerDocument.defaultView;
    function len(p){var L=0;for(var k=1;k<p.length;k++)L+=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);return L;}
    function part(p,f){var T=len(p)*f,o=[p[0]],L=0;for(var k=1;k<p.length;k++){var d=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);if(L+d>=T){var r=d?(T-L)/d:0;o.push([p[k-1][0]+(p[k][0]-p[k-1][0])*r,p[k-1][1]+(p[k][1]-p[k-1][1])*r]);break;}o.push(p[k]);L+=d;}return o;}
    /* 2026-11-26 19:30 川上さん「鉛筆マークもアニメーションで動かすのどう？」：書いている所に鉛筆の先を出す＝一筆の字で線を戻る所も、鉛筆が上へ戻るので分かる */function pencil(pt){var u=Math.max(14,S.sc*.5);g.save();g.translate(pt[0],pt[1]);g.rotate(-Math.PI/4);g.fillStyle='#f5d0a9'/*iro:図*/;g.beginPath();g.moveTo(0,0);g.lineTo(u*.55,-u*.16);g.lineTo(u*.55,u*.16);g.closePath();g.fill();g.fillStyle='#374151'/*iro:図*/;g.beginPath();g.moveTo(0,0);g.lineTo(u*.18,-u*.055);g.lineTo(u*.18,u*.055);g.closePath();g.fill();g.fillStyle='#facc15'/*iro:図*/;g.fillRect(u*.55,-u*.16,u*1.25,u*.32);g.fillStyle='#9ca3af'/*iro:図*/;g.fillRect(u*1.8,-u*.16,u*.14,u*.32);g.fillStyle='#f9a8d4'/*iro:図*/;g.fillRect(u*1.94,-u*.16,u*.26,u*.32);g.strokeStyle='rgba(0,0,0,.35)'/*iro:図*/;g.lineWidth=1;g.strokeRect(u*.55,-u*.16,u*1.65,u*.32);g.restore();}
    function frame(ts){if(stop)return;if(!t0)t0=ts;/* 2026-11-26 19:23 川上さん「一筆書きは丸1だけだと分からないかも」：1画の時間を線の長さに合わせる（縦線1本＝ms。一筆の m・h などは長いぶんゆっくり動き、戻る所が見える） */var msI=Math.max(ms*.7,ms*len(S.list[i].pts)/(2*S.sc));var f=Math.min(1,(ts-t0)/msI);redraw();g.save();g.strokeStyle='#2563eb'/*iro:図*/;g.lineCap='round';g.lineJoin='round';g.lineWidth=Math.max(5,S.sc*.13);
      for(var k=0;k<i;k++){path(g,S.list[k].pts);g.stroke();}if(i<S.list.length){var pp=part(S.list[i].pts,f);path(g,pp);g.stroke();g.restore();pencil(pp[pp.length-1]);}else g.restore();
      if(f>=1){i++;t0=0;if(i>=S.list.length){if(done)done();return;}}win.requestAnimationFrame(frame);}
    if(S.list.length)win.requestAnimationFrame(frame);else if(done)done();
    return function(){stop=true;};}
  return {G:G,layout:layout,strokes:strokes,cells:cells,drawGuide:drawGuide,drawNums:drawNums,animate:animate};
})();

/* 2026-12-21 22:25〜22:33 川上さん（文面 OK・B OK）：単語の画面の生徒に出る文はここ1か所。教材の名前・その教材だけの段の話は書かない（「このあと」は段の名前を並べる）。決まり＝ジョブス用\仕様書\単語教材_アプリと紙の決まり.md の目的（覚え方の指導をアプリと紙の流れに任せる） */
var TX={
 prevHead:function(no,n){return rb('前回','ぜんかい')+' No.'+no+' の'+rb('単語','たんご')+'テスト　'+n+rb('問','もん');},
 curHead:function(no,n){return rb('今回','こんかい')+' No.'+no+' の'+rb('語','ご')+'　'+n+rb('問','もん');},
 curSub:function(){return rb('知','し')+'らない'+rb('語','ご')+'を'+rb('見','み')+'つけるテストです。まちがえた'+rb('語','ご')+'だけ、このあと'+rb('練習','れんしゅう')+'します。';},
 prevMiss:function(no,m){return rb('前回','ぜんかい')+' No.'+no+' で'+rb('練習','れんしゅう')+'した'+rb('語','ご')+'を、'+m+rb('語','ご')+rb('忘','わす')+'れています。<br>1'+rb('回','かい')+rb('練習','れんしゅう')+'しただけでは、'+rb('忘','わす')+'れてしまいます。まちがえた'+rb('語','ご')+'を'+rb('紙','かみ')+'の'+rb('練習','れんしゅう')+'の'+rb('欄','らん')+'（'+rb('紙','かみ')+'がない'+rb('人','ひと')+'はノートか'+rb('単語','たんご')+'カード）に'+rb('書','か')+'いて、'+rb('次','つぎ')+'の'+rb('日','ひ')+'にもう'+rb('一度','いちど')+rb('見','み')+'よう。<br>No.'+no+' は'+rb('再','さい')+'テストに'+rb('入','はい')+'りました。';},
 curMiss:function(){return 'まちがえた'+rb('語','ご')+'に、'+rb('紙','かみ')+'の'+rb('単語','たんご')+'リストの ✓ の'+rb('欄','らん')+'で'+rb('印','しるし')+'をつけよう。'+rb('紙','かみ')+'がない'+rb('人','ひと')+'はノートに'+rb('書','か')+'いておこう。'+rb('勘','かん')+'で'+rb('当','あ')+'たった'+rb('語','ご')+'にも'+rb('印','しるし')+'をつけて、'+rb('自分','じぶん')+'で'+rb('練習','れんしゅう')+'しておこう。';},
 writeAll:function(){return rb('意味','いみ')+'が'+rb('分','わ')+'かっていても、'+rb('書','か')+'けるとは'+rb('限','かぎ')+'りません。'+rb('今回','こんかい')+'の'+rb('語','ご')+'は'+rb('全部','ぜんぶ')+'、'+rb('書','か')+'いて'+rb('練習','れんしゅう')+'します。';},
 perf:function(){return rb('全問正解','ぜんもんせいかい')+'！';},
 next:function(names){return names&&names.length?'<div class="tg-nx">このあと：'+names.join(' → ')+'</div>':'';}
};
function addCss(doc){if(cssDone)return;var s=doc.createElement('style');s.textContent=CSS+ktMada.css;doc.head.appendChild(s);cssDone=true;}
var rb=window.rb;   /* 2026-12-01 番号11：ふりがなは kyotsu/furi.js の1つ（生徒アプリの中にある） */
var SPK='<i class="ti ti-volume"></i><span>'+rb('聞','き')+'く</span>',SPK2='<i class="ti ti-volume"></i><span>もう'+rb('一回','いっかい')+rb('聞','き')+'く</span>';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function shuffle(a,seed){a=a.slice();var x=seed||(Date.now()%2147483647)||7;for(var i=a.length-1;i>0;i--){x=(x*16807)%2147483647;var j=x%(i+1);var t=a[i];a[i]=a[j];a[j]=t;}return a;}
var AU=null;function play(it,base){try{if(AU){AU.pause();AU=null;}var L=it.au||[];if(!L.length)return;var p=L[Math.floor(Math.random()*L.length)];AU=ktAudio_((base||'')+p);AU.play().catch(function(){});}catch(e){}}
function isPh(it){return /\s/.test(it.en.trim())||/[.?!]$/.test(it.en.trim());}
/* 英語を書くときの部品：1語の語は1文字ずつ、フレーズは語ずつ（D15。フレーズを1文字ずつは長すぎる） */
function pieces(it,pf){var en=it.en.replace(/～/g,'').trim();
  if(isPh(it)){var w=en.match(/[A-Za-z']+|[.?!,]/g)||[];return {kind:'w',ans:w.filter(function(x){return /[A-Za-z]/.test(x);}),fix:w};}
  var s=en.split(''),ans=s.filter(function(c){return /[A-Za-z]/.test(c);});
  /* 2026-12-15 19:22 川上さん「S ア」（修正メモ箱 q4x7）：1文字ずつ選ぶ語で7文字以上は、最初の1文字を入れておく（スタートダッシュ 156 語中 27 語）。入れておいた字は札にしない＝箱にもしない。英語を書く・小テスト（spell）だけ＝pieces(it,1)。見ないで書くは全部の字 */
  var pre=(pf&&ans.length>=7)?1:0;if(pre){var j=s.indexOf(ans[0]);s=s.slice();s[j]={pre:ans[0]};ans=ans.slice(1);}
  return {kind:'c',ans:ans,fix:s,pre:pre};}
function mount(host,o){
  var doc=host.ownerDocument;addCss(doc);
  var D=o.data,R=D.rounds[o.no-1],PREV=o.no>1?D.rounds[o.no-2]:null,base=o.audioBase||'';
  var mode=o.mode||'round';
  /* 2026-12-21 10:19・10:28 川上さん（単語教材_アプリと紙の決まり.md §2・§11）：書く教材の回の流れ＝①単語テスト（前の回の語だけ・点）→ ②練習（前の回で間違えた語を頭に・今までの段を削らない＝見る→なぞる→見ないで書く→意味→英語を書く）→ ③確かめ（今回の語・点にしない）。st.ph＝'t'（はじめの単語テスト）／'p'（練習と確かめ）。再テストはその回の語の単語テストだけ */
  var st={ph:(mode!=='redo'&&PREV)?'t':'p',stage:mode==='redo'?5:0,i:0,first:{},queue:[],test:[],ti:0,res:[],pres:[],pmiss:[],t0:Date.now()};
  var PI=R.items;function setPI(){var P=st.pmiss||[];PI=(PREV&&P.length?PREV.items.filter(function(x){return P.indexOf(x.en)>=0;}):[]).concat(R.items);st.npre=PI.length-R.items.length;}
  var root=doc.createElement('div');root.className='tg';host.innerHTML='';host.appendChild(root);
  var STG=['見る','なぞる','見ないで書く','意味','英語を書く','確かめ'];   /* 2026-12-20 呼び名＝単語テスト・再テスト（単語教材_アプリと紙の決まり.md §0） */
  var REDOH=rb('再','さい')+'テスト';
  /* 2026-11-26 おかしい所を知らせる（student.html の window.kwtReport を呼ぶ。無い所＝試す画面では出さない） */
  var curItem=function(){try{if(st.ph==='t'||st.stage===5){var q=st.test[st.ti];return q&&q.it;}if(st.stage===2){return PI[st.bq&&st.bq[0]];}if(st.stage===3||st.stage===4){return PI[st.queue[0]];}return PI[st.i];}catch(e){return null;}}
  function rpRow(){return '';}   /* 2026-12-22 03:12 川上さん決定（知らせるボタン 決まり2）：問題の上の［おかしい所を知らせる］はやめた。上の帯（#ws-ov）の［⚠ 知らせる］が window.__tgRp を呼ぶ */
  try{doc.defaultView.__tgRp=function(){var w=doc.defaultView,it=curItem();if(!w||!w.kwtReport)return;
    w.kwtReport({screen:'単語タブ（'+(D.title||'中学英語スタートダッシュ')+'）',where:(D.flow==='nyushi'?D.title+'　No.'+o.no+'　'+(st.ns||''):'中学英語スタートダッシュ　単語　No.'+o.no+'　'+(st.ph==='t'?'単語テスト':(STG[st.stage]||'')))+(mode==='redo'?'（再テスト）':''),q:it?(it.en+'／'+it.ja):'',ids:{round:o.no,stage:st.stage,en:it&&it.en}});};}catch(eTg){}
  /* 2026-12-22 03:12 川上さん決定（ヘッダー 決まり4）：進み具合の帯（.tg-d1）は #ws-ov の上の帯の2行目（#ws-band）に出す＝下へ進んでも見える。
     描くたびに root の頭に作られた帯を #ws-band へ移す（帯が無い画面では #ws-band を空に）。#ws-ov の外（試す画面）では動かない */
  var bandMo=null;try{var syncBand=function(){var wb=doc.getElementById('ws-band');if(!wb||!(root.closest&&root.closest('#ws-ov')))return;var b=root.querySelector(':scope>.tg-d1,:scope>.tg-res>.tg-d1');wb.innerHTML='';if(b)wb.appendChild(b);};
    bandMo=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)if(ms[i].addedNodes&&ms[i].addedNodes.length){syncBand();return;}});bandMo.observe(root,{childList:true});}catch(eBd){}
  /* 2026-12-22 08:34 川上さん（★一時停止とヘッダーの2行）：一時停止は共通の部品 ktPause。止めていた時間は st.t0 に足して、かかった時間に数えない。音は部品が止めて続きから鳴らす */
  var pzUn=null;try{var W0=doc.defaultView;if(W0&&W0.ktPause)pzUn=W0.ktPause.reg({au:true,
    can:function(){return root.isConnected&&!!(root.closest&&root.closest('#ws-ov'));},   /* #ws-ov の外（試す画面）では止めない */
    where:function(){return '<div class="pz-q"><b>'+(D.flow==='nyushi'?esc(D.title)+'　No.'+o.no:'中学英語スタートダッシュ　単語　No.'+o.no)+'</b></div>';},
    stop:function(){},
    go:function(ms){st.t0+=ms;}});}catch(ePz){}
  var bandOff=function(){try{if(pzUn){pzUn();pzUn=null;}}catch(e){}try{if(bandMo)bandMo.disconnect();var wb=doc.getElementById('ws-band');if(wb)wb.innerHTML='';if(doc.defaultView.__tgRp)doc.defaultView.__tgRp=null;}catch(e){}};
  function bar(){return bar0()+rpRow();}
  /* 進み具合＝全部の画面と同じ「名前つきの帯」（kyotsu/shinchoku.js の window.ktSb）。済んだ段は灰色・今の段は黒・段の中の進みはわくの内側の棒（2026-11-30 川上さん） */
  var STGB=[rb('見','み')+'る','なぞる',rb('見','み')+'ないで<wbr>'+rb('書','か')+'く',rb('意味','いみ'),rb('英語','えいご')+'を<wbr>'+rb('書','か')+'く',rb('確','たし')+'かめ'];
  function stPos(){var n=PI.length||1,a=0,b=n;try{
    if(st.ph==='t'){b=(st.test&&st.test.length)||n;a=st.ti||0;}
    else if(st.stage===2){a=st.bq?Math.max(0,n-st.bq.length):0;}
    else if(st.stage===3||st.stage===4){b=st.total||n;a=Math.max(0,b-(st.queue?st.queue.length:b));}
    else if(st.stage===5){b=(st.test&&st.test.length)||n;a=st.ti||0;}
    else a=st.i||0;}catch(e){}
    if(a>b-1)a=b-1;if(a<0)a=0;return [a,b];}
  function bar0(){var w=doc.defaultView;if(!w||!w.ktSb)return '';var p=stPos(),c=' <b>'+(p[0]+1)+'/'+p[1]+'</b>',nodes;
    if(mode==='redo')nodes=[{cls:'now',t:REDOH+c,v:p[0]/p[1]}];
    else{var L=PREV?[rb('単語','たんご')+'<wbr>テスト'].concat(R.testOnly?[]:STGB):STGB,cur=PREV?(st.ph==='t'?0:st.stage+1):st.stage;nodes=L.map(function(t,k){return k<cur?{cls:'done',t:t}:(k===cur?{cls:'now',t:t+c,v:p[0]/p[1]}:{cls:'',t:t});});}
    return '<div class="tg-d1">'+w.ktSb.html(nodes,{})+'</div>';}
  /* 2026-11-26 修正メモ箱「途中でやめたら続きから再開できない」：画面が変わるたびに今の場所を端末に残し、開き直したら「続きから／はじめから」を選べる（o.skey があるときだけ・14日まで・結果まで行ったら消す） */
  function sv(){if(!o.skey)return;try{st.el=Date.now()-st.t0;localStorage.setItem(o.skey,JSON.stringify({v:3,at:Date.now(),mode:mode,no:o.no,n:R.items.length,st:st}));}catch(e){}}
  function svClear(){if(!o.skey)return;try{localStorage.removeItem(o.skey);}catch(e){}}
  function svLoad(){if(!o.skey)return null;try{var x=JSON.parse(localStorage.getItem(o.skey)||'null');if(!x||x.v!==3||x.mode!==mode||x.no!==o.no||x.n!==R.items.length||Date.now()-x.at>14*864e5)return null;var t=x.st;if(!t||typeof t.stage!=='number')return null;if(t.ph!=='t'&&t.stage===0&&t.i===0&&!(t.pres&&t.pres.length))return null;if(t.ph==='t'&&!t.ti)return null;return t;}catch(e){return null;}}
  function head(){return '<div class="tg-cnt">No.'+o.no+'　'+esc(R.tip)+'</div>';}
  /* 1 見る */
  function see(){sv();var it=PI[st.i];
    root.innerHTML=bar()+'<div class="card tg-card">'+head()+'<div class="tg-cnt" style="margin-top:6px">'+(st.i+1)+' / '+PI.length+(st.i<(st.npre||0)?'（'+rb('前','まえ')+'の'+rb('回','かい')+'でまちがえた'+rb('語','ご')+'）':'')+'</div><div class="tg-big'+(isPh(it)?' tg-phr':'')+'">'+esc(it.en)+'</div><div class="tg-yomi">'+(typeof ktYomiB==='function'?ktYomiB(it):esc(it.yomi))+'</div><div class="tg-ja">'+esc(it.ja)+'</div>'
      +'<button type="button" class="ex-spk tg-spk">'+SPK+'</button><div class="tg-cnt" style="margin-top:6px">'+rb('小','ちい')+'さな'+rb('声','こえ')+'か'+rb('口','くち')+'の'+rb('中','なか')+'でまねしよう</div>'+(it.hint?'<div class="tg-hint">'+esc(it.hint)+'</div>':'')+'</div>'
      +'<div class="tg-row">'+(st.i>0?'<button type="button" class="btn sub tg-btn" data-a="prev">← '+rb('前','まえ')+'の'+rb('語','ご')+'</button>':'')+'<button type="button" class="btn tg-btn" data-a="next">'+(st.i<PI.length-1?'つぎの'+rb('語','ご')+'へ':'なぞる')+'</button></div>';
    root.querySelector('.tg-spk').onclick=function(){play(it,base);};play(it,base);
    root.querySelector('[data-a=next]').onclick=function(){if(st.i<PI.length-1){st.i++;see();}else{st.stage=1;st.i=0;trace();}};
    var p=root.querySelector('[data-a=prev]');if(p)p.onclick=function(){st.i--;see();};}
  /* 2 なぞる：うすい字を指でなぞる。字が合っているかは見ない（D15） */
  /* 4本線の書く所（なぞる・見ないで書く で同じ部品）。mode＝'trace'（うすい字と番号）／'blank'（白紙・答えを見るで重ねる） */
  /* 4本線の書く所（なぞる・見ないで書く で同じ部品）。mode＝'trace'（うすい字と番号）／'blank'（白紙・答えを見るで重ねる）。o.onInk＝書いたとき・o.onDemoEnd＝書き順の動きが終わった／止まったとき */
  function pad(cv,txt,mode,o){o=o||{};var bx=cv.parentNode.getBoundingClientRect(),dpr=(doc.defaultView.devicePixelRatio||1);cv.width=Math.max(10,bx.width*dpr);cv.height=Math.max(10,bx.height*dpr);
    var g=cv.getContext('2d');g.scale(dpr,dpr);var _cs=doc.defaultView.getComputedStyle(root),cvar=function(n,d){var v=_cs.getPropertyValue(n).trim();return v||d;},C_RULE=cvar('--n-track','#e5e7eb'/*iro:図*/),C_GUIDE=cvar('--n-track','#d1d5db'/*iro:図*/),C_INK=cvar('--ink','#111827'/*iro:図*/),C_ANS=cvar('--stk2','#bfdbfe'/*iro:図*/);/* 2026-12-16 V の確かめ：暗い画面では --stk2（#1d3260）が地とほぼ同じで見本の字が読めない＝見本（20261215_見本_なぞると見ないで書く.png の暗い画面）どおり、--accent を 55% の濃さで */try{if(root.closest('[data-theme="dark"],[data-kt="dark"]')){var _ac=cvar('--accent','#4f8cff'/*iro:図*/),_m=/^#([0-9a-f]{6})$/i.exec(_ac);if(_m){var _n=parseInt(_m[1],16);C_ANS='rgba('+(_n>>16)+','+((_n>>8)&255)+','+(_n&255)+',.55)';}}}catch(eD){}var W=bx.width,H=bx.height,Y=[0.22,0.45,0.68,0.85],S=o.cells?ABC.cells(txt,o.cells,W,H,Y):ABC.strokes(txt,W,H,Y,14),ink=[],cur=null,show=mode==='trace',stopA=null;
    /* なぞった割合：うすい字の線を小さく区切った点のうち、書いた線の近く（線の太さの7割）にある点の割合。書き順は見ない */
    var smp=[];S.list.forEach(function(s){for(var k=1;k<s.pts.length;k++){var a=s.pts[k-1],b=s.pts[k],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4));for(var t=0;t<n;t++)smp.push([a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n]);}if(s.pts.length===1)smp.push(s.pts[0]);});
    var hit=smp.map(function(){return 0;}),tol=Math.max(9,S.sc*.17);
    function mark(q){for(var k=0;k<smp.length;k++)if(!hit[k]&&Math.abs(smp[k][0]-q[0])<tol&&Math.abs(smp[k][1]-q[1])<tol&&Math.hypot(smp[k][0]-q[0],smp[k][1]-q[1])<tol)hit[k]=1;}
    function recount(){hit=smp.map(function(){return 0;});ink.forEach(function(L){L.forEach(mark);});}
    var gLen=smp.length*4;function inkLen(){var L=0;ink.forEach(function(A){for(var k=1;k<A.length;k++)L+=Math.hypot(A[k][0]-A[k-1][0],A[k][1]-A[k-1][1]);});return L;}
    function cover(){if(!smp.length)return 1;var c=0;for(var k=0;k<hit.length;k++)c+=hit[k];var v=c/smp.length;if(mode==='trace'&&inkLen()>gLen*2.2)return -1;return v;}   /* 塗りつぶし（うすい字の線の2.2倍より長く書いた）は -1＝なぞったことにしない */
    function lines(){g.clearRect(0,0,W,H);g.strokeStyle=C_RULE;Y.forEach(function(y,k){g.beginPath();g.setLineDash(k===1?[4,4]:[]);g.lineWidth=k===2?2:1;g.moveTo(8,H*y);g.lineTo(W-8,H*y);g.stroke();});g.setLineDash([]);}
    function base(){lines();if(show){ABC.drawGuide(g,S,mode==='trace'?C_GUIDE:C_ANS);ABC.drawNums(g,S);}}
    function inkDraw(){g.save();g.strokeStyle=C_INK;g.lineWidth=5;g.lineCap='round';g.lineJoin='round';ink.forEach(function(L){g.beginPath();L.forEach(function(q,i){if(i)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1]);});if(L.length===1)g.lineTo(L[0][0]+.1,L[0][1]);g.stroke();});g.restore();}
    function full(){base();inkDraw();}
    function changed(){if(o.onInk)o.onInk(cover(),ink.length);}
    function endDemo(){if(stopA){stopA();stopA=null;full();if(o.onDemoEnd)o.onDemoEnd();}}
    function pt(e){var r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
    cv.addEventListener('pointerdown',function(e){if(stopA&&o.lock&&o.lock())return;endDemo();cur=[pt(e)];ink.push(cur);mark(cur[0]);try{cv.setPointerCapture(e.pointerId);}catch(x){}full();});
    cv.addEventListener('pointermove',function(e){if(!cur)return;var q=pt(e);cur.push(q);mark(q);full();});
    ['pointerup','pointercancel','pointerleave'].forEach(function(t){cv.addEventListener(t,function(){if(cur){cur=null;changed();}});});
    full();
    return {ink:function(){return ink;},W:function(){return W;},clear:function(){ink=[];recount();full();changed();},undo:function(){ink.pop();recount();full();changed();},show:function(v){show=v;full();},cover:cover,
      demo:function(){if(stopA)stopA();stopA=ABC.animate(g,S,function(){lines();ABC.drawGuide(g,S,C_RULE);},function(){stopA=null;full();if(o.onDemoEnd)o.onDemoEnd();},380);},
      skip:endDemo,stop:function(){if(stopA){stopA();stopA=null;}}};}
  /* 2 なぞる（D15・D23・2026-11-26 15:45 川上さん）：開いたら書き順が動く（その間は［スキップ］だけ）→ 書く段＝［書き順を見る］［1つ戻す］［全部消す］［できた］。
     ［できた］は、うすい字の線の7割以上をなぞったら押せる（書き順は機械で見ない） */
  var TR_OK=0.7;
  function trace(){sv();var it=PI[st.i];
    root.innerHTML=bar()+'<div class="card tg-card"><div class="tg-q">うすい'+rb('字','じ')+'を'+rb('指','ゆび')+'でなぞろう</div><div class="tg-bj">'+esc(it.ja)+'</div><button type="button" class="ex-spk tg-spk" data-a="au">'+SPK+'</button><div class="tg-tr" style="margin-top:10px"><canvas></canvas></div>'

      +'<div class="tg-row3" data-r="draw" hidden><button type="button" class="btn sub tg-btn" data-a="demo">'+rb('書','か')+'き'+rb('順','じゅん')+'を'+rb('見','み')+'る</button><button type="button" class="btn sub tg-btn" data-a="undo">1つ'+rb('戻','もど')+'す</button><button type="button" class="btn sub tg-btn" data-a="clr">'+rb('全部消','ぜんぶけ')+'す</button></div>'
      +'<button type="button" class="btn tg-btn" data-a="ok" hidden disabled style="margin-top:8px;width:100%">できた</button>'
      +'<div class="tg-cnt" data-m="1" style="margin-top:8px">'+(st.i+1)+' / '+PI.length+'　書き順を見よう（オレンジの数字は書く順番）</div></div>';
    var q=function(x){return root.querySelector(x);},okB=q('[data-a=ok]');
    function mode(m){q('[data-r=draw]').hidden=m==='demo';okB.hidden=m==='demo';
      q('[data-m="1"]').textContent=(st.i+1)+' / '+PI.length+'　'+(m==='demo'?(first?'まず書き順を見よう（オレンジの数字は書く順番）':'書き順を見よう（さわると止まる）'):'うすい字の上を、書き順どおりになぞろう');}
    function upd(c){okB.disabled=c<TR_OK;okB.textContent=c<0?'うすい字の上だけをなぞろう（1つ戻す・全部消す）':c<TR_OK?'できた（もう少しなぞろう）':'できた';}
    var first=true;   /* 2026-11-26 15:54 川上さん「スキップいらんか」＝最初の1回は最後まで見せる（さわっても止まらない）。［書き順を見る］で見直すときはさわると止まる */
    var P=pad(q('canvas'),it.en,'trace',{lock:function(){return first;},onDemoEnd:function(){first=false;mode('draw');},onInk:function(c){upd(c);}});mode('demo');P.demo();
        q('[data-a=demo]').onclick=function(){mode('demo');P.demo();};
    q('[data-a=undo]').onclick=function(){P.undo();};
    q('[data-a=clr]').onclick=function(){P.clear();};
    q('[data-a=au]').onclick=function(){play(it,base);};   /* 2026-12-15 19:22 川上さん「V ア」：なぞるにも［聞く］（押したときだけ鳴らす） */
    okB.onclick=function(){if(okB.disabled)return;P.stop();if(st.i<PI.length-1){st.i++;trace();}else{st.stage=2;st.bq=null;blind();}};}
  /* 3 見ないで書く（D24）：日本語と音だけで、4本線に指で書く → ［答えを見る］で書き順の線を重ねる → 自分で「できた／まちがえた」。まちがえた語は最後にもう一度。記録は1周目の「できた」の数 */
  function blind(){if(!st.bq){st.bq=shuffle(PI.map(function(x,k){return k;}));st.bf={};}sv();   /* 2026-11-28 修正メモ箱：数字など仲間の語が順番どおりだと答えが読める＝なぞったあとは順を混ぜる */
    if(!st.bq.length){st.stage=3;startQ('m');return;}
    var k=st.bq[0],it=PI[k];
    root.innerHTML=bar()+'<div class="card tg-card"><div class="tg-q">'+rb('英語','えいご')+'を'+rb('見','み')+'ないで'+rb('書','か')+'いてみよう</div><div class="tg-bj">'+esc(it.ja)+'</div><button type="button" class="ex-spk tg-spk" data-a="au">'+SPK+'</button>'
      +'<div class="tg-tr" style="margin-top:10px"><canvas></canvas></div><div class="tg-ans"></div>'
      +'<div class="tg-row3" data-r="1"><button type="button" class="btn sub tg-btn" data-a="undo">1つ'+rb('戻','もど')+'す</button><button type="button" class="btn sub tg-btn" data-a="clr">'+rb('全部消','ぜんぶけ')+'す</button><button type="button" class="btn tg-btn" data-a="see">'+rb('答','こた')+'えを'+rb('見','み')+'る</button></div>'
      +'<div class="tg-row3" data-r="2" hidden><button type="button" class="btn sub tg-btn" data-a="ng">まちがえた</button><button type="button" class="btn tg-btn" data-a="ok">できた</button></div>'
      +'<div class="tg-cnt" style="margin-top:8px">のこり '+st.bq.length+' 語</div></div>';
    /* 2026-11-28 修正メモ箱（質問A ア）：1語の語は文字の数だけ箱を置く。全部の箱に書けたら［答えを見る］が押せる（形の判定はしない＝合っているかは見本とくらべて自分で押す） */
    var PC=pieces(it),NB=(PC.kind==='c'&&PC.ans.length<=12)?PC.ans.length:0;
    if(NB){var tr=root.querySelector('.tg-tr'),cl=doc.createElement('div');cl.className='tg-cells';cl.innerHTML=PC.ans.map(function(){return '<span></span>';}).join('');tr.appendChild(cl);}
    var seeB=root.querySelector('[data-a=see]');
    function filled(){if(!NB)return true;var w=P.W()-16,c=PC.ans.map(function(){return 0;});P.ink().forEach(function(L){L.forEach(function(q){var i=Math.floor((q[0]-8)/(w/NB));if(i>=0&&i<NB)c[i]++;});});return c.every(function(x){return x>=3;});}
    function upd(){var f=filled();seeB.disabled=!f;seeB.innerHTML=f?rb('答','こた')+'えを'+rb('見','み')+'る':rb('箱','はこ')+'に1'+rb('文字','もじ')+'ずつ'+rb('書','か')+'こう';}
    play(it,base);var P=pad(root.querySelector('canvas'),NB?PC.ans.join(''):it.en,'blank',{cells:NB,onInk:function(){upd();}});upd();
    root.querySelector('[data-a=au]').onclick=function(){play(it,base);};
    root.querySelector('[data-a=clr]').onclick=function(){P.clear();};root.querySelector('[data-a=undo]').onclick=function(){P.undo();};
    root.querySelector('[data-a=see]').onclick=function(){if(seeB.disabled)return;var cl2=root.querySelector('.tg-cells');if(cl2)cl2.style.opacity='.35';P.show(true);root.querySelector('.tg-ans').textContent=it.en;root.querySelector('[data-r="1"]').hidden=true;root.querySelector('[data-r="2"]').hidden=false;play(it,base);};
    function judge(ok){if(!(k in st.bf))st.bf[k]=ok?1:0;st.bq.shift();if(!ok)st.bq.push(k);blind();}
    root.querySelector('[data-a=ok]').onclick=function(){judge(true);};
    root.querySelector('[data-a=ng]').onclick=function(){judge(false);};}
  /* 3・4 練習：まちがえたら最後にもう一度（全部正解になるまで）。記録は1周目 */
  function startQ(kind){st.qk=kind;st.queue=shuffle(PI.map(function(x,k){return k;}));st.done=0;st.total=PI.length;next();}
  function next(){sv();if(!st.queue.length){if(st.qk==='m'){st.stage=4;startQ('s');}else{st.stage=5;startTest();}return;}
    var k=st.queue[0];if(st.qk==='m')mean(k);else spell(k,false);}
  function fin(k,ok,el){var key=st.qk+k,firstTime=!(key in st.first);if(firstTime)st.first[key]=ok?1:0;
    st.queue.shift();if(!ok)st.queue.push(k);
    var b=doc.createElement('button');b.type='button';b.className='btn tg-btn';b.textContent='つぎへ';b.style.marginTop='12px';b.onclick=next;var sp=doc.createElement('button');sp.type='button';sp.className='ex-spk tg-spk';sp.innerHTML=SPK2;sp.style.display='flex';sp.style.margin='12px auto 0';sp.onclick=function(){play(PI[k],base);};el.appendChild(sp);el.appendChild(b);}
  function mean(k){var it=PI[k],pool=PI.map(function(x){return x.ja;});var ch=[it.ja];shuffle(pool,k+7).forEach(function(j){if(ch.length<4&&ch.indexOf(j)<0)ch.push(j);});
    (D.rounds||[]).forEach(function(r){r.items.forEach(function(x){if(ch.length<4&&ch.indexOf(x.ja)<0&&r.no!==R.no&&r.kind===R.kind)ch.push(x.ja);});});ch=shuffle(ch);
    root.innerHTML=bar()+'<div class="card tg-card"><div class="tg-q">'+esc(it.en)+' の'+rb('意味','いみ')+'は？</div><button type="button" class="ex-spk tg-spk" style="margin:0 0 10px">'+SPK+'</button><div class="tg-chc">'+ktCh.html(ch,{wrap:false,noK:true,type:'button',base:'choice',label:function(c){return '<span class="ci">'+esc(c)+'</span>';}})+'</div><div class="tg-fb"></div></div>';
    root.querySelector('.tg-spk').onclick=function(){play(it,base);};
    ktCh.fit(root.querySelector('.tg-chc'),'g2');   /* 2列か1列かも、ボタンを作るのも、答えの印も共通の部品（kyotsu/sentaku.js）2026-12-01 番号4③ */
    root.querySelectorAll('.tg-chc button').forEach(function(b){b.onclick=function(){var ok=b.textContent===it.ja;ktCh.mark(root.querySelector('.tg-chc'),b,ok,function(x){return x.textContent===it.ja;},{ok:'correct',ng:'wrong'});
      var fb=root.querySelector('.tg-fb');fb.className='tg-fb '+(ok?'ok':'ng');fb.textContent=ok?'正解！':'正しくは「'+it.ja+'」。あとでもう一度出ます';play(it,base);fin(k,ok,root.querySelector('.tg-card'));};});}
  /* 英語を書く（意味を見て1文字ずつ・フレーズは語ずつ）。test＝小テスト（1回きり） */
  function spell(k,test,item,cb){var TT=test&&(st.ph==='t'||mode==='redo');   /* 2026-12-21 11:33 川上さん（KWT_共通の決まり.md 末尾・テストはヒントなし＋スタートダッシュの例外）：単語テスト・再テストは札の形のまま、最初の1文字を入れず、まぜる文字を5つ（フレーズの語は3つ）。確かめ（点にしない）と練習は今までどおり */
    var it=item||PI[k],P=pieces(it,TT?0:1),done=false;
    var extra=P.kind==='c'?shuffle('aeiouyrstnlmdbcgkph'.split('').filter(function(c){return P.ans.map(function(x){return x.toLowerCase();}).indexOf(c)<0;}),k+3).slice(0,TT?5:3):[];
    if(P.kind==='w'){(D.rounds||[]).some(function(r){return r.items.some(function(x){if(extra.length>=(TT?3:2))return true;if(x.en===it.en||!isPh(x))return false;var w=(x.en.match(/[A-Za-z']+/g)||[]).filter(function(y){return P.ans.indexOf(y)<0;});if(w[0]&&extra.indexOf(w[0])<0)extra.push(w[0]);return false;});});}
    var tiles=shuffle(P.ans.concat(extra),k+11),fill=P.ans.map(function(){return null;});   /* fill[i]＝i番目の箱に入れた札の番号 */
    /* 2026-11-28 修正メモ箱：1文字まちがえた時点で×にしていた＝全部の箱が埋まってから採点。入れた札は箱を押すと外せる。画面が出たら音を1回流し、［聞く］で何度でも */
    /* 2026-12-01 番号4③（質問BJ ア）：札を並べる所と動き（押す・ドラッグ・枠の外へ出す）は共通の部品（kyotsu/narabe.js の ktNarabe）。単語タブは外した所を空きのまま残す（keep）＝語の途中の空白や ' の前後がずれない */
    var NBO={p:'ro',toks:tiles,n:fill.length,ids:fill,keep:true,lay:P.fix.map(function(c){if(c&&c.pre)return {fx:c.pre,cls:'tg-fix tg-pre'};return /[A-Za-z]/.test(c)?'S':{fx:(c===' '?' ':c),cls:'tg-fix'};}),chipTag:'span',slTag:'span',ak:'s',tokAttr:'i'},NB=null;
    root.innerHTML=bar()+'<div class="card tg-card'+(P.kind==='c'?' tg-c':'')+'">'+(test?'<div class="tg-cnt">'+((st.ph==='t'||mode==='redo')?(st.ph==='t'?TX.prevHead(PREV.no,st.test.length):'No.'+o.no+' の'+rb('単語','たんご')+'テスト（'+rb('再','さい')+'テスト）')+'　'+(st.ti+1)+' / '+st.test.length:rb('確','たし')+'かめ　'+(st.ti+1)+' / '+st.test.length)+'</div>':'')+'<div class="tg-q">「'+esc(it.ja)+'」を'+rb('英語','えいご')+'で'+rb('書','か')+'こう'+(P.kind==='c'?'（1'+rb('文字','もじ')+'ずつ'+rb('選','えら')+'ぶ）':'（'+rb('語','ご')+'を'+rb('順','じゅん')+'に'+rb('選','えら')+'ぶ）')+'</div>'+(TT?'':'<button type="button" class="ex-spk tg-spk" data-a="au" style="margin:0 auto 6px">'+SPK+'</button>')+'<div class="ro-slots tg-slots"></div><div class="ro-bank tg-tiles"></div><div class="tg-cnt tg-sh">'+'入れた'+(P.kind==='c'?'文字':'語')+'は、箱を押すと外せる</div><div class="tg-fb"></div></div>';
    var card=root.querySelector('.tg-card');
    if(!TT){root.querySelector('[data-a=au]').onclick=function(){play(it,base);};play(it,base);}   /* 2026-12-21 12:06 川上さん「ア」：テスト（単語テスト・再テスト）は答える前に音を鳴らさない・［聞く］も出さない。答えたあとに鳴らす（紙と手がかりをそろえる） */
    function draw(){if(done){NB.lock(true);root.querySelectorAll('.tg-tiles button').forEach(function(b){b.disabled=true;});}}
    function judge(){done=true;var got=fill.map(function(f){return tiles[f];});
      var ok=got.every(function(t,i){var w=P.ans[i];return t===w||(!TT&&P.kind==='c'&&!P.pre&&i===0&&t.toLowerCase()===w.toLowerCase());});
      draw();var sh=root.querySelector('.tg-sh');if(sh)sh.remove();
      var fb=root.querySelector('.tg-fb');fb.className='tg-fb '+(ok?'ok':'ng');
      if(test){fb.textContent=ok?'正解！':'×　正しくは '+it.en;play(it,base);cb(ok,ok?'':(P.pre?P.fix.filter(function(c){return c&&c.pre;})[0].pre:'')+got.join(P.kind==='c'?'':' '));}
      else{fb.textContent=ok?'正解！':'正しくは '+it.en+'。あとでもう一度出ます';play(it,base);fin(k,ok,card);}}
    NBO.onChange=function(S){fill=S;if(!done&&fill.indexOf(null)<0)judge();};
    NB=ktNarabe.mount(root.querySelector('.tg-slots'),root.querySelector('.tg-tiles'),NBO);}
  /* はじめの単語テスト（前の回の語だけ）と、5 確かめ（今回の語・点にしない）。再テストもその回の語だけ（2026-12-21 §2・§11） */
  function startT(){st.ph='t';st.test=shuffle(PREV.items.map(function(x){return {it:x,prev:1};}),o.no*31);st.ti=0;st.res=[];tq();}
  function startTest(){st.test=shuffle(R.items.map(function(x){return {it:x,prev:0};}),o.no*17);st.ti=0;st.res=[];tq();}
  function tRes(){st.pres=st.res;st.res=[];st.test=[];st.ti=0;st.pmiss=st.pres.filter(function(r){return !r.ok;}).map(function(r){return r.en;});sv();
    var n=st.pres.length,ok=n-st.pmiss.length;
    root.innerHTML=bar()+resCards({pv:st.pres,pno:PREV.no,cu:null,wa:!R.testOnly,next:R.testOnly?[]:STGB.map(function(x){return x.replace(/<wbr>/g,'');})})
      +'<div class="tg-row"><button type="button" class="btn tg-btn" data-a="go" style="margin-top:12px">'+(R.testOnly?rb('結果','けっか')+'を'+rb('見','み')+'る':rb('練習','れんしゅう')+'へ')+'</button></div>';   /* 2026-12-22 結果は resCards（英単語300 と同じ） */
    /* 2026-12-21 最後の回の語のテスト（testOnly の回・単語教材_アプリと紙の決まり.md §31 行目「最後の回のあとに1回置く」＝英単語300 No.31 と同じ）：単語テストだけで終わる。練習と確かめは無い */
    
    root.querySelector('[data-a=go]').onclick=function(){if(R.testOnly){result();return;}st.ph='p';st.stage=0;st.i=0;setPI();see();};}
  function tq(){if(st.ti>=st.test.length){if(st.ph==='t')tRes();else result();return;}sv();var q=st.test[st.ti];
    spell(st.ti,true,q.it,function(ok,you){st.res.push({en:q.it.en,ja:q.it.ja,prev:q.prev,ok:ok?1:0,you:you||'',it:q.it});var sp=doc.createElement('button');sp.type='button';sp.className='ex-spk tg-spk';sp.innerHTML=SPK2;sp.style.display='flex';sp.style.margin='12px auto 0';sp.onclick=function(){play(q.it,base);};root.querySelector('.tg-card').appendChild(sp);var b=doc.createElement('button');b.type='button';b.className='btn tg-btn';b.style.marginTop='12px';b.innerHTML=st.ti<st.test.length-1?'つぎへ':rb('結果','けっか')+'を'+rb('見','み')+'る';b.onclick=function(){st.ti++;tq();};root.querySelector('.tg-card').appendChild(b);});}
  function result(){svClear();var pv=st.pres||[],cu=st.res,all=pv.concat(cu);
    var pOk=pv.filter(function(r){return r.ok;}).length,cOk=cu.filter(function(r){return r.ok;}).length,allOk=all.every(function(r){return r.ok;});
    var fk=Object.keys(st.first),pr={ok:fk.filter(function(k){return st.first[k];}).length,n:fk.length};
    var _bf=st.bf||{},_bk=Object.keys(_bf);var S={at:new Date().toISOString(),mode:mode,blind:mode==='redo'?null:{ok:_bk.filter(function(x){return _bf[x];}).length,n:_bk.length},prac:mode==='redo'?null:pr,test:{prev:{ok:pOk,n:pv.length,miss:pv.filter(function(r){return !r.ok;}).map(function(r){return r.en;}),no:PREV&&pv.length?PREV.no:null},cur:{ok:cOk,n:cu.length,miss:cu.filter(function(r){return !r.ok;}).map(function(r){return r.en;})}},allOk:allOk?1:0};
    var miss=all.filter(function(r){return !r.ok;});
    S.ms=Date.now()-st.t0;
    if(o.onResult){try{if(o.onDone)o.onDone(S);}catch(e){}o.onResult(S,{round:R,no:o.no,mode:mode,kaku:D.kaku?1:0,res:all.map(function(r){return {en:r.en,ja:r.ja,prev:r.prev,ok:r.ok,you:r.you,au:(r.it&&r.it.au)||[],hint:(r.it&&r.it.hint)||''};}),base:base});return;}
    root.innerHTML='<div class="tg-res">'+(mode==='redo'?'<div class="tg-st"><span class="c">再テスト</span></div>':bar())+'<div class="card tg-card">'+head()+(allOk?'<div class="tg-perf">全問正解！</div>':'')
      +'<div class="tg-two">'+(pv.length?'<div><div class="k">前の回の語</div><b>'+pOk+'</b> / '+pv.length+'</div>':'')+'<div><div class="k">'+(pv.length?'この回の語':'単語テスト')+'</div><b>'+cOk+'</b> / '+cu.length+'</div></div>'
      +(mode==='redo'?(allOk?'<div class="tg-tip">この回は再テストから外れます</div>':'<div class="tg-tip">まちがえた語を見直して、もう一度やってみよう</div>'):'')+'</div>'
      +'<div class="tg-teach">先生に見せよう<small>'+(miss.length?'まちがえた語を一緒に確かめよう':'点を見てもらおう')+'</small></div>'
      +(miss.length?'<div class="tg-ml">'+miss.map(function(r){return '<div><span class="x">×</span><span class="a">'+esc(r.en)+'</span><span>'+esc(r.ja)+'</span><span class="y">'+(r.prev?'前の回':'確かめ')+'</span></div>';}).join('')+'</div>':'')
      +'<div class="tg-row"><button type="button" class="btn tg-btn" data-a="close">一覧にもどる</button></div></div>';
    root.querySelector('[data-a=close]').onclick=function(){if(o.onClose)o.onClose();};
    try{if(o.onDone)o.onDone(S);}catch(e){}}
  /* ===== 2026-12-18 高校入試英単語300 の流れ（データの flow:'nyushi' のときだけ。渡さなければ今までどおり＝スタートダッシュ）=====
     決まり＝仕様書\英検タブ_A-1A-2と書き込みプリント_決まり.md §30 まとめ（12-18 15:20）と 16:14〜19:05 の追記。見本＝モック\20261218_見本_高校入試英単語.html
     流れ＝最初のテスト（前の回10語＋今回10語・6択・全部答えてから採点）→ 意味（まちがえた今回の語・4択）→ 使い分け（組の語をまちがえたとき・表→問題）
           → 聞いて選ぶ（まちがえた語のうち放送に出た語）→ 和訳（今回の10語全部・2か所ちがいの4択）→ 結果（onResult）
     redo＝その回の10語の最初のテストだけ／testOnly の回（第30回のあと）＝前の回の10語のテストだけ。音＝語 it.au・例文 it.exau（女と男の2本から1本） */
  /* 2026-12-21 22:33 川上さん B「OK」（単語テストの画面と結果の画面を1つの関数に・全部の単語教材で使う）：単語テストの結果はここ1か所。
     書く教材（スタートダッシュ）も書かない教材（英単語300）もこれを呼ぶ。ちがいは c.cu（今回の語もテストしたか）と c.wa（書く教材＝全部の語を書いて練習）だけ。文は TX */
  function resCards(c){
    function list(L){return '<div class="ny-ml">'+L.map(function(r){return '<div><span class="'+(r.ok?'o':'x')+'">'+(r.ok?'○':'×')+'</span><b>'+esc(r.en)+'</b><span>'+esc(r.ja)+'</span>'+(r.ok||!r.you?'':'<span class="y">（'+esc(r.you)+'）</span>')+'</div>';}).join('')+'</div>';}
    function ok(L){return L.filter(function(r){return r.ok;}).length;}
    var h='',pv=c.pv||[],cu=c.cu,nx=TX.next(c.next||[])+(c.wa?'<div class="tg-tip" style="margin-top:8px">'+TX.writeAll()+'</div>':'');
    if(pv.length){var a=ok(pv);h+='<div class="card tg-card"><div class="tg-cnt">'+TX.prevHead(c.pno,pv.length)+'</div><div class="ny-res">'+a+' <small>/ '+pv.length+'</small></div>'+(a===pv.length?'<div class="tg-perf">'+TX.perf()+'</div>':'<div class="tg-tip">'+TX.prevMiss(c.pno,pv.length-a)+'</div>')+list(pv)+(cu?'':nx)+'</div>';}
    if(cu){var b=ok(cu);h+='<div class="card tg-card" style="margin-top:12px"><div class="tg-cnt">'+TX.curHead(c.cno,cu.length)+'</div><div class="ny-res">'+b+' <small>/ '+cu.length+'</small></div><div class="tg-tip">'+(b<cu.length?TX.curMiss():'<b>'+TX.perf()+'</b>')+'</div>'+list(cu)+nx+'</div>';}
    return h;}
  if(D.flow==='nyushi'){
    (function(){if(doc.getElementById('tg-ny-css'))return;var s=doc.createElement('style');s.id='tg-ny-css';s.textContent=
      '.tq{padding:12px 12px 6px;border:1.5px solid var(--line);border-radius:14px;margin:12px 0;text-align:left}.tg-ny .tq-w{font-weight:800;font-size:19px;margin-bottom:8px}'
      +'.tg-ny .choice.sel{border-color:var(--accent);background:var(--accent-soft);font-weight:700}'
      +'.tg-ny .ny-sec{font-weight:700;text-align:left;margin-bottom:2px}.tg-ny .ny-sub{font-size:12px;color:var(--sub);text-align:left;margin-bottom:6px}'
      +'.tg-ny .ny-ex{margin-top:12px;background:var(--bg);border-radius:12px;padding:10px 12px;font-size:15px;line-height:1.6;text-align:left}.tg-ny .ny-ex .e{font-weight:700}.tg-ny .ny-ex .w{color:var(--sub);font-size:13px}.tg-ny .ny-ex .h{font-size:13px;margin-top:8px;padding-top:8px;border-top:1px solid var(--line)}.tg-ny .ny-ex .s{color:var(--sub);font-size:11.5px;margin-top:2px}.tg-ny .ny-ex b,.tg-ny .ny-sen b{color:var(--accent)}'
      +'.tg-ny .ny-sen{font-size:17px;line-height:1.7;margin:4px 0 6px;font-weight:600;text-align:left}.tg-ny .ny-f{margin:10px 0;font-size:16px;font-weight:700;line-height:1.8;text-align:left}'
      +'.tg-ny .ba{color:var(--accent);border-bottom:2px solid var(--accent)}.tg-ny .bi{border-bottom:2px solid var(--fix)}'
      +'.tg-ny table.tb{width:100%;border-collapse:collapse;margin:8px 0;font-size:15px}.tg-ny .tb th,.tg-ny .tb td{border:1px solid var(--line2);padding:8px 6px;text-align:center}.tg-ny .tb th{background:var(--bg);font-size:13px}.tg-ny .tb td b{font-size:18px;display:block}.tg-ny .tb small{display:block;color:var(--sub);font-size:11.5px}'
      +'.tg-ny .ny-tl{font-size:13px;margin-top:10px;background:var(--fix-soft);border:1px solid var(--fix);border-radius:8px;padding:8px 10px;line-height:1.6;text-align:left}'
      +'';doc.head.appendChild(s);})();
    root.classList.add('tg-ny');
    var NYL={t:'単語テスト',m:rb('意味','いみ'),u:rb('使','つか')+'い'+rb('分','わ')+'け',l:rb('聞','き')+'いて'+rb('和訳','わやく'),w:rb('和訳','わやく'),k:rb('確','たし')+'かめ'};   /* 2026-12-21 15:18 川上さん C ア：最後に今回の語を確かめる（点にしない・単語教材_アプリと紙の決まり.md §2-3・§10 ⑥と同じ） */
    var A2=null;function say(list){try{if(AU){AU.pause();AU=null;}if(A2){A2.pause();A2=null;}}catch(e){}var L=list.filter(Boolean),i=0;
      function one(){if(i>=L.length)return;var a=ktAudio_(base+L[i++]);A2=a;try{a.addEventListener('ended',one);}catch(e){}a.play().catch(function(){});}one();}
    function pick(a){return (a&&a.length)?a[Math.floor(Math.random()*a.length)]:null;}
    function wAu(it){return pick(it.au);}function eAu(it){return pick(it.exau);}
    function hl(ex,en){var t=esc(ex),w=ktTgKey(en).replace(/^bored \/ boring$/,'bored|boring').replace(/one's/,"(?:my|your|his|her|our|their|one's)");
      try{var re=new RegExp('\\b('+w.split(' ').join('\\s+')+'[a-z]*)\\b','i');return t.replace(re,'<b>$1</b>');}catch(e){return t;}}
    var TEST=mode==='redo'?{prev:[],cur:R.items}:(R.testOnly?{prev:PREV?PREV.items:[],cur:[]}:{prev:PREV?PREV.items:[],cur:R.items});
    st={ns:'t',ans:null,Q:null,miss:[],tested:false,q:[],first:{},t0:Date.now()};
    function plan(){var a=['t'];if(mode==='redo'||R.testOnly)return a;var T=todo(),PM=pre();
      if(!st.tested)return a.concat(['m','l','w','k']);if(T.length||PM.length){a.push('m');}if(T.length){if(R.tsukai&&T.some(function(it){return it.grp;}))a.push('u');if(T.some(function(it){return it.w&&it.exau&&it.exau.length;}))a.push('l');}return a.concat(['w','k']);}
    function todo(){return R.items.filter(function(it){return st.miss.indexOf(it.en)>=0;});}
    /* 2026-12-20 単語教材_アプリと紙の決まり.md §2-2（22:35）：練習の頭に、前の回の語でまちがえた語をまぜる（判定は今までどおり前の回の再テスト） */
    function pre(){var P=st.pmiss||[];return (PREV&&P.length)?PREV.items.filter(function(it){return P.indexOf(it.en)>=0;}):[];}
    function nM(){return st.miss.length+(st.pmiss||[]).length;}
    function missG(){return todo().map(function(it){return it.grp;}).filter(Boolean);}
    function barN(){var w=doc.defaultView,P=plan(),k=P.indexOf(st.ns),c='';if(st.q&&st.ns!=='t'){var n=st.qn||1;c=' <b>'+Math.min(n,n-st.q.length+1)+'/'+n+'</b>';}
      if(!w||!w.ktSb)return rpRow();return '<div class="tg-d1">'+w.ktSb.html(P.map(function(s,i){return i<k?{cls:'done',t:NYL[s]}:(i===k?{cls:'now',t:NYL[s]+c,v:st.q&&st.qn?(st.qn-st.q.length)/st.qn:0}:{cls:'',t:NYL[s]});}),{})+'</div>'+rpRow();}
    curItem=function(){try{var q=st.q&&st.q[0];return q&&q.it;}catch(e){return null;}};
    function sv2(){if(!o.skey)return;try{localStorage.setItem(o.skey,JSON.stringify({v:'ny1',at:Date.now(),mode:mode,no:o.no,st:{ns:st.ns,ans:st.ans,miss:st.miss,pmiss:st.pmiss||[],tested:st.tested,first:st.first,kk:st.kk||null,el:Date.now()-st.t0,Qe:st.Q?st.Q.map(function(x){return [x.it.en,x.prev,x.ch];}):null}}));}catch(e){}}
    function sv2Load(){if(!o.skey)return null;try{var x=JSON.parse(localStorage.getItem(o.skey)||'null');if(!x||x.v!=='ny1'||x.mode!==mode||x.no!==o.no||Date.now()-x.at>14*864e5)return null;return x.st;}catch(e){return null;}}
    /* 最初のテスト：全部の問題を1画面に並べ、全部答えたら［採点する］ */
    function firstTest(){st.ns='t';var Q=st.Q;
      if(!Q){Q=[];shuffle(TEST.prev,o.no*31).forEach(function(it){Q.push({it:it,prev:1,ch:shuffle([it.ja].concat(it.d),o.no*7+Q.length)});});
        shuffle(TEST.cur,o.no*17).forEach(function(it){Q.push({it:it,prev:0,ch:shuffle([it.ja].concat(it.d),o.no*13+Q.length)});});st.Q=Q;st.ans=Q.map(function(){return null;});}
      sv2();var np=Q.filter(function(q){return q.prev;}).length;
      function sec(tt,sub,a,b){if(a>=b)return '';var h='<div class="card tg-card"><div class="ny-sec">'+tt+'</div><div class="ny-sub">'+sub+'</div>';
        for(var i=a;i<b;i++){var q=Q[i];h+='<div class="tq" data-i="'+i+'"><div class="tq-w">'+(i+1)+'. '+esc(q.it.en)+'</div><div class="tg-chc">'+q.ch.map(function(c){return '<button type="button" class="choice'+(st.ans[i]===c?' sel':'')+'" data-c="'+esc(c)+'"><span class="ci">'+esc(c)+'</span></button>';}).join('')+'</div></div>';}
        return h+'</div>';}
      var h=barN();
      if(np)h+=sec(TX.prevHead(PREV?PREV.no:'',np),'',0,np);
      if(Q.length>np)h+=sec((mode==='redo'?'No.'+o.no+' の'+rb('単語','たんご')+'テスト（'+rb('再','さい')+'テスト）　'+(Q.length-np)+rb('問','もん'):TX.curHead(o.no,Q.length-np)),mode==='redo'?rb('全部','ぜんぶ')+rb('正解','せいかい')+'で'+rb('再','さい')+'テストから'+rb('外','はず')+'れます':TX.curSub(),np,Q.length);
      h+='<button type="button" class="btn tg-btn" data-a="mark" style="margin-top:12px"></button>';
      root.innerHTML=h;var mk=root.querySelector('[data-a=mark]');
      function upd(){var left=st.ans.filter(function(x){return x===null;}).length;mk.disabled=false;mk.innerHTML=left?'まだの'+rb('問題','もんだい')+'へ（あと '+left+' '+rb('問','もん')+'）':rb('採点','さいてん')+'する';}   /* 2026-12-21 23:33 川上さん D：押せるままにし、まだの問題があればそこへ連れていく（ぐるぐるのシールと同じ部品 kyotsu/mada.js） */
      upd();
      root.querySelectorAll('.tq').forEach(function(w){try{ktCh.fit(w.querySelector('.tg-chc'),'g2');}catch(e){}});
      root.querySelectorAll('.tq .choice').forEach(function(b){b.onclick=function(){var w=b.closest('.tq'),i=+w.getAttribute('data-i');st.ans[i]=b.getAttribute('data-c');
        w.querySelectorAll('.choice').forEach(function(x){x.classList.toggle('sel',x===b);});upd();sv2();};});
      mk.onclick=function(){var i=-1;for(var k=0;k<st.ans.length;k++){if(st.ans[k]===null){i=k;break;}}if(i>=0){var q=root.querySelector('.tq[data-i="'+i+'"]'),n=st.ans.filter(function(x){return x===null;}).length;if(q){ktMada.go(q,q,'まだ答えていない問題があります（あと '+n+' 問）',q.querySelector('.tq-w'));return;}}mark();};}
    function tally(){var pv=[],cu=[];st.Q.forEach(function(q,i){var ok=st.ans[i]===q.it.ja;(q.prev?pv:cu).push({en:q.it.en,ja:q.it.ja,prev:q.prev,ok:ok?1:0,you:ok?'':(st.ans[i]||''),it:q.it});});return {pv:pv,cu:cu};}
    function mark(){var T=tally();st.miss=T.cu.filter(function(r){return !r.ok;}).map(function(r){return r.en;});st.pmiss=T.pv.filter(function(r){return !r.ok;}).map(function(r){return r.en;});st.tested=true;st.res=T.pv.concat(T.cu);
      if(mode==='redo'||R.testOnly){finish();return;}sv2();
      var h=barN();
      h+=resCards({pv:T.pv,pno:PREV?PREV.no:'',cu:T.cu,cno:o.no,next:plan().slice(1).map(function(k){return NYL[k];})});   /* 2026-12-22 結果は resCards（スタートダッシュと同じ） */
      h+='<button type="button" class="btn tg-btn" data-a="go" style="margin-top:12px">'+(nM()?rb('意味','いみ')+'の'+rb('練習','れんしゅう')+'へ（'+[st.miss.length?rb('今回','こんかい')+' '+st.miss.length+rb('語','ご'):'',(st.pmiss||[]).length?rb('前回','ぜんかい')+' '+st.pmiss.length+rb('語','ご'):''].filter(Boolean).join('・')+'）':NYL[plan()[1]||'w']+'へ')+'</button>';
      root.innerHTML=h;try{root.scrollIntoView&&root.scrollIntoView();}catch(e){}root.querySelector('[data-a=go]').onclick=function(){stage(nM()?'m':'w');};}
    function qList(s){var T=todo();if(s==='m')return shuffle(pre().map(function(it){return {k:'m',it:it};}),o.no*7).concat(shuffle(T.map(function(it){return {k:'m',it:it};}),o.no*3));   /* 前の回の語を先に（12-20） */
      if(s==='u')return shuffle((R.tsukai||[]).filter(function(t){return !t.grp||missG().indexOf(t.grp)>=0;}).map(function(t){return {k:'t',t:t};}),o.no*5);
      if(s==='l')return shuffle(T.filter(function(it){return it.w&&it.exau&&it.exau.length;}).map(function(it){return {k:'l',it:it};}),o.no*9);   /* 2026-12-20 川上さん 19:26〜19:50（AB・AC ア・AD ア）：聞いて和訳＝まちがえた語の入試の文を音だけで聞き、和訳の中の見出し語の所（it.wh の段）1か所の意味を4択（その段の3つ＋it.l4）で選ぶ。英文は答えたあとに出す */
      if(s==='k')return shuffle(R.items.map(function(it){return {k:'k',it:it};}),o.no*19);   /* 確かめ＝今回の語ぜんぶ・英語を見て意味を4択・まちがえてももう一度は出さない（点にしない） */
      return shuffle(R.items.map(function(it){return {k:'w',it:it};}),o.no*11);}
    function tables(g){var L=(R.tables||[]).filter(function(t){return g?t.grp===g:missG().indexOf(t.grp)>=0;});
      return L.map(function(t){return '<div class="tg-q" style="text-align:left">'+rb('使','つか')+'い'+rb('分','わ')+'けを'+rb('覚','おぼ')+'えよう：'+esc(t.title)+'</div><table class="tb"><tr>'+t.head.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr>'
        +t.rows.map(function(r){return '<tr><th>'+String(r[0]).replace(/<(?!\/?small>)/g,'&lt;')+'</th>'+r.slice(1).map(function(c){return '<td><b>'+esc(c[0])+'</b><small>'+esc(c[1])+'</small></td>';}).join('')+'</tr>';}).join('')+'</table>'
        +((t.under||[]).length?'<div class="ny-tl"><b>'+rb('入試','にゅうし')+'によく'+rb('出','で')+'る'+rb('形','かたち')+'</b><br>'+t.under.map(esc).join('<br>')+'</div>':'');}).join('');}
    function stage(s){st.ns=s;st.q=qList(s);st.qn=st.q.length;sv2();
      if(s==='u'){root.innerHTML=barN()+'<div class="card tg-card">'+tables()+'</div><button type="button" class="btn tg-btn" data-a="go" style="margin-top:12px">'+rb('問題','もんだい')+'へ</button>';root.querySelector('[data-a=go]').onclick=ask;return;}
      ask();}
    function nextStage(){var P=plan(),k=P.indexOf(st.ns);if(k+1>=P.length)finish();else stage(P[k+1]);}
    function exBox(it){return '<div class="ny-ex"><div class="e">'+hl(it.ex,it.en)+'</div><div class="w">'+esc(it.wa)+'</div><div class="s">'+esc(it.src)+'</div>'+(it.hint?'<div class="h">'+esc(it.hint)+'</div>':'')+'</div>';}   /* 2026-12-23 it.hint＝語の解説（ある語だけ。欄は単語の紙と同じ）。川上さん「解説には入れたい」 */
    function four(it,seed){return shuffle([it.ja].concat(shuffle(it.d,seed).slice(0,3)),seed+1);}
    function ask(){if(!st.q.length){nextStage();return;}sv2();var q=st.q[0],html,ch,ans,one=false,seed=o.no*101+st.q.length;
      if(q.k==='m'||q.k==='k'){html='<div class="tg-q">'+esc(q.it.en)+' の'+rb('意味','いみ')+'は？</div>';ch=four(q.it,seed);ans=q.it.ja;}
      else if(q.k==='l'){var wl=q.it.w,WB=q.it.wh==='b',CL=(WB?wl.b:wl.a).slice(0,3).concat(q.it.l4?[q.it.l4]:[]);html='<div class="tg-q" style="text-align:left">'+rb('入試','にゅうし')+'の'+rb('文','ぶん')+'を'+rb('聞','き')+'いて、（　）に'+rb('入','はい')+'る'+rb('意味','いみ')+'を'+rb('選','えら')+'ぼう</div><button type="button" class="ex-spk tg-spk" data-a="au" style="margin:0 auto 10px">'+SPK2+'</button>'+(typeof ktOtoHelpBtn_==='function'?ktOtoHelpBtn_():'')
        +'<div class="tg-cnt" style="text-align:left">'+esc(q.it.src)+'</div>'   /* 2026-12-20 20:00 川上さん「入試のどこに出てたのか、問題の方にもわかるように」（和訳の段と同じ置き方） */
        +'<div class="ny-f">'+esc(wl.f).replace('（ア）',WB?esc(wl.a[0]):'<span class="ba">（　　）</span>').replace('（イ）',WB?'<span class="ba">（　　）</span>':esc(wl.b[0]))+'</div>';ch=shuffle(CL,seed);ans=CL[0];}
      else if(q.k==='t'){html='<div class="tg-q">（　）に'+rb('入','はい')+'る'+rb('語','ご')+'は？</div><div class="ny-sen">'+esc(q.t.s)+'</div>';ch=q.t.c.slice();ans=q.t.a;}
      else{var w=q.it.w;html='<div class="tg-q" style="text-align:left">'+rb('入試','にゅうし')+'の'+rb('文','ぶん')+'の'+rb('和訳','わやく')+'は？</div><div class="ny-sen">'+hl(q.it.ex,q.it.en)+'</div><div class="tg-cnt" style="text-align:left">'+esc(q.it.src)+'</div><button type="button" class="ex-spk tg-spk" data-a="au" style="margin:8px 0 0">'+SPK2+'</button>'
        +'<div class="ny-f">'+esc(w.f).replace('（ア）','<span class="ba">（ア）</span>').replace('（イ）','<span class="bi">（イ）</span>')+'</div>';
        /* 2026-12-20 2か所を答える問題（共通の部品 ktCh.rowsHtml）：（ア）（イ）を別の段で選ぶ・選び直せる・［これでいい］で段ごとに○×。川上さん 11:46〜12:14（決まり＝単語教材_アプリと紙の決まり.md §9）。正解はどちらも [0] */
        var RW=[{tag:'ア',tc:'a',c:w.a,order:shuffle(w.a.map(function(_,k){return k;}),seed)},{tag:'イ',tc:'i',c:w.b,order:shuffle(w.b.map(function(_,k){return k;}),seed+3)}];
        ch=[];ans='ア '+w.a[0]+'・イ '+w.b[0];one='rows';}
      root.innerHTML=barN()+'<div class="card tg-card"><div class="tg-cnt" style="text-align:left">'+NYL[st.ns]+'　のこり '+st.q.length+' '+rb('問','もん')+'</div>'+html+(one==='rows'?ktCh.rowsHtml(RW,{label:function(c){return esc(c);}})+'<button type="button" class="btn tg-btn" data-a="ok" disabled style="margin-top:4px;opacity:.45">これでいい</button>':'')+'<div class="tg-chc">'+ch.map(function(c){return '<button type="button" class="choice" data-v="'+esc(c)+'"><span class="ci">'+esc(c)+'</span></button>';}).join('')+'</div><div class="tg-fb"></div><div class="ny-after"></div></div>';
      if(!one){try{ktCh.fit(root.querySelector('.tg-chc'),'g2');}catch(e){}}
      var au=root.querySelector('[data-a=au]');if(au){var t=(q.k==='w'||q.k==='l')?eAu(q.it):wAu(q.it);au.onclick=function(){say([t]);};say([t]);}
      if(one==='rows'){var okb=root.querySelector('[data-a=ok]'),rw=ktCh.rows(root.querySelector('.ktr'),{onChange:function(S){var go=S.every(function(k){return k>=0;});okb.disabled=!go;okb.style.opacity=go?1:.45;}});
        okb.onclick=function(){if(okb.disabled)return;var R2=rw.mark([0,0]),n=R2.filter(Boolean).length;okb.style.display='none';after(n===R2.length,n?'おしい！ 2つとも合って正解':'正しい語は緑のところ');};}
      root.querySelectorAll('.tg-chc .choice').forEach(function(b){b.onclick=function(){var ok=b.getAttribute('data-v')===ans;
        root.querySelectorAll('.tg-chc .choice').forEach(function(x){x.disabled=true;if(x.getAttribute('data-v')===ans)x.classList.add('correct');});if(!ok)b.classList.add('wrong');
        after(ok,'正しくは「'+ans+'」'+(q.k==='t'&&q.t.why?'（'+q.t.why+'）':''));};});
      function after(ok,ngText){var key=q.k+(q.it?q.it.en:q.t.s);
        if(q.k==='k'){st.kk=st.kk||{};if(!(q.it.en in st.kk))st.kk[q.it.en]=ok?1:0;}else if(!(key in st.first))st.first[key]=ok?1:0;
        var fb=root.querySelector('.tg-fb');fb.className='tg-fb '+(ok?'ok':'ng');fb.textContent=ok?'正解！':ngText;
        var af=root.querySelector('.ny-after');
        if(q.k==='m'||q.k==='l'){af.innerHTML='<div class="tg-cnt" style="margin-top:10px">'+rb('小','ちい')+'さな'+rb('声','こえ')+'か'+rb('口','くち')+'の'+rb('中','なか')+'でまねしよう</div><button type="button" class="ex-spk tg-spk" data-a="au2" style="margin:12px auto 0">'+rb('例文','れいぶん')+'を'+rb('聞','き')+'く</button>'+exBox(q.it);var ea=eAu(q.it);af.querySelector('[data-a=au2]').onclick=function(){say([ea]);};say([wAu(q.it),ea]);}   /* 2026-12-18 16:17 川上さん：語の発音→例文を続けて読む */
        if(q.k==='w'){af.innerHTML='<div class="ny-ex"><div class="e" style="font-weight:600">'+esc(q.it.wa)+'</div></div>';}
        if(!ok&&q.k==='t')af.innerHTML='<div style="margin-top:10px">'+tables(q.t.grp)+'</div>';
        st.q.shift();if(!ok&&q.k!=='k')st.q.push(q);
        af.insertAdjacentHTML('beforeend','<button type="button" class="btn tg-btn" data-a="nx" style="margin-top:12px">つぎへ</button>'+(ok||q.k==='k'?'':'<div class="tg-cnt" style="margin-top:6px">あとでもう'+rb('一度','いちど')+rb('出','で')+'ます</div>'));
        af.querySelector('[data-a=nx]').onclick=ask;}}
    function finish(){svClear();var T=st.res||[],pv=T.filter(function(r){return r.prev;}),cu=T.filter(function(r){return !r.prev;});
      var pOk=pv.filter(function(r){return r.ok;}).length,cOk=cu.filter(function(r){return r.ok;}).length,fk=Object.keys(st.first);
      var S={at:new Date().toISOString(),mode:mode,flow:'nyushi',prac:(mode==='redo'||R.testOnly)?null:{ok:fk.filter(function(k){return st.first[k];}).length,n:fk.length},
        test:{prev:{ok:pOk,n:pv.length,miss:pv.filter(function(r){return !r.ok;}).map(function(r){return r.en;}),no:PREV&&pv.length?PREV.no:null},cur:{ok:cOk,n:cu.length,miss:cu.filter(function(r){return !r.ok;}).map(function(r){return r.en;})}},allOk:T.every(function(r){return r.ok;})?1:0,ms:Date.now()-st.t0};
      if(st.kk){var kk=Object.keys(st.kk);S.kaku={ok:kk.filter(function(k){return st.kk[k];}).length,n:kk.length,miss:kk.filter(function(k){return !st.kk[k];})};}   /* 確かめの結果（点にしない・見るだけ） */
      if(o.onResult){try{if(o.onDone)o.onDone(S);}catch(e){}o.onResult(S,{round:R,no:o.no,mode:mode,flow:'nyushi',res:T.map(function(r){return {en:r.en,ja:r.ja,prev:r.prev,ok:r.ok,you:r.you,au:(r.it&&r.it.au)||[],ex:r.it&&r.it.ex,wa:r.it&&r.it.wa};}),base:base});return;}
      root.innerHTML='<div class="card tg-card">'+head()+'<div class="ny-res">'+(pv.length?pOk+' <small>/ '+pv.length+'</small>':cOk+' <small>/ '+cu.length+'</small>')+'</div><div class="tg-row"><button type="button" class="btn tg-btn" data-a="close">一覧にもどる</button></div></div>';
      root.querySelector('[data-a=close]').onclick=function(){if(o.onClose)o.onClose();};try{if(o.onDone)o.onDone(S);}catch(e){}}
    var SV2=sv2Load();
    function goNy(){if(!TEST.prev.length&&!TEST.cur.length){root.innerHTML='<div class="card tg-card">'+head()+'</div>';return;}firstTest();}
    if(SV2&&(SV2.tested||(SV2.ans&&SV2.ans.some(function(x){return x!==null;})))){
      root.innerHTML='<div class="card tg-card" style="text-align:center">'+head()+'<div style="font-size:17px;font-weight:700;margin:14px 0 6px">'+rb('前回','ぜんかい')+'の'+rb('続','つづ')+'きがあります</div><div style="color:var(--sub);margin-bottom:16px">'+NYL[SV2.ns||'t']+'</div>'
        +'<button type="button" class="btn tg-btn" data-a="cont">'+rb('続','つづ')+'きから'+rb('始','はじ')+'める</button><button type="button" class="btn sub tg-btn" data-a="new" style="margin-top:10px">はじめからやる</button></div>';
      root.querySelector('[data-a=cont]').onclick=function(){var all=(TEST.prev||[]).concat(TEST.cur||[]),by={};all.forEach(function(it){by[it.en]=it;});
        st.ans=SV2.ans;st.miss=SV2.miss||[];st.pmiss=SV2.pmiss||[];st.tested=!!SV2.tested;st.first=SV2.first||{};st.kk=SV2.kk||null;st.t0=Date.now()-(SV2.el||0);
        st.Q=(SV2.Qe||[]).filter(function(x){return by[x[0]];}).map(function(x){return {it:by[x[0]],prev:x[1],ch:x[2]};});if(st.Q.length!==all.length){st.Q=null;st.ans=null;st.tested=false;}
        if(!st.tested)firstTest();else{st.res=tally();st.res=st.res.pv.concat(st.res.cu);stage(SV2.ns==='t'?(nM()?'m':'w'):SV2.ns);}};
      root.querySelector('[data-a=new]').onclick=function(){svClear();goNy();};}
    else goNy();
    return {destroy:function(){try{if(AU)AU.pause();if(A2)A2.pause();}catch(e){}bandOff();root.remove();}};
  }
  function go(){if(mode==='redo'){startTest();}else if(st.ph==='t')startT();else see();}
  var SV=svLoad();
  if(SV){var where=(mode==='redo'?'再テスト':SV.ph==='t'?'単語テスト':STG[SV.stage])+((SV.ph==='t'||SV.stage===5)?'（'+((SV.ti||0)+1)+'問目）':SV.stage<2?'（'+((SV.i||0)+1)+'語目）':'');
    root.innerHTML='<div class="card tg-card" style="text-align:center">'+head()+'<div style="font-size:17px;font-weight:700;margin:14px 0 6px">'+rb('前回','ぜんかい')+'の'+rb('続','つづ')+'きがあります</div><div style="color:var(--sub);margin-bottom:16px">'+esc(where)+'</div>'
      +'<button type="button" class="btn tg-btn" data-a="cont">'+rb('続','つづ')+'きから'+rb('始','はじ')+'める</button><button type="button" class="btn sub tg-btn" data-a="new" style="margin-top:10px">はじめからやる</button></div>';
    root.querySelector('[data-a=cont]').onclick=function(){st=SV;st.t0=Date.now()-(SV.el||0);st.first=st.first||{};st.queue=st.queue||[];st.test=st.test||[];st.res=st.res||[];st.pres=st.pres||[];st.pmiss=st.pmiss||[];setPI();
      if(st.ph==='t'){if(st.test.length)tq();else startT();}else if(st.stage===0)see();else if(st.stage===1)trace();else if(st.stage===2)blind();else if(st.stage<5){if(st.qk)next();else startQ(st.stage===3?'m':'s');}else{if(st.test.length)tq();else startTest();}};
    root.querySelector('[data-a=new]').onclick=function(){svClear();go();};}
  else go();
  return {destroy:function(){try{if(AU)AU.pause();}catch(e){}bandOff();root.remove();}};
}
var api={mount:mount,pieces:pieces};
if(typeof window!=='undefined')window.TangoApp=api;
if(typeof module!=='undefined')module.exports=api;
})();
