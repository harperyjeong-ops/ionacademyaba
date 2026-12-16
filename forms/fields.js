// The form UI and Apps Script use the same field identifiers, allowed answers and validation.
function ionSchema(kind, korean) {
  const t = (en, ko) => korean ? ko : en;
  const option = (value, ko, en) => ({value, title: t(en || value, ko)});
  const field = (key, label, type, options = {}) => ({key, label, type, required: true, ...options});
  const file = (key, label, required, maxMB, help = '', count = 1, accept = 'pdf,jpg,jpeg,png,heic,heif,doc,docx') =>
    field(key, label, 'file', {required, maxMB, help, count, accept});
  const step = (name, heading, intro, fields, emphasis) => ({name, heading, intro, fields, emphasis});
  const email = field('email', t('Email address', '이메일 주소'), 'email', {auto:'email', max:254});
  const phone = field('phone', t('Phone number', '전화번호'), 'tel', {auto:'tel', max:30, hint:'555-555-5555'});
  const consent = 'I have read and understood the information above and consent to communication via email and text messaging.';
  if (kind === 'referral') {
    const permission = 'The family is aware of and agrees to this referral to i:ON Academy ABA and expects our team to contact them.';
    return [
      step(t('Referring provider','의뢰 기관'), t('Who is making the referral?','어느 기관에서 의뢰하시나요?'),
        t('Use this form to refer a patient for ABA services. We’ll use your email if we have questions about the referral.',
          'ABA 서비스가 필요한 환자를 의뢰해 주세요. 의뢰 내용에 관해 확인할 사항이 있으면 아래 이메일로 연락드리겠습니다.'), [
          field('practice',t('Practice or organization name','병원 또는 기관명'),'text',{auto:'organization'}),
          field('professional',t('Referring professional’s name and credentials','의뢰 담당자 성함 및 자격'),'text',{required:false}),
          {...email,label:t('Referring provider’s email','의뢰 담당자 이메일')},
          field('fax',t('Office fax number','기관 팩스 번호'),'tel',{required:false,max:30}),
          field('npi',t('National Provider Identifier (NPI)','의료 서비스 제공자 식별번호 (NPI)'),'text',{required:false,max:20,numeric:true})
        ]),
      step(t('Patient and family','환자 및 보호자'), t('Patient and family information','환자 정보와 보호자 연락처'),
        t('Enter the contact details for the parent or guardian who expects to hear from our team.',
          '저희 팀의 연락을 받으실 부모님 또는 보호자의 연락처를 적어 주세요.'), [
          field('patient',t('Patient’s full name','환자 성명'),'text'),
          field('birth',t('Patient’s date of birth','환자 생년월일'),'date'),
          field('diagnosis',t('Diagnosis and code, if known','진단명 및 진단 코드'),'textarea',{required:false,max:2000,
            help:t('If the family plans to use insurance for ABA, include the autism diagnosis if available.',
              'ABA 서비스에 보험을 이용할 예정이고 자폐 스펙트럼 진단을 받았다면 진단명을 적어 주세요.')}),
          field('parent',t('Parent or guardian name(s)','부모님 또는 보호자 성함'),'text'),
          {...phone,label:t('Parent or guardian phone number','보호자 전화번호'),auto:'off'},
          {...email,key:'parentEmail',label:t('Parent or guardian email','보호자 이메일'),auto:'off'}
        ]),
      step(t('Referral and consent','의뢰 사유 및 동의'), t('Reason for referral','의뢰 사유'),
        t('Describe the reason for the referral or attach a referral document below.',
          '의뢰 사유를 직접 작성하시거나 의뢰서를 첨부해 주세요.'), [
          field('reason',t('What should our team know?','저희 팀이 알아두어야 할 내용을 적어 주세요.'),'textarea',{
            required:false,max:6000,
            help:t('You can share the patient’s strengths, preferences, communication needs, and any medical or safety considerations.',
              '환자의 강점, 선호하는 활동, 의사소통에 필요한 지원, 건강이나 안전과 관련된 유의 사항 등을 알려주세요.')}),
          file('referralDocument',t('Referral document','의뢰서'),false,10),
          file('additionalDocument',t('Additional document','추가 서류'),false,10),
          field('familyConsent',t('Family consent','가족 동의 확인'),'check',{choices:[
            option(permission,'환자 가족은 i:ON Academy ABA에 의뢰하는 것에 동의했으며, 저희 팀에서 연락드릴 예정임을 알고 있습니다.')]})
        ])
    ];
  }
  if (kind === 'consultation') {
    const settings = ['General Ed','Resource Room','Self-Contained','Home School','Adult – Not enrolled in school'];
    const diagnoses = ['ASD Level 1','ASD Level 2','ASD Level 3','ADHD','Down Syndrom'];
    return [
      step(t('Consultation','상담 신청'), t('How can we help?', '어떤 도움이 필요하신가요?'),
        t('To request a free 30-minute consultation, please have your child’s initial and most recent diagnostic reports and a parent or guardian’s photo ID ready.', '무료 30분 상담을 신청하려면 자녀의 최초 진단 보고서와 가장 최근 진단 보고서, 부모님 또는 보호자 한 분의 신분증을 준비해 주세요.'), [
          email,
          field('services', t('Which services are you interested in?', '어떤 서비스에 관심이 있으신가요?'), 'check', {
            help:t('Select all that apply.', '해당하는 항목을 모두 선택해 주세요.'), choices:[
              {...option('Focus Lab','Focus Lab'),detail:t('ADHD only · Private pay only','ADHD 전용 · 전액 본인 부담')},
              {...option('Down Syndrome Support','다운증후군 지원'),detail:t('Private pay only','전액 본인 부담')},
              {...option('ABA Services','ABA 서비스'),detail:t('Insurance or private pay','보험 또는 본인 부담')}
            ]}),
          field('format', t('What format do you prefer for the free consultation?', '어떤 상담 방식을 원하시나요?'), 'radio', {choices:[
            option('Online (Zoom, Google Meet, etc)','온라인 (Zoom, Google Meet 등)'),option('In-person (Office)','클리닉 방문'),option('No preference','무관')]}),
          field('language',t('What language do you prefer for the consultation?', '어떤 언어로 상담받기를 원하시나요?'), 'radio', {choices:[
            option('한국어','한국어'),option('English','영어'),option('No Preference','무관')]})
        ]),
      step(t('Family','가족 정보'), t('About your family','보호자와 자녀 정보'),
        t('Your answers help our team prepare for your child’s needs.', '보내주신 내용을 바탕으로 자녀에게 맞는 상담을 준비합니다.'), [
          field('parent',t('Parent or guardian name','부모님 또는 보호자 성함'),'text',{auto:'name'}),
          field('birth', t('Child’s date of birth','자녀 생년월일'), 'date'), phone,
          field('address',t('Address (street, city, ZIP code)','주소 (도로명, 도시, 우편번호)'), 'text',{auto:'street-address'}),
          field('education',t('Child’s diagnosis & educational setting','자녀의 진단 및 교육 환경'),'grid',{required:false,
            help:t('Choose one diagnosis for each setting that applies. Leave the other rows blank.', '해당하는 교육 환경에 진단을 하나씩 선택해 주세요. 해당하지 않는 항목은 비워 두세요.'),
            rows:settings.map((s,i)=>option(s,['일반 학급','리소스 룸','특수 학급','홈스쿨','성인 · 학교에 다니지 않음'][i])),
            choices:diagnoses.map((s,i)=>option(s,['자폐 스펙트럼 1단계','자폐 스펙트럼 2단계','자폐 스펙트럼 3단계','ADHD','다운증후군'][i],i===4?'Down syndrome':s))})
        ]),
      step(t('Documents','서류'), t('Reports & payment','진단 보고서와 결제 방식'),
        t('Upload both diagnostic reports and a parent or guardian’s photo ID.', '진단 보고서 두 부와 부모님 또는 보호자 한 분의 신분증을 첨부해 주세요.'), [
          file('recent',t('Most recent diagnostic report','최근 진단 보고서'),true,10),
          file('initial',t('Initial diagnostic report','최초 진단 보고서'),true,10),
          field('payment',t('Payment method','결제 방식'),'radio',{choices:[
            option('Private Insurance *Autism Diagnosis is required','민간 보험 (자폐 진단 필요)','Private insurance (autism diagnosis required)'),option('Self-pay','본인 부담','Private pay')]}),
          file('insurance', t('Insurance card, front and back','보험카드 앞뒷면'),false,10,
            t('We have completed our provider enrollment with insurance companies and are currently awaiting final confirmation. At this time, we accept Blue Cross Blue Shield and Aetna. All other insurance plans are considered out-of-network, and private pay options are also available. If you would like us to verify your insurance coverage, please upload clear images of the front and back of your insurance card.',
              '보험사 등록 절차를 마치고 최종 확인을 기다리고 있습니다. 현재 Blue Cross Blue Shield와 Aetna를 받으며, 그 외 보험은 네트워크 외로 처리됩니다. 본인 부담도 가능합니다. 보험 혜택 확인을 원하시면 보험카드 앞뒷면 사진을 선명하게 첨부해 주세요.'),5),
          file('guardianId', t('Parent or guardian photo ID','부모님 또는 보호자 신분증'),true,10,
            t('Cover the ID number and barcode, then upload a photo or PDF of the front of the ID.',
              '신분증 번호와 바코드를 가린 뒤 앞면 사진이나 PDF를 올려 주세요.'),1,'pdf,jpg,jpeg,png,heic,heif')
        ]),
      step(t('Consent','동의 및 확인'),t('Before you book','상담 예약 전 확인'),
        t('After you submit, choose a time on the booking calendar. Your appointment is only scheduled once you finish that step.', '제출한 후 예약 달력에서 상담 시간을 선택해야 예약이 완료됩니다.'), [
          field('notes',t('Additional information you would like to share','추가로 알려주실 내용'),'textarea',{required:false,max:4500,help:t('Questions, information about your child or specific concerns.','질문이나 자녀에 관한 정보, 고민 등을 적어 주세요.')}),
          field('consent',t('Electronic communication consent','전자 통신 동의'),'check',{choices:[option(consent,'위 내용을 읽고 이해했으며 이메일과 문자메시지를 통한 연락에 동의합니다.')], paragraphs:[
            t('Notice and Consent Regarding Confidentiality Risks','개인정보 노출 위험에 대한 안내 및 동의'),
            t('Information related to ABA services includes sensitive Protected Health Information (PHI) protected under HIPAA (Health Insurance Portability and Accountability Act). This consent clearly informs parents of the inherent risks of electronic communication:', 'ABA 서비스 관련 정보에는 미국 건강보험 양도 및 책임법(HIPAA)에 따라 보호되는 민감한 건강정보(PHI)가 포함됩니다. 전자 통신에는 다음과 같은 위험이 있습니다.'),
            t('Acknowledgment of Confidentiality Risks: Parents acknowledge and agree that electronic communication methods, such as email and text messaging, carry inherent risks of accidental disclosure of confidential information regarding their child.', '부모님은 이메일과 문자메시지를 통한 의사소통에서 자녀의 비밀 정보가 의도치 않게 노출될 위험이 있음을 이해하고 이에 동의합니다.'),
            t('Internal Sharing: It clarifies that emails may be forwarded internally, ensuring parents understand that center staff may share information for treatment-related purposes.', '치료와 관련된 목적으로 센터 직원들이 정보를 공유하고 이메일을 내부 전달할 수 있습니다.'),
            t("Official Recordkeeping and Reliability — This process ensures that electronic communications are managed as part of the child's formal records, rather than informal dialogue:", '전자 통신 내용은 자녀의 공식 기록으로 관리됩니다.'),
            t("Inclusion in Official Records: Sent and received emails and text messages may be printed and included as part of the child's official treatment records.", '주고받은 이메일과 문자메시지는 인쇄되어 자녀의 공식 치료 기록에 포함될 수 있습니다.'),
            t('Responsibility for Updated Information: Parents agree to provide updated email addresses to the center as soon as possible and confirm receipt after reading communications, ensuring accuracy and reliability in treatment-related updates.', '부모님은 이메일 주소가 바뀌면 가능한 한 빨리 센터에 알리고, 연락 내용을 읽은 후 수신 확인을 해주시기로 동의합니다.')
          ]}),
          field('booking',t('Booking your consultation','상담 예약 안내'),'ack',{
            max:1,statement:t('I understand that I need to book a time on the next screen after submitting this form.',
              '신청서 제출 후 다음 화면에서 상담 시간을 직접 예약해야 한다는 점을 확인했습니다.')})
        ])
    ];
  }
  if (kind !== 'hiring') throw Error('Unknown form');
  const yesNo = [option('Yes','예'),option('No','아니요')];
  const document = (id,label,ko,help,required=false) => file(id,t(label,ko),required,10,help,1,'pdf,doc,docx');
  const transcript = t('Name your file LastName_FirstName_Transcript. Unofficial transcripts are accepted at this stage.','파일명은 LastName_FirstName_Transcript로 해주세요. 지원 단계에서는 비공식 성적표도 가능합니다.');
  return [
    step(t('Position','지원 분야'),t('Where would you like to start?','어떤 직무에 지원하시나요?'),
      t('Tell us about the role you’re looking for and when you can join our team in Carrollton.', '캐럴턴에서 함께하고 싶은 직무와 근무 시작 가능일을 알려주세요.'),[
        field('role',t('Position you are applying for','지원 직무'),'radio',{choices:[
          option('Behavior Technician (BT)','행동치료사 (BT)'),option('Registered Behavior Technician (RBT)','등록 행동치료사 (RBT)'),
          option('RBT with Fieldwork Track (Student Analyst)','RBT 현장실습 과정 (Student Analyst)'),option('Board Certified Assistant Behavior Analyst (BCaBA)','인증 보조 행동분석가 (BCaBA)')]}),
        field('type',t('Employment type','근무 형태'),'radio',{choices:[option('Full-time','풀타임')]}),
        field('start',t('Earliest date you could start','근무 시작 가능일'),'date')
      ]),
    step(t('Availability','근무 일정'),t('Work availability','근무 가능 시간'),
      t('We’re open Monday through Friday from 9 a.m. to 7 p.m. and Saturday from 9 a.m. to noon.', '운영 시간은 월요일부터 금요일까지 오전 9시~오후 7시, 토요일은 오전 9시~낮 12시입니다.'),[
        field('availability',t('Please note any days or times when you’re unavailable to work.','근무할 수 없는 요일이나 시간대를 적어 주세요.'),'textarea',{
          max:1200,responsePrefix:t('Unavailable — ','근무 불가 — '),
          help:t('If you’re available during all operating hours, write “None.”','운영 시간 중 언제든 근무할 수 있다면 “없음”이라고 적어 주세요.')})
      ],t('Your availability will affect our hiring decision.','근무 가능 시간은 채용 결정에 반영됩니다.')),
    step(t('Contact','연락처'),t('How can we reach you?','연락처를 알려주세요'),
      t('We use your location to plan potential in-home assignments.', '가정 방문 서비스 배정 시 거주 지역을 참고합니다.'),[
        field('first', t('Legal first name','법적 이름 (First name)'), 'text',{auto:'given-name'}),field('last',t('Legal last name','법적 성 (Last name)'),'text',{auto:'family-name'}),
        field('preferred',t('Preferred name','사용하시는 이름'),'text',{required:false}),
        email,{...phone,label:t('Mobile phone number','휴대전화 번호')},
        field('street',t('Street name of residence','거주지 도로명'),'text',{required:false}),
        field('city',t('City of residence','거주 도시'),'text',{auto:'address-level2'}),field('zip',t('ZIP code','우편번호'),'text',{auto:'postal-code',max:10})
      ]),
    step(t('Experience','경험'),t('A little about you','지원자 소개'),
      t('We’d like to hear about your experience with children and what you enjoy outside of work.', '아이들과 함께한 경험과 일상에서 즐기는 활동에 대해 들려주세요.'),[
        field('license',t('Do you hold a valid driver’s license?','유효한 운전면허증이 있으신가요?'),'radio',{choices:[option('Yes','예'),option('No','아니요')]}),
        field('ages',t('Which age groups have you worked with in any childcare setting?', '돌봄 경험이 있는 연령대를 모두 선택해 주세요.'),'check',{choices:[
          option('Ages 2–5','2–5세'),option('Ages 6-9','6–9세'),option('Ages 10-12','10–12세'),option('Ages 13–17','13–17세'),option('Ages 18–21','18–21세'),option('No prior experience','경험 없음')],exclusiveLast:true}),
        field('languages',t('Which languages do you speak conversationally or better?', '일상 대화 이상으로 구사할 수 있는 언어를 모두 선택해 주세요.'),'check',{choices:[option('English','영어'),option('Korean','한국어'),option('Spanish','스페인어'),option('Other','기타')],other:true}),
        field('joy',t('What brings you joy outside of work?','일 외에 무엇을 할 때 즐거우신가요?'),'textarea',{max:4000,help:t('Tell us about something that makes you smile or how you like to recharge.','웃음을 주는 일이나 재충전하는 방법을 알려주세요.')})
      ]),
    step(t('Documents','서류'),t('Your documents','지원 서류'),
      t('Please include your résumé and any degree transcripts you hold. If you have trouble uploading, contact welcome@ionaba.com.', '이력서와 소지한 학위별 성적표를 첨부해 주세요. 업로드가 어려우시면 welcome@ionaba.com으로 문의해 주세요.'),[
        file('auto',t('Proof of vehicle insurance','자동차 보험 가입 증빙'),true,100),
        document('resume','Résumé / CV','이력서',t('Upload your résumé as LastName_FirstName_Resume.','이력서 파일명을 LastName_FirstName_Resume으로 지정해 업로드해 주세요.'),true),
        document('associate','Associate degree transcript','전문학사 성적표',transcript),
        document('bachelor','Bachelor’s / undergraduate degree transcript','학사 성적표',transcript),
        document('master','Master’s degree transcript','석사 성적표',transcript+' '+t('Required for BCBA and fieldwork-track applicants. For BCBA fieldwork, include ABA coursework (VCS).','BCBA 및 현장실습 과정 지원자는 필수입니다. BCBA 현장실습 지원자는 ABA 이수 과목(VCS)이 표시되어야 합니다.')),
        file('certs',t('Certifications (RBT, BCaBA)','자격증 (RBT, BCaBA)'),false,100,t('Name your file LastName_FirstName_Certificate.','파일명은 LastName_FirstName_Certificate로 해주세요.'))
      ]),
    step(t('Signature','확인 및 서명'),t('Authorization & signature','지원 자격 확인 및 서명'),
      t('Please review these questions before signing your application.', '서명하기 전에 다음 질문을 확인해 주세요.'),[
        field('adult',t('Are you 18 years of age or older?','만 18세 이상입니까?'),'radio',{choices:yesNo}),
        field('eligible',t('Are you legally authorized to work in the United States?','미국에서 합법적으로 근무할 자격이 있습니까?'),'radio',{choices:yesNo}),
        field('visa',t('Will you now or in the future require sponsorship for employment visa status?','현재 또는 추후 취업 비자 스폰서십이 필요합니까?'),'radio',{choices:yesNo}),
        field('background',t('Are you willing to complete a criminal background check as a condition of employment?','채용 조건으로 범죄 이력 조회를 받는 데 동의합니까?'),'radio',{choices:yesNo}),
        field('physical',t('Are you able to perform the physical requirements of this role?','이 직무에서 요구되는 신체 활동을 수행하실 수 있나요?'),'radio',{choices:[yesNo[0], option('With accommodation','편의 제공 시 가능'), yesNo[1]],
          help:t('These include sitting on the floor, kneeling, standing for extended periods, lifting up to 40 lbs, and responding quickly to a child’s movement. Reasonable accommodations are available. Select “With accommodation” and we will discuss privately.', '바닥에 앉기, 무릎 꿇기, 오래 서 있기, 최대 40파운드 들기, 아동의 움직임에 신속히 대응하기를 포함합니다. 합리적인 편의 제공이 필요하면 “편의 제공 시 가능”을 선택해 주세요. 개별적으로 상의하겠습니다.')}),
        field('references',t('Your Biggest Fans (Professionally, of Course!)','업무상 추천인 두 분'),'textarea',{required:false,max:3500,
          help:t('For two people who have worked with you, include their name, title, relationship, phone number and email.', '함께 일한 두 분의 이름, 직책, 관계, 전화번호와 이메일을 적어 주세요.')}),
        field('signature',t('Type your full legal name as an electronic signature','전자서명으로 법적 성명 전체를 입력해 주세요.'),'text',{paragraphs:[
          t('Applicant Certification','지원자 확인'),
          t('By typing my name below, I certify that the information in this application is true and complete to the best of my knowledge. I understand that any false statement or omission may disqualify me from consideration or result in dismissal if discovered after employment. I authorize i:ON Academy ABA to verify the information provided, including contacting my listed references and prior employers.', '아래에 성명을 입력함으로써, 제가 아는 한 이 지원서에 작성한 내용이 사실이며 누락이 없음을 확인합니다. 허위 기재나 누락이 있을 경우 채용 대상에서 제외되거나 채용 후 발견 시 해고될 수 있음을 이해합니다. i:ON Academy ABA가 명시된 추천인 및 이전 고용주에게 연락하는 등 제공한 정보를 확인하는 것을 허용합니다.')
        ]}),
        field('signed',t('Date','서명일'),'date',{required:false})
      ])
  ];
}
