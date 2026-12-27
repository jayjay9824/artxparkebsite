/* Project results: island preview -> case detail -> back.
   problem / tech lines are the existing project descriptions (data.js) split into parts. No new facts or figures.
   demo.kind: screen = real screen shown here, scene = concept demo on this page, none = nothing connected */
const CASES={
 cip:{problem:['방송 및 콘텐츠의 제작과 분석, 데이터 인텔리전스','Media production, content analysis and intelligence'],tech:['전문 AI 플랫폼','AI platform'],demo:'screen'},
 'ad-engine':{problem:['방송 및 영상 콘텐츠에 새로운 광고 가치 창출','Creating new value in broadcast and video content'],tech:['자체 AI 광고 엔진','In-house AI advertising engine'],demo:'scene',to:'eng'},
 idvela:{problem:['AI 생성 영상 속 인물의 표현과 움직임이 실제 촬영 자료와 일관되는지 확인하는 일','Checking whether the expression and movement of a person in AI-generated video stay consistent with real footage'],tech:['프레임 단위로 살피는 영상 검수 엔진','A review engine that looks at video frame by frame'],demo:'test',
  items:[['얼굴','Face'],['표정','Expression'],['시선','Gaze'],['움직임','Movement'],['입술과 음향의 시간 관계','Lip and audio timing']]},
 'korea-vela':{problem:['방송과 문화 콘텐츠를 새로운 인터랙티브 여행 경험으로 확장','Connecting media, culture and travel'],tech:['디지털 기술 프로젝트','Interactive digital experience project'],demo:'none'},
 'open-studio':{problem:['AI 기술과 창작 역량의 결합','Combining AI technology and creative capabilities'],tech:['미래형 방송 및 콘텐츠 제작 인프라 사업 구상','Future content production infrastructure initiative'],demo:'none'}};
/* IDVELA system concept image: AI-generated, with a fictional person. The notice above it must stay with the picture.
   With src empty the space is hidden, or shown as reserved when showEmpty is true. */
const IDVELA_IMAGE={src:'site-b/img/idvela_concept.webp',w:1672,h:941,showEmpty:false};
const RC={items:['분석하려는 항목 (개발 중)','What it is being built to review'],
 slot:['콘셉트 이미지','Concept image'],slotNote:['가상의 인물을 사용한 AI 생성 이미지입니다. 실제 제품 화면이나 실제 검수 결과가 아닙니다.','An AI-generated image using a fictional person. It is not an actual product screen or an actual review result.'],slotAlt:['IDVELA 시스템 콘셉트 이미지. 가상 인물의 기준 영상과 AI 생성 영상을 나란히 두고 시선과 입술 움직임을 표시한 그림','IDVELA system concept image: a reference video and an AI-generated video of a fictional person side by side, with gaze and lip motion marked'],slotEmpty:['콘셉트 이미지 준비 중','Concept image in preparation'],slotEmptyNote:['시스템을 설명하는 콘셉트 이미지가 들어갈 자리입니다. 실제 제품 화면이 아닙니다.','Reserved for a concept image that explains the system. It will not be an actual product screen.'],
 problem:['문제','Problem'],tech:['기술','Technology'],result:['결과','Result'],demo:['시연','Demo'],
 noFig:['이 사이트에 공개된 성과 수치는 없습니다.','No performance figures are published on this site.'],
 area:['사업 영역','Business area'],
 tag:{screen:['실제 화면 · 실행 시연 미연결','Actual screen · live demo not connected'],scene:['콘셉트 시연','Concept demonstration'],none:['콘셉트 · 시연 미연결','Concept · demo not connected'],test:['내부 테스트 · 시연 미연결','Internal testing · demo not connected']},
 head:{screen:['실제 화면을 볼 수 있습니다','See the actual screen'],scene:['콘셉트 시연을 볼 수 있습니다','See the concept demonstration'],none:['연결된 시연이 없습니다','No demo is connected yet'],test:['연결된 시연이 없습니다','No demo is connected yet']},
 note:{screen:['직접 실행하는 시연은 이 사이트에 연결되어 있지 않습니다. 시연은 요청해 주세요.','A live demo is not connected to this site. Please request one.'],scene:['AI로 만든 콘셉트 장면에서 광고판이 바뀌는 과정을 보여줍니다. AXVELA AD ENGINE을 직접 실행하는 것은 아닙니다.','It shows billboards changing in AI-generated concept scenes. It does not run AXVELA AD ENGINE itself.'],test:['알파 단계로 내부에서 시험하고 있어 공개 시연을 연결하지 않았습니다. 그림은 콘셉트 이미지이며 실제 화면이 아닙니다.','It is at the alpha stage and tested internally, so no public demo is connected. The visuals are concept images, not actual screens.'],none:['위 그림은 대표 콘셉트 이미지이며 실제 화면이 아닙니다.','The visual above is a representative concept image, not an actual screen.']},
 see:['콘셉트 시연 보기','View the concept demo'],back:['프로젝트로 돌아가기','Back to projects']};
