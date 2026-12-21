(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const html = document.documentElement;
  const save = (key, value) => { try {localStorage.setItem('jy-' + key,value)} catch {} };
  const read = key => { try {return localStorage.getItem('jy-' + key)} catch { return null } };
  const words = all('[data-en]').map(el => [el, el.textContent]);
  const toggle = $('#theme');
  function describeTheme(){
    const dark = html.dataset.theme === 'dark';
    const label = html.lang === 'ko' ? (dark ? '라이트 모드' : '다크 모드') : (dark ? 'Light mode' : 'Dark mode');
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }
  function setLanguage(lang){
    html.lang = lang;
    const en = lang === 'en';
    words.forEach(([el, ko]) => { el.textContent = en ? el.dataset.en : ko; });
    document.title = (en ? 'Jooyoung Hong' : '홍주영') + ' | Agentic AI & LLMOps Engineer';
    $('#lang').setAttribute('aria-label',en ? '한국어로 전환' : 'Switch to English');
    $('#menu').setAttribute('aria-label',en ? 'Menu' : '메뉴');
    describeTheme();
    window.initDemos?.(lang);
  }
  setLanguage(read('lang') === 'en' ? 'en' : 'ko');
  toggle.onclick = () => {
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
    save('theme',html.dataset.theme);
    describeTheme();
  };
  $('#lang').onclick = () => {
    const node = document.elementFromPoint(innerWidth / 2, Math.min(innerHeight - 1,120))?.closest('.project, .career, section');
    const old = node?.getBoundingClientRect().top;
    const lang = html.lang === 'ko' ? 'en' : 'ko';
    save('lang',lang);
    setLanguage(lang);
    if(node) window.scrollBy({top:node.getBoundingClientRect().top-old,behavior:'instant'});
  };
  function setMenu(on){
    $('#nav').classList.toggle('show',on);
    $('#menu').setAttribute('aria-expanded', String(on));
  }
  $('#menu').onclick = () => setMenu(!$('#nav').classList.contains('show'));
  document.addEventListener('keydown',ev=>{
    if(ev.key === 'Escape' && $('#nav').classList.contains('show')){
      setMenu(false); $('#menu').focus();
    }
  });
  function reveal(hash,immediate=false){
    const el = document.getElementById(hash.substring(1));
    if(!el?.classList.contains('project')) return;
    el.open = true;
    requestAnimationFrame(()=>el.scrollIntoView({block:'start',behavior:immediate?'instant':'auto'}));
  }
  document.addEventListener('click',ev=>{
    if (!ev.target.closest('#menu')) setMenu(false);
    const link = ev.target.closest('a[href^="#"]');
    if(link) reveal(link.hash);
  });
  window.addEventListener('hashchange',()=>reveal(location.hash));
  if(location.hash) {
    reveal(location.hash,true);
    window.addEventListener('load',()=>reveal(location.hash,true),{once:true});
  }
  all('.metrics').forEach(group=>{
    group.onclick = ev=>{
      const target = ev.target.closest('button');
      if(!target) return;
      for(const btn of group.querySelectorAll('button')){
        const open = target===btn && btn.getAttribute('aria-expanded')!=='true';
        btn.setAttribute('aria-expanded',String(open));
        document.getElementById(btn.getAttribute('aria-controls')).hidden = !open;
      }
    };
  });
  const sections = all('#nav a').map(a=>[a,document.getElementById(a.hash.slice(1))]);
  let pending = false;
  function sync(){
    pending = false;
    const active = (scrollY+innerHeight>=html.scrollHeight-4) ? sections.at(-1) :
      sections.filter(([,s])=>s.getBoundingClientRect().top<=Math.max(100,innerHeight*.32)).at(-1);
    for(const pair of sections){
      if(pair === active) pair[0].setAttribute('aria-current','location');
      else pair[0].removeAttribute('aria-current');
    }
  }
  function queue(){if(!pending){pending=true;requestAnimationFrame(sync)}}
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue);
  document.addEventListener('toggle',queue,true);
  sync();
})();
