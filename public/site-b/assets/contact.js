/* Inquiry form: check, send once, and report only what the server confirmed.
   "Received" is shown only for HTTP 200 with accepted:true, the same request id and a receipt number. */
const CM={
 about:['관련 프로젝트','About'],again:['프로젝트 내용 다시 보기','View project again'],drop:['관련 프로젝트 지우기','Remove project'],
 off:['문의 접수 미연결: 지금은 버튼을 눌러도 문의가 전송되지 않습니다. 입력 내용만 확인합니다.','Inquiries are not connected: pressing the button does not send anything yet. It only checks your entries.'],
 check:['문의 접수 상태를 확인하고 있습니다.','Checking whether inquiries can be received.'],
 down:['지금은 문의 접수 창구에 연결할 수 없어 전송되지 않습니다.','The inquiry channel cannot be reached right now, so nothing can be sent.'],
 offline:['인터넷 연결이 끊겨 전송하지 못했습니다. 입력한 내용은 그대로 있습니다. 연결을 확인한 뒤 다시 보내 주세요.','You are offline, so nothing was sent. Your entries are kept. Please reconnect and send again.'],
 fail:['전송하지 못했습니다. 입력한 내용은 그대로 있으니 다시 보내 주세요.','We could not send your inquiry. Your entries are kept, so please send again.'],
 unknown:['접수 여부를 확인하지 못했습니다. 이미 도착했을 수도 있습니다. 다시 보내면 같은 접수번호로 보내집니다.','We could not confirm receipt. Your inquiry may already have arrived. Sending again uses the same receipt number.'],
 rate:['짧은 시간에 여러 번 보냈습니다. 10분 뒤에 다시 보내 주세요. 입력한 내용은 그대로 있습니다.','Too many attempts in a short time. Please try again in 10 minutes. Your entries are kept.'],
 invalid:['서버에서 입력 내용을 확인하지 못했습니다. 표시된 칸을 고쳐 주세요.','The server could not accept these entries. Please check the marked fields.'],
 receipt:['접수번호','Receipt number'],
 send:COPY.form.send,sending:['보내는 중','Sending'],retry:['다시 보내기','Send again'],another:['새 문의 쓰기','Write another inquiry'],
 officer:['개인정보 보호책임자','Privacy officer'],proc:['처리 위탁과 국외 이전','Processing and overseas transfer']};