const roleOf=p=>pair(p.d).map(s=>s.split(/(?<=\.)\s/)[0]);
const demoTag=p=>{const k=CASES[p.id].demo;return `<b class="dk dk-${k}">${T(RC.tag[k])}</b>`};

const slotEmpty=()=>`<div class="slot-e"><i aria-hidden="true"></i><strong>${T(RC.slotEmpty)}</strong></div><figcaption>${T(RC.slotEmptyNote)}</figcaption>`;
const slotHTML=p=>{if(p.id!=='idvela')return '';const g=IDVELA_IMAGE;if(!g.src)return g.showEmpty?`<figure class="slot">${slotEmpty()}</figure>`:'';return `<figure class="slot"><figcaption class="slot-n" id="slot-note"><b>${T(RC.slot)}</b>${T(RC.slotNote)}</figcaption><img src="${esc(g.src)}" alt="${esc(tx(RC.slotAlt))}" aria-describedby="slot-note" width="${g.w}" height="${g.h}" data-slot></figure>`};
/* a missing file falls back to the reserved space instead of a broken picture */
document.addEventListener('error',e=>{if(e.target.matches&&e.target.matches('img[data-slot]')){const f=e.target.closest('figure');if(IDVELA_IMAGE.showEmpty){f.innerHTML=slotEmpty();setLang(lang)}else f.remove()}},true);
const itemsHTML=c=>c.items?`<div class="items"><h3>${T(RC.items)}</h3><ul>${c.items.map(i=>`<li>${T(i)}</li>`).join('')}</ul></div>`:'';
function caseHTML(p){
  const c=CASES[p.id],k=c.demo,ds=DATA.demos.filter(d=>d.project===p.id&&d.approved),a=DATA.business.find(b=>b.id===p.area),st=DATA.states[p.state];
  const ask=(t,l,line)=>`<button type="button" class="btn${line?' line':''}" data-ask="${t}" data-project="${p.id}">${T(l)}</button>`;
  return `<div class="sh-art">${art(p)}</div><div class="sh-t"><small>${esc(AREA[p.area])}</small><h2 id="sheet-name" tabindex="-1">${esc(p.name)}</h2>${p.full?`<p>${esc(p.full)}</p>`:''}<p class="slog">${esc(p.slogan)}</p>${T(p.d,'p')}${tags(p)}
  <dl class="flow"><div><dt>${T(RC.problem)}</dt><dd>${T(c.problem,'p')}</dd></div><div><dt>${T(RC.tech)}</dt><dd>${T(c.tech,'p')}<p class="sub">${T(RC.area)}: ${esc(a.name)}</p></dd></div><div><dt>${T(RC.result)}</dt><dd>${T(p.stage?[p.stage.ko+' 단계',p.stage.en+' stage']:st.d,'p')}${T(RC.noFig,'p','sub')}</dd></div></dl>${itemsHTML(c)}${slotHTML(p)}
  <section class="demo demo-${k}" aria-labelledby="demo-h"><div class="demo-t"><p class="demo-k">${T(RC.demo)}${demoTag(p)}</p><h3 id="demo-h">${T(RC.head[k])}</h3>${T(RC.note[k],'p')}<div class="demo-b">${k==='scene'?`<button type="button" class="btn" data-see="${c.to}">${T(RC.see)}</button>`:''}${p.state==='demo'?ask('demo',U.demo):''}${ask('partnership',U.ask,k!=='none'&&k!=='test')}</div></div>${ds.map(d=>`<figure><img src="${d.src}" alt="${esc(p.name)}" width="${d.w}" height="${d.h}"><figcaption>${T(d.note)}</figcaption></figure>`).join('')}</section>
  <button type="button" class="sh-back" id="sheet-back"><span aria-hidden="true">‹</span>${T(RC.back)}</button></div>`;
}

