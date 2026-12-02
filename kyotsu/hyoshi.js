/* kyotsu/hyoshi.js：ぐるぐるの表紙の例題（2026-12-02 番号9 9-2・川上さん 12:42「ア」の前に1つにした）。
   アプリの表紙（kyotsu/toku_app.js）と紙の表紙（guru/gg_paper.js の ggPaper.cover）の両方がこれを呼ぶ。直すのはここだけ → 道具 gyo_kumikomu.py（印 KT-HS）
   決まり＝ぐるぐる_作り方の決まり.md 入試パターン 10 と 11-26「表紙の例は1つ」：通常回は例1つ。入試パターン（cover が {A,B,C}）はその文字の例のうち、出どころ（年度と問題番号）がちがうときだけ2つ・同じなら1つ。
   例ごとに出どころの行（年度・問題番号・正答率。分からない＝「正答率 不明」・追検査＝「令和5 追検査」）と札（落とせない・差がつく）。
   例の図（2026-12-02 13:37 川上さん）：例に fig（図の SVG・表の HTML）があれば、文の下に出す（.gcf）。fig は道具の meta.js の下の「表紙の例の図」で作る。
   ktHsNY(c)＝入試パターンの形か ／ ktHsEx(c, 文字)＝例題の HTML（クラス gcx・gcn・gcq・gnys・gnyr・gnysl・gnyc。見た目はアプリと紙のそれぞれの CSS） */
const ktHsNY=c=>!!c&&typeof c==='object'&&!Array.isArray(c);
const ktHsF=e=>e&&e.fig?`<div class="gcf">${e.fig}</div>`:'';
const ktHsE=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function ktHsSrc(e){const S=Array.isArray(e&&e.src)?e.src:[];if(!S.length)return '';const t=e.tag==='落とせない'?'k':e.tag==='差がつく'?'s':'';
 return `<div class="gnys">`+S.map(x=>{x=x||{};const v=x.rate,ok=v!=null&&v!==''&&isFinite(+v);const y=String(x.y||'').replace(/追$/,' 追検査');return `<span class="gnyr"><b>${ktHsE([y,x.q].filter(Boolean).join(' '))}</b>　正答率 ${ok?(+v).toFixed(1)+'%':'不明'}</span>`;}).join('<span class="gnysl">／</span>')+(t?`<span class="gnyc ${t}">${e.tag}</span>`:'')+`</div>`;}
function ktHsEx(c,L){if(!ktHsNY(c)){const e=(c||[])[0];return e?`<div class="gcx"><span class="gcn">例</span><div class="gcq">${e.q}${ktHsF(e)}</div></div>`:'';}
 const A=(c[String(L||'A').charAt(0)]||[]).filter(Boolean),k=e=>(Array.isArray(e.src)?e.src:[]).map(x=>(x&&x.y)+'|'+(x&&x.q)).sort().join(',');
 const E=A.length>1&&k(A[1])&&k(A[1])!==k(A[0])?A.slice(0,2):A.slice(0,1);
 return E.map((e,i)=>`<div class="gcx gnyx"><span class="gcn">${E.length>1?'例'+(i+1):'例'}</span><div class="gcq">${e.q||''}${ktHsF(e)}</div>${ktHsSrc(e)}</div>`).join('');}
