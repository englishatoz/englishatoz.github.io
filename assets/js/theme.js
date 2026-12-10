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
  /* the toggle button may not exist yet when this runs in <head>; paint it once the DOM is ready */
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',function(){paint(root.getAttribute('data-theme')||pick())})}
  document.addEventListener('click',function(e){
    var el=e.target.closest?e.target.closest('[data-theme-toggle]'):null;
    if(!el)return;
    var next=root.getAttribute('data-theme')==='dark'?'light':'dark';
    try{localStorage.setItem(KEY,next)}catch(err){}
    paint(next);
  });
})();