/* dialog life cycle: remember where it was opened, close by X / Esc / backdrop / browser back, return there */
const SHEET={from:null,y:0,leave:false,hist:false,skip:0};
function sheetOpened(from){const h=document.documentElement;SHEET.from=from;SHEET.y=scrollY;SHEET.leave=false;h.classList.add('sheet-on');SHEET.hist=false;try{history.pushState({axpSheet:1},'');SHEET.hist=true}catch(e){}$('#sheet-name').focus({preventScroll:true})}
function initSheet(){
  const s=$('#sheet');
  s.addEventListener('close',()=>{document.documentElement.classList.remove('sheet-on');const {from,y,leave,hist}=SHEET;SHEET.hist=false;
    if(hist){if(leave)try{history.replaceState(null,'')}catch(e){}else{SHEET.skip++;history.back()}}
    if(!leave){scrollTo({top:y,behavior:'instant'});if(from&&from.isConnected)from.focus({preventScroll:true})}});
  addEventListener('popstate',()=>{if(SHEET.skip){SHEET.skip--;return}if(s.open){SHEET.hist=false;s.close()}});
  s.addEventListener('click',e=>{if(e.target.closest('#sheet-back'))s.close();const v=e.target.closest('[data-see]');if(v){SHEET.leave=true;s.close();go(v.dataset.see)}});
}

