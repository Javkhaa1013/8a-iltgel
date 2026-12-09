"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ALIGNS, classesOf, decode, encode, type Align } from "@/lib/format";

// Word шиг энгийн бичвэр засварлагч: догол мөр бүрийг голлуулах, зүүн/баруун талд нь аваачих,
// тэгшлэх, догол мөрийн зай авах/авахгүй болгох. Бичвэр нь энгийн текст хэвээр хадгалагдаж,
// хэлбэр нь тусдаа массив болж явна (lib/format.ts) — сэтгэгдэл, хуулбар шалгалт эвдрэхгүй.

type Props = {
  value: string;
  format: string[];
  onChange: (body: string, format: string[]) => void;
  onPasteText?: (chars: number) => void;
  readOnly?: boolean;
  placeholder?: string;
  /** Утга гаднаас солигдоход (жишээ нь өмнөх шатнаас хуулахад) өөрчилнө */
  resetKey?: string | number;
};

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const clean = (t: string) => t.replace(/ /g, " ").replace(/\r\n?/g, "\n");

function toHtml(body: string, format: string[]) {
  const parts = clean(body)
    .split("\n")
    .filter((p) => p.trim());
  if (!parts.length) return "<p><br></p>";
  return parts
    .map((p, i) => {
      const cls = classesOf(format[i]);
      return cls ? `<p class="${cls}">${esc(p)}</p>` : `<p>${esc(p)}</p>`;
    })
    .join("");
}

function codeOf(el: HTMLElement) {
  const a = ALIGNS.find((x) => el.classList.contains(`al-${x.code}`))?.code ?? null;
  const ind = el.classList.contains("ind-1") ? true : el.classList.contains("ind-0") ? false : null;
  return encode(a, ind);
}

function setCode(el: HTMLElement, code: string) {
  const keep = Array.from(el.classList).filter((c) => !c.startsWith("al-") && !c.startsWith("ind-"));
  el.className = [...keep, ...classesOf(code).split(" ")].filter(Boolean).join(" ");
  if (!el.className) el.removeAttribute("class");
}

/** Анхны байдлаар эхний догол мөр зайгүй, бусад нь зайтай; голлуулсан, баруун талын мөр зайгүй */
function hasIndent(el: HTMLElement, index: number) {
  const { align, indent } = decode(codeOf(el));
  if (indent !== null) return indent;
  if (align === "c" || align === "r") return false;
  return index > 0;
}

function blocksOf(root: HTMLElement) {
  return Array.from(root.children).filter((n): n is HTMLElement => n instanceof HTMLElement && n.tagName !== "BR");
}

function selectedBlocks(root: HTMLElement) {
  const sel = typeof window === "undefined" ? null : window.getSelection();
  if (!sel || !sel.rangeCount) return [];
  const range = sel.getRangeAt(0);
  if (!root.contains(range.commonAncestorContainer)) return [];
  return blocksOf(root).filter((el) => range.intersectsNode(el));
}

/** Засварлагчийн DOM-оос бичвэр ба хэлбэрийг уншина */
function readDom(root: HTMLElement) {
  const lines: string[] = [];
  const fmt: string[] = [];
  const add = (raw: string, code: string) => {
    for (const line of clean(raw).split("\n")) {
      if (!line.trim()) continue;
      lines.push(line);
      fmt.push(code);
    }
  };
  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) add(node.textContent ?? "", "--");
    else if (node instanceof HTMLElement) {
      // <br> агуулаагүй бол textContent хурдан (innerText нь зураглалыг дахин тооцдог)
      const text = node.querySelector("br") ? node.innerText : (node.textContent ?? "");
      add(text, codeOf(node));
    }
  }
  return { body: lines.join("\n"), format: fmt };
}

function AlignIcon({ a }: { a: Align }) {
  return (
    <svg viewBox="0 0 16 12" className="h-4 w-4" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => {
        const len = a === "j" || i % 2 === 0 ? 14 : 8.5;
        const x = a === "c" ? (16 - len) / 2 : a === "r" ? 15 - len : 1;
        return <rect key={i} x={x} y={1 + i * 3} width={len} height={1.6} rx={0.8} fill="currentColor" />;
      })}
    </svg>
  );
}

