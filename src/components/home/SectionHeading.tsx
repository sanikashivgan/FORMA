import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Props {
  eyebrow: string;
  title: string;
  id: string;
  href?: string;
  linkLabel?: string;
}

export function SectionHeading({ eyebrow, title, id, href, linkLabel }: Props) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6 sm:mb-10">
      <div>
        <p className="eyebrow mb-3">{eyebrow}</p>
        <h2 id={id} className="text-balance text-3xl font-semibold sm:text-4xl lg:text-5xl">{title}</h2>
      </div>
      {href ? (
        <Link href={href} className="hidden min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-accent2 hover:underline sm:inline-flex">
          {linkLabel} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
