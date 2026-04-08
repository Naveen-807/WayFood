import Link from "next/link";

const highlights = [
  {
    title: "Donation listings",
    copy: "Publish surplus food with expiry, storage, and handling details that NGOs can trust."
  },
  {
    title: "NGO requests",
    copy: "Let NGOs request the right donation based on route, urgency, and meal need."
  },
  {
    title: "Pickup tracking",
    copy: "Keep every handoff visible from request to collection with a clean status trail."
  }
];

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <section className="grid gap-6 rounded-[2rem] border border-slate-200 bg-white/90 p-6 shadow-glow backdrop-blur-xl lg:grid-cols-[1.15fr_0.85fr] lg:p-8">
          <div className="space-y-5">
            <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-emerald-800">
              WayFood
            </span>
            <h1 className="font-display max-w-3xl text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl">
              A donation platform for moving safe food from surplus to service.
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-foreground/70 sm:text-base">
              Built for donors and NGOs, WayFood centralizes registration, donation listings, safety guidance, request management, and pickup tracking in one clean operational workspace.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/dashboard" className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:translate-y-[-1px] hover:bg-emerald-500">
                Open dashboard
              </Link>
              <Link href="/register" className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-foreground/82 transition hover:border-emerald-300 hover:text-foreground">
                Start registration
              </Link>
            </div>
          </div>

          <div className="grid gap-4 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-foreground/45">Workflow snapshot</p>
            {highlights.map((item) => (
              <article key={item.title} className="rounded-[1.25rem] border border-slate-200 bg-white p-4">
                <h2 className="text-sm font-semibold text-foreground">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-foreground/66">{item.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            ["Profile management", "Role-aware onboarding for donors and NGOs with editable org details."],
            ["Food safety assistant", "Embedded guidance for storage, expiry, and handling best practices."],
            ["Pickup coordination", "Schedule handoffs and keep both parties on the same status trail."]
          ].map(([title, copy]) => (
            <article key={title} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-glow">
              <h3 className="text-base font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-foreground/65">{copy}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}