/* island selection */
const ISL=['cip','ad-engine','idvela','korea-vela','open-studio'];
function initIslands(gl,stage){
  const cv=$('#gl'),card=$('#peek'),labs=ISL.map(i=>$('#lab-'+i)),t4=$('#t4'),S=gl.scene;let cur=-1,tmr=0,raf=0,down=-1,dx=0,dy=0,touch=false;
  const rc=new THREE.Raycaster(),pt=new THREE.Vector2();
  const pick=e=>{if(gl.p<.8)return -1;const q=stage.getBoundingClientRect();pt.set((e.clientX-q.left)/q.width*2-1,-((e.clientY-q.top)/q.height*2-1));rc.setFromCamera(pt,S.camera);const h=rc.intersectObjects(S.hits,false)[0];return h?h.object.userData.i:-1};
  const place=()=>{raf=0;if(cur<0)return;if(gl.p<.8){hide();return}
    if(!card.classList.contains('dock')){const l=labs[cur],w=card.offsetWidth,h=card.offsetHeight,W=stage.clientWidth,x=clamp(l._x-w/2,16,W-w-16),lim=$('#prog').offsetTop-12,base=Math.max(...labs.map(q=>q._y))+l.offsetHeight+12,y=Math.min(base,lim-h);card.classList.toggle('far',Math.abs(y-l._y-l.offsetHeight)>64);card.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;card.style.setProperty('--tail',clamp(l._x-x,26,w-26)+'px')}
    raf=requestAnimationFrame(place)};
  const show=i=>{clearTimeout(tmr);if(i===cur)return;cur=i;S.hot=i;const p=P[ISL[i]];
    card.innerHTML=`<div class="pk-t"><strong>${esc(p.name)}</strong><span class="pk-s">${stateTag(p)}${demoTag(p)}</span>${T(roleOf(p),'p')}</div><button type="button" class="btn" id="peek-open" data-peek="${p.id}">${T(U.open)}<i class="ar" aria-hidden="true">›</i></button><button type="button" class="pk-x" id="peek-x" aria-label="${esc(tx(U.close))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.4" fill="none"/></svg></button>`;
    $('#peek-open').setAttribute('aria-label',p.name+' '+tx(U.open));
    card.classList.toggle('dock',innerWidth<=820||stage.clientWidth<stage.clientHeight*.85||(MOBILE&&innerHeight<=500));card.hidden=false;t4.classList.add('dim');labs.forEach((l,n)=>l.classList.toggle('on',n===i));if(card.classList.contains('dock'))card.style.transform='';if(!raf)place()};
  function hide(){clearTimeout(tmr);if(cur<0)return;cur=-1;S.hot=-1;card.hidden=true;t4.classList.remove('dim');labs.forEach(l=>l.classList.remove('on'))}
  /* leaving is delayed so the pointer can travel to the card; passing over a neighbour needs a short stay */
  const later=()=>{clearTimeout(tmr);tmr=setTimeout(()=>{if(!labs.includes(document.activeElement)||!document.activeElement.matches(':focus-visible'))hide()},450)};
  const over=i=>{clearTimeout(tmr);if(i===cur)return;if(cur<0)show(i);else tmr=setTimeout(()=>show(i),130)};
  const open=i=>{show(i);openSheet(ISL[i],labs[i])};
  const act=(i,isTouch)=>{if(isTouch&&cur!==i)show(i);else open(i)};
  let last=-2;
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const i=pick(e);cv.style.cursor=i>=0?'pointer':'';if(i===last&&i===cur)return;if(i>=0){if(i!==last||cur<0)over(i)}else if(last!==-1)later();last=i});
  cv.addEventListener('pointerleave',e=>{last=-2;if(e.pointerType!=='touch'&&cur>=0)later()});
  cv.addEventListener('pointerdown',e=>{down=pick(e);dx=e.clientX;dy=e.clientY;touch=e.pointerType!=='mouse'});
  /* the island under the finger or button when pressed is the one that is chosen */
  cv.addEventListener('click',e=>{if(Math.hypot(e.clientX-dx,e.clientY-dy)>14)return;if(down>=0)act(down,touch);else hide()});
  labs.forEach((l,i)=>{let tp='';l.addEventListener('pointerdown',e=>{tp=e.pointerType});
    l.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')over(i)});l.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')later()});
    l.addEventListener('focus',()=>{if(l.matches(':focus-visible')&&tp!=='touch')show(i)});l.addEventListener('blur',e=>{if(!card.contains(e.relatedTarget)&&!labs.includes(e.relatedTarget)&&!$('#sheet').open)later()});
    l.addEventListener('click',e=>{act(i,e.detail>0&&tp!=='mouse'&&tp!=='');tp=''});
    l.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();labs[(i+d+ISL.length)%ISL.length].focus()}})});
  card.addEventListener('pointerenter',()=>clearTimeout(tmr));card.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')later()});
  card.addEventListener('click',e=>{if(e.target.closest('#peek-x')){const l=labs[cur];hide();if(e.detail===0)l.focus();return}if(cur>=0&&(e.target.closest('#peek-open')||!card.classList.contains('dock')))open(cur)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&cur>=0&&!$('#sheet').open)hide()});
  addEventListener('resize',hide);addEventListener('axp-lang',()=>{const i=cur;if(i>=0){cur=-1;show(i)}});
}
