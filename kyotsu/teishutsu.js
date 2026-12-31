/* クロトレの共通部品：宿題の提出日を選ぶ欄（2026-12-24 川上さん 17:08「AHア」。見本＝20261224_見本_宿題の締め切り_生徒の画面.html・決まり＝仕様書\要件定義書_先生画面の再編 §12）。
   正＝このファイル。手で直すのはここだけ → 道具 gyo_kumikomu.py が印 KT-TD の間に入れる（index.html・student.html）。ぐるぐる・まとめテスト（切り離した中）には本体の window.ktHooks.tdSlot が同じ部品を置く。
   決まり：提出日＝授業の前の日。［ほかの日を選ぶ］のカレンダーは、今日から3回後の授業の前日まで（koho のいちばん遅い due。2026-12-25 01:07 川上さん「BSア」）。授業が明日のときだけ当日（授業が始まるまで）。日にちは Supabase（kwt_td_koho_）が決める＝ここでは計算しない。
   2026-12-31 19:16 川上さん「推奨で」（修正メモ箱 ieen「シンプルに分かりやすく」）：聞くのは「いつまでにやる？」だけ・同じ締め切りの日は1つにまとめる・［ほかの日］も同じ大きさのボタン。ぐるぐる・まとめテストでは類題の上に出し、日にちを1回押すまで類題を待たせる（toku_app.js の __tdWait。候補が無い・読めない・通信できないときは待たせない）。
   色（生徒UI_01 §12）：青＝押す所だけ（日にちのわく・［変える］）。決めたあとの日にちは黒（緑は終わったものだけ）。
   使い方：ktTd.mount(入れ物, {hw:宿題の名前（エスケープずみ）, koho:[{les,due,n,atte}], mae:今日さっき選んだ授業の日, done:{les,due,atte}（もう決めた）, today:'YYYY-MM-DD', rb:ふりがなを付ける関数, close:✕を押したとき（無ければ ✕ を出さない）, wait:function(1|0)（日にちを待っている間 1。押した・送れなかったら 0）, pick:function(les, k){return Promise<{ok,error}>}（カレンダーで選んだときは les が空・k.due がその日）}) */
