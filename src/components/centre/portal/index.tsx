import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowUpRight, CalendarDays, CreditCard, FileText, HeartHandshake, LogOut,
  RefreshCw, ShieldCheck, Users, Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";
import type { Account } from "@/lib/account.functions";
import { isBookable, portalMenus, type Role } from "@/lib/centre-rules";
import { Brand } from "../public-site";

type SignedInAccount = Account & { role: Role };
type Row = Record<string, unknown>;
type ActionState = { busy: boolean; error: string | null };

const money = (value: unknown) =>
  new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 })
    .format(Number(value ?? 0));
const dateTime = (value: unknown) => {
  if (!value) return "—";
  const date = new Date(String(value));
  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
};
const value = (row: Row, key: string) => row[key] == null ? "" : String(row[key]);
const titleCase = (s: string) => s.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const sectionTables: Record<string, string> = {
  users: "profiles", psychologists: "psychologists", clients: "client_records",
  appointments: "appointments", finance: "payments", payments: "payments",
  settlements: "settlements", onboarding: "client_records", availability: "availability_slots",
  notes: "clinical_notes", clinical_notes: "clinical_notes", clinical_access: "clinical_access_requests", earnings: "settlements", audit: "audit_logs", settings: "settings", notifications: "notifications",
  profile: "profiles", book: "availability_slots",
};

const sectionDescriptions: Record<string, string> = {
  overview: "A clear view of the work that needs your attention.",
  users: "Manage account access through the centre's role-control workflow.",
  psychologists: "Psychologist profiles, fees and active status.",
  clients: "Client records and assigned psychologist details.",
  appointments: "Review upcoming sessions and appointment status.",
  finance: "Payments, verification and centre revenue records.",
  settlements: "Prepare, approve and record psychologist payouts.",
  settings: "Booking rules, payment details and centre policies.",
  audit: "A chronological record of important centre actions.",
  onboarding: "Review client records and onboarding status.",
  availability: "Publish and manage your available session times.",
  payments: "Check submitted transfer details and update payment status.",
  notes: "Private clinical notes for your assigned clients.",
  clinical_access: "Review requests for time-limited access to clinical notes.",
  clinical_notes: "Only notes covered by an approved, unexpired access request are visible.",
  earnings: "Your settlements and payment history.",
  book: "Choose an available time with an active psychologist.",
  profile: "Your account information.",
  notifications: "Updates about your appointments, payments and centre activity.",
};

function StatCard({ label, value: display, icon: Icon, detail }: {
  label: string; value: string; icon: typeof Users; detail: string;
}) {
  return <div className="panel p-5">
    <div className="flex items-center justify-between text-muted-foreground">
      <span className="text-xs">{label}</span><Icon size={17} />
    </div>
    <p className="font-display text-2xl mt-3">{display}</p>
    <p className="text-[11px] text-muted-foreground mt-1">{detail}</p>
  </div>;
}

