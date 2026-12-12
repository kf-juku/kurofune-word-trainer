/* ===== 待ち時間クイズ（kyotsu/machi_quiz.js・2026-12-11 修正メモ箱 es2y）=====
   川上さん 12-08「読み込み中の TIPS・名言は読まれない。社会の知識の4択を1問だけ」・12-11 19:24 Eイ「読み込みが先に終わったら［準備ができました　始める］を出して待つ」・
   19:37 Kア（61問）・20:00 名前「待ち時間クイズ」・読み込み中の印とクイズを1つの箱に・20:04「箱は青にしない（青は始める）」。
   問題＝WQ_（出典は モック\20261211_修正メモ箱の案\es2y_問題の確かめ.md）。問題文・解説にはふりがなを付けない（画面の部品だけ）。
   動き：読み込み中の所に waitTipHtml_ が置く .wq-ph が 0.7 秒たっても残っていたら（＝読み込みが長い）、画面の上に箱を出す。
   .wq-ph が無くなったら（＝読み込みが終わった）箱の上の段を［準備ができました　始める］にかえ、押すまで箱を閉じない。0.7 秒より早く終わったときは出さない。 */
var WQ_=[
{id:'r1',c:'日本の川',q:'日本でいちばん長い川は？',ch:['信濃川','北上川','利根川','石狩川'],a:0,x:'信濃川は幹川の長さ367km。2位は利根川（322km）、3位は石狩川（268km）。数え方は幹川流路延長、国土交通省の2019年の統計。',pl:'新潟県'},
{id:'r2',c:'日本の川',q:'日本で2番目に長い川は？',ch:['信濃川','天塩川','利根川','木曽川'],a:2,x:'利根川は322km。いちばん長いのは信濃川（367km）。数え方は幹川流路延長、国土交通省の2019年の統計。',pl:'千葉県・茨城県（河口）'},
{id:'r3',c:'日本の川',q:'日本で3番目に長い川は？',ch:['天塩川','最上川','石狩川','北上川'],a:2,x:'石狩川（北海道）は268km。1位は信濃川（367km）、2位は利根川（322km）。数え方は幹川流路延長、国土交通省の2019年の統計（流域面積1,500km²以上の水系の表）。',pl:'北海道'},
{id:'r4',c:'日本の川',q:'流域面積（雨水が集まる範囲の広さ）が日本一の川は？',ch:['北上川','利根川','石狩川','信濃川'],a:1,x:'利根川は16,840km²。2位は石狩川（14,330km²）、3位は信濃川（11,900km²）。長さは2位だが、流域面積は1位。国土交通省の2019年の統計。',pl:'千葉県・茨城県（河口）'},
{id:'l1',c:'日本の湖',q:'日本でいちばん面積の大きい湖は？',ch:['霞ヶ浦','猪苗代湖','サロマ湖','琵琶湖'],a:3,x:'琵琶湖（滋賀県）は669.22km²。2位の霞ヶ浦（168.20km²）の約4倍。国土地理院の2026年7月1日時点の面積。',pl:'滋賀県'},
{id:'l2',c:'日本の湖',q:'日本で2番目に面積の大きい湖は？',ch:['霞ヶ浦','サロマ湖','猪苗代湖','浜名湖'],a:0,x:'霞ヶ浦（茨城県）は168.20km²。1位は琵琶湖、3位はサロマ湖（北海道・151.63km²）。国土地理院の2026年7月1日時点の面積。',pl:'茨城県'},
{id:'l3',c:'日本の湖',q:'日本で3番目に面積の大きい湖は？',ch:['屈斜路湖','猪苗代湖','サロマ湖','中海'],a:2,x:'サロマ湖（北海道）は151.63km²。4位は猪苗代湖（福島県・103.30km²）。国土地理院の2026年7月1日時点の面積。',pl:'北海道'},
{id:'l4',c:'日本の湖',q:'日本でいちばん深い湖は？',ch:['摩周湖','田沢湖','琵琶湖','十和田湖'],a:1,x:'田沢湖（秋田県）は水深423.4m。面積は25.80km²で19位だが、深さは日本一。',pl:'秋田県'},
{id:'m1',c:'日本の山',q:'日本で2番目に高い山は？',ch:['赤石岳','奥穂高岳','槍ヶ岳','北岳'],a:3,x:'北岳（山梨県）は3,193m。1位は富士山（3,776m）。3位は間ノ岳と奥穂高岳（どちらも3,190m）。国土地理院「日本の主な山岳標高」による。',pl:'山梨県'},
{id:'m2',c:'日本の山',q:'富士山の高さは？',ch:['3,876m','3,776m','3,193m','3,676m'],a:1,x:'富士山は3,776m。2位の北岳（3,193m）より583m高い。国土地理院「日本の主な山岳標高」による。',pl:'山梨県・静岡県'},
{id:'m3',c:'日本の山',q:'富士山がまたがっている2つの県は？',ch:['静岡県と神奈川県','山梨県と静岡県','山梨県と長野県','長野県と静岡県'],a:1,x:'富士山（3,776m）は山梨県と静岡県にまたがる。',pl:'山梨県・静岡県'},
{id:'m4',c:'日本の山',q:'奥穂高岳と同じ3,190mで、日本で3番目に高い山とされるのは？',ch:['槍ヶ岳','乗鞍岳','間ノ岳','赤石岳'],a:2,x:'間ノ岳（山梨県・静岡県）は3,190m。奥穂高岳（長野県・岐阜県）と同じ高さで、どちらも3位。国土地理院「日本の主な山岳標高」による。',pl:'山梨県・静岡県'},
{id:'f1',c:'平野と島',q:'日本でいちばん広い平野は？',ch:['石狩平野','関東平野','濃尾平野','越後平野'],a:1,x:'関東平野。東京都と関東の6県に広がる。',pl:'東京都・関東地方'},
{id:'s1',c:'平野と島',q:'本州・北海道・九州・四国の次に面積が大きい日本の島は？',ch:['沖縄島','国後島','佐渡島','択捉島'],a:3,x:'択捉島（北海道）は3,166.64km²。6位は国後島（1,489.27km²）、7位は沖縄島（1,208.49km²）。国土地理院の2026年7月1日時点の面積。',pl:'北海道'},
{id:'s2',c:'平野と島',q:'新潟県に属し、沖縄島に次いで面積が大きい島は？',ch:['佐渡島','淡路島','対馬','屋久島'],a:0,x:'佐渡島（新潟県）は854.81km²で、日本の島で8番目に大きい。淡路島は592.44km²、対馬は695.74km²。国土地理院の2026年7月1日時点の面積。',pl:'新潟県'},
{id:'e1',c:'日本の端',q:'日本の最北端の島は？',ch:['択捉島','礼文島','利尻島','国後島'],a:0,x:'択捉島（北海道）。北緯45度33分26秒。',pt:[148.75,45.56],pl:'北海道'},
{id:'e2',c:'日本の端',q:'日本の最南端の島は？',ch:['与那国島','南鳥島','波照間島','沖ノ鳥島'],a:3,x:'沖ノ鳥島（東京都）。北緯20度25分31秒。',pt:[136.07,20.43],pl:'東京都'},
{id:'e3',c:'日本の端',q:'日本の最東端の島は？',ch:['父島','択捉島','南鳥島','沖ノ鳥島'],a:2,x:'南鳥島（東京都）。東経153度59分12秒。',pt:[153.99,24.28],pl:'東京都'},
{id:'e4',c:'日本の端',q:'日本の最西端の島は？',ch:['石垣島','西表島','対馬','与那国島'],a:3,x:'与那国島（沖縄県）。東経122度55分57秒。',pt:[122.93,24.45],pl:'沖縄県'},
{id:'p1',c:'都道府県',q:'面積がいちばん大きい都道府県は北海道。では2番目は？',ch:['岩手県','長野県','福島県','新潟県'],a:0,x:'岩手県は15,275km²。3位は福島県（13,784km²）、4位は長野県（13,104km²）。国土地理院の2020年1月1日現在の面積。',pl:'岩手県'},
{id:'p2',c:'都道府県',q:'面積がいちばん小さい都道府県は？',ch:['香川県','沖縄県','東京都','大阪府'],a:0,x:'香川県は1,863km²。2番目に小さいのは大阪府（1,905km²）。国土地理院の2020年1月1日現在の面積。',pl:'香川県'},
{id:'p3',c:'都道府県',q:'面積が2番目に小さい都道府県は？',ch:['神奈川県','大阪府','富山県','東京都'],a:1,x:'大阪府は1,905km²。いちばん小さいのは香川県（1,863km²）、3番目は富山県（2,046km²）。国土地理院の2020年1月1日現在の面積。',pl:'大阪府'},
{id:'p4',c:'都道府県',q:'人口がいちばん多いのは東京都。では2番目は？',ch:['神奈川県','大阪府','愛知県','埼玉県'],a:0,x:'神奈川県は約919万人。3位は大阪府（約877万人）、4位は愛知県（約745万人）。2025年国勢調査の速報（2026年5月公表）。',pl:'神奈川県'},
{id:'p5',c:'都道府県',q:'人口がいちばん少ない都道府県は？',ch:['高知県','福井県','鳥取県','島根県'],a:2,x:'鳥取県は約52万人。46位は島根県（約63万人）、45位は高知県（約64万人）。2025年国勢調査の速報（2026年5月公表）。',pl:'鳥取県'},
{id:'t1',c:'名産',q:'りんごの収穫量が日本一の県は？',ch:['長野県','山形県','岩手県','青森県'],a:3,x:'青森県は35万1,400tで、全国の61%。2位は長野県（18%）。農林水産省の2025年産の統計。',pl:'青森県'},
{id:'t2',c:'名産',q:'みかんの収穫量が日本一の県は？',ch:['和歌山県','愛媛県','熊本県','静岡県'],a:0,x:'和歌山県は14万5,200tで、全国の22%。2位は愛媛県（19%）、3位は静岡県（14%）。農林水産省の2025年産の統計。',pl:'和歌山県'},
{id:'t3',c:'名産',q:'ぶどうの収穫量が日本一の県は？',ch:['長野県','山梨県','山形県','岡山県'],a:1,x:'山梨県は4万1,500tで、全国の26%。2位は長野県（20%）。農林水産省の2025年産の統計。',pl:'山梨県'},
{id:'t4',c:'名産',q:'ももの収穫量が日本一の県は？',ch:['福島県','長野県','和歌山県','山梨県'],a:3,x:'山梨県は3万2,200tで、全国の32%。2位は福島県（23%）。農林水産省の2025年産の統計。',pl:'山梨県'},
{id:'t5',c:'名産',q:'日本なしの収穫量が日本一の県は？',ch:['茨城県','鳥取県','福島県','千葉県'],a:3,x:'千葉県は2万1,900tで、全国の13%。2位は茨城県（9%）。鳥取県は5位（7%）。農林水産省の2025年産の統計。',pl:'千葉県'},
{id:'t6',c:'名産',q:'さくらんぼ（おうとう）の収穫量が日本一の県は？',ch:['山梨県','青森県','山形県','北海道'],a:2,x:'山形県は1万100tで、全国の75%。2位は北海道（8%）。農林水産省の2026年産の統計。',pl:'山形県'},
{id:'t7',c:'名産',q:'うめの収穫量が日本一の県は？',ch:['和歌山県','群馬県','福井県','長野県'],a:0,x:'和歌山県は2万9,500tで、全国の50%。2位は群馬県（10%）。農林水産省の2026年産の統計。',pl:'和歌山県'},
{id:'t8',c:'名産',q:'くりの収穫量が日本一の県は？',ch:['茨城県','熊本県','愛媛県','岐阜県'],a:0,x:'茨城県は4,200tで、全国の26%。2位は熊本県（15%）。農林水産省の2025年産の統計。',pl:'茨城県'},
{id:'w1',c:'世界',q:'世界でいちばん高い山は？',ch:['アコンカグア','K2','キリマンジャロ','エベレスト'],a:3,x:'エベレストは約8,849m。ネパールと中国（チベット自治区）の国境にある。',pl:'ネパールと中国の国境'},
{id:'w2',c:'世界',q:'世界で2番目に高い山は？',ch:['アコンカグア','モンブラン','キリマンジャロ','K2'],a:3,x:'K2は8,611m。カラコルム山脈にあり、パキスタンと中国が管理する地域にまたがる。1位はエベレスト。',pl:'カラコルム山脈'},
{id:'w3',c:'世界',q:'世界でいちばん面積の大きい国は？',ch:['ロシア','カナダ','中国','アメリカ'],a:0,x:'ロシアは約1,709万km²（日本の約45倍）。',pl:'ロシア'},
{id:'w4',c:'世界',q:'面積が世界で2番目に大きい国は？',ch:['ブラジル','カナダ','中国','アメリカ'],a:1,x:'カナダは998.5万km²（ロシアに次ぐ2位・日本の約27倍）。',pl:'カナダ'},
{id:'w5',c:'世界',q:'世界でいちばん大きい湖は？',ch:['カスピ海','バイカル湖','ビクトリア湖','スペリオル湖'],a:0,x:'カスピ海は約38万6,400km²で、日本の面積より広い。名前に「海」がつくが、陸に囲まれた湖。',pl:'カスピ海'},
{id:'w6',c:'世界',q:'世界でいちばん深い湖は？',ch:['タンガニーカ湖','スペリオル湖','カスピ海','バイカル湖'],a:3,x:'バイカル湖（ロシア・シベリア）は最大水深1,620m。',pl:'ロシア（シベリア南部）'},
{id:'w7',c:'世界',q:'世界でいちばん大きい島は？',ch:['グリーンランド','ボルネオ島','マダガスカル島','ニューギニア島'],a:0,x:'グリーンランド。デンマーク王国の一部。オーストラリアは島ではなく大陸として数える。',pl:'グリーンランド（デンマーク領）'},
{id:'w8',c:'世界',q:'いちばん広い海洋は？',ch:['北極海','インド洋','太平洋','大西洋'],a:2,x:'太平洋は約1億6,200万km²。いちばん深い海洋でもある。',pl:'太平洋'},
{id:'w9',c:'世界',q:'海でいちばん深い地点（チャレンジャー海淵）がある海溝は？',ch:['トンガ海溝','日本海溝','マリアナ海溝','千島海溝'],a:2,x:'マリアナ海溝の南の端にあるチャレンジャー海淵は、深さ約10,935m。太平洋の西、グアムの南西にある。',pl:'太平洋の西（グアムの南西）'},
{id:'w10',c:'世界',q:'六大陸のうち、いちばん面積の大きい大陸は？',ch:['北アメリカ大陸','アフリカ大陸','南アメリカ大陸','ユーラシア大陸'],a:3,x:'ユーラシア大陸。アジア州だけで約4,461万km²あり、それだけで世界最大の大陸とされる。アジアはユーラシア大陸の東の約5分の4を占める。',pl:'ユーラシア大陸'},
{id:'w11',c:'世界',q:'六大陸のうち、いちばん面積の小さい大陸は？',ch:['南アメリカ大陸','アフリカ大陸','南極大陸','オーストラリア大陸'],a:3,x:'オーストラリア大陸。オーストラリアは「いちばん小さい大陸」で、島としては数えない。',pl:'オーストラリア'},
{id:'w12',c:'世界',q:'南アメリカ大陸の西側を、南北に約8,900km続く山脈は？',ch:['ロッキー山脈','アンデス山脈','アルプス山脈','ヒマラヤ山脈'],a:1,x:'アンデス山脈。最高峰はアルゼンチンとチリの国境にあるアコンカグア（6,959m）。',pl:'南アメリカ大陸の西側'},
{id:'w13',c:'世界',q:'オーストラリアの首都は？',ch:['メルボルン','パース','シドニー','キャンベラ'],a:3,x:'キャンベラ。人口は約48万人（2025年6月・豪州統計局）。',pl:'オーストラリア（キャンベラ）'},
{id:'w14',c:'世界',q:'カナダの首都は？',ch:['オタワ','モントリオール','バンクーバー','トロント'],a:0,x:'オタワ。カナダは面積が世界2位の国。',pl:'カナダ（オタワ）'},
{id:'w15',c:'世界',q:'ブラジルで使われている言語は？',ch:['フランス語','ポルトガル語','英語','スペイン語'],a:1,x:'ポルトガル語。ブラジルの首都はブラジリア、面積は日本の22.5倍。',pl:'ブラジル'},
{id:'w16',c:'世界',q:'国連の推計で、2023年に中国を上回り、人口が世界でいちばん多くなった国は？',ch:['アメリカ','インドネシア','インド','パキスタン'],a:2,x:'インド。人口は約14億5,094万人（2024年・世界銀行）。国連は2023年4月に、まもなく中国を上回ると発表した。',pl:'インド'},
{id:'w17',c:'世界',q:'日本を含めた世界の国の数は、日本の外務省の数え方で何か国？',ch:['180か国','206か国','193か国','196か国'],a:3,x:'196か国。日本が承認している195か国に日本を加えた数。'},
{id:'w18',c:'世界',q:'面積が約0.44km²しかない国は？',ch:['モナコ','バチカン','リヒテンシュタイン','サンマリノ'],a:1,x:'バチカン。面積は約0.44km²で、国の中に住む人は882人（2024年12月）。',pl:'バチカン'},
{id:'h1',c:'人物',q:'2024年から一万円札の顔になった人物は？',ch:['北里柴三郎','渋沢栄一','野口英世','福沢諭吉'],a:1,x:'渋沢栄一。今の埼玉県深谷市に生まれ、第一国立銀行をはじめ約500の企業の設立・育成にかかわった。新しいお札は2024年7月3日に発行が始まった。',pl:'埼玉県'},
{id:'h2',c:'人物',q:'2024年から五千円札の顔になった人物は？',ch:['津田梅子','紫式部','与謝野晶子','樋口一葉'],a:0,x:'津田梅子。1871年、数え8歳で岩倉使節団とともにアメリカへ渡った。1900年に女子英学塾（今の津田塾大学）を開いた。'},
{id:'h3',c:'人物',q:'2024年から千円札の顔になった人物は？',ch:['野口英世','夏目漱石','北里柴三郎','伊藤博文'],a:2,x:'北里柴三郎。ドイツでコッホに学び、1889年に破傷風菌の培養に世界で初めて成功した。1915年に北里研究所をつくった。'},
{id:'h4',c:'人物',q:'1885年に内閣制度をつくり、初代の内閣総理大臣になった人物は？',ch:['伊藤博文','黒田清隆','山県有朋','大隈重信'],a:0,x:'伊藤博文。松下村塾で吉田松陰に学んだ。大日本帝国憲法の制定を指導した。'},
{id:'h5',c:'人物',q:'1918年に首相となり、初めての本格的な政党内閣をつくった人物は？',ch:['犬養毅','原敬','桂太郎','加藤高明'],a:1,x:'原敬。立憲政友会の総裁。1921年に東京駅で暗殺された。'},
{id:'h6',c:'人物',q:'1882年に東京専門学校（今の早稲田大学）をつくった人物は？',ch:['板垣退助','新島襄','大隈重信','福沢諭吉'],a:2,x:'大隈重信。同じ年に立憲改進党をつくった。のちに2度、首相になった。'},
{id:'h7',c:'人物',q:'『学問のすすめ』を書き、慶應義塾をつくった人物は？',ch:['大隈重信','福沢諭吉','中江兆民','新渡戸稲造'],a:1,x:'福沢諭吉。緒方洪庵のもとで蘭学を学び、幕府の使節として3度欧米へ行った。『学問のすすめ』は1872年。'},
{id:'h8',c:'人物',q:'英語で『武士道』を書き、国際連盟の事務局次長を務めた人物は？',ch:['内村鑑三','岡倉天心','新渡戸稲造','野口英世'],a:2,x:'新渡戸稲造。札幌農学校を卒業。『Bushido: The Soul of Japan』は1900年。1919〜1926年に国際連盟の事務局次長を務めた。'},
{id:'h9',c:'人物',q:'1875年に京都で同志社英学校をつくった人物は？',ch:['福沢諭吉','新渡戸稲造','新島襄','大隈重信'],a:2,x:'新島襄。1864年に函館から密航してアメリカへ渡り、学んだ。帰国の翌年、京都に同志社英学校をつくった。',pl:'京都府'},
{id:'h10',c:'人物',q:'黄熱病の研究のためアフリカへ行き、1928年にガーナで亡くなった医学者は？',ch:['志賀潔','野口英世','北里柴三郎','高峰譲吉'],a:1,x:'野口英世（福島県出身）。アメリカのロックフェラー医学研究所で研究し、黄熱病の病原体を探して中南米とアフリカへ行った。',pl:'ガーナ（アフリカ）'},
{id:'h11',c:'人物',q:'1949年にノーベル物理学賞を受けた、京都大学の物理学者は？',ch:['朝永振一郎','野口英世','湯川秀樹','北里柴三郎'],a:2,x:'湯川秀樹。受賞したとき、京都大学理学部の教授だった。',pl:'京都府'}
];
(function(){
 var CSS='#wq-ov{position:fixed;inset:0;z-index:9050;display:flex;align-items:flex-start;justify-content:center;padding:12vh 12px 12px;background:rgba(15,23,42,.38);overflow:auto}'
  +'#wq-ov .wq{width:min(420px,100%);border:1.5px solid var(--line2,var(--line));border-radius:16px;background:var(--surface);color:var(--ink);overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.18)}'
  +'#wq-ov .wq-h{display:flex;align-items:center;gap:10px;padding:10px 14px;background:var(--bg);border-bottom:1px solid var(--line);min-height:48px}'
  +'#wq-ov .wq-st{font-size:13px;color:var(--sub);font-weight:700}'
  +'#wq-ov .wq-x{flex:0 0 auto;border:1.5px solid var(--line2,var(--line));background:var(--surface);color:var(--ink);border-radius:8px;padding:4px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;margin-left:8px}'
  +'#wq-ov .wq-nm{margin-left:auto;font-size:13px;font-weight:800;color:var(--ink2,var(--ink));display:flex;align-items:center;gap:5px}'
  +'#wq-ov .wq-hr{padding:10px 14px;background:var(--bg);border-bottom:1px solid var(--line)}'
  +'#wq-ov .wq-go{display:block;width:100%;border:0;border-radius:12px;padding:13px;font:inherit;font-size:16px;font-weight:800;background:var(--accent);color:#fff;cursor:pointer}'
  +'#wq-ov .wq-hr .wq-nm{margin:8px 0 0}'
  +'#wq-ov .wq-b{padding:14px}#wq-ov .wq-c{display:inline-block;font-size:12px;font-weight:700;color:var(--sub);border:1px solid var(--line);border-radius:99px;padding:1px 9px;margin-bottom:6px}'
  +'#wq-ov .wq-q{font-size:17px;font-weight:800;margin:2px 0 12px;line-height:1.5}'
  +'#wq-ov .wq-ch{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
  +'#wq-ov .wq-ch button{border:1.5px solid var(--line2,var(--line));background:var(--surface);color:var(--ink);border-radius:12px;padding:12px 8px;font:inherit;font-size:15px;font-weight:700;cursor:pointer}'
  +'#wq-ov .wq-ch button.ok{border-color:var(--ok-line,var(--ok));background:var(--ok-soft);color:var(--ok-ink,var(--ok))}'
  +'#wq-ov .wq-ch button.ng{border-color:var(--ng-line,var(--ng));background:var(--ng-soft);color:var(--ng-ink,var(--ng))}'
  +'#wq-ov .wq-r{margin-top:12px;border-radius:12px;padding:10px 12px;background:var(--ok-soft);font-size:13.5px;line-height:1.6}'
  +'#wq-ov .wq-r.ng{background:var(--ng-soft)}#wq-ov .wq-r b{display:block;font-size:15px;color:var(--ok-ink,var(--ok))}#wq-ov .wq-r.ng b{color:var(--ng-ink,var(--ng))}'
  +'#wq-ov .wq-skip{margin-top:10px;font-size:12px;color:var(--sub);text-align:right}'
  +'#wq-ov .wq-more{display:block;margin:10px 0 0 auto;border:1.5px solid var(--line2,var(--line));background:var(--surface);color:var(--ink);border-radius:10px;padding:8px 14px;font:inherit;font-size:14px;font-weight:800;cursor:pointer}';
 var ov=null,iv=null,last='',Q=null,ans=-1,ord=null,seen={};
 var R=function(a,b){try{return (typeof rb==='function')?rb(a,b):a;}catch(e){return a;}};
 function esc_(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
 function css(){if(document.getElementById('wq-css'))return;var s=document.createElement('style');s.id='wq-css';s.textContent=CSS;(document.head||document.body).appendChild(s);}
 /* 2026-12-12 害のある不具合（毎日の点検 6回目・教羽健太 12-11 23:12〜 ほか）：要点カードの回は #step-label が display:none になるだけで印が残り、isConnected だけを見ていたので「読み込み中…」のまま止まっていた＝見えている印だけ数える */
 /* 2026-12-12 15:5x 川上さん「ぐるぐるの教材一覧開くときはでなかった」：ぐるぐる・解く画面は切り離した中（shadowRoot）に描くので、document から印が見えず、
    パートの「問題を読み込み中…」で箱が出なかった＝箱を出すか決めるときに、切り離した中の入れ物を1回だけ全部さがして覚え（HS）、その中の印も数える */
 var HS=[];
 function hostsScan(){var out=[];(function walk(root){var a=root.querySelectorAll('*');for(var i=0;i<a.length;i++){if(a[i].shadowRoot){out.push(a[i]);walk(a[i].shadowRoot);}}})(document);HS=out;}
 function phs(){var a=[].slice.call(document.querySelectorAll('.wq-ph'));for(var j=0;j<HS.length;j++){var h=HS[j];if(h.isConnected&&h.shadowRoot)a=a.concat([].slice.call(h.shadowRoot.querySelectorAll('.wq-ph')));}return a;}
 function loading(){var a=phs();for(var i=0;i<a.length;i++){if(a[i].isConnected&&a[i].getClientRects().length>0)return true;}return false;}
 function pick(){var L=(typeof WQ_!=='undefined'&&WQ_)||[];if(!L.length)return null;var C=L.filter(function(x){return !seen[x.id];});if(!C.length){seen={};C=L.filter(function(x){return x.id!==last;});}var q=C[Math.floor(Math.random()*C.length)];seen[q.id]=1;last=q.id;return q;}   /* 同じ問題は、61問を出し切るまで出さない（この画面を開いているあいだ） */
 function spin(){try{return (typeof kwtSpin==='function')?kwtSpin(28):'';}catch(e){return '';}}
 var NM='<span class="wq-nm"><i class="ti ti-bulb"></i><span>'+R('待','ま')+'ち'+R('時間','じかん')+'クイズ</span></span>';
 function head(ready){return ready?'<div class="wq-hr"><button type="button" class="wq-go">'+R('準備','じゅんび')+'ができました　'+R('始','はじ')+'める</button>'+NM+'</div>'
   :'<div class="wq-h">'+spin()+'<span class="wq-st">'+R('読','よ')+'み'+R('込','こ')+'み'+R('中','ちゅう')+'…</span>'+NM+'<button type="button" class="wq-x" aria-label="とじる">とじる</button></div>';}   /* 2026-12-12：読み込み中でも［とじる］を必ず出す（印の消し忘れがまたあっても生徒が止まらない） */
 function body(){var h='<div class="wq-b"><span class="wq-c">'+esc_(Q.c)+'</span><div class="wq-q">'+esc_(Q.q)+'</div><div class="wq-ch">'
   +ord.map(function(i){var cl=ans<0?'':(i===Q.a?'ok':(i===ans?'ng':''));return '<button type="button" data-i="'+i+'" class="'+cl+'">'+(ans>=0&&i===Q.a?'○ ':'')+esc_(Q.ch[i])+'</button>';}).join('')+'</div>';
   h+=ans<0?'<div class="wq-skip">'+R('答','こた')+'えなくても、'+R('準備','じゅんび')+'ができたら'+R('始','はじ')+'められます</div>'
     :'<div class="wq-r'+(ans===Q.a?'':' ng')+'"><b>'+(ans===Q.a?'正解！ ':R('正解','せいかい')+'は ')+esc_(Q.ch[Q.a])+'</b>'+esc_(Q.x)+'</div>';
   if(ans>=0&&!ready)h+='<button type="button" class="wq-more">もう1'+R('問','もん')+'</button>';   /* 2026-12-11 20:32 川上さん「読み込みが長いなら何問か出しても良いかも」：答えたあと、まだ読み込み中なら次の問題へ（読み込みが終わったら出さない＝［始める］だけ） */
   return h+'</div>';}
 var ready=false;
 function draw(){if(!ov)return;ov.innerHTML='<div class="wq" role="dialog" aria-label="待ち時間クイズ">'+head(ready)+body()+'</div>';
   var g=ov.querySelector('.wq-go');if(g)g.onclick=close;var gx=ov.querySelector('.wq-x');if(gx)gx.onclick=close;
   var mo=ov.querySelector('.wq-more');if(mo)mo.onclick=function(){var q=pick();if(!q)return;Q=q;ans=-1;shuf();draw();};
   [].forEach.call(ov.querySelectorAll('.wq-ch button'),function(b){b.onclick=function(){if(ans>=0)return;ans=+b.getAttribute('data-i');draw();};});}
 function shuf(){ord=[0,1,2,3].slice(0,Q.ch.length);for(var i=ord.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=ord[i];ord[i]=ord[j];ord[j]=t;}}
 function close(){if(iv){clearInterval(iv);iv=null;}if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);ov=null;}
 function show(){if(ov)return;try{hostsScan();}catch(eH){HS=[];}if(!loading())return;Q=pick();if(!Q)return;css();ans=-1;ready=false;shuf();
   ov=document.createElement('div');ov.id='wq-ov';document.body.appendChild(ov);draw();
   iv=setInterval(function(){var r=!loading();if(r!==ready){ready=r;draw();}},300);}
 /* 読み込み中の所に置く印。0.7 秒たっても残っていたら箱を出す */
 window.machiQuizPh=function(){if(typeof WQ_==='undefined'||!WQ_.length)return '';setTimeout(show,700);return '<span class="wq-ph" aria-hidden="true"></span>';};
 window.machiQuiz={show:show,close:close,isOpen:function(){return !!ov;}};
})();