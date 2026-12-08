import Link from "next/link";
import { redirect } from "next/navigation";
import PrintButton from "@/components/PrintButton";
import { getClass } from "@/lib/data";
import { scopedStudents, teacherGuard } from "@/lib/guard";
import { ATTENDANCE_MAX, PEER_REVIEW_DAYS, PEERS_PER_STUDENT } from "@/lib/stages";

export const dynamic = "force-dynamic";
export const metadata = { title: "Багшийн заавар · 8А", robots: { index: false, follow: false } };

// Багшид өгөх бүрэн заавар. Хэвлэж эсвэл PDF болгож шинэ багшид өгч болно.

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 break-inside-avoid">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-violet-600 text-sm font-bold text-white">{n}</span>
      <div>
        <div className="font-display font-bold">{title}</div>
        <div className="text-[15px] leading-relaxed text-slate-700">{children}</div>
      </div>
    </div>
  );
}

function Section({ no, title, lead, children, breakBefore = false }: { no: number; title: string; lead?: string; children: React.ReactNode; breakBefore?: boolean }) {
  return (
    <section className={`mt-8 ${breakBefore ? "print-break" : ""}`}>
      <h2 className="font-display text-xl font-bold">
        <span className="text-violet-600">{no}.</span> {title}
      </h2>
      {lead && <p className="mt-1 text-[15px] text-slate-600">{lead}</p>}
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </section>
  );
}

function Note({ children, tone = "amber" }: { children: React.ReactNode; tone?: "amber" | "rose" | "emerald" }) {
  const cls =
    tone === "rose" ? "bg-rose-50 text-rose-900" : tone === "emerald" ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900";
  return <div className={`break-inside-avoid rounded-xl p-3 text-[15px] leading-relaxed ${cls}`}>{children}</div>;
}

const ICONS: [string, string][] = [
  ["✅", "Хугацаандаа илгээсэн"],
  ["⏰", "Хоцорч оруулсан (анхны хугацаанаас хойш эсвэл нөхөлтөөр)"],
  ["➕", "Багшийн тухайн сурагчид өгсөн нэмэлт хугацаа (сунгалт)"],
  ["⏳", "Хугацаа нээлттэй, илгээгээгүй байна"],
  ["❌", "Хугацаа дууссан, илгээгээгүй"],
  ["·", "Шат хараахан нээгдээгүй"],
  ["📝", "Илгээгээгүй ноорог сервер дээр үлдсэн"],
  ["🔓", "Тухайн шатанд нөхөлт нээлттэй"],
  ["🌐", "Сайтад нийтлэгдсэн эцсийн бүтээл"],
];

