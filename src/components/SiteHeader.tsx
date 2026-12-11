import Link from "next/link";
import { SITE } from "@/lib/config";
import { getAccess } from "@/lib/access";
import { tier } from "@/lib/config";

export async function SiteHeader() {
  const access = await getAccess();
  const nav = [
    { href: "/#levels", label: "Levels" },
    { href: "/practice", label: "Flashcards" },
    { href: "/mock", label: "Mock interview" },
    { href: "/labs", label: "Live labs" },
    { href: "/search", label: "Search" },
    { href: "/progress", label: "Progress" },
  ];
  return (
    <header className="sticky top-0 z-20 border-b backdrop-blur" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 85%, transparent)" }}>
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={`QA Tech Labs, ${SITE.name}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/qa-mark.svg" alt="QA" width={45} height={26} className="h-[26px] w-auto" />
          <span className="-ml-1 text-[22px] leading-none tracking-tight"><b className="font-bold">Tech</b><span className="font-light">Labs</span></span>
          <span className="hidden border-l pl-2 text-sm muted sm:inline" style={{ borderColor: "var(--border)" }}>Interview Ready</span>
        </Link>
        <nav className="ml-auto hidden items-center gap-1 text-sm sm:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-md px-2.5 py-1.5 hover:bg-[var(--surface-2)]">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto sm:ml-0">
          {access ? (
            <Link href="/pricing" className="chip ml-1 whitespace-nowrap" style={{ color: "var(--good)" }} title={access.tier === "architect" ? "You have everything" : "Upgrade for the difference"}>✓ {tier(access.tier).name}</Link>
          ) : (
            <Link href="/pricing" className="btn btn-primary ml-1 whitespace-nowrap !px-3 !py-1.5">Unlock all</Link>
          )}
        </div>
      </div>
      <nav className="flex justify-around overflow-x-auto border-t px-2 text-sm sm:hidden" style={{ borderColor: "var(--border)" }}>
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className="whitespace-nowrap px-1.5 py-2 muted">{n.label === "Live labs" ? "Labs" : n.label.replace(" interview", "")}</Link>
        ))}
      </nav>
    </header>
  );
}
