/* kyotsu/teishi.js：一時停止（2026-12-22 川上さん「一時停止は普通に必要や」「一問ごとのタイマーも止まるし、パート全体で測ってるタイマーも止まる」。正本＝ジョブス用\仕様書\KWT_生徒アプリ.md「★一時停止とヘッダーの2行」）。
   正＝このファイル → gyo_kumikomu.py が印 KT-PZ の間に入れる（index.html・student.html）。手で直すのはここだけ。
   前は index.html の単元別・毎日学習・確認テスト（scr-practice）にだけあった。ぐるぐる・まとめテスト・章まとめ（toku_app.js）と単語（tango_app.js）には無かった。
   ・ktPause.reg({can,where,stop,go,au})＝解く画面が自分を登録する。戻り値を呼ぶと外れる
       can()＝いま止められるか（一覧・結果など止めるものが無い画面は false＝⏸ を薄くする）
       where()＝止めた窓に出す「どこを解いていたか」の HTML（無ければ #ws-ttl の題）
       stop()／go(止めていた ms)＝その画面の時間を止める・止めていたぶんを時間から引く
       au＝true なら、鳴っている音を部品が止め、再開でその続きから鳴らす（scr-practice は自分で止めて出し直すので false）
   ・ktPause.stop()／ktPause.go()＝止める・続ける。窓は index.html の #pause-mask（今までと同じ窓）
   ・[data-kt-pz] のボタンは 0.4 秒ごとに押せる／押せないを合わせる */
(function(){
 if(window.ktPause)return;
 var L=[],at=0,own=null,held=[],MED=[];
 /* 鳴らした音を覚えておく（止める・続けるため）。DOM に入っていない Audio も play を通るので拾える */
 try{var PL=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){try{var me=this;if(MED.indexOf(me)<0){MED.push(me);if(MED.length>60)MED.shift();}}catch(e){}return PL.apply(this,arguments);};}catch(e){}
 function cur(){for(var i=L.length-1;i>=0;i--){try{if(L[i].can())return L[i];}catch(e){}}return null;}
 function $(id){return document.getElementById(id);}
 var P={
  reg:function(o){L.push(o);return function(){var i=L.indexOf(o);if(i>=0)L.splice(i,1);if(own===o){P.go();}};},
  can:function(){return !at&&!!cur();},
  paused:function(){return !!at;},
  stop:function(){if(at)return;var o=cur();if(!o)return;at=Date.now();own=o;held=[];
   if(o.au){MED.forEach(function(a){try{if(!a.paused&&!a.ended){a.pause();held.push(a);}}catch(e){}});}
   try{if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}
   try{if(o.stop)o.stop();}catch(e){}
   var h='';try{h=o.where?(o.where()||''):'';}catch(e){}
   if(!h){try{var t=$('ws-ttl'),ov=$('ws-ov');if(t&&ov&&ov.classList.contains('on')&&t.textContent)h='<div class="pz-q"><b>'+t.innerHTML+'</b></div>';}catch(e){}}
   var pw=$('pause-where');if(pw)pw.innerHTML=h;
   var pm=$('pause-mask');if(pm)pm.classList.add('show');
   P.sync();},
  go:function(){var pm=$('pause-mask');if(pm)pm.classList.remove('show');if(!at)return;var ms=Date.now()-at,o=own;at=0;own=null;
   var hh=held;held=[];hh.forEach(function(a){try{var p=a.play();if(p&&p.catch)p.catch(function(){});}catch(e){}});
   try{if(o&&o.go)o.go(ms);}catch(e){}
   P.sync();},
  sync:function(){var c=P.can();document.querySelectorAll('[data-kt-pz]').forEach(function(b){b.disabled=!c;});}
 };
 window.ktPause=P;
 setInterval(P.sync,400);
})();
