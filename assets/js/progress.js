/* Where you stopped, per language. Stored on the device only. */
(function(){
  var KEY='eaz.progress.v1';
  function read(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
  function write(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
  function visit(lang,section,title){
    var o=read();o.v=o.v||{};o.v[lang]=o.v[lang]||{};
    if(section)o.v[lang][section]=Date.now();
    o.last={lang:lang,section:section||'',title:title||'',href:location.pathname+(location.hash||''),ts:Date.now()};
    write(o);
  }
  function last(){return read().last||null}
  function sections(lang){return Object.keys((read().v||{})[lang]||{})}
  function countIn(lang,list){
    var have=sections(lang),n=0;
    for(var i=0;i<list.length;i++)if(have.indexOf(list[i])>=0)n++;
    return n;
  }
  function languagesStarted(){var v=read().v||{},n=0;for(var k in v)if(Object.keys(v[k]).length)n++;return n}
  function totalSections(){var v=read().v||{},n=0;for(var k in v)n+=Object.keys(v[k]).length;return n}
  function reset(){write({})}
  window.EazProgress={visit:visit,last:last,sections:sections,countIn:countIn,languagesStarted:languagesStarted,totalSections:totalSections,reset:reset};
})();