export default function RichEditor({ value, format, onChange, onPasteText, readOnly = false, placeholder = "", resetKey = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef(onChange);
  cb.current = onChange;
  const lastBlock = useRef<HTMLElement | null>(null);
  const [cur, setCur] = useState<{ align: Align | null; indent: boolean }>({ align: null, indent: false });

  const emit = useCallback(() => {
    const root = ref.current;
    if (!root) return;
    const { body, format: f } = readDom(root);
    root.dataset.empty = body.trim() ? "false" : "true";
    cb.current(body, f);
  }, []);

  // Анх ачаалах / гаднаас бичвэр солигдох үед
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    try {
      document.execCommand("defaultParagraphSeparator", false, "p");
    } catch {}
    root.innerHTML = toHtml(value, format);
    root.dataset.empty = value.trim() ? "false" : "true";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  // Товчнууд аль догол мөр дээр байгааг харуулна
  const sync = useCallback(() => {
    const root = ref.current;
    if (!root) return;
    const picked = selectedBlocks(root);
    const el = picked[0];
    if (!el) return;
    lastBlock.current = el;
    setCur({ align: decode(codeOf(el)).align, indent: hasIndent(el, blocksOf(root).indexOf(el)) });
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", sync);
    return () => document.removeEventListener("selectionchange", sync);
  }, [sync]);

  function apply(next: (code: string, el: HTMLElement, index: number) => string) {
    const root = ref.current;
    if (!root || readOnly) return;
    let targets = selectedBlocks(root);
    if (!targets.length && lastBlock.current && root.contains(lastBlock.current)) targets = [lastBlock.current];
    if (!targets.length) targets = blocksOf(root).slice(0, 1);
    const all = blocksOf(root);
    targets.forEach((el) => setCode(el, next(codeOf(el), el, all.indexOf(el))));
    const first = targets[0];
    if (first) setCur({ align: decode(codeOf(first)).align, indent: hasIndent(first, all.indexOf(first)) });
    emit();
  }

  const setAlign = (a: Align) =>
    apply((code) => {
      const d = decode(code);
      return encode(d.align === a ? null : a, d.indent);
    });

  const toggleIndent = () =>
    apply((code, el, index) => {
      const d = decode(code);
      return encode(d.align, !hasIndent(el, index));
    });

  const btn = (on: boolean) =>
    `grid h-9 w-9 place-items-center rounded-lg transition ${on ? "bg-violet-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-violet-50 hover:text-violet-700"}`;

  return (
    <div>
      {!readOnly && (
        <div className="no-print mt-2 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-50 p-1.5">
          {ALIGNS.map((a) => (
            <button
              key={a.code}
              type="button"
              title={a.label}
              aria-label={a.label}
              aria-pressed={cur.align === a.code}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setAlign(a.code)}
              className={btn(cur.align === a.code)}
            >
              <AlignIcon a={a.code} />
            </button>
          ))}
          <span className="mx-1 h-6 w-px bg-slate-200" />
          <button
            type="button"
            title="Догол мөрийн зай авах / авахгүй"
            aria-pressed={cur.indent}
            onMouseDown={(e) => e.preventDefault()}
            onClick={toggleIndent}
            className={`flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-bold transition ${
              cur.indent ? "bg-violet-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-violet-50 hover:text-violet-700"
            }`}
          >
            <span className="text-base leading-none">¶</span> Догол мөр
          </button>
          <span className="ml-auto pr-1 text-xs text-slate-400">Шинэ догол мөр = Enter</span>
        </div>
      )}
      <div
        ref={ref}
        contentEditable={!readOnly}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Нийтлэлийн бичвэр"
        spellCheck
        data-placeholder={placeholder}
        onInput={emit}
        onBlur={emit}
        onMouseUp={sync}
        onKeyUp={sync}
        onPaste={(e) => {
          const text = e.clipboardData.getData("text/plain");
          e.preventDefault();
          onPasteText?.(text.length);
          document.execCommand("insertText", false, clean(text));
          emit();
        }}
        className="article-prose rich-editor mt-2 w-full rounded-xl bg-slate-50 p-3 focus:bg-white focus:ring-2 focus:ring-violet-200 sm:p-4"
      />
    </div>
  );
}
