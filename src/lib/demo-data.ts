export const currencies = ["PKR", "USD", "GBP", "EUR", "SAR", "AED"] as const;
export type Currency = (typeof currencies)[number];
export type DemoRole = "admin" | "psychologist" | "client" | "operations";

export const demoRates: Record<Currency, number> = {
  PKR: 1,
  USD: 278,
  GBP: 354,
  EUR: 302,
  SAR: 74.1,
  AED: 75.7,
};

export const centreTimezone = "Asia/Karachi";
export const currentAppointmentId = "APT-1042";

export const paymentStatuses = [
  "Awaiting Payment",
  "Payment Submitted",
  "Under Verification",
  "Confirmed / Paid",
  "Rejected",
  "Refunded",
] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];

export const appointmentStatuses = [
  "Requested",
  "Awaiting Payment",
  "Confirmed",
  "Completed",
  "Cancelled",
  "No-show",
] as const;
export type AppointmentStatus = (typeof appointmentStatuses)[number];

export const sessionOutcomes = ["Not recorded", "Completed", "No-show"] as const;
export type SessionOutcome = (typeof sessionOutcomes)[number];

export function amountInCurrency(pkr: number, currency: Currency) {
  return pkr / demoRates[currency];
}

export function formatMoney(amount: number, currency: Currency) {
  return `${currency} ${amount.toLocaleString("en-US", {
    maximumFractionDigits: currency === "PKR" ? 0 : 2,
  })}`;
}

export function money(pkr: number, currency: Currency = "PKR") {
  return formatMoney(amountInCurrency(pkr, currency), currency);
}

export function appointmentStatusFromPayment(
  status: PaymentStatus,
  outcome: SessionOutcome = "Not recorded",
): AppointmentStatus {
  if (status === "Refunded") return "Cancelled";
  if (status !== "Confirmed / Paid") return "Awaiting Payment";
  if (outcome === "Completed") return "Completed";
  if (outcome === "No-show") return "No-show";
  return "Confirmed";
}

export function canVerifyPayments(role: string) {
  return role === "admin";
}

export function canRecordSessionOutcome(role: string) {
  return role === "admin" || role === "psychologist";
}

export function appointmentTime(iso: string, timezone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: timezone,
  }).format(new Date(iso));
}

