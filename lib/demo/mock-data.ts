export const DEMO_CURRENT_USER_ID = "demo-self";

export const MOCK_ATTENDEES = [
  { id: DEMO_CURRENT_USER_ID, name: "You", title: "Attendee", company: "Rooms Demo" },
  { id: "a1", name: "Sarah Chen", title: "Partner", company: "Horizon VC" },
  { id: "a2", name: "Marcus Webb", title: "CEO", company: "Flowstack" },
  { id: "a3", name: "Priya Patel", title: "Head of Events", company: "Summit Co" },
  { id: "a4", name: "James Okonkwo", title: "Founder", company: "Nexus AI" },
  { id: "a5", name: "Elena Rodriguez", title: "Investor", company: "Bright Capital" },
  { id: "a6", name: "Tom Hughes", title: "CTO", company: "Gridline" },
  { id: "a7", name: "Aisha Khan", title: "Community Lead", company: "Founders Guild" },
  { id: "a8", name: "David Park", title: "Product", company: "Orbit Labs" },
  { id: "a9", name: "Mia Foster", title: "Designer", company: "Studio Nine" },
  { id: "a10", name: "Ryan O'Brien", title: "Sales", company: "Pulse" },
  { id: "a11", name: "Luna Martinez", title: "Engineer", company: "Vertex" },
];

export type DemoAttendee = (typeof MOCK_ATTENDEES)[number];
