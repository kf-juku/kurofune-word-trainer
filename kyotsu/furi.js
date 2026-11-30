/* ふりがなを付ける部品（全部の画面で1つ）。2026-12-01 共通部品化 番号11。
   rb(字, 読み)        ふりがなつきの字を HTML の文字列で返す（<ruby>字<rt class="uf">読み</rt></ruby>）。画面の文に書くとき。
   ktRubyEl_(字, 読み)  同じものを画面の部品（DOM）で返す。解く画面の部品の ktFuri（ボタンや見出しに自動でふりがなを付ける）が使う。
   読みの字の見た目（rt.uf）は、生徒アプリの CSS と解く画面の部品の ktFuri.css。ふりがなを出すか（小学生）は html の furi-on。
   ★直すのはこのファイルだけ。直したら KWT 直下で python3 ジョブス用/道具/共通部品化/gyo_kumikomu.py kumikomu（印 KT-FR）。 */
function rb(k,y){return '<ruby>'+k+'<rt class="uf">'+y+'</rt></ruby>';}
function ktRubyEl_(k,y){var e=document.createElement('ruby');e.appendChild(document.createTextNode(k));var t=document.createElement('rt');t.className='uf';t.textContent=y;e.appendChild(t);return e;}
try{if(typeof window!=='undefined'){window.rb=rb;window.ktRubyEl_=ktRubyEl_;}}catch(e){}