export function appointmentDate(iso: string, timezone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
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

export const clients = [
  {
    id: "CL-1001",
    name: "Demo Client 01",
    initials: "D1",
    country: "Pakistan",
    therapistId: "ayesha",
    status: "Active",
    registered: "1 Dec 2026",
    email: "demo01@example.com",
    currency: "PKR" as Currency,
    timezone: "Asia/Karachi",
  },
  {
    id: "CL-1002",
    name: "Demo Client 02",
    initials: "D2",
    country: "United Kingdom",
    therapistId: "hamza",
    status: "Active",
    registered: "2 Dec 2026",
    email: "demo02@example.com",
    currency: "GBP" as Currency,
    timezone: "Europe/London",
  },
  {
    id: "CL-1003",
    name: "Demo Client 03",
    initials: "D3",
    country: "United Arab Emirates",
    therapistId: "sara",
    status: "Active",
    registered: "3 Dec 2026",
    email: "demo03@example.com",
    currency: "AED" as Currency,
    timezone: "Asia/Dubai",
  },
  {
    id: "CL-1004",
    name: "Demo Client 04",
    initials: "D4",
    country: "Pakistan",
    therapistId: "ayesha",
    status: "Active",
    registered: "4 Dec 2026",
    email: "demo04@example.com",
    currency: "PKR" as Currency,
    timezone: "Asia/Karachi",
  },
  {
    id: "CL-1005",
    name: "Demo Client 05",
    initials: "D5",
    country: "United States",
    therapistId: "hamza",
    status: "Onboarding",
    registered: "5 Dec 2026",
    email: "demo05@example.com",
    currency: "USD" as Currency,
    timezone: "America/New_York",
  },
];

export type Appointment = {
  id: string;
  clientId: string;
  client: string;
  initials: string;
  therapistId: string;
  therapist: string;
  date: string;
  type: string;
  status: AppointmentStatus;
};

export const appointments: Appointment[] = [
  {
    id: "APT-1036",
    clientId: "CL-1004",
    client: "Demo Client 04",
    initials: "D4",
    therapistId: "ayesha",
    therapist: "Ayesha M.",
    date: "2026-11-29T05:00:00Z",
    type: "Individual therapy",
    status: "No-show",
  },
  {
    id: "APT-1037",
    clientId: "CL-1005",
    client: "Demo Client 05",
    initials: "D5",
    therapistId: "hamza",
    therapist: "Hamza R.",
    date: "2026-11-30T06:00:00Z",
    type: "Relationship support",
    status: "Cancelled",
  },
  {
    id: "APT-1038",
    clientId: "CL-1001",
    client: "Demo Client 01",
    initials: "D1",
    therapistId: "ayesha",
    therapist: "Ayesha M.",
    date: "2026-12-01T05:00:00Z",
    type: "Individual therapy",
    status: "Completed",
  },
  {
    id: "APT-1039",
    clientId: "CL-1004",
    client: "Demo Client 04",
    initials: "D4",
    therapistId: "ayesha",
    therapist: "Ayesha M.",
    date: "2026-12-02T05:00:00Z",
    type: "Individual therapy",
    status: "Completed",
  },
  {
    id: "APT-1040",
    clientId: "CL-1003",
    client: "Demo Client 03",
    initials: "D3",
    therapistId: "sara",
    therapist: "Sara K.",
    date: "2026-12-03T07:30:00Z",
    type: "Personal growth",
    status: "Completed",
  },
  {
    id: "APT-1041",
    clientId: "CL-1002",
    client: "Demo Client 02",
    initials: "D2",
    therapistId: "hamza",
    therapist: "Hamza R.",
    date: "2026-12-04T06:00:00Z",
    type: "Relationship support",
    status: "Completed",
  },
  {
    id: currentAppointmentId,
    clientId: "CL-1001",
    client: "Demo Client 01",
    initials: "D1",
    therapistId: "ayesha",
    therapist: "Ayesha M.",
    date: "2026-12-07T05:00:00Z",
    type: "Individual therapy",
    status: "Awaiting Payment",
  },
  {
    id: "APT-1043",
    clientId: "CL-1002",
    client: "Demo Client 02",
    initials: "D2",
    therapistId: "hamza",
    therapist: "Hamza R.",
    date: "2026-12-07T06:00:00Z",
    type: "Relationship support",
    status: "Awaiting Payment",
  },
  {
    id: "APT-1044",
    clientId: "CL-1003",
    client: "Demo Client 03",
    initials: "D3",
    therapistId: "sara",
    therapist: "Sara K.",
    date: "2026-12-07T07:30:00Z",
    type: "Individual therapy",
    status: "Confirmed",
  },
  {
    id: "APT-1045",
    clientId: "CL-1004",
    client: "Demo Client 04",
    initials: "D4",
    therapistId: "ayesha",
    therapist: "Ayesha M.",
    date: "2026-12-07T09:00:00Z",
    type: "Initial consultation",
    status: "Confirmed",
  },
  {
    id: "APT-1046",
    clientId: "CL-1005",
    client: "Demo Client 05",
    initials: "D5",
    therapistId: "hamza",
    therapist: "Hamza R.",
    date: "2026-12-08T06:00:00Z",
    type: "Initial consultation",
    status: "Requested",
  },
];

export function demonstrationAppointments(
  paymentStatus: PaymentStatus,
  outcome: SessionOutcome = "Not recorded",
) {
  return appointments.map((appointment) =>
    appointment.id === currentAppointmentId
      ? { ...appointment, status: appointmentStatusFromPayment(paymentStatus, outcome) }
      : appointment,
  );
}

export function appointmentsForRole(role: string, rows: Appointment[] = appointments) {
  if (role === "client") return rows.filter((appointment) => appointment.clientId === "CL-1001");
  if (role === "psychologist") {
    return rows.filter((appointment) => appointment.therapistId === "ayesha");
  }
  return rows;
}

export function clientsForRole(role: string) {
  if (role === "psychologist") {
    return clients.filter((client) => client.therapistId === "ayesha");
  }
  if (role === "client") return clients.filter((client) => client.id === "CL-1001");
  return clients;
}

export type SettlementStatus = "Not due" | "Pending settlement" | "Paid";
export type PaymentRecord = {
  id: string;
  appointmentId: string;
  originalAmount: number;
  originalCurrency: Currency;
  pkrEquivalent: number;
  exchangeRate: number;
  psychologistFee: number;
  centreShare: number;
  refundAmount: number;
  settlementStatus: SettlementStatus;
  status: PaymentStatus;
  reference: string;
  paymentDate: string;
};

export const paymentRecords: PaymentRecord[] = [
  {
    id: "DEMO-PAY-1036",
    appointmentId: "APT-1036",
    originalAmount: 5000,
    originalCurrency: "PKR",
    pkrEquivalent: 5000,
    exchangeRate: 1,
    psychologistFee: 3500,
    centreShare: 1500,
    refundAmount: 0,
    settlementStatus: "Paid",
    status: "Confirmed / Paid",
    reference: "DEMO-TRF-1036",
    paymentDate: "28 November 2026",
  },
  {
    id: "DEMO-PAY-1037",
    appointmentId: "APT-1037",
    originalAmount: 4500,
    originalCurrency: "PKR",
    pkrEquivalent: 4500,
    exchangeRate: 1,
    psychologistFee: 0,
    centreShare: 0,
    refundAmount: 4500,
    settlementStatus: "Not due",
    status: "Refunded",
    reference: "DEMO-TRF-1037",
    paymentDate: "29 November 2026",
  },
  {
    id: "DEMO-PAY-1038",
    appointmentId: "APT-1038",
    originalAmount: 5000,
    originalCurrency: "PKR",
    pkrEquivalent: 5000,
    exchangeRate: 1,
    psychologistFee: 3500,
    centreShare: 1500,
    refundAmount: 0,
    settlementStatus: "Paid",
    status: "Confirmed / Paid",
    reference: "DEMO-TRF-1038",
    paymentDate: "30 November 2026",
  },
  {
    id: "DEMO-PAY-1039",
    appointmentId: "APT-1039",
    originalAmount: 5000,
    originalCurrency: "PKR",
    pkrEquivalent: 5000,
    exchangeRate: 1,
    psychologistFee: 3500,
    centreShare: 1500,
    refundAmount: 0,
    settlementStatus: "Pending settlement",
    status: "Confirmed / Paid",
    reference: "DEMO-TRF-1039",
    paymentDate: "1 December 2026",
  },
  {
    id: "DEMO-PAY-1040",
    appointmentId: "APT-1040",
    originalAmount: 20,
    originalCurrency: "USD",
    pkrEquivalent: 5560,
    exchangeRate: 278,
    psychologistFee: 3850,
    centreShare: 1710,
    refundAmount: 0,
    settlementStatus: "Paid",
    status: "Confirmed / Paid",
    reference: "DEMO-TRF-1040",
    paymentDate: "2 December 2026",
  },
  {
    id: "DEMO-PAY-1041",
    appointmentId: "APT-1041",
    originalAmount: 4500,
    originalCurrency: "PKR",
    pkrEquivalent: 4500,
    exchangeRate: 1,
    psychologistFee: 3150,
    centreShare: 1350,
    refundAmount: 0,
    settlementStatus: "Pending settlement",
    status: "Confirmed / Paid",
    reference: "DEMO-TRF-1041",
    paymentDate: "3 December 2026",
  },
  {
    id: "DEMO-PAY-1042",
    appointmentId: currentAppointmentId,
    originalAmount: 5000,
    originalCurrency: "PKR",
    pkrEquivalent: 5000,
    exchangeRate: 1,
    psychologistFee: 3500,
    centreShare: 1500,
    refundAmount: 0,
    settlementStatus: "Not due",
    status: "Payment Submitted",
    reference: "DEMO-TRF-0824",
    paymentDate: "6 December 2026",
  },
  {
    id: "DEMO-PAY-1043",
    appointmentId: "APT-1043",
    originalAmount: 18,
    originalCurrency: "USD",
    pkrEquivalent: 5004,
    exchangeRate: 278,
    psychologistFee: 3150,
    centreShare: 1854,
    refundAmount: 0,
    settlementStatus: "Not due",
    status: "Under Verification",
    reference: "DEMO-TRF-1043",
    paymentDate: "6 December 2026",
  },
  {
    id: "DEMO-PAY-1044",
    appointmentId: "APT-1044",
    originalAmount: 25,
    originalCurrency: "USD",
    pkrEquivalent: 6950,
    exchangeRate: 278,
    psychologistFee: 3850,
    centreShare: 3100,
    refundAmount: 0,
    settlementStatus: "Not due",
    status: "Confirmed / Paid",
    reference: "DEMO-TRF-1044",
    paymentDate: "5 December 2026",
  },
  {
    id: "DEMO-PAY-1045",
    appointmentId: "APT-1045",
    originalAmount: 15,
    originalCurrency: "GBP",
    pkrEquivalent: 5310,
    exchangeRate: 354,
    psychologistFee: 3500,
    centreShare: 1810,
    refundAmount: 0,
    settlementStatus: "Not due",
    status: "Confirmed / Paid",
    reference: "DEMO-TRF-1045",
    paymentDate: "5 December 2026",
  },
  {
    id: "DEMO-PAY-1046",
    appointmentId: "APT-1046",
    originalAmount: 4500,
    originalCurrency: "PKR",
    pkrEquivalent: 4500,
    exchangeRate: 1,
    psychologistFee: 3150,
    centreShare: 1350,
    refundAmount: 0,
    settlementStatus: "Not due",
    status: "Awaiting Payment",
    reference: "Not submitted",
    paymentDate: "Not submitted",
  },
];

export function demonstrationPayments(
  status: PaymentStatus,
  reference: string,
  outcome: SessionOutcome = "Not recorded",
) {
  return paymentRecords.map((payment) => {
    if (payment.appointmentId !== currentAppointmentId) return payment;
    const refunded = status === "Refunded";
    return {
      ...payment,
      status,
      reference: reference || "Not submitted",
      psychologistFee: refunded ? 0 : payment.psychologistFee,
      centreShare: refunded ? 0 : payment.centreShare,
      refundAmount: refunded ? payment.pkrEquivalent : 0,
      settlementStatus:
        status === "Confirmed / Paid" && outcome === "Completed" ? "Pending settlement" : "Not due",
    } satisfies PaymentRecord;
  });
}

export function paymentsForRole(role: string, records: PaymentRecord[]) {
  const allowedIds = new Set(appointmentsForRole(role).map((appointment) => appointment.id));
  return records.filter((payment) => allowedIds.has(payment.appointmentId));
}

export function financialSummary(records: PaymentRecord[]) {
  const paid = records.filter((payment) => payment.status === "Confirmed / Paid");
  return {
    clientPayments: paid.reduce((total, payment) => total + payment.pkrEquivalent, 0),
    psychologistFees: paid.reduce((total, payment) => total + payment.psychologistFee, 0),
    centreShare: paid.reduce((total, payment) => total + payment.centreShare, 0),
    refunds: records.reduce((total, payment) => total + payment.refundAmount, 0),
    settlementsPaid: paid
      .filter((payment) => payment.settlementStatus === "Paid")
      .reduce((total, payment) => total + payment.psychologistFee, 0),
    settlementsPending: paid
      .filter((payment) => payment.settlementStatus === "Pending settlement")
      .reduce((total, payment) => total + payment.psychologistFee, 0),
  };
}

export function originalPaymentAmount(payment: PaymentRecord) {
  return formatMoney(payment.originalAmount, payment.originalCurrency);
}

export function exchangeRateLabel(payment: PaymentRecord) {
  return `1 ${payment.originalCurrency} = ${payment.exchangeRate} PKR`;
}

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