const CONTACT={project:'',busy:false,ready:false,setProject:null};
function initContact(){
  const f=$('#contact-form'),btn=$('#f-send'),out=$('#form-note'),bar=$('#no-send'),chip=$('#f-about'),cfg=window.AXP_CONTACT||{};
  const F={name:$('#f-name'),org:$('#f-org'),email:$('#f-email'),msg:$('#f-msg'),agree:$('#f-agree')};
  let st={k:'',cls:''},label='send',mode='off',last=null,done=false;
  const pairOk=v=>Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==='string'&&x.trim());
  const configured=()=>!!cfg.endpoint&&/^https?:$/.test(location.protocol)&&pairOk(cfg.officer)&&pairOk(cfg.processors);
  const msgOf=k=>CM[k]||U[k];
  const say=(k,cls='',receipt='')=>{st={k,cls,receipt};draw()};
  function draw(){
    out.className='fn'+(st.cls?' fn-'+st.cls:'');out.replaceChildren();
    if(st.k){const p=document.createElement('span');p.textContent=tx(msgOf(st.k));out.append(p);if(st.receipt){const b=document.createElement('b');b.textContent=tx(CM.receipt)+' '+st.receipt;out.append(b)}}
    btn.textContent=tx(CM[label]);btn.setAttribute('aria-disabled',CONTACT.busy);f.setAttribute('aria-busy',CONTACT.busy);
    bar.hidden=mode==='on';bar.textContent=mode==='on'?'':tx(CM[mode]);bar.dataset.mode=mode;
    chip.hidden=!CONTACT.project;if(CONTACT.project){const p=P[CONTACT.project];chip.innerHTML=`<span><small>${esc(tx(CM.about))}</small><strong>${esc(p.name)}</strong></span><button type="button" id="f-again">${esc(tx(CM.again))}</button><button type="button" id="f-drop" aria-label="${esc(tx(CM.drop))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.4" fill="none"/></svg></button>`}
    const pv=$('#f-priv');pv.hidden=!configured();if(!pv.hidden)pv.textContent=`${tx(CM.officer)}: ${tx(cfg.officer)}\n${tx(CM.proc)}: ${tx(cfg.processors)}`;
  }
  CONTACT.setProject=id=>{CONTACT.project=id&&P[id]?id:'';draw()};
  CONTACT.focus=()=>{const el=[F.name,F.email,F.msg].find(x=>!x.value.trim())||btn;el.focus({preventScroll:true})};
  chip.addEventListener('click',e=>{if(e.target.closest('#f-again'))openSheet(CONTACT.project,$('#f-again'));else if(e.target.closest('#f-drop')){CONTACT.setProject('');F.name.focus({preventScroll:true})}});
  /* fail closed: unless the server says it is ready, the page says "not connected" */
  async function probe(){
    if(!configured()){mode='off';CONTACT.ready=false;draw();return}
    mode='check';draw();const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);
    try{const r=await fetch(cfg.endpoint,{headers:{Accept:'application/json'},cache:'no-store',signal:c.signal}),b=await r.json();CONTACT.ready=r.ok&&b.service==='artxpark-contact'&&b.ready===true;mode=CONTACT.ready?'on':'off'}
    catch(e){CONTACT.ready=false;mode='down'}clearTimeout(t);draw()}
  const reveal=()=>out.scrollIntoView({block:'nearest',behavior:STILL?'auto':'smooth'});
  const mark=(x,on)=>{on?x.setAttribute('aria-invalid','true'):x.removeAttribute('aria-invalid')};
  const newId=()=>{if(crypto.randomUUID)return crypto.randomUUID();const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`};
  f.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');if(!CONTACT.busy&&st.k&&st.cls!=='wait'&&!done&&st.k!=='unknown'){label='send';say('')}});
  f.addEventListener('submit',async e=>{
    e.preventDefault();if(CONTACT.busy)return;
    if(done){done=false;label='send';say('');F.name.focus();return}
    Object.values(F).forEach(x=>mark(x,false));
    const need=[F.name,F.email,F.msg].filter(x=>!x.value.trim());
    if(need.length){need.forEach(x=>mark(x,true));say('formNeed','bad');need[0].focus();return}
    if(!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/.test(F.email.value.trim())){mark(F.email,true);say('formEmail','bad');F.email.focus();return}
    if(!F.agree.checked){mark(F.agree,true);say('formConsent','bad');F.agree.focus();return}
    if(!configured()){say('formOff','off');reveal();return}
    const data={type:($('input[name=type]:checked')||{}).value||'',project:CONTACT.project,name:F.name.value.trim(),org:F.org.value.trim(),email:F.email.value.trim(),msg:F.msg.value.trim(),agree:true,website:$('#f-site').value,lang},key=JSON.stringify([data.type,data.project,data.name,data.org,data.email,data.msg]);
    /* unchanged content keeps its id, so a retry can be recognised as the same inquiry */
    if(!last||last.key!==key)last={key,id:newId()};
    if(navigator.onLine===false){label='retry';say('offline','bad');return}
    const id=last.id;CONTACT.busy=true;label='sending';say('formSending','wait');
    let res=null,k='',cls='bad',receipt='';
    if(!CONTACT.ready)await probe();
    if(!CONTACT.ready){CONTACT.busy=false;label='retry';say(navigator.onLine===false?'offline':mode==='off'?'formOff':'down',mode==='off'?'off':'bad');return}
    const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);
    try{
      res=await fetch(cfg.endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...data,id}),signal:c.signal});
      let b=null;try{b=await res.json()}catch(x){}
      if(res.status===200&&b&&b.accepted===true&&b.id===id&&/^AXP-[0-9A-F]{8}$/.test(b.receipt||'')){k='formDone';cls='good';receipt=b.receipt}
      else if(b&&b.accepted===false&&b.code==='invalid'){k='invalid';(b.fields||[]).forEach(n=>F[n]&&mark(F[n],true))}
      else if(b&&b.code==='rate')k='rate';
      else if(b&&b.code==='not_ready'){k='formOff';cls='off';CONTACT.ready=false;mode='off'}
      else if(b&&b.accepted===false&&b.code!=='unknown'){k='fail';if(b.code==='id_reused')last=null}
      else k='unknown';
    }catch(x){k='unknown'}
    clearTimeout(t);CONTACT.busy=false;
    if(k==='formDone'){done=true;last=null;label='another';f.reset();CONTACT.setProject('')}else label='retry';
    say(k,cls,receipt);reveal();if(k==='formDone')out.focus({preventScroll:true});else if(k==='invalid'){const x=$('[aria-invalid=true]',f);x&&x.focus()}
  });
  addEventListener('axp-lang',draw);out.tabIndex=-1;draw();
  if(configured()){const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();probe()}},{rootMargin:'600px'});io.observe(f)}
}
