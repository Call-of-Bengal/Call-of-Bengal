(()=>{
const incoming=new URLSearchParams(location.search);
if(incoming.get('from')!=='archive')return;
const params=new URLSearchParams();
const q=incoming.get('q');if(q&&q.trim())params.set('q',q.trim());
const genre=incoming.get('genre');if(['fantasy','horror','romance','moral'].includes(genre))params.set('genre',genre);
const source=incoming.get('source');if(['COB-001','COB-002'].includes(source))params.set('source',source);
const y=incoming.get('scroll');if(y!==null&&/^\d{1,8}$/.test(y))params.set('scroll',y);
const href='../archive.html'+(params.size?'?'+params.toString():'');
document.querySelectorAll('[data-archive-return]').forEach(a=>a.href=href);
})();
