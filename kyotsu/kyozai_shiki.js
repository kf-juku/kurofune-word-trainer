/* ===== kyotsu/kyozai_shiki.js：教材の名前・No.・並べかえの札・紙の版の印・まとめテストの一覧（データと式）=====
   2026-11-30 共通部品化 段5 の 5-2。index.html（＝student.html）と teacher.html に同じ名前で別々に書いてあったものを1つにした。
   ★直すのはこのファイルだけ。直したら KWT 直下で python3 ジョブス用/道具/共通部品化/gyo_kumikomu.py kumikomu（印 KT-KS の間に入る）→ APP_VERSION と kwt-ver を上げる。
   ここに置くのは「画面を描かない式と表」だけ（DOM にさわらない・ほかの関数を呼ばない）。kwtGAS.gs に同じ数え方があるもの＝pnoOfPart_（No.）・eikenMtCodeOf_ と EIKEN_MT_（まとめテスト）・enrichTitles_（教材名）＝GAS は別に直す。 */
/* --- HTML に出す字のにげ（null・undefined は空の字） --- */
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
/* --- 教材名（本＝シリーズ・章）。サーバー（enrichTitles_）が付けた整形の項目を先に使い、無ければ題名から決める。画面は題名をじかに出さず、必ず mt〜 を通す（2026-07-23）。
       mtLabel は同じ名前を2回続けない（2026-11-26）。_mSeries：FD 中学地理の数字は学年／英検N級は「単元別」が付いていてもいなくても同じ本（2026-11-23）／中N数学・中N英語のぐるぐるは「中N数学 ぐるぐる」の本 --- */
