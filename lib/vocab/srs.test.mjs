// 실행: npm test  (Node 22.18 이상은 .ts 를 바로 불러옵니다)
import assert from "node:assert/strict";
import { test } from "node:test";
import { isDue, schedule, startOfDay } from "./srs.ts";

const now = new Date(2026, 11, 15, 21, 30).getTime(); // 기기 시간 오후 9시 30분
const DAY = 24 * 60 * 60 * 1000;
const dueDay = (p) => Math.round((startOfDay(Date.parse(p.due)) - startOfDay(now)) / DAY);

test("처음 본 단어를 모르면 1분 뒤 다시 나온다", () => {
  const p = schedule("v-a", undefined, "again", now);
  assert.equal(p.state, "learning");
  assert.equal(Date.parse(p.due) - now, 60_000);
  assert.equal(p.firstSeenAt, new Date(now).toISOString());
  assert.equal(p.reps, 0);
});

test("처음 보자마자 알면 4일 뒤 0시로 졸업한다", () => {
  const p = schedule("v-a", undefined, "good", now);
  assert.equal(p.state, "review");
  assert.equal(p.intervalDays, 4);
  assert.equal(dueDay(p), 4);
  assert.equal(Date.parse(p.due), startOfDay(Date.parse(p.due)));
});

test("learning 단계를 모두 맞히면 다음 날 복습", () => {
  let p = schedule("v-a", undefined, "again", now);
  p = schedule("v-a", p, "good", now + 60_000);
  assert.equal(p.state, "learning");
  assert.equal(p.step, 1);
  p = schedule("v-a", p, "good", now + 11 * 60_000);
  assert.equal(p.state, "review");
  assert.equal(p.intervalDays, 1);
  assert.equal(dueDay(p), 1);
});

test("복습을 맞히면 간격이 ease 배로 늘고, 헷갈리면 조금만 는다", () => {
  const p = { ...schedule("v-a", undefined, "good", now), intervalDays: 10 };
  assert.equal(schedule("v-a", p, "good", now).intervalDays, 25);
  const hard = schedule("v-a", p, "hard", now);
  assert.equal(hard.intervalDays, 12);
  assert.ok(hard.ease < p.ease);
});

test("복습에서 틀리면 다시 learning, 간격 절반, ease 감소", () => {
  const p = { ...schedule("v-a", undefined, "good", now), intervalDays: 10 };
  const lapsed = schedule("v-a", p, "again", now);
  assert.equal(lapsed.state, "learning");
  assert.equal(lapsed.lapses, 1);
  assert.equal(lapsed.intervalDays, 5);
  assert.ok(Math.abs(lapsed.ease - 2.3) < 1e-9);
});

test("ease는 1.3 아래로, 간격은 365일 위로 가지 않는다", () => {
  let p = { ...schedule("v-a", undefined, "good", now), ease: 1.35, intervalDays: 300 };
  p = schedule("v-a", p, "hard", now);
  assert.equal(p.ease, 1.3);
  assert.equal(schedule("v-a", p, "good", now).intervalDays, 365);
});

test("복습 날짜가 오늘 0시면 밤에도 오늘 복습 대상이다", () => {
  const p = schedule("v-a", undefined, "good", now - 4 * DAY);
  assert.ok(isDue(p, now));
  assert.ok(!isDue(p, startOfDay(now) - 1));
});
