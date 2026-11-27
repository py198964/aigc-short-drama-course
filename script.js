(() => {
  'use strict';
  const $ = (q, root = document) => root.querySelector(q);
  const $$ = (q, root = document) => Array.from(root.querySelectorAll(q));
  const menu = $('#menu-button'), backdrop = $('#nav-backdrop');
  function setMenu(open) { document.body.classList.toggle('nav-open', open); menu.setAttribute('aria-expanded', String(open)); backdrop.hidden = !open; }
  menu.addEventListener('click', () => setMenu(!document.body.classList.contains('nav-open')));
  backdrop.addEventListener('click', () => setMenu(false));
  $$('#sidebar nav a, .brand').forEach(a => a.addEventListener('click', () => setMenu(false)));
  $('#print-button').addEventListener('click', () => window.print());
  const printStates = new Map();
  window.addEventListener('beforeprint', () => { $$('.prompt, .model-card').forEach(d => { printStates.set(d, d.open); d.open = true; }); });
  window.addEventListener('afterprint', () => { printStates.forEach((open, d) => { d.open = open; }); printStates.clear(); });
  const toast = $('#copy-toast'); let toastTimer;
  function announce(msg) { toast.textContent = msg; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2300); }
  function legacyCopy(text) { const el = document.createElement('textarea'); el.value = text; el.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.append(el); el.select(); const ok = document.execCommand('copy'); el.remove(); return ok; }
  $$('.copy-button').forEach(btn => btn.addEventListener('click', async () => {
    const text = $('pre', btn.parentElement).textContent;
    try { if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text); else if (!legacyCopy(text)) throw new Error('copy'); announce('提示词已复制'); }
    catch { if (legacyCopy(text)) announce('提示词已复制'); else { const sel = getSelection(); const range = document.createRange(); range.selectNodeContents($('pre', btn.parentElement)); sel.removeAllRanges(); sel.addRange(range); announce('已选中提示词，可按 Ctrl+C 复制'); } }
  }));
  const dialog = $('#image-dialog'), fullImage = $('.image-stage img', dialog), original = $('#open-original'); let previousFocus;
  $$('.image-button').forEach(btn => btn.addEventListener('click', () => { previousFocus = btn; fullImage.src = btn.dataset.full; fullImage.alt = btn.dataset.caption; $('p', dialog).textContent = btn.dataset.caption; original.href = btn.dataset.full; dialog.showModal(); $('#close-image').focus(); }));
  $('#close-image').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { fullImage.removeAttribute('src'); previousFocus?.focus({preventScroll:true}); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); $('#search-results').hidden = true; } });
  $$('video').forEach(video => video.addEventListener('play', () => $$('video').forEach(other => { if (other !== video && !other.paused) other.pause(); })));
  const search = $('#course-search'), results = $('#search-results');
  function revealModel(id) { const el=document.getElementById(id); if(el?.classList.contains('model-card'))el.open=true; }
  $$('.model-index a').forEach(a=>a.addEventListener('click',()=>revealModel(a.hash.slice(1))));
  addEventListener('hashchange',()=>revealModel(location.hash.slice(1)));
  revealModel(location.hash.slice(1));
  const index = $$('.searchable').map(el => {
    const clone = el.cloneNode(true); if (el.classList.contains('knowledge-section')) clone.querySelectorAll('.case-card, .model-card').forEach(n => n.remove());
    return {id:el.id,title:el.dataset.searchTitle,text:clone.textContent.toLowerCase()};
  });
  let searchTimer;
  search.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => {
    const q = search.value.trim().toLowerCase(); results.replaceChildren(); if (!q) { results.hidden = true; return; }
    const matches = index.filter(item => q.split(/\s+/).every(word => item.text.includes(word))).sort((a,b) => Number(b.title.toLowerCase().includes(q)) - Number(a.title.toLowerCase().includes(q)));
    const info = document.createElement('p'); info.textContent = matches.length ? `找到 ${matches.length} 项${matches.length>40?'，显示前 40 项':''}` : '没有找到对应内容'; results.append(info);
    matches.slice(0,40).forEach(item => { const a=document.createElement('a'); a.href='#'+item.id; a.textContent=item.title; a.addEventListener('click',()=>{ setMenu(false); results.hidden=true; revealModel(item.id); const target=document.getElementById(item.id); target.classList.remove('flash-target'); requestAnimationFrame(()=>target.classList.add('flash-target')); }); results.append(a); }); results.hidden=false;
  },150); });
  search.addEventListener('keydown',e=>{if(e.key==='Enter'){const first=$('a',results);if(first)first.click();}});
  const navLinks=$$('#sidebar a[data-chapter]');
  const chapterEls=$$('.chapter[id^="chapter-"]'); let ticking=false;
  function track(){ const max=document.documentElement.scrollHeight-innerHeight; $('.reading-progress span').style.width=(max>0?100*scrollY/max:0)+'%'; let active=chapterEls[0]; for(const el of chapterEls){if(el.getBoundingClientRect().top<180)active=el;else break;} navLinks.forEach(a=>{const yes=a.dataset.chapter===active?.id.replace('chapter-','');a.classList.toggle('active',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});ticking=false; }
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(track);}}, {passive:true}); track();
})();
