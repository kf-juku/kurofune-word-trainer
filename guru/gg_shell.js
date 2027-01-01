/* gg_shell.js：ぐるぐる（数学）の外側の画面＝左の一覧（単元の本・パート・回・入試パターン・章まとめテスト・絞り込み）と、回を選んだら ggMount で開く所。
   ★2026-11-29 共通部品化 順6 から：このファイル（guru\gg_shell.js）を手で直す正にした。honban\gg_shell_src.js と gg_shell_build.py は使わない・直さない（11-29 に、元に今の CSS を入れたものとこのファイルが1字同じだったのを確かめてある）。直したら GG_LIB_V（index・student・teacher）を上げる。
   （11-28 までの作り方：tools\gg_shell_build.py が tools\gg_shell_src.js とモックの shell2.html の CSS から作る）
   2026-11-02 本番係。元＝モック /tmp/claude-0/g/v2/shell2.html の外側。モックだけのもの（モックの送り・Artifact の db（確かめる画面の OK・直して・メモ）・演出の写し DFX・紙）は入れていない。確かめる画面（rvW）は 2026-11-02 に先生のプレビューに入れたが、2026-11-03 に外した（決まり §0c 解説の決まり 24：先生のプレビューはワークシートと同じ形＝解く画面と下の黒いバーだけ）。
   使い方：var api=ggShellMount(root, GG, opt)
     root＝外側を描く要素（Shadow DOM に描く）。GG＝ggBuildData（gg_load.js）の返り（図は描いたあと）
     opt.katexCss＝KaTeX の CSS（省くと 'kyotsu/katex/katex.min.css'）。字の形（@font-face）は、ページのほうでも読んでおく（Shadow DOM の中では効かないため）
     opt.dark＝暗い画面。opt.grade＝その子の学年（最初に開く学年のタブ）。opt.grades＝タブを押せる学年（省くと GG にある学年）
     opt.keyPrefix＝端末（localStorage）の記録の名前の頭（省くと 'kwtgg_'。生徒ごとに分けるときは student.html が付ける）
     opt.preview＝先生のプレビュー：記録しない（端末にも書かない・回が終わったら消す）・全部の回を開ける・解く画面に ggMount の preview のバー（下の黒いバー ◀ ▶・答え・解説を出す）。
       2026-11-03 ぐるぐる：上の帯の［確かめる］（確かめる画面）は外した。先生画面の［中身］と、生徒アプリの #pv=（テスト用アカウント）の両方で使う
     生徒の記録（送り先はあとで決める）：
       opt.tstateOf(行id)＝サーバーにある、その回の最後の記録（無ければ undefined）。行id＝parts の行の id（gg_m1u4p1_A1・gg_ctm1u4k_A1 など）
       opt.onRecord(ev)＝記録が変わったときに呼ぶ。ev＝{kind:'round'|'ct', rowId, pid, r, state, submit:true|false, res}（submit＝採点したとき・res＝{score,correct,total,…}）
       opt.resFx(lv,o)＝ぐるぐるの回が完了・全問正解になったとき（ggMount にそのまま渡す。student.html の _wsResFx_ と同じ口）
       opt.ctFx(lv,o)＝章まとめテストに合格したとき（lv＝'perfect'（100点）｜'mid'）
       opt.onClose()＝［← 一覧］より外（タブを閉じる）は外側で
     opt.imgBase・opt.libV＝ノートの書き方の絵 img/gg/*.svg の場所と版（opt.noteImg:false で出さない）
     opt.loadParts(行idの配列, {backs:true|false})＝問題をあとで読む（2026-11-02 段3）。GG が ggBuildData(rows,{lazy:true}) で作ったものなら、回・章まとめを開く前に
       そのパートの行（回6つ＋類題・章まとめの回）の words を Promise で返してもらい、ggFillWords（gg_load.js）で入れる。backs＝章まとめテストの「類題へ戻る所」の類題の行も一緒に（先生画面は GAS の gg_preview_part・生徒アプリの #pv= は gg_unit_part 2026-11-03）
   記録をサーバーに送る形：window.ggRecBridge(call, records)（下）＝ opt.tstateOf と opt.onRecord を作る（GAS の gg_records・gg_submit・gg_state）
   返り＝{render(), open(パートid, 回), openCt(テストid, 回), state(), paperLoad(種類, id, 回), paperMount(種類, id, 回, host), destroy()}（review は 2026-11-03 に外した）
   ぐるぐる英語（2026-11-03。川上さん 17:47 の質問への答え 18:19「進めて」＝一覧の見出しで教科を切り替える）：
     GG の units・parts・ny・cts の subj（'ma' 数学｜'en' 英語。gg_load.js が materials.subject から入れる）で教科を分ける。
     両方の教科があるときだけ、一覧の見出しの「数学」の所を［数学｜英語］の切り替えにする（1教科だけのときは今までと同じ字）。前に開いた教科を覚える（端末の subj）。opt.subject＝最初に開く教科
     1回の問題の数はパートごと（英語 12問・数学 7問＝p.nq の最初の回）。表紙の行の rs（問題のある回）に無い回は、一覧で「準備中」（押せない）
     英語の回は ggMount に opt.en・guru.en（表紙の行 meta）・min（13分）を渡し、ノートの書き方の絵は出さない
   重要マーク ◆（2026-11-03 ぐるぐる。決まり §0c「解説の決まり」16・KWT_生徒アプリ.md 2026-10-19 作業4の1・2・4の3「左端の決まり」）：
     データ＝gg_load.js の units[].parts[].imp・parts[].imp・cts[].imp（入試パターンは ◆ なし）
     左の一覧＝パート・入試パターン・章まとめテストの行の名前の左はしに ◆ の場所（.imps・決まった幅）。◆ の無い行も場所を空けて、名前の書き出しをそろえる。英検の _impSlot_ と同じ色（明るい #c2410c・暗い #fb923c）
     表紙の題・解く画面の帯・完了の見出し（ggMount の中＝gg_app.js）＝ggMount の影（shadowRoot）に CSS_APP_IMP を足し、host に data-imp を付ける（gg_app.js は変えない）。
       ◆ は「◆No.・パート名」の形で、帯（.prog・.ghl）と完了（.wr-top）の左はし、表紙はパート名（.gcvs）、開始画面は名前（.tsn）の頭。◆ の無いパートには何も出さない（場所も空けない＝英検の _hImp_ と同じ）
       gg_app の暗い画面は .app に filter:invert(.92) hue-rotate(180deg) がかかるので、暗い画面の ◆ の色は filter を通ったあとが #fb923c に近くなる #d24b00 を当てる */
