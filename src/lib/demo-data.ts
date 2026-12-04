export const currencies = ["PKR", "USD", "GBP", "EUR", "SAR", "AED"] as const;
export type Currency = (typeof currencies)[number];
export const demoRates: Record<Currency, number> = {
  PKR: 1,
  USD: 278,
  GBP: 354,
  EUR: 302,
  SAR: 74.1,
  AED: 75.7,
};
export const centreTimezone = "Asia/Karachi";
export const paymentStatuses = [
  "Awaiting Payment",
  "Payment Submitted",
  "Under Verification",
  "Confirmed / Paid",
  "Rejected",
  "Refunded",
] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];
export function amountInCurrency(pkr: number, currency: Currency) {
  return pkr / demoRates[currency];
}
export function money(pkr: number, currency: Currency = "PKR") {
  return `${currency} ${amountInCurrency(pkr, currency).toLocaleString("en-US", { maximumFractionDigits: currency === "PKR" ? 0 : 2 })}`;
}
export function bookingStatus(status: PaymentStatus) {
  return status === "Confirmed / Paid"
    ? "Confirmed"
    : status === "Refunded"
      ? "Cancelled · refunded"
      : status === "Rejected"
        ? "Payment action needed"
        : "Pending payment";
}
export function appointmentTime(iso: string, timezone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: timezone,
  }).format(new Date(iso));
}
export const therapists = [
  {
    id: "ayesha",
    name: "Ayesha M.",
    initials: "AM",
    area: "Anxiety & everyday stress",
    languages: "English, Urdu",
    style: "A thoughtful, collaborative space to explore what is on your mind.",
    fee: 5000,
  },
  {
    id: "hamza",
    name: "Hamza R.",
    initials: "HR",
    area: "Relationships & communication",
    languages: "English, Urdu, Punjabi",
    style: "A supportive conversation, at a pace that feels comfortable for you.",
    fee: 4500,
  },
  {
    id: "sara",
    name: "Sara K.",
    initials: "SK",
    area: "Personal growth & life transitions",
    languages: "English, Urdu",
    style: "Room to reflect on change, reconnect with yourself, and move forward.",
    fee: 5500,
  },
];
export const appointments = [
  {
    id: "APT-1042",
    client: "Demo Client 01",
    initials: "D1",
    therapist: "Ayesha M.",
    date: "2026-12-07T05:00:00Z",
    type: "Individual therapy",
    status: "Confirmed",
  },
  {
    id: "APT-1043",
    client: "Demo Client 02",
    initials: "D2",
    therapist: "Hamza R.",
    date: "2026-12-07T06:00:00Z",
    type: "Relationship support",
    status: "Pending payment",
  },
  {
    id: "APT-1044",
    client: "Demo Client 03",
    initials: "D3",
    therapist: "Sara K.",
    date: "2026-12-07T07:30:00Z",
    type: "Individual therapy",
    status: "Confirmed",
  },
  {
    id: "APT-1045",
    client: "Demo Client 04",
    initials: "D4",
    therapist: "Ayesha M.",
    date: "2026-12-07T09:00:00Z",
    type: "Initial consultation",
    status: "Confirmed",
  },
];
export const services = [
  {
    name: "Individual therapy",
    description:
      "A space that is yours. Work through emotions, challenges, and the things that feel hard to carry alone.",
    icon: "heart",
  },
  {
    name: "Relationships & connection",
    description:
      "Explore patterns, build understanding, and find healthier ways to connect with the people in your life.",
    icon: "users",
  },
  {
    name: "Stress & emotional wellbeing",
    description:
      "Make space to pause, understand your feelings, and navigate the demands of everyday life.",
    icon: "leaf",
  },
  {
    name: "Personal growth",
    description:
      "Get to know yourself better and find support through change, uncertainty, and new chapters.",
    icon: "sun",
  },
];
