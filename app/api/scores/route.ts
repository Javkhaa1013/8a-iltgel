import { findStage, getStages, listSubmissions, setStageScore } from "@/lib/data";
import { canTouchStudent, teacherGuard } from "@/lib/guard";
import { fail, ok, readJson, score } from "@/lib/http";

// Багш: бүтээлээ ОГТ ИЛГЭЭГЭЭГҮЙ сурагчид тухайн шатны оноо (ихэвчлэн 0) тавина.
// Илгээсэн ажлын оноо бүтээл дээрээ тавигддаг тул энд зөвшөөрөхгүй — хоёр газар оноо үүсэхээс сэргийлнэ.
export async function POST(req: Request) {
  const guard = await teacherGuard();
  if (!guard) return fail("Зөвхөн багш", 403);

  const body = await readJson(req);
  const student = await canTouchStudent(guard.session, String(body.student_id));
  if (!student) return fail("Сурагч олдсонгүй", 404);

  const stage = findStage(await getStages(student.class_id), String(body.stage_id));
  if (!stage) return fail("Шат олдсонгүй", 404);
  if (stage.max <= 0) return fail("Энэ шат 0 оноотой тохируулагдсан байна. 🗓 Хуваарь хэсэгт оноог нь тогтооно уу");

  const [sub] = await listSubmissions({ student_id: student.id, stage_id: stage.id });
  if (sub) return fail("Энэ сурагч бүтээлээ илгээсэн байна — оноог бүтээл дээр нь тавина");

  const value = score(body.score, stage.max);
  if (value === undefined) return fail(`Оноо 0-${stage.max} байна`);

  return ok(await setStageScore(student.id, stage.id, value));
}
