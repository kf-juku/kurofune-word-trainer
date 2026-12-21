/* ふりがなを付ける部品（全部の画面で1つ）。2026-12-01 共通部品化 番号11。
   rb(字, 読み)        ふりがなつきの字を HTML の文字列で返す（<ruby>字<rt class="uf">読み</rt></ruby>）。画面の文に書くとき。
   ktRubyEl_(字, 読み)  同じものを画面の部品（DOM）で返す。解く画面の部品の ktFuri（ボタンや見出しに自動でふりがなを付ける）が使う。
   読みの字の見た目（rt.uf）は、生徒アプリの CSS と解く画面の部品の ktFuri.css。ふりがなを出すか（小学生）は html の furi-on。
   ★直すのはこのファイルだけ。直したら KWT 直下で python3 ジョブス用/道具/共通部品化/gyo_kumikomu.py kumikomu（印 KT-FR）。 */
/* 2026-12-22 00:52 川上さん「共通部品じゃないの？読み仮名って」：読み仮名の見た目もここ1か所（前は index.html の CSS と toku_app.js の2か所に別々に書いていて、index だけ灰色＝青いボタンで読めなかった）。字の色は親の字の色を少し薄く */
var KT_FURI_LOOK='font-size:.55em;font-weight:500;line-height:1;color:inherit;opacity:.8;user-select:none';
function rb(k,y){return '<ruby>'+k+'<rt class="uf">'+y+'</rt></ruby>';}
function ktRubyEl_(k,y){var e=document.createElement('ruby');e.appendChild(document.createTextNode(k));var t=document.createElement('rt');t.className='uf';t.textContent=y;e.appendChild(t);return e;}
try{if(typeof window!=='undefined'){window.rb=rb;window.ktRubyEl_=ktRubyEl_;}}catch(e){}
