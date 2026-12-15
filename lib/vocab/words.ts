/**
 * 토익 빈출 단어장. TOEIC MATE가 새로 작성한 예문입니다 (시중 교재·기출 문장 복제 금지).
 * id는 학습 기록의 키이므로 한 번 정하면 바꾸지 않습니다. 단어를 빼거나 철자를 고쳐도 id는 그대로 둡니다.
 */

export type PartOfSpeech = "noun" | "verb" | "adj" | "adv";

export const POS_LABEL: Record<PartOfSpeech, string> = {
  noun: "명사",
  verb: "동사",
  adj: "형용사",
  adv: "부사",
};

export type Word = {
  id: string;
  /** 하루 학습 묶음 (Day 1, Day 2 …) */
  day: number;
  word: string;
  pos: PartOfSpeech;
  meaning: string;
  example: string;
  exampleKo: string;
  /** 자주 쓰는 연어. "표현 (뜻)" 형식 */
  collocations: string[];
};

export const DAY_THEMES: Record<number, string> = {
  1: "사무·일반 업무",
  2: "채용·인사",
  3: "마케팅·영업·고객",
  4: "재무·계약·생산",
  5: "출장·행사·시설",
};

export const WORDS: Word[] = [
  {
    id: "v-allocate",
    day: 1,
    word: "allocate",
    pos: "verb",
    meaning: "할당하다, 배분하다",
    example:
      "The director allocated additional staff to the customer support team during the holiday season.",
    exampleKo: "부장은 연휴 기간에 고객 지원팀에 직원을 추가로 배정했다.",
    collocations: [
      "allocate funds (자금을 배분하다)",
      "allocate A to B (A를 B에 할당하다)",
    ],
  },
  {
    id: "v-implement",
    day: 1,
    word: "implement",
    pos: "verb",
    meaning: "시행하다, 실행하다",
    example:
      "The company will implement a new filing system to reduce paperwork by next quarter.",
    exampleKo:
      "회사는 다음 분기까지 서류 작업을 줄이기 위해 새 문서 정리 체계를 시행할 것이다.",
    collocations: [
      "implement a policy (정책을 시행하다)",
      "implement changes (변경 사항을 적용하다)",
    ],
  },
  {
    id: "v-submit",
    day: 1,
    word: "submit",
    pos: "verb",
    meaning: "제출하다",
    example:
      "Please submit your travel expense forms to the accounting office by Friday afternoon.",
    exampleKo: "출장비 양식을 금요일 오후까지 회계팀에 제출해 주세요.",
    collocations: [
      "submit A to B (A를 B에 제출하다)",
      "submit a proposal (제안서를 제출하다)",
    ],
  },
  {
    id: "v-deadline",
    day: 1,
    word: "deadline",
    pos: "noun",
    meaning: "마감일, 기한",
    example:
      "Ms. Park asked for a one-week extension because the original deadline was too tight.",
    exampleKo: "원래 마감일이 너무 빠듯해서 박 씨는 일주일 연장을 요청했다.",
    collocations: [
      "meet a deadline (마감을 지키다)",
      "extend a deadline (마감을 연장하다)",
    ],
  },
  {
    id: "v-approve",
    day: 1,
    word: "approve",
    pos: "verb",
    meaning: "승인하다",
    example:
      "The budget committee approved the request for new laptops after a brief discussion.",
    exampleKo: "예산 위원회는 짧은 논의 끝에 새 노트북 구매 요청을 승인했다.",
    collocations: [
      "approve a request (요청을 승인하다)",
      "approve of (~에 찬성하다)",
    ],
  },
  {
    id: "v-attend",
    day: 1,
    word: "attend",
    pos: "verb",
    meaning: "참석하다",
    example:
      "All department managers are expected to attend the safety briefing on Tuesday morning.",
    exampleKo: "모든 부서장은 화요일 아침 안전 설명회에 참석해야 한다.",
    collocations: [
      "attend a meeting (회의에 참석하다, 전치사 없이)",
      "attend to (~을 처리하다)",
    ],
  },
  {
    id: "v-confidential",
    day: 1,
    word: "confidential",
    pos: "adj",
    meaning: "기밀의, 비밀의",
    example:
      "Employee salary information is confidential and must not be shared outside the HR team.",
    exampleKo: "직원 급여 정보는 기밀이므로 인사팀 밖으로 공유하면 안 된다.",
    collocations: [
      "confidential documents (기밀 문서)",
      "strictly confidential (극비의)",
    ],
  },
  {
    id: "v-colleague",
    day: 1,
    word: "colleague",
    pos: "noun",
    meaning: "동료",
    example:
      "Mr. Tanaka thanked his colleagues for covering his shifts while he was on leave.",
    exampleKo:
      "다나카 씨는 휴가 동안 근무를 대신해 준 동료들에게 감사를 전했다.",
    collocations: [
      "a former colleague (예전 동료)",
      "colleagues in other departments (다른 부서 동료들)",
    ],
  },
  {
    id: "v-assign",
    day: 1,
    word: "assign",
    pos: "verb",
    meaning: "배정하다, 맡기다",
    example:
      "Each new project will be assigned to a team leader with relevant experience.",
    exampleKo: "새 프로젝트는 각각 관련 경험이 있는 팀장에게 배정된다.",
    collocations: [
      "assign A to B (A를 B에게 맡기다)",
      "be assigned to (~에 배정되다)",
    ],
  },
  {
    id: "v-supervise",
    day: 1,
    word: "supervise",
    pos: "verb",
    meaning: "감독하다, 관리하다",
    example:
      "Ms. Lopez supervises a team of twelve technicians at the downtown branch.",
    exampleKo:
      "로페즈 씨는 시내 지점에서 기술자 12명으로 이루어진 팀을 감독한다.",
    collocations: ["supervise staff (직원을 관리하다)", "supervisor (관리자)"],
  },
  {
    id: "v-respond",
    day: 1,
    word: "respond",
    pos: "verb",
    meaning: "응답하다, 대응하다",
    example:
      "Our representatives try to respond to every customer inquiry within one business day.",
    exampleKo:
      "저희 상담원은 모든 고객 문의에 영업일 기준 하루 안에 답하려고 노력합니다.",
    collocations: ["respond to (~에 응답하다)", "response (응답, 명사)"],
  },
  {
    id: "v-inquiry",
    day: 1,
    word: "inquiry",
    pos: "noun",
    meaning: "문의",
    example:
      "For inquiries about bulk orders, please contact our sales department directly.",
    exampleKo: "대량 주문 문의는 영업부로 직접 연락해 주세요.",
    collocations: [
      "make an inquiry (문의하다)",
      "in response to your inquiry (문의에 대한 답변으로)",
    ],
  },
  {
    id: "v-promptly",
    day: 1,
    word: "promptly",
    pos: "adv",
    meaning: "즉시, 정각에",
    example:
      "The workshop will begin promptly at 9 A.M., so please arrive a few minutes early.",
    exampleKo: "워크숍은 오전 9시 정각에 시작하니 몇 분 일찍 와 주세요.",
    collocations: [
      "respond promptly (신속히 응답하다)",
      "promptly at + 시각 (~시 정각에)",
    ],
  },
  {
    id: "v-reschedule",
    day: 1,
    word: "reschedule",
    pos: "verb",
    meaning: "일정을 변경하다",
    example:
      "The client meeting has been rescheduled for next Wednesday due to a flight delay.",
    exampleKo: "항공편 지연으로 고객 회의가 다음 주 수요일로 변경되었다.",
    collocations: [
      "reschedule A for + 날짜 (A를 ~로 다시 잡다)",
      "reschedule an appointment (약속을 다시 잡다)",
    ],
  },
  {
    id: "v-agenda",
    day: 1,
    word: "agenda",
    pos: "noun",
    meaning: "안건, 의제",
    example:
      "Please review the agenda before the meeting so that we can finish on time.",
    exampleKo: "제시간에 끝낼 수 있도록 회의 전에 안건을 검토해 주세요.",
    collocations: [
      "on the agenda (안건에 올라 있는)",
      "set the agenda (의제를 정하다)",
    ],
  },
  {
    id: "v-reminder",
    day: 1,
    word: "reminder",
    pos: "noun",
    meaning: "알림, 상기시키는 것",
    example:
      "This is a reminder that the office will be closed on Monday for maintenance work.",
    exampleKo:
      "정비 작업으로 월요일에 사무실이 문을 닫는다는 점을 다시 알려 드립니다.",
    collocations: [
      "send a reminder (알림을 보내다)",
      "a friendly reminder (다시 한번 알려 드림)",
    ],
  },
  {
    id: "v-efficient",
    day: 1,
    word: "efficient",
    pos: "adj",
    meaning: "효율적인",
    example:
      "The new scheduling software has made our weekly planning much more efficient.",
    exampleKo:
      "새 일정 관리 프로그램 덕분에 주간 계획 세우기가 훨씬 효율적이 되었다.",
    collocations: [
      "energy-efficient (에너지 효율이 높은)",
      "efficiently (효율적으로, 부사)",
    ],
  },
  {
    id: "v-temporarily",
    day: 1,
    word: "temporarily",
    pos: "adv",
    meaning: "일시적으로, 임시로",
    example:
      "The north entrance will be temporarily closed while the lobby is being repainted.",
    exampleKo: "로비를 다시 칠하는 동안 북쪽 출입구가 일시적으로 폐쇄된다.",
    collocations: [
      "temporarily unavailable (일시적으로 이용할 수 없는)",
      "temporary (임시의, 형용사)",
    ],
  },
  {
    id: "v-notify",
    day: 1,
    word: "notify",
    pos: "verb",
    meaning: "통지하다, 알리다",
    example:
      "Staff will be notified by e-mail once the system upgrade has been completed.",
    exampleKo: "시스템 업그레이드가 끝나면 직원들에게 이메일로 알릴 것이다.",
    collocations: [
      "notify A of B (A에게 B를 알리다)",
      "notify A that (A에게 ~라고 알리다)",
    ],
  },
  {
    id: "v-accessible",
    day: 1,
    word: "accessible",
    pos: "adj",
    meaning: "접근할 수 있는, 이용할 수 있는",
    example:
      "The updated manual is accessible to all employees through the company intranet.",
    exampleKo: "개정된 설명서는 사내 인트라넷에서 모든 직원이 볼 수 있다.",
    collocations: [
      "accessible to (~가 이용할 수 있는)",
      "easily accessible (쉽게 이용할 수 있는)",
    ],
  },
  {
    id: "v-applicant",
    day: 2,
    word: "applicant",
    pos: "noun",
    meaning: "지원자",
    example:
      "Applicants must have at least three years of experience in project management.",
    exampleKo: "지원자는 프로젝트 관리 경력이 최소 3년 있어야 한다.",
    collocations: ["job applicant (구직자)", "successful applicant (합격자)"],
  },
  {
    id: "v-qualified",
    day: 2,
    word: "qualified",
    pos: "adj",
    meaning: "자격을 갖춘, 적격의",
    example:
      "We are looking for a qualified accountant to join our growing finance team.",
    exampleKo: "성장하는 재무팀에 합류할 자격을 갖춘 회계사를 찾고 있습니다.",
    collocations: [
      "be qualified for (~에 적격이다)",
      "highly qualified (매우 유능한)",
    ],
  },
  {
    id: "v-candidate",
    day: 2,
    word: "candidate",
    pos: "noun",
    meaning: "후보자, 지원자",
    example:
      "The hiring panel will interview the final two candidates next Thursday.",
    exampleKo: "채용 위원단은 다음 주 목요일에 최종 후보 두 명을 면접한다.",
    collocations: [
      "a strong candidate (유력한 후보)",
      "candidate for (~의 후보)",
    ],
  },
  {
    id: "v-recruit",
    day: 2,
    word: "recruit",
    pos: "verb",
    meaning: "모집하다, 채용하다",
    example:
      "The hotel plans to recruit twenty seasonal workers before the summer begins.",
    exampleKo:
      "호텔은 여름이 시작되기 전에 계절 근로자 20명을 채용할 계획이다.",
    collocations: [
      "recruit staff (직원을 채용하다)",
      "recruitment (채용, 명사)",
    ],
  },
  {
    id: "v-resume",
    day: 2,
    word: "resume",
    pos: "noun",
    meaning: "이력서",
    example:
      "Please send your resume and a brief cover letter to the address below.",
    exampleKo: "이력서와 짧은 자기소개서를 아래 주소로 보내 주세요.",
    collocations: [
      "send a resume (이력서를 보내다)",
      "attach a resume (이력서를 첨부하다)",
    ],
  },
  {
    id: "v-reference",
    day: 2,
    word: "reference",
    pos: "noun",
    meaning: "추천서, 참고",
    example:
      "Candidates should provide two professional references from previous employers.",
    exampleKo: "지원자는 이전 고용주의 추천서 두 부를 제출해야 한다.",
    collocations: [
      "letter of reference (추천서)",
      "for future reference (나중에 참고하도록)",
    ],
  },
  {
    id: "v-promote",
    day: 2,
    word: "promote",
    pos: "verb",
    meaning: "승진시키다, 홍보하다",
    example:
      "Mr. Choi was promoted to regional manager after five years with the firm.",
    exampleKo: "최 씨는 회사에서 5년 근무한 뒤 지역 관리자로 승진했다.",
    collocations: [
      "be promoted to (~로 승진하다)",
      "promote a product (제품을 홍보하다)",
    ],
  },
  {
    id: "v-retire",
    day: 2,
    word: "retire",
    pos: "verb",
    meaning: "은퇴하다",
    example:
      "After thirty years of service, Ms. Evans will retire at the end of this month.",
    exampleKo: "30년 근무를 마치고 에번스 씨는 이달 말 은퇴한다.",
    collocations: ["retire from (~에서 은퇴하다)", "retirement (은퇴, 명사)"],
  },
  {
    id: "v-evaluate",
    day: 2,
    word: "evaluate",
    pos: "verb",
    meaning: "평가하다",
    example: "Team leaders evaluate each employee's performance twice a year.",
    exampleKo: "팀장은 1년에 두 번 직원 각자의 성과를 평가한다.",
    collocations: [
      "evaluate performance (성과를 평가하다)",
      "evaluation (평가, 명사)",
    ],
  },
  {
    id: "v-performance",
    day: 2,
    word: "performance",
    pos: "noun",
    meaning: "성과, 실적, 공연",
    example:
      "Bonuses are based on individual performance as well as overall company results.",
    exampleKo: "상여금은 회사 전체 실적뿐 아니라 개인 성과에 따라 정해진다.",
    collocations: [
      "performance review (인사 고과)",
      "job performance (업무 성과)",
    ],
  },
  {
    id: "v-benefit",
    day: 2,
    word: "benefit",
    pos: "noun",
    meaning: "혜택, 복리후생",
    example:
      "Full-time employees receive health insurance and other benefits after their first month.",
    exampleKo:
      "정규직 직원은 첫 달이 지나면 건강 보험과 기타 복리후생을 받는다.",
    collocations: [
      "benefits package (복리후생 제도)",
      "benefit from (~에서 이익을 얻다, 동사)",
    ],
  },
  {
    id: "v-orientation",
    day: 2,
    word: "orientation",
    pos: "noun",
    meaning: "오리엔테이션, 예비 교육",
    example:
      "New hires must attend a two-day orientation before starting their regular duties.",
    exampleKo:
      "신입 직원은 정규 업무를 시작하기 전에 이틀간의 오리엔테이션에 참석해야 한다.",
    collocations: [
      "orientation session (오리엔테이션 시간)",
      "new employee orientation (신입 사원 교육)",
    ],
  },
  {
    id: "v-experienced",
    day: 2,
    word: "experienced",
    pos: "adj",
    meaning: "경험 많은, 능숙한",
    example:
      "An experienced technician will visit your office to install the equipment.",
    exampleKo: "숙련된 기술자가 사무실을 방문해 장비를 설치할 것이다.",
    collocations: [
      "experienced in (~에 경험이 많은)",
      "highly experienced (경험이 매우 풍부한)",
    ],
  },
  {
    id: "v-responsibility",
    day: 2,
    word: "responsibility",
    pos: "noun",
    meaning: "책임, 맡은 업무",
    example:
      "Her main responsibilities include training new staff and managing supply orders.",
    exampleKo: "그녀의 주요 업무는 신입 교육과 비품 주문 관리이다.",
    collocations: [
      "take responsibility for (~을 책임지다)",
      "responsible for (~을 책임지는, 형용사)",
    ],
  },
  {
    id: "v-resign",
    day: 2,
    word: "resign",
    pos: "verb",
    meaning: "사임하다, 사직하다",
    example:
      "The marketing director resigned last week to start her own consulting business.",
    exampleKo:
      "마케팅 이사는 자신의 컨설팅 회사를 차리기 위해 지난주 사임했다.",
    collocations: ["resign from (~에서 사임하다)", "resignation (사직, 명사)"],
  },
  {
    id: "v-transfer",
    day: 2,
    word: "transfer",
    pos: "noun",
    meaning: "전근, 이동",
    example:
      "Mr. Ahmed requested a transfer to the Singapore office to be closer to his family.",
    exampleKo:
      "아메드 씨는 가족과 가까이 지내려고 싱가포르 지사로 전근을 신청했다.",
    collocations: [
      "request a transfer (전근을 신청하다)",
      "be transferred to (~로 전근 가다, 동사)",
    ],
  },
  {
    id: "v-dedicated",
    day: 2,
    word: "dedicated",
    pos: "adj",
    meaning: "헌신적인, 전용의",
    example:
      "The award recognizes employees who are dedicated to improving customer service.",
    exampleKo: "이 상은 고객 서비스 개선에 헌신하는 직원에게 주어진다.",
    collocations: [
      "be dedicated to -ing (~에 전념하다)",
      "a dedicated line (전용 회선)",
    ],
  },
  {
    id: "v-workload",
    day: 2,
    word: "workload",
    pos: "noun",
    meaning: "업무량",
    example:
      "Two part-time assistants were hired to help reduce the team's heavy workload.",
    exampleKo:
      "팀의 과중한 업무량을 줄이려고 시간제 보조 직원 두 명을 고용했다.",
    collocations: [
      "heavy workload (과중한 업무량)",
      "manage a workload (업무량을 관리하다)",
    ],
  },
  {
    id: "v-personnel",
    day: 2,
    word: "personnel",
    pos: "noun",
    meaning: "인원, 직원들",
    example: "Only authorized personnel may enter the server room.",
    exampleKo: "허가받은 직원만 서버실에 들어갈 수 있다.",
    collocations: [
      "authorized personnel (허가받은 인원)",
      "personnel department (인사부)",
    ],
  },
  {
    id: "v-eligible",
    day: 2,
    word: "eligible",
    pos: "adj",
    meaning: "자격이 있는",
    example:
      "Employees who have worked here for a year are eligible for paid leave.",
    exampleKo: "이곳에서 1년 근무한 직원은 유급 휴가를 받을 자격이 있다.",
    collocations: [
      "eligible for (~의 자격이 있는)",
      "eligible to do (~할 자격이 있는)",
    ],
  },
  {
    id: "v-launch",
    day: 3,
    word: "launch",
    pos: "verb",
    meaning: "출시하다, 시작하다",
    example:
      "The company will launch its new line of kitchen appliances in early spring.",
    exampleKo: "회사는 초봄에 새로운 주방 가전 제품군을 출시할 것이다.",
    collocations: [
      "launch a product (제품을 출시하다)",
      "product launch (제품 출시, 명사)",
    ],
  },
  {
    id: "v-advertise",
    day: 3,
    word: "advertise",
    pos: "verb",
    meaning: "광고하다",
    example:
      "The bakery advertises its weekly specials on local radio stations.",
    exampleKo: "그 빵집은 지역 라디오 방송에 주간 특선 메뉴를 광고한다.",
    collocations: [
      "advertise a position (채용 공고를 내다)",
      "advertisement (광고, 명사)",
    ],
  },
  {
    id: "v-competitor",
    day: 3,
    word: "competitor",
    pos: "noun",
    meaning: "경쟁사, 경쟁자",
    example: "Our prices remain lower than those of our main competitors.",
    exampleKo: "저희 가격은 주요 경쟁사들의 가격보다 여전히 낮습니다.",
    collocations: [
      "main competitor (주요 경쟁사)",
      "competitive (경쟁력 있는, 형용사)",
    ],
  },
  {
    id: "v-survey",
    day: 3,
    word: "survey",
    pos: "noun",
    meaning: "설문 조사",
    example:
      "According to a recent survey, most customers prefer to shop online in the evening.",
    exampleKo:
      "최근 설문 조사에 따르면 대부분의 고객은 저녁에 온라인 쇼핑을 선호한다.",
    collocations: [
      "conduct a survey (설문 조사를 하다)",
      "survey results (설문 결과)",
    ],
  },
  {
    id: "v-feedback",
    day: 3,
    word: "feedback",
    pos: "noun",
    meaning: "의견, 피드백",
    example:
      "We welcome your feedback on how we can improve our delivery service.",
    exampleKo:
      "배송 서비스를 어떻게 개선할 수 있을지 의견을 주시면 감사하겠습니다.",
    collocations: [
      "customer feedback (고객 의견)",
      "feedback on (~에 대한 의견)",
    ],
  },
  {
    id: "v-expand",
    day: 3,
    word: "expand",
    pos: "verb",
    meaning: "확장하다, 확대하다",
    example:
      "The chain plans to expand into three new cities over the next two years.",
    exampleKo:
      "그 체인은 앞으로 2년에 걸쳐 새로운 도시 세 곳으로 진출할 계획이다.",
    collocations: ["expand into (~로 진출하다)", "expansion (확장, 명사)"],
  },
  {
    id: "v-demand",
    day: 3,
    word: "demand",
    pos: "noun",
    meaning: "수요, 요구",
    example: "Demand for electric bicycles has risen sharply in urban areas.",
    exampleKo: "도시 지역에서 전기 자전거 수요가 급격히 늘었다.",
    collocations: [
      "demand for (~에 대한 수요)",
      "in high demand (수요가 많은)",
    ],
  },
  {
    id: "v-discount",
    day: 3,
    word: "discount",
    pos: "noun",
    meaning: "할인",
    example:
      "Members receive a 15 percent discount on all purchases made this weekend.",
    exampleKo: "회원은 이번 주말 모든 구매에 대해 15퍼센트 할인을 받는다.",
    collocations: [
      "offer a discount (할인을 제공하다)",
      "at a discount (할인된 가격에)",
    ],
  },
  {
    id: "v-purchase",
    day: 3,
    word: "purchase",
    pos: "verb",
    meaning: "구매하다",
    example: "Customers who purchase two items will receive a free canvas bag.",
    exampleKo: "상품을 두 개 구매하는 고객은 무료 캔버스 가방을 받는다.",
    collocations: [
      "make a purchase (구매하다, 명사)",
      "proof of purchase (구매 증빙)",
    ],
  },
  {
    id: "v-refund",
    day: 3,
    word: "refund",
    pos: "noun",
    meaning: "환불",
    example:
      "A full refund will be issued if the product is returned within thirty days.",
    exampleKo: "30일 안에 제품을 반품하면 전액 환불해 드립니다.",
    collocations: ["issue a refund (환불해 주다)", "full refund (전액 환불)"],
  },
  {
    id: "v-warranty",
    day: 3,
    word: "warranty",
    pos: "noun",
    meaning: "품질 보증(서)",
    example:
      "The printer comes with a two-year warranty that covers parts and labor.",
    exampleKo:
      "이 프린터는 부품과 수리비를 보장하는 2년 품질 보증이 딸려 있다.",
    collocations: [
      "under warranty (보증 기간 중인)",
      "extended warranty (연장 보증)",
    ],
  },
  {
    id: "v-exclusive",
    day: 3,
    word: "exclusive",
    pos: "adj",
    meaning: "독점적인, 전용의",
    example:
      "Subscribers get exclusive access to our seasonal sales one day early.",
    exampleKo: "구독자는 시즌 할인 행사에 하루 먼저 단독으로 참여할 수 있다.",
    collocations: ["exclusive rights (독점권)", "exclusively (오로지, 부사)"],
  },
  {
    id: "v-innovative",
    day: 3,
    word: "innovative",
    pos: "adj",
    meaning: "혁신적인",
    example:
      "The design firm is known for its innovative use of recycled materials.",
    exampleKo:
      "그 디자인 회사는 재활용 소재를 혁신적으로 쓰는 것으로 알려져 있다.",
    collocations: [
      "innovative approach (혁신적인 방법)",
      "innovation (혁신, 명사)",
    ],
  },
  {
    id: "v-promotional",
    day: 3,
    word: "promotional",
    pos: "adj",
    meaning: "홍보의, 판촉의",
    example:
      "Promotional materials for the trade fair will be printed by Monday.",
    exampleKo: "무역 박람회용 홍보물은 월요일까지 인쇄될 것이다.",
    collocations: [
      "promotional event (판촉 행사)",
      "promotional offer (판촉 할인)",
    ],
  },
  {
    id: "v-attract",
    day: 3,
    word: "attract",
    pos: "verb",
    meaning: "끌어들이다, 유치하다",
    example:
      "The new outdoor seating area has attracted more customers to the café.",
    exampleKo: "새로 생긴 야외 좌석 덕분에 카페에 손님이 더 많이 왔다.",
    collocations: [
      "attract customers (고객을 끌다)",
      "attractive (매력적인, 형용사)",
    ],
  },
  {
    id: "v-retail",
    day: 3,
    word: "retail",
    pos: "adj",
    meaning: "소매의",
    example:
      "The company sells its products through both online stores and retail outlets.",
    exampleKo: "그 회사는 온라인 상점과 소매 판매점 양쪽에서 제품을 판다.",
    collocations: ["retail outlet (소매점)", "retailer (소매업자, 명사)"],
  },
  {
    id: "v-satisfaction",
    day: 3,
    word: "satisfaction",
    pos: "noun",
    meaning: "만족",
    example:
      "Customer satisfaction has improved since we extended our support hours.",
    exampleKo: "지원 시간을 늘린 뒤로 고객 만족도가 높아졌다.",
    collocations: [
      "customer satisfaction (고객 만족)",
      "satisfied with (~에 만족한, 형용사)",
    ],
  },
  {
    id: "v-complaint",
    day: 3,
    word: "complaint",
    pos: "noun",
    meaning: "불만, 항의",
    example:
      "The manager handled the customer's complaint politely and quickly.",
    exampleKo: "매니저는 고객의 불만을 정중하고 신속하게 처리했다.",
    collocations: [
      "file a complaint (항의를 제기하다)",
      "complain about (~에 대해 불평하다, 동사)",
    ],
  },
  {
    id: "v-representative",
    day: 3,
    word: "representative",
    pos: "noun",
    meaning: "직원, 대표자",
    example:
      "A sales representative will call you to confirm the details of your order.",
    exampleKo: "영업 담당 직원이 전화로 주문 내용을 확인해 드릴 것입니다.",
    collocations: [
      "customer service representative (고객 상담원)",
      "sales representative (영업 사원)",
    ],
  },
  {
    id: "v-affordable",
    day: 3,
    word: "affordable",
    pos: "adj",
    meaning: "가격이 적당한, 저렴한",
    example:
      "The apartment complex offers affordable housing for young professionals.",
    exampleKo:
      "그 아파트 단지는 젊은 직장인에게 부담 없는 가격의 주거를 제공한다.",
    collocations: [
      "affordable price (적당한 가격)",
      "afford (~할 여유가 있다, 동사)",
    ],
  },
  {
    id: "v-budget",
    day: 4,
    word: "budget",
    pos: "noun",
    meaning: "예산",
    example: "The renovation was completed on time and slightly under budget.",
    exampleKo: "보수 공사는 제때, 예산보다 약간 적게 들어 끝났다.",
    collocations: [
      "under budget (예산보다 적게)",
      "budget for (~을 위한 예산)",
    ],
  },
  {
    id: "v-revenue",
    day: 4,
    word: "revenue",
    pos: "noun",
    meaning: "수익, 수입",
    example:
      "Annual revenue increased by 8 percent thanks to strong overseas sales.",
    exampleKo: "해외 판매 호조 덕분에 연간 수익이 8퍼센트 늘었다.",
    collocations: [
      "generate revenue (수익을 내다)",
      "revenue growth (수익 성장)",
    ],
  },
  {
    id: "v-expense",
    day: 4,
    word: "expense",
    pos: "noun",
    meaning: "비용, 경비",
    example: "Travel expenses will be reimbursed once receipts are submitted.",
    exampleKo: "영수증을 제출하면 출장 경비를 돌려받는다.",
    collocations: [
      "expense report (경비 보고서)",
      "at one's own expense (자비로)",
    ],
  },
  {
    id: "v-reimburse",
    day: 4,
    word: "reimburse",
    pos: "verb",
    meaning: "(비용을) 돌려주다, 상환하다",
    example:
      "The company reimburses employees for job-related training courses.",
    exampleKo: "회사는 업무 관련 교육 과정 비용을 직원에게 돌려준다.",
    collocations: [
      "reimburse A for B (A에게 B 비용을 돌려주다)",
      "reimbursement (상환, 명사)",
    ],
  },
  {
    id: "v-invoice",
    day: 4,
    word: "invoice",
    pos: "noun",
    meaning: "송장, 청구서",
    example: "Please pay the attached invoice within fifteen days of receipt.",
    exampleKo: "첨부한 청구서를 받은 날부터 15일 안에 결제해 주세요.",
    collocations: [
      "issue an invoice (청구서를 발행하다)",
      "invoice number (청구서 번호)",
    ],
  },
  {
    id: "v-contract",
    day: 4,
    word: "contract",
    pos: "noun",
    meaning: "계약(서)",
    example:
      "Both parties signed the contract after reviewing the final terms.",
    exampleKo: "양측은 최종 조건을 검토한 뒤 계약서에 서명했다.",
    collocations: [
      "sign a contract (계약하다)",
      "renew a contract (계약을 갱신하다)",
    ],
  },
  {
    id: "v-negotiate",
    day: 4,
    word: "negotiate",
    pos: "verb",
    meaning: "협상하다",
    example:
      "The purchasing manager negotiated a lower price for the office furniture.",
    exampleKo: "구매 담당자는 사무용 가구 가격을 더 낮게 협상했다.",
    collocations: ["negotiate with (~와 협상하다)", "negotiation (협상, 명사)"],
  },
  {
    id: "v-terms",
    day: 4,
    word: "terms",
    pos: "noun",
    meaning: "(계약) 조건",
    example:
      "Under the terms of the agreement, the supplier must deliver goods weekly.",
    exampleKo: "계약 조건에 따라 공급업체는 매주 물품을 배송해야 한다.",
    collocations: ["terms and conditions (약관)", "in terms of (~면에서)"],
  },
  {
    id: "v-estimate",
    day: 4,
    word: "estimate",
    pos: "noun",
    meaning: "견적(서), 추정치",
    example: "The contractor provided a written estimate for the roof repairs.",
    exampleKo: "시공업자는 지붕 수리에 대한 서면 견적서를 주었다.",
    collocations: [
      "rough estimate (대략적인 견적)",
      "estimated (추정되는, 형용사)",
    ],
  },
  {
    id: "v-profitable",
    day: 4,
    word: "profitable",
    pos: "adj",
    meaning: "수익성 있는",
    example:
      "The new branch became profitable within its first eighteen months.",
    exampleKo: "새 지점은 문을 연 지 18개월 안에 흑자를 냈다.",
    collocations: [
      "highly profitable (수익성이 매우 높은)",
      "profit (이익, 명사)",
    ],
  },
  {
    id: "v-merger",
    day: 4,
    word: "merger",
    pos: "noun",
    meaning: "합병",
    example:
      "The merger of the two airlines is expected to be finalized next year.",
    exampleKo: "두 항공사의 합병은 내년에 마무리될 것으로 예상된다.",
    collocations: ["merger with (~와의 합병)", "merge (합병하다, 동사)"],
  },
  {
    id: "v-acquire",
    day: 4,
    word: "acquire",
    pos: "verb",
    meaning: "인수하다, 얻다",
    example:
      "The publisher acquired a smaller firm that specializes in children's books.",
    exampleKo: "그 출판사는 아동 도서를 전문으로 하는 작은 회사를 인수했다.",
    collocations: [
      "acquire a company (회사를 인수하다)",
      "acquisition (인수, 명사)",
    ],
  },
  {
    id: "v-shareholder",
    day: 4,
    word: "shareholder",
    pos: "noun",
    meaning: "주주",
    example:
      "Shareholders will vote on the proposal at the annual meeting in May.",
    exampleKo: "주주들은 5월 연례 회의에서 그 제안을 표결한다.",
    collocations: [
      "shareholders' meeting (주주 총회)",
      "major shareholder (대주주)",
    ],
  },
  {
    id: "v-fiscal",
    day: 4,
    word: "fiscal",
    pos: "adj",
    meaning: "회계의, 재정의",
    example:
      "Sales targets for the next fiscal year will be announced in January.",
    exampleKo: "다음 회계 연도의 판매 목표는 1월에 발표된다.",
    collocations: ["fiscal year (회계 연도)", "fiscal policy (재정 정책)"],
  },
  {
    id: "v-audit",
    day: 4,
    word: "audit",
    pos: "noun",
    meaning: "회계 감사",
    example:
      "An external firm will conduct an audit of the company's financial records next month.",
    exampleKo:
      "다음 달 외부 회사가 회사 재무 기록에 대한 회계 감사를 실시한다.",
    collocations: ["conduct an audit (감사를 실시하다)", "auditor (감사관)"],
  },
  {
    id: "v-manufacture",
    day: 4,
    word: "manufacture",
    pos: "verb",
    meaning: "제조하다",
    example: "The factory manufactures parts for several major car makers.",
    exampleKo: "그 공장은 여러 주요 자동차 회사에 납품할 부품을 제조한다.",
    collocations: [
      "manufacturer (제조업체)",
      "manufacturing plant (제조 공장)",
    ],
  },
  {
    id: "v-inventory",
    day: 4,
    word: "inventory",
    pos: "noun",
    meaning: "재고(품), 재고 목록",
    example:
      "Store managers check inventory every Friday to avoid running out of popular items.",
    exampleKo:
      "매장 관리자는 인기 상품이 떨어지지 않도록 금요일마다 재고를 확인한다.",
    collocations: [
      "take inventory (재고를 조사하다)",
      "inventory control (재고 관리)",
    ],
  },
  {
    id: "v-shipment",
    day: 4,
    word: "shipment",
    pos: "noun",
    meaning: "배송, 배송품",
    example:
      "The shipment of printer paper is scheduled to arrive on Thursday.",
    exampleKo: "프린터 용지 배송품은 목요일에 도착할 예정이다.",
    collocations: [
      "track a shipment (배송을 추적하다)",
      "ship (배송하다, 동사)",
    ],
  },
  {
    id: "v-supplier",
    day: 4,
    word: "supplier",
    pos: "noun",
    meaning: "공급업체",
    example: "We have switched to a local supplier to reduce delivery times.",
    exampleKo: "배송 시간을 줄이려고 지역 공급업체로 바꿨다.",
    collocations: ["supplier of (~의 공급업체)", "supply (공급하다, 동사)"],
  },
  {
    id: "v-comply",
    day: 4,
    word: "comply",
    pos: "verb",
    meaning: "준수하다, 따르다",
    example: "All equipment must comply with the latest safety regulations.",
    exampleKo: "모든 장비는 최신 안전 규정을 준수해야 한다.",
    collocations: ["comply with (~을 준수하다)", "compliance (준수, 명사)"],
  },
  {
    id: "v-itinerary",
    day: 5,
    word: "itinerary",
    pos: "noun",
    meaning: "여행 일정표",
    example:
      "Your travel itinerary, including hotel details, has been sent to your e-mail.",
    exampleKo: "호텔 정보를 포함한 여행 일정표를 이메일로 보냈습니다.",
    collocations: [
      "travel itinerary (여행 일정표)",
      "revised itinerary (수정된 일정)",
    ],
  },
  {
    id: "v-accommodation",
    day: 5,
    word: "accommodation",
    pos: "noun",
    meaning: "숙박 시설",
    example:
      "Accommodations for conference speakers will be arranged by the organizing committee.",
    exampleKo: "학회 연사들의 숙소는 조직 위원회가 마련한다.",
    collocations: [
      "arrange accommodations (숙소를 마련하다)",
      "accommodate (수용하다, 동사)",
    ],
  },
  {
    id: "v-reservation",
    day: 5,
    word: "reservation",
    pos: "noun",
    meaning: "예약",
    example: "Please make a reservation at least two days before your visit.",
    exampleKo: "방문하기 최소 이틀 전에 예약해 주세요.",
    collocations: [
      "make a reservation (예약하다)",
      "confirm a reservation (예약을 확인하다)",
    ],
  },
  {
    id: "v-departure",
    day: 5,
    word: "departure",
    pos: "noun",
    meaning: "출발",
    example:
      "Passengers should arrive at the gate thirty minutes before departure.",
    exampleKo: "승객은 출발 30분 전에 탑승구에 도착해야 한다.",
    collocations: [
      "departure time (출발 시각)",
      "depart from (~에서 출발하다, 동사)",
    ],
  },
  {
    id: "v-venue",
    day: 5,
    word: "venue",
    pos: "noun",
    meaning: "(행사) 장소",
    example:
      "The hotel ballroom has been chosen as the venue for the awards ceremony.",
    exampleKo: "호텔 연회장이 시상식 장소로 정해졌다.",
    collocations: ["event venue (행사장)", "change of venue (장소 변경)"],
  },
  {
    id: "v-register",
    day: 5,
    word: "register",
    pos: "verb",
    meaning: "등록하다",
    example:
      "Participants can register for the seminar on our Web site until May 10.",
    exampleKo: "참가자는 5월 10일까지 웹사이트에서 세미나에 등록할 수 있다.",
    collocations: ["register for (~에 등록하다)", "registration (등록, 명사)"],
  },
  {
    id: "v-participant",
    day: 5,
    word: "participant",
    pos: "noun",
    meaning: "참가자",
    example:
      "Each participant will receive a certificate at the end of the course.",
    exampleKo: "참가자는 과정이 끝나면 각각 수료증을 받는다.",
    collocations: [
      "participate in (~에 참가하다, 동사)",
      "participation (참가, 명사)",
    ],
  },
  {
    id: "v-renovate",
    day: 5,
    word: "renovate",
    pos: "verb",
    meaning: "보수하다, 개조하다",
    example:
      "The library will be renovated over the summer to add more study rooms.",
    exampleKo: "도서관은 여름 동안 보수 공사를 해 열람실을 늘릴 것이다.",
    collocations: [
      "renovate a building (건물을 개조하다)",
      "renovation (보수, 명사)",
    ],
  },
  {
    id: "v-facility",
    day: 5,
    word: "facility",
    pos: "noun",
    meaning: "시설",
    example: "The sports facility is open to residents from 6 A.M. to 10 P.M.",
    exampleKo: "체육 시설은 오전 6시부터 오후 10시까지 주민에게 개방된다.",
    collocations: [
      "manufacturing facility (제조 시설)",
      "state-of-the-art facilities (최신식 시설)",
    ],
  },
  {
    id: "v-maintenance",
    day: 5,
    word: "maintenance",
    pos: "noun",
    meaning: "유지 보수, 정비",
    example:
      "The elevators will be unavailable on Saturday for routine maintenance.",
    exampleKo: "정기 점검으로 토요일에는 엘리베이터를 이용할 수 없다.",
    collocations: [
      "routine maintenance (정기 점검)",
      "maintain (유지하다, 동사)",
    ],
  },
  {
    id: "v-equipment",
    day: 5,
    word: "equipment",
    pos: "noun",
    meaning: "장비, 설비 (셀 수 없음)",
    example:
      "Please return all borrowed equipment to the storage room after use.",
    exampleKo: "빌린 장비는 사용 후 모두 창고에 반납해 주세요.",
    collocations: [
      "office equipment (사무 기기)",
      "a piece of equipment (장비 한 대)",
    ],
  },
  {
    id: "v-install",
    day: 5,
    word: "install",
    pos: "verb",
    meaning: "설치하다",
    example:
      "Technicians will install new security cameras in the parking garage.",
    exampleKo: "기술자들이 주차장에 새 보안 카메라를 설치할 것이다.",
    collocations: [
      "install software (프로그램을 설치하다)",
      "installation (설치, 명사)",
    ],
  },
  {
    id: "v-conveniently",
    day: 5,
    word: "conveniently",
    pos: "adv",
    meaning: "편리하게",
    example:
      "The hotel is conveniently located near the central train station.",
    exampleKo: "그 호텔은 중앙역 근처 편리한 곳에 있다.",
    collocations: [
      "conveniently located (편리한 곳에 위치한)",
      "convenient (편리한, 형용사)",
    ],
  },
  {
    id: "v-spacious",
    day: 5,
    word: "spacious",
    pos: "adj",
    meaning: "넓은",
    example:
      "The new office has a spacious meeting room with a view of the river.",
    exampleKo: "새 사무실에는 강이 보이는 넓은 회의실이 있다.",
    collocations: [
      "spacious room (넓은 방)",
      "spacious parking lot (넓은 주차장)",
    ],
  },
  {
    id: "v-commute",
    day: 5,
    word: "commute",
    pos: "noun",
    meaning: "통근",
    example:
      "Many employees use the shuttle bus to make their daily commute easier.",
    exampleKo: "많은 직원이 매일 출퇴근을 편하게 하려고 셔틀버스를 탄다.",
    collocations: [
      "daily commute (매일의 통근)",
      "commute to work (출근하다, 동사)",
    ],
  },
  {
    id: "v-brochure",
    day: 5,
    word: "brochure",
    pos: "noun",
    meaning: "안내 책자",
    example:
      "Brochures describing our tour packages are available at the front desk.",
    exampleKo: "여행 상품을 소개하는 안내 책자는 안내 데스크에 있습니다.",
    collocations: [
      "travel brochure (여행 안내 책자)",
      "product brochure (제품 안내서)",
    ],
  },
  {
    id: "v-admission",
    day: 5,
    word: "admission",
    pos: "noun",
    meaning: "입장, 입장료",
    example:
      "Admission to the museum is free on the first Sunday of every month.",
    exampleKo: "매달 첫째 일요일에는 박물관 입장이 무료다.",
    collocations: ["admission fee (입장료)", "free admission (무료 입장)"],
  },
  {
    id: "v-postpone",
    day: 5,
    word: "postpone",
    pos: "verb",
    meaning: "연기하다, 미루다",
    example:
      "The outdoor concert was postponed until next week because of heavy rain.",
    exampleKo: "폭우 때문에 야외 공연이 다음 주로 연기되었다.",
    collocations: [
      "postpone A until B (A를 B까지 미루다)",
      "postpone -ing (~하는 것을 미루다)",
    ],
  },
  {
    id: "v-capacity",
    day: 5,
    word: "capacity",
    pos: "noun",
    meaning: "수용력, 용량",
    example: "The conference hall has a seating capacity of 500 people.",
    exampleKo: "그 회의장의 좌석 수용 인원은 500명이다.",
    collocations: [
      "seating capacity (좌석 수)",
      "at full capacity (최대한으로 가동 중인)",
    ],
  },
  {
    id: "v-complimentary",
    day: 5,
    word: "complimentary",
    pos: "adj",
    meaning: "무료의",
    example:
      "Guests staying three nights or more will receive a complimentary breakfast.",
    exampleKo: "3박 이상 묵는 투숙객은 무료 조식을 받는다.",
    collocations: [
      "complimentary shuttle (무료 셔틀)",
      "complimentary ticket (무료 입장권)",
    ],
  },
];

export const WORD_BY_ID = new Map(WORDS.map((w) => [w.id, w]));

export const DAYS = [...new Set(WORDS.map((w) => w.day))].sort((a, b) => a - b);
