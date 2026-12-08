import { test } from "node:test";
import assert from "node:assert/strict";
import { paragraphs } from "../lib/textTools.ts";
import { qrPath } from "../lib/qr.ts";

test("paragraphs: догол мөрүүдэд хуваана", () => {
  assert.deepEqual(paragraphs("Нэг.\n\nХоёр.\nГурав."), ["Нэг.", "Хоёр.", "Гурав."]);
  assert.deepEqual(paragraphs("  зайтай  \r\n\r\n\r\n  хоёр  "), ["зайтай", "хоёр"]);
  assert.deepEqual(paragraphs(""), []);
  assert.deepEqual(paragraphs("\n\n\n"), []);
});

test("qrPath: QR кодын хэмжээ ба хүрээ", () => {
  const short = qrPath("https://a.mn/parent?k=ABCD2345");
  // 1-р хувилбар 21 модуль; хаяг урт бол дээш хувилбар сонгоно. Хүрээ хоёр талд 2 модуль.
  assert.ok(short.size >= 25 && short.size % 4 === 1, `санамсаргүй хэмжээ: ${short.size}`);
  // Зүүн дээд булангийн тэмдэг (finder pattern) хар — хүрээний дараа шууд
  assert.ok(short.d.startsWith("M2 2h1v1h-1z"), short.d.slice(0, 40));
  // Нэг текст — үргэлж ижил зураг
  assert.equal(qrPath("https://a.mn/parent?k=ABCD2345").d, short.d);
  // Өөр код — өөр зураг
  assert.notEqual(qrPath("https://a.mn/parent?k=ABCD2346").d, short.d);
});

test("qrPath: урт хаяг ч багтана", () => {
  const long = qrPath("https://iltgel-8a-example-long-host.vercel.app/parent?k=QWERTY78");
  assert.ok(long.size > 25);
  assert.ok(long.d.length > 1000);
});
