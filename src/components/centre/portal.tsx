import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  CreditCard,
  Wallet,
  MessageSquare,
  LifeBuoy,
  BarChart3,
  Settings,
  Bell,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Search,
  ChevronRight,
  ChevronLeft,
  Clock,
  Video,
  CircleCheck,
  Menu,
  X,
  FileText,
  Heart,
  SlidersHorizontal,
  Download,
  Globe2,
  Check,
  Mail,
  ClipboardList,
  Sparkles,
  Leaf,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand, CurrencyControl, TimezoneSelect } from "./public-site";
import { useDemo } from "./demo-context";
import {
  appointmentDate,
  appointmentStatusFromPayment,
  appointments,
  appointmentsForRole,
  canRecordSessionOutcome,
  canVerifyPayments,
  centreTimezone,
  clientsForRole,
  currentAppointmentId,
  demonstrationAppointments,
  demonstrationPayments,
  exchangeRateLabel,
  financialSummary,
  money,
  appointmentTime,
  originalPaymentAmount,
  paymentRecords,
  paymentStatuses,
  paymentsForRole,
  sessionOutcomes,
  therapists,
  type Appointment,
  type PaymentRecord,
  type SessionOutcome,
} from "@/lib/demo-data";
const roleNames: Record<string, string> = {
  admin: "Admin",
  psychologist: "Psychologist",
  client: "Client",
  operations: "Operations",
};
const menus: Record<string, [string, string, typeof Users][]> = {
  admin: [
    ["overview", "Overview", LayoutDashboard],
    ["clients", "Clients", Users],
    ["psychologists", "Psychologists", Heart],
    ["bookings", "Appointments", CalendarDays],
    ["payments", "Payments", CreditCard],
    ["settlements", "Settlements", Wallet],
    ["feedback", "Feedback", MessageSquare],
    ["support", "Support", LifeBuoy],
    ["reports", "Reports", BarChart3],
  ],
  psychologist: [
    ["overview", "Overview", LayoutDashboard],
    ["appointments", "Appointments", CalendarDays],
    ["availability", "Availability", Clock],
    ["clients", "Assigned clients", Users],
    ["sessions", "Session history", FileText],
    ["notes", "Session notes", ClipboardList],
    ["goals", "Goals & progress", Heart],
    ["earnings", "Earnings & settlements", Wallet],
    ["feedback", "Feedback", MessageSquare],
  ],
  client: [
    ["overview", "Overview", LayoutDashboard],
    ["appointments", "My appointments", CalendarDays],
    ["psychologists", "Find a psychologist", Users],
    ["payments", "Payments & receipts", CreditCard],
    ["sessions", "Past sessions", Video],
    ["feedback", "My feedback", MessageSquare],
    ["support", "Support", LifeBuoy],
  ],
  operations: [
    ["overview", "Overview", LayoutDashboard],
    ["inquiries", "New inquiries", Mail],
    ["onboarding", "Client onboarding", Users],
    ["allocation", "Psychologist matching", Heart],
    ["bookings", "Bookings", CalendarDays],
    ["payments", "Payment follow-ups", CreditCard],
    ["support", "Support requests", LifeBuoy],
    ["communications", "Communication history", MessageSquare],
  ],
};
export function Status({ value }: { value: string }) {
  const kind = /Pending|Awaiting|Submitted|Verification|New/.test(value)
    ? "status-pending"
    : /Rejected|Cancelled/.test(value)
      ? "status-danger"
      : /Online|Completed|Resolved/.test(value)
        ? "status-info"
        : "";
  return (
    <span className={`status ${kind}`}>
      <span className="size-1 rounded-full bg-current" />
      {value}
    </span>
  );
}
function Avatar({ initials }: { initials: string }) {
  return <span className="avatar-demo">{initials}</span>;
}
function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-2xl">{title}</h2>
          <Button size="icon" variant="ghost" aria-label="Close dialog" onClick={onClose}>
            <X />
          </Button>
        </div>
        {children}
      </section>
    </div>
  );
}
function SectionPanel({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2 className="font-medium text-sm">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
export function Portal({ role: requestedRole, section }: { role: string; section: string }) {
  const role = roleNames[requestedRole] ? requestedRole : "admin";
  const navigate = useNavigate();
  const { timezone, setTimezone, paymentStatus, sessionOutcome, reference } = useDemo();
  const [sidebar, setSidebar] = useState(false);
  const [notice, setNotice] = useState(false);
  const [modal, setModal] = useState("");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(currentAppointmentId);
  const [selectedPayment, setSelectedPayment] = useState("DEMO-PAY-1042");
  const [selectedClient, setSelectedClient] = useState("Demo Client 01");
  const verificationCount = demonstrationPayments(paymentStatus, reference, sessionOutcome).filter((payment) =>
    ["Payment Submitted", "Under Verification"].includes(payment.status),
  ).length;
  const sectionAllowed =
    section === "profile" || Boolean(menus[role]?.some(([key]) => key === section));
  const title =
    menus[role]?.find((m) => m[0] === section)?.[1] ??
    (section === "profile" ? "Profile & preferences" : "Overview");
  const go = (s: string) =>
    navigate({ to: "/portal/$role/$section", params: { role, section: s } });
  const link = (s: string, text: string) => (
    <Link
      className="text-xs text-primary flex items-center gap-1"
      to="/portal/$role/$section"
      params={{ role, section: s }}
    >
      {text}
      <ArrowUpRight size={13} />
    </Link>
  );
  return (
    <div className="fade-in">
      <aside className={`portal-sidebar ${sidebar ? "sidebar-open" : ""}`}>
        <div className="px-5 pt-8 pb-7">
          <Brand />
        </div>
        <div className="mx-4 mb-5">
          <label className="field-label text-muted-foreground">DEMONSTRATION WORKSPACE</label>
          <select
            aria-label="Demonstration role"
            value={role}
            className="field text-xs bg-muted"
            onChange={(e) => {
              setSidebar(false);
              navigate({
                to: "/portal/$role/$section",
                params: { role: e.target.value, section: "overview" },
              });
            }}
          >
            {Object.entries(roleNames).map(([key, value]) => (
              <option key={key} value={key}>
                {value} portal
              </option>
            ))}
          </select>
        </div>
        <p className="text-[9px] uppercase tracking-[1.5px] text-muted-foreground px-7 mb-3">
          Workspace
        </p>
        <nav className="px-4 space-y-1 flex-1 overflow-auto">
          {menus[role]?.map(([key, label, Icon]) => (
            <Link
              className="sidebar-link"
              key={key}
              to="/portal/$role/$section"
              params={{ role, section: key }}
              onClick={() => setSidebar(false)}
            >
              <Icon size={17} strokeWidth={1.6} />
              {label}
              {key === "payments" && role === "admin" && verificationCount > 0 && (
                <span className="ml-auto text-[10px] bg-warning-light text-warning px-1.5 rounded">
                  {verificationCount}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-border space-y-1">
          <Link
            className="sidebar-link"
            to="/portal/$role/$section"
            params={{ role, section: "profile" }}
          >
            <Settings size={17} />
            Settings
          </Link>
          <Link className="sidebar-link" to="/">
            <Globe2 size={17} />
            Visit public website <ArrowUpRight size={13} className="ml-auto" />
          </Link>
          <div className="flex gap-3 items-center px-3 py-4 mt-2 border-t border-border">
            <Avatar
              initials={
                role === "admin"
                  ? "CM"
                  : role === "client"
                    ? "D1"
                    : role === "psychologist"
                      ? "AM"
                      : "OT"
              }
            />
            <div>
              <p className="text-xs font-medium">
                {role === "admin"
                  ? "Centre manager"
                  : role === "psychologist"
                    ? "Ayesha M."
                    : role === "client"
                      ? "Demo Client 01"
                      : "Operations team"}
              </p>
              <p className="text-[10px] text-muted-foreground mt-1">
                {roleNames[role]} · Demo account
              </p>
            </div>
          </div>
        </div>
      </aside>
      <div className="portal-main">
        <header className="h-[72px] bg-card border-b border-border flex items-center justify-between px-5 lg:px-8 gap-4">
          <div className="flex items-center gap-3">
            <Button
              className="md:hidden"
              variant="ghost"
              size="icon"
              aria-label="Open workspace menu"
              onClick={() => setSidebar(!sidebar)}
            >
              <Menu />
            </Button>
            <span className="text-xs text-muted-foreground">{roleNames[role]} portal</span>
            <ChevronRight size={12} className="text-muted-foreground" />
            <span className="text-xs">{title}</span>
          </div>
          <div className="flex items-center gap-4">
            <CurrencyControl />
            <span className="hidden xl:flex text-[10px] items-center gap-1.5 text-muted-foreground">
              <Clock size={13} />
              Asia/Karachi
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              onClick={() => setNotice(!notice)}
              className="relative"
            >
              <Bell size={18} />
              <span className="absolute top-2 right-2 size-1.5 rounded-full bg-sage" />
            </Button>
          </div>
        </header>
        {notice && (
          <div className="absolute right-5 top-16 z-40 panel w-72 p-5">
            <h3 className="font-medium mb-4">Demonstration notifications</h3>
            <p className="text-xs text-muted-foreground leading-6">
              {role === "client" ? (
                <>
                  Your payment for APT-1042 is {paymentStatus.toLowerCase()}.
                  <br />Your appointment status is {appointmentStatusFromPayment(paymentStatus, sessionOutcome)}.
                </>
              ) : role === "psychologist" ? (
                <>
                  Your APT-1042 appointment is {appointmentStatusFromPayment(paymentStatus, sessionOutcome).toLowerCase()}.
                  <br />Your next demonstration availability review is ready.
                </>
              ) : role === "operations" ? (
                <>
                  A new matching request needs attention.
                  <br />Payment follow-ups are ready; finance handles verification.
                </>
              ) : (
                <>
                  Payment submitted for APT-1042.
                  <br />A new matching request needs attention.
                </>
              )}
            </p>
            <Button variant="link" size="sm" onClick={() => setNotice(false)}>
              Mark as read
            </Button>
          </div>
        )}
        <div className="demo-ribbon flex flex-wrap justify-between gap-2 px-5 lg:px-8 py-2">
          <span>Demonstration workspace · Fictional data only · Changes reset on refresh</span>
          <span className="hidden sm:inline">Not a live clinical system</span>
        </div>
        <main className="px-5 lg:px-8 py-7 max-w-[1600px] mx-auto">
          <div className="flex flex-wrap items-start justify-between gap-5 mb-7">
            <div>
              <p className="eyebrow text-[9px] mb-2">
                Psychology for Soul · {roleNames[role]} workspace
              </p>
              <h1 className="font-display text-3xl mb-2">
                {section === "overview"
                  ? role === "client"
                    ? "A little space, just for you."
                    : role === "psychologist"
                      ? "Welcome back, Ayesha."
                      : "A thoughtful overview of your centre."
                  : title}
              </h1>
              <p className="text-xs text-muted-foreground">
                {section === "overview"
                  ? "Monday, 7 December 2026 · Here’s what’s happening today."
                  : "Your connected demonstration workspace."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setModal("Calendar")}>
                <CalendarDays />
                Dec 2026
              </Button>
              {role === "client" ? (
                <Button size="sm" asChild>
                  <Link to="/book">
                    <Plus />
                    Book a session
                  </Link>
                </Button>
              ) : (
                <Button size="sm" onClick={() => setModal("New appointment")}>
                  <Plus />
                  New appointment
                </Button>
              )}
            </div>
          </div>
          {!sectionAllowed ? (
            <div className="p-8 bg-secondary">
              <h2 className="font-display text-xl">This page is not available for this role.</h2>
              <p className="mt-3 text-xs text-muted-foreground">
                Demonstration visibility follows the same restrictions planned for the live service.
              </p>
              <Button variant="link" onClick={() => go("overview")}>
                Return to overview
              </Button>
            </div>
          ) : section === "overview" ? (
            <Overview
              role={role}
              link={link}
              onCalendar={() => setModal("Calendar")}
              onPayment={() => go("payments")}
            />
          ) : ["bookings", "appointments"].includes(section) ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <p className="text-sm">Appointments · December 2026</p>
                <div className="flex gap-3 items-center">
                  <TimezoneSelect timezone={timezone} setTimezone={setTimezone} />
                  <Button variant="outline" size="sm" onClick={() => setModal("Calendar")}>
                    <CalendarDays />
                    Calendar
                  </Button>
                </div>
              </div>
              <AppointmentTable
                role={role}
                onOpen={(id) => {
                  setSelectedAppointment(id);
                  setModal("Appointment details");
                }}
              />
              <p className="mt-4 text-[11px] text-muted-foreground">
                Times displayed in {timezone}. Centre timezone: Asia/Karachi.
              </p>
            </>
          ) : ["payments", "verification"].includes(section) ? (
            <Payments
              role={role}
              onReceipt={(id) => {
                setSelectedPayment(id);
                setModal("Demonstration receipt");
              }}
            />
          ) : ["psychologists", "allocation"].includes(section) ? (
            <>
              <div className="flex flex-wrap justify-between gap-3 mb-6">
                <input
                  className="field max-w-sm"
                  aria-label="Search psychologists"
                  placeholder="Search psychologists or support areas…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {section === "allocation" && <Status value="3 matching requests" />}
              </div>
              <div className="grid xl:grid-cols-3 md:grid-cols-2 gap-5">
                {therapists
                  .filter((t) => `${t.name} ${t.area}`.toLowerCase().includes(query.toLowerCase()))
                  .map((t) => (
                    <article key={t.id} className="service-card">
                      <Avatar initials={t.initials} />
                      <h2 className="font-display text-xl mt-4">{t.name}</h2>
                      <p className="text-[10px] text-muted-foreground mt-2">
                        Fictional demonstration profile
                      </p>
                      <p className="text-primary text-xs my-4">{t.area}</p>
                      <p className="text-xs text-muted-foreground leading-6 mb-5">{t.style}</p>
                      <Button variant="outline" size="sm" asChild>
                        <Link to="/psychologists/$id" params={{ id: t.id }}>
                          View profile <ArrowUpRight />
                        </Link>
                      </Button>
                      {section === "allocation" && (
                        <Button
                          size="sm"
                          className="ml-2"
                          onClick={() => setModal("Preview psychologist allocation")}
                        >
                          Allocate
                        </Button>
                      )}
                    </article>
                  ))}
              </div>
            </>
          ) : ["clients", "onboarding", "inquiries"].includes(section) ? (
            <>
              <div className="flex items-center justify-between gap-3 mb-5">
                <input
                  className="field max-w-sm"
                  aria-label="Search clients"
                  placeholder="Search demonstration clients…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <div className="flex flex-wrap gap-2">
                  {section === "onboarding" && (
                    <Button size="sm" onClick={() => setModal("New client registration")}>
                      <Plus />
                      New registration
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => setModal("Filter clients")}>
                    <SlidersHorizontal />
                    Filters
                  </Button>
                </div>
              </div>
              <SectionPanel title={title}>
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Client</th>
                        <th>Location</th>
                        <th>Psychologist</th>
                        <th>Status</th>
                        <th>Registered</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {clientsForRole(role)
                        .filter((client) =>
                          client.name.toLowerCase().includes(query.toLowerCase()),
                        )
                        .map((client) => {
                          const psychologist = therapists.find(
                            (therapist) => therapist.id === client.therapistId,
                          );
                          return (
                          <tr key={client.id}>
                            <td>
                              <div className="flex gap-3 items-center">
                                <Avatar initials={client.initials} />
                                <div>
                                  {client.name}
                                  <p className="text-[10px] text-muted-foreground mt-1">
                                    Fictional record · {client.id}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td>{client.country}</td>
                            <td>{psychologist?.name ?? "Matching in progress"}</td>
                            <td>
                              <Status
                                value={
                                  section === "inquiries" ? "New inquiry" : client.status
                                }
                              />
                            </td>
                            <td>{client.registered}</td>
                            <td>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`View ${client.name}`}
                                onClick={() => {
                                  setSelectedClient(client.name);
                                  setModal("Demonstration client record");
                                }}
                              >
                                <ArrowUpRight />
                              </Button>
                            </td>
                          </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </SectionPanel>
            </>
          ) : ["settlements", "earnings", "reports"].includes(section) ? (
            <FinanceReports
              role={role}
              section={section}
              onDownload={() => setModal("Export demonstration report")}
            />
          ) : section === "availability" ? (
            <Availability />
          ) : section === "sessions" ? (
            <SessionHistory role={role} />
          ) : section === "notes" ? (
            <SectionPanel title="Confidential session notes">
              <div className="p-8">
                <span className="icon-tile mb-5">
                  <FileText />
                </span>
                <h2 className="font-display text-2xl mb-3">
                  A private space, protected by design.
                </h2>
                <p className="text-muted-foreground text-sm leading-7 max-w-xl">
                  Clinical notes will be available only to appropriately authorised users once
                  secure sign-in, permissions, and audit logs are connected. No real clinical
                  records are created in this prototype.
                </p>
                <div className="mt-7 border-t border-border pt-5 text-xs text-muted-foreground">
                  Session ID · Note date · Author · Access history
                  <br />
                  <span className="block mt-3">
                    Clinical content intentionally unavailable in the demonstration.
                  </span>
                </div>
              </div>
            </SectionPanel>
          ) : section === "goals" ? (
            <SectionPanel title="Treatment goals & progress">
              <div className="p-8">
                <span className="icon-tile mb-5">
                  <Heart />
                </span>
                <h2 className="font-display text-2xl mb-3">Progress belongs to the person.</h2>
                <p className="text-sm text-muted-foreground leading-7">
                  Goal setting and progress tracking will be clinician-led, confidential, and
                  accessible only after secure permissions are connected. No diagnoses, clinical
                  goals, or automated recommendations are generated here.
                </p>
                <div className="mt-6 grid sm:grid-cols-3 gap-5 text-xs text-muted-foreground">
                  <p>
                    Goal agreed with client
                    <br />
                    <span className="block mt-2">—</span>
                  </p>
                  <p>
                    Review date
                    <br />
                    <span className="block mt-2">—</span>
                  </p>
                  <p>
                    Clinician review
                    <br />
                    <span className="block mt-2">Not available in prototype</span>
                  </p>
                </div>
              </div>
            </SectionPanel>
          ) : section === "profile" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSaved(true);
              }}
              className="max-w-2xl"
            >
              <SectionPanel title="Demonstration profile & preferences">
                <div className="p-6 grid sm:grid-cols-2 gap-5">
                  <label>
                    <span className="field-label">Display name</span>
                    <input
                      className="field"
                      defaultValue={
                        role === "psychologist"
                          ? "Ayesha M."
                          : role === "client"
                            ? "Demo Client 01"
                            : role === "admin"
                              ? "Centre manager"
                              : "Operations team"
                      }
                      required
                    />
                  </label>
                  <label>
                    <span className="field-label">Demonstration email</span>
                    <input
                      className="field"
                      type="email"
                      defaultValue={role === "client" ? "demo01@example.com" : "demo@example.com"}
                      required
                    />
                  </label>
                  <label>
                    <span className="field-label">Country of residence</span>
                    <select className="field" defaultValue="Pakistan" aria-label="Country of residence">
                      <option>Pakistan</option>
                      <option>United Kingdom</option>
                      <option>United States</option>
                      <option>United Arab Emirates</option>
                      <option>Saudi Arabia</option>
                    </select>
                  </label>
                  <label>
                    <span className="field-label">Country code</span>
                    <select className="field" defaultValue="+92" aria-label="Country code">
                      <option value="+92">+92 · Pakistan</option>
                      <option value="+44">+44 · United Kingdom</option>
                      <option value="+1">+1 · United States / Canada</option>
                      <option value="+971">+971 · United Arab Emirates</option>
                      <option value="+966">+966 · Saudi Arabia</option>
                    </select>
                  </label>
                  <label className="sm:col-span-2">
                    <span className="field-label">International phone number (fictional)</span>
                    <input
                      className="field"
                      type="tel"
                      inputMode="tel"
                      placeholder="300 1234567 · fictional only"
                    />
                  </label>
                  <div>
                    <span className="field-label">Preferred currency</span>
                    <CurrencyControl />
                  </div>
                  <label>
                    <span className="field-label">Preferred timezone</span>
                    <TimezoneSelect timezone={timezone} setTimezone={setTimezone} />
                  </label>
                  {role === "psychologist" && (
                    <div className="sm:col-span-2 text-xs text-muted-foreground p-4 bg-muted">
                      Professional credentials require verification and are intentionally not
                      invented.
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <Button type="submit">
                      <Check />
                      Save demonstration preferences
                    </Button>
                    {saved && (
                      <p className="text-primary text-xs mt-3" role="status">
                        Preferences updated for this demonstration. Nothing is stored permanently.
                      </p>
                    )}
                  </div>
                </div>
              </SectionPanel>
            </form>
          ) : ["support", "feedback", "communications"].includes(section) ? (
            <SupportSection section={section} role={role} />
          ) : (
            <div className="p-8 bg-secondary">
              <h2 className="font-display text-xl">This demonstration page is not available.</h2>
              <Button variant="link" onClick={() => go("overview")}>
                Return to overview
              </Button>
            </div>
          )}
          <div className="mt-8 pt-5 border-t border-border flex justify-between gap-4 text-[10px] text-muted-foreground">
            <span>Psychology for Soul · Care that connects.</span>
            <span>All names, amounts, and records are fictional.</span>
          </div>
        </main>
      </div>
      {modal && (
        <Modal title={modal} onClose={() => setModal("")}>
          {modal === "Calendar" ? (
            <MiniCalendar />
          ) : modal === "New appointment" ? (
            <form
              className="space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                setModal("Appointment preview ready");
              }}
            >
              <label className="block">
                <span className="field-label">Demonstration client</span>
                <select className="field" aria-label="Demonstration client">
                  {clientsForRole(role).map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="field-label">Psychologist</span>
                <select className="field" aria-label="Appointment psychologist">
                  {therapists
                    .filter((therapist) => role !== "psychologist" || therapist.id === "ayesha")
                    .map((therapist) => (
                      <option key={therapist.id}>{therapist.name}</option>
                    ))}
                </select>
              </label>
              <label className="block">
                <span className="field-label">Appointment time · 7 December 2026</span>
                <select className="field">
                  <option>10:00 AM · Asia/Karachi</option>
                  <option>11:00 AM · Asia/Karachi</option>
                </select>
              </label>
              <Button type="submit">
                Preview appointment <ArrowRight />
              </Button>
            </form>
          ) : modal === "New client registration" ? (
            <form
              className="grid sm:grid-cols-2 gap-5"
              onSubmit={(event) => {
                event.preventDefault();
                setModal("Client registration preview ready");
              }}
            >
              <label>
                <span className="field-label">Demonstration name</span>
                <input className="field" required placeholder="Use a fictional name" />
              </label>
              <label>
                <span className="field-label">Demonstration email</span>
                <input className="field" type="email" required placeholder="client@example.com" />
              </label>
              <label>
                <span className="field-label">Country of residence</span>
                <select className="field" required defaultValue="Pakistan" aria-label="Country of residence">
                  <option>Pakistan</option>
                  <option>United Kingdom</option>
                  <option>United States</option>
                  <option>United Arab Emirates</option>
                  <option>Saudi Arabia</option>
                  <option>Other</option>
                </select>
              </label>
              <label>
                <span className="field-label">Country code</span>
                <select className="field" required defaultValue="+92" aria-label="Country code">
                  <option value="+92">+92 · Pakistan</option>
                  <option value="+44">+44 · United Kingdom</option>
                  <option value="+1">+1 · United States / Canada</option>
                  <option value="+971">+971 · United Arab Emirates</option>
                  <option value="+966">+966 · Saudi Arabia</option>
                  <option value="other">Other country code</option>
                </select>
              </label>
              <label className="sm:col-span-2">
                <span className="field-label">International phone number (fictional)</span>
                <input
                  className="field"
                  type="tel"
                  inputMode="tel"
                  required
                  placeholder="300 1234567 · fictional only"
                />
              </label>
              <div>
                <span className="field-label">Preferred currency</span>
                <CurrencyControl />
              </div>
              <label>
                <span className="field-label">Preferred timezone</span>
                <TimezoneSelect timezone={timezone} setTimezone={setTimezone} />
              </label>
              <p className="sm:col-span-2 text-[11px] text-muted-foreground">
                Use fictional details only. Nothing is stored permanently.
              </p>
              <Button type="submit" className="sm:col-span-2">
                Preview registration <ArrowRight />
              </Button>
            </form>
          ) : modal === "Demonstration receipt" ? (
            <Receipt paymentId={selectedPayment} />
          ) : modal === "Appointment details" ? (
            <AppointmentDetails id={selectedAppointment} role={role} />
          ) : modal === "Filter clients" ? (
            <>
              <label className="field-label">Demonstration status</label>
              <select className="field">
                <option>All statuses</option>
                <option>Active</option>
                <option>Onboarding</option>
              </select>
              <Button className="mt-5" onClick={() => setModal("")}>
                Apply to preview
              </Button>
            </>
          ) : (
            <>
              <span className="icon-tile mb-5">
                <Check />
              </span>
              <p className="text-muted-foreground text-sm leading-7">
                This is a fictional demonstration preview. No personal data, appointment, message,
                allocation, or financial record has been saved or sent.
              </p>
              {modal === "Demonstration client record" && (
                <p className="mt-5 text-xs text-muted-foreground">
                  Administrative profile: {selectedClient} · Fictional demonstration record
                  <br />
                  Clinical history is restricted and intentionally unavailable.
                </p>
              )}
              <Button variant="outline" className="mt-5" onClick={() => setModal("")}>
                Back to workspace
              </Button>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
function Overview({
  role,
  link,
  onCalendar,
  onPayment,
}: {
  role: string;
  link: (s: string, t: string) => ReactNode;
  onCalendar: () => void;
  onPayment: () => void;
}) {
  const { currency, timezone, paymentStatus, sessionOutcome, reference } = useDemo();
  const admin = role === "admin";
  const sharedAppointments = demonstrationAppointments(paymentStatus, sessionOutcome);
  const rows = appointmentsForRole(role, sharedAppointments);
  const allPayments = demonstrationPayments(paymentStatus, reference, sessionOutcome);
  const visiblePayments = paymentsForRole(role, allPayments);
  const current = rows.find((appointment) => appointment.id === currentAppointmentId);
  const currentPayment = allPayments.find((payment) => payment.appointmentId === currentAppointmentId);
  if (!current || !currentPayment) return null;

  const todayRows = rows.filter((appointment) => appointment.date.startsWith("2026-12-07"));
  const completed = rows.filter((appointment) => appointment.status === "Completed");
  const ownSummary = financialSummary(visiblePayments);
  const centreSummary = financialSummary(allPayments);
  const reviewQueue = allPayments.filter((payment) =>
    ["Payment Submitted", "Under Verification", "Rejected"].includes(payment.status),
  );
  const followUps = allPayments.filter((payment) =>
    ["Awaiting Payment", "Payment Submitted", "Under Verification", "Rejected"].includes(
      payment.status,
    ),
  );
  const assignedClients = clientsForRole(role);
  const metrics: [string, string, string, typeof Users][] = admin
    ? [
        ["Total clients", String(assignedClients.length), "Fictional registered clients", Users],
        [
          "Active clients",
          String(assignedClients.filter((client) => client.status === "Active").length),
          "Centre-wide management view",
          Heart,
        ],
        ["Psychologists", String(therapists.length), "Demonstration profiles", Users],
        ["Upcoming appointments", String(todayRows.length), "Scheduled for 7 December", CalendarDays],
      ]
    : role === "client"
      ? [
          [
            "Next appointment",
            appointmentDate(current.date, timezone).replace(" 2026", ""),
            `${appointmentTime(current.date, timezone)} · ${timezone}`,
            CalendarDays,
          ],
          ["Your completed sessions", String(completed.length), "Your personal history", CircleCheck],
          ["Your payment status", paymentStatus, "Manual finance verification", CreditCard],
          ["Your psychologist", "Ayesha M.", "Your assigned demonstration psychologist", Heart],
        ]
      : role === "psychologist"
        ? [
            ["Your appointments today", String(todayRows.length), "Ayesha M. only", CalendarDays],
            ["Your assigned clients", String(assignedClients.length), "Your practice only", Users],
            ["Your completed sessions", String(completed.length), "Your session history", CircleCheck],
            [
              "Your unsettled fees",
              money(ownSummary.settlementsPending, currency),
              "Your settlements only",
              Wallet,
            ],
          ]
        : [
            ["New inquiries", "5", "Operational demonstrations", Mail],
            [
              "Onboarding clients",
              String(assignedClients.filter((client) => client.status === "Onboarding").length),
              "Registration assistance",
              Users,
            ],
            ["Matching requests", "1", "Ready for allocation", Heart],
            ["Payment follow-ups", String(followUps.length), "Finance/admin verifies", CreditCard],
          ];

  const bottomCards: [typeof Users, string, string][] = admin
    ? [
        [CircleCheck, "Completed sessions", `${completed.length} in shared demo records`],
        [
          Wallet,
          "Psychologist settlements",
          `${money(centreSummary.settlementsPending, currency)} pending`,
        ],
        [Users, "Client registrations", `${assignedClients.length} fictional records`],
      ]
    : role === "psychologist"
      ? [
          [CircleCheck, "Your completed sessions", `${completed.length} in your history`],
          [
            Wallet,
            "Your pending settlement",
            money(ownSummary.settlementsPending, currency),
          ],
          [Users, "Your assigned clients", `${assignedClients.length} clients`],
        ]
      : role === "client"
        ? [
            [CircleCheck, "Your session history", `${completed.length} completed`],
            [FileText, "Your receipts", `${visiblePayments.length} payment records`],
            [Heart, "Personal progress", "Clinician-led goals stay private"],
          ]
        : [
            [Users, "Onboarding", `${assignedClients.length} operational profiles`],
            [CreditCard, "Payment follow-ups", `${followUps.length} need contact`],
            [LifeBuoy, "Support", "4 demonstration requests"],
          ];

  return (
    <>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {metrics.map(([label, value, hint, Icon]) => (
          <div className="metric" key={label}>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">{label}</span>
              <Icon className="text-sage" size={17} strokeWidth={1.6} />
            </div>
            <p className={`metric-value ${value.length > 10 ? "text-xl" : ""}`}>{value}</p>
            <p className="text-[10px] text-muted-foreground flex items-center gap-1.5">
              {admin && <ArrowUpRight size={11} className="text-sage" />}
              {hint}
            </p>
          </div>
        ))}
      </div>

      <div className="grid xl:grid-cols-[1.65fr_1fr] gap-6 mb-6">
        {admin ? (
          <RevenueChart />
        ) : role === "psychologist" ? (
          <SectionPanel title="Your upcoming appointments" action={link("appointments", "View all")}>
            <div className="p-5 space-y-4">
              {todayRows.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between gap-4 border-b border-border pb-4 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <Avatar initials={appointment.initials} />
                    <div>
                      <p className="text-xs font-medium">{appointment.client}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {appointment.id} · {appointmentTime(appointment.date, timezone)}
                      </p>
                    </div>
                  </div>
                  <Status value={appointment.status} />
                </div>
              ))}
            </div>
          </SectionPanel>
        ) : (
          <SectionPanel title={role === "client" ? "Your next conversation" : "Today’s priorities"}>
            <div className="p-6">
              {role === "client" ? (
                <>
                  <div className="flex gap-4 items-center mb-5">
                    <Avatar initials="AM" />
                    <div>
                      <h3 className="font-medium">Ayesha M.</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {current.type} · Online
                      </p>
                    </div>
                    <Status value={current.status} />
                  </div>
                  <h3 className="font-display text-2xl mb-2">
                    {appointmentDate(current.date, timezone)}
                  </h3>
                  <p className="text-muted-foreground text-xs">
                    {appointmentTime(current.date, timezone)} · {timezone} · 50 minutes
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-2">
                    Centre time: {appointmentTime(current.date, centreTimezone)} · {centreTimezone}
                  </p>
                  <div className="mt-6">{link("appointments", "View appointment")}</div>
                </>
              ) : (
                <div className="space-y-5">
                  {[
                    ["1", "Psychologist matching requests", "allocation"],
                    [String(followUps.length), "Payment follow-ups", "payments"],
                    ["4", "Client support requests", "support"],
                  ].map(([number, text, target]) => (
                    <div key={text} className="flex justify-between items-center gap-3">
                      <span className="text-xs flex gap-3 items-center">
                        <span className="icon-tile w-8 h-8 font-medium">{number}</span>
                        {text}
                      </span>
                      {link(target ?? "overview", "Review")}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </SectionPanel>
        )}

        <SectionPanel
          title={
            admin
              ? "Payment verification"
              : role === "psychologist"
                ? "Your practice at a glance"
                : role === "client"
                  ? "Your payment overview"
                  : "Payment follow-ups"
          }
          action={link(role === "psychologist" ? "earnings" : "payments", "View all")}
        >
          <div className="p-5">
            {role === "psychologist" ? (
              <div className="space-y-4 text-xs">
                <p className="flex justify-between border-b border-border pb-3">
                  <span className="text-muted-foreground">Your agreed fees</span>
                  <span>{money(ownSummary.psychologistFees, currency)}</span>
                </p>
                <p className="flex justify-between border-b border-border pb-3">
                  <span className="text-muted-foreground">Settled to you</span>
                  <span>{money(ownSummary.settlementsPaid, currency)}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-muted-foreground">Pending settlement</span>
                  <span>{money(ownSummary.settlementsPending, currency)}</span>
                </p>
                <p className="text-[10px] text-muted-foreground leading-5">
                  Only Ayesha M.’s fictional earnings and settlements appear here.
                </p>
              </div>
            ) : role === "client" ? (
              <>
                <div className="flex gap-3 items-start p-4 bg-warning-light rounded-md mb-5">
                  <span className="icon-tile w-8 h-8 bg-warning-light text-warning">
                    <CreditCard size={17} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-warning">{paymentStatus}</p>
                    <p className="text-[10px] text-warning mt-1">
                      Your appointment: {current.status}
                    </p>
                  </div>
                </div>
                <div className="flex justify-between items-center gap-3 py-3">
                  <div>
                    <p className="text-xs font-medium">{current.id}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">Your bank transfer</p>
                  </div>
                  <span className="text-xs">{originalPaymentAmount(currentPayment)}</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex gap-3 items-start p-4 bg-warning-light rounded-md mb-5">
                  <span className="icon-tile w-8 h-8 bg-warning-light text-warning">
                    <CreditCard size={17} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-warning">
                      {admin
                        ? `${reviewQueue.length} payments need finance review`
                        : `${followUps.length} payments need follow-up`}
                    </p>
                    <p className="text-[10px] text-warning mt-1">
                      {admin ? "Authorised manual review" : "Confirmation remains finance/admin only"}
                    </p>
                  </div>
                </div>
                {(admin ? reviewQueue : followUps).slice(0, 3).map((payment) => {
                  const appointment = sharedAppointments.find(
                    (item) => item.id === payment.appointmentId,
                  );
                  return (
                    <div
                      key={payment.id}
                      className="flex justify-between items-center gap-3 py-3 border-b border-border last:border-0"
                    >
                      <div>
                        <p className="text-xs font-medium">{appointment?.client}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">{payment.status}</p>
                      </div>
                      <span className="text-xs">{originalPaymentAmount(payment)}</span>
                    </div>
                  );
                })}
              </>
            )}
            {role !== "psychologist" && (
              <Button variant="outline" size="sm" className="w-full mt-4" onClick={onPayment}>
                Open {role === "client" ? "my payment details" : admin ? "verification" : "follow-ups"}
                <ArrowRight />
              </Button>
            )}
          </div>
        </SectionPanel>
      </div>

      <div className="grid xl:grid-cols-[1.65fr_1fr] gap-6">
        <SectionPanel
          title={role === "client" ? "Your appointments" : role === "psychologist" ? "Your appointments today" : "Today’s appointments"}
          action={link(role === "client" || role === "psychologist" ? "appointments" : "bookings", "View all")}
        >
          <AppointmentTable role={role} compact rows={role === "client" ? rows : todayRows} />
        </SectionPanel>
        <SectionPanel
          title="Appointment calendar"
          action={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open full calendar"
              onClick={onCalendar}
            >
              <ArrowUpRight />
            </Button>
          }
        >
          <MiniCalendar compact appointmentCount={todayRows.length} />
        </SectionPanel>
      </div>

      <div className="grid md:grid-cols-3 gap-5 mt-6">
        {bottomCards.map(([Icon, title, value]) => (
          <div key={title} className="flex gap-4 items-center p-5 border-t border-border">
            <span className="icon-tile w-10 h-10">
              <Icon size={18} />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">{title}</p>
              <p className="text-sm font-medium mt-1">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function RevenueChart() {
  const { currency, paymentStatus, sessionOutcome, reference } = useDemo();
  const [period, setPeriod] = useState("This month");
  const records = demonstrationPayments(paymentStatus, reference, sessionOutcome).filter((payment) =>
    period === "This month"
      ? !payment.paymentDate.includes("November")
      : payment.paymentDate.includes("November"),
  );
  const summary = financialSummary(records);

  return (
    <SectionPanel
      title="Centre revenue overview"
      action={
        <select
          className="text-[10px] text-muted-foreground bg-transparent outline-none"
          aria-label="Revenue period"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
        >
          <option>This month</option>
          <option>Last month</option>
        </select>
      }
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-2xl font-semibold">{money(summary.clientPayments, currency)}</p>
            <p className="text-[10px] text-muted-foreground mt-2">
              Confirmed / Paid records · {period.toLowerCase()}
            </p>
          </div>
          <div className="flex gap-3 text-[9px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="size-1.5 bg-primary rounded-full" />
              Client payments
            </span>
            <span className="flex items-center gap-1">
              <span className="size-1.5 bg-secondary rounded-full" />
              Psychologist fees
            </span>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <div className="text-[9px] text-muted-foreground flex flex-col justify-between h-[132px] pt-1">
            <span>100%</span>
            <span>75%</span>
            <span>50%</span>
            <span>0</span>
          </div>
          <div className="flex-1 min-w-0 chart-grid">
            <div className="flex justify-around">
              {[70, 95, 85, 125, 110, 140].map((value, index) => (
                <div key={index} className="text-center">
                  <div className="bar-track justify-center">
                    <div
                      className={`revenue-bar ${value > 120 ? "h-[120px]" : value > 100 ? "h-[100px]" : value > 80 ? "h-[80px]" : "h-[60px]"}`}
                    />
                    <div
                      className={`revenue-bar revenue-bar-secondary ${value > 120 ? "h-[85px]" : value > 100 ? "h-[65px]" : value > 80 ? "h-[50px]" : "h-[40px]"}`}
                    />
                  </div>
                  <p className="text-[9px] text-muted-foreground mt-3">
                    {["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][index]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-between border-t border-border pt-4 mt-5 text-[10px] text-muted-foreground">
          <span>Reporting currency: {currency}</span>
          <span>Psychologist fees: {money(summary.psychologistFees, currency)}</span>
        </div>
      </div>
    </SectionPanel>
  );
}

function AppointmentTable({
  role,
  compact = false,
  onOpen,
  rows: suppliedRows,
}: {
  role: string;
  compact?: boolean;
  onOpen?: (id: string) => void;
  rows?: Appointment[];
}) {
  const { timezone, paymentStatus, sessionOutcome, reference } = useDemo();
  const sharedAppointments = demonstrationAppointments(paymentStatus, sessionOutcome);
  const rows = suppliedRows ?? appointmentsForRole(role, sharedAppointments);
  const payments = demonstrationPayments(paymentStatus, reference, sessionOutcome);

  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            <th>{role === "client" ? "Psychologist" : "Client"}</th>
            {!compact && <th>Appointment</th>}
            <th>Date & time</th>
            <th>Appointment status</th>
            {!compact && <th>Payment status</th>}
            {!compact && <th />}
          </tr>
        </thead>
        <tbody>
          {rows.map((appointment) => {
            const payment = payments.find((record) => record.appointmentId === appointment.id);
            return (
              <tr key={appointment.id}>
                <td>
                  <div className="flex gap-3 items-center">
                    <Avatar initials={role === "client" ? "AM" : appointment.initials} />
                    <div>
                      <p className="font-medium">
                        {role === "client" ? appointment.therapist : appointment.client}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {role === "client" ? appointment.type : appointment.therapist}
                      </p>
                    </div>
                  </div>
                </td>
                {!compact && (
                  <td>
                    <p>{appointment.type}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {appointment.id} · Online
                    </p>
                  </td>
                )}
                <td>
                  <p className="text-[10px] text-muted-foreground mb-1">
                    {appointmentDate(appointment.date, timezone)}
                  </p>
                  {appointmentTime(appointment.date, timezone)}
                  <p className="text-[9px] text-muted-foreground mt-1">{timezone}</p>
                </td>
                <td>
                  <Status value={appointment.status} />
                </td>
                {!compact && (
                  <td>
                    <Status value={payment?.status ?? "Awaiting Payment"} />
                  </td>
                )}
                {!compact && (
                  <td>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`View appointment ${appointment.id}`}
                      onClick={() => onOpen?.(appointment.id)}
                    >
                      <ArrowUpRight />
                    </Button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function AppointmentDetails({ id, role }: { id: string; role: string }) {
  const {
    timezone,
    paymentStatus,
    sessionOutcome,
    setSessionOutcome,
    reference,
  } = useDemo();
  const appointment = demonstrationAppointments(paymentStatus, sessionOutcome).find(
    (item) => item.id === id,
  );
  const payment = demonstrationPayments(paymentStatus, reference, sessionOutcome).find(
    (item) => item.appointmentId === id,
  );
  if (!appointment) return <p>This demonstration appointment is unavailable.</p>;
  const isCurrent = id === currentAppointmentId;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Status value={appointment.status} />
        <Status value={payment?.status ?? "Awaiting Payment"} />
      </div>
      <h3 className="text-lg mt-5 mb-3">
        {appointment.type} · {appointment.id}
      </h3>
      <p className="text-sm text-muted-foreground leading-7">
        {role === "client" ? "Your appointment" : appointment.client} · {appointment.therapist}
        <br />
        {appointmentDate(appointment.date, timezone)} · {appointmentTime(appointment.date, timezone)} ({timezone})
        <br />
        Centre time: {appointmentTime(appointment.date, centreTimezone)} · {centreTimezone}
        <br />
        Online · 50 minutes
      </p>
      <div className="mt-5 p-4 bg-muted rounded-md text-xs leading-6">
        Payment and appointment status are connected, but session completion is recorded separately.
      </div>
      {canRecordSessionOutcome(role) && isCurrent && (
        <label className="block mt-5">
          <span className="field-label">Authorised session outcome · demonstration</span>
          <select
            className="field"
            aria-label="Session outcome"
            value={sessionOutcome}
            disabled={paymentStatus !== "Confirmed / Paid"}
            onChange={(event) => {
              const outcome = sessionOutcomes.find((item) => item === event.target.value);
              if (outcome) setSessionOutcome(outcome as SessionOutcome);
            }}
          >
            {sessionOutcomes.map((outcome) => (
              <option key={outcome}>{outcome}</option>
            ))}
          </select>
          <span className="block text-[10px] text-muted-foreground mt-2">
            {paymentStatus === "Confirmed / Paid"
              ? "Recording Completed changes the appointment only; it does not change the payment."
              : "Confirm payment before recording a session outcome."}
          </span>
        </label>
      )}
      <p className="mt-5 text-xs text-muted-foreground">
        No live video meeting or clinical data is connected.
      </p>
    </div>
  );
}

function SessionHistory({ role }: { role: string }) {
  const { timezone, paymentStatus, sessionOutcome } = useDemo();
  const rows = appointmentsForRole(
    role,
    demonstrationAppointments(paymentStatus, sessionOutcome),
  ).filter((appointment) => appointment.status === "Completed");

  return (
    <SectionPanel title={role === "client" ? "Your completed sessions" : "Completed demonstration sessions"}>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Session</th>
              <th>{role === "client" ? "Your record" : "Client"}</th>
              <th>Psychologist</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((appointment) => (
              <tr key={appointment.id}>
                <td>
                  SES-{appointment.id.replace("APT-", "")} · {appointment.type}
                </td>
                <td>{appointment.client}</td>
                <td>{appointment.therapist}</td>
                <td>{appointmentDate(appointment.date, timezone)}</td>
                <td>
                  <Status value="Completed" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="p-6 text-xs text-muted-foreground">No completed sessions in this demonstration view.</p>
        )}
      </div>
    </SectionPanel>
  );
}

function MiniCalendar({
  compact = false,
  appointmentCount = 4,
}: {
  compact?: boolean;
  appointmentCount?: number;
}) {
  const [selected, setSelected] = useState(7);
  const [month, setMonth] = useState(12);
  return (
    <div className={compact ? "p-5" : "py-2"}>
      <div className="flex justify-between items-center mb-5">
        <p className="font-medium text-xs">{month === 12 ? "December 2026" : "January 2027"}</p>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-6"
            aria-label="Previous month"
            onClick={() => setMonth(12)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-6"
            aria-label="Next month"
            onClick={() => setMonth(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className="text-[9px] text-muted-foreground py-2">
            {d}
          </span>
        ))}
        {Array.from({ length: month === 12 ? 1 : 4 }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
          <Button
            key={d}
            aria-label={`Select ${d} ${month === 12 ? "December" : "January"}`}
            variant={selected === d ? "default" : "ghost"}
            className="w-full h-7 p-0 text-[10px] relative"
            onClick={() => setSelected(d)}
          >
            {d}
            {[7, 9, 14, 17, 21].includes(d) && selected !== d && (
              <span className="absolute bottom-0.5 size-0.5 rounded-full bg-sage" />
            )}
          </Button>
        ))}
      </div>
      <div className="border-t border-border mt-4 pt-3">
        <p className="text-[10px] text-muted-foreground flex items-center gap-1.5">
          <span className="size-1 rounded-full bg-sage" />
          Scheduled appointments
        </p>
        <p className="text-[11px] mt-3">
          {selected === 7 && month === 12
            ? `${appointmentCount} appointments · 7 December`
            : "No demonstration appointments on this day"}
        </p>
      </div>
    </div>
  );
}
function Payments({
  role,
  onReceipt,
}: {
  role: string;
  onReceipt: (paymentId: string) => void;
}) {
  const {
    currency,
    paymentStatus,
    setPaymentStatus,
    sessionOutcome,
    reference,
    setReference,
  } = useDemo();
  const [result, setResult] = useState("");
  const [status, setStatus] = useState(paymentStatus);
  const allPayments = demonstrationPayments(paymentStatus, reference, sessionOutcome);
  const visiblePayments = paymentsForRole(role, allPayments);
  const sharedAppointments = demonstrationAppointments(paymentStatus, sessionOutcome);
  const payment = allPayments.find((record) => record.appointmentId === currentAppointmentId);
  const appointment = sharedAppointments.find((item) => item.id === currentAppointmentId);
  if (!payment || !appointment) return null;

  if (role === "operations") {
    return <OperationsPayments payments={visiblePayments} appointments={sharedAppointments} />;
  }

  const summary = financialSummary(role === "client" ? visiblePayments : allPayments);
  const pendingPayments = allPayments.filter((record) =>
    ["Payment Submitted", "Under Verification"].includes(record.status),
  );
  const details: [string, string][] = [
    ["Client", appointment.client],
    ["Assigned psychologist", appointment.therapist],
    ["Appointment", appointment.id],
    ["Original payment", originalPaymentAmount(payment)],
    ["PKR equivalent", money(payment.pkrEquivalent, "PKR")],
    ["Exchange rate used", exchangeRateLabel(payment)],
    ["Payment date", payment.paymentDate],
    ["Transaction reference", reference || "Not yet submitted"],
    ["Refund amount", money(payment.refundAmount, "PKR")],
    [
      "Verified by",
      paymentStatus === "Confirmed / Paid"
        ? "Demo finance manager · 7 Dec 2026"
        : "Not verified",
    ],
  ];
  if (role === "admin") {
    details.push(
      ["Psychologist’s agreed fee", money(payment.psychologistFee, currency)],
      ["Centre’s share", money(payment.centreShare, currency)],
      ["Psychologist settlement", payment.settlementStatus],
    );
  }

  const metrics: [string, string][] =
    role === "client"
      ? [
          ["Your payment records", String(visiblePayments.length)],
          ["Current original payment", originalPaymentAmount(payment)],
          ["Current appointment", appointment.status],
        ]
      : [
          ["Submitted payments", String(pendingPayments.length)],
          [
            "Pending verification",
            money(
              pendingPayments.reduce((total, record) => total + record.pkrEquivalent, 0),
              currency,
            ),
          ],
          ["Confirmed in shared records", money(summary.clientPayments, currency)],
        ];

  return (
    <>
      <div className="grid sm:grid-cols-3 gap-5 mb-6">
        {metrics.map(([label, value]) => (
          <div className="metric" key={label}>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="metric-value text-2xl">{value}</p>
          </div>
        ))}
      </div>
      <div className="grid xl:grid-cols-[1.6fr_1fr] gap-6">
        <SectionPanel title={`Bank transfer · ${payment.id}`} action={<Status value={paymentStatus} />}>
          <div className="p-6">
            <div className="grid sm:grid-cols-2 gap-6 text-xs mb-6">
              {details.map(([label, value]) => (
                <div key={label}>
                  <p className="text-muted-foreground text-[10px] mb-2">{label}</p>
                  <p>{value}</p>
                </div>
              ))}
            </div>
            <div className="bg-muted rounded-md p-4 mb-5">
              <p className="text-xs font-medium mb-2">
                Appointment status: {appointment.status}
              </p>
              <p className="text-[11px] text-muted-foreground leading-6">
                {paymentStatus === "Awaiting Payment"
                  ? "Payment instructions are available. The appointment is not confirmed."
                  : paymentStatus === "Payment Submitted"
                    ? "Proof submission does not mark the payment paid. Finance review is required."
                    : paymentStatus === "Under Verification"
                      ? "The appointment remains awaiting payment until authorised manual confirmation."
                      : paymentStatus === "Confirmed / Paid"
                        ? appointment.status === "Confirmed"
                          ? "Authorised confirmation has triggered the booking confirmation preview. Session completion remains separate."
                          : "Payment is confirmed. The session outcome is recorded separately."
                        : paymentStatus === "Rejected"
                          ? "Payment is rejected, not paid. The client must check the reference and resubmit demonstration details."
                          : "The payment is refunded and the appointment is cancelled."}
              </p>
            </div>
            {canVerifyPayments(role) ? (
              <form
                className="space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  setPaymentStatus(status);
                  setResult(
                    `Demonstration payment updated to ${status}. Appointment: ${appointmentStatusFromPayment(status, status === "Confirmed / Paid" ? sessionOutcome : "Not recorded")}.`,
                  );
                }}
              >
                <label>
                  <span className="field-label">Authorised finance/admin simulation</span>
                  <select
                    aria-label="Payment status"
                    className="field"
                    value={status}
                    onChange={(event) => {
                      const next = paymentStatuses.find((item) => item === event.target.value);
                      if (next) setStatus(next);
                    }}
                  >
                    {paymentStatuses.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <Button type="submit">
                  <Check />
                  Update demonstration payment
                </Button>
                <p className="text-[10px] text-muted-foreground">
                  Only this admin simulation can mark Confirmed / Paid. No real financial authorisation is connected.
                </p>
              </form>
            ) : (
              <form
                className="space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  setPaymentStatus("Payment Submitted");
                  setResult(
                    "Your demonstration reference was submitted for finance review. Payment and appointment remain unconfirmed.",
                  );
                }}
              >
                <label>
                  <span className="field-label">Your demonstration transaction reference</span>
                  <input
                    className="field"
                    required
                    value={reference}
                    onChange={(event) => setReference(event.target.value)}
                  />
                </label>
                <p className="text-[11px] text-muted-foreground">
                  Proof uploads require secure storage in a later milestone. Do not upload real bank documents.
                </p>
                <Button
                  type="submit"
                  disabled={paymentStatus === "Confirmed / Paid" || paymentStatus === "Refunded"}
                >
                  Submit demonstration reference <ArrowRight />
                </Button>
              </form>
            )}
            {result && (
              <p role="status" className="text-primary text-xs mt-4 leading-6">
                {result}
              </p>
            )}
            <Button
              variant="outline"
              className="mt-6"
              size="sm"
              onClick={() => onReceipt(payment.id)}
            >
              <FileText />
              Preview {role === "client" ? "my receipt" : "receipt"}
            </Button>
          </div>
        </SectionPanel>
        <div>
          <SectionPanel title="Payment instructions">
            <div className="p-6 space-y-4">
              <span className="icon-tile">
                <CreditCard />
              </span>
              <h3 className="font-display text-xl">Bank transfer</h3>
              <p className="text-xs text-muted-foreground leading-7">
                Bank and account details will be added after the centre confirms them. There is no payable account in this prototype.
              </p>
              <div className="border-y border-border py-4 text-xs">
                <p className="text-muted-foreground mb-2">Original demonstration amount</p>
                <p className="font-medium">{originalPaymentAmount(payment)}</p>
                <p className="text-[10px] text-muted-foreground mt-2">
                  PKR equivalent: {money(payment.pkrEquivalent, "PKR")} · Illustrative rate only
                </p>
              </div>
              <p className="text-warning text-xs leading-6">
                Do not send money. This is a visual demonstration, not a payment service.
              </p>
            </div>
          </SectionPanel>
          <div className="mt-5 p-5 bg-secondary rounded-md">
            <h3 className="text-xs font-medium mb-2">Human verification, always.</h3>
            <p className="text-[11px] text-muted-foreground leading-6">
              Payments are never independently confirmed by AI or automated workflows.
            </p>
          </div>
        </div>
      </div>

      {role === "client" && (
        <SectionPanel title="Your payment history & receipts">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Payment</th>
                  <th>Appointment</th>
                  <th>Original amount</th>
                  <th>PKR equivalent</th>
                  <th>Status</th>
                  <th>Receipt</th>
                </tr>
              </thead>
              <tbody>
                {visiblePayments.map((record) => (
                  <tr key={record.id}>
                    <td>{record.id}</td>
                    <td>{record.appointmentId}</td>
                    <td>{originalPaymentAmount(record)}</td>
                    <td>{money(record.pkrEquivalent, "PKR")}</td>
                    <td>
                      <Status value={record.status} />
                    </td>
                    <td>
                      <Button variant="ghost" size="sm" onClick={() => onReceipt(record.id)}>
                        View <ArrowUpRight />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionPanel>
      )}
    </>
  );
}

function OperationsPayments({
  payments,
  appointments: sharedAppointments,
}: {
  payments: PaymentRecord[];
  appointments: Appointment[];
}) {
  const followUps = payments.filter((payment) =>
    ["Awaiting Payment", "Payment Submitted", "Under Verification", "Rejected"].includes(
      payment.status,
    ),
  );
  return (
    <>
      <div className="p-5 bg-secondary rounded-md mb-6 text-xs text-muted-foreground leading-6">
        Operations can contact clients about missing or rejected payment details. Financial verification and Confirmed / Paid approval are restricted to authorised finance/admin users.
      </div>
      <SectionPanel title="Operational payment follow-ups">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Appointment</th>
                <th>Psychologist</th>
                <th>Payment status</th>
                <th>Appointment status</th>
                <th>Operational action</th>
              </tr>
            </thead>
            <tbody>
              {followUps.map((payment) => {
                const appointment = sharedAppointments.find(
                  (item) => item.id === payment.appointmentId,
                );
                return (
                  <tr key={payment.id}>
                    <td>{appointment?.client}</td>
                    <td>{payment.appointmentId}</td>
                    <td>{appointment?.therapist}</td>
                    <td>
                      <Status value={payment.status} />
                    </td>
                    <td>
                      <Status value={appointment?.status ?? "Requested"} />
                    </td>
                    <td>
                      {payment.status === "Rejected"
                        ? "Ask client to resubmit"
                        : payment.status === "Awaiting Payment"
                          ? "Send payment reminder"
                          : "Await finance review"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionPanel>
      <p className="mt-4 text-[11px] text-muted-foreground">
        No clinical notes, diagnoses, therapy records or financial approval controls are available to operations.
      </p>
    </>
  );
}

function Receipt({ paymentId }: { paymentId: string }) {
  const { paymentStatus, sessionOutcome, reference } = useDemo();
  const payments = demonstrationPayments(paymentStatus, reference, sessionOutcome);
  const payment = payments.find((record) => record.id === paymentId);
  const appointment = demonstrationAppointments(paymentStatus, sessionOutcome).find(
    (item) => item.id === payment?.appointmentId,
  );
  if (!payment || !appointment) return <p>This demonstration receipt is unavailable.</p>;

  return (
    <div>
      <p className="eyebrow mb-4">Not a valid receipt · Demonstration only</p>
      <h3 className="font-display text-2xl mb-6">Psychology for Soul</h3>
      <div className="space-y-4 text-xs">
        {[
          ["Reference", payment.id],
          ["Client", appointment.client],
          ["Appointment", appointment.id],
          ["Original payment", originalPaymentAmount(payment)],
          ["PKR equivalent", money(payment.pkrEquivalent, "PKR")],
          ["Exchange rate used", exchangeRateLabel(payment)],
          ["Payment method", "Bank transfer"],
          ["Transaction reference", payment.reference],
          ["Payment status", payment.status],
          ["Appointment status", appointment.status],
          ["Refund", money(payment.refundAmount, "PKR")],
        ].map(([label, value]) => (
          <p key={label} className="flex justify-between border-b border-border pb-3 gap-4">
            <span className="text-muted-foreground">{label}</span>
            <span className="text-right">{value}</span>
          </p>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground mt-6">
        This preview does not acknowledge receipt of real funds.
      </p>
    </div>
  );
}

function FinanceReports({
  role,
  section,
  onDownload,
}: {
  role: string;
  section: string;
  onDownload: () => void;
}) {
  const { currency, paymentStatus, sessionOutcome, reference } = useDemo();
  const allPayments = demonstrationPayments(paymentStatus, reference, sessionOutcome);
  const visiblePayments = paymentsForRole(role, allPayments);
  const sharedAppointments = demonstrationAppointments(paymentStatus, sessionOutcome);
  const summary = financialSummary(visiblePayments);
  const ownPractice = role === "psychologist";
  const settlementTherapists = ownPractice
    ? therapists.filter((therapist) => therapist.id === "ayesha")
    : therapists;
  const metrics: [string, number][] = ownPractice
    ? [
        ["Your agreed fees", summary.psychologistFees],
        ["Settled to you", summary.settlementsPaid],
        ["Your pending settlement", summary.settlementsPending],
      ]
    : [
        ["Client payments", summary.clientPayments],
        ["Psychologist fees", summary.psychologistFees],
        ["Centre share", summary.centreShare],
      ];

  return (
    <>
      <div className="grid sm:grid-cols-3 gap-5 mb-6">
        {metrics.map(([label, amount]) => (
          <div className="metric" key={label}>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="metric-value text-2xl">{money(amount, currency)}</p>
          </div>
        ))}
      </div>
      <div className="grid xl:grid-cols-2 gap-6 mb-6">
        {ownPractice ? (
          <SectionPanel title="Your earnings, and only yours">
            <div className="p-6">
              <span className="icon-tile mb-5">
                <Wallet />
              </span>
              <h3 className="font-display text-2xl mb-3">A clear view of your own practice.</h3>
              <p className="text-xs text-muted-foreground leading-7">
                Ayesha M.’s agreed fees and settlements are shown without centre-wide revenue, other psychologists’ finances, or unrelated client records.
              </p>
            </div>
          </SectionPanel>
        ) : (
          <RevenueChart />
        )}
        <SectionPanel title={ownPractice ? "Your settlement summary" : "Separate financial records"}>
          <div className="p-6 space-y-5">
            {(ownPractice
              ? [
                  ["Your agreed fees", summary.psychologistFees],
                  ["Settlements paid to you", summary.settlementsPaid],
                  ["Your settlements pending", summary.settlementsPending],
                ]
              : [
                  ["Client payments", summary.clientPayments],
                  ["Psychologist fees", summary.psychologistFees],
                  ["Centre share", summary.centreShare],
                  ["Refunds", summary.refunds],
                  ["Settlements paid", summary.settlementsPaid],
                  ["Settlements pending", summary.settlementsPending],
                ]
            ).map(([label, value]) => (
              <p
                key={String(label)}
                className="flex justify-between text-xs border-b border-border pb-3"
              >
                <span className="text-muted-foreground">{label}</span>
                <span>{money(Number(value), currency)}</span>
              </p>
            ))}
          </div>
        </SectionPanel>
      </div>
      <SectionPanel
        title={
          ownPractice
            ? "Your settlement records"
            : section === "reports"
              ? "Management settlement report"
              : "Psychologist settlements"
        }
        action={
          <Button variant="outline" size="sm" onClick={onDownload}>
            <Download />
            Export preview
          </Button>
        }
      >
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                {!ownPractice && <th>Psychologist</th>}
                <th>Period</th>
                <th>Completed sessions</th>
                <th>{ownPractice ? "Your fees" : "Agreed fees"}</th>
                <th>Settlement status</th>
              </tr>
            </thead>
            <tbody>
              {settlementTherapists.map((therapist) => {
                const completedIds = new Set(
                  sharedAppointments
                    .filter(
                      (appointment) =>
                        appointment.therapistId === therapist.id &&
                        appointment.status === "Completed",
                    )
                    .map((appointment) => appointment.id),
                );
                const completedPayments = visiblePayments.filter(
                  (payment) =>
                    completedIds.has(payment.appointmentId) && payment.status === "Confirmed / Paid",
                );
                const fees = completedPayments.reduce(
                  (total, payment) => total + payment.psychologistFee,
                  0,
                );
                const pending = completedPayments.some(
                  (payment) => payment.settlementStatus === "Pending settlement",
                );
                return (
                  <tr key={therapist.id}>
                    {!ownPractice && <td>{therapist.name}</td>}
                    <td>Through 7 December 2026</td>
                    <td>{completedIds.size}</td>
                    <td>{money(fees, currency)}</td>
                    <td>
                      <Status value={pending ? "Pending settlement" : "Paid"} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionPanel>
      <p className="mt-4 text-[11px] text-muted-foreground">
        Illustrative fees, shares, refunds, exchange rates and settlements. No real financial records are created.
      </p>
    </>
  );
}

function Availability() {
  const [saved, setSaved] = useState(false);
  return (
    <SectionPanel title="Weekly demonstration availability">
      <form
        className="p-6"
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
        }}
      >
        <p className="text-xs text-muted-foreground mb-6">
          Centre timezone: Asia/Karachi · Online sessions
        </p>
        <div className="space-y-5">
          {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day, i) => (
            <div key={day} className="grid grid-cols-[1fr_1fr_1fr] gap-4 items-center">
              <label className="flex gap-3 text-xs items-center">
                <input type="checkbox" defaultChecked={i !== 2} className="accent-primary" />
                {day}
              </label>
              <input
                aria-label={`${day} start time`}
                type="time"
                defaultValue="10:00"
                className="field"
              />
              <input
                aria-label={`${day} end time`}
                type="time"
                defaultValue="16:00"
                className="field"
              />
            </div>
          ))}
        </div>
        <Button type="submit" className="mt-7">
          <Check />
          Save demonstration availability
        </Button>
        {saved && (
          <p role="status" className="text-xs text-primary mt-4">
            Availability preview updated. No real schedule was changed.
          </p>
        )}
      </form>
    </SectionPanel>
  );
}
function SupportSection({ section, role }: { section: string; role: string }) {
  const [sent, setSent] = useState(false);
  const [resolved, setResolved] = useState(false);
  const visibleClients = clientsForRole(role);
  return (
    <div className="grid xl:grid-cols-[1.3fr_1fr] gap-6">
      <SectionPanel
        title={
          section === "feedback"
            ? "Feedback overview"
            : section === "communications"
              ? "Communication history"
              : "Support requests"
        }
      >
        <div className="p-6 space-y-5">
          {visibleClients.map((client, index) => (
            <div key={client.id} className="border-b border-border pb-5 last:border-0">
              <div className="flex justify-between gap-4 mb-3">
                <p className="text-xs font-medium">
                  {role === "client" ? "Your demonstration record" : client.name}
                </p>
                <Status
                  value={
                    section === "feedback"
                      ? "Submitted"
                      : resolved
                        ? "Resolved"
                        : "Awaiting response"
                  }
                />
              </div>
              <p className="text-xs text-muted-foreground leading-6">
                {section === "feedback"
                  ? "Demonstration feedback on the appointment experience. No clinical content included."
                  : section === "communications"
                    ? "Appointment reminder · Demonstration notification preview. No actual message was sent."
                    : "Assistance requested with finding an appointment time."}
              </p>
              <p className="text-[10px] text-muted-foreground mt-3">
                {index + 1} December 2026 · Fictional record
              </p>
            </div>
          ))}
          {role !== "client" && section === "support" && (
            <Button variant="outline" size="sm" onClick={() => setResolved(true)}>
              <Check />
              Mark demonstration requests resolved
            </Button>
          )}
        </div>
      </SectionPanel>
      <SectionPanel
        title={
          section === "feedback" ? "Share demonstration feedback" : "Preview a support request"
        }
      >
        <form
          className="p-6 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          {section === "feedback" && (
            <label className="block">
              <span className="field-label">Appointment experience</span>
              <select className="field">
                <option>Very positive</option>
                <option>Positive</option>
                <option>Neutral</option>
                <option>Could be improved</option>
              </select>
            </label>
          )}
          <label className="block">
            <span className="field-label">
              {section === "feedback" ? "Demonstration feedback" : "Demonstration message"}
            </span>
            <textarea
              required
              className="field"
              rows={5}
              placeholder="Fictional content only. Do not enter clinical or personal details."
            />
          </label>
          <Button type="submit">
            Preview submission <ArrowRight />
          </Button>
          {sent && (
            <p role="status" className="text-xs text-primary leading-6">
              Demonstration submitted. No actual message or feedback was sent or saved.
            </p>
          )}
        </form>
      </SectionPanel>
    </div>
  );
}
