import { test } from "node:test";
import assert from "node:assert/strict";
import { classesOf, decode, encode, normalizeFormat } from "../lib/format.ts";

test("decode/encode: эгнүүлэлт ба догол мөр", () => {
  assert.deepEqual(decode("c0"), { align: "c", indent: false });
  assert.deepEqual(decode("j1"), { align: "j", indent: true });
  assert.deepEqual(decode("--"), { align: null, indent: null });
  assert.deepEqual(decode(undefined), { align: null, indent: null });
  // Буруу утгыг анхны хэлбэр гэж үзнэ
  assert.deepEqual(decode("zz"), { align: null, indent: null });
  assert.equal(encode("c", false), "c0");
  assert.equal(encode(null, true), "-1");
  assert.equal(encode(null, null), "--");
  // Код → задлах → код: хэвээрээ
  for (const code of ["l0", "c1", "r-", "j1", "--"]) assert.equal(encode(decode(code).align, decode(code).indent), code);
});

test("classesOf: CSS класс", () => {
  assert.equal(classesOf("c0"), "al-c ind-0");
  assert.equal(classesOf("-1"), "ind-1");
  assert.equal(classesOf("--"), "");
  assert.equal(classesOf(undefined), "");
});

test("normalizeFormat: буруу утга, уртыг цэгцэлнэ", () => {
  // Догол мөрийн тоотой тааруулж тайрч, дутууг нь анхны хэлбэрээр нөхнө
  assert.deepEqual(normalizeFormat(["c0", "l1", "r0"], 2), ["c0", "l1"]);
  assert.deepEqual(normalizeFormat(["c0"], 3), ["c0"]);
  assert.deepEqual(normalizeFormat(["--", "c0", "--"], 3), ["--", "c0"]);
  // Эвдэрсэн өгөгдөл программыг унагаахгүй
  assert.deepEqual(normalizeFormat("хакердсан"), []);
  assert.deepEqual(normalizeFormat([1, null, "<script>"], 2), []);
  assert.deepEqual(normalizeFormat([1, "c"], 2), ["--", "c-"]);
  // Хэт урт жагсаалтыг таслана
  assert.equal(normalizeFormat(new Array(5000).fill("c0")).length, 2000);
});
