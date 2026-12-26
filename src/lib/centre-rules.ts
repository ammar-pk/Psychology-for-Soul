import type { Enums } from "@/integrations/supabase/types";

export type Role = Enums<"app_role">;

export const roleNames: Record<Role, string> = {
  admin: "Admin",
  operations: "Operations",
  psychologist: "Psychologist",
  client: "Client",
};

// Each portal has its own navigation; the route guard refuses any section not listed for the role.
export const portalMenus: Record<Role, [string, string][]> = {
  admin: [
    ["overview", "Overview"],
    ["notifications", "Notifications"],
    ["users", "Users & roles"],
    ["psychologists", "Psychologists"],
    ["clients", "Clients"],
    ["appointments", "Appointments"],
    ["finance", "Finance reports"],
    ["settlements", "Settlements"],
    ["settings", "Settings & policies"],
    ["audit", "Activity log"],
    ["clinical_access", "Clinical access"],
    ["clinical_notes", "Authorised clinical notes"],
    ["profile", "My profile"],
  ],
  operations: [
    ["overview", "Overview"],
    ["notifications", "Notifications"],
    ["onboarding", "Clients & onboarding"],
    ["availability", "Psychologist availability"],
    ["appointments", "Scheduling"],
    ["payments", "Payment verification"],
    ["settlements", "Settlement preparation"],
    ["profile", "My profile"],
  ],
  psychologist: [
    ["overview", "Overview"],
    ["notifications", "Notifications"],
    ["appointments", "Appointments"],
    ["availability", "Availability"],
    ["clients", "Assigned clients"],
    ["notes", "Session notes & progress"],
    ["clinical_access", "Clinical access requests"],
    ["earnings", "Earnings & settlements"],
    ["profile", "My profile"],
  ],
  client: [
    ["overview", "Overview"],
    ["notifications", "Notifications"],
    ["book", "Book a session"],
    ["appointments", "My appointments"],
    ["payments", "Payments"],
    ["profile", "My profile"],
  ],
};

export function sectionAllowed(role: Role, section: string) {
  return portalMenus[role].some(([key]) => key === section);
}

/** A time can be booked only when it is at least `minHours` away (24 by default). */
export function isBookable(startsAt: string, now: Date, minHours = 24) {
  return new Date(startsAt).getTime() >= now.getTime() + minHours * 3_600_000;
}
