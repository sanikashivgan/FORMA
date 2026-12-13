"use client";

import { Check } from "lucide-react";
import { useId, useState } from "react";
import { emailSchema } from "@/lib/schemas";

export function Newsletter() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  return (
    <section aria-labelledby="newsletter-title" className="container-page py-16 sm:py-24">
      <div className="grid items-center gap-8 rounded-[2rem] border border-line bg-surface2/40 p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
        <div>
          <p className="eyebrow mb-3">Stay in the loop</p>
          <h2 id="newsletter-title" className="text-3xl font-semibold sm:text-4xl">New drops, never noise.</h2>
          <p className="mt-3 max-w-md text-sm text-muted">This is a UI demo: your email is checked in the browser and never sent, saved or shared.</p>
        </div>
        {done ? (
          <p role="status" className="flex items-center gap-3 rounded-2xl border border-accent2/40 bg-bg px-5 py-4 text-sm">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent2 text-bg"><Check className="size-4" aria-hidden="true" /></span>
            Demo only: thanks, nothing was submitted or stored.
          </p>
        ) : (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const r = emailSchema.safeParse(email);
              if (!r.success) return setError(r.error.issues[0]?.message ?? "Enter a valid email address.");
              setError(null);
              setDone(true);
            }}
          >
            <label htmlFor={id} className="mb-2 block text-sm font-medium">Email address</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input id={id} type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined} className="field flex-1" />
              <button type="submit" className="btn-primary">Subscribe (demo)</button>
            </div>
            {error ? <p id={`${id}-err`} role="alert" className="mt-2 text-sm text-[#FF8A96]">{error}</p> : null}
          </form>
        )}
      </div>
    </section>
  );
}
