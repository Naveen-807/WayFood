"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  buildFoodSafetyAdvice,
  donorProfile,
  foodSafetyGuidance,
  initialListings,
  initialNotifications,
  initialPickups,
  initialRequests,
  ngoProfile,
  type FoodType,
  type Listing,
  type Pickup,
  type RequestItem,
  type Role
} from "@/lib/wayfood-data";

const roleCopy: Record<Role, { title: string; summary: string; primary: string }> = {
  donor: {
    title: "Donor operations",
    summary: "Publish surplus food, qualify it for safe redistribution, and track the pickup trail in one flow.",
    primary: "Create donation"
  },
  ngo: {
    title: "NGO request desk",
    summary: "Discover available donations, request what fits your route, and confirm collections without chasing updates.",
    primary: "Request food"
  }
};

const statusClasses: Record<string, string> = {
  Open: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
  Requested: "bg-lime-50 text-lime-800 ring-1 ring-lime-200",
  Scheduled: "bg-teal-50 text-teal-800 ring-1 ring-teal-200",
  Completed: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
  Pending: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  Accepted: "bg-cyan-50 text-cyan-800 ring-1 ring-cyan-200",
  Fulfilled: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
  success: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
  info: "bg-cyan-50 text-cyan-800 ring-1 ring-cyan-200",
  warning: "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
};

const initialListingDraft = {
  title: "Roasted vegetable meal boxes",
  foodType: "Prepared meals" as FoodType,
  quantity: "36 boxes",
  expiry: "2026-04-08T18:45",
  storage: "Kept chilled in the service kitchen",
  location: "Dock Bay 2, Lower Parel",
  safetyNotes: "Sealed trays with reheating and allergen guidance"
};

const initialRequestDraft = {
  listingId: initialListings[1].id,
  urgency: "Today before 7 PM",
  note: "Can redistribute to two shelter kitchens on the same route"
};

const initialPickupDraft = {
  requestId: initialRequests[0].id,
  slot: "2026-04-08T18:15",
  location: "Lower Parel loading dock",
  contact: "+91 98765 43210"
};

const initialProfileDraft = {
  name: donorProfile.name,
  org: donorProfile.org,
  email: donorProfile.email,
  city: donorProfile.city,
  serviceArea: donorProfile.serviceArea
};

function formatSlot(value: string) {
  return value.replace("T", " ");
}

function statValue(role: Role, listings: Listing[], requests: RequestItem[], pickups: Pickup[]) {
  const openListings = listings.filter((item) => item.status === "Open").length;
  const activeRequests = requests.filter((item) => item.status !== "Fulfilled").length;
  const scheduledPickups = pickups.filter((item) => item.status === "Scheduled").length;

  if (role === "donor") {
    return [
      { label: "Live donations", value: listings.length.toString() },
      { label: "Open listings", value: openListings.toString() },
      { label: "Pickup slots", value: scheduledPickups.toString() }
    ];
  }

  return [
    { label: "Active requests", value: activeRequests.toString() },
    { label: "Ready listings", value: openListings.toString() },
    { label: "Pickup slots", value: scheduledPickups.toString() }
  ];
}

