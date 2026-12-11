"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export interface DemoItem { id: string; q: string; a60: string; level: string }

/**
 * The opening demo: an interviewer's question is typed out, then the 60-second answer is "spoken"
 * word by word while the answer clock fills. Real questions and answers from the free part of each
 * level. Loops for ever, waits on hover or while a finger rests on it, and a tap on a dot jumps.
 * With reduced motion it simply shows the first question with its full answer.
 */
export function InterviewDemo({ items }: { items: DemoItem[] }) {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(0);   // characters of the question shown
  const [said, setSaid] = useState(0);     // words of the answer shown
  const [still, setStill] = useState(false);
  const hold = useRef(false);
  const quiet = useRef(0);
  const item = items[i];
  const words = item.a60.split(/\s+/);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStill(true); return; }
    let t = 0;
    let stop = false;
    let c = 0, w = 0, rest = 0;
    setTyped(0); setSaid(0);
    const step = () => {
      if (stop) return;
      const paused = document.hidden || hold.current || Date.now() < quiet.current;
      let wait = 60;
      if (c < item.q.length) { c = Math.min(item.q.length, c + 2); setTyped(c); wait = 34; }
      else if (w < words.length) { if (w === 0) wait = 500; w += 1; setSaid(w); wait = Math.max(wait, 95); }
      else if (paused) wait = 250;
      else if (rest < 4200) { rest += 250; wait = 250; }
      else { setI((n) => (n + 1) % items.length); return; }
      t = window.setTimeout(step, wait);
    };
    t = window.setTimeout(step, 500);
    return () => { stop = true; window.clearTimeout(t); };
  }, [i, item.q, item.a60, items.length, words.length]);

  const qShown = still ? item.q : item.q.slice(0, typed);
  const aShown = still ? words.length : said;
  const pct = Math.round((aShown / words.length) * 100);
  const secs = Math.round((aShown / words.length) * 60);

  return (
    <div
      className="ivd card mx-auto mt-10 max-w-3xl p-5 text-left sm:p-6"
      data-noreveal
      onMouseEnter={() => { hold.current = true; }}
      onMouseLeave={() => { hold.current = false; }}
      onTouchStart={() => { quiet.current = Date.now() + 12000; }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs muted">
        <span>A real question from the {item.level} path, free to open</span>
        <span className="flex gap-1.5" role="tablist" aria-label="Sample questions">
          {items.map((it, n) => (
            <button key={it.id} role="tab" aria-selected={n === i} aria-label={`Question ${n + 1} of ${items.length}`} onClick={() => { quiet.current = Date.now() + 12000; setI(n); }} className={`ivd-dot${n === i ? " is-on" : ""}`} />
          ))}
        </span>
      </div>
      <p className="mt-4 text-xs font-semibold accent">Interviewer asks</p>
      <p className="ivd-q mt-1 text-lg font-semibold sm:text-xl" aria-label={item.q}>
        <span aria-hidden="true">{qShown}</span>{!still && typed < item.q.length && <i className="ivd-caret" aria-hidden="true" />}
      </p>
      <div className="mt-4 flex items-center justify-between text-xs">
        <span className="font-semibold" style={{ color: "var(--a2l)" }}>Your 60-second answer</span>
        <span className="font-mono muted" aria-hidden="true">{secs >= 60 ? "1:00" : `0:${String(secs).padStart(2, "0")}`} / 1:00</span>
      </div>
      <div className="ivd-bar mt-1.5" aria-hidden="true"><b style={{ width: `${pct}%` }} /></div>
      <p className="ivd-a mt-3 text-sm leading-relaxed" aria-label={item.a60}>
        {words.map((wd, n) => <span key={n} aria-hidden="true" className={n < aShown ? "is-in" : ""}>{wd} </span>)}
      </p>
      <Link href={`/q/${item.id}`} className="mt-4 inline-block text-sm font-semibold accent hover:underline">Open the full answer with example and code</Link>
    </div>
  );
}
