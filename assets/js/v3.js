/* ===== v3 — hub & language page (2026-12) =====
   Renders the new home page and the per-language page.
   Reads real counts from the generated manifest (/assets/data/v3-counts.json)
   and, on language pages, from the page's own loaded data via the config passed in. */
window.V3=(function(){
  var D=document;
  var FALLBACK={langs:[]};
  function ar(n){return (window.EAZ&&EAZ.ar)?EAZ.ar(n):String(n==null?0:n)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var MOON='<svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var SUN='<svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  function themeBtn(){return '<button class="v3ic" type="button" data-theme-toggle aria-pressed="false" aria-label="الوضع الداكن">'+MOON+SUN+'</button>'}

  /* ---------- audio ---------- */
  var au=null,curBtn=null;
  function play(url,btn){
    if(!url)return;
    if(au){try{au.pause()}catch(e){}}
    if(curBtn)curBtn.classList.remove('on');
    if(btn&&btn.dataset.was===url&&au&&!au.paused){curBtn=null;return}
    au=new Audio(url);au.preload='auto';
    if(btn){btn.classList.add('on');btn.dataset.was=url;curBtn=btn;
      au.addEventListener('ended',function(){btn.classList.remove('on')});
      au.addEventListener('error',function(){btn.classList.remove('on')});
    }
    var p=au.play();if(p&&p.catch)p.catch(function(){if(btn)btn.classList.remove('on')});
  }
  function bindAudio(root){
    if(!root)return;
    root.addEventListener('click',function(e){
      var b=e.target.closest?e.target.closest('[data-audio]'):null;
      if(!b)return;
      e.preventDefault();e.stopPropagation();
      play(b.getAttribute('data-audio'),b);
    });
  }

  /* ---------- progress ---------- */
  function prog(lang,ids){
    var out={n:0,total:ids.length,last:null,pct:0};
    try{
      if(window.EazProgress){
        var s=EazProgress.sections(lang)||[];
        ids.forEach(function(id){if(s.indexOf(id)>=0)out.n++});
        var l=EazProgress.last();
        if(l&&l.lang===lang)out.last=l;
      }
    }catch(e){}
    out.pct=out.total?Math.round(100*out.n/out.total):0;
    return out;
  }

  /* ---------- home ---------- */
  function nums(a,b,c){
    return '<div class="lc-nums">'+
      '<div><b>'+ar(a)+'</b><span>كلمة</span></div>'+
      '<div><b>'+ar(b)+'</b><span>موضوع</span></div>'+
      '<div><b>'+ar(c)+'</b><span>درس قواعد</span></div>'+
    '</div>';
  }
  function langCard(L){
    var p=prog(L.id,L.sectionIds||[]);
    var started=p.n>0;
    var href=L.href;
    var cta=started?'كمّل من حيث وقفت':'ابدأ دلوقتي';
    var go=(started&&p.last&&p.last.href)?p.last.href:(L.start||href);
    var tryHtml='';
    if(L.sample&&L.sample.w){
      tryHtml='<button class="lc-try" type="button" data-audio="'+esc(L.sample.a)+'">'+
        '<span class="play">▶</span><span class="tw">'+esc(L.sample.w)+'</span>'+
        '<span class="ta">'+esc(L.sample.ar)+'</span><span class="th">اسمع</span></button>';
    }
    return '<div class="lcard">'+
      '<a class="lc-top" href="'+esc(href)+'">'+
        '<span class="lc-ico"><img src="'+esc(L.img)+'" alt="" width="42" height="42"></span>'+
        '<span class="lc-name"><b>'+esc(L.name)+'</b><i class="latin">'+esc(L.latin)+'</i></span>'+
        '<span class="pill ok">متاح</span>'+
      '</a>'+
      nums(L.words,L.topics,L.grammar)+
      '<div class="lc-meta"><b class="latin">'+esc(L.range)+'</b><span>·</span><span>'+esc(L.sections)+' أقسام</span>'+
        (L.audio?'<span>·</span><span>'+ar(L.audio)+' ملف صوت</span>':'')+'</div>'+
      (L.sub?'<div class="lc-sub">'+esc(L.sub)+'</div>':'')+
      '<div class="lc-bar"><i style="width:'+p.pct+'%"></i></div>'+
      '<div class="lc-prog"><span><b>'+ar(p.pct)+'٪</b> كمّلت</span>'+
        (p.last&&p.last.title?'<span>آخر موضع: '+esc(p.last.title)+'</span>':'<span>لسه ما بدأتش</span>')+'</div>'+
      tryHtml+
      '<a class="v3btn" href="'+esc(go)+'">'+cta+'</a>'+
    '</div>';
  }
  function wipCard(L){
    return '<div class="lcard wip">'+
      '<div class="lc-top">'+
        '<span class="lc-ico"><img src="'+esc(L.img)+'" alt="" width="42" height="42"></span>'+
        '<span class="lc-name"><b>'+esc(L.name)+'</b><i class="latin">'+esc(L.latin)+'</i></span>'+
        '<span class="pill wip">قيد الإنشاء</span>'+
      '</div>'+
      '<p class="lp-note">'+esc(L.note||'')+'</p>'+
      '<span class="v3btn off">هيتفتح قريب</span>'+
    '</div>';
  }
  function home(el){
    if(!el)return;
    el.innerHTML='<div class="v3"><div class="v3bar"><a class="v3brand" href="/"><span class="mark">أ–ي</span><span>من الألف للياء</span></a>'+
      '<span class="grow"></span>'+themeBtn()+'</div>'+
      '<h1 class="v3h1">اختار لغتك</h1>'+
      '<p class="v3sub">كل لغة قسم لوحده. اللي مبني فيها مفتوح من أول زيارة ومن غير تسجيل، واللي لسه مش مبني مكتوب إنه مش مبني.</p>'+
      '<figure class="v3hero"><img src="/assets/img/v3/hero.webp" alt="" width="1109" height="509"></figure>'+
      '<div id="v3body"><p class="v3sub" style="margin-top:20px">بيحمّل…</p></div></div>';
    fetch('/assets/data/v3-counts.json',{cache:'no-cache'}).then(function(r){return r.json()})
      .then(function(d){paint(d)}).catch(function(){paint(FALLBACK)});
    function paint(d){
      var body=D.getElementById('v3body');if(!body)return;
      var on=(d.langs||[]).filter(function(x){return x.on});
      var wip=(d.langs||[]).filter(function(x){return x.wip});
      var plan=(d.langs||[]).filter(function(x){return x.plan});
      var h='<div class="v3lab"><h2>متاح دلوقتي</h2><span>'+(on.length===1?'لغة واحدة':on.length===2?'لغتين':ar(on.length)+' لغات')+'</span></div>';
      on.forEach(function(L){h+=langCard(L)});
      if(wip.length){
        h+='<div class="v3lab"><h2>قيد الإنشاء</h2><span>'+ar(wip.length)+' لغة</span></div>';
        wip.forEach(function(L){h+=wipCard(L)});
      }
      if(plan.length){
        h+='<div class="v3lab"><h2>في الخطة</h2><span>لسه ما بدأتش</span></div><div class="planlist">';
        plan.forEach(function(L){h+='<div class="planrow"><span class="pn">'+esc(L.name)+' <em>'+esc(L.latin)+'</em></span><span class="pill plan">في الخطة</span></div>'});
        h+='</div>';
      }
      h+='<div class="v3foot"><span>© '+ar(new Date().getFullYear())+' من الألف للياء</span>'+
        '<a href="https://www.youtube.com/@EnglishAtoZDaily" target="_blank" rel="noopener">قناة اليوتيوب</a></div>';
      body.innerHTML=h;
      bindAudio(body);
    }
  }

  /* ---------- language page ---------- */
  var SEC=[
    {id:'test',  name:'اختبار تحديد المستوى', route:'#test',  desc:'٧ دقايق، وفي الآخر يقولك تبدأ من أنهي مستوى', unit:'سؤال', k:'placement'},
    {id:'abc',   name:'الحروف والنطق',        route:'#abc',   desc:'كل حرف بصوته وأمثلة عليه، وكويز بعد كل مجموعة', unit:'حرف',  k:'letters'},
    {id:'vocab', name:'الكلمات',              route:'#vocab', desc:'بنطق عربي وفلاش كاردز وأمثلة مترجمة',            unit:'كلمة', k:'words'},
    {id:'gram',  name:'القواعد',              route:'#gram',  desc:'شرح وأمثلة وتمارين من الأساس للإتقان',                    unit:'درس',  k:'grammar'},
    {id:'listen',name:'الاستماع',             route:'#listen',desc:'بطيء وعادي، وبأسئلة بعد كل حوار',                 unit:'حوار', k:'listen'},
    {id:'speak', name:'المحادثة',             route:'#speak', desc:'تدريب نطق وتكرار على مواقف من الحياة',            unit:'موقف', k:'speak'},
    {id:'read',  name:'القراءة',              route:'#read',  desc:'نص قصير وأسئلة فهم عليه',                          unit:'نص',   k:'read'},
    {id:'write', name:'الكتابة',              route:'#write', desc:'بتكتب وبعدها تشوف نموذج الإجابة',                  unit:'تمرين',k:'write'},
    {id:'quiz',  name:'الاختبارات والمراجعة', route:'#quiz',  desc:'اختبارات مستوى بتصحيح وشرح ومراجعة للأخطاء',       unit:'سؤال', k:'tests'}
  ];
  function langPage(cfg){
    var ids=SEC.map(function(s){return s.id});
    var p=prog(cfg.id,ids);
    var count=function(k){return (cfg[k]||0)};
    var avail=SEC.filter(function(s){return count(s.k)>0}).length;
    var here=(p.last&&p.last.section)||'';
    var html='<div class="v3">'+
      '<div class="v3bar"><a class="back" href="/">'+ARROW+' كل اللغات</a>'+
        '<span class="grow"></span><span class="v3bar-t">'+esc(cfg.name)+'</span>'+themeBtn()+'</div>'+

      '<section class="lp-hero">'+
        '<div class="lp-id">'+
          '<span class="lc-ico big"><img src="'+esc(cfg.img)+'" alt="" width="50" height="50"></span>'+
          '<div><h1>'+esc(cfg.name)+'</h1><i class="latin">'+esc(cfg.latin)+'</i></div>'+
        '</div>'+
        '<p class="lp-note">'+esc(cfg.note||'')+'</p>'+
        '<div class="lc-nums">'+
          '<div><b>'+ar(cfg.words)+'</b><span>كلمة</span></div>'+
          '<div><b>'+ar(cfg.grammar)+'</b><span>درس قواعد</span></div>'+
          '<div><b>'+ar(avail)+'</b><span>أقسام شغالة</span></div>'+
        '</div>'+
        (p.n>0?'<div class="lc-bar"><i style="width:'+p.pct+'%"></i></div>'+
          '<div class="lc-prog"><span>تقدمك: <b>'+ar(p.n)+' من '+ar(p.total)+'</b> أقسام ('+ar(p.pct)+'٪)</span>'+
          (p.last&&p.last.title?'<span>آخر موضع: '+esc(p.last.title)+'</span>':'')+'</div>':'')+
        '<a class="v3btn" href="'+esc(p.n>0&&p.last&&p.last.href?p.last.href:(cfg.start||'#lv/A1'))+'">'+
          (p.n>0?'كمّل من حيث وقفت':'ابدأ من المستوى الأول')+'</a>'+
        '<a class="v3btn ghost" href="#test">اختبار تحديد المستوى'+(cfg.placement?' · '+ar(cfg.placement)+' سؤال':'')+'</a>'+
      '</section>'+

      '<div class="v3lab"><h2>المستويات</h2><span>اضغط على مستوى تشوف محتواه</span></div>'+
      '<div class="lv-grid">'+
        (cfg.levels||[]).map(function(l){
          return '<a class="lv-chip'+(l.on?'':' off')+'" href="#lv/'+esc(l.code)+'"><b>'+esc(l.code)+'</b><span>'+
            (l.words?ar(l.words)+' كلمة':'لسه')+'</span>'+(l.partial?'<em class="lv-tag">كلمات بس</em>':'')+'</a>';
        }).join('')+
      '</div>'+

      (cfg.samples&&cfg.samples.length?
      '<div class="v3lab"><h2>جرب كلمة دلوقتي</h2><span>صوت حقيقي من الدرس</span></div>'+
      '<div class="trycard">'+cfg.samples.map(function(w){
        return '<div class="tryrow"><button class="play" type="button" data-audio="'+esc(w.a)+'" aria-label="اسمع">▶</button>'+
          '<span class="tb"><span class="tw">'+esc(w.w)+'</span>'+(w.pr?'<span class="tp">'+esc(w.pr)+'</span>':'')+'</span>'+
          '<span class="tar">'+esc(w.ar)+'</span></div>';
      }).join('')+'</div>':'')+

      '<div class="v3lab"><h2>الأقسام التسعة</h2><span>بالترتيب اللي تذاكر بيه</span></div>'+
      '<ol class="seclist">'+SEC.map(function(s,i){
        var n=count(s.k);
        var off=n<=0;
        var isHere=here===s.id;
        var sub=s.desc;
        if(cfg.secDesc&&cfg.secDesc[s.id])sub=cfg.secDesc[s.id];
        if(s.id==='vocab'&&cfg.topics)sub=ar(cfg.topics)+' موضوع، وكل كلمة بنطق عربي وفلاش كاردز';
        var body='<b>'+esc(s.name)+'</b><small>'+(off?'لسه ما اتعملش':esc(sub))+'</small>'+
          (isHere?'<span class="here-tag">بتذاكر هنا</span>':'');
        return '<li class="secrow'+(isHere?' here':'')+(off?' off':'')+'">'+
          '<span class="sn">'+ar(i+1)+'</span>'+
          (off?'<span class="sb">'+body+'</span>':'<a class="sb" href="'+esc(s.route)+'">'+body+'</a>')+
          '<span class="sc">'+(off?'لسه':ar(n)+' '+s.unit)+'</span></li>';
      }).join('')+'</ol>'+

      '<div class="tip"><b>مش لازم تبدأ من الأول.</b> كل قسم مبني مفتوح، والترتيب ده بس أسرع طريق.</div>'+
    '</div>';
    return {html:html,after:function(){bindAudio(D.getElementById('app')||D.body)}};
  }

  return {home:home,langPage:langPage,bindAudio:bindAudio,play:play};
})();
