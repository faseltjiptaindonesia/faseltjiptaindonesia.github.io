(function(){var b=document.body;if(!b||b.querySelector('.pasir'))return;var d=document.createElement('div');d.className='pasir';d.setAttribute('aria-hidden','true');d.innerHTML='<div><i></i><i></i></div>';b.insertBefore(d,b.firstChild)})();
(function(){var sc=document.currentScript||document.querySelector('script[src*="site.js"]');if(!sc)return;var R=new URL('../',sc.src).href,en=/^\/en(\/|$)/.test(location.pathname),K=en?{t:'Careers &amp; Partners',a:[['Careers','en/careers/'],['Partnership','en/partners/'],['Sign in / Register','en/portal/']],f:[['Careers','en/careers/'],['Partnership','en/partners/']],h:/^Information$/i}:{t:'Karir &amp; Mitra',a:[['Karir','karir/'],['Kemitraan','mitra/'],['Masuk / Daftar','portal/']],f:[['Karir','karir/'],['Kemitraan','mitra/']],h:/^Informasi$/i};var m=document.querySelector('.menu');if(m&&!m.querySelector('[data-km]')){var li=document.createElement('li');li.className='dd';li.setAttribute('data-km','');li.innerHTML='<button class="top" type="button" aria-expanded="false">'+K.t+'<i aria-hidden="true"></i></button><ul>'+K.a.map(function(x){return'<li><a href="'+R+x[1]+'">'+x[0]+'</a></li>'}).join('')+'</ul>';m.appendChild(li)}[].forEach.call(document.querySelectorAll('footer .fcol'),function(c){var h=c.querySelector('h3'),u=c.querySelector('ul');if(!h||!u||!K.h.test(h.textContent.trim())||u.querySelector('a[href*="karir/"],a[href*="careers/"]'))return;var last=u.lastElementChild;K.f.forEach(function(x){var l=document.createElement('li');l.innerHTML='<a href="'+R+x[1]+'">'+x[0]+'</a>';u.insertBefore(l,last)})})})();
(()=>{
const h=document.getElementById('top');
const onS=()=>h.classList.toggle('scrolled',scrollY>40);onS();addEventListener('scroll',onS,{passive:true});
const b=h.querySelector('.burger');
b.addEventListener('click',()=>{const o=h.classList.toggle('menu-open');b.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''});
h.querySelectorAll('.dd>button').forEach(t=>t.addEventListener('click',()=>{const li=t.parentElement,o=!li.classList.contains('open');h.querySelectorAll('.dd.open').forEach(x=>{x.classList.remove('open');x.firstElementChild.setAttribute('aria-expanded','false')});if(o){li.classList.add('open');t.setAttribute('aria-expanded','true')}}));
document.addEventListener('click',ev=>{if(!h.contains(ev.target))h.querySelectorAll('.dd.open').forEach(x=>x.classList.remove('open'))});
document.querySelectorAll('header a[href$="perusahaan/k3l/"],header a[href$="en/hse/"],.snav a[href$="perusahaan/k3l/"],.snav a[href$="en/hse/"],footer a[href$="perusahaan/k3l/"],footer a[href$="en/hse/"]').forEach(a=>{const li=a.closest('li');if(!li||li.parentElement.querySelector('a[href$="perusahaan/legalitas/"],a[href$="en/legal/"]'))return;const h=a.getAttribute('href'),en=/en\/hse\/$/.test(h),n=li.cloneNode(true),x=n.querySelector('a');x.setAttribute('href',en?h.replace(/hse\/$/,'legal/'):h.replace(/k3l\/$/,'legalitas/'));x.removeAttribute('aria-current');x.textContent=en?'Legal Documents':'Legalitas Perusahaan';li.after(n)});
const V=document.getElementById('viewer');
if(V&&window.SHEETS){
 const S=window.SHEETS,img=V.querySelector('.vimg'),cap=V.querySelector('.vcap');let k=0;
 const show=n=>{k=(n+S.src.length)%S.src.length;img.style.backgroundImage="url('"+S.base+S.src[k]+"')";cap.textContent=S.cap[k]};
 const open=n=>{show(n);V.hidden=false;document.body.style.overflow='hidden'};
 const close=()=>{V.hidden=true;V.classList.remove('zoom');document.body.style.overflow=''};
 document.querySelectorAll('.sheet').forEach(b=>b.addEventListener('click',()=>open(+b.dataset.i)));
 V.querySelector('.vprev').onclick=()=>show(k-1);V.querySelector('.vnext').onclick=()=>show(k+1);
 V.querySelector('.vclose').onclick=close;V.querySelector('.vzoom').onclick=()=>V.classList.toggle('zoom');
 addEventListener('keydown',e=>{if(V.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(k+1);if(e.key==='ArrowLeft')show(k-1)});
 ['contextmenu','dragstart','copy'].forEach(t=>{V.addEventListener(t,e=>e.preventDefault());document.querySelectorAll('.sheets').forEach(s=>s.addEventListener(t,e=>e.preventDefault()))});
 addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['s','p'].includes(e.key.toLowerCase())){e.preventDefault()}});
}
const hero=document.querySelector('.hero');if(!hero)return;
const sl=[...hero.querySelectorAll('.slide')],c=hero.querySelector('.count b');let i=0,t;
const go=n=>{sl[i].classList.remove('on');i=(n+sl.length)%sl.length;sl[i].classList.add('on');c.textContent=String(i+1).padStart(2,'0')};
const auto=()=>{clearInterval(t);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)t=setInterval(()=>go(i+1),6500)};
hero.querySelector('.next').onclick=()=>{go(i+1);auto()};hero.querySelector('.prev').onclick=()=>{go(i-1);auto()};auto();
})();
(function(){var h=document.querySelector('.fasel');if(h&&'IntersectionObserver' in window)new IntersectionObserver(function(e){h.classList.toggle('fz-off',!e[0].isIntersecting)}).observe(h)})();
(function(){var sc=document.currentScript||document.querySelector('script[src*="site.js"]');if(!sc||!window.Audio)return;var a=new Audio(new URL('audio/dari-sketsa-hingga-nyata.mp3',sc.src).href),K='fzMusicT',ev=['pointerdown','touchstart','keydown','click'];a.loop=true;a.preload='auto';a.volume=.6;a.addEventListener('loadedmetadata',function(){try{var t=parseFloat(sessionStorage.getItem(K));if(t>0&&t<a.duration)a.currentTime=t}catch(e){}});function save(){try{if(!a.paused)sessionStorage.setItem(K,a.currentTime)}catch(e){}}setInterval(save,1000);addEventListener('pagehide',save);function off(){ev.forEach(function(n){removeEventListener(n,go,true)})}function go(){var p=a.play();if(p&&p.then)p.then(off,function(){});else off()}ev.forEach(function(n){addEventListener(n,go,true)});go();addEventListener('pageshow',function(e){if(e.persisted&&a.paused)go()})})();
