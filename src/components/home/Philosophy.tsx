import { Reveal } from "../ui/Reveal";

const PRINCIPLES = [
  { n: "01", title: "Show the real object", body: "Every 3D view is a real glTF model you can rotate and zoom. Where we don’t have one, we say so and show an illustration instead." },
  { n: "02", title: "Design before decoration", body: "Quiet surfaces, tight typography and a single electric accent. Nothing moves unless it helps you understand the product." },
  { n: "03", title: "Honest by default", body: "FORMA is a frontend demo. Prices are fictional, ratings are demo data and checkout never touches real money." },
];

export function Philosophy() {
  return (
    <section id="philosophy" aria-labelledby="philosophy-title" className="container-page py-16 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <Reveal>
          <p className="eyebrow mb-4">Philosophy</p>
          <h2 id="philosophy-title" className="text-balance text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
            Products are{" "}
            <span className="text-muted">the beginning.</span>{" "}
            The experience is the <span className="text-accent2">design.</span>
          </h2>
        </Reveal>
        <ol className="space-y-8">
          {PRINCIPLES.map((p, i) => (
            <Reveal as="li" key={p.n} delay={i * 0.08} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-line pt-6">
              <span className="font-display text-sm text-accent2">{p.n}</span>
              <div>
                <h3 className="text-xl font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{p.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