export function WayFoodDashboard() {
  const [role, setRole] = useState<Role>("donor");
  const [listings, setListings] = useState(initialListings);
  const [requests, setRequests] = useState(initialRequests);
  const [pickups, setPickups] = useState(initialPickups);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [listingDraft, setListingDraft] = useState(initialListingDraft);
  const [requestDraft, setRequestDraft] = useState(initialRequestDraft);
  const [pickupDraft, setPickupDraft] = useState(initialPickupDraft);
  const [profileDraft, setProfileDraft] = useState(initialProfileDraft);
  const [selectedListingId, setSelectedListingId] = useState(initialListings[0].id);

  const selectedListing = listings.find((item) => item.id === selectedListingId) ?? listings[0];
  const advice = buildFoodSafetyAdvice(listingDraft.foodType, listingDraft.expiry, listingDraft.storage);

  const metrics = useMemo(() => statValue(role, listings, requests, pickups), [pickups, listings, requests, role]);

  const donorListings = listings.filter((item) => item.status !== "Completed");
  const ngoListings = listings.filter((item) => item.status !== "Completed");
  const pendingRequests = requests.filter((item) => item.status !== "Fulfilled");

  function addNotification(title: string, detail: string, tone: "success" | "info" | "warning" = "info") {
    setNotifications((current) => [{ id: `note-${Date.now()}`, title, detail, tone }, ...current]);
  }

  function handleCreateListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const listing: Listing = {
      id: `lst-${Date.now()}`,
      title: listingDraft.title,
      donor: profileDraft.org,
      foodType: listingDraft.foodType,
      quantity: listingDraft.quantity,
      expiry: formatSlot(listingDraft.expiry),
      storage: listingDraft.storage,
      location: listingDraft.location,
      safetyNotes: listingDraft.safetyNotes,
      status: "Open",
      createdAt: new Date().toISOString().slice(0, 16).replace("T", " ")
    };

    setListings((current) => [listing, ...current]);
    setSelectedListingId(listing.id);
    addNotification("Donation published", `${listing.title} is now available for NGO requests.`, "success");
  }

  function handleRequestDonation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const request: RequestItem = {
      id: `req-${Date.now()}`,
      listingId: requestDraft.listingId,
      ngo: ngoProfile.org,
      urgency: requestDraft.urgency,
      note: requestDraft.note,
      status: "Pending",
      createdAt: new Date().toISOString().slice(0, 16).replace("T", " ")
    };

    setRequests((current) => [request, ...current]);
    setListings((current) => current.map((item) => (item.id === requestDraft.listingId ? { ...item, status: "Requested" } : item)));
    addNotification("NGO request sent", `Request queued for ${selectedListing.title}.`, "info");
  }

  function handleSchedulePickup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const pickup: Pickup = {
      id: `pick-${Date.now()}`,
      requestId: pickupDraft.requestId,
      slot: formatSlot(pickupDraft.slot),
      location: pickupDraft.location,
      contact: pickupDraft.contact,
      status: "Scheduled"
    };

    setPickups((current) => [pickup, ...current]);
    setRequests((current) => current.map((item) => (item.id === pickupDraft.requestId ? { ...item, status: "Accepted" } : item)));

    const linkedRequest = requests.find((item) => item.id === pickupDraft.requestId);
    if (linkedRequest) {
      setListings((current) => current.map((item) => (item.id === linkedRequest.listingId ? { ...item, status: "Scheduled" } : item)));
    }

    addNotification("Pickup scheduled", `${pickup.slot} is confirmed for ${pickup.location}.`, "success");
  }

  function markPickupCollected(pickupId: string) {
    const targetPickup = pickups.find((item) => item.id === pickupId);
    if (!targetPickup) return;

    const linkedRequest = requests.find((item) => item.id === targetPickup.requestId);

    setPickups((current) => current.map((item) => (item.id === pickupId ? { ...item, status: "Collected" } : item)));
    setRequests((current) => current.map((item) => (item.id === targetPickup.requestId ? { ...item, status: "Fulfilled" } : item)));

    if (linkedRequest) {
      setListings((current) => current.map((item) => (item.id === linkedRequest.listingId ? { ...item, status: "Completed" } : item)));
    }

    addNotification("Donation collected", "Pickup has been marked complete and the listing is closed.", "success");
  }

  const profileLabel = role === "donor" ? donorProfile.org : ngoProfile.org;

  return (
    <main className="relative overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <header className="animate-fadeUp rounded-[2rem] border border-slate-200 bg-white/95 p-6 shadow-glow backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-emerald-800">
                WayFood live prototype
              </span>
              <div className="space-y-3">
                <h1 className="font-display text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl">
                  Food surplus moves faster when donors and NGOs share one operational screen.
                </h1>
                <p className="max-w-2xl text-sm leading-7 text-foreground/72 sm:text-base">
                  Manage donor and NGO workflows, keep food-safety details visible, and track pickup status from listing to handoff without leaving the platform.
                </p>
              </div>
            </div>

            <div className="grid gap-3 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4 sm:min-w-72">
              <div className="flex items-center gap-2 rounded-full bg-white p-1">
                {(["donor", "ngo"] as Role[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRole(item)}
                    className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      role === item ? "bg-accent text-white" : "text-foreground/65 hover:bg-slate-100 hover:text-foreground"
                    }`}
                  >
                    {item === "donor" ? "Donor" : "NGO"}
                  </button>
                ))}
              </div>

              <div className="rounded-[1.25rem] border border-slate-200 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-foreground/48">Active context</p>
                <p className="mt-2 text-lg font-semibold text-foreground">{roleCopy[role].title}</p>
                <p className="mt-1 text-sm leading-6 text-foreground/68">{roleCopy[role].summary}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-foreground/60">
                  <span className="rounded-full border border-slate-200 px-3 py-1">Profile: {profileLabel}</span>
                  <span className="rounded-full border border-slate-200 px-3 py-1">Theme: white</span>
                  <span className="rounded-full border border-slate-200 px-3 py-1">State: local mock data</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          {metrics.map((metric) => (
            <article key={metric.label} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-glow backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.24em] text-foreground/50">{metric.label}</p>
              <p className="mt-3 text-3xl font-semibold text-foreground">{metric.value}</p>
              <p className="mt-2 text-sm text-foreground/58">Updated from the current mock workflow state.</p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
          <div className="space-y-6">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-glow">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.26em] text-foreground/50">Core action</p>
                  <h2 className="mt-2 text-2xl font-semibold text-foreground">{roleCopy[role].primary}</h2>
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-foreground/55">
                  <span className="rounded-full border border-slate-200 px-3 py-1">Registration</span>
                  <span className="rounded-full border border-slate-200 px-3 py-1">Profiles</span>
                  <span className="rounded-full border border-slate-200 px-3 py-1">Tracking</span>
                </div>
              </div>
            </div>

            {role === "donor" ? (
              <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-glow">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-foreground/48">Donation listing</p>
                      <h3 className="mt-2 text-xl font-semibold text-foreground">Create a new donation</h3>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">Food safety assistant active</span>
                  </div>

                  <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleCreateListing}>
                    <Field label="Donation title" className="sm:col-span-2">
                      <input value={listingDraft.title} onChange={(event) => setListingDraft((current) => ({ ...current, title: event.target.value }))} className="field-input" />
                    </Field>

                    <Field label="Food type">
                      <select value={listingDraft.foodType} onChange={(event) => setListingDraft((current) => ({ ...current, foodType: event.target.value as FoodType }))} className="field-input">
                        {Object.keys(foodSafetyGuidance).map((item) => (
                          <option key={item} value={item}>{item}</option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Quantity">
                      <input value={listingDraft.quantity} onChange={(event) => setListingDraft((current) => ({ ...current, quantity: event.target.value }))} className="field-input" />
                    </Field>

                    <Field label="Expiry / pickup deadline">
                      <input type="datetime-local" value={listingDraft.expiry} onChange={(event) => setListingDraft((current) => ({ ...current, expiry: event.target.value }))} className="field-input" />
                    </Field>

                    <Field label="Storage">
                      <input value={listingDraft.storage} onChange={(event) => setListingDraft((current) => ({ ...current, storage: event.target.value }))} className="field-input" />
                    </Field>

                    <Field label="Dispatch location" className="sm:col-span-2">
                      <input value={listingDraft.location} onChange={(event) => setListingDraft((current) => ({ ...current, location: event.target.value }))} className="field-input" />
                    </Field>

                    <Field label="Safety notes" className="sm:col-span-2">
                      <textarea value={listingDraft.safetyNotes} onChange={(event) => setListingDraft((current) => ({ ...current, safetyNotes: event.target.value }))} className="field-input min-h-28" />
                    </Field>

                    <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
                      <p className="text-sm text-foreground/60">The listing is published immediately into the NGO request queue.</p>
                      <button className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:translate-y-[-1px] hover:bg-emerald-500">Publish listing</button>
                    </div>
                  </form>
                </section>

                <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-glow">
                  <p className="text-xs uppercase tracking-[0.24em] text-foreground/48">Food safety assistant</p>
                  <h3 className="mt-2 text-xl font-semibold text-foreground">Guidance for this listing</h3>
                  <div className="mt-5 rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-5">
                    <p className="text-sm font-semibold text-emerald-800">{advice.title}</p>
                    <p className="mt-2 text-sm leading-6 text-foreground/72">{advice.intro}</p>
                    <p className="mt-3 text-sm leading-6 text-foreground/72">{advice.urgency}</p>
                    <ul className="mt-4 space-y-2 text-sm leading-6 text-foreground/72">
                      {advice.alerts.map((item) => (
                        <li key={item} className="rounded-2xl border border-slate-200 bg-white px-4 py-3">{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
                    <p className="text-xs uppercase tracking-[0.24em] text-foreground/45">Profile snapshot</p>
                    <div className="mt-4 space-y-2 text-sm text-foreground/72">
                      <p>{profileDraft.name}</p>
                      <p>{profileDraft.org}</p>
                      <p>{profileDraft.email}</p>
                      <p>{profileDraft.serviceArea}</p>
                    </div>
                  </div>
                </section>
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-glow">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-foreground/48">Donation search</p>
                      <h3 className="mt-2 text-xl font-semibold text-foreground">Request a donation</h3>
                    </div>
                    <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800 ring-1 ring-cyan-200">Matching live</span>
                  </div>

                  <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleRequestDonation}>
                    <Field label="Select listing" className="sm:col-span-2">
                      <select
                        value={requestDraft.listingId}
                        onChange={(event) => {
                          setRequestDraft((current) => ({ ...current, listingId: event.target.value }));
                          setSelectedListingId(event.target.value);
                        }}
                        className="field-input"
                      >
                        {ngoListings.map((item) => (
                          <option key={item.id} value={item.id}>{item.title} · {item.quantity}</option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Urgency">
                      <input value={requestDraft.urgency} onChange={(event) => setRequestDraft((current) => ({ ...current, urgency: event.target.value }))} className="field-input" />
                    </Field>

                    <Field label="Request note">
                      <input value={requestDraft.note} onChange={(event) => setRequestDraft((current) => ({ ...current, note: event.target.value }))} className="field-input" />
                    </Field>

                    <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
                      <p className="text-sm text-foreground/60">Request status is tracked automatically in the dashboard timeline.</p>
                      <button className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:translate-y-[-1px] hover:bg-emerald-500">Send request</button>
                    </div>
                  </form>
                </section>

                <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-glow">
                  <p className="text-xs uppercase tracking-[0.24em] text-foreground/48">Current match</p>
                  <h3 className="mt-2 text-xl font-semibold text-foreground">{selectedListing.title}</h3>
                  <div className="mt-4 space-y-3 text-sm text-foreground/70">
                    <p>{selectedListing.foodType} · {selectedListing.quantity}</p>
                    <p>Expiry: {selectedListing.expiry}</p>
                    <p>Storage: {selectedListing.storage}</p>
                    <p>Location: {selectedListing.location}</p>
                  </div>

                  <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
                    <p className="text-xs uppercase tracking-[0.24em] text-foreground/45">Pickup handoff</p>
                    <form className="mt-4 grid gap-4" onSubmit={handleSchedulePickup}>
                      <Field label="Request reference">
                        <select value={pickupDraft.requestId} onChange={(event) => setPickupDraft((current) => ({ ...current, requestId: event.target.value }))} className="field-input">
                          {pendingRequests.map((item) => (
                            <option key={item.id} value={item.id}>{item.ngo} · {item.urgency}</option>
                          ))}
                        </select>
                      </Field>

                      <Field label="Pickup slot">
                        <input type="datetime-local" value={pickupDraft.slot} onChange={(event) => setPickupDraft((current) => ({ ...current, slot: event.target.value }))} className="field-input" />
                      </Field>

                      <Field label="Pickup location">
                        <input value={pickupDraft.location} onChange={(event) => setPickupDraft((current) => ({ ...current, location: event.target.value }))} className="field-input" />
                      </Field>

                      <Field label="Contact">
                        <input value={pickupDraft.contact} onChange={(event) => setPickupDraft((current) => ({ ...current, contact: event.target.value }))} className="field-input" />
                      </Field>

                      <button className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:translate-y-[-1px] hover:bg-emerald-500">Confirm pickup</button>
                    </form>
                  </div>
                </section>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-glow">
              <p className="text-xs uppercase tracking-[0.24em] text-foreground/48">Notifications</p>
              <div className="mt-4 space-y-3">
                {notifications.slice(0, 3).map((note) => (
                  <article key={note.id} className={`rounded-[1.2rem] border p-4 ${statusClasses[note.tone]}`}>
                    <p className="text-sm font-semibold">{note.title}</p>
                    <p className="mt-1 text-sm leading-6 text-foreground/72">{note.detail}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-glow">
              <p className="text-xs uppercase tracking-[0.24em] text-foreground/48">Status trail</p>
              <div className="mt-4 space-y-4">
                {pickups.map((item) => (
                  <article key={item.id} className="rounded-[1.2rem] border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{item.slot}</p>
                        <p className="mt-1 text-sm text-foreground/64">{item.location}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[item.status]}`}>{item.status}</span>
                    </div>
                    <p className="mt-3 text-xs uppercase tracking-[0.22em] text-foreground/45">Contact {item.contact}</p>
                    {item.status !== "Collected" ? (
                      <button type="button" onClick={() => markPickupCollected(item.id)} className="mt-4 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-foreground/80 transition hover:border-emerald-300 hover:text-foreground">
                        Mark collected
                      </button>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-glow">
              <p className="text-xs uppercase tracking-[0.24em] text-foreground/48">Profile management</p>
              <div className="mt-4 grid gap-4">
                <Field label="Name">
                  <input value={profileDraft.name} onChange={(event) => setProfileDraft((current) => ({ ...current, name: event.target.value }))} className="field-input" />
                </Field>
                <Field label="Organization">
                  <input value={profileDraft.org} onChange={(event) => setProfileDraft((current) => ({ ...current, org: event.target.value }))} className="field-input" />
                </Field>
                <Field label="Email">
                  <input value={profileDraft.email} onChange={(event) => setProfileDraft((current) => ({ ...current, email: event.target.value }))} className="field-input" />
                </Field>
                <Field label="City">
                  <input value={profileDraft.city} onChange={(event) => setProfileDraft((current) => ({ ...current, city: event.target.value }))} className="field-input" />
                </Field>
                <Field label="Service area">
                  <textarea value={profileDraft.serviceArea} onChange={(event) => setProfileDraft((current) => ({ ...current, serviceArea: event.target.value }))} className="field-input min-h-24" />
                </Field>
              </div>
            </section>
          </aside>
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-glow">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-foreground/48">Live listings</p>
                <h3 className="mt-2 text-xl font-semibold text-foreground">{role === "donor" ? "Your donation queue" : "Available donations"}</h3>
              </div>
              <span className="rounded-full border border-slate-200 px-3 py-1 text-xs text-foreground/60">{listings.length} items</span>
            </div>

            <div className="mt-5 grid gap-3">
              {(role === "donor" ? donorListings : ngoListings).map((item) => (
                <article key={item.id} className="rounded-[1.2rem] border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-200 hover:bg-white">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
                      <p className="mt-1 text-sm text-foreground/62">{item.donor} · {item.location}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[item.status]}`}>{item.status}</span>
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-foreground/68 sm:grid-cols-2">
                    <p>{item.foodType} · {item.quantity}</p>
                    <p>Expiry: {item.expiry}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-glow">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-foreground/48">Requests</p>
                <h3 className="mt-2 text-xl font-semibold text-foreground">{role === "donor" ? "NGO request queue" : "Your active requests"}</h3>
              </div>
              <span className="rounded-full border border-slate-200 px-3 py-1 text-xs text-foreground/60">{requests.length} total</span>
            </div>

            <div className="mt-5 space-y-3">
              {requests.map((item) => (
                <article key={item.id} className="rounded-[1.2rem] border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.ngo}</p>
                      <p className="mt-1 text-sm text-foreground/62">{item.note}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[item.status]}`}>{item.status}</span>
                  </div>
                  <p className="mt-3 text-xs uppercase tracking-[0.22em] text-foreground/45">{item.urgency} · {item.createdAt}</p>
                </article>
              ))}
            </div>
          </section>
        </section>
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
