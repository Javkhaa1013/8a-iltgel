import type { Stage } from "./stages";
import type { StageScore, Student, Submission } from "./types";

// Сурагчийн нийт дүн: ирц/идэвх + шат бүрийн оноо + нэмэлт оноо.
// Шатны оноо нь илгээсэн бүтээл дээрээ, эсвэл илгээгээгүй ажилд багшийн гараар тавьсан оноо.

export function studentTotals(student: Student, stages: Stage[], subs: Submission[], manual: StageScore[] = []) {
  const stageScores = stages.map(
    (st) =>
      subs.find((s) => s.student_id === student.id && s.stage_id === st.id)?.teacher_score ??
      manual.find((m) => m.student_id === student.id && m.stage_id === st.id)?.score ??
      null
  );
  const works = stageScores.reduce<number>((a, b) => a + (b ?? 0), 0);
  const attendance = student.attendance_score == null ? null : Number(student.attendance_score);
  const bonus = student.bonus_score == null ? 0 : Number(student.bonus_score);
  return { stageScores, works, attendance, bonus, total: works + (attendance ?? 0) + bonus };
}
