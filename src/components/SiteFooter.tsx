import Link from "next/link";
import { SITE } from "@/lib/config";

const MAIN = "https://www.qatechlabs.com";

/** Same footer as www.qatechlabs.com: the closing invitation in a panel with a travelling light, the links beside it. */
export function SiteFooter() {
  const cols: { h: string; l: [string, string][] }[] = [
    { h: "Practise", l: [["/#levels", "Levels"], ["/practice", "Flashcards"], ["/mock", "Mock interview"], ["/labs", "Live labs"], ["/search", "Search"], ["/progress", "Progress"]] },
    { h: "QA Tech Labs", l: [[`${MAIN}/courses`, "Courses"], [`${MAIN}/batches`, "Upcoming batches"], [`${MAIN}/library`, "QA library"], [`${MAIN}/about`, "About the trainer"]] },
    { h: "Help", l: [["/pricing", "Pricing"], ["/contact", "Contact"], ["/refunds", "Refunds and cancellation"], ["/shipping", "Delivery policy"]] },
  ];
  return (
    <footer className="ft3" data-ft3>
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="ft3-main">
          <div className="ft3-pan"><div>
            <h2 className="ft3-t" aria-label="Rehearse one round today.">
              {["Rehearse", "one", "round", "today."].map((w, i) => <span key={w} aria-hidden="true" style={{ "--i": i } as React.CSSProperties}>{w} </span>)}
            </h2>
            <p className="mt-3 muted">A timed mock interview scores you and builds your revision list. The first questions of every level are free.</p>
            <div className="ft3-bt mt-6">
              <Link href="/mock" className="btn btn-primary">Start a mock interview</Link>
              <Link href="/#levels" className="btn btn-ghost">Choose your level</Link>
            </div>
          </div></div>
          <div className="ft3-grid">
            {cols.map((c) => (
              <nav key={c.h} aria-label={c.h}>
                <h3>{c.h}</h3>
                <ul>
                  {c.l.map(([href, label]) => (
                    <li key={href}>{href.startsWith("http") ? <a href={href} target="_blank" rel="noopener">{label}</a> : <Link href={href}>{label}</Link>}</li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="ft3-end">
          <p>© {new Date().getFullYear()} {SITE.businessName}. {SITE.name}.</p>
          <p className="ft3-clock"><i />Hyderabad <span data-ft3-clock>--:--</span> IST</p>
          <p className="ft3-legal">
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
          </p>
          <a href="#top" className="ft3-up" aria-label="Back to the top" data-ft3-up>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
