"use client";

import { useState, type ReactNode } from "react";
import { donorProfile, ngoProfile, type Role } from "@/lib/wayfood-data";

const initialByRole: Record<Role, { name: string; org: string; email: string; city: string; serviceArea: string }> = {
  donor: donorProfile,
  ngo: ngoProfile
};

export function OnboardingPanel() {
  const [role, setRole] = useState<Role>("donor");
  const [draft, setDraft] = useState(initialByRole.donor);

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 rounded-[2rem] border border-slate-200 bg-white/95 p-6 shadow-glow backdrop-blur-xl sm:p-8">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.28em] text-foreground/50">Registration</p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground">Create a donor or NGO profile</h1>
          <p className="max-w-2xl text-sm leading-7 text-foreground/68">Use this onboarding surface to capture role, organization details, service area, and contact details before moving into the donation workflow.</p>
        </div>

        <div className="flex gap-2 rounded-full border border-slate-200 bg-slate-50 p-1">
          {(["donor", "ngo"] as Role[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setRole(item);
                setDraft(initialByRole[item]);
              }}
              className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                role === item ? "bg-accent text-white" : "text-foreground/65 hover:bg-slate-100 hover:text-foreground"
              }`}
            >
              {item === "donor" ? "Donor profile" : "NGO profile"}
            </button>
          ))}
        </div>

        <form className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} className="field-input" />
          </Field>
          <Field label="Organization">
            <input value={draft.org} onChange={(event) => setDraft((current) => ({ ...current, org: event.target.value }))} className="field-input" />
          </Field>
          <Field label="Email">
            <input value={draft.email} onChange={(event) => setDraft((current) => ({ ...current, email: event.target.value }))} className="field-input" />
          </Field>
          <Field label="City">
            <input value={draft.city} onChange={(event) => setDraft((current) => ({ ...current, city: event.target.value }))} className="field-input" />
          </Field>
          <Field label="Service area" className="sm:col-span-2">
            <textarea value={draft.serviceArea} onChange={(event) => setDraft((current) => ({ ...current, serviceArea: event.target.value }))} className="field-input min-h-28" />
          </Field>

          <div className="sm:col-span-2 flex items-center justify-between gap-4 pt-2">
            <p className="text-sm text-foreground/60">This is a frontend prototype, so form submission is intentionally local-only for now.</p>
            <button className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:translate-y-[-1px] hover:bg-emerald-500">
              Save profile
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

function Field({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <label className={`grid gap-2 text-sm text-foreground/72 ${className}`}>
      <span className="text-xs uppercase tracking-[0.22em] text-foreground/45">{label}</span>
      {children}
    </label>
  );
}