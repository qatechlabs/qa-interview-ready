import Link from "next/link";
import { LEVELS, TOPICS } from "@/content/meta";
import { questionsForLevel, allQuestions } from "@/content";
import { FREE_PER_LEVEL, formatPrice } from "@/lib/config";
import { InterviewDemo } from "@/components/InterviewDemo";

const ICONS: Record<string, React.ReactNode> = {
  path: <><circle pathLength={1} cx="5" cy="19" r="2" /><circle pathLength={1} cx="12" cy="12" r="2" /><circle pathLength={1} cx="19" cy="5" r="2" /><path pathLength={1} d="M6.5 17.5l4-4M13.5 10.5l4-4" /></>,
  clock: <><circle pathLength={1} cx="12" cy="13" r="8" /><path pathLength={1} d="M12 9v4l2.5 2.5M9 2h6" /></>,
  code: <><path pathLength={1} d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" /></>,
  mic: <><rect pathLength={1} x="9" y="2" width="6" height="12" rx="3" /><path pathLength={1} d="M5 11a7 7 0 0 0 14 0M12 18v4" /></>,
  lab: <><path pathLength={1} d="M9 2h6M10 2v6l-5.5 10a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 8V2M7.5 14h9" /></>,
};

export default function Home() {
  const total = allQuestions().length;
  const first = questionsForLevel("fresher")[0];
  // Three real, free questions for the opening demo: the shortest-answered free one from three levels.
  const demo = (["fresher", "mid", "senior"] as const).flatMap((id) => {
    const q = questionsForLevel(id).filter((x) => x.free && x.q.length < 90).sort((a, b) => a.a60.length - b.a60.length)[0];
    return q ? [{ id: q.id, q: q.q, a60: q.a60, level: LEVELS.find((l) => l.id === id)?.name ?? id }] : [];
  });
  return (
    <div className="space-y-16">
      <section className="pt-6 text-center sm:pt-12">
        <svg width="0" height="0" className="absolute" aria-hidden="true"><defs><linearGradient id="qa-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3cc596" /><stop offset="1" stopColor="#8f76f2" /></linearGradient></defs></svg>
        <span className="chip mb-4 rise-chip">For QA engineers, from fresher to test architect</span>
        <h1 className="rise mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl" aria-label="Walk into your QA interview ready.">
          {"Walk into your QA interview ready.".split(" ").map((w, i) => <span key={i} aria-hidden="true" style={{ "--i": i } as React.CSSProperties}>{w} </span>)}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg muted">
          Pick your experience level and follow a study path built in the order you should prepare. Every answer gives you a
          60-second version to say out loud, then the explanation, a real example and working code.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="#levels" className="btn btn-primary !px-6 !py-3 text-base">Choose your level</Link>
          {first && <Link href={`/q/${first.id}`} className="btn btn-ghost !px-6 !py-3 text-base">Try a free question</Link>}
        </div>
        <p className="mt-4 text-sm muted">{total} questions, the first {FREE_PER_LEVEL} of every level free, no sign-up</p>
        {demo.length > 0 && <InterviewDemo items={demo} />}
      </section>

      <section id="levels" className="scroll-mt-20">
        <h2 className="mb-1 text-2xl font-bold">Choose your level</h2>
        <p className="mb-6 muted">Questions are ordered as a preparation path for each level, from basics to the hard ones.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LEVELS.map((l) => {
            const n = questionsForLevel(l.id).length;
            return (
              <Link key={l.id} href={`/levels/${l.id}`} className="card card-tilt group flex flex-col p-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-lg font-semibold">{l.name}</h3>
                  <span className="text-sm muted">{l.years}</span>
                </div>
                <p className="mt-2 flex-1 text-sm muted">{l.blurb}</p>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="muted">{n} questions</span>
                  <span className="font-semibold accent group-hover:underline">Start path →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {([
          ["path", "Ordered, not random", "Each level is a study path. Concepts build on each other, so you prepare the way interviewers think.", null, null],
          ["clock", "60-second answers", "A crisp spoken answer first, with a timer to rehearse, then the deep explanation and example.", null, null],
          ["code", "Real code", "Java for Selenium and REST Assured, TypeScript for Playwright, Python, SQL, YAML and more.", null, null],
          ["mic", "Mock interviews", "Timed rounds that score you, track weak topics and build your revision list automatically.", "/mock", "Try a round →"],
          ["lab", "Live coding labs", "Interview scenarios on a shop, an HR portal and a fashion store, plus real-site framework labs on saucedemo.com, OrangeHRM and AutomationExercise that run on GitHub Actions from a repo in your name.", "/labs", "Try a free lab →"],
        ] as [string, string, string, string | null, string | null][]).map(([icon, title, text, href, cta]) => (
          <div key={title} className="card p-5">
            <svg className="draw" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="url(#qa-grad)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[icon]}</svg>
            <h3 className="mt-2 font-semibold">{title}</h3>
            <p className="mt-1 text-sm muted">{text}</p>
            {href && <Link href={href} className="mt-2 inline-block text-sm font-semibold accent hover:underline">{cta}</Link>}
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">What's covered</h2>
        <div className="stagger flex flex-wrap gap-2">
          {Object.entries(TOPICS).map(([id, t], i) => (
            <Link key={id} href={`/search?topic=${id}`} style={{ "--i": i } as React.CSSProperties} className="chip !px-3 !py-1 !text-sm hover:underline">{t.name}</Link>
          ))}
        </div>
      </section>

      <section className="card flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex-1">
          <h2 className="text-xl font-bold">Unlock every level from {formatPrice()}</h2>
          <p className="mt-1 muted">One-time payment, lifetime access. Prep gives every answer; Pro adds the live coding labs; Architect adds building a framework from scratch.</p>
        </div>
        <Link href="/pricing" className="btn btn-primary !px-6 !py-3">See what's included</Link>
      </section>
    </div>
  );
}
