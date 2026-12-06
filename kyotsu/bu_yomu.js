/* 部品（外の js・KaTeX）を読む所とトースト。生徒アプリ（index.html・student.html）と先生画面（teacher.html）で1つ（2026-12-02 番号10）。
   前は同じ名前の関数が2つずつあった：_wsLoadLibs_（中身は同じ）・_ggLoadLibs_（生徒アプリは同時に読む・先生画面は1つずつ順に読む）・toast（1.7 秒と 2 秒・前の表示の時計を止めるかどうか）。
   ページが持つもの：WS_LIB_V・GG_LIB_V・KYOTSU_V（版）・_wsLibP・_ggLibP（読んでいる途中の約束）・TOAST_MS_（トーストを出す時間。無ければ 1.7 秒）・_GG_WITH_WS_（先生画面だけ true＝紙の CSS も読む）
   2026-12-06：KaTeX・math_fig.js の置き場を kyotsu の中へ移した。紙の CSS（window.WS_PAPER_CSS）は kyotsu/kami_css.js。単元ワークシートの部品（ws_load.js・ws_app.js）は消したので読まない */
var _tokuLibP;
function _wsLoadLibs_(){
  if(_wsLibP)return _wsLibP;
  /* 字の形（@font-face）は Shadow DOM の中では効かないので、ページにも読む。
     さらに、Shadow DOM の中の数式だけでは字の形を取りに行かないことがある（Chrome で確かめた 2026-10-17）ので、よく使う形を先に読んでおく */
  var cssP=new Promise(function(ok){var l=document.querySelector('link[data-ws="katex"]');if(l){ok();return;}l=document.createElement('link');l.rel='stylesheet';l.href='kyotsu/katex/katex.min.css';l.setAttribute('data-ws','katex');l.onload=function(){ok();};l.onerror=function(){ok();};document.head.appendChild(l);})
    .then(function(){try{return Promise.all(['20px KaTeX_Main','bold 20px KaTeX_Main','italic 20px KaTeX_Main','italic 20px KaTeX_Math','20px KaTeX_AMS','20px KaTeX_Size1','20px KaTeX_Size2','20px KaTeX_Size3','20px KaTeX_Size4'].map(function(f){return document.fonts.load(f).catch(function(){});}));}catch(e){}});
  var js=function(src){return new Promise(function(ok,ng){var s=document.createElement('script');s.src=src+'?v='+WS_LIB_V;s.onload=function(){ok();};s.onerror=function(){ng(new Error(src));};document.head.appendChild(s);});};
  _wsLibP=cssP.then(function(){return js('kyotsu/katex/katex.min.js');}).then(function(){return js('kyotsu/katex/contrib/auto-render.min.js');}).then(function(){return js('kyotsu/math_fig.js');}).then(function(){return js('kyotsu/kami_css.js');});   /* KaTeX → math_fig.js → 紙の CSS */
  _wsLibP.catch(function(){_wsLibP=null;});
  return _wsLibP;
}
function _tokuLoad_(){
  if(_tokuLibP)return _tokuLibP;
  _tokuLibP=new Promise(function(ok,ng){var sc=document.createElement('script');sc.src='kyotsu/toku_app.js?v='+KYOTSU_V;sc.onload=function(){ok();};sc.onerror=function(){ng(new Error('kyotsu/toku_app.js'));};document.head.appendChild(sc);});
  _tokuLibP.catch(function(){_tokuLibP=null;});
  return _tokuLibP;
}
function _ggLoadLibs_(){
  if(_ggLibP)return _ggLibP;
  /* 先生画面（_GG_WITH_WS_＝true）は、紙の CSS（kyotsu/kami_css.js の WS_PAPER_CSS）も使うので、先に _wsLoadLibs_（KaTeX・math_fig・紙の CSS）を読んでから同じ手順で読む（KaTeX・math_fig は読み終わっている＝2回は読まない） */
  _ggLibP=(typeof _GG_WITH_WS_!=='undefined'&&_GG_WITH_WS_)?_wsLoadLibs_().then(function(){return _ggLoadBu_();}):_ggLoadBu_();
  _ggLibP.catch(function(){_ggLibP=null;});
  return _ggLibP;
}
function _ggLoadBu_(){   /* 部品を読む中身（先生画面の _ggLoadParts_＝問題の行を読む、とは別。名前がぶつかったので変えた） */
  /* 2026-11-17 川上さん 19:26「ぐるぐるの読み込みがとにかく遅い」：部品を1つずつ順に読んでいた（8回）のを、まとめて同時に読む（async=false＝読む順は今までどおり）。
     数式の字の形は読み終わるのを待つが、部品の読み込みと同時に進める */
  var vs=function(src,v){return new Promise(function(ok,ng){var sc=document.createElement('script');sc.async=false;sc.src=src+'?v='+v;sc.onload=function(){ok();};sc.onerror=function(){ng(new Error(src));};document.head.appendChild(sc);});};
  var cssP=new Promise(function(ok){var l=document.querySelector('link[data-ws="katex"]');if(l){ok();return;}l=document.createElement('link');l.rel='stylesheet';l.href='kyotsu/katex/katex.min.css';l.setAttribute('data-ws','katex');l.onload=function(){ok();};l.onerror=function(){ok();};document.head.appendChild(l);})
    .then(function(){try{return Promise.all(['20px KaTeX_Main','bold 20px KaTeX_Main','italic 20px KaTeX_Main','italic 20px KaTeX_Math','20px KaTeX_AMS','20px KaTeX_Size1','20px KaTeX_Size2','20px KaTeX_Size3','20px KaTeX_Size4'].map(function(f){return document.fonts.load(f).catch(function(){});}));}catch(e){}});
  var L=[];if(!window.katex)L.push(vs('kyotsu/katex/katex.min.js',WS_LIB_V));if(!window.renderMathInElement)L.push(vs('kyotsu/katex/contrib/auto-render.min.js',WS_LIB_V));if(!window.MathFig)L.push(vs('kyotsu/math_fig.js',WS_LIB_V));
  ['guru/gg_fig.js','guru/gg_load.js'].forEach(function(f){L.push(vs(f,GG_LIB_V));});L.push(_tokuLoad_());L.push(vs('guru/gg_shell.js',GG_LIB_V));   /* 解く画面の部品はまとめテストと同じ1回の読み込みを使う */
  return Promise.all([cssP].concat(L)).then(function(r){if(!window.tokuMount)throw new Error('tokuMount');window.ggMount=window.tokuMount;return r;});
}

function _ktToast_(m,h){var t=$('toast');if(!t)return;if(h)t.innerHTML=m;else t.textContent=m;t.classList.add('show');clearTimeout(t._tid);t._tid=setTimeout(function(){t.classList.remove('show');},(typeof TOAST_MS_!=='undefined'?TOAST_MS_:1700));}   /* 続けて出したとき、前の表示の時計で新しい表示が早く消えないよう、前の時計を止める（先生画面の作り） */
function toast(m){_ktToast_(m,false);}
function toastH(m){_ktToast_(m,true);}