(function(){
  if(window.ktTd)return;
  var P=function(k){return k;};
  var CSS='.ktd{position:relative;background:var(--surface);color:var(--ink);border:1px solid var(--line2);border-radius:16px;padding:14px 12px 12px;margin:14px 0;text-align:left;font-size:14px;line-height:1.6}.ktd.kq{border:2.5px solid var(--accent)}'
   +'.ktd *{box-sizing:border-box}.ktd .t1{font-size:14px;font-weight:700;color:var(--sub);margin:0 44px 0 2px}.ktd .w{font-size:18px;font-weight:800;line-height:1.45;margin:0 2px 10px}.ktd .h{font-size:20px;font-weight:800;line-height:1.5;margin:0 2px 8px;padding-top:10px;border-top:1px solid var(--line)}'
   +'.ktd button{font:inherit;color:inherit;cursor:pointer;margin:0}'
   +'.ktd .g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ktd .g.n4{grid-template-columns:repeat(2,minmax(0,1fr))}.ktd .g.n2{grid-template-columns:repeat(2,minmax(0,1fr))}'
   +'.ktd .o{border:1.5px solid var(--accent);background:var(--surface);border-radius:12px;padding:8px 4px;min-height:84px;line-height:1.35;text-align:center;display:block;width:100%}'
   +'.ktd .o.on{border-width:2.5px}.ktd.busy .o,.ktd.busy .cg{opacity:.45;pointer-events:none}.ktd small{display:block;font-size:13px;color:var(--sub);font-weight:400;text-wrap:balance;word-break:auto-phrase}'
   +'.ktd .o b{display:block;font-size:20px;white-space:nowrap}.ktd .o em{font-style:normal;font-weight:700;font-size:15px;display:block}.ktd .o.hk em{font-size:17px}'
   +'.ktd .x{position:absolute;right:4px;top:4px;width:44px;height:44px;border:0;background:none;color:var(--sub);font-size:18px}'
   +'.ktd .er{color:var(--ng);font-weight:700;margin:8px 2px 0}'
   +'.ktd .ad{font-weight:700;font-size:15px;padding-bottom:6px;margin-bottom:6px;border-bottom:1px solid var(--line)}.ktd .dr{display:flex;align-items:center;gap:8px}.ktd .dr>div{flex:1}.ktd .dr b{display:block;font-size:17px}'
   +'.ktd .c{border:0;background:none;color:var(--accent);font-weight:700;text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:0 6px}'
   +'.ktd .cb{display:block;margin:6px auto 0}.ktd .cm{font-weight:800;font-size:15px;text-align:center;margin:10px 0 4px}.ktd .cg{display:grid;grid-template-columns:repeat(7,1fr);text-align:center}.ktd .cg span{font-size:12px;color:var(--sub);line-height:24px}'
   +'.ktd .cg button{border:0;background:none;height:44px;font-size:17px;font-weight:700;color:var(--accent);padding:0}.ktd .cg button:disabled{color:var(--line2);font-weight:400;cursor:default}.ktd .cg button.td{border:1.5px solid var(--accent);border-radius:12px}';
  function md(iso){var a=String(iso||'').split('-');if(a.length!==3)return String(iso||'');return (+a[1])+'/'+(+a[2])+'('+'日月火水木金土'.charAt(new Date(+a[0],+a[1]-1,+a[2]).getDay())+')';}
  function ato(iso,today){return Math.round((Date.parse(iso+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000);}
  function mount(el,o){
    if(!el)return;var rb=o.rb||P,S={done:o.done||null,busy:false,er:'',t0:Date.now(),cal:false},mx=o.koho.reduce(function(a,k){return k.due>a?k.due:a;},'');
    var ju=rb('授業','じゅぎょう'),ma=rb('前日','ぜんじつ');
    /* 同じ締め切りの日は1つのボタンにまとめる（早いほうの授業で送る） */
    var L=[];o.koho.forEach(function(k){var a=L.filter(function(q){return q.k.due===k.due;})[0];if(a)a.les.push(k.les);else L.push({k:k,les:[k.les]});});
    function row(q){var k=q.k,on=o.mae&&q.les.indexOf(o.mae)>=0;
      return '<button type="button" class="o'+(on?' on':'')+'" data-les="'+k.les+'"><b>'+md(k.due)+'</b><em>まで</em><small>'+(k.atte?rb('明日','あした')+'の'+ju+'まで':md(k.les)+'の'+ju+'の'+rb('前','まえ')+'の'+rb('日','ひ'))+'</small>'+(on?'<small>さっきと'+rb('同','おな')+'じ'+rb('日','ひ')+'</small>':'')+'</button>';}
    function z(n){return (n<10?'0':'')+n;}
    /* 今日の月から、選べるいちばん遅い日の月まで */
    function cal(){
      var a=o.today.split('-'),y=+a[0],m=+a[1],h='';
      for(;;){var n=new Date(y,m,0).getDate(),i;
        h+='<div class="cm">'+y+'年 '+m+'月</div><div class="cg">'+'日月火水木金土'.split('').map(function(w){return '<span>'+w+'</span>';}).join('');
        for(i=new Date(y,m-1,1).getDay();i>0;i--)h+='<span></span>';
        for(i=1;i<=n;i++){var d=y+'-'+z(m)+'-'+z(i);h+='<button type="button" data-day="'+d+'"'+(d===o.today?' class="td"':'')+(d<o.today||d>mx?' disabled':'')+'>'+i+'</button>';}
        h+='</div>';
        if(y+'-'+z(m)>=mx.slice(0,7))return h;
        if(++m>12){m=1;y++;}}}
    function draw(){
      var h;
      if(S.done)h='<div class="ktd"><div class="ad">デイリーの「やること」に'+rb('追加','ついか')+'しました</div><div class="dr"><div>'+o.hw+'<b>'+md(S.done.due)+'まで</b><small>'+(S.done.atte?ju+'が'+rb('始','はじ')+'まるまでに'+rb('終','お')+'わらせよう':S.done.les?md(S.done.les)+'の'+ju+'の'+ma:ato(S.done.due,o.today)?'あと'+ato(S.done.due,o.today)+'日':rb('今日','きょう')+'まで')+'</small></div><button type="button" class="c">'+rb('変','か')+'える</button></div></div>';
      else h='<div class="ktd kq'+(S.busy?' busy':'')+'" role="group" aria-label="宿題の提出日">'+(o.close?'<button type="button" class="x" aria-label="閉じる">✕</button>':'')+'<div class="t1">'+rb('次','つぎ')+'の'+rb('宿題','しゅくだい')+'が'+rb('出','で')+'ました</div><div class="w">'+o.hw+'</div><div class="h">いつまでにやる？</div><div class="g n'+(L.length+(S.cal?0:1))+'">'+L.map(row).join('')+(S.cal?'':'<button type="button" class="o hk"><em>ほかの'+rb('日','ひ')+'</em><small>カレンダーで'+rb('選','えら')+'ぶ</small></button>')+'</div>'+(S.cal?cal():'')+(S.er?'<div class="er">'+S.er+'</div>':'')+'</div>';
      el.innerHTML='<style>'+CSS+'</style>'+h;
      var x=el.querySelector('.x');if(x)x.onclick=function(){el.innerHTML='';o.close();};
      var c=el.querySelector('.c,.hk');if(c)c.onclick=function(){if(S.done){S.done=null;S.cal=false;S.t0=Date.now();}else{if(S.busy||Date.now()-S.t0<600)return;S.cal=true;}S.er='';draw();};
      [].forEach.call(el.querySelectorAll('[data-les],[data-day]'),function(b){b.onclick=function(){
        if(S.busy||Date.now()-S.t0<600)return;   /* 欄はサーバーの返事のあとに出て下のボタンがずれる＝出た直後の指はほかのボタンを押すつもりの指なので受けない */
        var dy=b.getAttribute('data-day'),les=b.getAttribute('data-les')||'',k=dy?{les:'',due:dy}:o.koho.filter(function(q){return q.les===les;})[0];if(!k)return;
        S.busy=true;S.er='';draw();
        var ng=function(t){S.busy=false;S.er=t||'通信できませんでした。もう一度押してください';draw();wt(0);};
        o.pick(les,k).then(function(d){if(d&&d.ok){S.busy=false;S.done=k;o.mae=les;draw();wt(0);}else ng(d&&!d._kt_tr&&d.error?String(d.error).replace(/[&<>"]/g,''):'');},function(){ng('');});
      };});
    }
    var wt=function(v){if(o.wait)try{o.wait(v);}catch(e){}};
    draw();if(!S.done)wt(1);
  }
  /* 1行の知らせ（2026-12-25 17:14 川上さん「類題まで時間がなくてできない子だって、通常の分が終わってるんだったら…Aの宿題をやることに入れるべき」）：採点した直後の画面から出す。日にちを選ぶ欄は解き直しのあと */
  function line(el,o){var rb=o.rb||P;el.innerHTML='<style>'+CSS+'</style><div class="ktd"><div>デイリーの「やること」に'+rb('追加','ついか')+'しました</div><b>'+o.hw+'</b><small>'+md(o.due)+'まで</small></div>';}
  window.ktTd={css:CSS,mount:mount,line:line,md:md};
})();
