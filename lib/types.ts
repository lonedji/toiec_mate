/** Part 5 문제 유형 분류. 스캔 분석, 출제, 통계가 모두 이 목록을 기준으로 합니다. */
export const TYPES = [
  { id: "word-form", name: "품사", group: "문법" },
  { id: "tense", name: "시제", group: "문법" },
  { id: "agreement", name: "수일치", group: "문법" },
  { id: "voice", name: "능동태·수동태", group: "문법" },
  { id: "verbal", name: "준동사(부정사·동명사·분사)", group: "문법" },
  { id: "pronoun", name: "대명사", group: "문법" },
  { id: "relative", name: "관계사", group: "문법" },
  { id: "preposition", name: "전치사", group: "문법" },
  { id: "conjunction", name: "접속사·접속부사", group: "문법" },
  { id: "comparison", name: "비교구문", group: "문법" },
  { id: "determiner", name: "한정사·수량 표현", group: "문법" },
  { id: "subjunctive", name: "가정법·도치", group: "문법" },
  { id: "vocab-noun", name: "명사 어휘", group: "어휘" },
  { id: "vocab-verb", name: "동사 어휘", group: "어휘" },
  { id: "vocab-adj", name: "형용사 어휘", group: "어휘" },
  { id: "vocab-adv", name: "부사 어휘", group: "어휘" },
  { id: "idiom", name: "숙어·연어", group: "어휘" },
] as const;

export type TypeId = (typeof TYPES)[number]["id"];

export const TYPE_IDS = TYPES.map((t) => t.id) as [TypeId, ...TypeId[]];

export const typeName = (id: TypeId): string =>
  TYPES.find((t) => t.id === id)?.name ?? id;

export type Question = {
  id: string;
  sentence: string;
  /** 항상 4개 */
  choices: string[];
  /** 정답 인덱스 0~3 */
  answer: number;
  explanation: string;
  translation: string;
  type: TypeId;
  source: "builtin" | "scan" | "ai";
};

export type Attempt = {
  id: string;
  questionId: string;
  /** 문제집에서 고른 답을 모르면 null */
  selected: number | null;
  correct: boolean;
  createdAt: string;
  /** scan: 문제집 오답, app: 앱에서 푼 기록 */
  source: "scan" | "app";
  /** 왜 헷갈렸는지에 대한 AI 분석 (스캔 오답) */
  mistake?: string;
};

/** /api/scan 응답의 문제 하나 */
export type ScannedItem = {
  number: string | null;
  sentence: string;
  choices: string[];
  answer: number;
  userAnswer: number | null;
  markedWrong: boolean;
  uncertain: boolean;
  type: TypeId;
  explanation: string;
  translation: string;
  mistake: string;
};
