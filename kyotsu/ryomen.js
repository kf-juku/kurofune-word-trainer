/* 両面印刷の白紙（仕切り）とページの数え方。正＝kyotsu/ryomen.js（印 KT-RM・2026-11-30 段5）。入れ先＝teacher.html・realtime.html。
   ★直すのはこのファイルだけ。直したら KWT 直下で python3 ジョブス用/道具/共通部品化/gyo_kumikomu.py kumikomu。
   realtime.html に仕上げプリント（fs-unit）・ログイン用の紙（lp-unit）は無い＝その分かれは通らない */
/* 改ページ禁止(.up-item/.print-item)を考慮して、印刷したときのページ数を数える（Chromeの page-break-inside:avoid を再現）。
   wrap=印刷幅(186mm)・余白0で描画した .print-student/.p-sheet。usablePx=1ページの本文高さ(273mm)をpxにしたもの。2026-07-30 */
function countPages_(wrap, usablePx){
  var kids=Array.prototype.slice.call((wrap&&wrap.children)||[]);
  if(!kids.length) return 1;
  var shift=0, pages=1, EPS=1;
  kids.forEach(function(el){
    var h=el.offsetHeight, top=el.offsetTop; // offsetTopは直前要素のmarginも含む＝連続レイアウトでの位置
    var ub = el.classList && (el.classList.contains('up-item')||el.classList.contains('print-item')); // 割れない問題1件
    var rTop=top+shift, rBot=rTop+h;
    var pTop=Math.floor(rTop/usablePx);
    if(ub && h<=usablePx && Math.floor((rBot-EPS)/usablePx) > pTop){ // 次ページに送られる＝空白ができる
      var nTop=(pTop+1)*usablePx; shift += (nTop-rTop); rTop=nTop; rBot=rTop+h;
    }
    var pg=Math.floor((rBot-EPS)/usablePx)+1;
    if(pg>pages) pages=pg;
  });
  return pages;
}
/* 両面印刷で「表と裏に別の生徒」が出るのを、プリンタ設定に頼らずツール側で防ぐ 2026-07-28→2026-07-30 一般化。
   各生徒のページ数を数え、奇数の生徒の裏に「仕切りページ(.p-filler)」を1枚足して偶数化する（旧：確実に1ページの子だけ→3ページ等の奇数の子が崩れていた）。
   両面でも各生徒が新しい紙のオモテから始まる。仕切りはほぼ余白（裏紙に使える・個人情報なし）で、隅の小さな印だけ＝白紙スキップでも消えない。
   done は仕切り確定後（図の画像を待ってから測る）に呼ばれる＝そのあと window.print()。2026-07-30 */
/* 仕上げプリントのページ数。1ページ＝1コンテナ（.fs-page）と仕切り(.p-filler)だが、
   中身が紙の本文より高いとブラウザが2ページに割るので、高さを測って数える。2026-09-02
   ここを「子要素の数」で済ませると、1枚あふれた瞬間に以降の表裏がぜんぶズレる。 */
