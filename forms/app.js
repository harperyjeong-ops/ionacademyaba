(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const pageKind = document.documentElement.dataset.form;
  const ko = pageKind ? document.documentElement.lang === 'ko' : params.get('lang') === 'ko';
  const t = (en, kr) => ko ? kr : en;
  const kind = pageKind || (params.get('form') === 'hiring' ? 'hiring' : 'consultation');
  const hiring = kind === 'hiring', referral = kind === 'referral';
  const ready = ionReady(kind) && !ionLocal;
  const steps = ionSchema(kind, ko);
  const form = $('#application'), next = $('.primary'), back = $('.back'), status = $('#status');
  const source = 'https://www.ionaba.com/' + (hiring
    ? 'application.html?form=hiring' + (ko ? '&lang=ko' : '')
    : referral ? t('refer/', 'refer-ko/') : t('consult/', 'consult-ko/'));
  const model = [];
  let page = 0, busy = false, requestId, submitted = false;
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const add = (parent, tag, text, cls) => parent.appendChild(el(tag, text, cls));
  const link = (parent, text, url, cls) => {
    const a = add(parent,'a',text,cls);
    a.href = url;
    a.rel = 'noreferrer';
    return a;
  };
  document.documentElement.lang = ko ? 'ko' : 'en';
  if (!pageKind) {
    document.querySelectorAll('.home').forEach(a => a.href = (ko ? 'ko.html' : 'index.html') + (hiring ? '#careers' : ''));
  }
  $('#exit').textContent = t('Back to i:ON','홈으로');
  $('#title').textContent = referral ? t('Refer a patient','환자 의뢰서') :
    hiring ? t('Join our team','채용 지원서') : t('Free parent consultation','무료 부모 상담');
  document.title = $('#title').textContent+' | i:ON Academy ABA';
  $('#category').textContent = referral ? t('For providers','의료진 및 전문가용') :
    hiring ? t('Employment application','입사 지원') : t('30 minutes','30분 상담');
  $('#help').textContent = t('Questions?', '문의하기');
  if (!ready) {
    const preview = $('#preview');
    preview.hidden = false;
    preview.textContent = t('Preview only. Use sample data. Nothing is sent or saved. ', '미리보기용입니다. 예시 정보만 입력해 주세요. 전송되거나 저장되지 않습니다. ');
    link(preview,t('Open the current application','현재 사용 중인 신청서 열기'),source);
  }
  function options(root, name, choices, multi, exclusive) {
    const group = add(root,'div','','options');
    const controls = choices.map(c=>{
      const label = add(group,'label','','choice');
      const input = add(label,'input');
      input.type = multi ? 'checkbox' : 'radio';
      input.name = name;
      input.value = c.value;
      if(hiring && name==='type' && choices.length===1) input.defaultChecked=true;
      if(c.detail){
        const service=add(label,'span',c.title,'service-title');
        add(service,'small',c.detail);
      }else label.append(document.createTextNode(c.title));
      return input;
    });
    if (exclusive) group.addEventListener('change',e=>{
      const last = controls[controls.length-1];
      if (e.target === last && last.checked) controls.slice(0,-1).forEach(i=>i.checked=false);
      else if (e.target !== last) last.checked=false;
    });
    return () => {
      const checked = controls.filter(i=>i.checked).map(i=>i.value);
      return multi ? checked : checked[0] || '';
    };
  }
  function draw(root, f) {
    const group = !!f.choices || f.type==='ack';
    const container = add(root,group?'fieldset':'div','','question');
    container.id = 'field-'+f.key;
    const caption = add(container,group?'legend':'label',f.label,'caption');
    if (!group) caption.htmlFor = f.key;
    if (f.required) add(caption,'span',' *','star');
    else add(caption,'small',t(' (optional)',' (선택)'));
    let help = f.help || '';
    if (f.type === 'file') help += ' '+t('Up to '+f.count+' file'+(f.count>1?'s':'')+', '+f.maxMB+' MB each.', '최대 '+f.count+'개, 파일당 '+f.maxMB+'MB.')+' '+f.accept.toUpperCase().replace('JPG,JPEG','JPG').split(',').join(' · ');
    if (help) add(container,'p',help.trim(),'help').id = f.key+'-help';
    if (f.paragraphs) {
      const notice = add(container,'div','','notice');
      f.paragraphs.forEach(p=>add(notice,'p',p));
    }
    let read, files;
    if (f.rows) {
      const readers = f.rows.map((row,i)=>{
        const box = add(container,'div','','row');
        const tag = add(box,'span',row.title);
        tag.id = f.key+i+'-row';
        const select = add(box,'select');
        select.setAttribute('aria-labelledby',tag.id);
        select.add(new Option(t('Select if applicable','해당 시 선택'),''));
        f.choices.forEach(c=>select.add(new Option(c.title,c.value)));
        return () => select.value;
      });
      read = () => readers.map(fn=>fn());
    } else if (f.type==='ack') {
      // Preserve the original Y acknowledgement in the response sheet.
      const selected=options(container,f.key,[{value:'Y',title:f.statement}],true,false);
      container.querySelector('input').required=true;
      read=()=>selected()[0] || '';
    } else if (group) {
      if (['role','services','consent','familyConsent'].includes(f.key)) container.classList.add('wide');
      const selected = options(container,f.key,f.choices,f.type==='check',f.exclusiveLast);
      if (f.key==='familyConsent') container.querySelector('input').required=true;
      if (f.other) {
        const other = add(container,'input');
        other.placeholder = t('Which other language(s)?','기타 언어를 입력해 주세요.');
        other.setAttribute('aria-label',other.placeholder);
        other.maxLength = 100;
        other.hidden = true;
        container.addEventListener('change',()=>{other.hidden = !selected().includes('Other');});
        read = ()=>({selected:selected(),other:other.hidden?'':other.value.trim()});
      } else read = selected;
    } else {
      const input = add(container,f.type==='textarea'?'textarea':'input');
      if (input.tagName === 'INPUT') input.type = f.type;
      input.id = f.key;
      input.required = f.required;
      if (f.auto && ready) input.autocomplete = f.auto;
      if (f.numeric) input.inputMode = 'numeric';
      if (f.hint) input.placeholder = f.hint;
      if (['textarea','text','tel','email'].includes(f.type)) input.maxLength = (f.max || 250) - (f.responsePrefix || '').length;
      if (f.type === 'file') {
        input.multiple = f.count > 1;
        input.accept = f.accept.split(',').map(x=>'.'+x).join(',');
        files = () => Array.from(input.files);
        read = ()=>files().map(file=>({size:file.size,ext:file.name.split('.').pop().toLowerCase()}));
      } else read = ()=>input.value.trim();
    }
    const error = add(container,'div','','error');
    error.id = f.key+'-error';
    container.querySelectorAll('input,select,textarea').forEach(n=>n.setAttribute('aria-describedby',(help ? f.key+'-help ' : '')+error.id));
    function validate(override='') {
      const issue = override || ionIssue(f,read());
      const messages = {
        missing:f.key==='resume' ? t('Please upload your résumé or CV.','이력서를 업로드해 주세요.') : t('Please complete this field.','필수 항목입니다.'),
        pick:t('Choose an answer.','응답을 선택해 주세요.'),
        npi:t('Enter a 10-digit NPI or leave this field blank.','NPI 10자리를 입력하거나 비워 두세요.'),
        family:t('Please confirm that the family agrees to this referral.','환자 가족이 의뢰에 동의했는지 확인해 주세요.'),
        email:t('Enter a valid email address.','이메일 주소를 확인해 주세요.'), phone:t('Enter the phone number with area code.','지역번호를 포함해 전화번호를 입력해 주세요.'),
        date:t('Enter a valid date.','날짜를 확인해 주세요.'), zip:t('Enter a 5-digit ZIP code or ZIP+4.','미국 우편번호 5자리 또는 ZIP+4를 입력해 주세요.'),
        booking:t('Check the box to acknowledge the booking step.','상담 예약 안내를 확인하고 체크해 주세요.'), other:t('Please specify the language.','언어를 입력해 주세요.'),
        format:t('Choose a supported file format.','지원하는 형식의 파일을 선택해 주세요.'), count:t('Too many files.','첨부할 수 있는 파일 수를 초과했습니다.'),
        unreadable:t('We can’t read this file. Please check the format or select a different copy.','파일을 읽을 수 없습니다. 파일 형식을 확인하거나 다른 파일을 선택해 주세요.'),
        size:t('Choose a non-empty file within the size limit.','용량 제한 이내의 비어 있지 않은 파일을 선택해 주세요.'),
        invalid:t('Check this answer.','답변을 확인해 주세요.')
      };
      container.classList.toggle('invalid',!!issue);
      error.textContent = messages[issue] || '';
      container.querySelectorAll('input,select,textarea').forEach(n=>n.setAttribute('aria-invalid',String(!!issue)));
      return !issue;
    }
    container.addEventListener('change',()=>{ if (files || error.textContent) validate(); });
    container.addEventListener('input',()=>{if(error.textContent) validate();});
    model.push({f,read,files,container,validate});
  }
  steps.forEach((s,i)=>{
    const item = add($('#steps'),'li');
    add(item,'span',String(i+1));
    item.append(document.createTextNode(s.name));
    add($('#meter'),'i');
    const panel = add($('#panels'),'section');
    add(panel,'div',t('Step '+(i+1)+' of '+steps.length, (i+1)+' / '+steps.length+' 단계'),'counter');
    add(panel,'h2',s.heading).tabIndex = -1;
    const intro = add(panel,'p',s.intro,'intro');
    if (s.emphasis) add(intro,'strong',s.emphasis);
    add(panel,'p',t('* Required fields','* 필수 항목'),'req-note');
    s.fields.forEach(f=>draw(panel,f));
  });
  if(kind==='consultation'){
    const services=$('#field-services'), payment=$('#field-payment'), card=$('#field-insurance');
    const [insurance,privatePay]=payment.querySelectorAll('input');
    const note=add(payment,'p','','payment-note');
    const title=payment.querySelector('legend').firstChild;
    let autoSelected=false;
    function syncPayment(){
      const selected=Array.from(services.querySelectorAll('input:checked'),e=>e.value);
      const aba=selected.includes('ABA Services');
      const mixed=aba && selected.length>1;
      insurance.closest('label').hidden=!aba;
      insurance.disabled=!aba;
      title.textContent=aba?t('Payment for ABA services','ABA 서비스 결제 방식'):t('Payment method','결제 방식');
      if(!aba){
        privatePay.checked=true;
        autoSelected=true;
      }else if(autoSelected){
        privatePay.checked=false;
        autoSelected=false;
      }
      note.hidden=aba && !mixed;
      note.textContent=mixed
        ? t('Insurance applies only to ABA services. Your other selections are private pay only.','보험은 ABA 서비스에만 적용됩니다. 함께 선택하신 다른 서비스는 전액 본인 부담입니다.')
        : t('The selected services are available through private pay only.','선택하신 서비스는 전액 본인 부담으로만 이용하실 수 있습니다.');
      card.hidden=!aba || !insurance.checked;
      if(card.hidden){
        card.querySelector('input').value='';
        model.find(m=>m.f.key==='insurance').validate();
      }
      if(privatePay.checked) model.find(m=>m.f.key==='payment').validate();
    }
    services.addEventListener('change',syncPayment);
    payment.addEventListener('change',syncPayment);
    syncPayment();
  }
  function show(index, focus=true){
    page=index;
    const last = page === steps.length-1;
    Array.from($('#panels').children).forEach((n,i)=>n.hidden = i!==page);
    Array.from($('#steps').children).forEach((n,i)=>{
      n.classList.toggle('complete',i<page);
      n.firstChild.textContent = i<page?'✓':String(i+1);
      if(i===page)n.setAttribute('aria-current','step');else n.removeAttribute('aria-current');
      $('#meter').children[i].classList.toggle('active',i<=page);
    });
    $('.nav').hidden = false;
    back.hidden = !page;
    back.textContent = t('Back','이전');
    next.textContent = !last?t('Continue','다음'):!ready?t('Finish preview','미리보기 완료'):
      referral?t('Submit referral','의뢰서 제출하기'):hiring?t('Submit application','제출하기'):t('Submit & continue','제출 후 예약 단계로');
    status.textContent = '';
    if(focus){
      if(index < steps.length) $('#panels').children[page].querySelector('h2').focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }
  back.onclick=()=>{if(!busy && page)show(page-1);};
  async function send(data){
    const res=await fetch(ionRoutes[kind],{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
      headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(data),signal:AbortSignal.timeout(110000)});
    if (!res.ok) throw Error('Submission error');
    const receipt=await res.json();
    if (!receipt.ok || receipt.id!==requestId || receipt.action!==data.action) throw Error('Receipt missing');
    return receipt;
  }
  async function submit(){
    if(!requestId) requestId=crypto.randomUUID();
    // Distinguish new unavailable times from earlier available times in the same sheet.
    const answers=Object.fromEntries(model.map(({f,read})=>[f.key,f.responsePrefix ? f.responsePrefix+read() : read()]));
    const files=model.flatMap(m=>m.files ? m.files() : []);
    const base={id:requestId,kind};
    status.textContent=referral?t('Preparing your referral…','의뢰서를 준비하고 있어요…'):t('Preparing your application…','신청서를 준비하고 있어요…');
    const start = await send({...base,action:'start',answers});
    if(start.saved===true) return;
    if(typeof start.session !== 'string' || !start.session) throw Error('Missing session');
    const chunk=4*1024*1024;
    for(let i=0;i<files.length;i++){
      const file=files[i];
      for(let offset=0;offset<file.size;offset+=chunk){
        const progress=file.size>chunk?' ('+Math.floor(offset/file.size*100)+'%)':'';
        status.textContent=t('Uploading document '+(i+1)+' of '+files.length+progress+'…','서류 업로드 중 '+(i+1)+' / '+files.length+progress+'…');
        const data=await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result.split(',')[1]);
          reader.onerror=reject;
          reader.readAsDataURL(file.slice(offset,offset+chunk));
        });
        await send({...base,action:'upload',session:start.session,index:i,offset,data});
      }
    }
    status.textContent=referral?t('Saving your referral…','의뢰서를 저장하고 있어요…'):t('Saving your application…','신청서를 저장하고 있어요…');
    const receipt=await send({...base,action:'finish',session:start.session,answers});
    if(receipt.saved!==true) throw Error('No saved record');
  }
  function complete(){
    const officeVisit=kind==='consultation' && $('#field-format input:checked')?.value==='In-person (Office)';
    submitted = true;
    form.reset();
    $('#panels').replaceChildren();
    form.hidden = true;
    show(steps.length);
    const done=$('#done');
    done.hidden=false;
    const heading=add(done,'h2',!ready?t('Preview complete','미리보기 완료'):
      referral?t('Referral received','의뢰서가 접수되었습니다'):
      hiring?t('Thank you for applying!','지원해 주셔서 감사합니다!'):t('Choose your consultation time','상담 시간을 선택해 주세요'));
    heading.tabIndex=-1;
    heading.focus();
    if(!ready){
      add(done,'p',t('Nothing was submitted. Please use the existing form for a real application.', '제출된 내용이 없습니다. 실제 신청은 기존 양식을 이용해 주세요.'));
      link(done,t('Open current application','현재 신청서 열기'),source,'primary next-link');
    }else if(referral){
      add(done,'p',t('Thank you for referring your patient to i:ON Academy ABA. Our team will review the referral and contact the family about next steps.',
        'i:ON Academy ABA에 환자를 의뢰해 주셔서 감사합니다. 의뢰 내용을 검토한 후 보호자에게 연락드려 다음 절차를 안내하겠습니다.'));
      link(done,t('Back to i:ON','홈으로 돌아가기'),$('#exit').href,'primary next-link');
    }else if(hiring){
      add(done,'p',t('Our team reviews applications weekly. If your background is a match, we will reach out to schedule an interview.','매주 지원서를 검토하며, 직무와 적합한 경우 면접 일정을 위해 연락드립니다.'));
      add(done,'p','1220 W Trinity Mills Rd, Ste 264, Carrollton, TX 75006');
      link(done,'admin@ionaba.com','mailto:admin@ionaba.com');
    }else{
      add(done,'p',t('We received your form. Your appointment is not booked yet. Choose a time and confirm your booking in Google Calendar.',
        '신청서가 접수되었습니다. 아직 상담 예약은 완료되지 않았어요. 아래 버튼을 눌러 Google 캘린더에서 시간을 선택하고 예약을 확정해 주세요.'));
      const book=link(done,t('Book my free consultation','무료 상담 시간 예약하기'),'https://calendar.app.google/QuwQ9HrEHSUCFmd18','primary next-link');
      book.target='_blank';
      book.rel='noopener noreferrer';
      book.setAttribute('aria-describedby','calendar-help');
      add(done,'p',t('Google Calendar opens in a new tab. Use the same email address you entered on this form.',
        'Google 캘린더가 새 탭에서 열립니다. 신청서에 적은 이메일 주소로 예약해 주세요.'),'calendar-help').id='calendar-help';
      if(officeVisit){
        const visit=add(done,'p',t('You requested an office visit. Google Calendar automatically adds a Meet link. Please confirm your visit with i:ON at ',
          '방문 상담을 선택하셨어요. 예약 시 Google Meet 링크가 자동으로 추가되므로 방문 전에 i:ON에 장소를 확인해 주세요. '),'notice');
        link(visit,'214-296-2252','tel:+12142962252');
      }
      add(done,'p',t('BCBA assignment depends on caseload availability.','담당 BCBA는 현재 담당 사례 수에 따라 배정됩니다.'));
    }
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(busy || submitted) return;
    const visible=model.filter(m=>!m.container.hidden && !m.container.parentElement.hidden);
    const bad=visible.filter(m=>!m.validate());
    if(!bad.length && visible.some(m=>m.files)) {
      busy=true;
      back.disabled=next.disabled=true;
      $('#panels').inert=true;
      try {
        for(const m of visible.filter(m=>m.files)){
          try {
            for(const file of m.files()){
              const header=new Uint8Array(await file.slice(0,32).arrayBuffer());
              if(!ionFileSignature(file.name.split('.').pop().toLowerCase(),header)) throw Error();
            }
          } catch {
            m.validate('unreadable');
            bad.push(m);
          }
        }
      } finally {
        busy=false;
        back.disabled=next.disabled=false;
        $('#panels').inert=false;
      }
    }
    if(bad.length){
      const {container:box,f,read}=bad[0];
      const focus=(f.other && read().selected.includes('Other') && box.querySelector('input:not([type=checkbox])')) ||
        box.querySelector('input:not([hidden]), select, textarea');
      focus?.focus({preventScroll:true});
      box.scrollIntoView({block:'start'});
      return;
    }
    if(page<steps.length-1) return show(page+1);
    busy=true;
    back.disabled=next.disabled=true;
    $('#panels').inert=true;
    status.className='';
    try{
      if(ready) await submit();
      complete();
    }catch{
      status.className='problem';
      status.textContent=t('We could not confirm receipt. Keep this page open and try again. For help, call 214-296-2252. Please do not email medical records.', '접수 여부를 확인하지 못했습니다. 이 화면에서 다시 시도해 주세요. 도움이 필요하시면 214-296-2252로 전화해 주세요. 의료 기록은 이메일로 보내지 마세요.');
    }finally{
      busy=false;
      $('#panels').inert=false;
      back.disabled=next.disabled=false;
    }
  });
  window.addEventListener('beforeunload',e=>{if(busy && !submitted){e.preventDefault();e.returnValue='';}});
  show(0,false);
})();
