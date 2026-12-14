import { test } from "node:test";
import assert from "node:assert/strict";
import { studentTotals } from "../lib/score.ts";
import type { Stage } from "../lib/stages.ts";
import type { StageScore, Student, Submission } from "../lib/types.ts";

// Нийт дүн: ирц + шат бүрийн оноо + нэмэлт.
// Шатны оноо нь бүтээл дээрээ (илгээсэн) эсвэл илгээгээгүй ажилд багшийн гараар тавьсан оноо.

const stages: Stage[] = [
  { id: "s1", assignment: "article", label: "Ноорог-1", kind: "image", start: "2026-10-01", end: "2026-10-02", max: 10 },
  { id: "s2", assignment: "article", label: "Ноорог-2", kind: "text", start: "2026-10-03", end: "2026-10-04", max: 10 },
];

const student = { id: "stu", attendance_score: 36, bonus_score: 2 } as Student;

const sub = (stageId: string, score: number | null) =>
  ({ id: `sub-${stageId}`, student_id: "stu", stage_id: stageId, teacher_score: score }) as Submission;

const manual = (stageId: string, score: number) =>
  ({ id: `m-${stageId}`, student_id: "stu", stage_id: stageId, score }) as StageScore;

test("илгээсэн ажлын оноо нийлбэрт орно", () => {
  const t = studentTotals(student, stages, [sub("s1", 9), sub("s2", 8)]);
  assert.deepEqual(t.stageScores, [9, 8]);
  assert.equal(t.works, 17);
  assert.equal(t.total, 17 + 36 + 2);
});

test("илгээгээгүй ажил оноогүй бол — хэвээр", () => {
  const t = studentTotals(student, stages, [sub("s1", 9)]);
  assert.deepEqual(t.stageScores, [9, null]);
  assert.equal(t.works, 9);
});

test("илгээгээгүй ажилд багшийн тавьсан оноо тооцогдоно", () => {
  const t = studentTotals(student, stages, [sub("s1", 9)], [manual("s2", 0)]);
  assert.deepEqual(t.stageScores, [9, 0]);
  assert.equal(t.total, 9 + 36 + 2);
});

test("илгээгээгүй ажилд хэсэгчилсэн оноо (цаасан дээр авсан гэх мэт)", () => {
  const t = studentTotals(student, stages, [], [manual("s1", 5), manual("s2", 4)]);
  assert.equal(t.works, 9);
});

test("бүтээл илгээсэн бол гар оноо биш, бүтээлийн оноо давамгайлна", () => {
  const t = studentTotals(student, stages, [sub("s2", 7)], [manual("s2", 0)]);
  assert.deepEqual(t.stageScores, [null, 7]);
  assert.equal(t.works, 7);
});

test("өөр сурагчийн гар оноо хутгалдахгүй", () => {
  const other = { ...manual("s2", 10), student_id: "busad" };
  const t = studentTotals(student, stages, [], [other]);
  assert.deepEqual(t.stageScores, [null, null]);
  assert.equal(t.works, 0);
});
