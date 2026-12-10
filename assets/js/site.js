/* One place for the site name, the badge and the shared links. Change the name here only. */
window.EAZ={
  name:'من الألف للياء',
  badge:'أ–ي',
  tagline:'تعلّم اللغات بالعربي',
  channel:'https://www.youtube.com/@EnglishAtoZDaily',
  repo:'https://github.com/englishatoz/englishatoz.github.io'
};
window.EAZ.ar=function(n){
  var d='٠١٢٣٤٥٦٧٨٩',x=String(n==null?0:n).replace(/(\d)(?=(\d{3})+(?!\d))/g,'$1٬');
  return x.replace(/[0-9]/g,function(c){return d[+c]});
};
window.EAZ.brandHTML=function(){
  return '<span class="mark">'+this.badge+'</span><span>'+this.name+'</span>';
};
