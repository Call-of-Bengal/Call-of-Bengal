(()=>{
const target=document.getElementById('records');
const featured=document.getElementById('featured-records');
if(!target&&!featured)return;
const list=target||featured;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const genres={fantasy:['판타지·모험','রূপকথা ও অভিযান'],horror:['공포·미스터리','ভৌতিক ও রহস্য'],romance:['로맨스·가족','প্রেম ও পরিবার'],moral:['교훈·풍자','নীতিকথা ও ব্যঙ্গ']};
const allowed=new Set(['all',...Object.keys(genres)]);
const sources={'COB-001':{name:'Folk-Tales of Bengal',lang:'en'},'COB-002':{name:'Thakurmar Jhuli',lang:'bn'}};
const allowedSources=new Set(['all',...Object.keys(sources)]);
const input=document.getElementById('archive-search');
const buttons=[...document.querySelectorAll('[data-genre]')];
const sourceButtons=[...document.querySelectorAll('[data-source]')];
const count=document.getElementById('result-count');
const empty=document.getElementById(target?'empty-state':'featured-empty');
const noResults=document.getElementById('no-results');
const error=document.getElementById(target?'archive-error':'featured-error');
const loading=document.getElementById('story-loading');
let stories=[],status='loading',genre='all',source='all',restoreY=null,loadVersion=0;
function stateFromURL(){
 if(!input)return;
 const params=new URLSearchParams(location.search);
 input.value=params.get('q')||'';
 const g=params.get('genre');genre=allowed.has(g)?g:'all';
 const src=params.get('source');source=allowedSources.has(src)?src:'all';
 const y=params.get('scroll');restoreY=y!==null&&/^\d{1,8}$/.test(y)?Number(y):null;
}
stateFromURL();
function syncURL(){
 if(!input)return;
 const url=new URL(location.href);const q=input.value.trim();
 if(q)url.searchParams.set('q',q);else url.searchParams.delete('q');
 if(genre!=='all')url.searchParams.set('genre',genre);else url.searchParams.delete('genre');
 if(source!=='all')url.searchParams.set('source',source);else url.searchParams.delete('source');
 url.searchParams.delete('scroll');restoreY=null;
 history.replaceState(history.state,'',url.pathname+url.search+url.hash);
}
function detailURL(s){
 if(!target)return s.url;
 const params=new URLSearchParams({from:'archive'});
 const q=input.value.trim();if(q)params.set('q',q);
 if(genre!=='all')params.set('genre',genre);
 if(source!=='all')params.set('source',source);
 return s.url+'?'+params.toString();
}
function card(s){
 const g=genres[s.genre]||['민담','লোককথা'];const url=esc(detailURL(s));
 const valid=typeof s.thumbnail_image==='string'&&/^assets\/thumbnails\/[a-zA-Z0-9_-]+\.webp$/.test(s.thumbnail_image);
 const w=Number(s.thumbnail_width),h=Number(s.thumbnail_height);
 const size=Number.isInteger(w)&&w>0&&Number.isInteger(h)&&h>0?` width="${w}" height="${h}"`:'';
 const image=valid?`<a class="record-cover" href="${url}" aria-label="${esc(s.title_ko)} 자세히 보기"><img src="${esc(s.thumbnail_image)}" alt="${esc(s.title_ko)} 원전 삽화"${size} loading="lazy" decoding="async"/></a>`:'';
 const sourceInfo=Object.hasOwn(sources,s.source_id)?sources[s.source_id]:null;
 const originalLang=sourceInfo?.lang||((typeof s.original_language==='string'&&/^[a-z]{2,3}$/.test(s.original_language))?s.original_language:'');
 const langAttr=originalLang?` lang="${esc(originalLang)}"`:'';
 const sourceLabel=target&&sourceInfo?`<p class="record-source"><span lang="en">${esc(sourceInfo.name)}</span></p>`:'';
 const titleSecond=s.title_original?`<span class="record-original"${langAttr}>${esc(s.title_original)}</span>`:(s.title_bn?`<span class="bn" lang="bn">${esc(s.title_bn)}</span>`:'');
 return `<article class="record">${image}<div class="record-copy"><a href="${url}"><h3>${esc(s.title_ko)}${titleSecond}</h3></a>${sourceLabel}<p class="record-meta">${esc(g[0])}<span class="bn" lang="bn">${esc(g[1])}</span></p>${s.summary_ko?`<p class="record-desc">${esc(s.summary_ko)}</p>`:''}</div></article>`;
}
function render(){
 const ready=status==='ready';
 loading.hidden=status!=='loading';error.hidden=status!=='error';
 empty.hidden=!ready||stories.length!==0;
 if(noResults)noResults.hidden=true;
 list.setAttribute('aria-busy',String(status==='loading'));
 list.hidden=true;list.innerHTML='';
 if(count)count.textContent=status==='loading'?'불러오는 중… · লোড হচ্ছে…':status==='error'?'불러오기 실패 · লোড করা যায়নি':'';
 if(ready){
  const q=input?input.value.trim().toLocaleLowerCase():'';
  const selected=featured?stories.slice(0,4):stories.filter(s=>(source==='all'||s.source_id===source)&&(genre==='all'||s.genre===genre)&&[s.title_ko,s.title_original,s.title_bn,s.summary_ko,s.summary_bn,s.collector_ko,s.collector_bn,s.source_id,Object.hasOwn(sources,s.source_id)?sources[s.source_id].name:'',...(Array.isArray(s.tags)?s.tags:[])].join(' ').toLocaleLowerCase().includes(q));
  list.innerHTML=selected.map(card).join('');list.hidden=!selected.length;
  if(noResults){
   noResults.hidden=stories.length===0||selected.length!==0;
   const unregistered=source!=='all'&&!stories.some(s=>s.source_id===source);
   document.getElementById('no-results-title').textContent=unregistered?'이 원전의 민담은 아직 등록되지 않았습니다.':'검색 결과 없음';
   document.getElementById('no-results-bn').textContent=unregistered?'এই গ্রন্থের কোনো লোককথা এখনও নিবন্ধিত হয়নি।':'কোনো ফলাফল পাওয়া যায়নি।';
  }
  if(count)count.textContent=`${selected.length}건 · ${selected.length.toLocaleString('bn-BD')}টি গল্প`;
 }
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.genre===genre)));
 sourceButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.source===source)));
}
async function restoreScroll(){
 if(restoreY===null||status!=='ready')return;
 const y=restoreY;
 if(document.fonts)await document.fonts.ready;
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 if(restoreY!==y)return;
 window.scrollTo({top:y,behavior:'instant'});
 restoreY=null;
 const url=new URL(location.href);url.searchParams.delete('scroll');history.replaceState(history.state,'',url.pathname+url.search+url.hash);
}
async function load(){
 const version=++loadVersion;status='loading';render();
 try{
  const r=await fetch('data/stories.json',{cache:'no-cache'});
  if(!r.ok)throw new Error('HTTP '+r.status);
  const data=await r.json();if(!Array.isArray(data))throw new Error('Invalid story list');
  if(version!==loadVersion)return;
  stories=data.filter(s=>s&&s.published===true&&typeof s.title_ko==='string'&&typeof s.title_bn==='string'&&typeof s.url==='string'&&/^stories\/[a-zA-Z0-9_/-]+\.html$/.test(s.url));
  status='ready';
 }catch(e){if(version!==loadVersion)return;status='error';stories=[];console.error('Call of Bengal: story data unavailable',e)}
 render();restoreScroll();
}
// Capture the current list position just before navigation, including keyboard and middle-click.
if(target){
 const remember=e=>{const a=e.target.closest('a[href]');if(!a||!target.contains(a))return;const url=new URL(a.getAttribute('href'),location.href);if(url.searchParams.get('from')!=='archive')return;url.searchParams.set('scroll',String(Math.max(0,Math.round(window.scrollY))));a.href=url.href;};
 ['pointerdown','click','auxclick','contextmenu'].forEach(type=>target.addEventListener(type,remember));
}
buttons.forEach(b=>b.addEventListener('click',()=>{genre=b.dataset.genre;syncURL();render()}));
sourceButtons.forEach(b=>b.addEventListener('click',()=>{source=b.dataset.source;syncURL();render()}));
if(input)input.addEventListener('input',()=>{syncURL();render()});
window.addEventListener('popstate',()=>{stateFromURL();render();restoreScroll()});
document.querySelectorAll('[data-retry]').forEach(b=>b.addEventListener('click',load));
load();
})();
