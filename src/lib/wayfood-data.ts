export type Role = "donor" | "ngo";

export type ListingStatus = "Open" | "Requested" | "Scheduled" | "Completed";

export type RequestStatus = "Pending" | "Accepted" | "Fulfilled";

export type PickupStatus = "Scheduled" | "En route" | "Collected";

export type FoodType = "Prepared meals" | "Bakery" | "Produce" | "Dry goods" | "Dairy" | "Mixed";

export type Listing = {
  id: string;
  title: string;
  donor: string;
  foodType: FoodType;
  quantity: string;
  expiry: string;
  storage: string;
  location: string;
  safetyNotes: string;
  status: ListingStatus;
  createdAt: string;
};

export type RequestItem = {
  id: string;
  listingId: string;
  ngo: string;
  urgency: string;
  note: string;
  status: RequestStatus;
  createdAt: string;
};

export type Pickup = {
  id: string;
  requestId: string;
  slot: string;
  location: string;
  contact: string;
  status: PickupStatus;
};

export type NotificationItem = {
  id: string;
  title: string;
  detail: string;
  tone: "success" | "info" | "warning";
};

export type Profile = {
  name: string;
  org: string;
  email: string;
  city: string;
  serviceArea: string;
};

export const donorProfile: Profile = {
  name: "Riya Sharma",
  org: "Green Harvest Kitchen",
  email: "riya@greenharvest.example",
  city: "Mumbai",
  serviceArea: "South Mumbai, Dadar, and Lower Parel"
};

export const ngoProfile: Profile = {
  name: "Aakash Menon",
  org: "Urban Care Network",
  email: "requests@urbancare.example",
  city: "Mumbai",
  serviceArea: "West and Central Mumbai"
};

export const initialListings: Listing[] = [
  {
    id: "lst-100",
    title: "Surplus lunch trays after event service",
    donor: "Green Harvest Kitchen",
    foodType: "Prepared meals",
    quantity: "42 trays",
    expiry: "2026-04-08 19:30",
    storage: "Held in chilled cabinets",
    location: "Dock Bay 3, Lower Parel",
    safetyNotes: "Sealed trays, allergen cards available, reheating guidance attached.",
    status: "Requested",
    createdAt: "2026-04-08 13:40"
  },
  {
    id: "lst-101",
    title: "Mixed produce from morning market",
    donor: "Fresh Loop Market",
    foodType: "Produce",
    quantity: "18 crates",
    expiry: "2026-04-09 08:00",
    storage: "Ambient in shaded storage",
    location: "Andheri East loading area",
    safetyNotes: "Sorted by ripeness and separated from damaged produce.",
    status: "Open",
    createdAt: "2026-04-08 10:15"
  },
  {
    id: "lst-102",
    title: "Packed bakery surplus",
    donor: "Sunrise Bakery",
    foodType: "Bakery",
    quantity: "96 packs",
    expiry: "2026-04-09 12:00",
    storage: "Wrapped and dry stored",
    location: "Bandra West pickup shelf",
    safetyNotes: "Individually wrapped items with ingredient list inserts.",
    status: "Scheduled",
    createdAt: "2026-04-08 09:10"
  }
];

export const initialRequests: RequestItem[] = [
  {
    id: "req-200",
    listingId: "lst-100",
    ngo: "Urban Care Network",
    urgency: "Urgent - tonight",
    note: "Serving 80 meals at a night shelter and can collect within 45 minutes.",
    status: "Accepted",
    createdAt: "2026-04-08 13:50"
  },
  {
    id: "req-201",
    listingId: "lst-101",
    ngo: "Hope Table",
    urgency: "Morning route",
    note: "Can redistribute to two community kitchens tomorrow morning.",
    status: "Pending",
    createdAt: "2026-04-08 11:05"
  }
];

export const initialPickups: Pickup[] = [
  {
    id: "pick-300",
    requestId: "req-200",
    slot: "Today, 18:15",
    location: "Lower Parel loading dock",
    contact: "+91 98765 43210",
    status: "Scheduled"
  }
];

export const initialNotifications: NotificationItem[] = [
  {
    id: "note-1",
    title: "Donation matched",
    detail: "Urban Care Network requested your lunch trays within 10 minutes of publishing.",
    tone: "success"
  },
  {
    id: "note-2",
    title: "Pickup confirmed",
    detail: "A 6:15 PM pickup slot is reserved and visible to both teams.",
    tone: "info"
  },
  {
    id: "note-3",
    title: "Safety review",
    detail: "Prepared meals need a cold-chain check and clear reheating note.",
    tone: "warning"
  }
];

export const foodSafetyGuidance: Record<FoodType, string[]> = {
  "Prepared meals": [
    "Keep at or below 5°C until handoff.",
    "Label reheating instructions and allergen details clearly.",
    "Avoid donating meals held beyond two hours at room temperature."
  ],
  Bakery: [
    "Keep packaged items sealed and dry.",
    "Separate decorated items from plain items to avoid crushing.",
    "Check for stale or damaged packs before dispatch."
  ],
  Produce: [
    "Sort bruised produce away from intact items.",
    "Use clean crates and avoid moisture pooling.",
    "Prioritize quick pickup for delicate fruit and leafy greens."
  ],
  "Dry goods": [
    "Check tamper seals and expiry labels.",
    "Keep packets off the floor and away from water sources.",
    "Bundle by category for easier NGO sorting."
  ],
  Dairy: [
    "Maintain a strict cold chain and verify seal integrity.",
    "Do not mix products with different expiry windows.",
    "Reject any item with swelling, odor, or leakage."
  ],
  Mixed: [
    "Separate chilled, ambient, and dry items before pickup.",
    "Include a clear contents list for receiving teams.",
    "Use the safest handling rule for the most perishable item in the batch."
  ]
};

export function buildFoodSafetyAdvice(foodType: FoodType, expiry: string, storage: string) {
  const alerts = foodSafetyGuidance[foodType];
  const urgency = expiry.includes("2026-04-08") ? "Pickup should happen today or the listing should be flagged urgent." : "Pickup can be scheduled with a standard collection window.";

  return {
    title: `${foodType} guidance`,
    intro: `Storage note: ${storage}.`,
    urgency,
    alerts
  };
}