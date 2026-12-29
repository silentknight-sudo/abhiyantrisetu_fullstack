export interface LegalSection {
  title: string;
  body: string[];
}

export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16" lang="en-IN">
      <h1 className="text-3xl leading-tight text-setu-navy sm:text-4xl">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-setu-muted">{intro}</p>
      {sections.map((s) => (
        <section key={s.title} className="mt-8">
          <h2 className="text-xl text-setu-navy">{s.title}</h2>
          {s.body.map((p) => (
            <p key={p} className="mt-2 leading-relaxed">
              {p}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}