function fsCountPages_(wrap, usablePx){
  var n=0;
  Array.prototype.slice.call((wrap&&wrap.children)||[]).forEach(function(c){
    if(!c.classList) return;
    if(c.classList.contains('p-filler')){ n+=1; return; }
    if(c.classList.contains('fs-page')){
      var h=c.getBoundingClientRect().height;
      n+=Math.max(1, Math.ceil((h-1)/usablePx));   // 1pxの丸め誤差は無視
    }
  });
  return n||1;
}
function insertDuplexFillers_(host, done){
  done = (typeof done==='function')?done:function(){};
  try{
    host = host || document.getElementById('printArea') || document.getElementById('printSheets');   /* 先生画面＝printArea／リアルタイムモード＝printSheets */
    if(!host){ done(); return; }
    var WRAP=(host.id==='printSheets')?'p-sheet':'print-student';   /* 1人分の紙の入れ物のクラス（リアルタイムモードは p-sheet） */
    /* 仕上げプリント(.fs-unit)も対象にする。2026-08-30 は「1ページ=1コンテナでページ数は自明」として
       外していたが、中身が紙より高いとブラウザが2ページに割るので自明ではない。実際に数える。2026-09-02 */
    var units=Array.prototype.slice.call(host.querySelectorAll('.p-unit'));
    units.forEach(function(u){                       // 冪等（前回の仕切りを消す）
      Array.prototype.slice.call(u.children).forEach(function(c){   /* 直下だけ＝仕上げプリントの「問題と答えのあいだ」の仕切りは消さない */
        if(c.classList && c.classList.contains('p-filler')) u.removeChild(c);
      });
    });
    if(units.length<2){ done(); return; } // 生徒0/1人は表裏の混ざりが起きない＝仕切り不要
    var probe=document.createElement('div');
    probe.style.cssText='position:absolute;left:-99999px;top:0;width:100mm;height:0;';
    document.body.appendChild(probe);
    var px100=probe.getBoundingClientRect().width||378; document.body.removeChild(probe);
    var mmPerPx=100/px100;
    var usablePx=273/mmPerPx; // A4縦 297 − 上下余白12mm×2（@pageと一致）
    var meas=document.createElement('div');
    meas.style.cssText='position:absolute;left:-99999px;top:0;';
    document.body.appendChild(meas);
    var reps=[];
    units.forEach(function(u,i){
      if(i===units.length-1){ reps.push(null); return; } // 最後の生徒の裏には仕切り不要（後ろに別生徒が来ない）
      if(String(u.className||'').split(/\s+/).indexOf('lp-unit')>=0){ reps.push(null); return; } // ログイン用ペラ＝1人ちょうど2ページ（表・裏）で作ってある＝仕切り不要 2026-09-26
      var kp=u.querySelectorAll('.kw-pg'); if(kp.length){ reps.push({unit:u, np:kp.length}); return; }   /* 2026-12-09 係D の案：1ページずつの箱（紙の枠 ktWaku.flow）で組んだ紙は、箱の数がページの数（測らない） */
      var isFs=String(u.className||'').split(/\s+/).indexOf('fs-unit')>=0;
      var box=document.createElement('div');
      if(isFs){
        var sheet=u.querySelector('.fs-sheet');
        box.innerHTML='<div class="'+(sheet?sheet.className:'fs-sheet')+'" style="position:relative;width:186mm;padding:0;margin:0;max-width:none;">'+(sheet?sheet.innerHTML:'')+'</div>';
      }else{
        var sh=u.querySelector('.'+WRAP);
        box.innerHTML='<div class="'+WRAP+'" style="position:relative;width:186mm;padding:0;margin:0;box-shadow:none;border-radius:0;max-width:none;">'+(sh?sh.innerHTML:'')+'</div>';
      }
      meas.appendChild(box);
      reps.push({unit:u, wrap:box.firstChild, fs:isFs});
    });
    var finished=false;
    var finish=function(){
      if(finished) return; finished=true;
      try{
        reps.forEach(function(r){
          if(!r) return;
          var np=(r.np!=null)?r.np:(r.fs?fsCountPages_(r.wrap, usablePx):countPages_(r.wrap, usablePx));
          if(np%2===1){ // ページ数が奇数＝裏が空く→仕切りを1枚足して偶数化
            var f=document.createElement('div'); f.className='p-filler'; r.unit.appendChild(f);
          }
        });
      }catch(e){}
      if(meas.parentNode) document.body.removeChild(meas);
      done();
    };
    // 図の画像は再描画で読み込み直し＝未読込だと高さ0でページ数を誤る→読み込みを待ってから測る
    var imgs=Array.prototype.slice.call(meas.querySelectorAll('img')).filter(function(im){ return !(im.complete&&im.naturalWidth>0); });
    if(!imgs.length){ finish(); return; }
    var c2=0, on=function(){ c2++; if(c2>=imgs.length) finish(); };
    imgs.forEach(function(im){ im.addEventListener('load',on,{once:true}); im.addEventListener('error',on,{once:true}); });
    setTimeout(finish,1500); // 保険（キャッシュ済みでもすぐ来ないことがある）
  }catch(e){ done(); }
}
/* 白紙のページ（ページを1枚ずつ組む紙＝練習・書き込み・ぐるぐる・英検まとめテスト）。両面印刷で次の紙を表から始めるために足す。
   流して刷る紙（チェック・仕上げ・ログイン用ペラ）の白紙は上の insertDuplexFillers_ の .p-filler。見た目がちがうので形は2つ・正はこのファイル1つ（2026-12-02 番号9 9-3 ②）。
   いつ足すか（奇数ページのとき・解答用紙の前 など）は紙ごとに決まりがちがう＝呼ぶ側に書く */
function _ppBlankPg_(){ var p=document.createElement('div'); p.className='pp-pg pp-blank'; p.innerHTML='<div class="pp-body"><span>（白紙＝両面印刷で次の紙を表から始めるためのページ）</span></div><div class="pp-ft">（白紙）</div>'; return p; }