function _mSeries(t){t=String(t||'');
  if(/中学理科【生命・地球】/.test(t)||(/理科/.test(t)&&/【生命・地球】/.test(t)))return {k:'sci',label:'メキメキ合格ノート 中学理科【生命・地球】'};
  if(/中学歴史/.test(t))return {k:'hist',label:'メキメキ合格ノート 中学歴史'};
  if(/語彙力アップ/.test(t))return {k:'goi',label:'語彙力アップ'};
  var _nh=t.match(/教科書英単語 New Horizon 中([123])/);if(_nh){var _g=_nh[1],_j=/（日→英）|\(日→英\)/.test(t);return {k:'nh'+_g+'eng_'+(_j?'j2e':'e2j'),label:'教科書英単語 New Horizon 中'+_g+'（'+(_j?'日→英':'英→日')+'）'};} /* 英→日/日→英でシリーズを分ける 2026-07-29 */
  var _fd=t.match(/^FD 中学地理 中([123])/);if(_fd){return {k:'fd_chiri_j'+_fd[1],label:'FD 中学地理 中'+_fd[1]};} /* FD 中学地理：数字は学年。中1の教材が何冊でも同じシリーズ 2026-08-14 */
  var _ek=t.match(/^英検([0-9])級 (?:単元別 )?(?=[\u2460-\u2473])/);if(_ek)return {k:'eiken'+_ek[1]+'_unit',label:'英検'+_ek[1]+'級'}; /* 2026-11-23 18時 川上さん「もう単元別じゃないから名前変えて」＝教材名は「英検5級 ①文法編」（単元別を外した）。前の名前「英検5級 単元別 ①文法編」も同じ本にまとめる（シートを直す前と後のどちらでも動く） */ /* 4級も同じ形 2026-10-02。5級のキーは eiken5_unit のまま */ /* ①文法編・②会話編を1つの本にまとめる 2026-09-19 */
  var _ws=t.match(/^((?:中[123]|小[1-6])(?:数学|算数))[ 　]+(\S+)[ 　]+(.+)$/);   /* 2026-12-08 17:30 川上さん「閉じてないね」＝小学生の本（小6算数 ぐるぐる）も1冊にまとめる。サーバーの _seriesOf_ と同じ形 */if(_ws)return {k:'ws_'+_ws[1]+'_'+_ws[2],label:_ws[1]+' '+_ws[2]}; var _ge=t.match(/^(中[123]英語)[ 　]+(ぐるぐる)[ 　]+(.+)$/);if(_ge)return {k:'ws_'+_ge[1]+'_'+_ge[2],label:_ge[1]+' '+_ge[2]}; /* 2026-11-03 ぐるぐる英語も数学と同じく「中1英語 ぐるぐる」で1冊（教材ごとの本の見出し）。サーバーの _seriesOf_ と student.html の _mSeries はまだ数学だけ */ /* 単元ワークシート（数学）：本「中2数学 1次関数」・章「②直線の式を求める」。サーバー _seriesOf_ と同じ 2026-10-17 */
  return null;
}
function _chapShort(t){t=String(t||'');var m=t.match(/[0-9０-９]+\s*章/);if(m){var i=t.indexOf(m[0]);if(i>=0)return t.slice(i).replace(/^\s+/,'');}var s=_mSeries(t);if(s&&/^fd_chiri_j/.test(s.k)){var _fp=t.match(/^FD 中学地理 中[123]\s*/);return (_fp?t.slice(_fp[0].length):t)||t;}if(s&&s.k==='goi')return t.replace(/^\s*語彙力アップ\s*/,'')||t;if(s&&/^eiken[0-9]_unit$/.test(s.k))return t.replace(/^\s*英検[0-9]級 (?:単元別 )?/,'')||t;if(s&&/^ws_/.test(s.k))return t.slice(s.label.length).replace(/^[ 　]+/,'')||t;if(s&&/^nh/.test(s.k)){var _mp=t.match(/^教科書英単語 New Horizon 中[123]\s*/);return (_mp?t.slice(_mp[0].length):t)||t;}return t;}
function _bookPrefix(t){t=String(t||'');var m=t.match(/[0-9０-９]+\s*章/);if(m){var i=t.indexOf(m[0]);if(i>0)return t.slice(0,i).replace(/\s+$/,'');}return '';}
function _chapNum(t){t=String(t||'');var m=t.match(/([0-9０-９]+)\s*章/);if(!m)return 99999;var n=m[1].replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xFEE0);});return parseInt(n,10);}
function mtShort(m){return !m?'':(m.short||_chapShort(m.title||'')||m.title||'');}
function mtBook(m){return !m?'':(m.book||_bookPrefix(m.title||'')||m.title||'');}
function mtSeriesKey(m){if(!m)return '';if(m.series_key!=null&&m.series_key!=='')return m.series_key;var s=_mSeries(m.title||'');return s?s.k:'';}
function mtSeriesLabel(m){if(!m)return '';if(m.series_label)return m.series_label;var s=_mSeries(m.title||'');return s?s.label:mtBook(m);}
function mtChapNo(m){return !m?99999:(m.chap_no!=null?m.chap_no:_chapNum(m.title||''));}
function mtLabel(m){if(!m)return '';if(!mtSeriesKey(m))return mtBook(m);var L=mtSeriesLabel(m),S=mtShort(m);return (L===S||!S)?L:(!L?S:L+' '+S);}
function mtShortMt(o){return !o?'':(o.material_short||_chapShort(o.material_title||'')||o.material_title||'');}
function mtBookMt(o){return !o?'':(o.material_book||_bookPrefix(o.material_title||'')||o.material_title||'');}
function mtSeriesKeyMt(o){if(!o)return '';if(o.series_key!=null&&o.series_key!=='')return o.series_key;var s=_mSeries(o.material_title||'');return s?s.k:'';}
function mtSeriesLabelMt(o){if(!o)return '';if(o.series_label)return o.series_label;var s=_mSeries(o.material_title||'');return s?s.label:mtBookMt(o);}
function mtLabelMt(o){if(!o)return '';return mtSeriesKeyMt(o)?(mtSeriesLabelMt(o)+' '+mtShortMt(o)):mtBookMt(o);}
/* --- No.（パートの番号）。2026-12-10 川上さん 16:25「推奨で」：番号はサーバー（kwtGAS.gs pnoMap_）の1か所で数え、パートの行に pno（番号）・pno_s（'' か '入試'）を付けて返す。
       _pnoReg_ が教材ごとに part_order→「No.〇」の表を作り、_pnoOf_ が引く。A-1 と A-2 が同じ番号・級ごとの通し番号もサーバーが数える。決まりの正本＝KWT_共通の決まり.md「2026-12-10 全部の教材に広げる」
       2026-12-11 00:5x：本番の material_parts で 92 教材 1,753 パートすべてに pno があり、前の数え方（_NO_MATS_・_PNO_BASE_）の 11 教材 722 パートと全部同じ番号なのを確かめて、前の数え方を消した。
       pno の無い返事（古い形の返事）が来たときは、表を書きかえない（前に読んだ番号を残す） --- */
var _PNO_MAP_={};
function _pnoReg_(mid,parts){mid=String(mid||'');if(!parts||!parts.length)return;
  if(!parts.some(function(p){return p&&p.pno!=null&&p.pno!=='';}))return;
  var mm={};parts.forEach(function(p){var o=Number(p&&p.part_order)||0;if(o>0&&p.pno!=null&&p.pno!=='')mm[o]=(p.pno_s?p.pno_s+' ':'')+'No.'+p.pno;});_PNO_MAP_[mid]=mm;}
