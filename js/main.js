// Scroll story: frames, overlays, galleries, video and book logic.
// Site text lives in data.js.
window.__diag=function(msg){var l=document.getElementById('loading');if(l){l.dataset.err=1;l.textContent=msg;l.style.background='#7a1f3a';l.style.maxWidth='90vw';l.style.whiteSpace='normal';l.style.textAlign='center';}};
window.__err='';window.addEventListener('error',function(e){var m=(e.message||'unknown')+' (line '+(e.lineno||'?')+')';if(!window.__err)window.__err=m;window.__diag('Error: '+m);});
window.addEventListener('unhandledrejection',function(e){window.__diag('Error: '+((e.reason&&e.reason.message)||e.reason));});

(function(){try{
  const {INTRO,EDU,WORK,JOBS,STOPS,PROJECTS,PAGES,FOOTER}=window.SITE;
  // phones and tablets: fewer frames kept in memory, no background download of every frame, lighter canvas
  const MOBILE=matchMedia('(max-width:820px), (pointer:coarse)').matches;

  // ---------- where things sit in the 1600 x 900 rendered frames ----------
  const SCREEN={x:107,y:21,w:1385,h:818};                 // monitor screen, frame 760
  const LPAGE={x:112,y:25,w:640,h:850}, RPAGE={x:847,y:36,w:621,h:827};   // open book, frame 920
  // ---------- scroll position -> rendered frame (holds give text time to be read) ----------
  const KEYS=[[0,1],[.075,130],[.14,130],[.19,290],[.25,290],[.265,370]];
  {let p=.265,last=370;
   STOPS.forEach((s,i)=>{const used=i<JOBS.length;KEYS.push([p+=.012,s[0]]);KEYS.push([p+=used?.04:.008,s[1]]);last=s[1];});
   KEYS.push([p+=.025,620],[p+=.06,760]);
   const projEnd=p+PROJECTS.length*.028;KEYS.push([projEnd,760],[projEnd+.05,920],[1,920]);}
  const frameAt=p=>{for(let i=1;i<KEYS.length;i++){const[a,fa]=KEYS[i-1],[b,fb]=KEYS[i];if(p<=b)return fa+(fb-fa)*(b===a?1:(p-a)/(b-a));}return 920;};
  const pAtFrame=f=>{for(let i=1;i<KEYS.length;i++){const[a,fa]=KEYS[i-1],[b,fb]=KEYS[i];if(f<=fb&&fb>fa)return a+(b-a)*(f-fa)/(fb-fa);}return 1;};
  const P_PROJ0=pAtFrame(760), P_PROJ1=KEYS.find(k=>k[1]===760&&k[0]>P_PROJ0)[0], P_BOOK0=pAtFrame(919.9);

  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const one=m=>m.src?(m.type==='video'
      ?`<figure class="media filled vid" data-ar="${esc(m.ratio)}"><div class="vw"><video data-src="${esc(encodeURI(m.src))}#t=0.1" playsinline preload="none" aria-label="${esc(m.label)}"></video><button type="button" class="play" aria-label="Play video: ${esc(m.label)}"></button></div>${m.cap?`<figcaption>${esc(m.cap)}</figcaption>`:''}</figure>`
      :`<figure class="media filled" data-ar="${esc(m.ratio)}"><img data-src="${esc(encodeURI(m.src))}" alt="${esc(m.label)}" decoding="async"><figcaption>${esc(m.cap||m.label)}</figcaption></figure>`)
    :`<figure class="media" style="aspect-ratio:${esc(m.ratio)}"><input type="file" accept="${m.type==='video'?'video/*':'image/*'}" aria-label="Preview a file for: ${esc(m.label)}"><div class="ph"><span class="ico ${m.type==='video'?'video':'photo'}"></span><b>${esc(m.label)}</b><small>${m.type==='video'?'Video':'Photo'} · ${esc(m.ratio.replace('/',':'))} · click to preview</small></div></figure>`;
  // one asset, or a gallery that keeps every asset of a project in view
  const media=m=>Array.isArray(m)?`<div class="gal g${m.length}">${m.map(one).join('')}</div>`:one(m);
  const $=id=>document.getElementById(id);

  const wordsB=INTRO.black.split(' '),wordsG=INTRO.grey?INTRO.grey.split(' '):[];
  $('introH').innerHTML=wordsB.map(w=>`<span class="w">${esc(w)}</span>`).join(' ')+(wordsG.length?' <span class="g">'+wordsG.map(w=>`<span class="w">${esc(w)}</span>`).join(' ')+'</span>':'');
  const W=[...document.querySelectorAll('#introH .w')];
  $('ytx').innerHTML=`<div class="hd"><span>${esc(EDU.title)}</span><span class="yr">${esc(EDU.years)}</span></div><div class="sub">${esc([EDU.uni,EDU.gpa].filter(Boolean).join(' \u00b7 '))}</div>${EDU.text.filter(Boolean).map(t=>`<p>${esc(t)}</p>`).join('')}`;
  $('aw').innerHTML=EDU.awards.map(a=>`<span>${esc(a[0])}<span class="yr">${esc(a[1])}</span></span>`).join('');
  $('ctitle').innerHTML=`<div class="hd"><span>${esc(WORK.heading)}</span><span class="yr">${esc(WORK.years)}</span></div><div class="dots" id="cdots">${JOBS.map(()=>'<i></i>').join('')}</div><div class="dots-l" id="cdl"></div>`;
  $('coop').innerHTML=JOBS.map(j=>`<div class="cc card"><div class="hd"><span>${esc(j.role)}</span><span class="yr">${esc(j.year)}</span></div>${j.org?`<div class="sub">${esc(j.org)}</div>`:''}<ul>${j.li.filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${j.m?media(j.m):''}</div>`).join('');
  const btn=(url,label,filled)=>url?`<a class="btn${filled?' f':''}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`:`<span class="btn off" aria-hidden="true">${label}</span>`;
  $('wins').innerHTML=PROJECTS.map((p,i)=>`<div class="win" style="z-index:${20-i}"><div class="bar"><b>${esc(p.short)}</b><span class="of"> Project ${i+1} of ${PROJECTS.length}</span><span class="xb" aria-hidden="true">×</span></div><div class="wb"><div class="mcol">${p.m?media(p.m):''}</div><div><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p><div class="chips">${p.g.map(x=>`<span>${esc(x)}</span>`).join('')}</div><div class="btns">${btn(p.code,'View code',false)}</div></div></div></div>`).join('');
  const left=pg=>`<h3>${esc(pg.t)}</h3><div class="meta">${esc(pg.meta)}</div>${pg.au?`<div class="au">${esc(pg.au)}</div>`:''}<ul>${pg.li.filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  const tail=u=>String(u||'').replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'');
  const crow=(name,val,href,shown)=>`<div><dt>${name}</dt><dd>${val?`<a href="${esc(href)}" target="_blank" rel="noopener">${esc(shown)}</a>`:'<span class="blank">Coming soon</span>'}</dd></div>`;
  const right=pg=>pg.contact?`<h3 class="ch">Contact Me</h3><dl class="ct">${crow('Email',pg.contact.email,'mailto:'+pg.contact.email,pg.contact.email)}${crow('LinkedIn',pg.contact.linkedin,pg.contact.linkedin,tail(pg.contact.linkedin).replace(/^linkedin\.com\//,'').slice(0, -10))}${crow('GitHub',pg.contact.github,pg.contact.github,tail(pg.contact.github).replace(/^github\.com\//,''))}</dl><div class="cbtns">${pg.contact.email?`<a class="rbtn" href="mailto:${esc(pg.contact.email)}">Email me</a>`:''}${pg.contact.resume?`<a class="rbtn o" href="${esc(pg.contact.resume)}" target="_blank" rel="noopener">Download my resume</a>`:''}</div>`:`${pg.m?media(pg.m):''}${pg.nums?`<div class="nums">${pg.nums.map(n=>`<div><strong>${esc(n[0])}</strong><span>${esc(n[1])}</span></div>`).join('')}</div>`:''}`;
  // lay the book out page by page: an entry with nothing for its right page (no photo, numbers or contact)
  // lets the next entry start on that page instead, so the book has no empty pages
  const hasRight=pg=>!!(pg.contact||pg.m||pg.nums);
  const SHEETS_=[];PAGES.forEach(pg=>{SHEETS_.push(left(pg));if(hasRight(pg))SHEETS_.push(right(pg));});
  if(SHEETS_.length%2)SHEETS_.push('');
  const N=SHEETS_.length/2;
  $('foot').textContent=FOOTER;
  $('bk').innerHTML=Array.from({length:N},(_,j)=>`<div class="page l" data-j="${j}" style="z-index:${10+j}">${SHEETS_[j*2]}<div class="n">${j*2+1}</div></div><div class="page r" data-j="${j}" style="z-index:${10+N-j}">${SHEETS_[j*2+1]}<div class="n">${j*2+2}</div></div>`).join('');
  document.querySelectorAll('[data-media]').forEach(el=>{try{el.innerHTML=media(JSON.parse(el.dataset.media));}catch(e){}});
  // click to play: native controls appear once the video has started
  document.addEventListener('click',e=>{const b=e.target.closest('.media .play');if(!b)return;const v=b.parentElement.querySelector('video');
    document.querySelectorAll('.media video').forEach(o=>{if(o!==v)o.pause();});v.controls=true;b.parentElement.classList.add('started');v.play().catch(()=>{});});
  // ---- galleries: every item in a row gets the same height, rows fill the column, the whole set fits its box ----
  const arOf=f=>{const el=f.querySelector('img,video');const w=el.naturalWidth||el.videoWidth,h=el.naturalHeight||el.videoHeight;
    if(w&&h)return w/h;const r=String(f.dataset.ar||'16/9').split('/');return (+r[0]||16)/(+r[1]||9);};
  function layoutGal(g){
    const figs=[...g.children].filter(f=>!f.classList.contains('gone'));if(!figs.length){g.style.display='none';return;}
    const box=g.parentElement,cs=getComputedStyle(box),W=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);if(W<=0)return;
    const inPage=g.closest('.page'),inWin=g.closest('.wb'),gap=inPage||inWin?16:12;
    // rows: book pages stack one per row; on the monitor three items go one on top, two below; otherwise one row
    const rows=inPage?figs.map(f=>[f]):(inWin&&figs.length===3)?[[figs[0]],[figs[1],figs[2]]]:[figs];
    const capH=g.querySelector('figcaption')&&!inWin?rows.length*(inPage?38:26):0;
    const H=-capH+(inPage?640:inWin?(g.closest('.mob')?440:560):Math.round(innerHeight*.3));
    const ars=rows.map(r=>r.map(arOf));
    const hAt=w=>ars.map(a=>(w-gap*(a.length-1))/a.reduce((x,y)=>x+y,0));
    let w=W,hs=hAt(w),tot=hs.reduce((x,y)=>x+y,0)+gap*(rows.length-1);
    if(tot>H){const fixed=gap*(rows.length-1);w=W*(H-fixed)/(tot-fixed);hs=hAt(w);}
    g.style.width=Math.ceil(w)+'px';
    rows.forEach((r,i)=>r.forEach((f,j)=>{const el=f.querySelector('img,video');if(el)el.style.height=hs[i]+'px';f.style.width=Math.floor(ars[i][j]*hs[i])+'px';}));
  }
  const layoutAll=()=>document.querySelectorAll('.gal').forEach(layoutGal);
  // load a section's photos and videos only when the story gets close to it (skips media hidden on phones)
  const woken=new Set();
  const wake=sec=>{if(woken.has(sec))return;woken.add(sec);
    sec.querySelectorAll('[data-src]').forEach(el=>{const f=el.closest('.media');if(f&&f.offsetParent===null&&getComputedStyle(f).display==='none'){woken.delete(sec);return;}
      if(el.tagName==='VIDEO')el.preload='metadata';el.src=el.dataset.src;el.removeAttribute('data-src');});};
  // iPhone photos saved as .jpg are often HEIC, which Chrome can't show: convert them in the browser, or hide the frame
  let heicLib=null;
  const loadHeic=()=>heicLib||(heicLib=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';sc.onload=()=>ok(window.heic2any);sc.onerror=no;document.head.appendChild(sc);}));
  const giveUp=f=>{if(f.classList.contains('broken'))return;f.classList.add('broken');const el=f.querySelector('img,video');
    const name=decodeURI((el.getAttribute('src')||el.dataset.src||'').split('#')[0]);el.removeAttribute('src');
    const n=document.createElement('div');n.className='miss';n.innerHTML='<b>Couldn\u2019t open this file</b><small></small>';n.querySelector('small').textContent=name;f.appendChild(n);};
  document.querySelectorAll('.media.filled img').forEach(im=>{
    im.addEventListener('load',()=>{const g=im.closest('.gal');if(g)layoutGal(g);});
    im.addEventListener('error',()=>{const f=im.closest('.media');if(im.dataset.tried){giveUp(f);return;}im.dataset.tried=1;
      fetch(im.getAttribute('src')).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>loadHeic().then(h=>h({blob:b,toType:'image/jpeg',quality:.85})))
        .then(out=>{im.src=URL.createObjectURL(Array.isArray(out)?out[0]:out);}).catch(()=>giveUp(f));},{once:false});});
  document.querySelectorAll('.media.filled video').forEach(v=>{
    v.addEventListener('loadedmetadata',()=>{const g=v.closest('.gal');if(g)layoutGal(g);});
    v.addEventListener('error',()=>giveUp(v.closest('.media')));});
  addEventListener('resize',layoutAll);
  document.addEventListener('change',e=>{const inp=e.target;if(!inp.matches('.media input')||!inp.files||!inp.files[0])return;
    const f=inp.files[0],fig=inp.closest('.media');fig.querySelector('img,video')?.remove();
    const el=document.createElement(f.type.startsWith('video')?'video':'img');
    if(el.tagName==='VIDEO'){el.muted=true;el.loop=true;el.autoplay=true;el.playsInline=true;}else{el.alt='';}
    el.src=URL.createObjectURL(f);fig.appendChild(el);fig.classList.add('filled');});

  // ---------- frames ----------
  const FRAMES=920,rcv=$('rnd'),ctx=rcv.getContext('2d');let loaded=0,lastKey='';
    // frames are packed 8 to a sheet (2 across, 4 down, 1440 x 810 each)
  // Frames are packed 8 to a sheet (2 across, 4 down, 1440 x 810 each).
  // Only sheets near the current scroll position stay decoded: Safari keeps every decoded image in memory,
  // and all 115 sheets at once (about 4 GB) make it blank or reload the page.
  const PER=8,NB=Math.ceil(FRAMES/PER),live=new Map(),KEEP=MOBILE?3:4;
  const src=b=>window.SHEETS?window.SHEETS[b]:'sheets/s'+String(b).padStart(3,'0')+'.webp';
  let drawn=false,failed=0,okN=0,drawErr='';
  const bump=()=>{const l=$('loading');if(l&&!l.dataset.err){if(drawn)l.remove();else l.textContent='Loading the robot\u2026'+(MOBILE?'':' '+Math.round(loaded/FRAMES*100)+'%');}lastKey='';ask();};
  setTimeout(()=>{if(!drawn)window.__diag('No frames drawn. Sheets loaded: '+okN+', failed: '+failed+', waiting: '+(live.size-okN)+'. '+(drawErr?'Draw error: '+drawErr+'. ':'')+(window.__err?'First error: '+window.__err+'. ':'')+'Source: '+(window.SHEETS?'built-in':location.protocol));},12000);
  // warm the browser cache once (web only), so sheets decode instantly later
  let warmed=false;const warm=()=>{if(warmed)return;warmed=true;
    if(!(location.protocol.startsWith('http')&&!window.SHEETS)){loaded=FRAMES;return;}
    let q=0,done=0;const next=()=>{if(q>=NB)return;const b=q++;fetch(src(b)).then(r=>r.blob()).catch(()=>{}).finally(()=>{done++;loaded=Math.round(done/NB*FRAMES);bump();next();});};
    next();next();if(!MOBILE)next();};
  if(!MOBILE)warm();
  function want(b){if(b<0||b>=NB||live.has(b))return;const im=new Image();im.decoding='async';const e={im,ok:false};live.set(b,e);im.onload=()=>{okN++;e.ok=true;lastKey='';ask();};im.onerror=()=>{failed++;live.delete(b);};im.src=src(b);}
  let lastC=0,dir=1;
  function keepAround(fi){const c=Math.floor(fi/PER);if(c!==lastC){dir=c>lastC?1:-1;lastC=c;}
    want(c);if(MOBILE){want(c+dir);want(c+2*dir);want(c-dir);}else for(let d=1;d<=2;d++){want(c+d);want(c-d);}
    for(const [b,e] of live){if(Math.abs(b-c)>KEEP){e.im.onload=null;e.im.removeAttribute('src');live.delete(b);}}}
  const pump=()=>{keepAround(0);bump();};
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(p,a,b)=>clamp((p-a)/(b-a)),ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,lerp=(a,b,t)=>a+(b-a)*t;
  let view={s:1,ox:0,oy:0};       // frame pixel -> stage CSS pixel
  const sizeCanvas=()=>{const d=Math.min(MOBILE?1.5:2,devicePixelRatio||1);rcv.width=Math.round(rcv.clientWidth*d);rcv.height=Math.round(rcv.clientHeight*d);lastKey='';};
  function drawFrame(i,fx){
    const cw=rcv.clientWidth,ch=rcv.clientHeight,s=Math.max(cw/1600,ch/900),w=1600*s,h=900*s;
    const ox=Math.min(0,Math.max(cw-w,cw/2-w*fx)),oy=(ch-h)/2;view={s,ox,oy};
    keepAround(i);let k=-1;for(let d=0;d<FRAMES&&k<0;d++){for(const j of [i-d,i+d]){if(j<0||j>=FRAMES)continue;const e=live.get(Math.floor(j/PER));if(e&&e.ok){k=j;break;}}}
    if(k<0)return;const e={im:live.get(Math.floor(k/PER)).im,k:k%PER};const key=k+'|'+cw+'|'+ox.toFixed(1);if(key===lastKey)return;lastKey=key;
    const d=rcv.width/cw;try{ctx.drawImage(e.im,(e.k%2)*1440,Math.floor(e.k/2)*810,1440,810,ox*d,oy*d,w*d,h*d);}catch(err){drawErr=String(err&&err.message||err);lastKey='';return;}if(!drawn){drawn=true;bump();if(MOBILE){warm();setTimeout(()=>wake(scr),1200);setTimeout(()=>wake(bk),2400);}}
  }
  const O=(el,v)=>{el.style.opacity=v;el.style.visibility=v<=.002?'hidden':'visible';el.classList.toggle('vis',v>.5);};
  // place an overlay of design size (dw x dh) onto a frame rectangle, or onto a readable card on phones
  function place(el,rect,dw,dh,narrow){
    let x,y,w,h;const sw=$('stage').clientWidth,sh=$('stage').clientHeight;
    if(narrow){w=sw*.92;h=sh*.72;x=sw*.04;y=sh*.16;}else{x=view.ox+rect.x*view.s;y=view.oy+rect.y*view.s;w=rect.w*view.s;h=rect.h*view.s;}
    const k=Math.min(w/dw,h/dh);el.style.transform=`translate(${x+(w-dw*k)/2}px,${y+(h-dh*k)/2}px) scale(${k})`;return k;
  }

  const hint=$('hint'),intro=$('intro'),ytx=$('ytx'),aw=$('aw'),awS=[...aw.children],ctitle=$('ctitle'),coop=$('coop'),ccs=[...coop.children],cdots=[...$('cdots').children],cdl=$('cdl');
  const scr=$('scr'),wins=[...document.querySelectorAll('.win')],cursor=$('cursor'),bk=$('bk'),lp=[...bk.querySelectorAll('.page.l')],rp=[...bk.querySelectorAll('.page.r')];

  function frame(p){
    const narrow=innerWidth<700,f=frameAt(p),fi=Math.round(f)-1;
    const fx=narrow?(f<130?lerp(.5,.34,seg(f,20,130)):f<290?lerp(.34,.42,seg(f,130,290)):.5):.5;
    drawFrame(fi,fx);
    O(hint,drawn?1-seg(p,.002,.015):0);
    O(intro,seg(p,.07,.085)*(1-seg(p,.135,.145)));
    const wv=seg(p,.08,.12)*W.length;W.forEach((w,i)=>w.classList.toggle('on',i<wv));
    if(narrow){O(ytx,seg(p,.185,.2)*(1-seg(p,.222,.229)));O(aw,seg(p,.226,.232)*(1-seg(p,.25,.258)));awS.forEach((a,i)=>a.classList.toggle('on',p>.227+i*.003));}else{O(ytx,seg(p,.185,.2)*(1-seg(p,.245,.258)));O(aw,seg(p,.19,.2)*(1-seg(p,.245,.258)));awS.forEach((a,i)=>a.classList.toggle('on',p>.195+i*.007));}
    // start loading each section's media shortly before the story reaches it
    // (phones only: on computers everything starts loading straight away, as before)
    if(MOBILE){if(f>=290)wake(coop);if(f>=394)wake(scr);if(p>=P_PROJ0)wake(bk);}
    // co-op cards at the job stops
    let ci=-1;STOPS.forEach((s,i)=>{if(i<JOBS.length&&f>=s[0]-6&&f<=s[1]+10)ci=i;});
    const inCity=f>=384&&f<=STOPS[JOBS.length-1][1]+14;O(ctitle,inCity?1:0);O(coop,ci>=0?1:0);
    ccs.forEach((c,i)=>c.classList.toggle('on',i===ci));cdots.forEach((d,i)=>d.classList.toggle('on',f>=STOPS[i][0]-6));if(inCity){const done=STOPS.slice(0,JOBS.length).filter(s=>f>=s[0]-6).length;cdl.textContent=`Stop ${Math.max(1,done)} of ${JOBS.length}`;}
    // projects on the monitor
    const sOn=seg(p,P_PROJ0-.004,P_PROJ0+.004)*(1-seg(p,P_PROJ1,P_PROJ1+.006));O(scr,sOn);
    if(!(sOn>0))wins.forEach(w=>{w.style.visibility='hidden';});
    if(sOn>0){scr.classList.toggle('mob',narrow);const k=place(scr,SCREEN,narrow?640:1385,narrow?1060:818,narrow);
      const pj=seg(p,P_PROJ0+.004,P_PROJ1)*PROJECTS.length,kk=Math.min(PROJECTS.length-1,Math.floor(pj)),t=pj-kk;let cx=null,cy=null;
      wins.forEach((w,i)=>{let o=0,tr='none';
        if(i===kk){o=1;const last=i===PROJECTS.length-1,cl=last?0:seg(t,.84,1);o=1-cl;tr=`scale(${1-cl*.92})`;
          const x=w.querySelector('.xb');x.classList.toggle('press',!last&&t>.78&&t<.9);
          if(!last&&t>.45&&t<.95){const m=ease(seg(t,.45,.76));cx=lerp(860,x.offsetLeft+22,m);cy=lerp(640,x.offsetTop+22,m);}}
        else if(i===kk+1)o=1;
        w.style.opacity=o;w.style.visibility=o?'visible':'hidden';w.style.transform=tr;});
      if(cx!==null){cursor.style.opacity=1;cursor.style.transform=`translate(${cx}px,${cy}px)`;}else cursor.style.opacity=0;}
    // research book: spreads on wide screens, one page at a time on phones
    const bOn=seg(p,P_BOOK0,P_BOOK0+.008);O(bk,bOn);bk.classList.toggle('mob',narrow);
    if(!(bOn>0))[...lp,...rp].forEach(el=>{el.style.visibility='hidden';});
    if(bOn>0){
      if(!narrow){bk.style.transform='none';bk.style.width='100%';bk.style.height='100%';
        const kL=LPAGE.w*view.s/640,kR=RPAGE.w*view.s/621;
        const b=seg(p,P_BOOK0+.012,.985)*(N-1),bi=Math.min(N-1,Math.floor(b)),bt=b-bi;
        lp.forEach((el,j)=>{let v=j<=bi,rot=0;if(j===bi+1&&bt>=.5){v=true;rot=90*(1-(bt-.5)*2);}
          el.style.visibility=v?'visible':'hidden';el.style.transformOrigin='0 0';
          el.style.transform=`translate(${view.ox+LPAGE.x*view.s}px,${view.oy+LPAGE.y*view.s}px) scale(${kL},${LPAGE.h*view.s/850}) translateX(640px) rotateY(${rot}deg) translateX(-640px)`;});
        rp.forEach((el,j)=>{let v=false,rot=0;if(j===bi&&bt<.5){v=true;rot=-180*bt;}else if(j===bi&&bi===N-1)v=true;else if(j===bi+1)v=true;
          el.style.visibility=v?'visible':'hidden';el.style.transformOrigin='0 0';
          el.style.transform=`translate(${view.ox+RPAGE.x*view.s}px,${view.oy+RPAGE.y*view.s}px) scale(${kR},${RPAGE.h*view.s/850}) rotateY(${rot}deg)`;});
      }else{
        bk.style.transform='none';const all=[];for(let j=0;j<N;j++)all.push(lp[j],rp[j]);
        const q=seg(p,P_BOOK0+.012,.985)*(all.length-1),qi2=Math.round(q);
        const sw=$('stage').clientWidth,sh=$('stage').clientHeight,k=Math.min(sw*.9/640,sh*.74/850),x=(sw-640*k)/2,y=sh*.13;
        all.forEach((el,j)=>{const v=j===qi2;el.style.visibility=v?'visible':'hidden';el.style.transformOrigin='0 0';el.style.transform=`translate(${x}px,${y}px) scale(${k})`;});
      }
    }
  }
  // play a video only while its card, window or page is showing
  const VIDS=[...document.querySelectorAll('.media video')];  // pause any video whose card, window or page is no longer showing
  const shown=v=>{for(let el=v;el&&el.id!=='stage';el=el.parentElement){if(el.style.visibility==='hidden'||(el.classList.contains('cc')&&!el.classList.contains('on')))return false;}return true;};
  const syncVideos=()=>VIDS.forEach(v=>{if(!v.paused&&!shown(v))v.pause();});
  const story=$('story');
  const P=()=>{const h=story.offsetHeight-innerHeight;return h>0?clamp(-story.getBoundingClientRect().top/h):0;};
  let q=false;const run=()=>{q=false;const p=P();frame(p);syncVideos();$('prog').style.width=(p*100)+'%';};
  const ask=()=>{if(!q){q=true;requestAnimationFrame(run);}};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{sizeCanvas();ask();});
  document.fonts&&document.fonts.ready.then(ask);
  const GO={edu:.215,work:pAtFrame(394)+.004,proj:P_PROJ0+.006,res:P_BOOK0+.015,contact:.995};
  document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{const h=story.offsetHeight-innerHeight;window.scrollTo({top:story.offsetTop+h*GO[b.dataset.go],behavior:'smooth'});}));
  hint.addEventListener('click',()=>{const h=story.offsetHeight-innerHeight;window.scrollTo({top:story.offsetTop+h*.11,behavior:'smooth'});});
  if(!MOBILE){wake(coop);wake(scr);wake(bk);}
  sizeCanvas();pump();run();layoutAll();document.fonts&&document.fonts.ready.then(layoutAll);
}catch(err){var st=String(err&&err.stack||'').split('\n').slice(0,3).join(' | ');window.__err=(err&&err.message||String(err))+(st?' ['+st+']':'');window.__diag('Error: '+window.__err);}})();
