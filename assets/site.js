{
const WA="6281292361318";
/* contact form -> WhatsApp */
const f=document.getElementById("f"),out=document.getElementById("out");
if(f&&out){
  f.addEventListener("submit",e=>{e.preventDefault();
    const v=id=>{const el=document.getElementById(id);return el?el.value.trim():""};
    if(!v("nm")){out.className="on";out.textContent="Mohon isi nama Anda terlebih dahulu.";document.getElementById("nm").focus();return}
    const msg=`Halo PT. Fasel Tjipta Indonesia, saya ${v("nm")}${v("ins")?" dari "+v("ins"):""}. Kebutuhan: ${v("jl")}${v("lk")?", lokasi "+v("lk"):""}. ${v("ps")}`;
    out.className="on";out.textContent="";
    const a=document.createElement("a");a.href="https://wa.me/"+WA+"?text="+encodeURIComponent(msg);a.textContent="Buka WhatsApp untuk mengirim pesan";a.style.fontWeight="600";a.target="_blank";a.rel="noopener";
    out.append("Pesan sudah disiapkan. ",a);
  });
}
/* hero section drawing */
const s=document.getElementById("hero");
if(s){
const draw=()=>{
  const W=s.clientWidth,H=s.clientHeight;if(!W||!H)return;
  const sm=W<620,gy=Math.round(H*.72),top=Math.max(78,H*.2);
  const bx=sm?82:Math.max(100,W*.05+46),bays=sm?3:4,bw=sm?W*.38:Math.min(W*.4,520),bay=bw/bays,fl=4,fh=(gy-top)/fl;
  const cw=Math.max(8,bay*.07),t=Math.max(6,fh*.09);
  let o=`<defs><pattern id="hh" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke="var(--ink)" stroke-width="1" opacity=".28"/></pattern></defs>`;
  const rx=bx+bw+Math.max(28,W*.05),re=W-16,rw=re-rx;
  const pw=rw*.2,kx=rx+pw,ax=kx+11,aw=rw*.36,cx=ax+aw+6,cwid=Math.max(sm?30:46,rw*.17),wx=cx+cwid+10,hi=gy-Math.min(56,H*.15);
  const dep=Math.min(80,(H-gy)*.62);
  o+=`<rect x="0" y="${gy}" width="${wx+14}" height="${H-gy}" fill="url(#hh)"/>`;
  o+=`<path d="M${wx+14} ${hi}H${W}V${H}H${wx+14}Z" fill="url(#hh)"/>`;
  o+=`<path d="M0 ${gy}H${rx}M${wx+14} ${hi}H${W}" stroke="var(--ink)" stroke-width="2"/>`;
  for(let i=0;i<=bays;i++){const x=bx+i*bay;
    o+=`<line x1="${x}" y1="${top-24}" x2="${x}" y2="${gy+30}" stroke="var(--ink)" stroke-dasharray="6 5" opacity=".45"/>`;
    o+=`<rect x="${x-cw*2.2}" y="${gy+14}" width="${cw*4.4}" height="14" fill="var(--conc)" stroke="var(--ink)" stroke-width="1.5"/><rect x="${x-cw/2}" y="${gy}" width="${cw}" height="14" fill="var(--conc)" stroke="var(--ink)" stroke-width="1.5"/>`;
    o+=`<rect x="${x-cw/2}" y="${top}" width="${cw}" height="${gy-top}" fill="var(--conc)" stroke="var(--ink)" stroke-width="1.5"/>`;
    o+=`<circle cx="${x}" cy="${top-38}" r="13" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/><text x="${x}" y="${top-33}" text-anchor="middle" style="stroke:none">${"ABCDE"[i]}</text>`;
  }
  for(let i=0;i<=fl;i++){const y=gy-i*fh;
    if(i>0)o+=`<rect x="${bx-cw}" y="${y-t/2}" width="${bw+cw*2}" height="${t}" fill="var(--ink)"/>`;
    o+=`<path d="M${bx-cw-22} ${y}h14l-7 -9z" fill="var(--ink)"/>`;
    o+=`<text x="${bx-cw-26}" y="${y+5}" text-anchor="end">${i===0?"±0.00":"+"+(i*4).toFixed(2)}</text>`;
  }
  const hy=gy-2*fh;o+=`<rect x="${bx+bay+cw/2}" y="${hy-t/2-1}" width="${bay-cw}" height="${t+2}" fill="#e10600" stroke="var(--ink)" stroke-width="1.5"/>`;
  o+=`<rect x="${rx}" y="${gy-14}" width="${pw}" height="14" fill="var(--conc)" stroke="var(--ink)" stroke-width="1.5"/>`;
  for(let x=rx+14;x<kx-4;x+=14)o+=`<line x1="${x}" y1="${gy-14}" x2="${x}" y2="${gy}" stroke="var(--ink)" opacity=".5"/>`;
  o+=`<rect x="${kx}" y="${gy-24}" width="11" height="38" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/>`;
  o+=`<path d="M${ax} ${gy-6}Q${ax+aw/2} ${gy-16} ${ax+aw} ${gy-6}V${gy+4}H${ax}Z" fill="var(--ink)"/><rect x="${ax}" y="${gy+4}" width="${aw}" height="10" fill="var(--conc)" stroke="var(--ink)" stroke-width="1"/>`;
  const iw=cwid-16,wl=gy-6+dep*.55;
  o+=`<rect x="${cx}" y="${gy-6}" width="${cwid}" height="${dep+8}" fill="var(--conc)" stroke="var(--ink)" stroke-width="1.5"/><rect x="${cx+8}" y="${gy-6}" width="${iw}" height="${dep}" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/>`;
  o+=`<clipPath id="cc"><rect x="${cx+8.75}" y="${wl-4}" width="${iw-1.5}" height="${gy-6+dep-wl+3.25}"/></clipPath><g clip-path="url(#cc)"><path class="wv" d="M${cx} ${wl}${Array.from({length:Math.ceil((iw+60)/12)},()=>`q3 -3 6 0t6 0`).join("")}V${gy+dep}H${cx}Z" fill="var(--water)"/></g>`;
  const sw=Math.max(10,rw*.035);
  o+=`<path d="M${wx} ${hi-6}h${sw}v${gy+dep*.55-hi+6}h${Math.max(40,re-wx-sw)*.6}v12h${-(Math.max(40,re-wx-sw)*.6+sw)}Z" fill="var(--conc)" stroke="var(--ink)" stroke-width="1.5"/>`;
  const L=sm?[["Jalan & saluran",ax+aw/2,gy-58,gy-12]]:[["Pedestrian & kanstin",rx+pw/2,gy-66,gy-16],["Jalan",ax+aw/2,gy-108,gy-14],["Saluran drainase",cx+cwid/2,gy-66,gy-8],["DPT tipe L",wx+sw/2,hi-48,hi-8]];
  L.forEach(([tx,x,y,py])=>{const hw=tx.length*3.9;const lx=Math.min(re-hw,Math.max(rx-10+hw,x));
    o+=`<line x1="${x}" y1="${y+6}" x2="${x}" y2="${py}" stroke="var(--ink)" stroke-width="1"/><circle cx="${x}" cy="${py}" r="2.5" fill="var(--ink)"/>`;
    o+=`<text x="${lx}" y="${y}" text-anchor="middle">${tx.replace("&","&amp;")}</text>`;});
  o+=`<text x="${bx}" y="${top-64}">${sm?"Struktur":"Struktur gedung"}</text>`;
  s.innerHTML=o;
};
const ro=new ResizeObserver(draw);ro.observe(s);
}
}
