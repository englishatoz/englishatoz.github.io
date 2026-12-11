/* Light/dark theme. Saved per device. No network, no keys. */
(function(){
  var root=document.documentElement, KEY='eaz.theme';
  function pick(){
    var q=null;try{q=new URLSearchParams(location.search).get('theme')}catch(e){}
    var saved=null;try{saved=localStorage.getItem(KEY)}catch(e){}
    if(q==='dark'||q==='light')return q;
    if(saved==='dark'||saved==='light')return saved;
    try{return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch(e){return 'light'}
  }
  function paint(t){
    root.setAttribute('data-theme',t);
    var m=document.querySelector('meta[name="theme-color"]');
    if(m)m.setAttribute('content',t==='dark'?'#0b0b0c':'#f7f6f3');
    var b=document.querySelectorAll('[data-theme-toggle]');
    for(var i=0;i<b.length;i++){
      b[i].setAttribute('aria-pressed',t==='dark'?'true':'false');
      b[i].setAttribute('aria-label',t==='dark'?'الوضع الفاتح':'الوضع الداكن');
    }
  }
  paint(pick());
  /* the toggle may be rendered after this runs (the language pages build it from script),
     so keep its aria state in step with the theme whenever the page changes */
  function syncBtn(){
    var b=document.querySelector('[data-theme-toggle]');if(!b)return;
    var t=root.getAttribute('data-theme')||'light';
    if(b.getAttribute('aria-pressed')!==(t==='dark'?'true':'false'))paint(t);
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',syncBtn)}
  syncBtn();
  if(window.MutationObserver){var mo=new MutationObserver(syncBtn);mo.observe(document.documentElement,{childList:true,subtree:true})}
  document.addEventListener('click',function(e){
    var el=e.target.closest?e.target.closest('[data-theme-toggle]'):null;
    if(!el)return;
    var next=root.getAttribute('data-theme')==='dark'?'light':'dark';
    try{localStorage.setItem(KEY,next)}catch(err){}
    paint(next);
  });
})();
