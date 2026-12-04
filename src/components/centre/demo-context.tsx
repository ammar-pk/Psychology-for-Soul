import { createContext, useContext, useState, type ReactNode } from "react";
import { type Currency, type PaymentStatus, centreTimezone } from "@/lib/demo-data";
type DemoState = {
  currency: Currency;
  setCurrency: (value: Currency) => void;
  timezone: string;
  setTimezone: (value: string) => void;
  paymentStatus: PaymentStatus;
  setPaymentStatus: (value: PaymentStatus) => void;
  reference: string;
  setReference: (value: string) => void;
  booked: boolean;
  setBooked: (value: boolean) => void;
};
const DemoContext = createContext<DemoState | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>("PKR");
  const [timezone, setTimezone] = useState(centreTimezone);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("Payment Submitted");
  const [reference, setReference] = useState("DEMO-TRF-0824");
  const [booked, setBooked] = useState(false);
  return (
    <DemoContext.Provider
      value={{
        currency,
        setCurrency,
        timezone,
        setTimezone,
        paymentStatus,
        setPaymentStatus,
        reference,
        setReference,
        booked,
        setBooked,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("DemoProvider is required");
  return context;
}