function _pnoOf_(mid,ord){var sm=_PNO_MAP_[String(mid||'')]||{};return sm[Number(ord)]||'';}
/* パート名の頭に No. を付ける（先生画面・リアルタイムで1つ。2026-12-02 番号10）。no＝サーバーが付けた No.（rt_print の part_no）。無ければ No. の表（_pnoOf_） */
function _pnoT_(mid,ord,title,no){ no=no||_pnoOf_(mid,ord); return (no?no+' ':'')+String(title||''); }
/* --- 1周目の並べ方（アプリと紙で同じ）・並べかえの札（2026-11-12）。種＝問題の id。札＝qdata.tokens、無ければ素材の tokens、無ければ素材の en を語に分けたもの。使わない札＝qdata.extra。
       枠の外の動かない語＝qdata.pre・qdata.post。_sentTok_：T-shirt・P.E.・don't は1語（文のビルドと検査.py と同じ正規表現） --- */
function _ppHash_(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function _ppShuf_(arr,seed){var a=arr.slice(),h=_ppHash_(seed);for(var i=a.length-1;i>0;i--){h=Math.imul(h^(h>>>15),2246822507)>>>0;var j=h%(i+1);var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function _sentTok_(t){return String(t==null?'':t).match(/P\.E\.|[ap]\.m\.|[0-9]+(?:[:.,][0-9]+)*(?:st|nd|rd|th)?|[A-Za-z]+(?:[-'][A-Za-z]+)*|[.,?!]/g)||[];}
function _sentJoin_(a){return (a||[]).join(' ').replace(/\s+([.,?!])/g,'$1');}
function _roSpec_(q,pl){q=q||{};pl=pl||{};
  var toks=(q.tokens&&q.tokens.length)?q.tokens.slice():((pl.tokens&&pl.tokens.length)?pl.tokens.slice():_sentTok_(pl.en));
  var extra=(q.extra&&q.extra.length)?q.extra.slice():[];
  var pre=String(q.pre||'').trim(),post=String(q.post||'').trim();
  if(!pre&&!post&&q.tokens&&q.tokens.length&&pl.en){var ft=_sentTok_(pl.en),fq=_sentTok_(q.tokens.join(' ')),fn=fq.length;
    if(ft.length>fn&&ft.slice(0,fn).join(' ').toLowerCase()===fq.join(' ').toLowerCase())post=_sentJoin_(ft.slice(fn));}
  return {toks:toks,extra:extra,pre:pre,post:post};}
/* 紙の並べかえで、はじめから決まっている語（枠の外の pre・post。例 cook?）を、語群の横に枠なしで出す（2026-12-23 18:59 川上さん「cookが問題の方にも、元から書いてあるべき…選択肢だけだと文が完成しなくて分かりづらい。こういうのすべて直して」）。
   前は書く線の端にしか無かった。文の終わりの記号だけ（. ? !）のときは出さない（書く線の端に今までどおり）。c＝語群の1語と同じ class（字の大きさをそろえる） */
function ktNaraFx_(t,c){t=String(t==null?'':t).trim();return /[A-Za-z0-9]/.test(t)?'<span class="nr-fx'+(c?' '+c:'')+'" style="border-color:transparent;padding-left:0;padding-right:0">'+esc(t)+'</span>':'';}
function _roBank_(sp,id){var a=sp.toks.concat(sp.extra),t=sp.toks.join('\u0001');function same(b){var c=[],u=sp.extra.slice();b.forEach(function(x){var i=u.indexOf(x);if(i>=0&&sp.toks.indexOf(x)<0)u.splice(i,1);else c.push(x);});return c.join('\u0001')===t||b.join('\u0001')===a.join('\u0001');}var b=_ppShuf_(a,id);for(var k=1;k<=40&&sp.toks.length>1&&same(b);k++)b=_ppShuf_(a,String(id)+'#'+k);return b;}
/* --- 英検タブのまとめテスト：一覧（after＝どのパートのあとに出すか・diag＝スタート診断テスト）と、紙の版の印（2026-11-24。json の items の問題文・小問の文・選択肢・正解から5字。放送の音の名前だけの直しでは変わらない） --- */
var _EKMT_=[{"id":"mt-eiken3-bunpo-1","mid":"mat-eiken3-bunpo","title":"まとめテスト①（第1〜5回）","vers":["A1","A2"],"after":"part-eiken3-bunpo-rv-2-a2"},{"id":"mt-eiken3-bunpo-2","mid":"mat-eiken3-bunpo","title":"まとめテスト②（第6〜8回）","vers":["A1","A2"],"after":"part-eiken3-bunpo-rv-3-a2"},{"id":"mt-eiken3-dokkai-1","mid":"mat-eiken3-dokkai","title":"まとめテスト①（第19〜23回）","vers":["A1","A2"],"after":"part-eiken3-dokkai-23-12-a2"},{"id":"mt-eiken3-kaiwa-1","mid":"mat-eiken3-kaiwa","title":"まとめテスト①（第14〜18回）","vers":["A1","A2"],"after":"part-eiken3-kaiwa-rv-5-a2"},{"id":"mt-eiken3-writing-1","mid":"mat-eiken3-writing","title":"まとめテスト（第9〜13回）","vers":["A1","A2"],"after":"part-eiken3-writing-13-1"},{"id":"mt-eiken4-bunpo-1","mid":"mat-eiken4-bunpo","title":"まとめテスト①（第1〜5回）","vers":["A1","A2"],"after":"part-eiken4-bunpo-rv-2-a2"},{"id":"mt-eiken4-bunpo-2","mid":"mat-eiken4-bunpo","title":"まとめテスト②（第6〜8回）","vers":["A1","A2"],"after":"part-eiken4-bunpo-rv-3-a2"},{"id":"mt-eiken4-bunpo-3","mid":"mat-eiken4-bunpo","title":"まとめテスト③（第9〜11回）","vers":["A1","A2"],"after":"part-eiken4-bunpo-rv-4-a2"},{"id":"mt-eiken4-dokkai-1","mid":"mat-eiken4-dokkai","title":"まとめテスト①（第17〜21回）","vers":["A1","A2"],"after":"part-eiken4-dokkai-21-13-a2"},{"id":"mt-eiken4-kaiwa-1","mid":"mat-eiken4-kaiwa","title":"まとめテスト①（第12〜16回）","vers":["A1","A2"],"after":"part-eiken4-kaiwa-16-4-a2"},{"id":"mt-eiken5-bunpo-1","mid":"mat-eiken5-unit-01","title":"まとめテスト①（第1〜4回）","vers":["A1","A2"],"after":"part-eiken5-g2-rv-2-a2"},{"id":"mt-eiken5-bunpo-2","mid":"mat-eiken5-unit-01","title":"まとめテスト②（第5〜9回）","vers":["A1","A2"],"after":"part-eiken5-g2-rv-4-a2"},{"id":"mt-eiken5-kaiwa-1","mid":"mat-eiken5-scene","title":"まとめテスト①（第10〜14回）","vers":["A1","A2"],"after":"part-eiken5-g2-rv-7-a2"},{"id":"mt-kakehashi-1","mid":"mat-eiken5-kakehashi","title":"まとめテスト①（第0〜4回）","vers":["A1","A2"],"after":"part-eiken5-kh-rv-5-a2"},{"id":"mt-kakehashi-2","mid":"mat-eiken5-kakehashi","title":"まとめテスト②（第5〜8回）","vers":["A1","A2"],"after":"part-eiken5-kh-rv-8-a2"},{"id":"mt-kakehashi-3","mid":"mat-eiken5-kakehashi","title":"まとめテスト③（第9〜12回）","vers":["A1","A2"],"after":"part-eiken5-kh-rv-4-a2"},{"id":"mt-sd-eng-1","mid":"mat-sd-eng","title":"まとめテスト①（①〜⑧）","vers":["A1","A2"],"after":"part-sd-eng-08-a2"},{"id":"mt-sd-eng-2","mid":"mat-sd-eng","title":"まとめテスト②（⑨〜⑯）","vers":["A1","A2"],"after":"part-sd-eng-16-a2"},{"id":"mt-sd-eng-diag","mid":"mat-sd-eng","title":"スタート診断テスト","vers":["A1"],"after":"","diag":true},{"id":"mt-eiken5-bunpo-diag","min":30,"mid":"mat-eiken5-unit-01","title":"診断テスト","vers":["A1"],"after":"","diag":true},{"id":"mt-eiken4-bunpo-diag","min":30,"mid":"mat-eiken4-bunpo","title":"診断テスト","vers":["A1"],"after":"","diag":true},{"id":"mt-eiken3-bunpo-diag","min":30,"n":50,"mid":"mat-eiken3-bunpo","title":"診断テスト","vers":["A1"],"after":"","diag":true},{"id":"mt-ny-eng-1","mid":"mat-ny-eng","title":"まとめテスト①（No.1〜5）","vers":["A1","A2"],"after":"tg-ny-eng-05"},{"id":"mt-ny-eng-2","mid":"mat-ny-eng","title":"まとめテスト②（No.6〜10）","vers":["A1","A2"],"after":"tg-ny-eng-10"},{"id":"mt-ny-eng-3","mid":"mat-ny-eng","title":"まとめテスト③（No.11〜15）","vers":["A1","A2"],"after":"tg-ny-eng-15"},{"id":"mt-ny-eng-4","mid":"mat-ny-eng","title":"まとめテスト④（No.16〜20）","vers":["A1","A2"],"after":"tg-ny-eng-20"},{"id":"mt-ny-eng-5","mid":"mat-ny-eng","title":"まとめテスト⑤（No.21〜25）","vers":["A1","A2"],"after":"tg-ny-eng-25"},{"id":"mt-ny-eng-6","mid":"mat-ny-eng","title":"まとめテスト⑥（No.26〜30）","vers":["A1","A2"],"after":"tg-ny-eng-31"},{"id":"mt-ny-eng-all","mid":"mat-ny-eng","title":"全体テスト（No.1〜30）","vers":["A1","A2"],"after":"tg-ny-eng-31"},{"id":"mt-sd-eng-101","mid":"mat-sd-eng","title":"まとめテスト①（No.1〜5）","vers":["A1","A2"],"after":"tg-sd-eng-05","n":20},{"id":"mt-sd-eng-102","mid":"mat-sd-eng","title":"まとめテスト②（No.6〜10）","vers":["A1","A2"],"after":"tg-sd-eng-10","n":20},{"id":"mt-sd-eng-103","mid":"mat-sd-eng","title":"まとめテスト③（No.11〜15）","vers":["A1","A2"],"after":"tg-sd-eng-15","n":20},{"id":"mt-sd-eng-104","mid":"mat-sd-eng","title":"まとめテスト④（No.16〜20）","vers":["A1","A2"],"after":"tg-sd-eng-20","n":20},{"id":"mt-sd-eng-105","mid":"mat-sd-eng","title":"まとめテスト⑤（No.21〜25）","vers":["A1","A2"],"after":"tg-sd-eng-25","n":20},{"id":"mt-sd-eng-106","mid":"mat-sd-eng","title":"まとめテスト⑥（No.26〜30）","vers":["A1","A2"],"after":"tg-sd-eng-30","n":20},{"id":"mt-sd-eng-107","mid":"mat-sd-eng","title":"まとめテスト⑦（No.31〜35）","vers":["A1","A2"],"after":"tg-sd-eng-36","n":20},{"id":"mt-sd-eng-108","mid":"mat-sd-eng","title":"全体テスト（No.1〜35）","vers":["A1","A2"],"after":"tg-sd-eng-36","n":40}];
/* 2026-12-24 川上さん 09:59：診断テストの中身を直した（5級は14問と並べかえ、3級は入れかえと10問減）。直す前に受けた子の結果は、受けたときの問題で見せる＝前の json を残し、採点した時刻（state.at）で選ぶ。中身を直したら、ここに1行足す（[この時刻より前の記録は, 前の json, 前の問題の数]） */
var KT_EKMAE_={"mt-eiken5-bunpo-diag-A1":["2026/12/24 10:30","mt-eiken5-bunpo-diag-A1_mae1224",60],"mt-eiken3-bunpo-diag-A1":["2026/12/24 10:30","mt-eiken3-bunpo-diag-A1_mae1224",60]};
function ktEkMae_(rid,at){var m=KT_EKMAE_[rid];if(!m||!at)return null;var f=function(s){var a=String(s).match(/\d+/g)||[],t=0;for(var i=0;i<5;i++)t=t*100+(Number(a[i])||0);return a.length>=5?t:0;},x=f(at);return (x&&x<f(m[0]))?{f:m[1],n:m[2]}:null;}
/* 2026-12-21 スタートダッシュ（単語タブ）のまとめテスト①〜⑦（mt-sd-eng-101〜107）と全体テスト（mt-sd-eng-108）＝GQ6。文法編の mt-sd-eng-1・2 と数字を分けた（単語教材_アプリと紙の決まり.md §5・§12） */
/* --- 紙の番号（QR の番号）の式（2026-12-02 番号9 9-3 ②）。英検まとめテスト（GQ）・ぐるぐるの章まとめ（G?）・ぐるぐるの通常回・ワークシート（W）で同じハッシュを4か所に書いていた＝ここ1つ。
   kwtGAS.gs にも同じ式がある（サーバーは別の場所で動くので写しが要る）＝道具で照らす。頭の字と桁の数は紙ごとに呼ぶ側で決める */
function ktKamiH_(s){s=String(s==null?'':s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h+(h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24))>>>0;}return h;}
function ktKamiNo_(h,n){var t=String(Math.floor(h/9)%Math.pow(10,n));while(t.length<n)t='0'+t;return t;}
/* 2026-12-20 高校入試英単語300 のまとめテスト・全体テスト（mt-ny-eng-*）＝GQ7（川上さん 12-20 S ア・T・V ア＝単語教材_アプリと紙の決まり.md §5） */
function _ekMtCodeOf_(s){s=String(s||'');var m=/^mt-(kakehashi|sd-eng|ny-eng|eiken([345]))-/.exec(s);if(!m)return '';return 'GQ'+(m[1]==='kakehashi'?'0':m[1]==='sd-eng'?'6':m[1]==='ny-eng'?'7':m[2])+'-'+ktKamiNo_(ktKamiH_(s),5);}
/* 紙の版の印は、ぐるぐる（guru/gg_load.js の ggVer だったもの）と英検まとめテスト（_ekMtVer_ だったもの）で同じ式だった＝ここ1つにした（2026-12-02 番号9 9-3 ②）。ぐるぐるの紙（teacher の _ggprVer_・生徒アプリの shGgVerChk_）も英検の紙もこれを呼ぶ */
function ktKamiVerN_(t){return String(t==null?'':t).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<table class="tb[^"]*"[\s\S]*?<\/table>/g,'').replace(/⟦[^⟧]*⟧/g,'').replace(/<[^>]+>/g,'').replace(/\s+/g,'');}
/* 2026-12-04 21:17 川上さん（質問AP ア）：紙の版の印は採点に関わるものだけで作る＝問題の数・小問の数・選択肢の数・正解の位置。問題文・選択肢の字・解説を直しても、正解の位置が同じなら同じ印（刷り直しにならない）。
   ktKamiVerTx_＝12-04 20:5x〜の式（字も数える・図の表を外す）／ktKamiVerOld_＝12-04 までの式。どちらも、もう刷った紙を読む側で照らすためだけに残す */
function ktKamiVer_(items){var s='';(items||[]).forEach(function(it){var L=(it&&it.ren&&Array.isArray(it.steps))?[it].concat(it.steps):[it];s+='#'+L.length;L.forEach(function(x){if(!x)return;s+='|'+(Array.isArray(x.c)?x.c.length:0)+'~'+(x.a==null?'':JSON.stringify(x.a))+(x.a0==null?'':'~n');});});
  var h=2166136261>>>0;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return ('0000'+h.toString(36)).slice(-5);}
/* 2026-12-23 11:57 川上さん「古い紙使ってる子は、紙違う、できないよ、先生に言ってねって出るようになる？」：選択肢の記号を並べかえた問題には a0（並べかえる前の正解の番号）が付く。
   a0 のある問題は印に「n」を足す＝正解の番号がたまたま同じでも、並べかえる前の紙とちがう印になる。ktKamiMae_＝並べかえる前に刷った紙の印（3つの式ぶん）。a0 が1つも無ければ空 */
function ktKamiMae_(items){var has=0,J;try{J=JSON.parse(JSON.stringify(items||[]));}catch(e){return [];}J.forEach(function(it){[it].concat((it&&it.steps)||[]).forEach(function(x){if(x&&x.a0!=null){x.a=x.a0;delete x.a0;has=1;}});});return has?[ktKamiVer_(J),ktKamiVerTx_(J),ktKamiVerOld_(J)]:[];}
function ktKamiVerTx_(items){var s='';(items||[]).forEach(function(it){var L=(it&&it.ren&&Array.isArray(it.steps))?[it].concat(it.steps):[it];L.forEach(function(x){if(!x)return;s+='|'+ktKamiVerN_(x.q)+'~'+ktKamiVerN_(x.s)+'~'+(Array.isArray(x.c)?x.c.map(ktKamiVerN_).join('^'):'')+'~'+(x.a==null?'':JSON.stringify(x.a));});});
  var h=2166136261>>>0;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return ('0000'+h.toString(36)).slice(-5);}
/* 2026-12-04 紙の版の印の根っこ（川上さん 19:46・質問AN ア）：ktKamiVerN_ で図の表（TB・TBA の <table class="tb…">）も外す＝図を描く前のデータでも描いた後のデータでも同じ印になる（前は刷る側＝描いた後、読む側＝描く前で、表のある回だけちがった）。
   ktKamiVerOld_＝前の式（表を外さない）。12-04 までに刷った紙を読む側で照らすためだけに残す */
function ktKamiVerOldN_(t){return String(t==null?'':t).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/⟦[^⟧]*⟧/g,'').replace(/<[^>]+>/g,'').replace(/\s+/g,'');}
function ktKamiVerOld_(items){var s='';(items||[]).forEach(function(it){var L=(it&&it.ren&&Array.isArray(it.steps))?[it].concat(it.steps):[it];L.forEach(function(x){if(!x)return;s+='|'+ktKamiVerOldN_(x.q)+'~'+ktKamiVerOldN_(x.s)+'~'+(Array.isArray(x.c)?x.c.map(ktKamiVerN_).join('^'):'')+'~'+(x.a==null?'':JSON.stringify(x.a));});});
  var h=2166136261>>>0;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return ('0000'+h.toString(36)).slice(-5);}
/* --- 問題データの読み方（2026-11-30 段5 の 5-5・質問AR ア）。チェック／仕上げプリント（_pq〜）と練習／書き込みプリント（_pp〜）が同じ決め方で読む。見た目は紙ごとに別＝ここは「どの字を選択肢・答えとして読むか」だけ。
       q＝qdata、pl＝素材の payload、w＝問題の行（無ければ null）
       ktLisChs_＝聞き取り（意味を選ぶ）の選択肢。先頭が正解／ktDfChs_・ktDfIsWord_＝会話の空所の選択肢と「全部1語か」（1語なら紙では書かせる）
       ktRdChs_・ktRdChoTxt_＝読解の選択肢。英検と同じ形の質問（kind が rq）は英語だけを出す --- */
function ktLisChs_(q,w){q=q||{};return (q.choices_ja&&q.choices_ja.length)?q.choices_ja:((w&&w.choices_ja&&w.choices_ja.length)?w.choices_ja:null);}
/* 素材の選択肢（payload.choices）を読むのはここだけ。文字だけの選択肢も {en:文字} にそろえて返す（2026-12-02 9-3 ③。前は生徒アプリ・先生画面・リアルタイムの十数か所が pl.choices をじかに読んでいた） */
/* 選択肢1つを読む形にそろえる：中身のある物はそのまま・文字だけなら {en:文字,ja:''}（2026-12-02 9-3 ③） */
function ktChoObj_(c){return (c&&typeof c==='object')?c:{en:String(c==null?'':c),ja:''};}
function ktPlChs_(pl){return ((pl&&pl.choices)||[]).map(ktChoObj_);}
/* 会話の聞き取り（英検 第1部型・会話2行以上）で、選択肢の返事をするのはだれか＝最後の文を言った人でないほうの人。1行だけ・分からないときは空。
   画面（index.html の renderLX_）と紙（teacher.html の _pqLxTalk_）が同じ決め方で「最後の文」と「◯◯の返事」を出す（2026-12-24 川上さん「最後の文がどれなのか、選択肢がその返事になってることが分かりづらい」） */
function ktRepWho_(lines){var L=lines||[],n=L.length;if(n<2)return '';var z=String((L[n-1]||{}).sp||'').trim();for(var i=n-2;i>=0;i--){var p=String((L[i]||{}).sp||'').trim();if(p&&p!==z)return p;}return '';}
function ktDfChs_(pl){return ktPlChs_(pl).map(function(c){return String(c.en||'');});}
function ktDfIsWord_(pl){var chs=ktDfChs_(pl);if(chs.length<2)return false;for(var i=0;i<chs.length;i++){if(/\s/.test(chs[i].trim()))return false;}return true;}
/* 読解の選択肢（qdata.choices。無ければ行の choices）。2026-12-02 9-3 ③：文字だけの選択肢を前は {ja:文字} にしていた（先生画面）・生徒アプリは {en:文字}＝読み方が2通りだった。
   本番の文字だけの選択肢は 3級ライティング編の rc の14問（日本語）で、生徒アプリは en に入れて出し、先生画面の紙は ktRdChoTxt_（en が無ければ ja）で出す＝どちらにしても同じ字＝生徒アプリの形（ktChoObj_）にそろえた */
function ktRdChs_(q,w){var a=(q&&q.choices&&q.choices.length)?q.choices:((w&&w.choices)||[]);return a.map(ktChoObj_);}
function ktRdChoTxt_(rq,c){return rq?String(c.en||''):String(c.en||c.ja||'');}
/* ktAltList_＝別解（qdata.alt）。字なら | で分け、前後の空白を取る。紙ごとの言い方（も可・も正解）は紙の側 */
function ktAltList_(q){var a=q&&q.alt;if(!a)return [];var l=(typeof a==='string')?String(a).split('|'):(a.slice?a.slice():[]);return l.map(function(x){return String(x==null?'':x).trim();}).filter(function(x){return !!x;});}
/* 紙の「自分で書いた文」（質問AT ア・2026-11-30）。アプリは qdata.me の行をオレンジで見せる。紙に色は無い＝その行を太い字にし、質問と解説の「オレンジ」を「太い字」と読みかえる（下線は James の質問の「下線①②」に使っているので使わない）。
   ktMeLines_＝qdata.me の行の番号（無ければ空）／ktKamiMe_＝me のある問題の文だけ読みかえる */
function ktMeLines_(q){var m=q&&q.me;if(m==null)return [];var l=(m.slice?m.slice():[m]).map(function(x){return parseInt(x,10);}).filter(function(x){return x===x;});return l;}
function ktKamiMe_(q,s){s=String(s==null?'':s);return ktMeLines_(q).length?s.replace(/オレンジ/g,'太い字'):s;}

/* --- 回の名前（2026-12-08 川上さん 14:00「A教室 A宿題／B教室 B宿題／C教室 C宿題 で統一」14:19「すべて統一」）。
       データの中の印（A1・A2・B1・B2・C1・C2）・行の id・紙の QR は変えない＝見せる名前だけ。-1＝教室・-2＝宿題。
       名前を作るのはここだけ（gg_shell・gg_paper・gg_paper_en・toku_app・index・teacher・realtime がこれを呼ぶ）。kwtGAS.gs の kaiNaG_ が同じ表を持つ（サーバーは別に動くため）
       kaiNa＝印→名前（知らない印はそのまま）／kaiTx＝字の中の古い形「A-1」を新しい名前に（シートの古い字・前に作った「やること」用）
       kaiStrip＝題の終わりの回の名前（古い形も新しい形も）を外す／kaiKeyOf＝題の終わりの回の名前から印（A1 など）を読む（無ければ空の字） --- */
/* --- 学年の順（2026-12-08 17:30 川上さん「順番が学年順になってない」）：小1〜小6＝1〜6・中1〜中3＝11〜13・高1〜高3＝21〜23・読めない字＝99。
       teacher.html だけにあった gradeRank をここへ移した（生徒アプリのぐるぐるの一覧も使う）。字の大小で並べると「中」＜「小」で中学が先になるので、学年で並べるときはこれを使う --- */
function gradeRank(g){var m=String(g||'').match(/^(小|中|高)\s*(\d)/);if(!m)return 99;var base={'小':0,'中':10,'高':20}[m[1]];return base+parseInt(m[2],10);}
var KAI_NA_={A1:'A教室',A2:'A宿題',B1:'B教室',B2:'B宿題',C1:'C教室',C2:'C宿題'};
function kaiNa(r){r=String(r==null?'':r);return KAI_NA_[r]||r;}
function kaiTx(s){return String(s==null?'':s).replace(/(^|[^A-Za-z0-9])([ABC])-([12])(?![0-9A-Za-z])/g,function(m,p,l,n){return p+l+(n==='1'?'教室':'宿題');});}
function kaiStrip(s){return String(s==null?'':s).replace(/\s*(?:[ABC]-?[12]|[ABC](?:教室|宿題))\s*$/,'');}
function kaiKeyOf(s){var m=String(s==null?'':s).match(/([ABC])(?:-?([12])|(教室|宿題))\s*$/);return m?m[1]+(m[2]||(m[3]==='教室'?'1':'2')):'';}
/* 2026-12-22 22:20 川上さん「読みのアクセント太字」：単語の読みの、いちばん強く読む所を太字で出す（全部の単語教材・紙とアプリで同じ）。it.ya＝読みの強い所を * ではさんだ形（例 インフォ*メイ*ション）。1拍の語（price など）は ya が無い＝太字なし */
function ktYomiB(it){var e=function(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');};if(!it)return '';return it.ya?e(it.ya).replace(/\*([^*]+)\*/g,'<b>$1</b>'):e(it.yomi);}
/* 2026-12-23 熟語の単語（be glad that ～・be interested in など）を例文の中で太字にするときの探す字：頭の be と終わりの「～」「～ing」を外す（例文では I'm・became に変わるため）。単語のアプリ（tango_app.js）と単語の紙（teacher.html）で同じ */
function ktTgKey(en){return String(en==null?'':en).replace(/^be (?=\S+ )/,'').replace(/ ～(ing)?$/,'');}
