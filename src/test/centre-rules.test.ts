import { describe, expect, it } from "vitest";
import {
  appointmentStatuses,
  appointmentStatusFromPayment,
  appointmentsForRole,
  canRecordSessionOutcome,
  canVerifyPayments,
  centreTimezone,
  clientsForRole,
  currencies,
  currentAppointmentId,
  demonstrationAppointments,
  demonstrationPayments,
  financialSummary,
  money,
  paymentRecords,
  paymentStatuses,
  paymentsForRole,
} from "@/lib/demo-data";
import { isBookable, sectionAllowed } from "@/lib/centre-rules";

describe("Centre demonstration rules", () => {
  it("enforces the 24-hour booking notice at the boundary", () => {
    const now = new Date("2026-12-11T10:00:00.000Z");
    expect(isBookable("2026-12-12T09:59:59.999Z", now)).toBe(false);
    expect(isBookable("2026-12-12T10:00:00.000Z", now)).toBe(true);
    expect(isBookable("2026-12-12T10:00:00.001Z", now)).toBe(true);
  });

  it("supports a configured booking notice and rejects invalid dates", () => {
    const now = new Date("2026-12-11T10:00:00.000Z");
    expect(isBookable("2026-12-12T09:59:59.999Z", now, 24)).toBe(false);
    expect(isBookable("2026-12-12T10:00:00.000Z", now, 24)).toBe(true);
    expect(isBookable("2026-12-11T11:00:00.000Z", now, 1)).toBe(true);
    expect(isBookable("not-a-date", now)).toBe(false);
  });

  it("shows notifications in every role while restricting clinical notes to approved roles", () => {
    for (const role of ["admin", "operations", "psychologist", "client"] as const) {
      expect(sectionAllowed(role, "notifications")).toBe(true);
    }
    expect(sectionAllowed("admin", "clinical_notes")).toBe(true);
    expect(sectionAllowed("psychologist", "clinical_access")).toBe(true);
    expect(sectionAllowed("client", "clinical_notes")).toBe(false);
    expect(sectionAllowed("operations", "clinical_notes")).toBe(false);
  });
  it("defaults to PKR for financial display", () => expect(money(5000)).toBe("PKR 5,000"));

  it("supports the six requested currencies", () =>
    expect(currencies).toEqual(["PKR", "USD", "GBP", "EUR", "SAR", "AED"]));

  it("uses Asia/Karachi as centre timezone", () => expect(centreTimezone).toBe("Asia/Karachi"));

  it("keeps all six payment statuses", () =>
    expect(paymentStatuses).toEqual([
      "Awaiting Payment",
      "Payment Submitted",
      "Under Verification",
      "Confirmed / Paid",
      "Rejected",
      "Refunded",
    ]));

  it("keeps appointment statuses separate from payment statuses", () =>
    expect(appointmentStatuses).toEqual([
      "Requested",
      "Awaiting Payment",
      "Confirmed",
      "Completed",
      "Cancelled",
      "No-show",
    ]));

  it("does not treat submitted proof as paid or confirmed", () =>
    expect(appointmentStatusFromPayment("Payment Submitted")).toBe("Awaiting Payment"));

  it("does not confirm an appointment during verification", () =>
    expect(appointmentStatusFromPayment("Under Verification")).toBe("Awaiting Payment"));

  it("allows only an admin to confirm a payment", () => {
    expect(canVerifyPayments("admin")).toBe(true);
    expect(canVerifyPayments("psychologist")).toBe(false);
    expect(canVerifyPayments("client")).toBe(false);
    expect(canVerifyPayments("operations")).toBe(false);
  });

  it("confirms the booking after authorised payment confirmation", () =>
    expect(appointmentStatusFromPayment("Confirmed / Paid")).toBe("Confirmed"));

  it("does not treat a paid appointment as a completed session", () =>
    expect(appointmentStatusFromPayment("Confirmed / Paid")).not.toBe("Completed"));

  it("records session completion separately", () =>
    expect(appointmentStatusFromPayment("Confirmed / Paid", "Completed")).toBe("Completed"));

  it("allows only admin or the psychologist to record a session outcome", () => {
    expect(canRecordSessionOutcome("admin")).toBe(true);
    expect(canRecordSessionOutcome("psychologist")).toBe(true);
    expect(canRecordSessionOutcome("client")).toBe(false);
    expect(canRecordSessionOutcome("operations")).toBe(false);
  });

  it("never marks a rejected payment as completed", () =>
    expect(appointmentStatusFromPayment("Rejected", "Completed")).toBe("Awaiting Payment"));

  it("cancels the appointment when its payment is refunded", () =>
    expect(appointmentStatusFromPayment("Refunded", "Completed")).toBe("Cancelled"));

  it("shows clients only their own appointments", () => {
    const rows = appointmentsForRole("client");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((appointment) => appointment.clientId === "CL-1001")).toBe(true);
  });

  it("shows clients only their own administrative profile", () => {
    const rows = clientsForRole("client");
    expect(rows).toHaveLength(1);
    expect(rows[0]?.id).toBe("CL-1001");
  });

  it("shows psychologists only their own appointments", () => {
    const rows = appointmentsForRole("psychologist");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((appointment) => appointment.therapistId === "ayesha")).toBe(true);
  });

  it("shows clients only their own payment records", () => {
    const ownAppointmentIds = new Set(
      appointmentsForRole("client").map((appointment) => appointment.id),
    );
    const rows = paymentsForRole("client", demonstrationPayments("Payment Submitted", "DEMO"));
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((payment) => ownAppointmentIds.has(payment.appointmentId))).toBe(true);
  });

  it("uses one shared appointment status in every relevant portal", () => {
    const rows = demonstrationAppointments("Under Verification");
    for (const role of ["admin", "psychologist", "client", "operations"]) {
      expect(
        appointmentsForRole(role, rows).find((appointment) => appointment.id === currentAppointmentId)
          ?.status,
      ).toBe("Awaiting Payment");
    }
  });

  it("keeps original amounts, exchange rates and PKR equivalents mathematically consistent", () => {
    for (const payment of paymentRecords) {
      expect(payment.originalAmount * payment.exchangeRate).toBeCloseTo(payment.pkrEquivalent);
    }
  });

  it("keeps psychologist fees and centre shares reconciled to non-refunded payments", () => {
    for (const payment of paymentRecords.filter((record) => record.status !== "Refunded")) {
      expect(payment.psychologistFee + payment.centreShare).toBe(payment.pkrEquivalent);
    }
  });

  it("keeps refunds separate and does not create psychologist earnings on refunded payments", () => {
    const refunded = paymentRecords.find((payment) => payment.status === "Refunded");
    expect(refunded?.refundAmount).toBe(refunded?.pkrEquivalent);
    expect(refunded?.psychologistFee).toBe(0);
    expect(refunded?.centreShare).toBe(0);
  });

  it("reconciles a refunded demonstration payment without leaving fees or centre share", () => {
    const refunded = demonstrationPayments("Refunded", "DEMO-REFUND").find(
      (payment) => payment.appointmentId === currentAppointmentId,
    );
    expect(refunded?.refundAmount).toBe(5000);
    expect(refunded?.psychologistFee).toBe(0);
    expect(refunded?.centreShare).toBe(0);
    expect(refunded?.settlementStatus).toBe("Not due");
  });

  it("makes the current psychologist fee settlement-due only after separate completion", () => {
    const confirmed = demonstrationPayments("Confirmed / Paid", "DEMO").find(
      (payment) => payment.appointmentId === currentAppointmentId,
    );
    const completed = demonstrationPayments("Confirmed / Paid", "DEMO", "Completed").find(
      (payment) => payment.appointmentId === currentAppointmentId,
    );
    expect(confirmed?.settlementStatus).toBe("Not due");
    expect(completed?.settlementStatus).toBe("Pending settlement");
  });

  it("reconciles management totals to the shared payment records", () => {
    const summary = financialSummary(paymentRecords);
    expect(summary.clientPayments).toBe(37320);
    expect(summary.psychologistFees).toBe(24850);
    expect(summary.centreShare).toBe(12470);
    expect(summary.psychologistFees + summary.centreShare).toBe(summary.clientPayments);
    expect(summary.refunds).toBe(4500);
  });
});
