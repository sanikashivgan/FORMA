import Link from "next/link";

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} aria-label="FORMA home" className="group inline-flex items-center gap-2.5">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-90">
        <rect x="1.5" y="1.5" width="23" height="23" rx="7" fill="none" stroke="#397BFF" strokeWidth="2" />
        <path d="M8 18V8h10M8 13h7" fill="none" stroke="#36D9E8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="font-display text-xl font-bold tracking-[0.2em]">FORMA</span>
    </Link>
  );
}
