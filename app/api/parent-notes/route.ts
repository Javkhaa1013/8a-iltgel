import { parentAccessTo } from "@/lib/auth";
import { fail, ok, readJson, str } from "@/lib/http";
import { addParentNote, listParentNotes, PARENT_NOTE_MAX, removeParentNote } from "@/lib/parent";
import { hit, hitCount } from "@/lib/rateLimit";
import { UUID_RE } from "@/lib/repo";

// Эцэг эхийн зөвлөгөө: зөвхөн урилгын кодоор нэвтэрсэн (эсвэл нууц холбоостой) эцэг эх
// өөрийн хүүхдийнх дээр бичнэ. Хүүхэд ба багш уншина.

const DAILY = 30; // нэг хүүхдэд өдөрт бичих тоо (санамсаргүй спамаас сэргийлнэ)

async function guard(body: Record<string, unknown>) {
  const id = str(body.student_id, 64);
  if (!UUID_RE.test(id)) return null;
  const token = typeof body.token === "string" ? body.token : undefined;
  return (await parentAccessTo(id, token)) ? id : null;
}

export async function POST(req: Request) {
  const body = await readJson(req);
  const studentId = await guard(body);
  if (!studentId) return fail("Зөвхөн эцэг эх", 403);

  const text = str(body.body, PARENT_NOTE_MAX).trim();
  if (text.length < 2) return fail("Зөвлөгөөгөө бичнэ үү");
  const key = `pnote:${studentId}`;
  if ((await hitCount(key)) >= DAILY) return fail("Өнөөдөр хэт олон бичлээ. Маргааш дахин бичнэ үү", 429);
  await hit(key, 24 * 60 * 60 * 1000);

  await addParentNote(studentId, str(body.author, 40).trim(), text);
  return ok(await listParentNotes(studentId), 201);
}

export async function DELETE(req: Request) {
  const body = await readJson(req);
  const studentId = await guard(body);
  if (!studentId) return fail("Зөвхөн эцэг эх", 403);
  const id = str(body.id, 64);
  if (!UUID_RE.test(id) || !(await removeParentNote(id, studentId))) return fail("Олдсонгүй", 404);
  return ok(await listParentNotes(studentId));
}