(function(){
/*KT-TI:ここから（正＝kyotsu/toku_iro.css。ここを手で直さない。直すのは正のファイル → 道具 gyo_kumikomu.py）*/
const __TI_CSS=String.raw`/* クロトレの土台：解く画面の部品（kyotsu/toku_app.js・ぐるぐる・章まとめテスト・まとめテスト・スタート診断テスト）の色の変数。2026-12-01 共通部品化 番号6・7。
   正＝このファイル。値を書くのはここだけ。直したら 道具 ジョブス用/道具/共通部品化/gyo_kumikomu.py で kyotsu/toku_app.js に入れる（印 KT-TI）。
   部品はページから切り離した中（shadow DOM）で描くので、:host に置く（先生画面のプレビューでも同じ値になる）。
   名前＝--tk-<明るい画面の色の16進>（透明度つきは -a<透明度>）。明るい画面の値＝前の色そのまま。
   暗い画面の値＝前の暗い画面（画面全体を invert(.92) hue-rotate(180deg) で反転）と同じ見え方になるよう、その計算を色1つずつに当てた値（道具 toku_iro_kumu.py・inv.py）。
   暗い画面かどうかは部品が入れ物に付ける印 data-tk-dk（opt.dark のとき）で決める。印刷は必ず明るい値（@media screen の中だけ暗い値）。
   次の段（似た灰色を役目ごとにまとめる）は見た目が少し変わる＝見本を川上さんに見せてから。 */
:host{
  /* 役目の色（2026-12-01 番号6）：字 ink・ink2・sub・faint／線 line2・line／地 bg・bg2・surface／青・緑・赤・注意・紫 */
  --tk-ink:#15161a;
  --tk-ink2:#374151;
  --tk-sub:#6b717c;
  --tk-faint:#9ca3af;
  --tk-line2:#cbd5e1;
  --tk-line:#e5e7eb;
  --tk-bg:#f4f5f8;
  --tk-bg2:#f9fafb;
  --tk-surface:#ffffff;
  --tk-blue:#0a6cff;
  --tk-blue-ink:#0a56cc;
  --tk-blue-line:#bfdbfe;
  --tk-blue-soft:#e8f0ff;
  --tk-ok:#178050;
  --tk-teal:#0f766e;
  --tk-ok-soft:#e6f6ee;
  --tk-ng-ink:#b91c1c;
  --tk-ng:#d13a22;
  --tk-ng-line:#fca5a5;
  --tk-ng-soft:#fbe9e5;
  --tk-warn-ink:#9a3412;
  --tk-warn:#b45309;
  --tk-amber:#f59e0b;
  --tk-amber-line:#fdba74;
  --tk-amber-soft:#fff7ed;
  --tk-purple:#6b21a8;
  --tk-purple-line:#d8b4fe;
  --tk-purple-soft:#f3e8ff;
  --tk-000000-a06:rgba(0,0,0,.06);
  --tk-000000-a08:rgba(0,0,0,.08);
  --tk-000000-a09:rgba(0,0,0,.09);
  --tk-000000-a14:rgba(0,0,0,.14);
  --tk-000000-a2:rgba(0,0,0,.2);
  --tk-000000-a45:rgba(0,0,0,.45);
  --tk-000000-a55:rgba(0,0,0,.55);
  --tk-0000ee:#0000ee;
  --tk-005aff:#005aff;
  --tk-03af7a:#03af7a;
  --tk-0a6cff-a10:rgba(10,108,255,.10);
  --tk-0a6cff-a28:rgba(10,108,255,.28);
  --tk-0b6bff-a35:rgba(11,107,255,.35);
  --tk-141828-a06:rgba(20,24,40,.06);
  --tk-141828-a2:rgba(20,24,40,.2);
  --tk-1faa6b-a15:rgba(31,170,107,.15);
  --tk-2563eb-a14:rgba(37,99,235,.14);
  --tk-2563eb-a15:rgba(37,99,235,.15);
  --tk-60a5fa-a2:rgba(96,165,250,.2);
  --tk-767676:#767676;
  --tk-788091-a16:rgba(120,128,145,.16);
  --tk-8a6410:#8a6410;
  --tk-990099:#990099;
  --tk-b8892a:#b8892a;
  --tk-b8902f:#b8902f;
  --tk-c2410c:#c2410c;
  --tk-caa24a:#caa24a;
  --tk-caa24a-a0:rgba(202,162,74,0);
  --tk-caa24a-a18:rgba(202,162,74,.18);
  --tk-e0533c-a13:rgba(224,83,60,.13);
  --tk-e0574b-a12:rgba(224,87,75,.12);
  --tk-e0574b-a3:rgba(224,87,75,.3);
  --tk-e3c477:#e3c477;
  --tk-e8a317-a25:rgba(232,163,23,.25);
  --tk-efefef:#efefef;
  --tk-f0b429-a75:rgba(240,180,41,.75);
  --tk-f0fdf4-a75:rgba(240,253,244,.75);
  --tk-f6aa00:#f6aa00;
  --tk-facc15-a55:rgba(250,204,21,.55);
  --tk-facc15-a9:rgba(250,204,21,.9);
  --tk-ff4b00:#ff4b00;
  --tk-ffff00:#ffff00;
  --tk-ffffff-a6:rgba(255,255,255,.6);
  --tk-ffffff-a75:rgba(255,255,255,.75);
  --tk-ffffff-a95:rgba(255,255,255,.95);
  --tk-000000-a07:rgba(0,0,0,.07);
  --tk-1faa6b-a11:rgba(31,170,107,.11);
  --tk-7fd6c9:#7fd6c9;
  --tk-9d174d:#9d174d;
  --tk-caa24a-a14:rgba(202,162,74,.14);
  --tk-db2777:#db2777;
  --tk-e0b84a:#e0b84a;
  --tk-f9a8d4:#f9a8d4;
  --tk-fdf2f8:#fdf2f8;
}
@media screen{:host([data-tk-dk]){
  /* 役目の色（2026-12-01 番号6）：字 ink・ink2・sub・faint／線 line2・line／地 bg・bg2・surface／青・緑・赤・注意・紫 */
  --tk-ink:#d7d8db;
  --tk-ink2:#adb6c3;
  --tk-sub:#878c96;
  --tk-faint:#5d636d;
  --tk-line2:#313a44;
  --tk-line:#27292c;
  --tk-bg:#1c1d1f;
  --tk-bg2:#18191a;
  --tk-surface:#141414;
  --tk-blue:#4fa1ff;
  --tk-blue-ink:#6fafff;
  --tk-blue-line:#213856;
  --tk-blue-soft:#1b222f;
  --tk-ok:#52aa82;
  --tk-teal:#57ada7;
  --tk-ok-soft:#15231c;
  --tk-ng-ink:#ff9b9b;
  --tk-ng:#ff8773;
  --tk-ng-line:#8a4141;
  --tk-ng-soft:#30211e;
  --tk-warn-ink:#f49f82;
  --tk-warn:#dd8b4d;
  --tk-amber:#a25900;
  --tk-amber-line:#773f04;
  --tk-amber-soft:#201911;
  --tk-purple:#e2a4ff;
  --tk-purple-line:#5c3e7c;
  --tk-purple-soft:#2a2134;
  --tk-000000-a06:rgba(235,235,235,.06);
  --tk-000000-a08:rgba(235,235,235,.08);
  --tk-000000-a09:rgba(235,235,235,.09);
  --tk-000000-a14:rgba(235,235,235,.14);
  --tk-000000-a2:rgba(235,235,235,.2);
  --tk-000000-a45:rgba(235,235,235,.45);
  --tk-000000-a55:rgba(235,235,235,.55);
  --tk-0000ee:#ceceff;
  --tk-005aff:#60abff;
  --tk-03af7a:#0b9c6f;
  --tk-0a6cff-a10:rgba(79,161,255,.10);
  --tk-0a6cff-a28:rgba(79,161,255,.28);
  --tk-0b6bff-a35:rgba(81,161,255,.35);
  --tk-141828-a06:rgba(211,214,227,.06);
  --tk-141828-a2:rgba(211,214,227,.2);
  --tk-1faa6b-a15:rgba(32,149,96,.15);
  --tk-2563eb-a14:rgba(105,157,255,.14);
  --tk-2563eb-a15:rgba(105,157,255,.15);
  --tk-60a5fa-a2:rgba(52,110,182,.2);
  --tk-767676:#878787;
  --tk-788091-a16:rgba(121,128,142,.16);
  --tk-8a6410:#b3934d;
  --tk-990099:#ffa1ff;
  --tk-b8892a:#9a7222;
  --tk-b8902f:#916f1e;
  --tk-c2410c:#f98c60;
  --tk-caa24a:#805f15;
  --tk-caa24a-a0:rgba(128,95,21,0);
  --tk-caa24a-a18:rgba(128,95,21,.18);
  --tk-e0533c-a13:rgba(236,117,98,.13);
  --tk-e0574b-a12:rgba(229,114,104,.12);
  --tk-e0574b-a3:rgba(229,114,104,.3);
  --tk-e3c477:#5e4404;
  --tk-e8a317-a25:rgba(148,90,0,.25);
  --tk-efefef:#222222;
  --tk-f0b429-a75:rgba(129,79,0,.75);
  --tk-f0fdf4-a75:rgba(17,28,20,.75);
  --tk-f6aa00:#955500;
  --tk-facc15-a55:rgba(108,69,0,.55);
  --tk-facc15-a9:rgba(108,69,0,.9);
  --tk-ff4b00:#ff7435;
  --tk-ffff00:#333300;
  --tk-ffffff-a6:rgba(20,20,20,.6);
  --tk-ffffff-a75:rgba(20,20,20,.75);
  --tk-ffffff-a95:rgba(20,20,20,.95);
  --tk-000000-a07:rgba(235,235,235,.07);
  --tk-1faa6b-a11:rgba(32,149,96,.11);
  --tk-7fd6c9:#0e584d;
  --tk-9d174d:#ffa1ce;
  --tk-caa24a-a14:rgba(128,95,21,.14);
  --tk-db2777:#ff80c3;
  --tk-e0b84a:#714f00;
  --tk-f9a8d4:#7f3b60;
  --tk-fdf2f8:#241b20;
}}`;
/*KT-TI:ここまで*/
var CSS=":host{--ink:var(--tk-ink);--sub:var(--tk-ink2);--line:var(--tk-line);--bg:var(--tk-bg);--blue:var(--tk-blue);--ok:var(--tk-ok);--fx:var(--tk-warn);--pt:var(--tk-purple)}\n:host{--c111:var(--tk-ink);--c334155:var(--tk-ink2);--c475569:var(--tk-ink2);--c64748b:var(--tk-sub);--c94a3b8:var(--tk-faint);--c991b1b:var(--tk-ng-ink);--cc4b5fd:var(--tk-purple-line);--cc7d2fe:var(--tk-blue-line);--ccbd5e1:var(--tk-line2);--cdbe3ee:var(--tk-line);--cdbe3ff:var(--tk-blue-line);--ce5e7eb:var(--tk-line);--ce9d5ff:var(--tk-purple-line);--cede9fe:var(--tk-purple-soft);--ceef0f3:var(--tk-line);--ceff6ff:var(--tk-blue-soft);--cf0fdf4:var(--tk-ok-soft);--cf1f5f9:var(--tk-bg);--cf3e8ff:var(--tk-purple-soft);--cf8fafc:var(--tk-bg2);--cfaf5ff:var(--tk-purple-soft);--cfafbff:var(--tk-bg2);--cfbfaf6:var(--tk-bg2);--cfca5a5:var(--tk-ng-line);--cfef2f2:var(--tk-ng-soft);--cfff:var(--tk-surface)}\n*{box-sizing:border-box}\n:host([data-dk]) button,:host([data-dk]) textarea{color:inherit}\n:host{margin:0;background:var(--bg);color:var(--ink);font-family:\"Hiragino Sans\",\"Noto Sans JP\",\"Yu Gothic UI\",sans-serif;font-size:16px;line-height:1.6}\nbutton{font:inherit;cursor:pointer}\n#app{display:grid;grid-template-columns:330px 1fr;gap:16px;max-width:1200px;margin:0 auto;padding:12px 16px 16px;align-items:start}\n#left{position:sticky;top:12px;background:var(--cfff);border:1px solid var(--line);border-radius:12px;padding:10px;max-height:calc(100vh - 110px);overflow:auto}\n#right{min-width:0}\n.lh{display:flex;align-items:baseline;gap:8px;padding:2px 4px 8px;border-bottom:1px solid var(--ceef0f3);margin-bottom:6px}\n.lh b{font-size:18px}.lh span{font-size:12px;color:var(--sub)}\n.lu{font-size:13px;font-weight:800;color:var(--sub);margin:10px 4px 4px}\n.lp{display:block;width:100%;text-align:left;border:1px solid transparent;background:var(--cfff);border-radius:8px;padding:7px 8px;margin:2px 0}\n.lp:hover{background:var(--cf8fafc)}\n.lp.on{border-color:var(--blue);background:var(--ceff6ff)}\n.lp .n{font-weight:700}.lp .s{display:block;font-size:12px;color:var(--sub)}\n.lp .s .ok{color:var(--ok);font-weight:700}.lp .s .fx{color:var(--fx);font-weight:700}\n.lp.off{color:var(--c64748b)}\n.lrs{margin:2px 0 8px 14px;border-left:2px solid var(--cdbe3ee);padding-left:6px}\n.lrh{font-size:11px;font-weight:700;color:var(--sub);margin:6px 4px 2px}\n.lr{display:flex;width:100%;align-items:baseline;gap:8px;text-align:left;border:1px solid transparent;background:var(--cfff);border-radius:7px;padding:5px 8px;margin:1px 0;font-size:13px}\n.lr:hover{background:var(--cf8fafc)}.lr.on{border-color:var(--blue);background:var(--ceff6ff)}.lr.nx .rn{color:var(--blue)}\n.lr .rn{flex:none;width:24px;font-weight:800}.lr .rs{flex:1;min-width:0;color:var(--sub);font-size:12px}.lr .rs .ok{color:var(--ok);font-weight:700}.lr .rs .fx{color:var(--fx);font-weight:700}\n.lct{margin-top:10px;border-top:1px solid var(--ceef0f3);padding-top:6px}\n.ctic{color:var(--quiz);margin-right:5px;font-size:15px}.ctw>.nchap .ncf-nm{color:var(--ink)}.ctpsw{display:inline-flex;gap:6px;margin:0 6px}\n.card{background:var(--cfff);border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:0 0 12px}\n.back{border:1px solid var(--line);background:var(--cfff);border-radius:8px;padding:5px 12px;font-size:14px;margin:0 0 10px}\n\n:host{--accent:var(--tk-blue);--accent-soft:var(--tk-blue-soft);--gold:var(--tk-caa24a);--n-goldsoft:var(--tk-caa24a-a14);--n-track:var(--tk-line);--okg:var(--tk-ok);--quiz:var(--tk-purple);--sub2:var(--tk-sub);--line2:var(--tk-000000-a07)}\n.svi{width:1em;height:1em;display:inline-block;vertical-align:-.12em}\n.gtab{display:flex;gap:6px;margin:0 0 10px}.gtab button{flex:1;border:1px solid var(--line);background:var(--cf1f5f9);border-radius:10px;padding:7px 0;font-weight:700;font-size:15px;color:var(--c64748b)}.gtab button.on{background:var(--cfff);border:2px solid var(--ink);color:var(--c111);font-weight:900;box-shadow:0 2px 6px var(--tk-000000-a08)}.gtab button:disabled{background:var(--cf8fafc);color:var(--ccbd5e1);border-color:var(--ceef0f3);cursor:default}\n.lg{font-size:12px;font-weight:800;color:var(--sub2);margin:12px 4px 6px;letter-spacing:.04em}\n.nbook{background:var(--cfff);border:1px solid var(--line2);border-radius:16px;box-shadow:0 2px 20px var(--tk-141828-a06);margin-bottom:8px;overflow:hidden;border-left:4px solid var(--gold)}\n.nbook-head{padding:11px 13px;display:flex;align-items:center;gap:11px;cursor:pointer}\n.nbk-ic{width:34px;height:34px;border-radius:10px;background:var(--n-goldsoft);color:var(--gold);display:flex;align-items:center;justify-content:center;font-size:18px;flex:0 0 auto}\n.nbk-body{flex:1;min-width:0}.nbk-nm{font-weight:700;font-size:14px}\n.nbk-meta{font-size:11px;color:var(--sub2);margin-top:2px}\n.nbk-bar{height:4px;border-radius:2px;background:var(--n-track);margin-top:7px;overflow:hidden}.nbk-bar i{display:block;height:100%;background:var(--gold);border-radius:2px}\n.nbk-arw{color:var(--sub2);font-size:19px;transition:transform .2s;flex:none}\n.nbook.open>.nbook-head .nbk-arw{transform:rotate(180deg)}\n.nbk-detail{display:none;border-top:1px solid var(--line2);padding:2px 13px 6px}.nbook.open>.nbk-detail{display:block}\n.nbook.soon{border-left-color:var(--ccbd5e1)}.nbook.soon .nbk-ic{background:var(--cf1f5f9);color:var(--c94a3b8)}\n.qchw{border-bottom:1px solid var(--line2)}.qchw:last-child{border-bottom:none}\n.nchap{display:flex;align-items:center;gap:9px;padding:10px 0;cursor:pointer}\n.ncf-nm{flex:1;font-size:13.5px;font-weight:600;line-height:1.3;min-width:0}.ncf-nm small{display:block;font-weight:500;font-size:10.5px;color:var(--sub2);margin-top:1px}\n.ncf-go{width:30px;height:30px;border-radius:9px;background:var(--accent);color:var(--tk-surface);display:flex;align-items:center;justify-content:center;font-size:14px;flex:0 0 auto}\n.ncf-done{color:var(--okg);font-size:17px;flex:none}\n.ncf-soon{flex:none;font-size:10.5px;font-weight:700;color:var(--c64748b);border:1px solid var(--ccbd5e1);border-radius:6px;padding:1px 6px}\n.ncf-arw{color:var(--sub2);font-size:19px;transition:transform .2s;flex:0 0 auto;padding:7px;margin:-7px -3px;cursor:pointer}\n.qchw.open .ncf-arw{transform:rotate(180deg)}\n.nqparts{display:none;padding:0 0 4px 10px}.qchw.open .nqparts{display:block}\n.nqp{display:flex;align-items:center;gap:9px;padding:9px 6px;border-top:1px solid var(--line2);cursor:pointer;border-radius:8px}\n.nqp.on,.nchap.on{background:var(--accent-soft)}\n.nqp-nm{flex:1;font-size:13px;font-weight:600;line-height:1.3;min-width:0}.nqp-nm .rn{font-weight:800;color:var(--accent);margin-right:6px}\n.nqg{display:flex;align-items:center;gap:7px;padding:10px 0 4px;border-top:1px solid var(--line2)}.nqg+.nqp{border-top:0}\n.rpair{display:flex;align-items:stretch;gap:8px;border:1.5px solid var(--cc7d2fe);border-radius:12px;margin:8px 0;padding:4px 8px 4px 6px;background:var(--cfafbff)}\n.rpl{flex:none;width:30px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:20px;font-weight:900;color:var(--accent);border-right:1px solid var(--cdbe3ff);padding-right:6px}\n.rpr{flex:1;min-width:0}.rpr .nqp:first-child{border-top:0}.nqg{border-top:0;padding:8px 0 0}\n\n.nqg-no{flex:none;background:var(--tk-ink);color:var(--tk-surface);font-size:10.5px;font-weight:800;border-radius:6px;padding:2px 7px}\n.nqg-nm{flex:1;font-size:12px;font-weight:700;color:var(--sub2)}\n.utag{display:inline-flex;align-items:center;gap:3px;font-size:10.5px;font-weight:700;color:var(--sub2);white-space:nowrap}\n.utag.done{color:var(--okg)}.utag.warn{color:var(--gold)}\n\n.lflt{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.lflt button{border:1.5px solid var(--accent);color:var(--accent);background:var(--cfff);border-radius:999px;padding:4px 11px;font-size:13px;font-weight:700}.lflt button.on{background:var(--accent);color:var(--tk-surface)}\n.dprog-dots{display:flex;gap:4px;margin-top:6px;max-width:150px}.dprog-dots.d4{max-width:100px}.dprog-dots i{height:7px;flex:1;border-radius:4px;background:var(--n-track)}.dprog-dots i.on{background:var(--okg)}\n.tg{display:inline-block;font-size:10.5px;font-weight:800;line-height:1.5;border:1.5px solid var(--ink);color:var(--ink);background:var(--cfff);border-radius:5px;padding:0 5px;margin-right:5px;vertical-align:1px;white-space:nowrap}.tg.ct{border-color:var(--quiz);color:var(--quiz)}\n.lnote{font-size:12px;color:var(--sub);background:var(--cf1f5f9);border-radius:8px;padding:6px 8px;margin:0 0 8px}\n.lcnt{font-size:13px;font-weight:700;margin:2px 2px 6px}.lcnt .nbk-bar{margin-top:5px}\n.lfg{font-size:12.5px;font-weight:800;color:var(--sub);margin:12px 2px 0;padding-bottom:3px;border-bottom:1px solid var(--line)}\n.chp-cur{outline:2px solid var(--accent);outline-offset:-2px;border-radius:8px}\n\n.st-t{font-size:22px;font-weight:800;margin:2px 0}.st-u{font-size:13px;color:var(--sub)}\n.st-tb{width:100%;border-collapse:collapse;font-size:13.5px;margin-top:8px}.st-tb th,.st-tb td{border:1px solid var(--ce5e7eb);padding:5px 7px;vertical-align:top;text-align:left}.st-tb th{background:var(--cf8fafc);font-size:12px;white-space:nowrap}\n.st-tb td.no{width:38px;text-align:center;font-weight:700;color:var(--c475569)}.st-tb tr.rv td{background:var(--cfbfaf6)}\n.st-pt{margin:6px 0 0 0;padding-left:20px;font-size:13.5px}.st-note{font-size:12.5px;color:var(--c475569);margin-top:8px}\n.st-badge{display:inline-block;font-size:11px;font-weight:700;color:var(--tk-warn);border:1px solid var(--tk-amber);border-radius:6px;padding:0 6px;margin-left:6px;vertical-align:3px}\n\n.cv-u{font-size:13px;color:var(--sub)}\n\n.hdb{margin:0 0 6px}.hdk{font-size:12.5px;color:var(--sub)}.hdt{font-size:28px;font-weight:900;line-height:1.2;margin:2px 0}.hds{font-size:15px;font-weight:700}.hds small{display:block;font-size:12.5px;font-weight:500;color:var(--sub)}\n.hdd{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}.hdd span{width:24px;height:24px;border-radius:50%;border:1.5px solid var(--c94a3b8);color:var(--c334155);font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center}.hdd span.on{background:var(--accent);border-color:var(--accent);color:var(--tk-surface)}\n.hdt .hdi{display:inline-flex;vertical-align:middle;margin:0 0 5px 10px;gap:6px}.hdt .hdi span{width:30px;height:30px;font-size:15px}.hdd i{font-style:normal;font-size:12px;color:var(--sub);margin-left:4px}\n.ncf-nm .mr{font-weight:800;margin-right:5px}.nbk-n{font-size:12px;font-weight:600;color:var(--sub2);margin-left:6px}\n.cv-t{font-size:26px;font-weight:800;line-height:1.3;margin:2px 0}\n.cv-c{font-size:15px;color:var(--c334155)}\n.cv-l{font-size:13px;font-weight:700;color:var(--sub);margin:14px 0 6px}\n.cv-x{border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:0 0 8px;display:flex;gap:10px}\n.cv-x .k{flex:none;font-size:12px;font-weight:700;border:1px solid var(--c94a3b8);border-radius:6px;padding:0 6px;height:22px;color:var(--c475569)}\n.cv-x .q{flex:1;min-width:0}\n.cv-go{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}\n.btn{border:0;border-radius:10px;padding:12px 18px;font-weight:700;font-size:16px}\n.btn.p{background:var(--ink);color:var(--cfff)}.btn.s{background:var(--cfff);border:2px solid var(--pt);color:var(--pt)}.btn.g{background:var(--cfff);border:1px solid var(--line)}\n.cv-note{font-size:13px;color:var(--sub);margin-top:6px}\n.rt{width:100%;border-collapse:collapse;font-size:14px}\n.rt th,.rt td{border-bottom:1px solid var(--ceef0f3);padding:7px 6px;text-align:left;vertical-align:middle}\n.rt th{font-size:12px;color:var(--sub);font-weight:700}\n.rt .rn{font-weight:800;font-size:16px;width:48px}\n.rt .hist{font-size:13px}.rt .hist .ok{color:var(--ok);font-weight:700}.rt .hist .fx{color:var(--fx);font-weight:700}\n.rt .ex td{color:var(--c475569)}\n.rt .sep td{font-size:12px;font-weight:700;color:var(--sub);background:var(--cf8fafc)}\n.rb{border:1px solid var(--ccbd5e1);background:var(--cfff);border-radius:8px;padding:4px 10px;font-size:13px;white-space:nowrap}\n.rb.next{border:2px solid var(--blue);color:var(--blue);font-weight:700}\n\n.pt-top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px}\n.pt-top .t{font-size:20px;font-weight:800;margin-right:auto}\n.ptmae{border:1px solid var(--ce9d5ff);border-radius:12px;padding:4px 10px 8px;margin:10px 0 6px;background:var(--cfaf5ff)}.ptmae .pt-sec small{display:block;font-weight:500;color:var(--sub);font-size:12px}.ptmg{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}.ptmg .pc[open]{grid-column:1/-1}.ptmg .pc>summary{padding:6px 8px;font-size:14px}@media(max-width:700px){.ptmg{grid-template-columns:1fr}}\n.pt-sec{font-size:14px;font-weight:800;color:var(--pt);margin:14px 0 6px;border-left:4px solid var(--pt);padding-left:8px}\n.pc{border:1px solid var(--line);border-radius:10px;margin:0 0 8px;background:var(--cfff);overflow:hidden}\n.pc>summary{list-style:none;display:flex;align-items:center;gap:8px;padding:10px 12px;cursor:pointer;font-weight:700}\n.pc>summary::-webkit-details-marker{display:none}\n.pc .no{flex:none;width:24px;height:24px;border-radius:50%;background:var(--cf3e8ff);color:var(--pt);font-size:12px;display:flex;align-items:center;justify-content:center}\n.pc .ck{margin-left:auto;font-size:12px;color:var(--sub);white-space:nowrap}\n.pc .ck.ok{color:var(--ok)}\n.pc .bd{padding:0 12px 12px}\n.pr{display:flex;gap:10px;padding:6px 0;border-top:1px dashed var(--ce5e7eb)}\n.pr .lb{flex:none;min-width:58px;font-size:12px;font-weight:700;color:var(--pt);background:var(--cfaf5ff);border-radius:6px;padding:2px 6px;height:max-content;text-align:center}\n.pr .tx{flex:1;min-width:0}\n.bl{display:inline-block;min-width:3.2em;border:2px dashed var(--tk-purple);border-radius:6px;padding:0 8px;margin:0 2px;text-align:center;color:var(--tk-purple);font-weight:700;cursor:pointer;background:var(--cfff)}\n.bl.fill{border-style:solid;border-color:var(--tk-ok);color:var(--c111);background:var(--cf0fdf4);cursor:default}\n.bl.open{background:var(--cede9fe)}\n.pick{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 4px 68px}\n.pick button{border:1px solid var(--cc4b5fd);background:var(--cfff);border-radius:8px;padding:6px 14px;font-size:15px}\n.pick button.ng{border-color:var(--cfca5a5);background:var(--cfef2f2);color:var(--c991b1b)}\n.pfb{margin:4px 0 0 68px;font-size:14px;font-weight:700}\n.pfb.ok{color:var(--ok)}.pfb.ng{color:var(--tk-ng-ink)}\n.pnext{margin-top:8px}\n.grq{margin:4px 0}.pc table{border-collapse:collapse;margin:4px 0}.pc td,.pc th{border:1px solid var(--c94a3b8);padding:2px 10px;text-align:center}.pc th{background:var(--cf8fafc)}\nsvg.gr{max-width:100%;height:auto}\n\n.wshead{display:flex;gap:8px;align-items:center;margin:0 0 6px;flex-wrap:wrap}\n.wshead .t{font-weight:700}\n#host{display:block}\n\n\n#host.dkhost{background:transparent;color-scheme:light}\n@media (max-width:899px){\n #app{grid-template-columns:1fr;padding:10px 12px 16px}\n #left{position:static;max-height:none}\n :host([data-inpart]) #left{display:none}\n :host(:not([data-inpart])) #right{display:none}\n \n}\n@media (min-width:900px){.mback{display:none}.nrw{display:none}}\n:host{display:block}\n";
/* 2026-11-18 回の一覧を2マスに（PAIRS）。マス＝枠つき・札・状態・→。状態は2段まで折り返す */
CSS+='@media (min-width:900px){:host([data-inpart]:not([data-pv])) #left{display:none}:host([data-inpart]:not([data-pv])) #app{grid-template-columns:1fr;max-width:1000px}}';
CSS+='.nqpr{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:3px 0}.nqpr .nqp{border:1px solid var(--line2);padding:6px 6px;gap:4px;min-width:0;border-radius:9px}.nqpr .nqp:first-child{border-top:1px solid var(--line2)}.nqpr .nqp{flex-wrap:wrap;row-gap:5px}.nqpr .nqp-nm{flex:1 0 100%}.nqpr .nqp-nm .rn{margin-right:0}.nqpr .ncf-go{width:26px;height:26px;border-radius:8px;margin-left:auto}.nqpr .utag{flex:1 1 auto;white-space:normal;line-height:1.25;min-width:0}.nqpr .utag svg{flex:0 0 auto}.utag small{display:block;font-size:9.5px;font-weight:600}';
/* 2026-11-15 川上さん 05:08「Bア」：一覧の点に回の名前（A-1〜C-2）を付ける（英検タブの .ekp-d と同じ形の小さい札・できた回は緑） */
CSS+='.lflt button{border:1.5px solid var(--line);color:var(--ink);background:transparent}.lflt button.on{background:var(--ink);border-color:var(--ink);color:var(--cfff)}/* 2026-12-08 15:33 川上さん「イ」：回の名前が A教室・A宿題 になり、札を大きく（13px・高さ 1.9em・左右 9px） */.nqp-nm .rn{display:inline-flex;align-items:center;justify-content:center;min-width:2.9em;height:1.9em;padding:0 9px;border-radius:7px;font-size:13px;font-weight:700;line-height:1;letter-spacing:.06em;white-space:nowrap;vertical-align:1px;color:var(--cfff);background:var(--ink)}.nqp-nm .rn.r2{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--sub)}';   /* 2026-11-15 川上さん 11:03「青は始めるだけ」「A-1 とかは英検に合わせて」＝絞り込みは墨と灰・回の札は英検の .ebtag（1回目＝墨の地・2回目＝枠だけ） */
CSS+='.dprog-dots.lb{max-width:none;flex-wrap:nowrap;gap:2px}.dprog-dots.lb i{height:auto;flex:none;font-style:normal;font-size:10px;font-weight:700;line-height:1.35;padding:1px 4px;letter-spacing:-.02em;border-radius:999px;border:1.5px solid var(--line);color:var(--sub);background:transparent}.dprog-dots.lb i.on{background:var(--okg);border-color:var(--okg);color:var(--tk-surface)}';
/* 2026-11-04 ぐるぐる 矢印の見た目（gg_app.js と同じ：線と矢じり #FF4B00・太さ 1.7・札 12px）。今までこの画面の CSS に無く、svg は描かれても見えなかった。
   型の表のマス（td）の中では、矢印のある式（.katex）を inline-block にして、その上 44px・下 40px にすき間を取る（マスや表ではなく式のまわりに空ける）。式は途中で折り返さない（390px で d が次の行に回り、矢印が切れたため）。札の白いふちはマスの地の色に */
var CSS_ARR=''   /* 矢印の見た目の本体は部品の window.ktArr.css（kyotsu/toku_app.js の __GAR_CSS）。ここは表のますだけの決まり 2026-12-05 */
 +'td.garh,th.garh{padding-top:5px!important}td.garhd,th.garhd{padding-bottom:5px!important}.katex.garK{display:inline-block;padding-top:44px;white-space:nowrap}.katex.garKd{padding-bottom:40px}.st-tb tr.rv .gart{stroke:var(--cfbfaf6,var(--tk-bg2))}'
 +'';
/* 2026-11-03 ぐるぐる 重要マーク ◆：左の一覧の ◆ の場所（.imps）・見出しの ◆（.imp）。CSS（上）は shell2.html から作るので、足す分はここに書く */
/* 2026-11-15 18:02 川上さん「章まとめが、ちゃんとテストだよって」「入試だけだとわかんない」「見てわかるように」：章まとめテスト＝英検タブのまとめテストと同じ金の帯・トロフィーの札（.gkp.c）、入試パターン＝緑の帯・的の札（.gkp.n）。札は名前の上の1行、◆ は名前の行（.gkn>.imps）。ふつうのパートは白のまま */
var CSS_GK='.qchw.gkct>.nchap{background:var(--tk-amber-soft);border-left:4px solid var(--tk-warn);border-radius:0 10px 10px 0}.qchw.gkny>.nchap{background:var(--tk-ok-soft);border-left:4px solid var(--tk-teal);border-radius:0 10px 10px 0}'
 +'.gkp{display:flex;width:max-content;align-items:center;gap:5px;font-weight:800;font-size:12.5px;line-height:1.2;padding:3px 10px 3px 4px;border-radius:999px;margin:0 0 4px;background:var(--tk-surface)}'
 +'.gkp>i{display:inline-flex;width:20px;height:20px;border-radius:50%;align-items:center;justify-content:center;background:var(--tk-ink2);font-style:normal}.gkp>i svg{width:13px;height:13px}'
 +'.gkp.c{border:1.5px solid var(--tk-warn);color:var(--tk-warn-ink)}.gkp.c>i{color:var(--tk-e0b84a)}.gkp.n{border:1.5px solid var(--tk-teal);color:var(--tk-teal)}.gkp.n>i{color:var(--tk-7fd6c9)}'
 +'.qchw.gkct>.nchap>.ncf-nm,.qchw.gkny>.nchap>.ncf-nm{margin-left:8px}.gkn{display:block;position:relative}.gkn>.imps{position:absolute;left:-1.05em;top:.1em;width:1.05em;font-size:.85em;line-height:1.53;color:var(--tk-c2410c)}'
 +''
 +'.qchw.gkkw>.nchap{background:var(--tk-fdf2f8);border-left:4px solid var(--tk-db2777);border-radius:0 10px 10px 0}.qchw.gkkw>.nchap>.ncf-nm{margin-left:8px}.gkp.k{border:1.5px solid var(--tk-db2777);color:var(--tk-9d174d)}.gkp.k>i{color:var(--tk-f9a8d4)}'
 +''
 +''
 /* 2026-11-17 川上さん 19:28「トグルが開いてるのか開いてないのか分かりづらい」（iPad）：開いているパートは青い枠で囲み、見出しを薄い青に、開いて出た回の行は枠の中で右に下げる。矢印も大きく */
 +'.qchw.open{border:2px solid var(--tk-blue);border-radius:12px;margin:8px 0;background:var(--tk-bg2);overflow:hidden}.qchw.open:last-child{border-bottom:2px solid var(--tk-blue)}.qchw.open>.nchap:not([class*=gk]){background:var(--tk-blue-soft)}'
 +'.qchw.open>.nqparts{padding:4px 8px 8px 22px;border-top:1px dashed var(--tk-blue-line)}.ncf-arw{font-size:24px}.qchw.open .ncf-arw{color:var(--tk-blue)}'
 +''
 +'.nbook.open{box-shadow:0 0 0 2px var(--tk-blue)}.nbook.open>.nbook-head{background:var(--tk-blue-soft)}.nbk-arw{font-size:24px}.nbook.open .nbk-arw{color:var(--tk-blue)}'   /* 2026-11-17 20:4x 章（本の札）も開いていると青い枠（川上さん「確認して」→ ジョブスが本番で見てパートだけだったのに気づいた） */
 +'';
var CSS_IMP='.ncf-nm{position:relative;padding-left:1.05em}.ncf-nm>.imps{position:absolute;left:0;top:.1em;width:1.05em;font-size:.85em;line-height:1.53;color:var(--tk-c2410c)}'
 +'.imp{color:var(--tk-c2410c);font-size:.85em;margin-right:3px;vertical-align:1px}'
 /* 2026-11-03 ぐるぐる英語：一覧の見出しの教科の切り替え［数学｜英語］ */
 +'.gsj{display:inline-flex;border:1.5px solid var(--tk-blue);border-radius:999px;overflow:hidden;vertical-align:1px}.gsj button{font:inherit;font-size:13px;font-weight:700;min-height:30px;padding:0 12px;border:0;background:transparent;color:var(--tk-blue);cursor:pointer}'
 +'.gsj button.on{background:var(--tk-blue);color:var(--tk-surface)}';
/* 2026-11-27 一覧の見直し（KWT_生徒アプリ.md【2026-11-27】・UI標準 生徒UI_01 18-2〜18-4）：教科はタブ／章は箱にせず見出しの線／パートはカード／回のマスは矢印なし・青く塗るのは次の1マス */
var CSS_V27='.lsj{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;margin:-4px -4px 12px;border-bottom:1px solid var(--line2)}.lsj button{font:inherit;font-size:15px;font-weight:700;padding:9px 0 7px;border:0;border-bottom:3px solid transparent;background:transparent;color:var(--sub2);cursor:pointer}.lsj button.on{color:var(--ink);border-bottom-color:var(--ink)}'
 +'.nbook,.nbook.open{background:transparent;border:0;box-shadow:none;border-radius:0;margin-bottom:6px;overflow:visible}.nbook-head{padding:12px 2px 8px;border-bottom:1px solid var(--line2)}.nbook.open>.nbook-head{background:transparent}.nbk-ic{display:none}.nbk-nm{font-size:16px}.nbook.open .nbk-arw{color:var(--sub2)}.nbk-detail{border-top:0;padding:10px 0 4px}'
 +''
 +'.qchw,.qchw.open{background:var(--cfff);border:1px solid var(--line2);border-left:4px solid var(--gold);border-radius:14px;margin:0 0 10px;overflow:hidden}.qchw:last-child,.qchw.open:last-child{border-bottom:1px solid var(--line2)}.qchw.open>.nchap:not([class*=gk]){background:transparent}.nchap{padding:11px 12px}.qchw.open>.nqparts{padding:0 10px 10px;border-top:0}.qchw.open .ncf-arw{color:var(--sub2)}'
 +''
 +'.qchw.gkny,.qchw.gkny.open{border-left-color:var(--tk-teal)}.qchw.gkct,.qchw.gkct.open{border-left-color:var(--tk-warn)}.qchw.gkkw,.qchw.gkkw.open{border-left-color:var(--tk-db2777)}.qchw.gkct>.nchap,.qchw.gkny>.nchap,.qchw.gkkw>.nchap{background:transparent!important;border-left:0;border-radius:0}.qchw.gkct>.nchap>.ncf-nm,.qchw.gkny>.nchap>.ncf-nm,.qchw.gkkw>.nchap>.ncf-nm{margin-left:0}'
 +''
 +'.nqpr .nqp{background:var(--cfff);min-height:46px}.nqpr .nqp.cd{background:var(--tk-1faa6b-a11);border-color:transparent}.nqpr .nqp.cf{border:1.5px solid var(--accent)}.nqpr .nqp.cn{background:var(--accent);border-color:var(--accent);color:var(--tk-surface)}.nqp.cn .nqp-nm .rn{background:var(--tk-surface);color:var(--accent);box-shadow:none}.nqp.cn .utag,.nqp.cn .utag.warn{color:var(--tk-surface)}.nqp.cn.on{background:var(--accent)}'
 +'.nqp-nm{display:flex;align-items:center;gap:6px}.nwl{font-size:11.5px;font-weight:700;margin-left:auto;white-space:nowrap}'
 +'.gtodo{display:block;width:100%;margin-top:8px;min-height:44px;border:1px dashed var(--line);border-radius:10px;background:transparent;font:inherit;font-size:13.5px;font-weight:700;color:var(--ink);cursor:pointer}';
CSS_V27+=window.ktFuda.css;   /* 2026-12-14 川上さん 02:58「Bア」・03:10「Cア」：できたマスの枠と札の字は kyotsu/fuda.js が正（ホームの一覧と同じ形）。この行は .nqpr .nqp.cd の決まりより後ろに置く */
/* ggMount（gg_app.js）の影に足す：表紙の題（.gcvs）・開始画面の名前（.tsn）・帯（.prog・.ghl）・完了の見出し（ぐるぐるの回＝.wr-top の札の左・章まとめテスト＝.wr-sub のテストの名前の左）。
   host の data-imp＝part（ぐるぐるの回）｜ct（章まとめテスト） */
var CSS_APP_IMP=(function(){const B='content:"\u25c6";content:"\u25c6"/"重要マーク";color:var(--tk-c2410c);font-size:.85em;',
  IN=[':host([data-imp]) .gcvs',':host([data-imp]) .tsn',':host([data-imp]) .prog',':host([data-imp=ct]) .wr-sub'],FL=[':host([data-imp]) .ghl',':host([data-imp=part]) .wr-top'];
 return IN.map(x=>x+'::before').join(',')+'{'+B+'margin-right:3px;vertical-align:1px}'+FL.map(x=>x+'::before').join(',')+'{'+B+'flex:none;margin-right:-3px}'
  ;})();
window.ggShellMount=function(root,GG,opt){
 opt=opt||{};
 const sh=root.shadowRoot||root.attachShadow({mode:'open'});
 const KCSS=opt.katexCss||'kyotsu/katex/katex.min.css';
 sh.innerHTML='<link rel="stylesheet" href="'+KCSS+'"><style>'+CSS+CSS_IMP+CSS_GK+window.ktArr.css+CSS_ARR+CSS_V27+'\n'+__TI_CSS+'\n:host([data-tk-dk]){background:transparent}</style><div id="app"><nav id="left"></nav><main id="right"></main></div>';
 try{if(typeof window.ktAdoptCss_==='function')window.ktAdoptCss_(sh);}catch(e){}   /* 2026-12-01 番号8 ア：共通の見た目を切り離した中へ渡す */
 if(!root.getAttribute('lang'))root.setAttribute('lang','ja');
 /* 2026-11-29 共通部品化 順6：一覧の画面のふりがな（小学生のアカウントだけ）。仕組みと読みの表は kyotsu/toku_app.js の window.ktFuri の1つ。ここは付ける所（ボタン・案内の文）と付けない所（単元・パート・型の名前）だけ */
 try{if(window.ktFuri){window.ktFuri.attach(sh,'button,.nbk-meta,.ncf-soon,.cv-note,.nwl','.katex,svg,ruby,rt,script,style,.nbk-nm,.ncf-nm,.gkn');const fs=document.createElement('style');fs.textContent=window.ktFuri.css;sh.appendChild(fs);}}catch(e){}
 const $id=id=>sh.getElementById(id);
 const PV=!!opt.preview;
 /* 2026-12-12 ぐるぐるの作り直し（KWT_生徒アプリ.md【2026-12-12】・12-06 質問C ア）：opt.noList＝左の一覧を出さない。一覧はホーム（index.html の renderGgZone_）が model() から描く。開くのは open／openCt だけ・「一覧へ戻る」は opt.onClose */
 const NOL=!!opt.noList;
 /* 問題をあとで読む（2026-11-02 段3） */
 const LZ=!!GG.lazy&&typeof opt.loadParts==='function';let LDTOK=0;
 /* 問題の写し：words の id（wid・数えない印）を残す（JSON で写すと消える＝まちがえた問題の id が記録に入らない）2026-11-02 段3 */
 const CL=v=>{if(Array.isArray(v))return v.map(CL);if(v&&typeof v==='object'){const r={};for(const k in v)r[k]=CL(v[k]);if(v.wid!=null)Object.defineProperty(r,'wid',{value:v.wid,enumerable:false});return r;}return v;};
 if(opt.dark){root.setAttribute('data-dk','');root.setAttribute('data-tk-dk','');}else{root.removeAttribute('data-dk');root.removeAttribute('data-tk-dk');}   /* 2026-12-01：色は kyotsu/toku_iro.css（data-tk-dk のとき暗い値） */
 const isDark=()=>root.hasAttribute('data-dk');   /* 開いたあとに変えられる（ktDark がこの印を付け外しする）2026-12-27 */
 const KANA='アイウエオカ';
 /* 2026-11-03 ぐるぐる 重要マーク ◆：行の左はしの場所（◆ の無い行も同じ幅を空ける）・見出しの ◆・ggMount の影に CSS を足す */
 const IMPS=on=>'<span class="imps"'+(on?' aria-label="重要マーク">\u25c6':'>')+'</span>';
 const GKSV=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
 const ctSN=c=>((GG.units||[]).find(u=>u.key===c.ukey)||{}).sjn||SJN[SJ_(c)]||'数学';   /* 2026-12-08 川上さん「すすめて」（⑩小学生の単元テスト）：テストの表紙・紙の教科名を単元の表紙の行の gg.sjn（算数）から取る。無ければ今までどおり */
const CTW=g=>/^小/.test(String(g||''))?'単元テスト':'章まとめテスト',ctSho=c=>/^小/.test(String((c&&c.grade)||''));   /* 2026-12-08 テストの名前の切りかえ（小学生＝単元テスト）はここだけ */
 const GKP_C='<span class="gkp c"><i>'+GKSV('M8 21h8M12 17v4M7 4h10M17 4v8a5 5 0 0 1-10 0V4M5 9m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M19 9m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0')+'</i>章まとめテスト</span>',GKPC=g=>GKP_C.replace('章まとめテスト',CTW(g)),GKP_N='<span class="gkp n"><i>'+GKSV('M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0M12 12m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0')+'</i>入試パターン</span>',GKP_K='<span class="gkp k"><i>'+GKSV('M21 14l-3 -3h-7a1 1 0 0 1 -1 -1v-6a1 1 0 0 1 1 -1h9a1 1 0 0 1 1 1v10M14 15v2a1 1 0 0 1 -1 1h-7l-3 3v-10a1 1 0 0 1 1 -1h2')+'</i>会話表現</span>';   /* 2026-11-17 ぐるぐる英語の会話表現のパート＝ローズの帯・吹き出しの札（決まり A11） */   /* 2026-11-15 章まとめテスト＝トロフィー（英検のまとめテストと同じ）・入試パターン＝的 */
 const IMP=on=>on?'<span class="imp" aria-label="重要マーク">\u25c6</span>':'';
 const appImp=(host,on,k)=>{if(!on||!host||!host.shadowRoot)return;host.setAttribute('data-imp',k);const st=document.createElement('style');st.textContent=CSS_APP_IMP;host.shadowRoot.appendChild(st);};
 const RS=['A1','A2','B1','B2','C1','C2'];
 const RD=r=>kaiNa(r);/* 画面に出す回の名前＝A教室・A宿題…（2026-12-08 川上さん「すべて統一」。作るのは kyotsu/kyozai_shiki.js の kaiNa だけ。中の記号は A1 のまま） */
 /* 数式と矢印：解く画面の部品（kyotsu/toku_app.js）の window.ktArr（mac・deco・draw・css）をそのまま使う（2026-12-05 2か所にあった描き方を1つにした）。いまは「問題はまだ」のパートの型の表で使う。表のますに矢印をかぶせる */
 const KX=el=>{try{renderMathInElement(el,{delimiters:[{left:'\\(',right:'\\)',display:false}],throwOnError:false,trust:true,strict:false,macros:window.ktArr.mac});window.ktArr.deco(el,'td,th,.we,.wn,div');}catch(e){}};
 /* 端末の記録。プレビューは端末に書かない（このページのあいだだけ覚える） */
 const PFX=PV?'ggpv_':(opt.keyPrefix||'kwtgg_');const MEM={};
 const raw={get(k){if(PV)return k in MEM?MEM[k]:null;try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){if(PV){MEM[k]=v;return;}try{localStorage.setItem(k,v);}catch(e){}},del(k){if(PV){delete MEM[k];return;}try{localStorage.removeItem(k);}catch(e){}}};
 const LS={get(k){try{return JSON.parse(raw.get(PFX+k)||'null');}catch(e){return null;}},set(k,v){raw.set(PFX+k,JSON.stringify(v));}};
 const SJS=['ma','en','so'].filter(k=>(GG.units||[]).some(u=>(u.subj||'ma')===k)||(GG.ny||[]).some(q=>(q.subj||'ma')===k));
 const SJN={ma:'数学',en:'英語',so:'社会'};const SJ_=x=>(x&&x.subj)||'ma';
 let SUBJ=(()=>{const s=opt.subject||LS.get('subj');return SJS.includes(s)?s:(SJS[0]||'ma');})();
 const PARTS=GG.parts||[];
 const P_=id=>PARTS.find(p=>p.id===id);
 /* 呼び名＝単元名＋丸数字＋回（例「1次方程式① A-1」）。パート名＝単元表の name の最初の「（」より前（main）。（ ）の中＝説明（sub） */
 const MARU='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮';
 function NMS(name){const s=String(name||''),i=s.indexOf('（');if(i<0)return {main:s,sub:''};const j=s.indexOf('）',i);return j<0?{main:s.slice(0,i).trim(),sub:s.slice(i+1)}:{main:(s.slice(0,i)+s.slice(j+1)).trim(),sub:s.slice(i+1,j)};}
 /* 社会の入試パターンか（名前のおしりが（入試パターン））。丸数字（単元の中の何番目）は、数学と同じく入試パターンを数えない（2027-01-01 並びの中に差しこむようにしたため） */
 const soNy=(b,p)=>b.subj==='so'&&/（入試パターン）$/.test(p.name);
 const NY_=id=>(GG.ny||[]).find(q=>q.id===id)||null;
 /* 2026-12-26 17:40 川上さん「アプリの教材一覧にNo書いて無くね？？印刷したときの目次と一致しないじゃん」：パートの番号（No.21。入試パターンは 入試パターンの中の No.5）。紙の番号の箱・目次と同じ pno（サーバーの pnoMap_ が数えた1つ） */
 const PNOT=p=>p&&+p.pno>0?'No.'+(+p.pno):'';
 const NYAFT=q=>{const h=q&&q.after?HD(q.after):null;return h?h.unit+' '+h.maru:'';};
 function HD(id){const q=NY_(id);if(q){const nm=NMS(q.name);return {pno:PNOT(q),subj:SJ_(q),grade:q.grade,unit:'入試パターン',k:0,n:0,maru:'',main:nm.main,sub:nm.sub,name:q.name,ny:true,aft:NYAFT(q)};}
  for(const u of GG.units){const k=u.parts.findIndex(x=>x.id===id);if(k>=0){const x=u.parts[k],nm=NMS(x.name),kg=u.parts.slice(0,k).filter(y=>!y.kaiwa&&!soNy(u,y)).length;return {pno:PNOT(x),subj:SJ_(u),sjn:u.sjn,grade:u.grade,unit:u.unit,k:k+1,n:u.parts.length,maru:x.kaiwa?' 会話表現':(MARU[kg]||'('+(kg+1)+')'),main:nm.main,sub:nm.sub,name:x.name,imp:!!x.imp,kaiwa:!!x.kaiwa};}}return null;}
 const CALL=(id,R)=>{const h=HD(id);return h?(h.ny?'入試パターン '+h.main:h.unit+h.maru)+(R?' '+RD(R):''):RD(R);};
 const MARU_='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮';
 function HDBLK(id,kick){const h=HD(id);if(!h)return '';if(h.ny)return `<div class="hdk">${h.grade}${h.sjn||SJN[h.subj]||'数学'}　ぐるぐる${kick||''}</div><div class="hdt"><span class="tg" style="font-size:14px;vertical-align:5px">入試</span>${h.main}</div>${h.sub?`<div class="hds"><small>${h.sub}</small></div>`:''}<div class="hdk">${h.aft} が終わったら挑戦</div>`;const dots=Array.from({length:h.n},(_,i)=>`<span class="${i+1===h.k?'on':''}">${i+1}</span>`).join('');
  return `<div class="hdk">${h.grade}${h.sjn||SJN[h.subj]||'数学'}　ぐるぐる${kick||''}</div><div class="hdt">${h.unit}${h.n>1?`<span class="hdd hdi" aria-label="${h.unit}の${h.k}番目のパート（全${h.n}パート）">${dots}</span>`:''}</div><div class="hds">${IMP(h.imp)}${h.main}${h.sub?`<small>${h.sub}</small>`:''}</div>`;}
 /* 回の記録：サーバーの記録（opt.tstateOf）があればそれ、無ければ端末 */
 const rowOf=(id,R)=>{const p=P_(id);return p&&p.rowIds&&p.rowIds[R]||('gg_'+id+'_'+R);};
 const tkey=(id,R)=>PFX+'t_'+id+R;
 const tGet=(id,R)=>{if(!PV&&opt.tstateOf){const s=opt.tstateOf(rowOf(id,R));if(s!==undefined)return s;}try{return JSON.parse(raw.get(tkey(id,R))||'null');}catch(e){return null;}};
 const L=$id('left'),M=$id('right');
 /* 最初に開いておく本・パート：学年ごとに、問題のある最初の単元とそのパート */
 const GRADES_ALL=['小1','小2','小3','小4','小5','小6','中1','中2','中3','中学'];const GRADES_IN=GRADES_ALL.filter(g=>GG.units.some(u=>u.grade===g));const GRADES_TAB=GRADES_ALL.filter(g=>/^中\d/.test(g)||GRADES_IN.includes(g));   /* 2026-12-07 学年の札＝中1〜中3 と、データにあるほかの学年（小5・小6）。中学生の画面は今までどおり3つ */
 const FOCUS_BK={},FOCUS_CH={};SJS.forEach(sj=>GRADES_IN.forEach(g=>{const p=PARTS.find(x=>x.grade===g&&!x.ny&&SJ_(x)===sj);const u0=GG.units.find(x=>x.grade===g&&SJ_(x)===sj);if(p){FOCUS_BK[sj+g]=(u0&&GG.units.find(x=>x.grade===g&&SJ_(x)===sj&&x.unit===p.unit)||{}).key||(g+'_'+p.unit);FOCUS_CH[sj+g]=p.id;}else if(u0)FOCUS_BK[sj+g]=u0.key;}));
 const DEF_BK=()=>Object.values(FOCUS_BK);
 const DEF_CH=()=>Object.values(FOCUS_CH).filter(Boolean);
 /* 1回の問題の数（決まり §0c）。記録の got は 100点満点（1問＝100/GN 点） */
 const GN=7,GPT=100/GN;
 const GNof=id=>{const p=P_(id);const n=p&&p.nq&&(p.nq.find(x=>x>0)||0);return n||GN;};   /* 2026-11-03 ぐるぐる英語：英語は12問 */
 const GPTof=id=>100/GNof(id);
 let SEL=null,VIEW='cover',API=null,CUR_R=null;
 /* できた（完了）の読み方：アプリの tDone と同じ（まちがえた問題の解説を全部見た・ノート・類題があれば類題） */
 function gDone(id,R,S){if(!S||S.got==null)return false;if(S.done)return true;const p=P_(id);if(!p||!p.rounds||!p.rounds[R])return false;   /* 問題をまだ読んでいない回は S.done だけで見る */
  const a=[];p.rounds[R].forEach(it=>(it.ren?it.steps:[it]).forEach(st=>a.push(st.a)));const w=a.map((x,j)=>(S.ans||[])[j]!==x?j:-1).filter(j=>j>=0);
  return w.every(j=>(S.seen||{})[j])&&(!w.length||((S.v===2?!!S.note:true)&&(!S.nq||S.redo)));}
 function hist(id,R){const H=LS.get('h_'+id+R)||[];const S=tGet(id,R);
  if(S&&gDone(id,R,S)&&!H.some(h=>h.at===S.at)){const rr=S.redo_res||[];const r1=rr.filter(r=>r.r!==2);H.push({at:S.at,got:Math.round(S.got/GPTof(id)),n:GNof(id),ro:r1.filter(r=>r.o).length,rn:r1.length});LS.set('h_'+id+R,H);}
  return H;}
 function rState(id,R){const S=tGet(id,R),H=hist(id,R);if(!S||S.got==null)return {k:'mada',H};if(gDone(id,R,S))return {k:'done',S,H};return {k:'fx',S,H};}
 function nextR(id){for(const R of ['A1','A2']){if(!hasR(id,R))continue;const s=rState(id,R);if(s.k!=='done')return R;}return hasR(id,'A2')?'A2':'A1';}
 const SV=(d,c)=>`<svg class="svi ${c||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
 const IC={go:SV('<path d="M5 12l14 0"/><path d="M13 18l6 -6"/><path d="M13 6l6 6"/>'),dn:SV('<path d="M6 9l6 6l6 -6"/>'),ok:SV('<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 12l2 2l4 -4"/>'),
  play:SV('<path d="M7 4v16l13 -8z"/>'),ck:SV('<path d="M5 12l5 5l10 -10"/>'),pen:SV('<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/>'),book:SV('<path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6l0 13"/><path d="M12 6l0 13"/><path d="M21 6l0 13"/>')};
 /* 本＝単元（単元表の単元・パートの名前と順）。問題のそろったパートだけ ready。章まとめテストは ukey が本の key と同じもの */
 function BOOKS(){return GG.units.map(u=>{const parts=u.parts.map(x=>({id:x.id,no:x.no,name:x.name,ready:!!x.ready&&!!P_(x.id),cu:x.cu,pre:x.pre,imp:!!x.imp,kaiwa:!!x.kaiwa,pno:x.pno,de:x.de||0}));
   return {key:u.key,subj:SJ_(u),grade:u.grade,unit:u.unit,ui:u.ui,lin:parts.some(p=>p.ready),cts:(GG.cts||[]).filter(c=>c.ukey===u.key),parts};});}
 const OPEN={get(k){return LS.get('open_'+k);},set(k,v){LS.set('open_'+k,v);}};
 /* 学年のタブ：その子の学年が最初。押せるのは opt.grades（省くとデータにある学年）。プレビューは全部 */
 const ASSIGNED=(opt.grades&&opt.grades.length?opt.grades:GRADES_IN).filter(g=>GRADES_IN.includes(g));
 let MY_GRADE=(()=>{const g=opt.grade||LS.get('grade');return ASSIGNED.includes(g)?g:(ASSIGNED[0]||'中1');})();/* 2026-12-05 本（中3数学 ぐるぐる など）を押して開いたときは、その本の学年を開く（前に開いた学年の札が残って見出しと食いちがっていた） */let GR=(opt.grade&&ASSIGNED.includes(opt.grade))?opt.grade:null;if(GR)LS.set('grade',GR);
 let FLT=(()=>{const f=LS.get('flt');return ['all','ny','ct'].includes(f)?f:'all';})();
 /* 2026-11-18 川上さん「A-1 と A-2 を2列に」（要件定義書_先生画面の再編 B・C）：回の一覧を A・B・C の1行ずつにし、-1 と -2 を横に2マス並べる。章まとめテストも同じ */
 const PAIRS=(RS,row)=>{const g=[];RS.forEach((R,i)=>{const L=String(R).charAt(0);let x=g.find(y=>y.L===L);if(!x){x={L:L,h:''};g.push(x);}x.h+=row(R,i);});return g.map(x=>`<div class="nqpr">${x.h}</div>`).join('');};
 function guruTag(st,id){if(st.k==='mada')return '';   /* 2026-11-27 「まだ」と書かない（UI標準 18-3） */const pt=Math.round((st.S.got||0)/GPTof(id))+'/'+GNof(id)+'問';
  const f=window.ktFuda.kai(false,st.k,pt);if(st.k==='fx')return `<span class="utag warn">${IC.pen}<span>${f.txt}<small>${f.sm}</small></span></span>`;   /* 2026-11-18 回の一覧を2マスにした＝マスに入るよう2段に */return window.ktFuda.done(f.txt,IC.ck);}
 const DOTS=(on,cl,lb)=>`<div class="dprog-dots ${cl||''}${lb?' lb':''}" aria-label="${on.length}回のうち できた回 ${on.filter(Boolean).length}">${on.map((o,i)=>`<i class="${o?'on':''}">${lb?RD(lb[i]):''}</i>`).join('')}</div>`;   /* lb＝回の名前（2026-11-15） */
 const hasR=(id,R)=>{const p=P_(id);return !p||!p.rs||p.rs.includes(R);};   /* 2026-11-03 ぐるぐる英語：表紙の行の rs に無い回はまだ無い */
 /* 2026-11-19 川上さん Nア：採点画面の「次」＝同じ列で次の行（A-1→B-1→C-1→次のパートの A-1／A-2→B-2→C-2→なし）。A-2 は宿題（英検の「A-1 は教室・A-2 は家で」と同じ使い方）。
    問題のまだ無い回（準備中）・入試パターン・次のパートが無いときは null＝「次へ」を出さない。返す形＝{id,r,lab} */
 const GNX_=(id,R)=>{const m=String(R||'').match(/^([ABC])([12])$/);if(!m)return null;
  if(m[1]!=='C'){const r2=({A:'B',B:'C'})[m[1]]+m[2];return hasR(id,r2)?{id,r:r2,lab:'ぐるぐる '+RD(r2)}:null;}
  if(m[2]!=='1')return null;
  const u=GG.units.find(v=>v.parts.some(x=>x.id===id));if(!u)return null;const k=u.parts.findIndex(x=>x.id===id);
  let nx=u.parts[k+1];if(!nx){const us=GG.units.filter(v=>v.grade===u.grade&&SJ_(v)===SJ_(u));const nu=us[us.indexOf(u)+1];nx=nu&&nu.parts[0];}
  if(!nx||!P_(nx.id)||!hasR(nx.id,'A1'))return null;
  return {id:nx.id,r:'A1',lab:CALL(nx.id,'A1')};};
 const RS_ALL=RS;
 function guruRow(id,ttl,oc,cls){const RS=(P_(id)&&P_(id).kaiwa)?RS_ALL.slice(0,4):RS_ALL;   /* 2026-11-17 会話表現のパートは A-1〜B-2 の4回（決まり A11） */
  const st=RS.map(R=>rState(id,R)),on=st.map(x=>x.k==='done'),all=on.every(Boolean),nx=RS.find((R,i)=>!on[i]&&hasR(id,R))||RS.find(R=>hasR(id,R));
  const nw=RS.find((R,i)=>hasR(id,R)&&st[i].k==='fx')||nx;   /* 2026-11-27 青く塗るのは「いま押す」1マス＝解き直しの途中の回、なければ次にやる回（UI標準 18-4）。どのマスも押せる */
  const row=(R,i)=>!hasR(id,R)?`<div class="nqp" style="cursor:default;opacity:.55"><div class="nqp-nm"><span class="rn ${/2$/.test(R)?'r2':'r1'}">${RD(R)}</span></div><span class="ncf-soon">準備中</span></div>`:`<div class="nqp ${st[i].k==='done'?'cd':st[i].k==='fx'?'cf':''} ${!all&&R===nw?'cn':''} ${VIEW==='ws'&&SEL===id&&CUR_R===R?'on':''}" data-p="${id}" data-r="${R}"><div class="nqp-nm"><span class="rn ${/2$/.test(R)?'r2':'r1'}">${RD(R)}</span>${!all&&R===nw?`<small class="nwl">${st[i].k==='fx'?'続きから':'つぎ'} →</small>`:''}</div>${guruTag(st[i],id)}</div>`;
  return `<div class="qchw ${cls||''} ${oc.includes(id)?'open':''}" data-ch="${id}"><div class="nchap" data-tg="${id}"><div class="ncf-nm">${ttl}${DOTS(on,'',RS)}</div>${all?`<span class="ncf-done">${IC.ok}</span>`:''}<span class="ncf-arw">${IC.dn}</span></div>`
   +`<div class="nqparts">${PAIRS(RS,row)}${(opt.todoAdd&&!PV)?`<button type="button" class="gtodo" data-todo="${id}">＋ やることに入れる</button>`:''}</div></div>`;}
 const soonRow=(ttl,attr,on,sm,cls)=>`<div class="qchw ${cls||''}"><div class="nchap ${on?'on':''}" ${attr}><div class="ncf-nm">${ttl}<small>${sm}</small></div><span class="ncf-soon">準備中</span></div></div>`;
 function nyRow(q,oc,where){const x=NMS(q.name);const ttl=(where==='ny'?'':GKP_N)+(where==='ny'?`<span class="gkn"><span class="tg">${q.grade}</span>${PNOT(q)} ${x.main}</span>${x.sub?`<small>${x.sub}</small>`:''}<small>${NYAFT(q)} が終わったら挑戦</small>`:`<span class="gkn">${PNOT(q)} ${x.main}</span>${x.sub?`<small>${x.sub}</small>`:''}`);
  return q.ready&&P_(q.id)?guruRow(q.id,ttl,oc,'gkny'):soonRow(ttl,`data-ny="${q.id}"`,VIEW==='nys'&&SEL===q.id,'問題はまだ','gkny');}
 const nyDone=q=>q.ready&&P_(q.id)&&['A1','A2'].every(R=>rState(q.id,R).k==='done');
 /* 2026-11-26 修正メモ箱（川上さん「前にやったところの続きから開いてる状態にしてほしい。間違えて前の単元やる子が多い」）：学年を選んだとき・一覧を開いたときに、
    その学年でいちばん新しく解いたパート（A-1・A-2 まで終わっていれば次のパート）の本と行を開き、そこまで一覧を送る */
 let FOCUS_TGT=null,FOCUS_ONCE=false;
 function LASTP(g){let best=null,bt=0;PARTS.filter(x=>x.grade===g&&!x.ny&&SJ_(x)===SUBJ&&x.ready).forEach(x=>RS_ALL.forEach(R=>{if(!hasR(x.id,R))return;const S=tGet(x.id,R);if(!S||S.got==null)return;const t=Date.parse(String(S.at||''))||Date.parse(String(S.at||'').replace(/\//g,'-'))||1;if(t>bt){bt=t;best=x;}}));return best;}
 function focusLast(g){const p=LASTP(g);if(!p)return false;let id=p.id;if(['A1','A2'].every(R=>!hasR(id,R)||rState(id,R).k==='done')){const u=GG.units.find(v=>v.parts.some(x=>x.id===id));if(u){const k=u.parts.findIndex(x=>x.id===id);let nx=u.parts[k+1];if(!nx){const us=GG.units.filter(v=>v.grade===u.grade&&SJ_(v)===SJ_(u));const nu=us[us.indexOf(u)+1];nx=nu&&nu.parts[0];}if(nx&&P_(nx.id)&&P_(nx.id).ready)id=nx.id;}}
  const bk=BOOKS().find(b=>b.parts.some(x=>x.id===id));const ob=OPEN.get('bk')||DEF_BK();if(bk&&!ob.includes(bk.key)){ob.push(bk.key);OPEN.set('bk',ob);}const oc=OPEN.get('ch')||DEF_CH();if(!oc.includes(id)){oc.push(id);OPEN.set('ch',oc);}FOCUS_TGT=id;return true;}
 function drawLeft(){if(NOL)return;if(!FOCUS_ONCE){FOCUS_ONCE=true;if(!SEL&&!PV){const g0=GR||LS.get('grade')||MY_GRADE;try{focusLast(ASSIGNED.includes(g0)?g0:MY_GRADE);}catch(e){}}}if(!GR){GR=LS.get('grade')||MY_GRADE;if(!ASSIGNED.includes(GR))GR=MY_GRADE;}const all=BOOKS(),bks=all.filter(b=>b.grade===GR&&b.subj===SUBJ);
  const SJH=SJS.length>1?`<span class="gsj" role="group" aria-label="教科">${SJS.map(k=>`<button type="button" class="${k===SUBJ?'on':''}" data-sj="${k}" aria-pressed="${k===SUBJ}">${SJN[k]}</button>`).join('')}</span>`:(((GG.units||[]).find(u=>u.grade===GR&&u.sjn)||{}).sjn||SJN[SJS[0]]||'数学');
  /* 2026-11-04 01:17 川上さん「こんな2行にする必要あんの？」：左の見出しは1行（折り返さない）。「先生のプレビュー：記録しない」は先生画面の右の列と下の黒いバーに出ているので外した */
  /* 2026-11-27 川上さん「数学と英語の切り替えボタンは気づかない。なんで青なんだよ」：教科は一覧のいちばん上のタブ（今の教科＝黒の太字と下線・青を使わない） */
  let h=(SJS.length>1?`<div class="lsj" role="group" aria-label="教科">${SJS.map(k=>`<button type="button" class="${k===SUBJ?'on':''}" data-sj="${k}" aria-pressed="${k===SUBJ}">${SJN[k]}</button>`).join('')}</div>`:`<div class="lh" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>ぐるぐる</b><span>${SJH}</span></div>`)+`<div class="gtab">${GRADES_TAB.map(g=>{const has=ASSIGNED.includes(g);return `<button type="button" class="${g===GR?'on':''}" data-gr="${g}" ${has?'':'disabled'}>${g}</button>`;}).join('')}</div>`
   +`<div class="lflt" role="group" aria-label="絞り込み">${[['all','全部'],['ny','入試パターン'],['ct',CTW(GR)]].map(([k,t])=>`<button type="button" class="${FLT===k?'on':''}" data-flt="${k}" aria-pressed="${FLT===k}">${t}</button>`).join('')}</div>`;
  const ob=OPEN.get('bk')||DEF_BK(),oc=OPEN.get('ch')||DEF_CH();const NY=(GG.ny||[]).filter(q=>SJ_(q)===SUBJ);
  if(FLT==='ny'){/* 学年のタブに関係なく、中1〜中3 の入試パターンを分野ごとに */
   const dn=NY.filter(nyDone).length;
   h+=`<div class="lnote">中1〜中3 の入試パターンを、学年に関係なく全部ならべています。</div><div class="lcnt">入試パターン ${dn} / ${NY.length} 本<div class="nbk-bar"><i style="width:${NY.length?Math.round(dn/NY.length*100):0}%"></i></div></div>`;
   const FL=[];NY.forEach(q=>{if(!FL.includes(q.field))FL.push(q.field);});
   ['数と式','方程式','関数','図形','確率・データ'].filter(f=>FL.includes(f)).concat(FL.filter(f=>!['数と式','方程式','関数','図形','確率・データ'].includes(f))).forEach(f=>{
    h+=`<div class="lfg">${f}</div>`+NY.filter(q=>q.field===f).map(q=>nyRow(q,oc,'ny')).join('');});}
  else if(FLT==='ct'){const cb=bks.filter(b=>b.cts.length);if(!cb.length)h+=`<div class="cv-note" style="margin:10px 4px">${GR} の${CTW(GR)}は、まだありません。</div>`;
   cb.forEach(b=>{h+=`<div class="lfg">${b.unit}</div>`+b.cts.map(c=>ctLeftRow(c,oc,true)).join('');});}
  else{
   if(!bks.length)h+=`<div class="cv-note" style="margin:10px 4px">${GR} のぐるぐるは、まだありません。</div>`;
   bks.forEach(b=>{
    const rdy=b.parts.filter(p=>p.ready);
    const fin=rdy.filter(p=>['A1','A2'].every(R=>rState(p.id,R).k==='done')).length;
    const meta=b.lin?`${RD('A1')}・${RD('A2')} まで終わったパート ${fin} / ${rdy.length}`:'問題はまだ';   /* 2026-11-27 章の見出しに「章まとめテスト」を書かない（章まとめテストのカードと見分けがつかなかった） */
    let rows='';
    b.parts.forEach((p,pi)=>{const x=NMS(p.name),kg=b.parts.slice(0,pi).filter(y=>!y.kaiwa).length,pn=PNOT(p)?`<small style="display:inline;margin-right:5px">${PNOT(p)}</small>`:'',mr=p.kaiwa?GKP_K+IMPS(p.imp)+pn:IMPS(p.imp)+pn+`<span class="mr">${MARU[kg]||'('+p.no+')'}</span>`;   /* 2026-11-27 章の名前は見出しにあるので、パートは「① 〜」だけ */
     if(p.ready)rows+=guruRow(p.id,mr+(p.kaiwa?`<span class="gkn">${x.main}</span>`:x.main)+(x.sub?`<small>${x.sub}</small>`:''),oc,p.kaiwa?'gkkw':'');
     else rows+=soonRow(mr+x.main+(x.sub?`<small>${x.sub}</small>`:''),`data-s="${p.id}"`,VIEW==='struct'&&SEL===p.id,b.subj==='en'?'問題はまだ':'ぐるぐるの型だけ（問題はまだ）');
     NY.filter(q=>q.after===p.id).forEach(q=>{rows+=nyRow(q,oc,'all');});
     b.cts.filter(c=>c.after===p.id).forEach(c=>{rows+=ctLeftRow(c,oc);});});
    h+=`<div class="nbook ${b.lin?'':'soon'} ${ob.includes(b.key)?'open':''}" data-bk="${b.key}"><div class="nbook-head"><div class="nbk-ic">${IC.book}</div><div class="nbk-body"><div class="nbk-nm">${b.unit}${(()=>{const n=b.parts.filter(p=>!p.kaiwa).length;return n>1?`<span class="nbk-n">${n===2?MARU_[0]+MARU_[1]:MARU_[0]+'〜'+MARU_[n-1]}</span>`:'';})()}</div><div class="nbk-meta">${meta}</div>${b.lin?`<div class="nbk-bar"><i style="width:${rdy.length?Math.round(fin/rdy.length*100):0}%"></i></div>`:''}</div><span class="nbk-arw">${IC.dn}</span></div><div class="nbk-detail">${rows}</div></div>`;});}
  /* 2026-11-17 川上さん 19:25（iPad）「タップすると違うところが開いたりする」「タッチが反応しないことが多い」：中身が同じなら一覧を作り直さない（解く画面を押すたびに 0.4秒後に作り直していた＝作り直しと重なったタップが空振り・別の所が開く）。作り直すときもスクロールの位置を保つ */
  if(L.__h===h)return;
  const _st=L.scrollTop;L.innerHTML=h;L.__h=h;L.scrollTop=_st;
  const tg=(k,v)=>{const a=OPEN.get(k)||(k==='bk'?DEF_BK():DEF_CH());const i=a.indexOf(v);if(i<0)a.push(v);else a.splice(i,1);OPEN.set(k,a);};
  L.querySelectorAll('[data-gr]').forEach(x=>x.onclick=()=>{GR=x.dataset.gr;LS.set('grade',GR);let f=false;try{f=FLT==='all'&&focusLast(GR);}catch(e){}L.__h=null;drawLeft();if(!f)L.scrollTop=0;});
  L.querySelectorAll('[data-sj]').forEach(x=>x.onclick=()=>{if(SUBJ===x.dataset.sj)return;SUBJ=x.dataset.sj;LS.set('subj',SUBJ);SEL=null;VIEW='cover';CUR_R=null;render();L.scrollTop=0;});
  L.querySelectorAll('[data-flt]').forEach(x=>x.onclick=()=>{FLT=x.dataset.flt;LS.set('flt',FLT);drawLeft();L.scrollTop=0;});
  L.querySelectorAll('.nbook-head').forEach(x=>x.onclick=()=>{const b=x.parentNode;b.classList.toggle('open');tg('bk',b.dataset.bk);});
  L.querySelectorAll('[data-tg]').forEach(x=>x.onclick=()=>{const w=x.closest('.qchw');w.classList.toggle('open');tg('ch',w.dataset.ch);if(w.classList.contains('open')&&!CT_(w.dataset.ch))prefetch('part',w.dataset.ch);});
  L.querySelectorAll('[data-r]').forEach(x=>x.onclick=()=>{const id=x.dataset.p;const w=x.closest('.qchw');if(w&&!w.classList.contains('open')){w.classList.add('open');tg('ch',id);}openRound(id,x.dataset.r);});
  L.querySelectorAll('[data-todo]').forEach(x=>x.onclick=e=>{e.stopPropagation();try{opt.todoAdd(x.dataset.todo,RS_ALL.filter(R=>hasR(x.dataset.todo,R)).map(R=>rowOf(x.dataset.todo,R)));}catch(err){}});
  L.querySelectorAll('[data-go1]').forEach(x=>x.onclick=e=>{e.stopPropagation();openRound(x.dataset.go1,x.dataset.gor);});
  L.querySelectorAll('[data-cgo]').forEach(x=>x.onclick=e=>{e.stopPropagation();openCt(x.dataset.cgo,x.dataset.cgr);});
  L.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>{SEL=x.dataset.s;VIEW='struct';render();});
  L.querySelectorAll('[data-ny]').forEach(x=>x.onclick=()=>{SEL=x.dataset.ny;VIEW='nys';render();});
  L.querySelectorAll('[data-cr]').forEach(x=>x.onclick=()=>openCt(x.dataset.ct,x.dataset.cr));
  const _sk=VIEW+'|'+SEL+'|'+CUR_R+'|'+GR+'|'+SUBJ+'|'+FLT;const on=L.__sk!==_sk&&(L.querySelector('.nqp.on,.nchap.on')||(SEL&&L.querySelector(`.qchw[data-ch="${SEL}"]`)));L.__sk=_sk;if(on){   /* 選んでいる所へ自動で寄せるのは、選んだものが変わったときだけ */const go=(n)=>{try{const r=on.getBoundingClientRect(),lr=L.getBoundingClientRect();if(!lr.height||!r.height){if(n<8)setTimeout(()=>go(n+1),150);return;}if(r.top<lr.top||r.bottom>lr.bottom)L.scrollTop+=r.top-lr.top-60;}catch(e){}};go(0);}
  if(FOCUS_TGT&&FLT==='all'){const fe=L.querySelector(`.qchw[data-ch="${FOCUS_TGT}"]`);FOCUS_TGT=null;if(fe){const go2=(n)=>{try{const r=fe.getBoundingClientRect(),lr=L.getBoundingClientRect();if(!lr.height||!r.height){if(n<8)setTimeout(()=>go2(n+1),150);return;}if(L.scrollHeight>L.clientHeight+4)L.scrollTop+=r.top-lr.top-60;else fe.scrollIntoView({block:'center'});}catch(e){}};go2(0);}}}   /* 2026-11-17 開いた直後（画面の大きさがまだ0）でも、出てから寄せる */
 const inpart=v=>{if(v)root.setAttribute('data-inpart','');else root.removeAttribute('data-inpart');};
 if(PV)root.setAttribute('data-pv','');   /* 2026-11-18 川上さん 19:45 質問E：生徒の画面は幅に関係なく、回を開いたら左の一覧を隠す（［← 一覧］で戻す）。先生のプレビュー（data-pv）は見比べるので残す */
 function render(){LDTOK++;inpart(NOL||!!SEL||VIEW==='ct');drawLeft();if(!SEL&&NOL){API=null;M.innerHTML='';return;}if(!SEL){API=null;M.innerHTML='<div class="card"><div class="cv-note" style="margin:0">左の一覧から、学校で習ったパートを選ぼう。青いマスが、次にやる回。</div></div>';return;}
  if(VIEW==='struct')return drawStruct();
  if(VIEW==='nys')return drawNyStruct();
  if(VIEW==='cover'){const p=P_(SEL);if(p&&p.ready)return openRound(SEL,nextR(SEL));return drawStruct();}}
 const BACKB=`<button class="back mback" data-home="1">← ぐるぐるの一覧</button>`;
 const toList=()=>{if(NOL){try{opt.onClose&&opt.onClose();}catch(e){}return;}SEL=null;VIEW='cover';CUR_R=null;render();};
 const bindHome=()=>M.querySelectorAll('[data-home]').forEach(b=>b.onclick=toList);
 /* ===== 問題はまだのパート：単元表の型（A・B・C の q1〜q7） ===== */
 function partOf(id){for(const b of BOOKS())for(const p of b.parts)if(p.id===id)return {b,p};return null;}
 function drawStruct(){const o=partOf(SEL);if(!o){M.innerHTML='';return;}const {p}=o,c=p.cu||{};
  if(o.b.subj==='en'){M.innerHTML=`${BACKB}<div class="card"><div class="hdb">${HDBLK(p.id,'<span class="st-badge">問題はまだ</span>')}</div><div class="cv-note">このパートの問題は、まだありません。</div></div>`;bindHome();return;}   /* 2026-11-03 ぐるぐる英語 */
  const q=(L_,k)=>((c[L_]||{})['q'+k]||'');
  const kq=Math.max(7,...['A','B','C'].map(L_=>Object.keys(c[L_]||{}).filter(x=>/^q\d+$/.test(x)).length));let tr='';for(let k=1;k<=kq;k++)tr+=`<tr class="${k<=3?'rv':''}"><td class="no">(${k})</td><td>${q('A',k)}</td><td>${q('B',k)}</td><td>${q('C',k)}</td></tr>`;
  const nt=[c.forest?`元にしたページ：フォレスタ ${c.forest}`:'',c.teiki?`定期テスト：${c.teiki}`:'',c.note?`メモ：${c.note}`:''].filter(Boolean);
  M.innerHTML=`${BACKB}<div class="card"><div class="hdb">${HDBLK(p.id,'<span class="st-badge">問題はまだ</span>')}</div>
   <div class="cv-l">ぐるぐるの型（単元表。A1＝A2・B1＝B2・C1＝C2）。(1)(2) は基礎計算、(3) は前の単元・前の学年、(4)〜(7) はこのパート</div>
   <div style="overflow-x:auto"><table class="st-tb"><tr><th></th><th>A</th><th>B</th><th>C</th></tr>${tr}</table></div>
   ${nt.map(x=>`<div class="st-note">${x}</div>`).join('')}</div>`;KX(M);bindHome();}
 function drawNyStruct(){const q=NY_(SEL);if(!q){M.innerHTML='';return;}
  M.innerHTML=`${BACKB}<div class="card"><div class="hdb">${HDBLK(q.id,'<span class="st-badge">問題はまだ</span>')}</div><div class="cv-note">このパターンの問題は、まだありません。</div></div>`;KX(M);bindHome();}
 /* ===== ぐるぐるの回（入口・解く・採点・解説・解き直し・類題）＝ggMount ===== */
 /* ノートの書き方の絵：img/gg/*.svg を <img> で出す（ジョブスの決め 4：要るときだけ読む。画面に出たときにブラウザが読み、あとはキャッシュ）。opt.imgBase＝img の前に付ける場所（省くと ''）、opt.libV＝?v= の版 */
 const NOTE_K=['start','fix','r0','r1','r2'];
 function noteSvg(id){if(opt.noteImg===false)return null;const pn=P_(id);const e=(pn&&pn.note==='e')||/^m1u1p/.test(id)?'e_':'';   /* 2026-12-07 ノートの絵の種類はデータ（表紙の行の gg.note）で決める。中1 小学校の総復習は今までどおり */const src=k=>(opt.imgBase||'')+'img/gg/'+e+k+'.svg'+(opt.libV?'?v='+opt.libV:'');
  const o={};NOTE_K.forEach(k=>{o[k]=`<img src="${src(k)}" alt="" decoding="async" style="display:block;width:100%;height:auto${/^r/.test(k)?';max-width:300px':''}">`;});return o;}
 /* 類題の結果 {ty,k,o,p,r} に、その類題の words の id（w）を足して送る（2026-11-02 段3・gg_rui_log の word_id） */
 const ruiW=(id,L)=>{const p=P_(id);return (L||[]).map(r=>{const a=p&&p.rui&&p.rui[r.ty];const q=a&&a.length?a[(+r.k||0)%a.length]:null;return q&&q.wid?Object.assign({},r,{w:q.wid}):r;});};
 function onRec(kind,id,R,rowId,key,S,submit,res){if(PV)return;raw.set(key,JSON.stringify(S));if(opt.onRecord){try{const S2=(kind==='round'&&S&&S.redo_res&&S.redo_res.length)?Object.assign({},S,{redo_res:ruiW(id,S.redo_res)}):S;opt.onRecord({kind,rowId,pid:id,r:R,state:S2,submit:!!submit,res:res||null});}catch(e){}}}
 function wsHead(extra){return `${extra?`<div class="wshead noprint">${extra}</div>`:''}<div id="host"></div>`;}   /* 2026-12-15 川上さん Z（「一覧はこれだけで1行占有してて無駄」）：［← 一覧］は解く画面の教材名の行に入れる（opt.backList＝toList を tokuMount に渡す。NOL のときは渡さない＝Mア のまま出さない） */
 /* 2026-11-03 ぐるぐる：先生のプレビューの上の帯の［確かめる］（PVB・bindPv）は外した（決まり §0c 解説の決まり 24） */
 /* 問題をあとで読む：開く前に、まだ読んでいない行を opt.loadParts で読む。読んでいるあいだに別の所を押したら、読み終わっても開かない（LDTOK） */
 const esc_=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function ctBackRU(c,rs){const L=[];rs.forEach(R=>{const T=c.rounds[R];if(!T||!T.items)return;T.items.forEach(it=>[it].concat(it.steps||[]).forEach(x=>{const m=/^gg:([^:]+):/.exec(x.back||'');const q=m&&P_(m[1]);if(q&&q.rowIds.RU&&!(q.ld||{}).RU&&!L.includes(q.rowIds.RU))L.push(q.rowIds.RU);}));});return L;}
 function needOf(kind,id,R){if(!LZ)return {L:[]};
  if(kind==='part'){const p=P_(id);if(!p)return {L:[]};const L=RS.filter(r=>p.rowIds[r]&&!(p.ld||{})[r]).map(r=>p.rowIds[r]);if(p.rowIds.RU&&!(p.ld||{}).RU)L.push(p.rowIds.RU);return {L,backs:false};}
  const c=CT_(id);if(!c)return {L:[]};const rs=R?[R]:CT_RS.filter(x=>c.rounds[x]);const L=rs.filter(r=>c.rowIds[r]&&!(c.ld||{})[r]).map(r=>c.rowIds[r]);
  return L.length?{L,backs:true}:{L:ctBackRU(c,rs),backs:false};}
 /* 2026-11-15 開く速さ：読み込み中・読み終わった行を覚える（PEND）。先読み（prefetch）と開くときの読み込みが重なっても2回読まない */
 const PEND={};
 function loadL(L,backs){const w=L.filter(x=>PEND[x]).map(x=>PEND[x]),need=L.filter(x=>!PEND[x]);let p=Promise.resolve();
  if(need.length){p=Promise.resolve().then(()=>opt.loadParts(need,{backs})).then(ws=>{ggFillWords(GG,ws||[]);});need.forEach(x=>{PEND[x]=p;});p.catch(()=>{need.forEach(x=>{if(PEND[x]===p)delete PEND[x];});});}
  return Promise.all([p].concat(w));}
 function prefetch(kind,id){try{const n=needOf(kind,id);if(n.L&&n.L.length)loadL(n.L,!!n.backs).catch(()=>{});}catch(e){}}
 /* 一覧を出したら、続きのパート（解き始めて全部は終わっていない最初のパート）を先に読む */
 function prefetchNext(){if(!LZ)return;const all=BOOKS().filter(b=>b.grade===GR&&b.subj===SUBJ);for(const b of all)for(const p of b.parts){if(!p.ready)continue;const st=RS.filter(R=>hasR(p.id,R)).map(R=>rState(p.id,R).k);if(st.some(k=>k!=='mada')&&st.some(k=>k!=='done')){prefetch('part',p.id);return;}}}
 function withData(kind,id,R,go){const n=needOf(kind,id,R);if(!n.L.length)return go();const tk=++LDTOK;
  M.innerHTML=`${BACKB}<div class="card">${(typeof window.ktLoadHtml_==='function')?window.ktLoadHtml_('問題を読み込み中…',{tip:true}):'<div class="cv-note" style="margin:0">問題を読み込み中…</div>'}</div>`;bindHome();
  loadL(n.L,!!n.backs).then(()=>{
   if(tk!==LDTOK)return;go();})
  .catch(e=>{if(tk!==LDTOK)return;try{window.__kwtCaught&&window.__kwtCaught('ぐるぐるの問題を開く',e);}catch(_){}   /* 2026-12-11 画面に出したエラーも知らせに入れる（index.html の __kwtCaught・先生画面には無いので何もしない） */
  M.innerHTML=`${BACKB}<div class="card"><div class="cv-note" style="margin:0;color:var(--tk-ng-ink)">問題を読めませんでした（${esc_(e&&e.message||e)}）。もう一度、左の一覧から開いてください。</div></div>`;bindHome();});}
 let KEKKA=0;   /* 2026-12-22 学習履歴：open・openCt の3つ目の引数 {kekka:1}＝入口を出さず前の結果から開く（解く画面の部品の toKekka）。1回だけ */
 const KK=o=>{if(KEKKA){KEKKA=0;o.toKekka=1;}return o;};
 /* 社会の回（2026-12-30）：解く画面は shakai.html（図で説明 → 要点まとめ → 問題）。枠の中に開き、記録はぐるぐると同じ口（onRec → gg_submit・gg_state）で送る。生徒アプリも先生のプレビューもここ1か所 */
 function openSo(id,R){const p=P_(id),row=rowOf(id,R),key=tkey(id,R),sid=(/^kwtgg_(.+)_$/.exec(PFX)||[])[1]||'';if(p.grade)GR=p.grade;SUBJ='so';VIEW='ws';SEL=id;CUR_R=R;drawLeft();inpart(true);API=null;LDTOK++;
  window.ktSkHost={sid:PV?'':sid,get:()=>PV?null:tGet(id,R),put:(k,S,res)=>{if(k===row)onRec('round',id,R,row,key,S,!!res,res);},fx:()=>{try{opt.resFx&&opt.resFx('done');}catch(e){}},close:toList};
  M.innerHTML=(NOL?'':BACKB)+`<iframe class="sofr" title="${esc_(p.name)}" src="shakai.html?k=${encodeURIComponent(row)}${PV?'&pv=1':''}${KEKKA?'&kk=1':''}&v=${encodeURIComponent(opt.libV||'')}" style="display:block;border:0;width:100%;background:#dfe3ea"></iframe>`;KEKKA=0;if(!NOL)bindHome();
  const f=M.querySelector('.sofr'),ov=root.closest?root.closest('#ws-host'):null,fit=()=>{if(!f.isConnected){removeEventListener('resize',fit);return;}
   if(ov){const c=getComputedStyle(ov),a=root.getBoundingClientRect(),b=ov.getBoundingClientRect();f.style.margin='0';f.style.position='absolute';f.style.left=(b.left-a.left+ov.scrollLeft)+'px';f.style.top=(b.top-a.top)+'px';f.style.width=ov.clientWidth+'px';f.style.height=ov.clientHeight+'px';ov.scrollTop=0;}
   else f.style.height=Math.max(520,innerHeight-f.getBoundingClientRect().top-14)+'px';};
  fit();setTimeout(fit,300);addEventListener('resize',fit);}
 function openRound(id,R){const p=P_(id);if(!p)return;if(SJ_(p)==='so'){openSo(id,R);return;}if(p.grade)GR=p.grade;if(SJS.includes(SJ_(p)))SUBJ=SJ_(p);VIEW='ws';SEL=id;CUR_R=R;drawLeft();inpart(true);API=null;withData('part',id,null,()=>openRound_(id,R));}
 function openRound_(id,R){const p=P_(id);if(!p)return;if(p.grade)GR=p.grade;VIEW='ws';SEL=id;CUR_R=R;drawLeft();inpart(true);
  const items=CL(p.rounds[R]);
  const H=HD(id);const rowId=rowOf(id,R);const EN=SJ_(p)==='en';const T={k:'X',min:p.min||10,name:CALL(id,R),ver:R,test:true,pt:GPTof(id),ins:'正しいものを選ぼう',items,part_id:rowId};
  const cards=((p.point&&p.point.sections)||[]).flatMap(s=>s.cards).map(c=>({h:c.h,rows:c.rows}));
  /* 2026-11-03 ぐるぐる：入試パターンは単元の番号が 0＝アプリの小見出し（BOOK＋丸数字＋名前）が「入試パターン undefined…」になっていた（段3 から）。入試パターンは UNIT_TITLE に「単元」を付けず、本の名前（book）にパターンの名前を入れる */
  const D={UNIT_TITLE:H.ny?H.main:'単元'+H.k+' '+H.main,PATS:[{no:p.no,name:H.main,point:{title:'ポイント',cards},parts:[{k:'W',wu:true,name:'ポイント',part_id:'gp_'+p.id,items:[{q:'',steps:[{s:'',c:['ア','イ'],a:0,w:[]}]}]}]}],TEST:T,POOL:{}};
  M.innerHTML=wsHead();if($id('wsb'))$id('wsb').onclick=toList;   /* 2026-12-15 川上さん「Mア」：ホームの中で開く形（NOL）では［← 一覧］を出さない＝上の［戻る］［ホーム］と同じ所へ行くボタンが2つあった */
  const host=$id('host');host.classList.toggle('dkhost',isDark());
  const key=tkey(id,R);
  const SN=p.sjn||SJN[SJ_(p)]||'数学';
  const o={backList:NOL?null:toList,katexCss:KCSS,dark:isDark(),book:H.ny?p.grade+SN+' 入試パターン '+H.main:p.grade+SN+' '+p.unit,shuffle:false,innerBack:false,tkey:key,startPid:T.part_id,
   guru:{id,no:p.no,name:p.name,hd:H,unit:p.grade+SN+'　'+p.unit,catch:p.catch,cover:false,pointDone:true,examples:p.cover,onEntry:()=>openRound(id,R),kiso:p.kiso||{},kubun:p.kubun||null,noteSvg:EN?null:noteSvg(id),types:p.types,rui:p.rui,onNext:r=>{const t=String(r||''),k=t.indexOf('|'),i2=k>0?t.slice(0,k):id,r2=k>0?t.slice(k+1):t,go=x=>openRound(i2,x);if(opt.kyoMada)opt.kyoMada((P_(i2)||{}).rowIds,r2,go);else go(r2);},nextOf:x=>GNX_(id,x)}};   /* 2026-11-19 Nア nextOf＝採点画面の次の回 */
  if(EN){o.en=true;o.guru.en={meta:p.meta||''};if(opt.audioBase)o.audioBase=opt.audioBase;}   /* 2026-11-03 ぐるぐる英語 */
  if(PV)Object.assign(o,{preview:true});
  else{Object.assign(o,{live:true,resumeKey:PFX+'res_'+id+R});if(opt.resFx)o.resFx=(lv,x)=>{try{opt.resFx(lv,x);}catch(e){}};
   if(opt.onRecord||opt.tstateOf)Object.assign(o,{tstate:tGet(id,R),onTestSubmit:(pid,S,res)=>onRec('round',id,R,rowId,key,S,true,res),onTestState:(pid,S)=>onRec('round',id,R,rowId,key,S,false)});}
  API=ggMount(host,D,KK(o));appImp(host,!!p.imp,'part');   /* 2026-11-03 ぐるぐる 重要マーク ◆（表紙・帯・完了） */
  host.addEventListener('click',()=>setTimeout(()=>{if(VIEW==='ws'&&SEL===id)drawLeft();},400));}
 /* ===== 章まとめテスト（1単元に 基礎・利用。A-1・A-2・B-1・B-2。1回20問前後・80点で合格）。解く画面・採点・合格・直しは ws_app と同じ（opt.guru なし） ===== */
 const CT_RS=['A1','A2','B1','B2'];
 const CT_=id=>(GG.cts||[]).find(c=>c.id===id)||null;
 const ctRow=(c,R)=>c.rowIds&&c.rowIds[R]||('gg_'+c.id+'_'+R);
 const ctKey=(id,R)=>PFX+'ct_'+id+R;
 const ctGet=(id,R)=>{const c=CT_(id);if(!PV&&opt.tstateOf&&c){const s=opt.tstateOf(ctRow(c,R));if(s!==undefined)return s;}try{return JSON.parse(raw.get(ctKey(id,R))||'null');}catch(e){return null;}};
 /* 2026-12-08 川上さん 12:10「ア」：小学生の本は「単元テスト」、中学生は「章まとめテスト」（仕組みは1つ・名前は本の学年で切りかえる＝この CTW の1か所。決まり＝ぐるぐる_作り方の決まり.md 58 の下） */
 const ctTag=(c,R)=>`${c.unit} ${ctSho(c)?'単元テスト':'章まとめ '+c.kind}${R?' '+RD(R):''}`;
 const ctNq=(c,R)=>{const T=c.rounds[R];return T?(T.items?T.items.reduce((n,it)=>n+(it.ren?it.steps.length:1),0):(T.nq||0)):0;};   /* 問題をまだ読んでいないときは行の nq */
 function ctState(c,R){const S=ctGet(c.id,R);if(!S||S.got==null)return {k:'mada'};if(S.pass)return {k:'pass',S};
  const a=[];((c.rounds[R]&&c.rounds[R].items)||[]).forEach(it=>(it.ren?it.steps:[it]).forEach(st=>a.push(st.a)));
  const w=a.map((x,j)=>(S.ans||[])[j]!==x?j:-1).filter(j=>j>=0);const dn=w.every(j=>(S.seen||{})[j])&&(!w.length||((S.v===2?!!S.note:true)&&(!S.nq||S.redo)));
  return {k:dn?'done':'fx',S};}
 function ctLeftRow(c,oc,nop){   /* nop＝絞り込み「章まとめテスト」の中＝全部が章まとめなので札は出さない（色の帯だけ）2026-11-15 */const rs=CT_RS.filter(R=>c.rounds[R]);const sts=rs.map(R=>ctState(c,R));const ps=rs.find((R,i)=>sts[i].k==='pass');const T0=c.rounds[rs[0]]||{};
  const tag=st=>{if(st.k==='mada')return '';const f=window.ktFuda.kai(true,st.k,st.S.got+'点');return st.k==='pass'?window.ktFuda.done(f.txt,IC.ck):`<span class="utag${st.k==='fx'?' warn':''}">${IC.pen}<span>${f.txt}<small>${f.sm}</small></span></span>`;};
  const nx=rs[sts.findIndex(x=>x.k==='fx'||x.k==='mada')]||rs[sts.findIndex(x=>x.k!=='pass')]||rs[0];
  const row=(R,i)=>`<div class="nqp ${sts[i].k==='pass'?'cd':sts[i].k==='fx'?'cf':''} ${!ps&&R===nx?'cn':''} ${VIEW==='ct'&&SEL===c.id&&CUR_R===R?'on':''}" data-ct="${c.id}" data-cr="${R}"><div class="nqp-nm"><span class="rn ${/2$/.test(R)?'r2':'r1'}">${RD(R)}</span>${!ps&&R===nx?`<small class="nwl">${sts[i].k==='fx'?'続きから':'つぎ'} →</small>`:''}</div>${tag(sts[i])}</div>`;   /* 2026-11-27 マスの矢印をなくし、青く塗るのは次の1マスだけ */
  const nm=String(c.name).replace(/^(章まとめテスト|単元テスト)\s*/,'')||c.unit;
  return `<div class="qchw ctw gkct ${oc.includes(c.id)?'open':''}" data-ch="${c.id}"><div class="nchap" data-tg="${c.id}"><div class="ncf-nm">${nop?'':GKPC(c.grade)}<span class="gkn">${IMPS(c.imp)}${nm}</span><small>1回 ${ctNq(c,rs[0])}問・${T0.min||30}分・80点で合格</small>${DOTS(sts.map(x=>x.k==='pass'),'d4',rs)}</div>${ps?`<span class="ncf-done">${IC.ok}</span>`:''}<span class="ncf-arw">${IC.dn}</span></div>`
   +`<div class="nqparts">${PAIRS(rs,row)}</div></div>`;}
 /* 戻る所（back）：前の単元ワークシートの番号（m2c3u5p1 など）は外す。'gg:{パートid}:{型,型}' は類題をつなぐ所として残す */
 function ctNoBack(T){let n=0;const bad=b=>b&&!/^gg:/.test(b);T.items.forEach(it=>{if(bad(it.back)){n++;delete it.back;}(it.steps||[]).forEach(st=>{if(bad(st.back)){n++;delete st.back;}});});return n;}
 /* 章まとめテストの類題：back ごとに、そのパートのぐるぐるの類題（rui）を POOL の形 {q, steps:[{s,c,a,w}]} にして渡す。名前（BACKN）＝「1次方程式 ② 方程式の解き方」 */
 const RUI_GH0='次の問いに答えなさい。';
 function ctPool(T){const pool={},nm={};
  const add=k=>{if(!k||!/^gg:/.test(k)||pool[k])return;const [,pid,ts]=k.split(':');const p=P_(pid),h=HD(pid);if(!p||!h||!p.rui)return;
   const L_=[];ts.split(',').forEach(t=>(p.rui[t]||[]).forEach(it=>{if(!Array.isArray(it.c)||it.a==null)return;
    L_.push({q:(it.gh&&it.gh!==RUI_GH0?`<div style="margin:0 0 6px">${it.gh}</div>`:'')+it.q,steps:[{s:it.ins||'',c:it.c.slice(),a:it.a,w:(it.w||[]).slice(),g1:it.g1}]});}));
   if(!L_.length)return;pool[k]=L_;nm[k]=`${h.unit} ${h.maru} ${h.main}`;};
  T.items.forEach(it=>{add(it.back);(it.steps||[]).forEach(st=>add(st.back));});
  T.items.forEach(it=>{if(it.back&&!pool[it.back])delete it.back;(it.steps||[]).forEach(st=>{if(st.back&&!pool[st.back])delete st.back;});});
  return {pool,nm};}
 function ctTest(c,R){const T=CL(c.rounds[R]);T.part_id=ctRow(c,R);T.tag=ctTag(c,R);T.range=ctSho(c)?`単元テスト ${c.unit}`:`章まとめテスト ${c.kind} ${c.rng}`;T.vers=CT_RS.filter(x=>c.rounds[x]);T.lb='ぐるぐる';ctNoBack(T);const pb=ctPool(T);T.__pool=pb.pool;T.__nm=pb.nm;return T;}
 function ctOnState(c,R,S,first,res){const was=!!((ctGet(c.id,R)||{}).pass);onRec('ct',c.id,R,ctRow(c,R),ctKey(c.id,R),S,first,res);
  if(S&&S.pass&&!was&&opt.ctFx){try{opt.ctFx(S.got>=100?'perfect':'mid',{t:S.got>=100?'全問正解':'合格',score:S.got});}catch(e){}}}
 function ctMount(host,c,R){const T=ctTest(c,R),pool=T.__pool,nm=T.__nm;delete T.__pool;delete T.__nm;
  host.classList.toggle('dkhost',isDark());
  const o={backList:NOL?null:toList,katexCss:KCSS,dark:isDark(),book:c.grade+ctSN(c)+' '+c.unit,shuffle:false,innerBack:false,tkey:ctKey(c.id,R),startPid:T.part_id,en:SJ_(c)==='en',audioBase:opt.audioBase,
   rangePass:()=>{const r=CT_RS.find(x=>{const S=ctGet(c.id,x);return S&&S.pass;});return r?RD(r):null;}};
  if(PV)o.preview=true;else Object.assign(o,{live:true,tstate:ctGet(c.id,R),onTestSubmit:(pid,S,res)=>ctOnState(c,R,S,true,res),onTestState:(pid,S)=>ctOnState(c,R,S,false)});
  return ggMount(host,{UNIT_TITLE:c.ut,PATS:[],TEST:T,POOL:pool,BACKN:nm},KK(o));}
 function openCt(id,R){const c=CT_(id);if(!c)return;R=c.rounds[R]?R:CT_RS.find(x=>c.rounds[x]);if(c.grade)GR=c.grade;if(SJS.includes(SJ_(c)))SUBJ=SJ_(c);VIEW='ct';SEL=id;CUR_R=R;drawLeft();inpart(true);API=null;withData('ct',id,R,()=>openCt_(id,R));}
 function openCt_(id,R){const c=CT_(id);if(!c)return;R=c.rounds[R]?R:CT_RS.find(x=>c.rounds[x]);if(c.grade)GR=c.grade;VIEW='ct';SEL=id;CUR_R=R;
  {const o=OPEN.get('ch')||DEF_CH();if(!o.includes(id)){o.push(id);OPEN.set('ch',o);}const ob=OPEN.get('bk')||DEF_BK();if(!ob.includes(c.ukey)){ob.push(c.ukey);OPEN.set('bk',ob);}}
  drawLeft();inpart(true);
  M.innerHTML=wsHead();if($id('wsb'))$id('wsb').onclick=toList;   /* 2026-12-15 川上さん「Mア」：ホームの中で開く形（NOL）では［← 一覧］を出さない＝上の［戻る］［ホーム］と同じ所へ行くボタンが2つあった */
  const host=$id('host');API=ctMount(host,c,R);appImp(host,!!c.imp,'ct');   /* 2026-11-03 ぐるぐる 重要マーク ◆ */
  host.addEventListener('click',()=>setTimeout(()=>{if(VIEW==='ct'&&SEL===id)drawLeft();},400));}
 /* 2026-11-03 ぐるぐる：確かめる画面（rvW の形・openReview・drawReview・rvEntries・RVP・rvW・rvRow）は外した（決まり §0c 解説の決まり 24。モックの叩き台の点検用だった） */
 /* 2026-11-03 ぐるぐる印刷（先生画面）：紙を組むためだけのアプリを、見えない host に置く。画面（左の一覧・M）にはさわらない。
    load(kind,id,R)＝その回の問題をまだ読んでいなければ読む（Promise）。paper(kind,id,R,host)＝ggMount の返り（paperHtml(解答解説か)・K(要素) を使う）。
    kind＝'part'（通常回・入試パターン）｜'ct'（章まとめテスト）。通常回はテストの形（T.test）で置き、paperHtml(true) が「問題・正解・解説」の解答解説になる */
 function paperLoad(kind,id,R){const n=needOf(kind,id,R);if(!n.L.length)return Promise.resolve();return loadL(n.L,!!n.backs).then(()=>{});}
 function paperMount(kind,id,R,host){
  if(kind==='ct'){const c=CT_(id);if(!c||!c.rounds[R]||!c.rounds[R].items)return null;const T=ctTest(c,R);delete T.__pool;delete T.__nm;
   return ggMount(host,{UNIT_TITLE:c.ut,PATS:[],TEST:T,POOL:{}},{katexCss:KCSS,dark:false,book:c.grade+ctSN(c)+' '+c.unit,shuffle:false,innerBack:false,tkey:'ggpp_'+c.id+R,startPid:T.part_id,en:SJ_(c)==='en',audioBase:opt.audioBase,preview:true});}
  const p=P_(id);if(!p||!p.rounds[R])return null;const H=HD(id);const SN=p.sjn||SJN[SJ_(p)]||'数学';
  const T={k:'X',min:p.min||10,name:CALL(id,R),ver:R,test:true,pt:GPTof(id),ins:'正しいものを選ぼう',items:CL(p.rounds[R]),part_id:rowOf(id,R),gr:1,at:Object.assign((!H.ny&&window.ggPaper&&ggPaper.RTT)?ggPaper.RTT(H,{sj:SN}):{k:`${H.grade}${H.sjn||SN}<b>ぐるぐる</b>`,tt:H.ny?`${H.unit} <span class="mr">${H.maru||''}</span>`:H.unit,ps:`${H.main}${H.sub?` <small>（${H.sub}）</small>`:''}`},{rd:RD(R)})};   /* at＝紙の頭（kyotsu/kami_atama.js の ktAtH）に渡す中身。問題用紙（guru/gg_paper.js の round）と同じ（番号の箱と QR はない）。2026-12-20 川上さん 20:39「Aア」 */
  return ggMount(host,{UNIT_TITLE:H.ny?H.main:'単元'+H.k+' '+H.main,PATS:[],TEST:T,POOL:{}},{katexCss:KCSS,dark:false,book:H.ny?p.grade+SN+' 入試パターン '+H.main:p.grade+SN+' '+p.unit,shuffle:false,innerBack:false,tkey:'ggpp_'+id+R,startPid:T.part_id,en:SJ_(p)==='en',audioBase:opt.audioBase,preview:true});}
 /* 2026-12-12 ホームの一覧の元（noList のとき index.html が描く）：本（単元）ごとに、パート・入試パターン・章まとめテストの行を一覧と同じ順で。回の状態の読み方は上の rState・ctState の1つ（一覧と解く画面で同じ） */
 const KAI=(ct,k,v)=>{const f=window.ktFuda.kai(ct,k,v);return {txt:f.txt,sm:f.sm};};
 const rMod=(id,rs)=>{const st=rs.map(R=>hasR(id,R)?rState(id,R):null),all=st.every(x=>!x||x.k==='done'),nx=rs.find((R,i)=>st[i]&&st[i].k!=='done')||null,nw=rs.find((R,i)=>st[i]&&st[i].k==='fx')||nx;
  return rs.map((R,i)=>{const x=st[i];if(!x)return {R,lab:RD(R),k:'soon'};const pt=x.S?Math.round((x.S.got||0)/GPTof(id)):null;
   return {R,lab:RD(R),k:x.k,at:x.S?x.S.at||'':'',...KAI(false,x.k,pt+'/'+GNof(id)+'問'),nw:!all&&R===nw,nwl:!all&&R===nw?(x.k==='fx'?'続きから':'つぎ'):''};});};
 const cMod=c=>{const rs=CT_RS.filter(R=>c.rounds[R]),sts=rs.map(R=>ctState(c,R)),ps=rs.find((R,i)=>sts[i].k==='pass'),nx=rs[sts.findIndex(x=>x.k==='fx'||x.k==='mada')]||rs[sts.findIndex(x=>x.k!=='pass')]||rs[0];
  return rs.map((R,i)=>{const x=sts[i];return {R,lab:RD(R),k:x.k,at:x.S?x.S.at||'':'',...KAI(true,x.k,x.k==='mada'?'':x.S.got+'点'),nw:!ps&&R===nx,nwl:!ps&&R===nx?(x.k==='fx'?'続きから':'つぎ'):''};});};
 /* 社会の入試パターンは、ふつうのパートの形（名前のおしりに（入試パターン））で入っている。一覧では数学の入試パターンと同じ行（緑の帯・札）で出し、「できた」の数にも入れない（2026-12-30 22:14 川上さん「なんで他の教科と合わせてないの？」） */
 function model(){const NY=GG.ny||[];
  return BOOKS().map(b=>{const rows=[];
   b.parts.forEach((p,pi)=>{const sn=soNy(b,p),tk=b.subj==='so'&&/（定期テスト対策）$/.test(p.name),x=NMS(b.subj==='so'?String(p.name).replace(/（(通常回|定期テスト対策|入試パターン)）$/,''):p.name),kg=b.parts.slice(0,pi).filter(y=>!y.kaiwa&&!soNy(b,y)).length;
    rows.push({t:sn?'ny':'part',tk,de:p.de||0,field:sn?b.unit:'',id:p.id,no:p.no,pno:PNOT(p),maru:p.kaiwa||sn?'':(MARU[kg]||'('+p.no+')'),kaiwa:!!p.kaiwa,main:x.main,sub:x.sub,imp:!!p.imp,ready:!!p.ready,soon:b.subj==='en'?'問題はまだ':'ぐるぐるの型だけ（問題はまだ）',rounds:p.ready?rMod(p.id,b.subj==='so'?RS_ALL.filter(R=>hasR(p.id,R)):p.kaiwa?RS_ALL.slice(0,4):RS_ALL):[],fin:p.ready&&(b.subj==='so'?RS_ALL.filter(R=>hasR(p.id,R)).slice(0,2):['A1','A2']).every(R=>rState(p.id,R).k==='done')});
    NY.filter(q=>q.after===p.id).forEach(q=>{const y=NMS(q.name),rd=!!(q.ready&&P_(q.id));rows.push({t:'ny',field:q.field||'',id:q.id,pno:PNOT(q),main:y.main,sub:y.sub,ready:rd,soon:'問題はまだ',rounds:rd?rMod(q.id,RS_ALL):[]});});
    b.cts.filter(c=>c.after===p.id).forEach(c=>{const rs=CT_RS.filter(R=>c.rounds[R]),T0=c.rounds[rs[0]]||{};rows.push({t:'ct',id:c.id,name:String(c.name).replace(/^(章まとめテスト|単元テスト)\s*/,'')||c.unit,tw:CTW(c.grade),imp:!!c.imp,nq:ctNq(c,rs[0]),min:T0.min||30,ready:true,rounds:cMod(c)});});});
   const rdy=b.parts.filter(p=>p.ready&&!soNy(b,p));
   return {key:b.key,subj:b.subj,grade:b.grade,unit:b.unit,ui:b.ui,lin:b.lin,sjn:((GG.units||[]).find(u=>u.key===b.key)||{}).sjn||'',nPart:b.parts.filter(p=>!p.kaiwa&&!soNy(b,p)).length,fin:rdy.filter(p=>(b.subj==='so'?RS_ALL.filter(R=>hasR(p.id,R)).slice(0,2):['A1','A2']).every(R=>rState(p.id,R).k==='done')).length,rdy:rdy.length,rows};});}
 /* 前に解いた所（2026-11-26 修正メモ箱「前にやったところの続きから開いてる状態にしてほしい」の focusLast と同じ決め方）：その学年・教科でいちばん新しく解いたパート。A教室・A宿題まで終わっていれば次のパート */
 function lastAt(g,sj){const sv=SUBJ;SUBJ=sj;try{const p=LASTP(g);if(!p)return null;let id=p.id;if(['A1','A2'].every(R=>!hasR(id,R)||rState(id,R).k==='done')){const u=GG.units.find(v=>v.parts.some(x=>x.id===id));if(u){const k=u.parts.findIndex(x=>x.id===id);let nx=u.parts[k+1];if(!nx){const us=GG.units.filter(v=>v.grade===u.grade&&SJ_(v)===SJ_(u));const nu=us[us.indexOf(u)+1];nx=nu&&nu.parts[0];}if(nx&&P_(nx.id)&&P_(nx.id).ready)id=nx.id;}}return id;}finally{SUBJ=sv;}}
 render();
 return {render,model,lastAt,prefetchNext,prefetch,open:(id,R,x)=>{KEKKA=(x&&x.kekka)?1:0;try{const bk=BOOKS().find(b=>b.parts.some(x=>x.id===id));const ob=OPEN.get('bk')||DEF_BK();if(bk&&!ob.includes(bk.key)){ob.push(bk.key);OPEN.set('bk',ob);}const oc=OPEN.get('ch')||DEF_CH();if(!oc.includes(id)){oc.push(id);OPEN.set('ch',oc);}}catch(e){}openRound(id,R||nextR(id));},   /* 2026-11-17 外から開いたとき（［更新］のあと・紙の QR）その単元の本も開く＝左の一覧に選んだパートが出る */openCt:(id,R,x)=>{KEKKA=(x&&x.kekka)?1:0;openCt(id,R);},state:()=>({SEL,VIEW,CUR_R,GR,FLT}),back:()=>{try{if(API&&API.back&&API.back())return true;}catch(e){}if(NOL)return false;if(SEL||VIEW==='ct'){SEL=null;VIEW='cover';CUR_R=null;render();return true;}return false;},   /* 2026-12-11 川上さん：上の［戻る］は1つ前へ（回の中→回の入口→ぐるぐるの一覧→ホーム） */app:()=>API,paperLoad,paperMount,
  destroy:()=>{API=null;sh.innerHTML='';if(PV)Object.keys(localStorage).filter(k=>/^ggpv_/.test(k)).forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});}};
};
/* 記録をサーバーに送る形（2026-11-02 段3・生徒にはまだ出していない＝student.html はまだ使っていない）
   var B=ggRecBridge(call, records)：call(送るもの)＝Promise({ok,data})（student.html の call）・records＝GAS の gg_records の data.records（{回の行id:{state,…}}）
   ggShellMount(root, GG, {tstateOf:B.tstateOf, onRecord:B.onRecord, …})
   提出（ev.submit）＝gg_submit、それ以外（解説を見た・ノート・類題・完了）＝gg_state。同じ回の行は順番に送る（提出が届く前に直しを送らない）。
   送れなかったときの送り直し（student.html の未送信キュー）は、生徒に出すときにつなぐ。B.last＝最後の返事（確かめ用） */
window.ggRecBridge=function(call,records){
 const R=records||{},Q={},P={},W={};let n=0;
 const B={records:R,last:null,
  tstateOf:id=>R[id]?R[id].state:undefined,
  onRecord:ev=>{if(!ev||!ev.rowId)return;R[ev.rowId]=Object.assign(R[ev.rowId]||{},{state:ev.state});
   const body=ev.submit?{action:'gg_submit',part_id:ev.rowId,state:JSON.stringify(ev.state),score:ev.res&&ev.res.score,correct:ev.res&&ev.res.correct,total:ev.res&&ev.res.total,miss_word_ids:(ev.res&&ev.res.miss_word_ids)||[],el_ms:ev.res&&ev.res.el_ms,miss_no:(ev.res&&ev.res.miss_no)||[],send_id:'gg'+Date.now().toString(36)+(n++)}
    :{action:'gg_state',part_id:ev.rowId,state:JSON.stringify(ev.state)};
   const row=ev.rowId,send=bd=>{const go=()=>Promise.resolve(call(bd)).then(d=>{B.last=d;if(d&&d.ok&&d.data&&d.data.state)R[row].state=d.data.state;return d;});Q[row]=(Q[row]||Promise.resolve()).then(go,go);return Q[row];};
   /* 2026-12-09 18:49 川上さん「②③はOK」：途中の記録（gg_state）は、3 秒以内に続いた分を最後の1つにまとめて送る（12-09 授業で1台が 10 分に8回・1回 6〜28 秒。書きこみは1本ずつしか進まないので、ほかの子も待たされた）。
      提出（gg_submit）は待たない。提出の前にまとめ中の分があれば先に送る。端末の記録（kwtgg_）はいままでどおり残る＝送る前に閉じても、次に開いたときの照らし合わせで送り直す */
   if(!ev.submit){P[row]=body;if(W[row])return W[row].p;let rs;const pr=new Promise(r=>{rs=r;});W[row]={p:pr,go:()=>{clearTimeout(W[row].t);const bd=P[row];delete P[row];delete W[row];rs(send(bd));}};W[row].t=setTimeout(W[row].go,3000);return pr;}
   if(W[row])W[row].go();
   return send(body);},
  flush:()=>{Object.keys(W).forEach(k=>{try{W[k].go();}catch(e){}});return Promise.all(Object.values(Q));}};
 try{window.addEventListener('pagehide',()=>{Object.keys(W).forEach(k=>{try{W[k].go();}catch(e){}});});}catch(e){}
 return B;
};
})();
