import { generateParentCode, normalizeCode, PARENT_CODE_LEN } from "./auth";
import { repo } from "./repo";
import type { ParentNote, Student } from "./types";

// Эцэг эхийн урилгын код ба тэдний бичсэн зөвлөгөө.
// Код нь зөвхөн нэг хүүхдийн тайланг нээдэг тул эцэг эх бусдын хүүхдийн юу ч харахгүй.

/** Урилгын код — байхгүй бол шинээр үүсгэнэ. force=true бол хуучныг хүчингүй болгож шинийг өгнө. */
export async function ensureParentCode(student: Student, force = false): Promise<string> {
  if (student.parent_code && !force) return student.parent_code;
  const used = new Set(
    (await repo().select<Student>("students")).map((s) => s.parent_code).filter((c): c is string => !!c)
  );
  let code = generateParentCode();
  while (used.has(code)) code = generateParentCode();
  await repo().update("students", { id: student.id }, { parent_code: code });
  return code;
}

/** Кодоор хүүхдийг олно (том/жижиг үсэг, зай, зураасыг үл хамаарна) */
export async function findByParentCode(raw: string): Promise<Student | null> {
  const code = normalizeCode(raw);
  if (code.length !== PARENT_CODE_LEN) return null;
  const [student] = await repo().select<Student>("students", { parent_code: code });
  return student ?? null;
}

// ---- Эцэг эхийн зөвлөгөө ----

export const PARENT_NOTE_MAX = 2000;

export async function listParentNotes(studentId: string): Promise<ParentNote[]> {
  const rows = await repo().select<ParentNote>("parent_notes", { student_id: studentId });
  return rows.sort((a, b) => b.created_at.localeCompare(a.created_at)); // шинэ нь дээр
}

export async function addParentNote(studentId: string, author: string, body: string) {
  return repo().insert<ParentNote>("parent_notes", {
    student_id: studentId,
    author: author.slice(0, 40),
    body: body.slice(0, PARENT_NOTE_MAX),
  });
}

/** Зөвхөн тухайн хүүхдийн зөвлөгөөг устгана (өөр хүүхдийн id-гаар хүрэхгүй) */
export async function removeParentNote(id: string, studentId: string) {
  const [note] = await repo().select<ParentNote>("parent_notes", { id, student_id: studentId });
  if (!note) return false;
  await repo().remove("parent_notes", { id, student_id: studentId });
  return true;
}
