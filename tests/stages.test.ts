import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_STAGES, peerReviewEnd, sanitizeStages, stageEnd, stageStart, windowState, type Stage } from "../lib/stages.ts";

// Багш хуваариа өөрчилдөг тул туршилт DEFAULT_STAGES-ийн огноонд биш, өөрийн шатанд үндэслэнэ
const stage: Stage = {
  id: "test-1",
  assignment: "article",
  label: "Ноорог",
  kind: "image",
  start: "2026-10-05",
  end: "2026-10-09",
  max: 10,
};
const at = (s: string) => new Date(s);

test("windowState: эхлэхээс өмнө upcoming", () => {
  assert.equal(windowState(stage, null, at("2026-10-04T23:59:00+08:00")), "upcoming");
});

test("windowState: эхлэх өдрийн 00:00-оос дуусах өдрийн 23:59 хүртэл open", () => {
  assert.equal(windowState(stage, null, at("2026-10-05T00:00:00+08:00")), "open");
  assert.equal(windowState(stage, null, at("2026-10-09T23:59:59+08:00")), "open");
});

test("windowState: дууссаны дараа closed", () => {
  assert.equal(windowState(stage, null, at("2026-10-10T00:00:00+08:00")), "closed");
});

test("windowState: сунгалт хугацааг уртасгана, богиносгохгүй", () => {
  const late = at("2026-10-11T12:00:00+08:00");
  assert.equal(windowState(stage, "2026-10-12T00:00:00+08:00", late), "open");
  assert.equal(windowState(stage, "2026-10-01T00:00:00+08:00", late), "closed");
  assert.equal(windowState(stage, "2026-10-01T00:00:00+08:00", at("2026-10-08T12:00:00+08:00")), "open");
});

test("windowState: дуусах цаг (endTime) заасан бол тэр цагт хаагдана", () => {
  const timed: Stage = { ...stage, endTime: "20:00" };
  assert.equal(windowState(timed, null, at("2026-10-09T19:59:00+08:00")), "open");
  assert.equal(windowState(timed, null, at("2026-10-09T20:01:00+08:00")), "closed");
});

test("stageStart / stageEnd / peerReviewEnd", () => {
  assert.equal(stageStart(stage).toISOString(), "2026-10-04T16:00:00.000Z");
  assert.equal(stageEnd(stage).toISOString(), "2026-10-09T15:59:59.999Z");
  assert.equal(peerReviewEnd(stage).getTime() - stageEnd(stage).getTime(), 7 * 86400_000);
});

test("sanitizeStages: хоосон биш массив, анхны хуваарь хэвээр", () => {
  assert.deepEqual(sanitizeStages(DEFAULT_STAGES), DEFAULT_STAGES);
  assert.equal(sanitizeStages(null), null);
});

test("sanitizeStages: байхгүй огноог татгалзана", () => {
  const bad = (start: string, end: string) => sanitizeStages(DEFAULT_STAGES.map((s, i) => (i ? s : { ...s, start, end })));
  assert.equal(bad("2026-13-45", "2026-13-46"), null);
  assert.equal(bad("2026-02-30", "2026-03-01"), null);
  assert.equal(bad("2026-10-09", "2026-10-05"), null); // эхлэх нь дуусахаас хойш
  assert.ok(bad("2026-10-05", "2026-10-09"));
});

test("sanitizeStages: id, төрөл хэвээр; хэт их оноог татгалзана", () => {
  const out = sanitizeStages(DEFAULT_STAGES.map((s) => ({ ...s, kind: "text" })))!;
  assert.deepEqual(
    out.map((s) => s.id),
    DEFAULT_STAGES.map((s) => s.id)
  );
  assert.deepEqual(
    out.map((s) => s.kind),
    DEFAULT_STAGES.map(() => "text")
  );
  // 0-100-аас гадуур оноо — хуваарь бүхэлдээ татгалзана (багшид алдаа харуулна)
  assert.equal(sanitizeStages(DEFAULT_STAGES.map((s) => ({ ...s, max: 1000 }))), null);
  assert.equal(sanitizeStages(DEFAULT_STAGES.map((s) => ({ ...s, max: -1 }))), null);
});

test("sanitizeStages: нөхөлт ба анхны хугацааг хадгална", () => {
  const out = sanitizeStages([{ ...stage, catchup: true, lateAfter: "2026-10-09T15:59:59.999Z" }])!;
  assert.equal(out[0].catchup, true);
  assert.equal(out[0].lateAfter, "2026-10-09T15:59:59.999Z");
  // Нөхөлт тэмдэглээгүй бол талбар нь бүр байхгүй (хуваарь цэвэр хадгалагдана)
  assert.equal(sanitizeStages([stage])![0].catchup, undefined);
});
