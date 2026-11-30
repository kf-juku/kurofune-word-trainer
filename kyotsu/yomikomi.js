/* 読み込み中の表示（全部の画面で1つ）＝回る小さい印＋「〇〇を読み込み中…」。2026-12-01 共通部品化 3-c。
   形の決まり＝UI標準 §22-B（2026-09-14 先生画面の .rp-load／.rp-spin）をそのまま全部の画面に。通信を足したら、その場でこれを出す（KWT_先生画面.md【2026-09-14・地雷】）。
   使い方：ktLoadHtml_('教材を読み込み中…') が HTML の字を返す。画面全体を止める待ち（先生画面の showLoading・生徒アプリの showPracticeLoading_／bigWait_）は別の部品。
   生徒アプリで待つ画面には TIPS も出す＝ktLoadHtml_(字, {tip:true})（waitTipHtml_ がある画面だけ）。
   ページから切り離した中（shadow DOM＝ぐるぐるの一覧）では {css:true}＝見た目の決まりを一緒に入れる。TIPS の見た目は中に届かないので出さない（切り離した作りをやめるときに入れる＝共通部品化の番号8）。
   ★直すのはこのファイルだけ。直したら KWT 直下で python3 ジョブス用/道具/共通部品化/gyo_kumikomu.py kumikomu（印 KT-YK）。 */
var KT_LOAD_CSS_='.kt-load{display:inline-flex;align-items:center;gap:6px;color:var(--text-muted,var(--sub,#6b717c));font-size:12px;font-weight:700;line-height:1.4}'
   +'.kt-spin{display:inline-block;flex:none;width:12px;height:12px;border:2px solid var(--border-strong,var(--line,#cbd0d8));border-top-color:var(--text,var(--ink,#334155));border-radius:50%;animation:ktSpin .8s linear infinite}'
   +'.kt-load-box{padding:14px 0;text-align:center}.kt-load-box .wait-tip{margin-top:10px;text-align:left}'
   +'@keyframes ktSpin{to{transform:rotate(360deg)}}';
function ktLoadCss_(){try{if(document.getElementById('kt-load-css'))return;var s=document.createElement('style');s.id='kt-load-css';s.textContent=KT_LOAD_CSS_;
  (document.head||document.documentElement).appendChild(s);}catch(e){}}
function ktLoadHtml_(msg,o){ktLoadCss_();o=o||{};var h='<span class="kt-load"><span class="kt-spin"></span>'+String(msg||'読み込み中…')+'</span>';
  if(o.tip&&!o.css&&typeof waitTipHtml_==='function'){var t='';try{t=waitTipHtml_();}catch(e){}if(t)return '<div class="kt-load-box">'+h+t+'</div>';}
  if(o.css)return '<style>'+KT_LOAD_CSS_+'</style><div class="kt-load-box">'+h+'</div>';
  return o.box?'<div class="kt-load-box">'+h+'</div>':h;}
try{if(typeof window!=='undefined'){window.ktLoadHtml_=ktLoadHtml_;ktLoadCss_();}}catch(e){}
