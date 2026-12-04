import { describe, expect, it } from "vitest";
import {
  currencies,
  centreTimezone,
  money,
  appointmentTime,
  paymentStatuses,
  bookingStatus,
} from "@/lib/demo-data";
describe("Centre demonstration rules", () => {
  it("defaults to PKR for financial display", () => expect(money(5000)).toBe("PKR 5,000"));
  it("supports all requested currencies", () =>
    expect(currencies).toEqual(["PKR", "USD", "GBP", "EUR", "SAR", "AED"]));
  it("uses Asia/Karachi as centre timezone", () => expect(centreTimezone).toBe("Asia/Karachi"));
  it("displays the same appointment in the client timezone", () => {
    expect(appointmentTime("2026-12-07T05:00:00Z", "Asia/Karachi")).toBe("10:00 am");
    expect(appointmentTime("2026-12-07T05:00:00Z", "Europe/London")).toBe("5:00 am");
  });
  it("includes the six requested payment states", () =>
    expect(paymentStatuses).toEqual([
      "Awaiting Payment",
      "Payment Submitted",
      "Under Verification",
      "Confirmed / Paid",
      "Rejected",
      "Refunded",
    ]));
  it("keeps a payment under verification pending", () =>
    expect(bookingStatus("Under Verification")).toBe("Pending payment"));
  it("confirms a booking only for confirmed payment", () => {
    expect(bookingStatus("Confirmed / Paid")).toBe("Confirmed");
    expect(bookingStatus("Payment Submitted")).toBe("Pending payment");
    expect(bookingStatus("Awaiting Payment")).toBe("Pending payment");
  });
  it("returns payment action to the client after rejection", () =>
    expect(bookingStatus("Rejected")).toBe("Payment action needed"));
  it("cancels the demonstration booking after refund", () =>
    expect(bookingStatus("Refunded")).toBe("Cancelled · refunded"));
});
