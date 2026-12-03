(()=>{
const h=document.getElementById('top');
const onS=()=>h.classList.toggle('scrolled',scrollY>40);onS();addEventListener('scroll',onS,{passive:true});
const b=h.querySelector('.burger');
b.addEventListener('click',()=>{const o=h.classList.toggle('menu-open');b.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''});
h.querySelectorAll('.dd>button').forEach(t=>t.addEventListener('click',()=>{const li=t.parentElement,o=!li.classList.contains('open');h.querySelectorAll('.dd.open').forEach(x=>{x.classList.remove('open');x.firstElementChild.setAttribute('aria-expanded','false')});if(o){li.classList.add('open');t.setAttribute('aria-expanded','true')}}));
document.addEventListener('click',ev=>{if(!h.contains(ev.target))h.querySelectorAll('.dd.open').forEach(x=>x.classList.remove('open'))});
const hero=document.querySelector('.hero');if(!hero)return;
const sl=[...hero.querySelectorAll('.slide')],c=hero.querySelector('.count b');let i=0,t;
const go=n=>{sl[i].classList.remove('on');i=(n+sl.length)%sl.length;sl[i].classList.add('on');c.textContent=String(i+1).padStart(2,'0')};
const auto=()=>{clearInterval(t);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)t=setInterval(()=>go(i+1),6500)};
hero.querySelector('.next').onclick=()=>{go(i+1);auto()};hero.querySelector('.prev').onclick=()=>{go(i-1);auto()};auto();
})();
