/* 紙の土台：QR の絵・刷った日の印。正＝kyotsu/kami.js（印 KT-KM・2026-12-01 番号9 の 9-1）。入れ先＝teacher.html。
   ★直すのはこのファイルだけ。直したら KWT 直下で python3 ジョブス用/道具/共通部品化/gyo_kumikomu.py kumikomu。
   使い方：
   ktKami.qr(text,o) → QR の SVG（まわりの余白 q マスも SVG の中）。作れないとき（長すぎる）は o.ng を返す。
     o.q 余白のマス（ふつう 4）・o.cls class・o.w／o.h 幅と高さ（'28mm' や 64）・o.label 読み上げ用の字（aria-label）・o.soft＝true で crispEdges を付けない（練習プリントの小さい QR）・o.ng 作れないときの HTML
   ktKami.day() → 刷った日「12/1」（日本の時刻）
   ktKami.mods(text) → 0/1 の2次元配列（黒＝1）・作れないとき null */
(function(){
/* ---- QRコード（バイトモード・誤り訂正M・バージョン1〜10）2026-08-31 段4c ------------
   答えのページに刷るQRを teacher.html の中で作る（cdnjs から読まない＝印刷の直前に
   外部読み込みが走ると、図の待ちと重なって印刷が遅れる）。
   qrModules_(text) → 0/1 の2次元配列（黒=1）。作れないときは null。
   検証＝zxing で128件（実URL120＋長さの境目8）をデコードして完全一致。
   ※ OpenCV の QRCodeDetector は正しいQRでも読めないことがあるので合否の判定に使わない。 */
var QR_TOTAL_CW_=[26,44,70,100,134,172,196,242,292,346];             /* 版ごとの総コード語数 */
var QR_M_=[  /* 誤り訂正M：[1ブロックのECC語数, 群1のブロック数, 群1のデータ語数, 群2のブロック数, 群2のデータ語数] */
  [10,1,16,0,0],[16,1,28,0,0],[26,1,44,0,0],[18,2,32,0,0],[24,2,43,0,0],
  [16,4,27,0,0],[18,4,31,0,0],[22,2,38,2,39],[22,3,36,2,37],[26,4,43,1,44]];
var QR_ALIGN_=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
var QR_VER_INFO_={7:'000111110010010100',8:'001000010110111100',9:'001001101010011001',10:'001010010011010011'};
var QR_FMT_M_=['101010000010010','101000100100101','101111001111100','101101101001011',
               '100010111111001','100000011001110','100111110010111','100101010100000'];
var _qrExp=null,_qrLog=null;
function qrGf_(){
  if(_qrExp) return;
  _qrExp=new Array(512); _qrLog=new Array(256);
  var x=1;
  for(var i=0;i<255;i++){ _qrExp[i]=x; _qrLog[x]=i; x<<=1; if(x&0x100) x^=0x11d; }
  for(var j=255;j<512;j++) _qrExp[j]=_qrExp[j-255];
}
function qrMul_(a,b){ if(!a||!b) return 0; qrGf_(); return _qrExp[_qrLog[a]+_qrLog[b]]; }
function qrGenPoly_(n){
  qrGf_();
  var g=[1];
  for(var i=0;i<n;i++){
    var ng=new Array(g.length+1); for(var k=0;k<ng.length;k++) ng[k]=0;
    for(var j=0;j<g.length;j++){ ng[j]^=qrMul_(g[j],1); ng[j+1]^=qrMul_(g[j],_qrExp[i]); }
    g=ng;
  }
  return g;
}
function qrEcc_(data,n){
  var g=qrGenPoly_(n), res=data.slice(), i, j;
  for(i=0;i<n;i++) res.push(0);
  for(i=0;i<data.length;i++){
    var c=res[i]; if(!c) continue;
    for(j=0;j<g.length;j++) res[i+j]^=qrMul_(g[j],c);
  }
  return res.slice(data.length);
}
function qrBytes_(s){          /* 文字列 → UTF-8 のバイト列 */
  var out=[];
  for(var i=0;i<s.length;i++){
    var c=s.charCodeAt(i);
    if(c<0x80) out.push(c);
    else if(c<0x800){ out.push(0xc0|(c>>6)); out.push(0x80|(c&63)); }
    else { out.push(0xe0|(c>>12)); out.push(0x80|((c>>6)&63)); out.push(0x80|(c&63)); }
  }
  return out;
}
function qrModules_(text){
  var bytes=qrBytes_(text), ver=0, v;
  for(v=1;v<=10;v++){
    var sp=QR_M_[v-1], dc=sp[1]*sp[2]+sp[3]*sp[4], cb=(v<10)?8:16;
    if(4+cb+bytes.length*8<=dc*8){ ver=v; break; }
  }
  if(!ver) return null;                       /* 10版に入らない＝長すぎ。QRは作らない */
  var spec=QR_M_[ver-1], ecPer=spec[0], g1=spec[1], d1=spec[2], g2=spec[3], d2=spec[4];
  var dataCw=g1*d1+g2*d2, cntBits=(ver<10)?8:16, i, j, k, r, c;
  /* --- ビット列を組む --- */
  var bits=[];
  var push=function(val,len){ for(var q=len-1;q>=0;q--) bits.push((val>>q)&1); };
  push(4,4); push(bytes.length,cntBits);
  for(i=0;i<bytes.length;i++) push(bytes[i],8);
  var cap=dataCw*8;
  for(i=0;i<4 && bits.length<cap;i++) bits.push(0);      /* 終端 */
  while(bits.length%8) bits.push(0);
  var pads=[0xec,0x11], pi=0;
  while(bits.length<cap){ push(pads[pi%2],8); pi++; }
  var cw=[];
  for(i=0;i<bits.length;i+=8){ var byte=0; for(k=0;k<8;k++) byte=(byte<<1)|bits[i+k]; cw.push(byte); }
  /* --- ブロックに分けて誤り訂正語を作り、交互に並べる --- */
  var blocks=[],ecs=[],at=0;
  for(i=0;i<g1;i++){ var b1=cw.slice(at,at+d1); at+=d1; blocks.push(b1); ecs.push(qrEcc_(b1,ecPer)); }
  for(i=0;i<g2;i++){ var b2=cw.slice(at,at+d2); at+=d2; blocks.push(b2); ecs.push(qrEcc_(b2,ecPer)); }
  var out=[], maxD=Math.max(d1,d2);
  for(i=0;i<maxD;i++) for(j=0;j<blocks.length;j++) if(i<blocks[j].length) out.push(blocks[j][i]);
  for(i=0;i<ecPer;i++) for(j=0;j<ecs.length;j++) out.push(ecs[j][i]);
  /* --- 下地（機能パターン）を作る --- */
  var n=17+4*ver, m=[], fn=[];
  for(r=0;r<n;r++){ m.push(new Array(n)); fn.push(new Array(n)); for(c=0;c<n;c++){ m[r][c]=0; fn[r][c]=0; } }
  var setF=function(rr,cc,v2){ if(rr<0||cc<0||rr>=n||cc>=n) return; m[rr][cc]=v2; fn[rr][cc]=1; };
  var finder=function(r0,c0){
    for(var a=-1;a<=7;a++) for(var b=-1;b<=7;b++){
      var on=(a>=0&&a<=6&&(b===0||b===6))||(b>=0&&b<=6&&(a===0||a===6))||(a>=2&&a<=4&&b>=2&&b<=4);
      setF(r0+a,c0+b,on?1:0);
    }
  };
  finder(0,0); finder(0,n-7); finder(n-7,0);
  for(i=8;i<n-8;i++){ setF(6,i,(i%2===0)?1:0); setF(i,6,(i%2===0)?1:0); }
  var ac=QR_ALIGN_[ver-1];
  for(i=0;i<ac.length;i++) for(j=0;j<ac.length;j++){
    var ar=ac[i], acol=ac[j];
    if((ar<=7&&acol<=7)||(ar<=7&&acol>=n-8)||(ar>=n-8&&acol<=7)) continue;
    for(var dr=-2;dr<=2;dr++) for(var dc=-2;dc<=2;dc++) setF(ar+dr,acol+dc,(Math.max(Math.abs(dr),Math.abs(dc))!==1)?1:0);
  }
  setF(n-8,8,1);                                            /* 常に黒のマス */
  for(i=0;i<9;i++){ if(i!==6){ setF(8,i,0); setF(i,8,0); } } /* 形式情報の場所（6はタイミングなので触らない） */
  for(i=0;i<8;i++){ setF(8,n-1-i,0); setF(n-1-i,8,0); }
  if(ver>=7){
    var vi=QR_VER_INFO_[ver];
    for(i=0;i<18;i++){
      var vb=vi.charAt(17-i)==='1'?1:0;
      setF(Math.floor(i/3), n-11+(i%3), vb);
      setF(n-11+(i%3), Math.floor(i/3), vb);
    }
  }
  /* --- データを置く（右下からジグザグ・6列目のタイミングは飛ばす） --- */
  var idx=0, dir=-1; r=n-1;
  for(var col=n-1;col>0;col-=2){
    if(col===6) col--;
    while(true){
      for(var s2=0;s2<2;s2++){
        var cc2=col-s2;
        if(!fn[r][cc2]){
          var bit=0;
          if(idx<out.length*8) bit=(out[idx>>3]>>(7-(idx&7)))&1;
          m[r][cc2]=bit; idx++;
        }
      }
      r+=dir;
      if(r<0||r>=n){ r-=dir; dir=-dir; break; }
    }
  }
  /* --- マスクを8通り試して、いちばん減点の少ないものをえらぶ --- */
  var maskFn=[
    function(a,b){return (a+b)%2===0;}, function(a){return a%2===0;},
    function(a,b){return b%3===0;},     function(a,b){return (a+b)%3===0;},
    function(a,b){return (Math.floor(a/2)+Math.floor(b/3))%2===0;},
    function(a,b){return ((a*b)%2)+((a*b)%3)===0;},
    function(a,b){return (((a*b)%2)+((a*b)%3))%2===0;},
    function(a,b){return (((a+b)%2)+((a*b)%3))%2===0;}];
  var best=null,bestScore=Infinity;
  for(var mk=0;mk<8;mk++){
    var g4=[];
    for(r=0;r<n;r++){ g4.push(new Array(n)); for(c=0;c<n;c++) g4[r][c]=fn[r][c]?m[r][c]:(maskFn[mk](r,c)?(m[r][c]^1):m[r][c]); }
    var f=QR_FMT_M_[mk];
    for(i=0;i<15;i++){
      var fb=f.charAt(14-i)==='1'?1:0;                /* i=0 が下位ビット */
      if(i<6)      g4[i][8]=fb;                        /* 縦（左上の列8 → 左下の列8） */
      else if(i<8) g4[i+1][8]=fb;
      else         g4[n-15+i][8]=fb;
      if(i<8)      g4[8][n-1-i]=fb;                    /* 横（右上の行8 → 左上の行8） */
      else if(i<9) g4[8][7]=fb;
      else         g4[8][14-i]=fb;
    }
    g4[n-8][8]=1;
    var sc=qrPenalty_(g4,n);
    if(sc<bestScore){ bestScore=sc; best=g4; }
  }
  return best;
}
function qrPenalty_(g,n){
  var p=0,r,c,i,run,last;
  for(r=0;r<n;r++){ run=1; last=g[r][0]; for(c=1;c<n;c++){ if(g[r][c]===last) run++; else { if(run>=5)p+=3+(run-5); run=1; last=g[r][c]; } } if(run>=5)p+=3+(run-5); }
  for(c=0;c<n;c++){ run=1; last=g[0][c]; for(r=1;r<n;r++){ if(g[r][c]===last) run++; else { if(run>=5)p+=3+(run-5); run=1; last=g[r][c]; } } if(run>=5)p+=3+(run-5); }
  for(r=0;r<n-1;r++) for(c=0;c<n-1;c++){ var v=g[r][c]; if(v===g[r][c+1]&&v===g[r+1][c]&&v===g[r+1][c+1]) p+=3; }
  var pat1=[1,0,1,1,1,0,1,0,0,0,0], pat2=[0,0,0,0,1,0,1,1,1,0,1];
  var hit=function(arr){
    var k,o1=true,o2=true;
    for(k=0;k<11;k++){ if(arr[k]!==pat1[k]) o1=false; if(arr[k]!==pat2[k]) o2=false; }
    return o1||o2;
  };
  for(r=0;r<n;r++) for(c=0;c+11<=n;c++){ var a=[]; for(i=0;i<11;i++) a.push(g[r][c+i]); if(hit(a)) p+=40; }
  for(c=0;c<n;c++) for(r=0;r+11<=n;r++){ var b=[]; for(i=0;i<11;i++) b.push(g[r+i][c]); if(hit(b)) p+=40; }
  var dark=0; for(r=0;r<n;r++) for(c=0;c<n;c++) dark+=g[r][c];
  p+=Math.floor(Math.abs(dark*100/(n*n)-50)/5)*10;
  return p;
}
function esc_(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function qr(text,o){o=o||{};var m=null;try{m=qrModules_(String(text==null?'':text));}catch(e){m=null;}
  if(!m)return o.ng||'';
  var n=m.length,q=(o.q==null?4:o.q),s=n+q*2,d='',r,c;
  for(r=0;r<n;r++){c=0;while(c<n){if(!m[r][c]){c++;continue;}var st=c;while(c<n&&m[r][c])c++;d+='M'+(st+q)+' '+(r+q)+'h'+(c-st)+'v1h-'+(c-st)+'z';}}   /* 横に続く黒は1つの長方形 */
  return '<svg'+(o.cls?' class="'+o.cls+'"':'')+(o.w!=null?' width="'+o.w+'" height="'+(o.h!=null?o.h:o.w)+'"':'')+' viewBox="0 0 '+s+' '+s+'"'+(o.soft?'':' shape-rendering="crispEdges"')
    +(o.label!=null?' role="img" aria-label="'+esc_(o.label)+'"':'')+'><rect width="'+s+'" height="'+s+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>';}
/* 日本の今（getUTC* で読むと日本の壁時計）。紙の刷った日・レポートの今日・リアルタイムの紙の日付はここから（2026-12-02 番号9 9-3 ②。前は teacher の _rpJstNow・ここ・realtime の端末の時刻の3通り） */
function jst(){return new Date(Date.now()+9*3600*1000);}
function today(){var d=jst();return d.getUTCFullYear()+'-'+('0'+(d.getUTCMonth()+1)).slice(-2)+'-'+('0'+d.getUTCDate()).slice(-2);}
function day(){var d=jst();return (d.getUTCMonth()+1)+'/'+d.getUTCDate();}
window.ktKami={v:'20261202a',qr:qr,day:day,today:today,jst:jst,mods:qrModules_};
/* 図の字の白いふちどり（SVG の paint-order="stroke"）は、PDF にして pdf.js（生徒の端末のブラウザなど）で開くと黒い四角になる（川上さん 2026-12-30 17:28「文字が潰れてます。」。12-31 に、先生画面と同じ可変の Noto Sans JP で刷った PDF 7本で起きるのを確かめた。Chrome で見る・紙に刷る分には出ない）。
   刷る直前に、ふちどりをやめて「白い字を少しずつずらして下に重ねる」形へ替える。印刷の入口がどれでも通るよう beforeprint で1回だけ（替えた字は印が消えるので2回目は何もしない） */
function fuchi(root){var n=0;(root?[].slice.call(root.querySelectorAll('svg text')):[]).forEach(function(e){try{
  var c=getComputedStyle(e);if(!/stroke/.test(e.getAttribute('paint-order')||c.paintOrder||''))return;var w=parseFloat(c.strokeWidth)/2,col=c.stroke;if(!(w>0)||!col||col==='none')return;
  ['stroke','stroke-width','paint-order','stroke-linejoin'].forEach(function(k){e.removeAttribute(k);});e.style.stroke='none';e.style.paintOrder='normal';var t=e.getAttribute('transform')||'',fr=document.createDocumentFragment();
  [[w,14],[w/2,7]].forEach(function(r){for(var i=0;i<r[1];i++){var a=i*2*Math.PI/r[1],d=e.cloneNode(true);d.removeAttribute('id');d.setAttribute('aria-hidden','true');d.setAttribute('transform','translate('+(r[0]*Math.cos(a)).toFixed(2)+' '+(r[0]*Math.sin(a)).toFixed(2)+') '+t);
    [d].concat([].slice.call(d.querySelectorAll('*'))).forEach(function(x){x.style.fill=col;x.style.stroke='none';});fr.appendChild(d);}});
  e.parentNode.insertBefore(fr,e);n++;}catch(x){}});return n;}
try{if(window.ktKami)window.ktKami.fuchi=fuchi;window.addEventListener('beforeprint',function(){fuchi(document.getElementById('printArea'));});}catch(e){}
})();
