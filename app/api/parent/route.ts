import { cookieOptions, PARENT_COOKIE, parentToken } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { findByParentCode } from "@/lib/parent";
import { clientIp, hit, hitCount } from "@/lib/rateLimit";

// POST: эцэг эх урилгын кодоороо нэвтрэх, DELETE: гарах.
// 8 тэмдэгт код ~850 тэрбум хувилбартай тул таах боломжгүй; дээрээс нь оролдлогыг хязгаарлана.
const PER_IP = 20; // нэг IP-ээс 10 минутад буруу оролдлого
const GLOBAL = 60;

export async function POST(req: Request) {
  const ipKey = `parent:${clientIp(req)}`;
  const [mine, all] = await Promise.all([hitCount(ipKey), hitCount("parent:all")]);
  if (mine >= PER_IP || (all >= GLOBAL && mine >= 3)) return fail("Олон удаа буруу оруулсан. 10 минутын дараа оролдоно уу", 429);

  const { code } = await readJson(req);
  const student = typeof code === "string" ? await findByParentCode(code) : null;
  if (!student) {
    await Promise.all([hit(ipKey), hit("parent:all")]);
    return fail("Урилгын код буруу байна. Багшаас кодоо дахин авна уу", 403);
  }
  const res = ok({ name: student.name });
  res.cookies.set(PARENT_COOKIE, parentToken(student), cookieOptions);
  return res;
}

export async function DELETE() {
  const res = ok();
  res.cookies.delete(PARENT_COOKIE);
  return res;
}
