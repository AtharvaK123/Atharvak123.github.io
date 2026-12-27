(() => {
  const header = document.querySelector('.masthead');
  const nav = document.querySelector('nav');
  const toggle = document.querySelector('.menu');
  const mobile = matchMedia('(max-width: 760px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const home = document.querySelector('.intro');
  const projects = document.querySelector('#projects');
  const playground = document.querySelector('#playground');
  const about = document.querySelector('#about');
  const archives = document.querySelector('#archives');
  const covers = [...document.querySelectorAll('.cover')];
  const tape = document.querySelector('.tape-line');
  const links = [...nav.querySelectorAll('a')];

  toggle.hidden=false;
  function menu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.hidden = !open && mobile.matches;
    header.classList.toggle('expanded',open);
  }
  toggle.addEventListener('click',()=>{
    menu(!header.classList.contains('expanded'));
    if(!nav.hidden) links[0].focus();
  });
  addEventListener('keydown',e=>{
    if(e.key==='Escape' && header.classList.contains('expanded')){
      menu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click',e=>{
    if(!toggle.contains(e.target)) menu(false);
  });
  header.addEventListener('focusout',e=>{
    if(e.relatedTarget && !header.contains(e.relatedTarget)) menu(false);
  });
  mobile.addEventListener('change',()=>menu(false));
  menu(false);

  let scheduled=false;
  function update(){
    scheduled=false;
    header.classList.toggle('scrolled',scrollY>4);
    if(!home) return;
    const vh=innerHeight, y=scrollY;
    const current=[home,projects,playground,about,archives].reduce((id,section,i)=>
      section.getBoundingClientRect().top < vh*.38 ? i : id,0);
    links.forEach((a,i)=>{
      if(i===current) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    tape.style.setProperty('--slide',reduced.matches?'0px':(-Math.min(1.5*vh,y)*.29)+'px');
    covers.forEach((cover,i)=>{
      const top=cover.parentElement.getBoundingClientRect().top;
      const progress=reduced.matches?0:Math.min(1, Math.max(0,(top/vh-.57)*2.1));
      cover.style.setProperty('--angle',(progress*22)+'deg');
      cover.style.setProperty('--depth',(-progress*(70+(mobile.matches?0:i*30)))+'px');
    });
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  reduced.addEventListener('change',schedule);
  addEventListener('pageshow',()=>{menu(false);schedule()});
  update();

  const search = document.querySelector('.search');
  if(search){
    search.hidden=false;
    const input=search.querySelector('input');
    const posts=[...document.querySelectorAll('.post-preview')];
    const empty=document.querySelector('.no-results');
    function filter(){
      const terms=input.value.toLowerCase().trim().split(/\s+/);
      posts.forEach(post=>{
        const text=post.textContent.toLowerCase();
        post.hidden=!terms.every(t=>text.includes(t));
      });
      empty.hidden=posts.some(post=>!post.hidden);
    }
    input.addEventListener('input', filter);
    addEventListener('pageshow',filter);
  }
})();