export default async function TeacherGuidePage() {
  const guard = await teacherGuard();
  if (!guard) redirect("/teacher");
  const [cls, students] = await Promise.all([getClass(guard.classId), scopedStudents(guard)]);

  return (
    <div className="mx-auto max-w-3xl bg-white p-6 text-slate-800 sm:p-10">
      <div className="no-print mb-6 flex flex-wrap items-center gap-3">
        <Link href="/teacher" className="text-sm text-slate-500 hover:underline">
          ← Багшийн самбар
        </Link>
        <PrintButton label="🖨️ Хэвлэх / PDF болгох" />
      </div>

      <header className="border-b-4 border-violet-600 pb-4">
        <p className="font-display text-sm font-bold tracking-widest text-violet-600">8А НИЙТЛЭЛ · МОНГОЛ ХЭЛ</p>
        <h1 className="mt-1 font-display text-3xl font-bold">Багшийн заавар</h1>
        <p className="mt-2 text-slate-600">
          Сурагчид нийтлэл, эргэцүүллээ ноорогоос эцсийн бүтээл хүртэл шат дараалан илгээж, багш, ангийн найзууд нь үнэлж, эцэг эх нь явцыг
          нь хардаг систем. Одоогийн анги: <b>{cls?.name}</b> ({students.length} сурагч).
        </p>
      </header>

      <Section no={1} title="Эхний 15 минут — тохируулга" lead="Шинэ анги эхлүүлэхэд дараалан хийх зүйлс.">
        <Step n="1" title="Нэвтрэх">
          <b>/teacher</b> хаягаар орж нууц үгээ оруулна. Ангийн багш зөвхөн өөрийн ангиа, админ багш бүх ангийг хардаг (дээд талын сонголтоор
          ажиллах ангиа сольно).
        </Step>
        <Step n="2" title="Сурагчдаа нэмэх">
          <b>👥 Сурагчид ба код</b> → нэрсийг мөр бүрт нэгээр нь (Excel-ээс хуулж болно) → <b>Нэмэх</b>. Хүүхэд бүрт 6 оронтой нэвтрэх код
          автоматаар үүснэ.
        </Step>
        <Step n="3" title="Хуваариа тохируулах">
          <b>🗓 Хуваарь</b> → шат бүрийн нэр, төрөл (зураг/текст), эхлэх–дуусах огноо, дуусах цаг, оноог тааруулна. Шат нэмж, хасаж болно.
          Төгсгөлд нь <b>Хадгалах</b> дарна.
        </Step>
        <Step n="4" title="Кодуудыг хэвлэж тараах">
          <b>🖨 Сурагчийн код хэвлэх</b> → хайчилж хүүхэд бүрт нь өгнө. Сурагч <b>/login</b> хаягаар орж кодоо оруулна.
        </Step>
        <Step n="5" title="Эцэг эхийн QR тараах">
          <b>👨‍👩‍👧 Эцэг эхийн QR хэвлэх</b> → карт бүрийг зөв эцэг эхэд нь өгнө. QR уншуулахад тэр хүүхдийн явцын тайлан нээгдэнэ.
        </Step>
        <Note tone="rose">
          <b>Анхаар:</b> QR карт болон нэвтрэх кодыг нэртэй нь тааруулж өгнө үү. Буруу хүнд өгвөл тэр хүн өөр хүүхдийн мэдээллийг харна. Эндүүрвэл
          тухайн сурагчийн хуудаснаас <b>🔄 Шинэ код</b> дарахад хуучин нь шууд хүчингүй болно.
        </Note>
      </Section>

      <Section no={2} title="Хуваарь ба хугацаа" lead="🗓 Хуваарь хэсэг — системийн зүрх нь энэ.">
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed">
          <li>
            Шат бүр <b>эхлэх өдрийн 00:00-оос дуусах өдрийн 23:59</b> хүртэл нээлттэй. <b>Дуусах цаг</b> бичвэл (жишээ нь 20:00) тэр цагт хаагдана.
          </li>
          <li>
            Хугацаа дуусмагц сурагч <b>оруулах ч, засах ч боломжгүй</b> болно. Энэ нь зориуд хатуу — сүүлийн мөчид хуулах, бусдынхыг харах
            боломжийг хаана.
          </li>
          <li>
            <b>🌐 Нийтлэх шат</b> гэж тэмдэглэсэн шатны бүтээлийг л нүүр хуудсанд нийтлэх боломжтой (даалгавар тус бүрт нэг).
          </li>
          <li>
            <b>⏰ Анхны хугацаа</b> — хугацаа нь дуусчихсан шатны огноог хойшлуулбал анхны хугацаа нь автоматаар тэмдэглэгдэж, түүнээс хойш
            оруулсан ажил <b>&quot;хоцорсон&quot;</b> гэж бүртгэгдэнэ. Хэрэггүй бол мөрийн баруун талын <b>✖</b> дарж цуцална (бүгд хугацаандаа
            гэж тооцогдоно).
          </li>
          <li>
            <b>🔓 Нөхөлт</b> — хугацаа дууссан шатыг дахин онгойлгоно. Зөвхөн <b>илгээгээгүй (эсвэл хоцорсон)</b> хүүхдүүд оруулна; хугацаандаа
            илгээсэн ажил түгжээтэй хэвээр. Оруулсан ажил нь ⏰ хоцорсон гэж тэмдэглэгдэнэ. Нөхөлтийг хаахад дахин түгжигдэнэ.
          </li>
          <li>
            <b>➕ Сунгалт</b> — нэг хүүхдэд (өвчтэй, гэр бүлийн шалтгаантай) тусад нь хугацаа сунгана: сурагчийн хуудас → <b>Хугацаа сунгах</b>.
            Сунгалт дотроо илгээсэн ажил хоцорсонд тооцогдохгүй.
          </li>
        </ul>
      </Section>

      <Section no={3} title="Өдөр тутмын ажил" lead="Самбар руу орвол юу хийхээ шууд харна.">
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed">
          <li>
            Дээд талын <b>сануулгын хайрцаг</b>: нээлттэй шатанд хэн илгээгээгүй, хугацаа нь дууссан шатанд хэн дутуу үлдсэн, хөндлөнгийн үнэлгээ
            хэн хийгээгүйг жагсаана. <b>📋 Нэрс хуулах</b> дарж ангийн групп рүү сануулга явуулж болно.
          </li>
          <li>
            <b>📊 Явц ба оноо</b> — бүх сурагч × бүх шатны хүснэгт. Нүд бүр дээр дарвал тухайн бүтээл нээгдэнэ. Ирц/идэвхийн оноо ({ATTENDANCE_MAX}
            хүртэл), нэмэлт оноог энд шууд бичнэ. <b>Excel (CSV)</b> болгож татаж болно.
          </li>
          <li>
            Бүтээл дээр: үг сонгоод <b>сэтгэгдэл</b> үлдээнэ, <b>⭐ хэвшмэл сэтгэгдэл</b>-ээс түргэн сонгоно, <b>💡 Санал болгох оноо</b> дарвал
            шалгуурын үнэлгээнээс тооцсон оноог (найзуудынх 75%, өөрийнх 25%) бөглөнө — эцсийн шийдвэр багшийнх.
          </li>
          <li>
            <b>🕘 Хувилбарууд</b> — хүүхэд хэдэн удаа засаж илгээсэн, юу нэмж хассаныг өнгөөр нь харуулна. Хэн ажилласан, хэн сүүлийн мөчид
            хуулсан нь энд мэдэгдэнэ.
          </li>
          <li>
            <b>📝 Илгээгээгүй ноорог</b> — хүүхэд бичсэн ч &quot;Илгээх&quot; дараагүй бол багшид ноорог нь харагдана. Шударга гэж үзвэл
            <b> Ноорогийг хүлээн авах</b> дарж илгээсэнд тооцуулж болно.
          </li>
        </ul>
      </Section>

      <Section no={4} title="Хөндлөнгийн ба өөрийн үнэлгээ" breakBefore>
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed">
          <li>
            Шатны хугацаа дуусмагц хүүхэд бүрт ангийн <b>{PEERS_PER_STUDENT} найзын</b> бүтээл автоматаар оногдоно. Хэн хэнийг үнэлэх нь
            тогтмол, <b>нэр нь нууц</b> (хүүхдүүд бие биенийхээ нэрийг харахгүй).
          </li>
          <li>
            Үнэлгээ <b>{PEER_REVIEW_DAYS} хоног</b> нээлттэй. Хүүхэд шалгуурын хуудсаар үнэлж, сайн тал ба зөвлөгөөгөө бичнэ. Хоцорч нөхсөн ажил
            хуваарилалтад ордоггүй (бусдын даалгавар хөдлөхгүйн тулд).
          </li>
          <li>
            <b>👥 Хөндлөнгийн үнэлгээ</b> табаас хэн хийсэн, хэн хийгээгүйг харна — энэ нь оноо тавихад ашигтай.
          </li>
        </ul>
      </Section>

      <Section no={5} title="Хуулбар шалгах">
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed">
          <li>
            <b>🔍 Хуулбар шалгах</b> — хоёр сурагчийн бичвэрт ижил 5 үгийн хэллэг 20%-иас дээш давхцвал жагсаана. Энэ нь <b>заавал хуулсан гэсэн
            үг биш</b> — өөрөө уншиж шийднэ.
          </li>
          <li>
            Мөн <b>хуулж тавьсан</b> (paste) тэмдэгтийн хэмжээг тоолно: бичвэрийнхээ талаас илүүг хуулж тавьсан бол энд гарна.
          </li>
          <li>Ноорог-1 нь гараар бичсэн зургаараа ордог нь өөрөө хуулбараас сэргийлэх хамгийн сайн хамгаалалт.</li>
        </ul>
      </Section>

      <Section no={6} title="Нийтлэх">
        <p className="text-[15px] leading-relaxed">
          <b>📰 Нийтлэх</b> таб → эцсийн бүтээлүүдээс сонгоод <b>Нийтлэх</b> дарна. Нийтэлсэн бүтээл нүүр хуудсанд <b>интернэтэд бүх хүнд</b>
          харагдана, тиймээс:
        </p>
        <ul className="list-disc space-y-1 pl-5 text-[15px] leading-relaxed">
          <li>Нэрийг нь хэрхэн харуулахаа сонгоно: <b>товчилсон</b> (Б. Болд, анхдагч), бүтэн нэр, эсвэл нэргүй.</li>
          <li>Зөвхөн <b>хугацаа дууссаны дараа</b> нийтлэх боломжтой (бусад хүүхэд хуулахаас сэргийлнэ).</li>
          <li>Нийтэлснийг буцааж <b>хаах</b> боломжтой. Уншсан тоо нь тайланд харагдана.</li>
        </ul>
      </Section>

      <Section no={7} title="Эцэг эхтэй харилцах" breakBefore>
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed">
          <li>
            <b>QR карт / урилгын код</b> — эцэг эх утсаараа QR уншуулах, эсвэл <b>/parent</b> хаягт 8 тэмдэгт кодоо оруулахад зөвхөн өөрийн
            хүүхдийн тайлан нээгдэнэ. Нэвтрэх, бүртгүүлэх шаардлагагүй.
          </li>
          <li>
            Тайланд: онооны хүснэгт, илгээсэн огноо (хугацаандаа эсэх), гар бичмэл ноорогийн зураг, ноорогоос эцсийн бүтээл хүртэл юу сайжруулсан
            (нэмсэн/хассан үг өнгөөр), багшийн сэтгэгдэл, уншсан тоо. Эцэг эх хэвлэх эсвэл PDF болгож болно.
          </li>
          <li>
            <b>💌 Зөвлөгөө</b> — эцэг эх тайлантай танилцаад хүүхдэдээ захиа бичнэ. Хүүхэд нь нэвтрэхдээ хамгийн эхэнд харна, та сурагчийн хуудас
            болон тайлан дээр уншина. Багш энд бичихгүй, зөвхөн уншина.
          </li>
          <li>Эцэг эхийн хуудас хайлтын системд индексгүй — зөвхөн кодтой хүн нээнэ.</li>
        </ul>
        <Note>
          Эцэг эхийн хурал дээр: <b>👨‍👩‍👧 Эцэг эхийн QR хэвлэх</b> хуудсыг хэвлээд карт тараа, тэндээ л утсаараа уншуулаад хүүхдийнхээ явцыг
          хараад зөвлөгөөгөө бичиж болно.
        </Note>
      </Section>

      <Section no={8} title="Оноо хэрхэн бүрддэг вэ">
        <table className="w-full border-collapse text-[15px]">
          <tbody>
            <tr>
              <td className="border border-slate-200 p-2">Хичээлийн ирц, тэмдэглэл, гэрийн даалгавар, идэвх оролцоо</td>
              <td className="border border-slate-200 p-2 text-center font-bold">{ATTENDANCE_MAX}</td>
            </tr>
            <tr>
              <td className="border border-slate-200 p-2">Шат бүрийн оноо (Хуваарь хэсэгт та өөрөө тогтооно)</td>
              <td className="border border-slate-200 p-2 text-center font-bold">нийлбэр</td>
            </tr>
            <tr>
              <td className="border border-slate-200 p-2">Нэмэлт оноо (сайн дурын ажил, бүтээл олон хүнд хүрсэн)</td>
              <td className="border border-slate-200 p-2 text-center font-bold">+</td>
            </tr>
          </tbody>
        </table>
        <p className="text-[15px] text-slate-600">
          Оноог зөвхөн багш тавина. Хүүхдийн өөрийн болон найзуудынх нь үнэлгээ нь зөвхөн <b>санал</b> болж харагдана.
        </p>
      </Section>

      <Section no={9} title="Тэмдэглэгээний утга">
        <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {ICONS.map(([icon, text]) => (
            <div key={icon} className="flex items-start gap-2 break-inside-avoid text-[15px]">
              <span className="w-6 shrink-0 text-center">{icon}</span>
              <span className="text-slate-700">{text}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section no={10} title="Нөөцлөх ба аюулгүй байдал">
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed">
          <li>
            <b>⬇️ Бүх өгөгдлийг татах (JSON)</b> — сард нэг удаа, улирлын эцэст заавал татаж хадгалаарай (сурагчид, бүтээл, хувилбар, сэтгэгдэл,
            үнэлгээ, зургийн холбоос).
          </li>
          <li>Нэвтрэх код, урилгын кодыг мессежээр олноор нь бүү тарааарай — хүн бүрт тусад нь өгнө.</li>
          <li>Сурагч устгавал түүний бүх бүтээл, сэтгэгдэл хамт устана — буцаах боломжгүй.</li>
          <li>Нууц үгээ бусад багштай хуваалцахгүй. Шинэ багшид админ хэсгээс тусад нь нууц үг үүсгэж өгнө.</li>
        </ul>
      </Section>

      <Section no={11} title="Түгээмэл асуудал" breakBefore>
        <div className="flex flex-col gap-3 text-[15px] leading-relaxed">
          <div className="break-inside-avoid">
            <b>Хүүхэд кодоо мартсан / алдсан</b>
            <div className="text-slate-700">
              Сурагчид ба код → тухайн мөрөөс <b>✏️ Код оруулах</b> (хуучин картынх нь кодыг буцааж бичих) эсвэл <b>🔄 Шинэ код</b>.
            </div>
          </div>
          <div className="break-inside-avoid">
            <b>Хүүхэд хугацаандаа илгээж амжаагүй</b>
            <div className="text-slate-700">
              Шалтгаан нь хүндэтгэх бол <b>Хугацаа сунгах</b> (тухайн нэг хүүхдэд, хоцорсонд тооцогдохгүй). Бүх дутуу хүүхдэд нэг дор боломж өгөх
              бол <b>🔓 Нөхөлт нээх</b> (ажил нь ⏰ хоцорсон гэж тэмдэглэгдэнэ). Дуусахад нь <b>🔒 Нөхөлтийг хаах</b>.
            </div>
          </div>
          <div className="break-inside-avoid">
            <b>Хуваарийг хойшлуулсан ч хоцорсныг нь мэдмээр байна</b>
            <div className="text-slate-700">
              Ямар ч юм хийх шаардлагагүй — дууссан шатыг хойшлуулахад <b>⏰ анхны хугацаа</b> нь автоматаар тэмдэглэгдэж, түүнээс хойшхи нь
              хоцорсон болно. Шаардлагагүй бол ✖ дарж цуцална.
            </div>
          </div>
          <div className="break-inside-avoid">
            <b>Зураг орохгүй байна</b>
            <div className="text-slate-700">
              Зураг утсан дээрээ шахагдаад илгээгддэг — интернэт сул бол хэдэн секунд хүлээнэ. 10 хүртэл хуудас оруулна. Шат хаагдсан бол товч нь
              идэвхгүй байна.
            </div>
          </div>
          <div className="break-inside-avoid">
            <b>Эцэг эх кодоо алдсан / буруу хүнд очсон</b>
            <div className="text-slate-700">
              Сурагчийн хуудас → <b>👨‍👩‍👧 Эцэг эхэд өгөх QR</b> → <b>🔄 Шинэ код</b>. Хуучин код, хэвлэсэн QR тэр дор ажиллахаа болино.
            </div>
          </div>
          <div className="break-inside-avoid">
            <b>Хүүхэд &quot;бичсэн зүйл минь алга&quot; гэж байна</b>
            <div className="text-slate-700">
              Бичсэн зүйл 2-3 секунд тутам автоматаар хадгалагддаг. Сурагчийн хуудаснаас <b>📝 Илгээгээгүй ноорог</b> байгаа эсэхийг хараарай.
            </div>
          </div>
        </div>
      </Section>

      <footer className="mt-10 border-t border-slate-200 pt-4 text-sm text-slate-500">
        Хүүхдэд өгөх заавар: сурагч нэвтрэхэд автоматаар гарна, дараа нь <b>❓ Заавар</b> товчоор дахин нээнэ. Сурагчийн карт дээр ч товч заавар
        хэвлэгддэг.
      </footer>
    </div>
  );
}
