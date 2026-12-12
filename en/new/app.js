/* English from zero — Arabic-taught English course. Mirrors the Spanish section shell. */
(function(){
var KEY='eng-atoz.v2', app=document.getElementById('app'), cur=null, DB={}, curAudio=null;
var LV=['A1','A2','B1','B2','C1','C2'];
var LVNAME={A1:'مبتدئ',A2:'ابتدائي',B1:'متوسط',B2:'متوسط عالي',C1:'متقدم',C2:'إتقان'};
var READY={};   // which levels actually have any content, computed from the loaded data
function lvParts(code){var o={};KINDS.forEach(function(k){if(k==='test'){o.test=!!(DB.test&&DB.test[code])}else{o[k]=(DB[k]||[]).filter(function(x){return x.lv===code}).length}});return o}
function refreshReady(){LV.forEach(function(c){var p=lvParts(c);READY[c]=!!(p.vocab||p.grammar||p.listen||p.speak||p.read||p.write||p.test)})}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
function ar(n){return (window.EAZ&&EAZ.ar)?EAZ.ar(n):String(n)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function rnd(a){var r=a.slice();for(var i=r.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=r[i];r[i]=r[j];r[j]=t}return r}
var hasLatin=/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ¿¡]/;
function bi(s){return esc(s).replace(/(¿[^¿?]{0,80}\?|[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9'’\- ,.:;!?()]*)/g,function(m){return '<span class="bi">'+m+'</span>'})}
/* ---------- audio ---------- */
function playFile(id,btn){
  if(curAudio){try{curAudio.pause()}catch(e){}}
  document.querySelectorAll('.play.on').forEach(function(b){b.classList.remove('on')});
  if(btn)btn.classList.add('on');
  var uk=accent()==='uk';
  var a=new Audio((uk?'/audio-uk/':'/audio/')+id+'.mp3');curAudio=a;a.preload='auto';
  try{a.playbackRate=rateVal()}catch(e){}
  a.addEventListener('ended',function(){if(btn)btn.classList.remove('on')});
  a.addEventListener('error',function(){
    if(uk&&!a.__fb){a.__fb=1;a.src='/audio/'+id+'.mp3';try{a.playbackRate=rateVal()}catch(e){};var p2=a.play();if(p2&&p2.catch)p2.catch(function(){});return}
    if(btn)btn.classList.remove('on');
    if(window.speechSynthesis){var u=new SpeechSynthesisUtterance(btn?btn.getAttribute('data-text')||'':'');u.lang='en-US';speechSynthesis.speak(u)}
  });
  var p=a.play();if(p&&p.catch)p.catch(function(){});
}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-a]');if(!b)return;
  playFile(b.getAttribute('data-a'),b);
});
document.addEventListener('click',function(e){
  var st1=e.target.closest('[data-star]');if(st1){
    e.preventDefault();
    var w=WMAP[st1.getAttribute('data-star')];if(!w)return;
    var on=toggleSave(w);
    st1.classList.toggle('on',on);st1.setAttribute('aria-pressed',on?'true':'false');
    st1.setAttribute('aria-label',on?'شيل من المحفوظات':'حفظ الكلمة');
    paintSavedCount();
    return;
  }
  var ab=e.target.closest('[data-accent]');if(ab){
    e.preventDefault();
    var sa=st();sa.accent=accent()==='uk'?'us':'uk';save(sa);
    paintAccent();route();return;
  }
  var rb=e.target.closest('[data-rate]');if(rb){
    e.preventDefault();
    var s=st();s.rate=rateVal()===1?0.75:1;save(s);
    if(curAudio){try{curAudio.playbackRate=s.rate}catch(err){}}
    paintRate();return;
  }
});
function P(id,label,cls){return '<button type="button" class="play'+(cls||'')+'" data-a="'+esc(id)+'" aria-label="'+(label||'شغّل النطق')+'">▶</button>'}
/* ---------- progress ---------- */
function st(){var s=load();s.p=s.p||{};s.done=s.done||{};s.cards=s.cards||{};s.mistakes=s.mistakes||[];return s}
function setP(k,v){var s=st();if(!s.p[k]||s.p[k]<v)s.p[k]=v;save(s)}
function markDone(k){var s=st();s.done[k]=Date.now();save(s)}
function addMistake(m){var s=st();s.mistakes.unshift(m);s.mistakes=s.mistakes.slice(0,120);save(s)}
function cardSet(w,ok){var s=st();s.cards[w]=ok?'ok':'no';save(s)}
/* ---------- المحفوظات + البحث + السرعة ---------- */
var WMAP={},ALLW=[],WBCOUNT={A1:657,A2:927,B1:1254,B2:1096,C1:569,C2:484};
function wkey(w){return w.es+'|'+w.lv}
function isSaved(w){var s=load();return (s.saved||[]).some(function(x){return x.es===w.es&&x.lv===w.lv})}
function toggleSave(w){
  var s=st();s.saved=s.saved||[];
  var k=wkey(w),i=-1;
  for(var j=0;j<s.saved.length;j++){if(s.saved[j].es+'|'+s.saved[j].lv===k){i=j;break}}
  if(i>=0){s.saved.splice(i,1);save(s);return false}
  s.saved.unshift({es:w.es,ar:w.ar,pron:w.pron,pos:w.pos,ex:w.ex,exar:w.exar,a:w.a,s:w.s,lv:w.lv,ts:Date.now()});
  save(s);return true;
}
function savedCount(){var s=load();return (s.saved||[]).length}
function paintSavedCount(){
  var b=document.querySelector('[data-saved-badge]');if(!b)return;
  var n=savedCount();b.textContent=n?String(n):'';b.style.display=n?'':'none';
}
function accent(){var s=load();return s.accent==='uk'?'uk':'us'}
function paintAccent(){
  var b=document.querySelector('[data-accent]');if(!b)return;
  var uk=accent()==='uk';
  b.textContent=uk?'UK':'US';
  b.setAttribute('aria-pressed',uk?'true':'false');
  b.setAttribute('aria-label',uk?'الصوت بريطاني، اضغط للتبديل لأمريكي':'الصوت أمريكي، اضغط للتبديل لبريطاني');
  b.classList.toggle('on',uk);
}
function rateVal(){var s=load();return s.rate===0.75?0.75:1}
function paintRate(){
  var b=document.querySelector('[data-rate]');if(!b)return;
  var v=rateVal();
  b.textContent=v===1?'×1':'×0.75';
  b.setAttribute('aria-label',v===1?'سرعة النطق عادية، اضغط للتباطؤ':'سرعة النطق بطيئة، اضغط للعودة للعادي');
  b.setAttribute('aria-pressed',v===0.75?'true':'false');
  b.classList.toggle('on',v===0.75);
}
function starBtn(w){
  var on=isSaved(w);
  return '<button type="button" class="star'+(on?' on':'')+'" data-star="'+esc(wkey(w))+'" aria-pressed="'+(on?'true':'false')+'" aria-label="'+(on?'شيل من المحفوظات':'حفظ الكلمة')+'">★</button>';
}
function wordRow(w,extra){
  return '<div style="border-bottom:1px dashed var(--line);padding:12px 0">'+
   '<div class="wrow" style="border:0;padding:0">'+P(w.a,w.es)+'<span class="en we">'+esc(w.es)+'</span>'+
   '<span class="wa">'+esc(w.ar)+' <small class="note">'+(w.pron?esc(w.pron)+' · ':'')+esc(w.pos)+'</small></span></div>'+
   '<div class="sent" style="margin:8px 0 0">'+P(w.s,'اسمع الجملة',' sm')+'<div><div class="e en">'+esc(w.ex)+'</div>'+(w.exar?'<div class="note" style="font-size:16px">'+esc(w.exar)+'</div>':'')+'</div></div>'+
   '<div class="wfoot">'+(w.lv?'<span class="lv">'+w.lv+'</span>':'')+starBtn(w)+(extra||'')+'</div></div>';
}
function searchWords(q){
  q=String(q||'').trim().toLowerCase();
  if(!q)return [];
  return ALLW.filter(function(w){
    return (w.es&&w.es.toLowerCase().indexOf(q)>=0)||(w.ar&&w.ar.indexOf(q)>=0)||
      (w.pron&&w.pron.indexOf(q)>=0)||(w.ex&&w.ex.toLowerCase().indexOf(q)>=0)||(w.exar&&w.exar.indexOf(q)>=0);
  });
}
/* ---------- shared quiz ---------- */
function quiz(box,qs,key,done){
  var i=0,score=0,items=qs.map(function(q){
    var opts=q.opts.map(function(o,k){return{o:o,ok:k===q.a}});
    return {q:q,opts:rnd(opts),audio:q.audio,txt:q.txt};
  });
  function render(){
    var it=items[i];
    var h='<div class="bar" style="margin:0 0 10px"><i style="width:'+Math.round(100*i/items.length)+'%"></i></div><p class="note">سؤال '+(i+1)+' من '+items.length+'</p><p class="q">'+bi(it.q.q)+'</p>';
    if(it.audio)h+='<p>'+P(it.audio,'اسمع الجملة')+'</p>';
    h+='<div>'+it.opts.map(function(o,k){return '<button type="button" class="opt'+(hasLatin.test(o.o)?' en-o':'')+'" data-k="'+k+'">'+esc(o.o)+'</button>'}).join('')+'</div><div class="fb"></div>';
    box.innerHTML=h;var locked=false;
    box.querySelectorAll('.opt').forEach(function(b){b.addEventListener('click',function(){
      if(locked)return;locked=true;
      var k=+b.getAttribute('data-k'),ok=it.opts[k].ok;
      if(ok)score++;else{var right=it.opts.filter(function(o){return o.ok})[0];
        addMistake({q:it.q.q,your:it.opts[k].o,correct:right?right.o:'',why:it.q.why||'',ts:Date.now(),where:key||''});}
      box.querySelectorAll('.opt').forEach(function(x,j){if(it.opts[j].ok)x.classList.add('ok')});
      if(!ok)b.classList.add('bad');
      var f=box.querySelector('.fb');
      f.innerHTML='<p class="'+(ok?'okline':'badline')+'">'+(ok?'صح ✓':'الإجابة الصح باللون الأخضر')+'</p>'+(it.q.why?'<p class="why">'+bi(it.q.why)+'</p>':'')+'<p><button type="button" class="btn ghost" id="nxt">'+(i<items.length-1?'اللي بعده':'شوف النتيجة')+'</button></p>';
      document.getElementById('nxt').addEventListener('click',function(){i++;if(i<items.length)render();else finish()});
    })});
  }
  function finish(){
    if(key)setP(key,score);
    if(key)markDone(key);
    var pct=Math.round(100*score/items.length);
    box.innerHTML='<div class="bar" style="margin:0 0 12px"><i style="width:'+pct+'%"></i></div>'+
      '<p class="q">نتيجتك: '+score+' من '+items.length+' ('+pct+'%)</p>'+
      '<p class="note">'+(pct===100?'كل الإجابات صح.':(pct>=70?'كويس. الأخطاء اللي وقعت فيها محفوظة في صفحة التقدم.':'محتاج تراجع تاني. الأخطاء محفوظة في صفحة <a href="#progress">التقدم والمراجعة</a>.'))+'</p>'+
      '<p><button type="button" class="btn ghost" id="again">جرّب تاني</button> <a class="btn ghost" href="#progress">شوف الأخطاء</a></p>';
    document.getElementById('again').addEventListener('click',function(){i=0;score=0;render()});
    if(done)done(score,items.length);
  }
  render();
}
/* ---------- chrome ---------- */
function top(){
  var nm=(window.EAZ&&EAZ.name)||'من الألف للياء';
  return '<div class="top"><a class="brand" href="/">'+esc(nm)+'</a>'+
   '<nav class="nav"><a href="#test">اختبار المستوى</a><a href="#progress">تقدمي</a><a href="/en/">English</a></nav>'+
   '<a class="icon-btn" href="#search" aria-label="بحث في الكلمات" title="بحث"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></a>'+
   '<a class="icon-btn" href="#saved" aria-label="المحفوظات" title="المحفوظات"><span class="star-ic">★</span><b class="cnt" data-saved-badge></b></a>'+
   '<button class="icon-btn acc" type="button" data-accent aria-pressed="false" aria-label="لكنة النطق">US</button>'+
   '<button class="icon-btn rate" type="button" data-rate aria-pressed="false" aria-label="سرعة النطق">×1</button>'+
   '<button class="icon-btn" type="button" data-theme-toggle aria-pressed="false" aria-label="الوضع الداكن">'+
   '<svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'+
   '<svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button></div>'+
   (accent()==='uk'?'<p class="note accnote">الصوت البريطاني متاح للحروف وكلمات A1 (كلماتهم وجملهم). أي كلمة لسه من غير صوت بريطاني بتشتغل بالصوت الأمريكي تلقائي.</p>':'');
}
function crumb(t){return '<p class="note"><a href="#home">الرئيسية</a> · '+t+'</p>'}
function lvBadge(l){return '<span class="lv">'+l+'</span>'}
function tile(href,big,small,done,cls){return '<a class="lt'+(done?' done':'')+(cls||'')+'" href="'+href+'"><b>'+big+'</b><small>'+small+'</small></a>'}
function secCard(href,title,sub,count){return '<a class="li" href="'+href+'"><span><b>'+title+'</b><br><small class="note">'+sub+'</small></span><small>'+count+'</small></a>'}
/* ---------- pages ---------- */
var pages={};
function doneCount(){var s=st();return Object.keys(s.done).length}
function levelProgress(code){
  var s=st(),tot=0,dn=0;
  (DB.grammar||[]).forEach(function(g){if(g.lv===code){tot++;if(s.done['g:'+g.id])dn++}});
  (DB.vocab||[]).forEach(function(t){if(t.lv===code){tot++;if(s.done['t:'+t.id])dn++}});
  (DB.listen||[]).forEach(function(x){if(x.lv===code){tot++;if(s.done['l:'+x.id])dn++}});
  (DB.speak||[]).forEach(function(x){if(x.lv===code){tot++;if(s.done['sp:'+x.id])dn++}});
  (DB.read||[]).forEach(function(x){if(x.lv===code){tot++;if(s.done['r:'+x.id])dn++}});
  (DB.write||[]).forEach(function(x){if(x.lv===code){tot++;if(s.done['w:'+x.id])dn++}});
  if(DB.test&&DB.test[code]){tot++;if(s.done['test:'+code])dn++}
  return [dn,tot];
}
pages.home=function(){
  var s=st(),h='',tot=0,dn=0;
  LV.forEach(function(c){if(READY[c]){var p=levelProgress(c);dn+=p[0];tot+=p[1]}});
  var pct=tot?Math.round(100*dn/tot):0;
  var lvHave=LV.filter(function(c){return READY[c]});
  var words=(DB.vocab||[]).reduce(function(a,t){return a+t.words.length},0);
  var topics=(DB.vocab||[]).length;
  var last=(window.EazProgress?EazProgress.last():null);
  var canCont=!!(last&&last.lang==='en'&&last.href&&last.section&&last.section!=='home');
  h+='<div class="langhead"><div class="row1"><span class="glyph">EN</span><div><h1>إنجليزي</h1><div class="latin">English from zero</div></div></div>'+
     '<p class="lead">من الصفر للإتقان، بالعربي. كل الأقسام مفتوحة من أول زيارة، والشرح كله بالمصري.</p>'+
     '<div class="bar"><i style="width:'+pct+'%"></i></div>'+
     '<p class="note" style="margin:0 0 10px">'+(tot?('خلصت '+ar(dn)+' من '+ar(tot)+' وحدة ('+ar(pct)+'٪)'):'لسه مبدأناش')+'</p>'+
     (canCont?'<a class="go" href="'+esc(last.href)+'">كمّل من حيث وقفت</a>':'<a class="go" href="#test">ابدأ من اختبار المستوى</a>')+
     '</div>';
  if(lvHave.length){
    h+='<div class="chips" role="tablist" aria-label="المستويات">';
    lvHave.forEach(function(c){
      var wc=(DB.wordCount&&DB.wordCount[c])||0;
      h+='<a class="chip" role="tab" href="#lv/'+c+'">'+c+'<small>'+(wc?ar(wc)+' كلمة':'')+'</small></a>';
    });
    h+='</div>';
  }
  h+='<h2 class="sec">الأقسام</h2><div class="cards">';
  h+='<a class="scard wide" href="#test"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 13l2 2 4-4"/></svg></span>'+
     '<span class="body"><span class="t">اختبار تحديد المستوى</span><span class="m">'+(s.level?('آخر نتيجة: '+esc(s.level)):'٧ دقايق · بيقولك مستواك وتبدأ منين')+'</span></span></a>';
  h+='<a class="scard" href="#abc"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg></span><span class="t">الحروف والنطق</span><span class="m">'+(DB.letters||[]).length+' حرف، كل حرف بصوته وأمثلة وكويز</span></a>';
  h+='<div class="scard"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span><span class="t">الكلمات</span><span class="m">'+ar(words)+' كلمة في '+ar(topics)+' موضوع، بنطق وجملة مثال</span><span class="mini"><a href="#vocab">المواضيع</a> · <a href="#cards">فلاش كاردز</a></span></div>';
  h+='<a class="scard" href="#gram"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg></span><span class="t">القواعد</span><span class="m">'+(DB.grammar||[]).length+' درس، شرح وأمثلة وتمارين</span></a>';
  h+='<a class="scard" href="#listen"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg></span><span class="t">الاستماع</span><span class="m">'+(DB.listen||[]).length+' حوار، عادي وبطيء بأسئلة</span></a>';
  h+='<a class="scard" href="#speak"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v4"/><path d="M8 23h8"/></svg></span><span class="t">المحادثة</span><span class="m">'+(DB.speak||[]).length+' موقف، تدريب نطق بالتكرار</span></a>';
  h+='<div class="scard"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></span><span class="t">القراءة والكتابة</span><span class="m">'+(DB.read||[]).length+' نص بأسئلة، و'+(DB.write||[]).length+' تمرين كتابة بنموذج إجابة</span><span class="mini"><a href="#read">القراءة</a> · <a href="#write">الكتابة</a></span></div>';
  h+='<a class="scard" href="#quiz"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></span><span class="t">الاختبارات</span><span class="m">'+(DB.test?Object.keys(DB.test).length:0)+' اختبار مستوى، بتصحيح وشرح</span></a>';
  h+='<a class="scard" href="#progress"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 4v6h6"/><path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10"/></svg></span><span class="t">المراجعة</span><span class="m">تقدمك والأخطاء اللي اتسجلت عليك</span></a>';
  h+='</div>';
  h+='<h2 class="sec">إزاي تذاكر</h2><ol class="steps"><li>اسمع الكلمة أو الجملة بضغطة ▶ وكررها بصوت عالي.</li><li>اقرا المعنى والمثال، وبعدها اعمل الفلاش كاردز.</li><li>اعمل كويز الدرس، وشوف شرح كل غلطة في صفحة التقدم.</li><li>٢٠ دقيقة كل يوم أحسن من ٣ ساعات مرة في الأسبوع.</li></ol>';
  return h;
};

pages.level=function(code){
  if(LV.indexOf(code)<0)return notFound();
  var s=st(),pr=levelProgress(code),h=crumb('مستوى '+code)+'<h1>مستوى <span class="en">'+code+'</span> · '+LVNAME[code]+'</h1>';
  if(!READY[code]){
    h+='<div class="card"><p><b>المحتوى الكامل للمستوى ده لسه مش مبني.</b> اللي مبني كامل دلوقتي: '+LV.filter(function(c){return READY[c]}).join(' و ')+'.</p><p class="note">الترتيب اللي ماشي عليه: A1، وبعده A2 بنفس التفاصيل، ثم B1 ثم B2 ثم C1 ثم C2. مفيش هنا محتوى نصّه ولا وعود بحاجة لسه مش موجودة — اللي مش موجود مكتوب إنه مش موجود.</p><a class="btn" href="#lv/A1">ابدأ من A1</a></div>';
    return h;
  }
  h+='<div class="card"><b>تقدّمك في '+code+':</b> '+pr[0]+' من '+pr[1]+' وحدة<div class="bar" style="margin-top:8px"><i style="width:'+(pr[1]?Math.round(100*pr[0]/pr[1]):0)+'%"></i></div></div>';
  var wm=DB.wordsMeta&&DB.wordsMeta[code];
  if(DB.wordCount&&DB.wordCount[code]){
    h+='<div class="card"><b>كلمات المستوى: '+DB.wordCount[code]+' كلمة</b> <span class="note">(الرقم بيتحسب من ملف الكلمات نفسه، مش مكتوب بإيد)</span>';
    if(wm&&wm.source)h+='<p class="note">المصدر: '+esc(wm.source.name)+(wm.source.officialItems?' · القائمة الرسمية فيها '+wm.source.officialItems+' مدخل':'')+' — <a href="'+esc(wm.source.url)+'" target="_blank" rel="noopener">الرابط الرسمي</a></p>';
    var sp=DB.wordsSplit&&DB.wordsSplit[code];
    if(sp&&sp.freq&&wm&&wm.source&&wm.source.split){
      h+='<p class="note">منهم <b>'+sp.pcic+'</b> كلمة مطابقة لمخزون PCIC الرسمي، و<b>'+sp.freq+'</b> كلمة إضافية من برّه القائمة الرسمية، مرتبة بالأكثر استخداماً. العددين بيتحسبوا من الملف نفسه.</p>';
      if(wm&&wm.source&&wm.source.freqName)h+='<p class="note">قائمة التكرار: '+esc(wm.source.freqName)+(wm.source.freqUrl?' — <a href="'+esc(wm.source.freqUrl)+'" target="_blank" rel="noopener">الرابط</a>':'')+'</p>';
    }
    if(wm&&wm.source&&wm.source.note)h+='<p class="note">'+esc(wm.source.note)+'</p>';
    h+='</div>';
  }
  if(code==='A1'){
    h+='<h2>ابدأ بالحروف</h2><p class="note">لو دي أول مرة تتعلم إنجليزي، الحروف والنطق أول خطوة.</p><a class="btn ghost" href="#abc">الحروف والنطق →</a>';
  }
  var gs=(DB.grammar||[]).filter(function(x){return x.lv===code});
  if(gs.length){h+='<h2>القواعد</h2><div class="list">'+gs.map(function(x){return '<a class="li" href="#gram/'+x.id+'"><span>'+esc(x.title)+'</span><small>'+(s.done['g:'+x.id]?'✓ خلص':'')+'</small></a>'}).join('')+'</div>'}
  var ts=(DB.vocab||[]).filter(function(x){return x.lv===code});
  if(ts.length){h+='<h2>الكلمات</h2><div class="list">'+ts.map(function(x){return '<a class="li" href="#vocab/'+x.id+'"><span>'+esc(x.title)+'</span><small>'+x.words.length+' كلمة '+(s.done['t:'+x.id]?'✓':'')+'</small></a>'}).join('')+'</div>'}
  var ls=(DB.listen||[]).filter(function(x){return x.lv===code});
  if(ls.length){h+='<h2>الاستماع</h2><div class="list">'+ls.map(function(x){return '<a class="li" href="#listen/'+x.id+'"><span>'+esc(x.title)+'</span><small>'+(s.done['l:'+x.id]?'✓':'')+'</small></a>'}).join('')+'</div>'}
  var sp=(DB.speak||[]).filter(function(x){return x.lv===code});
  if(sp.length){h+='<h2>المحادثة</h2><div class="list">'+sp.map(function(x){return '<a class="li" href="#speak/'+x.id+'"><span>'+esc(x.title)+'</span><small>'+(s.done['sp:'+x.id]?'✓':'')+'</small></a>'}).join('')+'</div>'}
  var rd=(DB.read||[]).filter(function(x){return x.lv===code});
  if(rd.length){h+='<h2>القراءة والكتابة</h2><div class="list">'+rd.map(function(x){return '<a class="li" href="#read/'+x.id+'"><span>'+esc(x.title)+'</span><small>'+(s.done['r:'+x.id]?'✓':'')+'</small></a>'}).join('')+'</div>'}
  var wr=(DB.write||[]).filter(function(x){return x.lv===code});
  if(wr.length){h+='<div class="list" style="margin-top:8px">'+wr.map(function(x){return '<a class="li" href="#write/'+x.id+'"><span>✍ '+esc(x.title)+'</span><small>'+(s.done['w:'+x.id]?'✓':'')+'</small></a>'}).join('')+'</div>'}
  if(DB.test&&DB.test[code])h+='<h2>اختبار المستوى</h2><div class="list"><a class="li" href="#quiz/'+code+'"><span>اختبار '+code+' الكامل</span><small>'+DB.test[code].qs.length+' سؤال</small></a></div>';
  var parts=lvParts(code),miss=[];
  if(!parts.grammar)miss.push('القواعد');
  if(!parts.vocab)miss.push('الكلمات');
  if(!parts.listen)miss.push('الاستماع');
  if(!parts.speak)miss.push('المحادثة');
  if(!parts.read)miss.push('القراءة');
  if(!parts.write)miss.push('الكتابة');
  if(!parts.test)miss.push('اختبار المستوى');
  if(miss.length)h+='<div class="card" style="margin-top:14px"><b>لسه مش مبني في المستوى ده:</b> '+miss.join('، ')+'.<p class="note">اللي فوق شغال كامل بنطقه وتمارينه. الباقي بيتضاف على نفس المستوى، ومش هتلاقي هنا حاجة مكتوب عليها قريباً.</p></div>';
  var i=LV.indexOf(code);
  h+='<div class="pager">'+(i?'<a class="btn ghost" href="#lv/'+LV[i-1]+'">← '+LV[i-1]+'</a>':'<span></span>')+(i<LV.length-1?'<a class="btn" href="#lv/'+LV[i+1]+'">'+LV[i+1]+' →</a>':'<span></span>')+'</div>';
  return h;
};
/* ---------- 1. letters ---------- */
pages.abc=function(){
  var s=st(),h=crumb('الحروف والنطق')+'<h1>الحروف والنطق</h1><p class="lead">٢٦ حرف إنجليزي: كل حرف له اسم وصوته اللي جوه الكلمة، وكلمتين بمعناهم وجملة بصوتها، وفيديو درس للحروف اللي ليها فيديو. الإنجليزي مش زي الإسباني: الحرف الواحد بيتنطق بأكتر من صوت، وده اللي بنشرحه حرف حرف.</p><div class="grid ltr">';
  (DB.letters||[]).forEach(function(l){h+=tile('#abc/'+l.id,l.l,l.name+(l.words.length?' · '+l.words.length+' كلمات':''),s.done['abc:'+l.id]!=null)});
  return h+'</div><h2>أهم ٥ حاجات في النطق الإنجليزي</h2><div class="card"><ol class="steps"><li>الحرف المتحرك له أكتر من صوت: a في cat قريبة من «آ»، وفي cake بتنطق «إيه».</li><li>e في آخر الكلمة غالبًا صامتة: make بتنطق «ميك».</li><li>th صوت مش موجود في العربي: think بتنطق واللسان بين سنانك.</li><li>sh = «ش»: ship = «شيب».</li><li>ch = «تش»: chair = «تشير».</li></ol></div>';
};
pages.letter=function(id){
  var k=(DB.letters||[]).map(function(l){return l.id}).indexOf(id);
  if(k<0)return notFound();
  var l=DB.letters[k],h=crumb('حرف '+l.l)+'<h1>حرف <span class="en">'+l.l+'</span></h1>';
  h+='<div class="card"><div class="row">'+P(l.a,'اسم الحرف')+'<div><b>اسمه:</b> <span class="ipa">'+esc(l.ipa)+'</span> ('+esc(l.ar)+')</div></div><p>'+bi(l.tip)+'</p></div>';
  if(l.sound)h+='<p class="note">صوته جوه الكلمة: <span class="ipa">'+esc(l.sound)+'</span></p>';
  if(l.video)h+='<h2>فيديو الحرف</h2><div class="card" style="padding:0;overflow:hidden"><div style="position:relative;padding-top:56.25%"><iframe src="https://www.youtube-nocookie.com/embed/'+esc(l.video)+'" title="فيديو حرف '+esc(l.l)+'" style="position:absolute;inset:0;width:100%;height:100%;border:0" allowfullscreen></iframe></div></div>';
  h+='<h2>كلمات على الحرف</h2>';
  l.words.forEach(function(w){h+='<div class="card"><div class="word">'+P(w.a,w.es)+'<div><h3>'+esc(w.es)+'</h3>'+(w.pron?'<span class="ipa">'+esc(w.pron)+'</span>':'')+'<div class="ar">'+esc(w.ar)+'</div></div></div><div class="sent">'+P(w.s,'اسمع الجملة'," sm")+'<div><div class="e en">'+esc(w.ex)+'</div>'+(w.exar?'<div class="note" style="font-size:16px">'+esc(w.exar)+'</div>':'')+'</div></div></div>'});
  h+='<h2>كويز الحرف</h2><div class="card" id="quiz"></div>';
  var pv=k?'<a class="btn ghost" href="#abc/'+DB.letters[k-1].id+'">← '+DB.letters[k-1].l+'</a>':'<span></span>';
  var nx=k<DB.letters.length-1?'<a class="btn" href="#abc/'+DB.letters[k+1].id+'">'+DB.letters[k+1].l+' →</a>':'<a class="btn" href="#vocab">الكلمات →</a>';
  h+='<div class="pager">'+pv+nx+'</div>';
  return {html:h,after:function(){
    var all=[];(DB.letters||[]).forEach(function(x){x.words.forEach(function(w){all.push(w)})});
    var qs=l.words.map(function(w){
      var others=rnd(all.filter(function(x){return x.es!==w.es})).map(function(x){return x.ar}).slice(0,2);
      return {q:'اسمع الكلمة واختار معناها',audio:w.a,txt:w.es,opts:[w.ar].concat(others),a:0,why:'«'+w.es+'» معناها '+w.ar+'.'};
    });
    qs.push({q:'أنهي كلمة بتبدأ بحرف '+l.l+'؟',opts:[l.words[0].es].concat(rnd(all.filter(function(x){return x.es[0].toUpperCase()!==l.l})).map(function(x){return x.es}).slice(0,2)),a:0,why:'«'+l.words[0].es+'» بتبدأ بحرف '+l.l+'.'});
    quiz(document.getElementById('quiz'),qs,'abc:'+l.id);
  }};
};
/* ---------- 2. vocabulary ---------- */
pages.vocab=function(){
  var s=st(),h=crumb('الكلمات')+'<h1>الكلمات</h1><p class="lead">كل موضوع فيه كلمات مرتبة من الأكثر استخداماً للأقل: النطق بالحرف العربي، والمعنى بالمصري، ونوع الكلمة، وجملة مثال بترجمتها، وفلاش كاردز للمراجعة، وكويز. العدد اللي جنب كل مستوى بيتحسب من ملفات الكلمات نفسها.</p>';
  LV.forEach(function(c){
    var ts=(DB.vocab||[]).filter(function(t){return t.lv===c});
    if(!ts.length)return;
    var wm=DB.wordsMeta&&DB.wordsMeta[c];
    h+='<h2>مستوى <span class="en">'+c+'</span> · '+LVNAME[c]+' <small class="note">· '+((DB.wordCount&&DB.wordCount[c])||0)+' كلمة</small></h2>';
    if(wm&&wm.source)h+='<p class="note">المصدر: '+esc(wm.source.name)+' — <a href="'+esc(wm.source.url)+'" target="_blank" rel="noopener">القائمة الرسمية</a></p>';
    h+='<div class="list">';
    ts.forEach(function(t){h+='<a class="li" href="#vocab/'+t.id+'"><span>'+esc(t.title)+'</span><small>'+t.words.length+' كلمة '+(s.done['t:'+t.id]?'✓':'')+'</small></a>'});
    h+='</div>';
  });
  return h;
};
pages.topic=function(id){
  var k=(DB.vocab||[]).map(function(t){return t.id}).indexOf(id);
  if(k<0)return notFound();
  var t=DB.vocab[k],h=crumb('الكلمات')+'<h1>'+esc(t.title)+' '+lvBadge(t.lv)+'</h1><p class="lead">'+esc(t.intro)+'</p>';
  h+='<p><a class="btn ghost" href="#cards/'+t.id+'">فلاش كاردز الموضوع ('+t.words.length+' كارت)</a></p><div class="card">';
  t.words.forEach(function(w){
    h+=wordRow({es:w.es,ar:w.ar,pron:w.pron,pos:w.pos,ex:w.ex,exar:w.exar,a:w.a,s:w.s,lv:t.lv});
  });
  h+='</div><h2>كويز الموضوع</h2><div class="card" id="quiz"></div>';
  var pv=k?'<a class="btn ghost" href="#vocab/'+DB.vocab[k-1].id+'">← '+esc(DB.vocab[k-1].title)+'</a>':'<span></span>';
  var nx=k<DB.vocab.length-1?'<a class="btn" href="#vocab/'+DB.vocab[k+1].id+'">'+esc(DB.vocab[k+1].title)+' →</a>':'<a class="btn" href="#gram">القواعد →</a>';
  h+='<div class="pager">'+pv+nx+'</div>';
  return {html:h,after:function(){
    var qs=rnd(t.words).map(function(w,idx){
      var others=rnd(t.words.filter(function(x){return x.es!==w.es})).slice(0,2);
      if(idx%2===0)return {q:'اسمع الكلمة واختار معناها',audio:w.a,txt:w.es,opts:[w.ar].concat(others.map(function(x){return x.ar})),a:0,why:'«'+w.es+'» = '+w.ar+'.'};
      return {q:'إيه الكلمة الإنجليزي لـ«'+w.ar+'»؟',opts:[w.es].concat(others.map(function(x){return x.es})),a:0,why:'«'+w.ar+'» بالإنجليزي '+w.es+'، وجملتها: '+w.ex};
    });
    quiz(document.getElementById('quiz'),qs,'t:'+t.id);
  }};
};
/* ---------- flashcards ---------- */
pages.cards=function(id){
  var k=(DB.vocab||[]).map(function(t){return t.id}).indexOf(id);
  if(k<0)return notFound();
  var t=DB.vocab[k],s=st(),h=crumb('فلاش كاردز')+'<h1>فلاش كاردز · '+esc(t.title)+'</h1><p class="lead">الكارت بيوريك الكلمة الإنجليزي. قول معناها بصوت عالي، بعدين اقلبه. لو عرفت اضغط «عرفتها»، لو لأ «مش عارف» — والكلمة الغلط بترجع في المراجعة في صفحة التقدم.</p><div id="deck"></div>';
  return {html:h,after:function(){
    var deck=rnd(t.words).slice(),i=0,know=0,no=0,box=document.getElementById('deck');
    function draw(){
      if(i>=deck.length){
        box.innerHTML='<div class="card"><p class="q">خلصت الـ'+deck.length+' كارت</p><p>عرفت '+know+' · محتاج مراجعة '+no+'</p><p class="note">الكلمات اللي مش عارفها اتخزنت في <a href="#progress">المراجعة</a>.</p><a class="btn" href="#vocab/'+t.id+'">رجوع للموضوع</a></div>';
        if(no===0)setP('t:'+t.id,deck.length);
        return;
      }
      var w=deck[i];
      box.innerHTML='<p class="note">كارت '+(i+1)+' من '+deck.length+'</p>'+
        '<div class="card" style="text-align:center;min-height:200px;display:flex;flex-direction:column;justify-content:center;gap:10px">'+
        '<h3 style="font-size:32px;direction:ltr;margin:0">'+esc(w.es)+'</h3>'+
        '<p style="margin:0">'+P(w.a,w.es)+'</p>'+
        '<div id="back" class="hideback"><p class="wa" style="font-size:22px">'+esc(w.ar)+'</p><p class="note" style="direction:ltr">'+esc(w.ex)+'</p>'+(w.exar?'<p class="note">'+esc(w.exar)+'</p>':'')+'</div>'+
        '<button type="button" class="btn ghost" id="flip">اقلب الكارت</button></div>'+
        '<div class="row" id="ans" style="display:none;justify-content:center"><button type="button" class="btn" id="yes">عرفتها</button><button type="button" class="btn ghost" id="no">مش عارف</button></div>';
      document.getElementById('flip').addEventListener('click',function(){document.getElementById('back').classList.remove('hideback');document.getElementById('flip').style.display='none';document.getElementById('ans').style.display='flex'});
      document.getElementById('yes').addEventListener('click',function(){cardSet(w.es,true);know++;i++;draw()});
      document.getElementById('no').addEventListener('click',function(){cardSet(w.es,false);no++;addMistake({q:'كارت: '+w.es,your:'مش عارف',correct:w.ar,why:'«'+w.es+'» = '+w.ar+' — '+w.ex,ts:Date.now(),where:'cards'});i++;draw()});
    }
    draw();
  }};
};
/* ---------- 3. grammar ---------- */
pages.gram=function(){
  var s=st(),h=crumb('القواعد')+'<h1>القواعد</h1><p class="lead">من الصفر للمتقدم. كل درس: شرح بالمصري، جدول أو أمثلة، وبعده تمارين بتصحيح وشرح لكل غلطة.</p>';
  LV.forEach(function(c){
    var gs=(DB.grammar||[]).filter(function(g){return g.lv===c});
    if(!gs.length)return;
    h+='<h2>مستوى <span class="en">'+c+'</span> · '+LVNAME[c]+'</h2><div class="list">';
    gs.forEach(function(g){h+='<a class="li" href="#gram/'+g.id+'"><span>'+esc(g.title)+'</span><small>'+(s.done['g:'+g.id]?'✓ خلص':'')+'</small></a>'});
    h+='</div>';
  });
  return h;
};
pages.lesson=function(id){
  var k=(DB.grammar||[]).map(function(g){return g.id}).indexOf(id);
  if(k<0)return notFound();
  var g=DB.grammar[k],h=crumb('القواعد')+'<h1>'+esc(g.title)+' '+lvBadge(g.lv)+'</h1><p class="lead">'+esc(g.summary)+'</p>';
  g.blocks.forEach(function(b){
    if(b[0]==='h')h+='<h2>'+esc(b[1])+'</h2>';
    else if(b[0]==='p')h+='<p>'+bi(b[1])+'</p>';
    else if(b[0]==='ex'){h+='<div class="card">';b[1].forEach(function(x,i){h+='<div class="sent'+(i?'':' first')+'"><div><div class="e en">'+esc(x[0])+'</div><div class="note" style="font-size:16px">'+esc(x[1])+'</div></div></div>'});h+='</div>'}
    else if(b[0]==='t'){h+='<div class="tw"><table>';b[1].forEach(function(r,i){h+='<tr>'+r.map(function(c){var tag=i?'td':'th';return '<'+tag+(hasLatin.test(c)&&!/[\u0600-\u06FF]/.test(c)?' class="en"':'')+'>'+esc(c)+'</'+tag+'>'}).join('')+'</tr>'});h+='</table></div>'}
  });
  h+='<h2>تمارين</h2><p class="note">كل سؤال بيقولك ليه الإجابة صح أو غلط بعد ما تجاوب.</p><div class="card" id="quiz"></div>';
  var pv=k?'<a class="btn ghost" href="#gram/'+DB.grammar[k-1].id+'">← '+esc(DB.grammar[k-1].title)+'</a>':'<span></span>';
  var nx=k<DB.grammar.length-1?'<a class="btn" href="#gram/'+DB.grammar[k+1].id+'">'+esc(DB.grammar[k+1].title)+' →</a>':'<a class="btn" href="#listen">الاستماع →</a>';
  h+='<div class="pager">'+pv+nx+'</div>';
  return {html:h,after:function(){quiz(document.getElementById('quiz'),g.ex,'g:'+g.id)}};
};
/* ---------- 4. listening ---------- */
pages.listen=function(){
  var s=st(),h=crumb('الاستماع')+'<h1>الاستماع</h1><p class="lead">كل جملة بسرعة عادية وبطيئة. اسمع العادي الأول، ولو مش واضح اسمع البطيء، وبعدين جاوب على الأسئلة.</p>';
  LV.forEach(function(c){
    var ls=(DB.listen||[]).filter(function(x){return x.lv===c});
    if(!ls.length)return;
    h+='<h2>مستوى <span class="en">'+c+'</span></h2><div class="list">';
    ls.forEach(function(x){h+='<a class="li" href="#listen/'+x.id+'"><span>'+esc(x.title)+'</span><small>'+x.lines.length+' جملة · '+x.qs.length+' أسئلة '+(s.done['l:'+x.id]?'✓':'')+'</small></a>'});
    h+='</div>';
  });
  return h;
};
pages.listenItem=function(id){
  var k=(DB.listen||[]).map(function(x){return x.id}).indexOf(id);
  if(k<0)return notFound();
  var it=DB.listen[k],h=crumb('الاستماع')+'<h1>'+esc(it.title)+' '+lvBadge(it.lv)+'</h1><p class="lead">'+esc(it.intro)+'</p>';
  h+='<div class="card"><b>القصة كاملة</b><div class="row" style="margin-top:8px">'+
     '<button type="button" class="btn" data-a="'+it.full.a+'">▶ عادي</button>'+
     '<button type="button" class="btn ghost" data-a="'+it.full.s+'">▶ بطيء</button></div></div>';
  h+='<h2>جملة جملة</h2>';
  it.lines.forEach(function(l){
    h+='<div class="card"><div class="row"><button type="button" class="btn ghost" data-a="'+l.a+'">▶ عادي</button><button type="button" class="btn ghost" data-a="'+l.s+'">▶ بطيء</button></div>'+
       '<p class="q" style="margin:10px 0 4px;direction:ltr;text-align:left">'+esc(l.es)+'</p><p class="note" style="font-size:16px">'+esc(l.ar)+'</p></div>';
  });
  h+='<h2>أسئلة</h2><div class="card" id="quiz"></div>';
  var pv=k?'<a class="btn ghost" href="#listen/'+DB.listen[k-1].id+'">← '+esc(DB.listen[k-1].title)+'</a>':'<span></span>';
  var nx=k<DB.listen.length-1?'<a class="btn" href="#listen/'+DB.listen[k+1].id+'">'+esc(DB.listen[k+1].title)+' →</a>':'<a class="btn" href="#speak">المحادثة →</a>';
  h+='<div class="pager">'+pv+nx+'</div>';
  return {html:h,after:function(){quiz(document.getElementById('quiz'),it.qs,'l:'+it.id)}};
};
/* ---------- 5. speaking ---------- */
pages.speak=function(){
  var s=st(),h=crumb('المحادثة')+'<h1>المحادثة</h1><p class="lead">مواقف يومية بجمل جاهزة، مع تدريب نطق: اسمع، كرر، وقارن. كل جملة ليها نسخة بطيئة للتدريب.</p>';
  LV.forEach(function(c){
    var sp=(DB.speak||[]).filter(function(x){return x.lv===c});
    if(!sp.length)return;
    h+='<h2>مستوى <span class="en">'+c+'</span></h2><div class="list">';
    sp.forEach(function(x){h+='<a class="li" href="#speak/'+x.id+'"><span>'+esc(x.title)+'</span><small>'+(x.phrases||x.lines||[]).length+' جمل '+(s.done['sp:'+x.id]?'✓':'')+'</small></a>'});
    h+='</div>';
  });
  return h;
};
pages.speakItem=function(id){
  var k=(DB.speak||[]).map(function(x){return x.id}).indexOf(id);
  if(k<0)return notFound();
  var it=DB.speak[k],h=crumb('المحادثة')+'<h1>'+esc(it.title)+' '+lvBadge(it.lv)+'</h1><p class="lead">'+esc(it.intro)+'</p>';
  h+='<h2>الجمل</h2>';
  (it.phrases||it.lines||[]).forEach(function(p){
    h+='<div class="card"><p class="q" style="direction:ltr;text-align:left;margin:0 0 6px">'+esc(p.es)+'</p><p class="note" style="font-size:16px">'+esc(p.ar)+'</p>'+
       '<div class="row" style="margin-top:8px"><button type="button" class="btn ghost" data-a="'+p.a+'">▶ عادي</button><button type="button" class="btn ghost" data-a="'+p.s+'">▶ بطيء للتدريب</button></div>'+
       (p.tip?'<p class="note" style="margin-top:8px">'+bi(p.tip)+'</p>':'')+'</div>';
  });
  if(it.tips&&it.tips.length){h+='<h2>تدريب النطق</h2><div class="card"><ol class="steps">'+it.tips.map(function(t){return '<li>'+bi(t)+'</li>'}).join('')+'</ol></div>'}
  h+='<h2>اختبر نفسك</h2><div class="card" id="quiz"></div>';
  var pv=k?'<a class="btn ghost" href="#speak/'+DB.speak[k-1].id+'">← '+esc(DB.speak[k-1].title)+'</a>':'<span></span>';
  var nx=k<DB.speak.length-1?'<a class="btn" href="#speak/'+DB.speak[k+1].id+'">'+esc(DB.speak[k+1].title)+' →</a>':'<a class="btn" href="#read">القراءة →</a>';
  h+='<div class="pager">'+pv+nx+'</div>';
  return {html:h,after:function(){quiz(document.getElementById('quiz'),it.qs,'sp:'+it.id)}};
};
/* ---------- 6. reading + writing ---------- */
pages.read=function(){
  var s=st(),h=crumb('القراءة والكتابة')+'<h1>القراءة والكتابة</h1><p class="lead">نصوص قصيرة بأسئلة فهم، وبعدها تمارين كتابة بنموذج إجابة وقائمة مراجعة.</p>';
  LV.forEach(function(c){
    var rd=(DB.read||[]).filter(function(x){return x.lv===c}),wr=(DB.write||[]).filter(function(x){return x.lv===c});
    if(!rd.length&&!wr.length)return;
    h+='<h2>مستوى <span class="en">'+c+'</span></h2><div class="list">';
    rd.forEach(function(x){h+='<a class="li" href="#read/'+x.id+'"><span>قراءة: '+esc(x.title)+'</span><small>'+x.qs.length+' أسئلة '+(s.done['r:'+x.id]?'✓':'')+'</small></a>'});
    wr.forEach(function(x){h+='<a class="li" href="#write/'+x.id+'"><span>كتابة: '+esc(x.title)+'</span><small>'+(s.done['w:'+x.id]?'✓':'')+'</small></a>'});
    h+='</div>';
  });
  return h;
};
pages.readItem=function(id){
  var k=(DB.read||[]).map(function(x){return x.id}).indexOf(id);
  if(k<0)return notFound();
  var it=DB.read[k],h=crumb('القراءة')+'<h1>'+esc(it.title)+' '+lvBadge(it.lv)+'</h1><p class="lead">'+esc(it.intro)+'</p>';
  h+='<div class="card"><div class="row" style="margin-bottom:10px"><button type="button" class="btn ghost" data-a="'+it.a+'">▶ اسمع النص</button><button type="button" class="btn ghost" data-a="'+it.s+'">▶ بطيء</button></div>'+
     '<p class="en" style="direction:ltr;text-align:left;line-height:2">'+esc(it.text)+'</p></div>';
  if(it.gloss&&it.gloss.length){h+='<h2>كلمات صعبة</h2><div class="tw"><table><tr><th class="en">Español</th><th>المعنى</th></tr>'+it.gloss.map(function(g){return '<tr><td class="en">'+esc(g[0])+'</td><td>'+esc(g[1])+'</td></tr>'}).join('')+'</table></div>'}
  h+='<h2>أسئلة الفهم</h2><div class="card" id="quiz"></div>';
  var pv=k?'<a class="btn ghost" href="#read/'+DB.read[k-1].id+'">← '+esc(DB.read[k-1].title)+'</a>':'<span></span>';
  var nx=k<DB.read.length-1?'<a class="btn" href="#read/'+DB.read[k+1].id+'">'+esc(DB.read[k+1].title)+' →</a>':'<a class="btn" href="#write">الكتابة →</a>';
  h+='<div class="pager">'+pv+nx+'</div>';
  return {html:h,after:function(){quiz(document.getElementById('quiz'),it.qs,'r:'+it.id)}};
};
pages.writeItem=function(id){
  var k=(DB.write||[]).map(function(x){return x.id}).indexOf(id);
  if(k<0)return notFound();
  var it=DB.write[k],h=crumb('الكتابة')+'<h1>'+esc(it.title)+' '+lvBadge(it.lv)+'</h1><p class="lead">'+esc(it.intro)+'</p>';
  h+='<div class="card"><b>اكتب في ورقة أو في الملاحظات بتاعتك، وبعدين قارن بالنموذج.</b><p class="note">النموذج مش الإجابة الوحيدة الصح، هو شكل الإجابة الصح.</p><button type="button" class="btn ghost" id="show">شوف النموذج</button></div>';
  h+='<div id="model" style="display:none"><h2>نموذج إجابة</h2><div class="card">'+it.model.map(function(m,i){return '<div class="sent'+(i?'':' first')+'"><div><div class="e en" style="line-height:1.9">'+esc(m[0])+'</div><div class="note" style="font-size:16px">'+esc(m[1])+'</div></div></div>'}).join('')+'</div></div>';
  if(it.checks&&it.checks.length)h+='<h2>راجع كتابتك على النقط دي</h2><div class="card"><ol class="steps">'+it.checks.map(function(c){return '<li>'+esc(c)+'</li>'}).join('')+'</ol></div>';
  h+='<p style="margin-top:16px"><button type="button" class="btn" id="fin">خلصت الكتابة</button></p>';
  var pv=k?'<a class="btn ghost" href="#write/'+DB.write[k-1].id+'">← '+esc(DB.write[k-1].title)+'</a>':'<a class="btn ghost" href="#read">← القراءة</a>';
  var nx=k<DB.write.length-1?'<a class="btn" href="#write/'+DB.write[k+1].id+'">'+esc(DB.write[k+1].title)+' →</a>':'<a class="btn" href="#quiz">الاختبارات →</a>';
  h+='<div class="pager">'+pv+nx+'</div>';
  return {html:h,after:function(){
    document.getElementById('show').addEventListener('click',function(){document.getElementById('model').style.display='block';this.style.display='none'});
    document.getElementById('fin').addEventListener('click',function(){markDone('w:'+it.id);this.textContent='اتسجل ✓';this.className='btn ghost'});
  }};
};
/* ---------- 7. tests ---------- */
pages.quiz=function(){
  var s=st(),h=crumb('الاختبارات')+'<h1>الاختبارات</h1><p class="lead">اختبار بعد كل درس (جوه الدرس نفسه)، واختبار شامل بعد كل مستوى. كل سؤال بيشرح ليه إجابتك صح أو غلط.</p>';
  LV.forEach(function(c){
    if(DB.test&&DB.test[c]){
      var t=DB.test[c],p=s.p['test:'+c];
      h+='<div class="list" style="margin-bottom:10px"><a class="li" href="#quiz/'+c+'"><span>اختبار مستوى <b class="en">'+c+'</b> · '+LVNAME[c]+'</span><small>'+t.qs.length+' سؤال '+(p!=null?p+'/'+t.qs.length:'')+'</small></a></div>';
    }
  });
  h+='<h2>كويز المستوى (١٠ أسئلة)</h2>';
  var anyQ=false;
  LV.forEach(function(c){
    var n=(DB.vocab||[]).filter(function(t){return t.lv===c}).reduce(function(a,t){return a+t.words.length},0);
    if(n>=8){anyQ=true;
      h+='<div class="list" style="margin-bottom:10px"><div class="li"><span><b>كويز <span class="en">'+c+'</span> · '+LVNAME[c]+'</b><br><small class="note">١٠ أسئلة من '+ar(n)+' كلمة، والنتيجة في الآخر</small></span><span class="mini"><a href="#lquiz/'+c+'/m">معاني</a> · <a href="#lquiz/'+c+'/l">استماع</a></span></div></div>';
    }
  });
  if(!anyQ)h+='<p class="note">لسه مفيش كلمات مبنية كفاية لكويز مستوى.</p>';
  h+='<h2>اختبار تحديد المستوى</h2><p class="note">بيغطي القواعد والكلمات والقراءة والاستماع، والأسئلة بتصعب وتسهّل حسب إجاباتك.</p><a class="btn" href="#test">اختبار تحديد المستوى</a>';
  return h;
};
pages.levelTest=function(code){
  var t=DB.test&&DB.test[code];
  if(!t)return notFound();
  var h=crumb('اختبارات')+'<h1>اختبار مستوى <span class="en">'+code+'</span> · '+LVNAME[code]+'</h1><p class="lead">'+t.qs.length+' سؤال على كل حاجة في المستوى: قواعد، كلمات، قراءة، واستماع. جاوب واقرا شرح كل سؤال.</p><div class="card" id="quiz"></div>';
  return {html:h,after:function(){
    var qs=t.qs.map(function(q){return {q:q.q,opts:q.opts,a:q.a,why:q.why,audio:q.audio,txt:q.txt}});
    quiz(document.getElementById('quiz'),qs,'test:'+code,function(score,total){
      var pct=Math.round(100*score/total);
      var msg=pct>=80?'مستوى '+code+' متغطي كويس.':'محتاج ترجع للدروس اللي فيها أخطاء قبل ما تكمل.';
      document.getElementById('quiz').insertAdjacentHTML('afterend','<div class="card"><b>التقدير:</b> '+msg+'</div>');
    });
  }};
};
/* ---------- adaptive placement ---------- */
var SKILL={g:'قواعد',v:'كلمات',r:'قراءة',l:'استماع'};
pages.test=function(){
  return {html:'<h1>اختبار تحديد المستوى</h1><p class="lead">الاختبار بيغطي القواعد والكلمات والقراءة والاستماع، من A1 لـ C2. الأسئلة بتصعب لو جاوبت صح، وبتسهّل لو غلطت، فمش هتجاوب ٣٦ سؤال — هتجاوب حوالي ٢٤. في الآخر بيطلع مستواك ونقاط قوتك وضعفك، وبيوديك على الدرس المناسب.</p><p class="note">ده تقدير لمستوى البداية على الموقع ده، مش شهادة معتمدة: مفيش كلام ولا كتابة هنا.</p><div class="card" id="placement"><button type="button" class="btn" id="go">ابدأ الاختبار</button></div>',after:function(){
    document.getElementById('go').addEventListener('click',function(){startTest()});
  }};
};
function startTest(){
  var bank=DB.placement||[],box=document.getElementById('placement');
  if(!bank.length){
    box.innerHTML='<div class="card"><p><b>بنك أسئلة اختبار المستوى لسه مش مبني.</b></p><p class="note">الاختبار محتاج أسئلة من A1 لـ C2. اللي جاهز دلوقتي: الحروف (٢٦ حرف) ومستوى A1 (٧٠٦ كلمة). الاختبار هيتبني مع المستويات، ومش بنعرض أسئلة ناقصة.</p><a class="btn" href="#lv/A1">ابدأ من A1</a></div>';
    return;
  }
  var byLevel={};LV.forEach(function(c){byLevel[c]=bank.filter(function(q){return q.lv===c})});
  var asked=[],used={},i=0,cur=1,MAX=24,per={},skill={};
  function pick(){
    for(var step=0;step<LV.length;step++){
      var cands=[cur-step,cur+step].filter(function(x){return x>=0&&x<LV.length});
      for(var c=0;c<cands.length;c++){
        var pool=byLevel[LV[cands[c]]].filter(function(q,k){return !used[q.q]});
        if(pool.length)return pool[0];
      }
    }
    return null;
  }
  function ask(){
    if(i>=MAX)return result();
    var q=pick();
    if(!q)return result();
    used[q.q]=1;asked.push(q);
    var opts=rnd(q.opts.map(function(o,k){return{o:o,ok:k===q.a}}));
    var h='<div class="card"><p class="note">سؤال '+(i+1)+' · '+SKILL[q.t]+'</p>';
    if(q.audio)h+='<p>'+P(q.audio,'اسمع الجملة')+'</p>';
    h+='<p class="q">'+bi(q.q)+'</p><div>'+opts.map(function(o,k){return '<button type="button" class="opt'+(hasLatin.test(o.o)?' en-o':'')+'" data-k="'+k+'">'+esc(o.o)+'</button>'}).join('')+'</div></div>';
    box.innerHTML=h;
    box.querySelectorAll('.opt').forEach(function(b){b.addEventListener('click',function(){
      var k=+b.getAttribute('data-k'),ok=opts[k].ok;
      var li=LV.indexOf(q.lv);
      per[q.lv]=per[q.lv]||[0,0];per[q.lv][1]++;if(ok)per[q.lv][0]++;
      skill[q.t]=skill[q.t]||[0,0];skill[q.t][1]++;if(ok)skill[q.t][0]++;
      cur=ok?Math.min(li+1,LV.length-1):Math.max(li-1,0);
      i++;ask();
    })});
  }
  function result(){
    var lvl=0;
    for(var c=0;c<LV.length;c++){var p=per[LV[c]];if(p&&p[1]>=2&&p[0]/p[1]>=0.6)lvl=c}
    var code=LV[lvl],s=st();s.level=code;s.testAt=Date.now();
    var tot=asked.length,right=0;asked.forEach(function(q){});
    Object.keys(per).forEach(function(k){right+=per[k][0]});
    s.testScore=right+'/'+tot;save(s);
    var weak=[],strong=[];
    Object.keys(skill).forEach(function(k){var p=skill[k];if(p[1]<2)return;var r=p[0]/p[1];if(r<0.5)weak.push(SKILL[k]);else if(r>=0.75)strong.push(SKILL[k])});
    var h='<p class="note">نتيجة اختبار تحديد المستوى</p><h1>البداية المقترحة: <span class="en" style="color:var(--gold)">'+code+'</span> · '+LVNAME[code]+'</h1>';
    h+='<div class="card"><b>نتيجتك: '+right+' من '+tot+'</b><div class="list" style="margin-top:10px">';
    LV.forEach(function(c){var p=per[c];if(!p)return;h+='<div class="li"><span class="en">'+c+'</span><small>'+p[0]+' / '+p[1]+'</small></div>'});
    h+='</div><p class="note" style="margin-top:10px">نقاط القوة: '+(strong.length?strong.join('، '):'مفيش نمط واضح بعد')+'<br>نقاط الضعف: '+(weak.length?weak.join('، '):'مفيش نمط واضح بعد')+'</p></div>';
    if(!READY[code]){
      h+='<div class="card"><b>ملاحظة مهمة:</b> المحتوى الكامل المبني دلوقتي هو A1. مستوى '+code+' لسه مش مبني على الموقع، فالبداية العملية هي A1 — ودروس '+code+' هتتضاف هنا أول ما تتبني.</p><a class="btn" href="#lv/A1">ابدأ من A1</a></div>';
    } else {
      h+='<div class="card"><b>ابدأ من هنا:</b><p>دروس مستوى <b class="en">'+code+'</b> الأول: القواعد والكلمات على مستواك.</p><a class="btn" href="#lv/'+code+'">دروس مستوى '+code+' ←</a></div>';
    }
    h+='<h2>مراجعة إجاباتك</h2><div class="card">';
    asked.forEach(function(q,k){
      h+='<div style="border-bottom:1px solid var(--line);padding:10px 0"><p class="note">سؤال '+(k+1)+' · <b class="en">'+q.lv+'</b> · '+SKILL[q.t]+'</p><p>'+bi(q.q)+'</p><p class="note">الصح: <b>'+esc(q.opts[q.a])+'</b></p><p class="note">'+bi(q.why)+'</p></div>';
    });
    h+='</div><p><button type="button" class="btn ghost" id="redo">اعمل الاختبار تاني</button></p>';
    box.innerHTML=h;
    document.getElementById('redo').addEventListener('click',function(){startTest()});
    window.scrollTo(0,0);
  }
  ask();
}
/* ---------- progress ---------- */
pages.progress=function(){
  var s=st(),h='<h1>تقدّمي والمراجعة</h1>';
  var lp=levelProgress('A1');
  h+='<div class="card"><b>مستوى A1:</b> '+lp[0]+' من '+lp[1]+' وحدة خلصت<div class="bar" style="margin-top:8px"><i style="width:'+(lp[1]?Math.round(100*lp[0]/lp[1]):0)+'%"></i></div>';
  if(s.level)h+='<p class="note" style="margin-top:10px">آخر اختبار تحديد مستوى: <b class="en">'+esc(s.level)+'</b>'+(s.testScore?' · '+esc(s.testScore):'')+'</p>';
  h+='</div>';
  var scores=Object.keys(s.p||{});
  if(scores.length){
    h+='<h2>درجات الكويزات</h2><div class="list">';
    scores.slice(-12).reverse().forEach(function(k){
      var label=k.split(':')[0]==='g'?'قواعد':k.split(':')[0]==='t'?'كلمات':k.split(':')[0]==='l'?'استماع':k.split(':')[0]==='sp'?'محادثة':k.split(':')[0]==='r'?'قراءة':k.split(':')[0]==='test'?'اختبار':'كويز';
      h+='<div class="li"><span>'+label+' · <span class="en">'+esc(k.split(':')[1]||'')+'</span></span><small>'+s.p[k]+' نقطة</small></div>';
    });
    h+='</div>';
  }
  var review=Object.keys(s.cards||{}).filter(function(w){return s.cards[w]==='no'});
  h+='<h2>مراجعة الكلمات</h2>';
  if(review.length){h+='<p class="note">'+review.length+' كلمة قلت إنك مش عارفها. راجعها هنا.</p><div class="card"><div class="list">'+review.slice(0,40).map(function(w){return '<div class="li"><span class="en">'+esc(w)+'</span><small><a href="#cards">راجع</a></small></div>'}).join('')+'</div></div>'}
  else h+='<p class="note">مفيش كلمات في المراجعة. الفلاش كاردز في كل موضوع هي اللي بتملا القايمة دي.</p>';
  h+='<h2>الأخطاء</h2>';
  if((s.mistakes||[]).length){
    h+='<p class="note">آخر '+Math.min(20,s.mistakes.length)+' غلطة، وكل واحدة معاها شرح.</p><div class="card">';
    s.mistakes.slice(0,20).forEach(function(m){
      h+='<div style="border-bottom:1px solid var(--line);padding:10px 0"><p>'+bi(m.q)+'</p><p class="note">إجابتك: '+esc(m.your)+' · الصح: <b>'+esc(m.correct)+'</b></p>'+(m.why?'<p class="note">'+bi(m.why)+'</p>':'')+'</div>';
    });
    h+='</div>';
  } else h+='<p class="note">مفيش أخطاء مسجلة. أي غلطة في أي كويز بتتسجل هنا بشرحها.</p>';
  h+='<p style="margin-top:20px"><button type="button" class="btn ghost" id="reset">مسح التقدم كله</button></p>';
  return {html:h,after:function(){
    var r=document.getElementById('reset');
    if(r)r.addEventListener('click',function(){if(confirm('متأكد؟ هيتشال كل تقدمك في الإنجليزي.')){try{localStorage.removeItem(KEY)}catch(e){}location.hash='#home';route()}});
  }};
};
pages.saved=function(){
  var sv=(load().saved||[]);
  var h=crumb('المحفوظات')+'<h1>المحفوظات <span class="star-ic on">★</span></h1>';
  if(!sv.length){
    return h+'<div class="card"><p><b>لسه مفيش كلمات محفوظة.</b></p><p class="note">في أي موضوع كلمات، دوس ★ جنب الكلمة وهتلاقيها هنا في أي وقت، بالنطق والمعنى والمثال.</p><p><a class="btn" href="#vocab">افتح المواضيع</a></p></div>';
  }
  h+='<p class="lead">'+ar(sv.length)+' كلمة محفوظة. دوس ★ تاني على أي كلمة تشيلها من هنا.</p><div class="card">';
  sv.forEach(function(w){h+=wordRow(w)});
  h+='</div>';
  return h;
};
pages.search=function(){
  var h=crumb('بحث')+'<h1>بحث في بنك الكلمات</h1>'+
   '<p class="lead">اكتب عربي أو إنجليزي: البحث بيدور في الكلمة والمعنى والنطق والجملة، في كل المستويات المبنية ('+ar((DB.vocab||[]).reduce(function(a,t){return a+t.words.length},0))+' كلمة).</p>'+
   '<div class="card"><input id="qs" class="srch" type="search" placeholder="مثال: book أو كتاب" autocomplete="off" aria-label="بحث في الكلمات"><p class="note" id="qcount"></p><div id="qres"></div></div>';
  return {html:h,after:function(){
    var inp=document.getElementById('qs'),cnt=document.getElementById('qcount'),res=document.getElementById('qres');
    function run(){
      var q=inp.value.trim();
      if(!q){cnt.textContent='';res.innerHTML='<p class="note">اكتب حاجة فوق، أو اختار من <a href="#vocab">المواضيع</a>.</p>';return}
      var all=searchWords(q),show=all.slice(0,60);
      cnt.innerHTML='<b>'+ar(all.length)+'</b> نتيجة لـ«'+esc(q)+'»'+(all.length>show.length?' — بتبيّن أول '+ar(show.length)+' بس، ضيّق البحث':'');
      res.innerHTML=show.length?show.map(function(w){return wordRow(w)}).join(''):'<p class="note">مفيش نتيجة بالكلمة دي. جرّب كلمة أقصر أو معناها بالعربي.</p>';
    }
    inp.addEventListener('input',run);run();
  }};
};
pages.levelQuiz=function(code,mode){
  if(LV.indexOf(code)<0)return notFound();
  var words=(DB.vocab||[]).filter(function(t){return t.lv===code}).reduce(function(a,t){return a.concat(t.words.map(function(w){return {w:w,lv:t.lv}}))},[]);
  if(words.length<8)return notFound();
  var listen=mode==='l';
  var h=crumb('الاختبارات')+'<h1>كويز مستوى <span class="en">'+code+'</span> · '+(listen?'اختيار بالاستماع':'معاني الكلمات')+'</h1>'+
   '<p class="lead">'+ar(10)+' أسئلة عشوائية من كلمات '+code+' ('+ar(words.length)+' كلمة). '+(listen?'هتسمع الكلمة وتختار معناها.':'هتشوف الكلمة وتختار معناها بالعربي.')+' كل غلطة بتتسجل في صفحة التقدم.</p><div class="card" id="quiz"></div>';
  return {html:h,after:function(){
    var pick=rnd(words).slice(0,10);
    var qs=pick.map(function(o){
      var w=o.w;
      var others=rnd(words.filter(function(x){return x.w.ar!==w.ar&&x.w.es!==w.es})).slice(0,2);
      if(!others.length)others=rnd(words).slice(0,2);
      var opts=[w.ar].concat(others.map(function(x){return x.w.ar}));
      if(listen)return {q:'اسمع الكلمة واختار معناها',audio:w.a,txt:w.es,opts:opts,a:0,why:'«'+w.es+'» = '+w.ar+'.'};
      return {q:'إيه معنى «'+w.es+'»؟',opts:opts,a:0,why:'«'+w.es+'» = '+w.ar+' — '+w.ex};
    });
    quiz(document.getElementById('quiz'),qs,'lq:'+code+':'+(listen?'l':'m'));
  }};
};
pages.map=function(){
  var h=crumb('كل الدروس')+'<h1>كل الدروس</h1><p class="lead">كل حاجة مفتوحة، من غير ما تفتح حاجة قبل التانية.</p>';
  h+='<h2>الحروف</h2><div class="grid ltr">';
  (DB.letters||[]).forEach(function(l){h+=tile('#abc/'+l.id,l.l,l.video?'▶ فيديو':'درس')});
  h+='</div><h2>بنك الكلمات (المستويات)</h2><div class="grid">';
  LV.forEach(function(c){var n=WBCOUNT[c]||0;h+=tile('#w/'+c,c,n?ar(n)+' كلمة':'لسه مش موجود')});
  h+='</div><h2>المفردات بالموضوع</h2><div class="list">';
  (DB.vocab||[]).forEach(function(t){h+='<a class="li" href="#vocab/'+t.id+'"><span>'+esc(t.title)+'</span><small>'+lvBadge(t.lv)+' '+ar(t.words.length)+' كلمة</small></a>'});
  h+='</div><h2>القواعد</h2><div class="list">';
  (DB.grammar||[]).forEach(function(g){h+='<a class="li" href="#gram/'+g.id+'"><span>'+esc(g.title)+'</span><small>'+lvBadge(g.lv)+'</small></a>'});
  h+='</div>';
  return h;
};
pages.wordbank=function(code){
  if(LV.indexOf(code)<0)return notFound();
  var h=crumb('بنك الكلمات')+'<h1>بنك كلمات <span class="en">'+code+'</span></h1>';
  h+='<div class="card"><p class="note">ده بنك الكلمات الأصلي اللي كان على الموقع من الأول: كل كلمة بمعناها ونوعها وجملة إنجليزية. النطق العربي المكتوب والمثال المترجم والفلاش كاردز لسه مش مبنيين لبنك '+code+' — اللي مبني كامل بالشكل ده هو A1 و A2 في قسم <a href="#vocab">الكلمات</a>.</p><p id="wbn" class="note">بيحمّل…</p><div id="wbl"></div></div>';
  return {html:h,after:function(){
    var box=document.getElementById('wbl'),cnt=document.getElementById('wbn');
    fetch('/data/words-'+code+'.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(list){
      cnt.innerHTML='<b>'+ar(list.length)+'</b> كلمة في بنك '+code+'.';
      var POS={n:'اسم',v:'فعل',adj:'صفة',adv:'ظرف',prep:'حرف جر',pron:'ضمير',conj:'حرف ربط',num:'عدد',det:'أداة',phr:'تعبير'};
      box.innerHTML=list.map(function(x){
        return '<div class="wrow" style="grid-template-columns:1fr 1fr"><span class="en we">'+esc(x.w)+'</span><span class="wa">'+esc(x.ar)+' <small class="note">'+(POS[x.p]||esc(x.p||''))+'</small></span></div>'+(x.e?'<div class="note" style="margin:-2px 0 10px;direction:ltr;text-align:left">'+esc(x.e)+'</div>':'');
      }).join('');
    }).catch(function(){cnt.innerHTML='ملف بنك '+code+' مش موجود.';});
  }};
};
/* ---------- router ---------- */
var SECNAME={home:'الرئيسية',abc:'الحروف والنطق',vocab:'الكلمات',cards:'فلاش كاردز',gram:'القواعد',listen:'الاستماع',speak:'المحادثة',read:'القراءة',write:'الكتابة',quiz:'الاختبارات',test:'اختبار المستوى',progress:'التقدم والمراجعة',lv:'مستوى',saved:'المحفوظات',search:'بحث',lquiz:'كويز مستوى'};
function notFound(){return '<h1>الصفحة دي مش موجودة</h1><p class="lead"><a href="#home">ارجع للرئيسية</a></p>'}
function oldLink(kind,listHref,listHtml){
  return '<div class="card"><p><b>الرابط القديم ده ('+esc(kind)+') مالوش مقابل في النسخة الجديدة.</b></p><p class="note">النسخة الموحّدة رتّبت '+esc(kind)+' بشكل تاني، فبدل صفحة ناقصة، دي القائمة الكاملة اللي تقدر تبدأ منها. <a href="'+listHref+'">افتح القائمة</a></p></div>'+listHtml;
}
function route(){
  var h=(location.hash||'#home').slice(1),parts=h.split('/'),a=parts[0],b=parts[1],r;
  if(a==='home'||!a)r=pages.home();
  else if(a==='map')r=pages.map();
  else if(a==='abc')r=b?pages.letter(b):pages.abc();
  else if(a==='w')r=b?pages.wordbank(b):pages.map();
  else if(a==='l')r=(DB.letters||[]).map(function(x){return x.id}).indexOf(b)>=0?pages.letter(b):oldLink('حرف','#abc',pages.abc());
  else if(a==='t')r=(DB.vocab||[]).map(function(x){return x.id}).indexOf(b)>=0?pages.topic(b):oldLink('موضوع','#vocab',pages.vocab());
  else if(a==='g')r=(b&&(DB.grammar||[]).map(function(x){return x.id}).indexOf(b)>=0)?pages.lesson(b):oldLink('درس قواعد','#gram',pages.gram());
  else if(a==='w')r=(DB.vocab||[]).map(function(x){return x.id}).indexOf(b)>=0?pages.topic(b):oldLink('موضوع','#vocab',pages.vocab());
  else if(a==='vocab')r=b?pages.topic(b):pages.vocab();
  else if(a==='cards')r=pages.cards(b);
  else if(a==='gram')r=b?pages.lesson(b):pages.gram();
  else if(a==='listen')r=b?pages.listenItem(b):pages.listen();
  else if(a==='speak')r=b?pages.speakItem(b):pages.speak();
  else if(a==='read')r=b?pages.readItem(b):pages.read();
  else if(a==='write')r=b?pages.writeItem(b):pages.write();
  else if(a==='quiz')r=b?pages.levelTest(b):pages.quiz();
  else if(a==='lquiz')r=pages.levelQuiz(b,parts[2]);
  else if(a==='saved')r=pages.saved();
  else if(a==='search')r=pages.search();
  else if(a==='test')r=pages.test();
  else if(a==='progress')r=pages.progress();
  else if(a==='lv')r=pages.level(b);
  else r=notFound();
  var html=typeof r==='string'?r:r.html;
  app.innerHTML=top()+html;
  try{if(window.EazProgress)EazProgress.visit('en',a||'home',SECNAME[a]?(SECNAME[a]+(a==='lv'&&b?' '+b:'')):'قسم')}catch(e){}
  window.scrollTo(0,0);
  paintSavedCount();paintRate();paintAccent();
  if(r&&r.after)r.after();
}
/* ---------- boot ---------- */
var FILES=['letters','placement'];
var KINDS=['vocab','grammar','listen','speak','read','write','test'];
KINDS.forEach(function(k){LV.forEach(function(l){FILES.push(k==='vocab'?'words-en-'+l.toLowerCase():k+'-'+l)})});
function boot(){
  Promise.all(FILES.map(function(f){
    return fetch('data/'+f+'.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){DB[f]=j}).catch(function(){DB[f]=null});
  })).then(function(){
    KINDS.forEach(function(k){
      if(k==='test'){
        DB.test={};
        LV.forEach(function(l){if(DB['test-'+l])DB.test[l]=DB['test-'+l]});
      }else if(k==='vocab'){
        DB.vocab=[];DB.wordsMeta={};DB.wordCount={};
        LV.forEach(function(l){
          var j=DB['words-en-'+l.toLowerCase()];
          if(j&&j.topics&&j.topics.length){
            j.topics.forEach(function(t){t.lv=l;DB.vocab.push(t)});
            DB.wordsMeta[l]=j;
            DB.wordCount[l]=j.topics.reduce(function(a,t){return a+t.words.length},0);
            j.topics.forEach(function(tt){tt.words.forEach(function(w){var kk=w.es+'|'+l;WMAP[kk]={es:w.es,ar:w.ar,pron:w.pron,pos:w.pos,ex:w.ex,exar:w.exar,a:w.a,s:w.s,lv:l};ALLW.push(WMAP[kk])})});
            DB.wordsSplit=DB.wordsSplit||{};
            DB.wordsSplit[l]=j.topics.reduce(function(a,t){t.words.forEach(function(w){if(w.src==='pcic')a.pcic++;else a.freq++});return a},{pcic:0,freq:0});
          }else{DB.wordCount[l]=0}
        });
      }else{
        DB[k]=[];
        LV.forEach(function(l){var j=DB[k+'-'+l];if(j&&j.length)DB[k]=DB[k].concat(j)});
      }
    });
    refreshReady();
    window.addEventListener('hashchange',route);
    route();
  });
}

/* ---------- v3 home (new design, 2026-12) ---------- */
(function(){
  if(!window.V3)return;
  var _top=top;
  function isHome(){var h=location.hash;return !h||h==='#home'}
  top=function(){return isHome()?'':_top()};
  pages.home=function(){
    var wc=0,tt=0,lv=[],k,t;
    for(k in DB.wordCount){wc+=DB.wordCount[k]||0;tt+=((DB.wordsMeta&&DB.wordsMeta[k]&&DB.wordsMeta[k].topics)?DB.wordsMeta[k].topics.length:0)}
    LV.forEach(function(c){lv.push({code:c,words:DB.wordCount[c]||0,on:!!READY[c]})});
    var tests=0;for(t in (DB.test||{})){tests+=((DB.test[t]&&DB.test[t].qs)?DB.test[t].qs.length:0)}
    var sm=[];
    (DB.vocab||[]).forEach(function(tp){
      if(sm.length>=3)return;
      (tp.words||[]).forEach(function(w){
        if(sm.length<3&&w.a)sm.push({w:w.es,ar:w.ar,pr:w.pron,a:'/audio/'+w.a+'.mp3'});
      });
    });
    return V3.langPage({
      id:'en',name:'الإنجليزي',latin:'English from zero',img:'/assets/img/v3/lang-en.png',
      note:'تعلّم الإنجليزي كله بالعربي: حروف، كلمات، قواعد، واختبار مستوى.',
      words:wc,topics:tt,grammar:(DB.grammar||[]).length,
      listen:(DB.listen||[]).length,speak:(DB.speak||[]).length,
      read:(DB.read||[]).length,write:(DB.write||[]).length,
      tests:tests,placement:(DB.placement||[]).length,letters:(DB.letters||[]).length,
      levels:lv,samples:sm,start:'#lv/A1'
    });
  };

  /* writing index: the live app only has writeItem, so #write on its own showed "not found" */
  pages.write=function(){
    var all=DB.write||[];
    var h=crumb('الكتابة')+'<h1>الكتابة</h1><p class="lead">تمرين كتابة قصير، وبعده تشوف نموذج الإجابة وتقارن.</p>';
    if(!all.length){h+='<div class="card"><p><b>القسم ده لسه مش مبني للغة دي.</b></p><a class="btn ghost" href="#home">رجوع للرئيسية</a></div>';return h}
    LV.forEach(function(c){
      var ws=all.filter(function(x){return x.lv===c});
      if(!ws.length)return;
      h+='<h2>مستوى <span class="en">'+c+'</span></h2><div class="list">'+
        ws.map(function(x){return '<a class="li" href="#write/'+x.id+'"><span>✍ '+esc(x.title)+'</span><small>'+(x.checks?x.checks.length+' نقط':'')+'</small></a>'}).join('')+'</div>';
    });
    return h;
  };
})();

boot();
})();