function Status({ children }: { children: string }) {
  const good = ["Confirmed", "Confirmed / Paid", "Completed", "Approved", "Paid", "Active"].includes(children);
  const bad = ["Cancelled", "Rejected", "No-show", "Declined", "Paused"].includes(children);
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium ${good ? "bg-emerald-50 text-emerald-700" : bad ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800"}`}>{children || "—"}</span>;
}

function RecordTable({ rows, columns, empty }: { rows: Row[]; columns: [string, string][]; empty: string }) {
  if (!rows.length) return <div className="panel p-8 text-center">
    <div className="mx-auto mb-3 size-10 rounded-full bg-secondary flex items-center justify-center"><FileText size={18} /></div>
    <p className="text-sm font-medium">Nothing here yet</p>
    <p className="text-xs text-muted-foreground mt-2">{empty}</p>
  </div>;
  return <div className="panel overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-muted/70 text-muted-foreground"><tr>
          {columns.map(([key, label]) => <th className="px-4 py-3 font-medium whitespace-nowrap" key={key}>{label}</th>)}
        </tr></thead>
        <tbody>{rows.map((row, i) => <tr key={value(row, "id") || value(row, "user_id") || i} className="border-t border-border">
          {columns.map(([key]) => <td className="px-4 py-3.5 align-top max-w-[280px]" key={key}>
            {key === "status" || key === "onboarding_status" ? <Status>{value(row, key)}</Status> :
              key === "starts_at" || key.endsWith("_at") ? dateTime(row[key]) :
              key === "centre_share_percent" ? `${value(row, key)}%` :
              key === "is_active" || key === "is_booked" ? (row[key] ? "Yes" : "No") :
              key.includes("pkr") || key.includes("fee") || key === "total_pkr" ? money(row[key]) :
              <span className="break-words">{value(row, key) || "—"}</span>}
          </td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </div>;
}

export function Portal({ account, section, title }: {
  account: SignedInAccount; section: string; title: string;
}) {
  const router = useRouter();
  const menu = portalMenus[account.role];
  const heading = menu.find(([key]) => key === section)?.[1] ?? "Overview";
  const [rows, setRows] = useState<Row[]>([]);
  const [allRows, setAllRows] = useState<Row[]>([]);
  const [appointmentOptions, setAppointmentOptions] = useState<Row[]>([]);
  const [slotOptions, setSlotOptions] = useState<Row[]>([]);
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});
  const [clientOptions, setClientOptions] = useState<Row[]>([]);
  const [psychologistOptions, setPsychologistOptions] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState<ActionState>({ busy: false, error: null });
  const [form, setForm] = useState({ psychologistId: "", appointmentId: "", clientId: "", slotId: "", reference: "", note: "", startsAt: "", duration: "50", role: "client", paymentId: "", feePkr: "5000", active: "false", psychologistName: "", focusArea: "", languages: "", bio: "", minBookingHours: "24", centreShare: "30", bankDetails: "", cancellationPolicy: "", reason: "", fullName: "", country: "", phone: "", currency: "PKR", timezone: "Asia/Karachi" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const table = sectionTables[section];
      if (section === "overview") {
        const requests: PromiseLike<{ data: unknown; error: { message: string } | null }>[] = [];
        if (account.role === "admin" || account.role === "operations") {
          requests.push(supabase.from("appointments").select("*").order("starts_at", { ascending: false }).limit(8));
          requests.push(supabase.from("payments").select("*").order("created_at", { ascending: false }).limit(8));
          requests.push(supabase.from("client_records").select("*").limit(100));
          requests.push(supabase.from("psychologists").select("*").limit(100));
        } else if (account.role === "psychologist") {
          requests.push(supabase.from("appointments").select("*").order("starts_at", { ascending: false }).limit(50));
          requests.push(supabase.from("settlements").select("*").order("created_at", { ascending: false }).limit(20));
          requests.push(supabase.from("client_records").select("*").limit(100));
        } else {
          requests.push(supabase.from("appointments").select("*").order("starts_at", { ascending: false }).limit(30));
          requests.push(supabase.from("payments").select("*").order("created_at", { ascending: false }).limit(30));
        }
        const results = await Promise.all(requests);
        const error = results.find((r) => r.error)?.error;
        if (error) throw new Error(error.message);
        setAllRows(results.flatMap((r) => (r.data ?? []) as Row[]));
        setRows((results[0]?.data ?? []) as Row[]);
      } else if (table) {
        let query = supabase.from(table as "appointments").select("*").limit(100);
        if (table === "appointments" || table === "availability_slots") {
          query = query.order("starts_at", { ascending: true });
        } else if (["payments", "settlements", "clinical_notes", "clinical_access_requests", "audit_logs", "notifications"].includes(table)) {
          query = query.order("created_at", { ascending: false });
        }
        if (section === "profile") query = query.eq("user_id" as never, account.userId as never);
        const { data, error } = await query;
        if (error) throw new Error(error.message);
        setRows((data ?? []) as Row[]);
        setAllRows((data ?? []) as Row[]);
        if (section === "clinical_access" && account.role === "admin") {
          const [clients, psychologists] = await Promise.all([
            supabase.from("profiles").select("user_id,full_name,email").order("full_name").limit(500),
            supabase.from("psychologists").select("id,name,is_active").order("name").limit(200),
          ]);
          if (clients.error) throw new Error(clients.error.message);
          if (psychologists.error) throw new Error(psychologists.error.message);
          setClientOptions((clients.data ?? []) as Row[]);
          setPsychologistOptions((psychologists.data ?? []) as Row[]);
        } else {
          setClientOptions([]);
          setPsychologistOptions([]);
        }
        if (section === "appointments" && (account.role === "admin" || account.role === "operations")) {
          const { data: slots, error: slotsError } = await supabase
            .from("availability_slots")
            .select("*")
            .eq("is_booked", false)
            .order("starts_at", { ascending: true })
            .limit(200);
          if (slotsError) throw new Error(slotsError.message);
          setSlotOptions((slots ?? []) as Row[]);
        } else {
          setSlotOptions([]);
        }
        if (section === "profile" && data?.[0]) {
          const current = data[0] as unknown as Row;
          setForm((previous) => ({
            ...previous,
            fullName: value(current, "full_name"),
            country: value(current, "country"),
            phone: value(current, "phone"),
            currency: value(current, "currency") || "PKR",
            timezone: value(current, "timezone") || "Asia/Karachi",
          }));
        }
        if (section === "settings" && data?.[0]) {
          const current = data[0] as unknown as Row;
          setForm((previous) => ({
            ...previous,
            minBookingHours: value(current, "min_booking_hours") || "24",
            centreShare: value(current, "centre_share_percent") || "30",
            bankDetails: value(current, "bank_details"),
            cancellationPolicy: value(current, "cancellation_policy"),
          }));
        }
        if (section === "notes") {
          const { data: appointments, error: appointmentsError } = await supabase
            .from("appointments")
            .select("*")
            .in("status", ["Confirmed", "Completed"])
            .order("starts_at", { ascending: false })
            .limit(100);
          if (appointmentsError) throw new Error(appointmentsError.message);
          setAppointmentOptions((appointments ?? []) as Row[]);
        } else {
          setAppointmentOptions([]);
        }
      } else {
        setRows([]); setAllRows([]); setAppointmentOptions([]);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not load this section.";
      toast.error(message);
      setRows([]); setAllRows([]);
    } finally { setLoading(false); }
  }, [account.role, account.userId, section]);

  useEffect(() => { void load(); }, [load]);

  const run = async (label: string, fn: () => Promise<{ error: { message: string } | null }>) => {
    setAction({ busy: true, error: null });
    try {
      const result = await fn();
      if (result.error) throw new Error(result.error.message);
      toast.success(label);
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : "The action could not be completed.";
      setAction({ busy: false, error: message });
      toast.error(message);
      return;
    }
    setAction({ busy: false, error: null });
  };

  const rpc = (name: string, args: Record<string, unknown>) =>
    supabase.rpc(name as never, args as never) as unknown as Promise<{ error: { message: string } | null }>;

  const handleSignOut = async () => {
    const { error } = await lovable.auth.signOut({ callbackURL: "/" });
    if (error) toast.error(error.message); else await router.invalidate();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (section === "availability") {
      if (!form.startsAt) return toast.error("Choose a date and time.");
      await run("Availability added", async () => {
        const { error } = await supabase.from("availability_slots").insert({
          psychologist_id: account.psychologistId || form.psychologistId,
          starts_at: new Date(form.startsAt).toISOString(),
          duration_min: Number(form.duration),
        });
        return { error };
      });
    } else if (section === "notes") {
      if (!form.appointmentId || !form.note.trim()) return toast.error("Choose an appointment and enter a note.");
      const appointment = appointmentOptions.find((r) => r.id === form.appointmentId);
      if (!appointment) return toast.error("Appointment not found in your accessible records.");
      await run("Clinical note saved", async () => {
        const { error } = await supabase.from("clinical_notes").insert({
          appointment_id: form.appointmentId, client_id: value(appointment, "client_id"),
          psychologist_id: account.psychologistId ?? value(appointment, "psychologist_id"),
          body: form.note.trim(),
        });
        return { error };
      });
      setForm((f) => ({ ...f, note: "" }));
    } else if (section === "clinical_access" && account.role === "admin") {
      if (!form.clientId.trim() || !form.psychologistId.trim() || !form.reason.trim()) return toast.error("Enter the client, psychologist and reason for access.");
      await run("Clinical access request sent", async () => {
        const { error } = await supabase.from("clinical_access_requests").insert({ admin_user_id: account.userId, client_id: form.clientId.trim(), psychologist_id: form.psychologistId.trim(), reason: form.reason.trim() });
        return { error };
      });
      setForm((current) => ({ ...current, reason: "" }));
    } else if (section === "payments" && account.role === "client") {
      if (!form.paymentId || !form.reference.trim()) return toast.error("Select a payment and enter the transfer reference.");
      await run("Payment details submitted for verification", () =>
        rpc("submit_payment_proof", {
          _payment_id: form.paymentId,
          _reference: form.reference.trim(),
          _proof_path: null,
        }),
      );
      setForm((current) => ({ ...current, reference: "" }));
    } else if (section === "psychologists" && account.role === "admin") {
      if (!form.psychologistId.trim()) return toast.error("Enter the psychologist record ID.");
      await run("Psychologist profile updated", async () => {
        if (!form.psychologistName.trim()) return toast.error("Enter the psychologist's public name.");
        const { error } = await supabase.from("psychologists").update({
          name: form.psychologistName.trim(),
          focus_area: form.focusArea.trim(),
          languages: form.languages.trim(),
          bio: form.bio.trim(),
          fee_pkr: Number(form.feePkr),
          is_active: form.active === "true",
        }).eq("id", form.psychologistId.trim());
        return { error };
      });
    } else if (section === "profile") {
      await run("Profile updated", async () => {
        const { error } = await supabase.from("profiles").update({
          full_name: form.fullName.trim(),
          country: form.country.trim(),
          phone: form.phone.trim(),
          currency: form.currency,
          timezone: form.timezone,
        }).eq("user_id", account.userId);
        return { error };
      });
    } else if (section === "settings" && account.role === "admin") {
      const settingsRow = rows[0];
      if (!settingsRow) return toast.error("Centre settings were not found.");
      await run("Centre settings saved", async () => {
        const { error } = await supabase.from("settings").update({ min_booking_hours: Number(form.minBookingHours), centre_share_percent: Number(form.centreShare), bank_details: form.bankDetails, cancellation_policy: form.cancellationPolicy }).eq("id", true);
        return { error };
      });
    } else if (section === "users" && account.role === "admin") {
      if (!form.clientId.trim()) return toast.error("Enter the account user ID.");
      await run("Account role updated", () =>
        rpc("set_user_role", { _user_id: form.clientId.trim(), _role: form.role }),
      );
    } else if (section === "book") {
      if (!form.slotId) return toast.error("Choose an available session time.");
      const selectedSlot = rows.find((row) => value(row, "id") === form.slotId);
      if (!selectedSlot || selectedSlot.is_booked || !isBookable(value(selectedSlot, "starts_at"), new Date())) {
        return toast.error("This time is no longer available. Please refresh and choose another slot.");
      }
      await run("Appointment request created", async () => {
        const { error } = await rpc("book_appointment", { _slot_id: form.slotId, _session_type: "Individual therapy" });
        return { error };
      });
    }
  };

  const columnsBySection: Record<string, [string, string][]> = {
    users: [["user_id", "Account ID"], ["full_name", "Name"], ["email", "Email"], ["country", "Country"], ["currency", "Currency"]],
    psychologists: [["id", "Psychologist ID"], ["name", "Psychologist"], ["focus_area", "Focus area"], ["languages", "Languages"], ["fee_pkr", "Fee (PKR)"], ["is_active", "Active"]],
    clients: [["client_id", "Client ID"], ["psychologist_id", "Psychologist ID"], ["onboarding_status", "Onboarding"]],
    onboarding: [["client_id", "Client ID"], ["psychologist_id", "Assigned psychologist"], ["onboarding_status", "Status"], ["updated_at", "Updated"]],
    appointments: [["number", "Appointment"], ["starts_at", "Session time"], ["psychologist_id", "Psychologist"], ["status", "Status"]],
    finance: [["number", "Payment"], ["appointment_id", "Appointment ID"], ["pkr_equivalent", "Amount (PKR)"], ["status", "Status"], ["created_at", "Created"]],
    payments: [["number", "Payment"], ["appointment_id", "Appointment ID"], ["pkr_equivalent", "Amount (PKR)"], ["status", "Status"], ["created_at", "Created"]],
    settlements: [["number", "Settlement"], ["psychologist_id", "Psychologist"], ["total_pkr", "Total (PKR)"], ["session_count", "Sessions"], ["status", "Status"]],
    availability: [["starts_at", "Starts at"], ["duration_min", "Duration (min)"], ["is_booked", "Booked"]],
    clinical_access: [["client_id", "Client"], ["psychologist_id", "Psychologist"], ["reason", "Reason"], ["status", "Status"], ["created_at", "Requested"]],
    clinical_notes: [["client_id", "Client"], ["appointment_id", "Appointment"], ["progress", "Progress"], ["created_at", "Created"], ["body", "Clinical note"]],
    notes: [["appointment_id", "Appointment"], ["progress", "Progress"], ["created_at", "Created"], ["body", "Clinical note"]],
    earnings: [["number", "Settlement"], ["total_pkr", "Total (PKR)"], ["session_count", "Sessions"], ["status", "Status"], ["created_at", "Created"]],
    audit: [["created_at", "When"], ["actor_role", "Role"], ["action", "Action"], ["entity", "Record type"], ["summary", "Summary"]],
    settings: [["min_booking_hours", "Booking notice (hours)"], ["centre_share_percent", "Centre share (%)"], ["bank_details", "Bank details"], ["cancellation_policy", "Cancellation policy"]],
    notifications: [["title", "Notification"], ["body", "Details"], ["created_at", "Received"], ["read_at", "Read at"]],
    profile: [["full_name", "Name"], ["email", "Email"], ["country", "Country"], ["phone", "Phone"], ["currency", "Currency"], ["timezone", "Timezone"]],
    book: [["starts_at", "Available time"], ["psychologist_id", "Psychologist ID"], ["duration_min", "Duration (min)"]],
  };

  const stats = (() => {
    if (account.role === "admin" || account.role === "operations") {
      return [
        ["Appointments", String(rows.length), "Recent appointment records", CalendarDays],
        ["Clients", String(allRows.filter((r) => r.onboarding_status !== undefined).length), "Client records in view", Users],
        ["Pending payments", String(allRows.filter((r) => ["Payment Submitted", "Under Verification"].includes(value(r, "status"))).length), "Awaiting review", CreditCard],
        ["Payments in view", String(allRows.filter((r) => r.pkr_equivalent !== undefined).length), "Recent payment records", Wallet],
      ] as const;
    }
    if (account.role === "psychologist") return [
      ["Appointments", String(rows.length), "Your accessible appointments", CalendarDays],
      ["Settlements", String(allRows.filter((r) => r.total_pkr !== undefined).length), "Your payout records", Wallet],
      ["Clients", String(allRows.filter((r) => r.onboarding_status !== undefined).length), "Assigned client records", Users],
      ["Next step", "Review", "Keep session records up to date", FileText],
    ] as const;
    return [
      ["Appointments", String(rows.length), "Your appointment records", CalendarDays],
      ["Payments", String(allRows.filter((r) => r.pkr_equivalent !== undefined).length), "Your payment records", CreditCard],
      ["Support", "Available", "Contact the centre for help", HeartHandshake],
      ["Privacy", "Protected", "Only your permitted records are shown", ShieldCheck],
    ] as const;
  })();

  const showForm = ["availability", "notes", "book"].includes(section) || (section === "clinical_access" && account.role === "admin") || (section === "psychologists" && account.role === "admin") || section === "profile" || (section === "settings" && account.role === "admin") || (section === "payments" && account.role === "client") || (section === "users" && account.role === "admin");
  const activeRows = section === "overview" ? rows : rows;
  const columns = columnsBySection[section] ?? [];
  const isPayments = section === "payments" || section === "finance";
  const isAppointments = section === "appointments";
  const isSettlements = section === "settlements";
  const isOverview = section === "overview";
  const isNotifications = section === "notifications";

  return <div className="min-h-screen bg-background fade-in">
    <aside className="portal-sidebar sidebar-open">
      <div className="px-5 pt-8 pb-7"><Brand /></div>
      <div className="px-5 mb-4"><p className="eyebrow text-[9px]">{title} workspace</p></div>
      <nav className="px-4 space-y-1 flex-1 overflow-auto">
        {menu.map(([key, label]) => <Link className="sidebar-link" key={key} to="/portal/$role/$section"
          params={{ role: account.role, section: key }}>{label}</Link>)}
      </nav>
      <div className="p-4 border-t border-border space-y-2">
        <p className="text-xs font-medium truncate">{account.name ?? account.email ?? "Signed in"}</p>
        <p className="text-[10px] text-muted-foreground">{title} account</p>
        <Button size="sm" variant="outline" className="w-full" onClick={() => {
          const { error } = lovable.auth.openAccount({ locale: "en" });
          if (error) toast.error(error.message);
        }}>Manage account <ArrowUpRight size={13} /></Button>
        <Button size="sm" className="w-full" onClick={() => void handleSignOut()}>Sign out <LogOut size={13} /></Button>
      </div>
    </aside>
    <div className="portal-main">
      <main className="px-5 lg:px-8 py-7 max-w-[1600px] mx-auto">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-7">
          <div><p className="eyebrow text-[9px] mb-2">Psychology for Soul · {title} workspace</p>
            <h1 className="font-display text-3xl">{heading}</h1>
            <p className="text-xs text-muted-foreground mt-2">{sectionDescriptions[section] ?? "Your private centre workspace."}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}><RefreshCw size={14} className="mr-2" />Refresh</Button>
        </div>

        {isOverview && <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
          {stats.map(([label, display, detail, Icon]) => <StatCard key={label} label={label} value={display} detail={detail} icon={Icon} />)}
        </div>}

        {showForm && <form className="panel p-5 mb-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4" onSubmit={(e) => void submit(e)}>
          <div className="sm:col-span-2 lg:col-span-3"><h2 className="font-medium text-sm">{section === "availability" ? "Add availability" : section === "notes" ? "Add a clinical note" : "Request a session"}</h2>
            <p className="text-xs text-muted-foreground mt-1">Changes are submitted to the centre database and checked against your account permissions.</p></div>
          {section === "availability" && <>
            {account.role !== "psychologist" && <label className="text-xs">Psychologist ID<input className="field mt-2" required value={form.psychologistId} onChange={(e) => setForm({ ...form, psychologistId: e.target.value })} placeholder="Psychologist record ID" /></label>}
            <label className="text-xs">Date and time<input className="field mt-2" type="datetime-local" required value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} /></label>
            <label className="text-xs">Duration<select className="field mt-2" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}><option value="50">50 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option></select></label>
          </>}
          {section === "clinical_access" && account.role === "admin" && <>
            <label className="text-xs">Client<select className="field mt-2" required value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}><option value="">Choose a client</option>{clientOptions.map((client) => <option key={value(client, "user_id")} value={value(client, "user_id")}>{value(client, "full_name") || value(client, "email") || value(client, "user_id")}</option>)}</select></label>
            <label className="text-xs">Assigned psychologist<select className="field mt-2" required value={form.psychologistId} onChange={(e) => setForm({ ...form, psychologistId: e.target.value })}><option value="">Choose a psychologist</option>{psychologistOptions.filter((psychologist) => psychologist.is_active).map((psychologist) => <option key={value(psychologist, "id")} value={value(psychologist, "id")}>{value(psychologist, "name")}</option>)}</select></label>
            <label className="text-xs sm:col-span-2">Reason for access<textarea className="field mt-2" required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Explain the operational reason. Access expires after seven days if approved." /></label>
          </>}
          {section === "notes" && <>
            <label className="text-xs sm:col-span-2">Appointment<select className="field mt-2" required value={form.appointmentId} onChange={(e) => setForm({ ...form, appointmentId: e.target.value })}><option value="">Select an appointment</option>{appointmentOptions.map((r) => <option key={value(r, "id")} value={value(r, "id")}>APT-{value(r, "number")} · {dateTime(r.starts_at)}</option>)}</select></label>
            <label className="text-xs sm:col-span-2 lg:col-span-3">Clinical note<textarea className="field mt-2 min-h-28" required value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Record relevant session observations. Notes are private and access-controlled." /></label>
          </>}
          {section === "payments" && account.role === "client" && <>
            <label className="text-xs">Payment<select className="field mt-2" required value={form.paymentId} onChange={(e) => setForm({ ...form, paymentId: e.target.value })}><option value="">Select a payment</option>{rows.filter((r) => ["Awaiting Payment", "Rejected"].includes(value(r, "status"))).map((r) => <option key={value(r, "id")} value={value(r, "id")}>PAY-{value(r, "number")} · {money(r.pkr_equivalent)}</option>)}</select></label>
            <label className="text-xs">Bank transfer reference<input className="field mt-2" required value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="Your transaction reference" /></label>
          </>}
          {section === "psychologists" && account.role === "admin" && <>
            <label className="text-xs sm:col-span-2">Psychologist<select className="field mt-2" required value={form.psychologistId} onChange={(e) => {
              const selected = rows.find((row) => value(row, "id") === e.target.value);
              setForm({ ...form, psychologistId: e.target.value, psychologistName: selected ? value(selected, "name") : "", focusArea: selected ? value(selected, "focus_area") : "", languages: selected ? value(selected, "languages") : "", bio: selected ? value(selected, "bio") : "", feePkr: selected ? value(selected, "fee_pkr") : "5000", active: selected?.is_active ? "true" : "false" });
            }}><option value="">Choose a psychologist</option>{rows.map((row) => <option key={value(row, "id")} value={value(row, "id")}>{value(row, "name")} · {row.is_active ? "Active" : "Inactive"}</option>)}</select></label>
            <label className="text-xs">Public name<input className="field mt-2" required value={form.psychologistName} onChange={(e) => setForm({ ...form, psychologistName: e.target.value })} /></label>
            <label className="text-xs">Session fee (PKR)<input className="field mt-2" type="number" min="0" value={form.feePkr} onChange={(e) => setForm({ ...form, feePkr: e.target.value })} /></label>
            <label className="text-xs">Focus areas<input className="field mt-2" value={form.focusArea} onChange={(e) => setForm({ ...form, focusArea: e.target.value })} /></label>
            <label className="text-xs">Languages<input className="field mt-2" value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} /></label>
            <label className="text-xs sm:col-span-2 lg:col-span-3">Public bio<textarea className="field mt-2" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
            <label className="text-xs">Public booking status<select className="field mt-2" value={form.active} onChange={(e) => setForm({ ...form, active: e.target.value })}><option value="false">Inactive</option><option value="true">Active</option></select></label>
          </>}
          {section === "profile" && <>
            <label className="text-xs">Full name<input className="field mt-2" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></label>
            <label className="text-xs">Country<input className="field mt-2" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></label>
            <label className="text-xs">Phone<input className="field mt-2" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            <label className="text-xs">Currency<select className="field mt-2" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>{["PKR", "USD", "GBP", "EUR", "SAR", "AED"].map((currency) => <option key={currency}>{currency}</option>)}</select></label>
            <label className="text-xs">Timezone<input className="field mt-2" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} placeholder="Asia/Karachi" /></label>
          </>}
          {section === "settings" && account.role === "admin" && <>
            <label className="text-xs">Minimum booking notice (hours)<input className="field mt-2" type="number" min="0" value={form.minBookingHours} onChange={(e) => setForm({ ...form, minBookingHours: e.target.value })} /></label>
            <label className="text-xs">Centre share (%)<input className="field mt-2" type="number" min="0" max="100" value={form.centreShare} onChange={(e) => setForm({ ...form, centreShare: e.target.value })} /></label>
            <label className="text-xs sm:col-span-2">Bank details<textarea className="field mt-2" value={form.bankDetails} onChange={(e) => setForm({ ...form, bankDetails: e.target.value })} /></label>
            <label className="text-xs sm:col-span-2">Cancellation policy<textarea className="field mt-2" value={form.cancellationPolicy} onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })} /></label>
          </>}
          {section === "users" && account.role === "admin" && <>
            <label className="text-xs sm:col-span-2">Account user ID<input className="field mt-2" required value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} placeholder="User ID from the account record" /></label>
            <label className="text-xs">New role<select className="field mt-2" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="client">Client</option><option value="psychologist">Psychologist</option><option value="operations">Operations</option><option value="admin">Admin</option></select></label>
          </>}
          {section === "book" && <label className="text-xs sm:col-span-2">Available session<select className="field mt-2" required value={form.slotId} onChange={(e) => setForm({ ...form, slotId: e.target.value })}><option value="">Choose a time</option>{rows.filter((r) => !r.is_booked && isBookable(value(r, "starts_at"), new Date())).map((r) => <option key={value(r, "id")} value={value(r, "id")}>{dateTime(r.starts_at)} · {value(r, "duration_min")} minutes</option>)}</select></label>}
          <div className="sm:col-span-2 lg:col-span-3"><Button type="submit" disabled={action.busy}>{action.busy ? "Saving…" : "Submit"}</Button></div>
        </form>}

        {loading ? <div className="panel p-10 text-center text-sm text-muted-foreground">Loading your records…</div> :
          isOverview ? <div className="grid xl:grid-cols-2 gap-5">
            <section><div className="flex items-center justify-between mb-3"><h2 className="font-medium text-sm">Recent activity</h2><span className="text-[10px] text-muted-foreground">Latest records permitted for your role</span></div>
              <RecordTable rows={rows.slice(0, 8)} columns={account.role === "client" ? [["number", "Appointment"], ["starts_at", "Session time"], ["status", "Status"]] : [["number", "Appointment"], ["starts_at", "Session time"], ["status", "Status"]]} empty="Your recent records will appear here." />
            </section>
            <section><div className="flex items-center justify-between mb-3"><h2 className="font-medium text-sm">Helpful shortcuts</h2></div>
              <div className="grid sm:grid-cols-2 gap-3">{menu.filter(([key]) => key !== "overview").slice(0, 4).map(([key, label]) => <Link key={key} to="/portal/$role/$section" params={{ role: account.role, section: key }} className="panel p-4 flex items-center justify-between hover:border-primary/40 transition-colors"><span className="text-xs font-medium">{label}</span><ArrowUpRight size={15} className="text-primary" /></Link>)}</div>
              <div className="panel p-5 mt-4 flex gap-3"><ShieldCheck className="text-primary shrink-0" size={18} /><p className="text-xs text-muted-foreground leading-5">Your view is limited by your account role and the database's row-level access rules. Clinical notes are not shown in general centre reports.</p></div>
            </section>
          </div> : <section>
            <div className="flex items-center justify-between mb-3"><h2 className="font-medium text-sm">{heading}</h2><span className="text-[10px] text-muted-foreground">{rows.length} record(s)</span></div>
            <RecordTable rows={activeRows} columns={columns} empty="Records will appear here when they are created or assigned." />
          </section>
        }

        {!loading && section === "clinical_access" && account.role === "psychologist" && <section className="panel p-5 mt-5">
          <h2 className="font-medium text-sm mb-3">Access decisions</h2>
          <p className="text-xs text-muted-foreground mb-4">Approving a request grants the requesting Admin access to this client's notes for seven days. Declining keeps the notes private.</p>
          <div className="space-y-3">{rows.filter((r) => value(r, "status") === "Requested").map((row) => <div key={value(row, "id")} className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div><p className="text-xs font-medium">Client: {value(row, "client_id")}</p><p className="text-[11px] text-muted-foreground mt-1">{value(row, "reason")}</p></div>
            <div className="flex gap-2"><Button size="sm" onClick={() => void run("Clinical access approved for seven days", () => rpc("decide_clinical_access", { _request_id: value(row, "id"), _approve: true }))}>Approve</Button><Button size="sm" variant="outline" onClick={() => void run("Clinical access declined", () => rpc("decide_clinical_access", { _request_id: value(row, "id"), _approve: false }))}>Decline</Button></div>
          </div>)}</div>
        </section>}

        {!loading && section === "onboarding" && <p className="text-xs text-muted-foreground mt-4">Client records are shown according to staff permissions. Assignment changes will be enabled once the centre's dedicated database workflow is added; this screen does not directly alter client assignments.</p>}

        {!loading && isNotifications && <section className="panel p-5 mt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div><h2 className="font-medium text-sm">Your notifications</h2><p className="text-xs text-muted-foreground mt-1">Only notifications addressed to your signed-in account are shown.</p></div>
            <Button size="sm" variant="outline" disabled={action.busy || !rows.some((r) => !r.read_at)} onClick={() => void run("Notifications marked as read", async () => {
              const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", account.userId).is("read_at", null);
              return { error };
            })}>Mark all as read</Button>
          </div>
          <div className="space-y-3">{rows.map((row) => <article key={value(row, "id")} className={`rounded-md border p-4 ${row.read_at ? "border-border" : "border-primary/40 bg-secondary/40"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0"><div className="flex items-center gap-2"><h3 className="text-sm font-medium">{value(row, "title")}</h3>{!row.read_at && <span className="size-2 rounded-full bg-primary" />}</div><p className="text-xs text-muted-foreground leading-6 mt-2">{value(row, "body")}</p><p className="text-[10px] text-muted-foreground mt-2">{dateTime(row.created_at)}</p></div>
              {!row.read_at && <Button size="sm" variant="outline" disabled={action.busy} onClick={() => void run("Notification marked as read", async () => {
                const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", value(row, "id")).eq("user_id", account.userId);
                return { error };
              })}>Mark read</Button>}
            </div>
          </article>)}</div>
          {!rows.length && <p className="text-xs text-muted-foreground py-5">You’re all caught up. New updates will appear here.</p>}
        </section>}

        {!loading && isPayments && (account.role === "admin" || account.role === "operations") && <section className="panel p-5 mt-5">
          <h2 className="font-medium text-sm mb-3">Payment review actions</h2>
          <p className="text-xs text-muted-foreground mb-4">Only staff can review submitted payments. The database enforces the allowed status transitions.</p>
          <div className="space-y-3">{rows.filter((r) => ["Payment Submitted", "Under Verification"].includes(value(r, "status"))).map((r) => <div key={value(r, "id")} className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div><p className="text-xs font-medium">Payment #{value(r, "number")} · {money(r.pkr_equivalent)}</p><p className="text-[10px] text-muted-foreground">Reference: {value(r, "reference") || "Not supplied"} · {value(r, "status")}</p></div>
            <div className="flex gap-2">{value(r, "status") === "Payment Submitted" && <Button size="sm" variant="outline" disabled={action.busy} onClick={() => void run("Payment moved to verification", () => rpc("review_payment", { _payment_id: value(r, "id"), _status: "Under Verification" }))}>Verify</Button>}
              <Button size="sm" disabled={action.busy} onClick={() => void run("Payment confirmed", () => rpc("review_payment", { _payment_id: value(r, "id"), _status: "Confirmed / Paid" }))}>Confirm payment</Button>
              <Button size="sm" variant="destructive" disabled={action.busy} onClick={() => void run("Payment rejected", () => rpc("review_payment", { _payment_id: value(r, "id"), _status: "Rejected" }))}>Reject</Button></div>
          </div>)}</div>
        </section>}

        {!loading && isAppointments && (account.role === "admin" || account.role === "operations") && <section className="panel p-5 mt-5">
          <h2 className="font-medium text-sm mb-3">Reschedule requests</h2>
          <div className="space-y-3">{rows.filter((row) => row.reschedule_requested).map((row) => {
            const appointmentId = value(row, "id");
            const available = slotOptions.filter((slot) => value(slot, "psychologist_id") === value(row, "psychologist_id"));
            return <div key={appointmentId} className="flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
              <div className="min-w-48"><p className="text-xs font-medium">APT-{value(row, "number")}</p><p className="text-[10px] text-muted-foreground mt-1">{value(row, "reschedule_note") || "Client requested a new time."}</p></div>
              <div className="flex flex-1 flex-wrap gap-2 items-end">
                <label className="text-xs flex-1 min-w-56">New session time<select className="field mt-2" value={selectedSlots[appointmentId] ?? ""} onChange={(event) => setSelectedSlots((current) => ({ ...current, [appointmentId]: event.target.value }))}><option value="">Select an available time</option>{available.map((slot) => <option key={value(slot, "id")} value={value(slot, "id")}>{dateTime(slot.starts_at)} · {value(slot, "duration_min")} min</option>)}</select></label>
                <Button size="sm" disabled={action.busy || !selectedSlots[appointmentId]} onClick={() => void run("Appointment rescheduled", () => rpc("reschedule_appointment", { _appointment_id: appointmentId, _slot_id: selectedSlots[appointmentId] }))}>Confirm reschedule</Button>
              </div>
            </div>;
          })}</div>
          {!rows.some((row) => row.reschedule_requested) && <p className="text-xs text-muted-foreground">No reschedule requests are waiting for review.</p>}
        </section>}

        {!loading && isAppointments && (account.role === "psychologist" || account.role === "admin" || account.role === "client") && <section className="panel p-5 mt-5">
          <h2 className="font-medium text-sm mb-3">Appointment actions</h2>
          <div className="space-y-3">{rows.filter((r) => (value(r, "status") === "Confirmed" && (account.role === "psychologist" || account.role === "admin")) || (account.role === "client" && !["Completed", "Cancelled", "No-show"].includes(value(r, "status")))).map((r) => <div key={value(r, "id")} className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div><p className="text-xs font-medium">APT-{value(r, "number")}</p><p className="text-[10px] text-muted-foreground">{dateTime(r.starts_at)}</p></div>
            <div className="flex gap-2">{(account.role === "psychologist" || account.role === "admin") && <><Button size="sm" onClick={() => void run("Session marked completed", () => rpc("record_session_outcome", { _appointment_id: value(r, "id"), _outcome: "Completed" }))}>Completed</Button><Button size="sm" variant="outline" onClick={() => void run("Session marked no-show", () => rpc("record_session_outcome", { _appointment_id: value(r, "id"), _outcome: "No-show" }))}>No-show</Button></>}{account.role === "client" && <><Button size="sm" variant="outline" onClick={() => void run("Reschedule request sent", () => rpc("request_reschedule", { _appointment_id: value(r, "id"), _note: "Client requested a reschedule." }))}>Request reschedule</Button><Button size="sm" variant="destructive" onClick={() => void run("Appointment cancelled", () => rpc("cancel_appointment", { _appointment_id: value(r, "id"), _reason: "Cancelled by client" }))}>Cancel</Button></>}</div>
          </div>)}</div>
        </section>}

        {!loading && isSettlements && <section className="panel p-5 mt-5">
          <h2 className="font-medium text-sm mb-3">Settlement workflow</h2>
          {account.role === "operations" || account.role === "admin" ? <form className="flex flex-wrap gap-3 items-end" onSubmit={(e) => { e.preventDefault(); if (!form.psychologistId.trim()) return; void run("Settlement prepared", () => rpc("prepare_settlement", { _psychologist_id: form.psychologistId.trim() })); }}>
            <label className="text-xs flex-1 min-w-64">Psychologist record ID<input className="field mt-2" value={form.psychologistId} onChange={(e) => setForm({ ...form, psychologistId: e.target.value })} placeholder="Paste psychologist ID" required /></label><Button type="submit" disabled={action.busy}>Prepare settlement</Button>
          </form> : <p className="text-xs text-muted-foreground">Your payout records are listed above. The centre will update the status after approval and payment.</p>}
          {account.role === "admin" && <div className="space-y-3 mt-5">{rows.filter((r) => value(r, "status") === "Prepared" || value(r, "status") === "Approved").map((r) => <div key={value(r, "id")} className="flex flex-wrap justify-between items-center gap-3 border-t border-border pt-3"><p className="text-xs">SET-{value(r, "number")} · {money(r.total_pkr)} · {value(r, "status")}</p><div className="flex gap-2">{value(r, "status") === "Prepared" && <><Button size="sm" onClick={() => void run("Settlement approved", () => rpc("review_settlement", { _settlement_id: value(r, "id"), _status: "Approved" }))}>Approve</Button><Button size="sm" variant="outline" onClick={() => void run("Settlement rejected", () => rpc("review_settlement", { _settlement_id: value(r, "id"), _status: "Rejected" }))}>Reject</Button></>}{value(r, "status") === "Approved" && <Button size="sm" onClick={() => void run("Settlement marked paid", () => rpc("review_settlement", { _settlement_id: value(r, "id"), _status: "Paid" }))}>Mark paid</Button>}</div></div>)}</div>}
        </section>}

        {action.error && <p role="alert" className="text-xs text-destructive mt-4">{action.error}</p>}
        <p className="text-[10px] text-muted-foreground mt-8">Private workspace · All actions are subject to your role permissions and server-side database rules.</p>
      </main>
    </div>
  </div>;
}
