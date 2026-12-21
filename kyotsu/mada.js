/* kyotsu/mada.js：まだの所へ連れていく部品（2026-12-21 23:33 川上さん D「はい」・23:05「次に進めないときに、まだ答えてないやつあるよってアラートが出たり、シール剥がせてないやつあるよって分かる仕組みがあったと思うんだけど、なんでこれには入ってないの？共通部品化してないのかな」）。
   直すのはここだけ → 道具 gyo_kumikomu.py（印 KT-MDA）。入れ先＝kyotsu/toku_app.js（ぐるぐるのシール・作図の案内）・tango/tango_app.js（単語テストの答えていない問題）。
   前は toku_app.js の __gWrTip と WS_CSS の .gwtip にだけあった（2026-12-11 18:34 川上さん「あ」・見本＝モック\20261211_シールの案内\）。
   ktMada.css：案内の吹き出し（.gwtip）と光らせる動き（.gwpl・2回）
   ktMada.go(to,mark,text,after)：to まで動かす → after（無ければ to）のすぐ下に text を 2 秒出す → mark を 2 回光らせる */
var ktMada={css:".gwtip{position:relative;margin:10px auto 2px;width:max-content;max-width:100%;background:var(--tk-ink,#1a2535);color:var(--tk-surface,#fff);font-size:13px;font-weight:700;padding:7px 12px;border-radius:10px}.gwtip:after{content:'';position:absolute;left:50%;top:-7px;margin-left:-7px;border:7px solid transparent;border-top:0;border-bottom-color:var(--tk-ink,#1a2535)}@keyframes gwpl{0%,100%{box-shadow:0 0 0 0 rgba(59,130,246,0)/*iro:予備*/}50%{box-shadow:0 0 0 6px rgba(59,130,246,.45)/*iro:予備*/}}.gwpl{animation:gwpl .5s ease-in-out 2}",
 go:function(to,mark,text,after){try{try{to.scrollIntoView({behavior:'smooth',block:'center'});}catch(e0){}var r=to.getRootNode?to.getRootNode():document;(r.querySelectorAll?r:document).querySelectorAll('.gwtip').forEach(function(x){x.remove();});
  var t=document.createElement('div');t.className='gwtip';t.textContent=text;(after||to).insertAdjacentElement('afterend',t);
  if(mark){mark.classList.remove('gwpl');void mark.offsetWidth;mark.classList.add('gwpl');}setTimeout(function(){t.remove();if(mark)mark.classList.remove('gwpl');},2000);}catch(e){}}};
