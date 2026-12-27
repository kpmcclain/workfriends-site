(()=>{
 const key='workfriends-visit',click='workfriends-cta';
 try{
  if(!JSON.parse(sessionStorage.getItem(key)||'null')?.landing_page){
   const v={landing_page:location.pathname},q=new URLSearchParams(location.search);
   if(document.referrer){const ref=new URL(document.referrer);if(ref.host!==location.host)v.referrer_host=ref.hostname;}
   for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'])if(q.has(k))v[k]=q.get(k).slice(0,200);
   sessionStorage.setItem(key,JSON.stringify(v));
  }
  if(location.pathname==='/contact/'){
   const last=JSON.parse(sessionStorage.getItem(click)||'null');sessionStorage.removeItem(click);
   if(last&&Date.now()-last.at<300000)window.wfContactOrigin=last;
  }
 }catch{}
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||a.origin!==location.origin||a.pathname!=='/contact/')return;
  const place=a.closest('header')?'navigation':a.closest('footer')?'footer':a.closest('section[id]')?.id||a.closest('section')?.classList[0]||'page';
  try{sessionStorage.setItem(click,JSON.stringify({page:location.pathname,place,at:Date.now()}))}catch{}
 },true);
})();
(()=>{
 const address='kevin@getworkfriends.co',storageKey='workfriends-inquiry-brief',visitKey='workfriends-visit',draftKey='workfriends-pending-inquiry';
 // Populate only after Kevin supplies the public booking URL.
 const bookingUrl='';
 const query=new URLSearchParams(location.search);
 let visit={};try{visit=JSON.parse(sessionStorage.getItem(visitKey)||'{}')||{};}catch{}
 if(!visit.landing_page){
  visit={landing_page:location.protocol==='file:'?'Local review':location.pathname};
  try{const ref=new URL(document.referrer);if(ref.host!==location.host)visit.referrer_host=ref.hostname;}catch{}
  for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'])if(query.has(key))visit[key]=query.get(key).slice(0,200);
  try{sessionStorage.setItem(visitKey,JSON.stringify(visit));}catch{}
 }

 async function copyText(text,control){
  const old=control.textContent;let copied=false;
  try{await navigator.clipboard.writeText(text);control.textContent='Copied';copied=true;}
  catch{control.textContent='Select and copy the text';}
  setTimeout(()=>{control.textContent=old;},3500);
  return copied;
 }
 window.workfriendsCopy=copyText;
 document.querySelectorAll('[data-copy-email]').forEach(button=>button.addEventListener('click',()=>copyText(address,button)));
 if(document.getElementById('inquiry-thanks')){
  try{sessionStorage.removeItem(draftKey);}catch{}
  if(bookingUrl){try{const destination=new URL(bookingUrl);if(destination.protocol==='https:'){const booking=document.createElement('a');booking.className='primary';booking.href=destination.href;booking.textContent='Book a conversation with Workfriends →';document.getElementById('inquiry-thanks-actions').prepend(booking);}}catch{}}
 }
 const form=document.getElementById('inquiry-form'),topic=document.getElementById('contact-topic'),audience=document.getElementById('contact-audience'),brief=document.getElementById('contact-brief-field'),attached=document.getElementById('contact-attached-brief');
 function setContext(subject,payload,audienceValue){
  if(!form)return;if(subject&&topic)topic.value=subject;
  if(audienceValue&&audience&&[...audience.options].some(option=>option.value===audienceValue))audience.value=audienceValue;
  if(brief&&payload?.summary){brief.value=payload.summary;brief.disabled=false;attached.hidden=false;document.getElementById('contact-brief-label').textContent=payload.label+': included with your inquiry';}
  document.dispatchEvent(new Event('wf-brief-updated'));
 }
 if(form){
  let saved;try{saved=JSON.parse(sessionStorage.getItem(storageKey)||'null');sessionStorage.removeItem(storageKey);}catch{}
  setContext(query.get('topic')||saved?.topic||'',saved,query.get('audience')||saved?.audience||'');
  document.getElementById('remove-contact-brief')?.addEventListener('click',()=>{brief.value='';brief.disabled=true;attached.hidden=true;window.workfriendsActiveBrief=null;document.dispatchEvent(new Event('wf-brief-updated'));});
 }
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[data-contact-topic]');if(!link)return;
  const subject=link.dataset.contactTopic,active=window.workfriendsActiveBrief;
  if(link.getAttribute('href').startsWith('#'))setContext(subject,active,link.dataset.contactAudience);
  else try{if(active?.summary)sessionStorage.setItem(storageKey,JSON.stringify({...active,topic:subject,audience:link.dataset.contactAudience||''}));else sessionStorage.removeItem(storageKey);}catch{}
 });
 document.querySelectorAll('form[data-workfriends-inquiry]').forEach((inquiry,index)=>{
  const provider=inquiry.dataset.formProvider;
  const submit=inquiry.querySelector('[type="submit"]'),status=document.createElement('p');
  status.className='form-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');inquiry.append(status);
  for(const [name,value] of Object.entries({...visit,...(window.wfContactOrigin&&inquiry.id==='inquiry-form'?{cta_page:window.wfContactOrigin.page,cta_position:window.wfContactOrigin.place}:{}),inquiry_page:location.protocol==='file:'?'Local review':location.pathname})){
   if(!/^(landing_page|referrer_host|utm_source|utm_medium|utm_campaign|utm_content|utm_term|cta_page|cta_position|inquiry_page)$/.test(name))continue;
   const field=document.createElement('input');field.type='hidden';field.name=name;field.value=String(value).slice(0,300);inquiry.append(field);
  }
  const situation=inquiry.querySelector('textarea[name="situation"]'),situationLabel=situation?.labels?.[0],originalLabel=situationLabel?.textContent;
  const recovery=document.createElement('div');recovery.className='form-recovery';recovery.hidden=true;inquiry.append(recovery);
  function showRecovery(data){
   const labels={name:'Name',email:'Email',company:'Company',company_or_project:'Company, talent or project',company_type:'Company type',source:'How I found Workfriends',audience:'My role',topic:'Topic',timing:'Timing',situation:'Situation',decision_brief:'Decision brief',decision_tree_summary:'TikTok Shop decision brief',audience_decision_brief:'Audience development brief'};
   const parts=Object.entries(data).filter(([name,value])=>!name.startsWith('_')&&String(value).trim()).map(([name,value])=>(labels[name]||inquiry.elements.namedItem(name)?.labels?.[0]?.textContent?.trim()||name.replace(/_/g,' '))+': '+String(value));
   const fullInquiry=parts.join('\n\n'),subject='Workfriends inquiry'+(data.topic?': '+String(data.topic).slice(0,120):'');
   const draft='mailto:'+address+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(fullInquiry);
   recovery.replaceChildren();
   const note=document.createElement('p');note.textContent=draft.length<=1800?'You can also send the same inquiry from your email app.':'Copy your full inquiry, then paste it into the email draft.';
   const actions=document.createElement('div'),copy=document.createElement('button'),email=document.createElement('a'),details=document.createElement('details'),summary=document.createElement('summary'),fullText=document.createElement('textarea');
   details.className='form-recovery-details';summary.textContent='View full inquiry';fullText.readOnly=true;fullText.rows=6;fullText.setAttribute('aria-label','Full inquiry for email');fullText.value=fullInquiry;details.append(summary,fullText);
   actions.className='form-recovery-actions';copy.type='button';copy.className='quiet-button';copy.textContent='Copy full inquiry';copy.addEventListener('click',async()=>{if(!await copyText(fullInquiry,copy)){details.open=true;fullText.focus();fullText.select();}});
   email.className='text-link';email.textContent='Open email draft →';email.href=draft.length<=1800?draft:'mailto:'+address+'?subject='+encodeURIComponent(subject);
   actions.append(copy,email);recovery.append(note,actions,details);recovery.hidden=false;
  }
  function updateRequiredContext(){
   const hasBrief=[...inquiry.querySelectorAll('[name="decision_brief"],[name="decision_tree_summary"],[name="audience_decision_brief"]')].some(field=>!field.disabled&&field.value.trim());
   if(situation){situation.required=!hasBrief;if(situationLabel)situationLabel.textContent=originalLabel+(hasBrief?' (optional with your brief)':'');}
  }
  document.addEventListener('wf-brief-updated',updateRequiredContext);updateRequiredContext();
  const initial=submit.textContent;
  function hidden(name,value){let field=inquiry.querySelector('input[name="'+name+'"]');if(!field){field=document.createElement('input');field.type='hidden';field.name=name;inquiry.append(field);}field.value=value;}
  if(provider==='formsubmit'&&/^https?:$/.test(location.protocol)){
   hidden('_url',location.origin+location.pathname);
   hidden('_next',new URL('/thanks/',location.href).href);
  }
  window.addEventListener('pageshow',()=>{
   inquiry.dataset.sending='false';submit.disabled=false;submit.textContent=initial;status.textContent='';delete status.dataset.state;
   try{
    const draft=JSON.parse(sessionStorage.getItem(draftKey)||'null');
    if(!draft)return;
    if(!draft.savedAt||Date.now()-draft.savedAt>30*60*1000){sessionStorage.removeItem(draftKey);return;}
    if(draft.path!==location.pathname||draft.index!==index)return;
    for(const field of inquiry.elements){
     if(['cta_page','cta_position','landing_page','referrer_host','inquiry_page'].includes(field.name)||field.name.startsWith('utm_')||!field.name||field.name.startsWith('_')||!Object.hasOwn(draft.data,field.name))continue;
     if(field.type==='radio'||field.type==='checkbox')field.checked=field.value===draft.data[field.name];
     else if(field.type!=='submit'&&field.type!=='button'&&field.type!=='file')field.value=draft.data[field.name];
    }
    if(inquiry===form&&brief?.value){brief.disabled=false;attached.hidden=false;document.getElementById('contact-brief-label').textContent='Your decision brief: included with your inquiry';}
    if(draft.data.decision_tree_summary){const notice=document.getElementById('brief-included');if(notice)notice.hidden=false;}
    if(draft.data.audience_decision_brief){const notice=document.getElementById('audience-brief-included');if(notice)notice.hidden=false;}
    updateRequiredContext();status.dataset.state='recovery';status.textContent='Your inquiry is still here. If you did not see a confirmation, you can try again or send it by email.';showRecovery(draft.data);
   }catch{}
  });
  inquiry.addEventListener('submit',async event=>{
   if(inquiry.dataset.sending==='true'){event.preventDefault();return;}
   if(!inquiry.reportValidity()){event.preventDefault();return;}
   if(inquiry===form&&topic?.value.trim())hidden(provider==='formspree'?'subject':'_subject','Workfriends: '+topic.value.trim());
   const body=new FormData(inquiry),data=Object.fromEntries(body);
   try{sessionStorage.setItem(draftKey,JSON.stringify({path:location.pathname,index,savedAt:Date.now(),data}));}catch{}
   const background=provider==='formspree'&&typeof fetch==='function'&&typeof AbortController==='function';
   if(background)event.preventDefault();
   inquiry.dataset.sending='true';submit.disabled=true;submit.textContent=background?'Sending…':'Continuing…';recovery.hidden=true;status.dataset.state='pending';status.textContent=background?'Sending your inquiry to Workfriends…':'Complete any security check on the next screen to send your inquiry.';
   // Browsers without this enhancement retain the normal provider POST.
   if(!background)return;
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),25000);
   try{
    const response=await fetch(inquiry.action,{method:'POST',body,headers:{Accept:'application/json'},signal:controller.signal});
    const result=await response.json();
    if(!response.ok||result?.ok!==true)throw new Error('Submission not confirmed');
    clearTimeout(timeout);
    try{sessionStorage.removeItem(draftKey);sessionStorage.removeItem(storageKey);}catch{}
    inquiry.reset();window.workfriendsActiveBrief=null;
    submit.textContent='Inquiry submitted';status.dataset.state='success';status.textContent='Thank you. Your inquiry has been submitted to Workfriends. We’ll review it and be in touch.';
    if(/^https?:$/.test(location.protocol))location.assign(new URL('/thanks/',location.href).href);
   }catch{
    // Never retry automatically: a lost response may follow an accepted inquiry.
    inquiry.dataset.sending='false';submit.disabled=false;submit.textContent=initial;status.dataset.state='error';status.textContent='We couldn’t confirm your submission. Your inquiry is still here. Try again or use the email options below.';showRecovery(data);
   }finally{clearTimeout(timeout);}
  });
 });
})();
