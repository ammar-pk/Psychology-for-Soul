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
  appointments,
  therapists,
  money,
  paymentStatuses,
  bookingStatus,
  appointmentTime,
  centreTimezone,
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
    ["verification", "Verification queue", CircleCheck],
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
  const { timezone, setTimezone } = useDemo();
  const [sidebar, setSidebar] = useState(false);
  const [notice, setNotice] = useState(false);
  const [modal, setModal] = useState("");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState(false);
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
              {key === "payments" && role === "admin" && (
                <span className="ml-auto text-[10px] bg-warning-light text-warning px-1.5 rounded">
                  8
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
              Payment submitted for APT-1043.
              <br />A new matching request needs attention.
              <br />
              Your weekly overview is ready.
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
          {section === "overview" ? (
            <Overview
              role={role}
              link={link}
              onCalendar={() => setModal("Calendar")}
              onPayment={() => go(role === "operations" ? "verification" : "payments")}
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
              <AppointmentTable role={role} onOpen={() => setModal("Appointment details")} />
              <p className="mt-4 text-[11px] text-muted-foreground">
                Times displayed in {timezone}. Centre timezone: Asia/Karachi.
              </p>
            </>
          ) : ["payments", "verification"].includes(section) ? (
            <Payments role={role} onReceipt={() => setModal("Demonstration receipt")} />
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
                <Button variant="outline" size="sm" onClick={() => setModal("Filter clients")}>
                  <SlidersHorizontal />
                  Filters
                </Button>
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
                      {["01", "02", "03", "04", "05"]
                        .filter((id) =>
                          `Demo Client ${id}`.toLowerCase().includes(query.toLowerCase()),
                        )
                        .map((id, i) => (
                          <tr key={id}>
                            <td>
                              <div className="flex gap-3 items-center">
                                <Avatar initials={`D${i + 1}`} />
                                <div>
                                  Demo Client {id}
                                  <p className="text-[10px] text-muted-foreground mt-1">
                                    Fictional record · CL-{1001 + i}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td>
                              {
                                [
                                  "Pakistan",
                                  "United Kingdom",
                                  "United Arab Emirates",
                                  "Pakistan",
                                  "United States",
                                ][i]
                              }
                            </td>
                            <td>{therapists[i % 3]?.name}</td>
                            <td>
                              <Status
                                value={
                                  section === "inquiries"
                                    ? "New inquiry"
                                    : i === 4
                                      ? "Onboarding"
                                      : "Active"
                                }
                              />
                            </td>
                            <td>{i + 1} Dec 2026</td>
                            <td>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`View Demo Client ${id}`}
                                onClick={() => setModal("Demonstration client record")}
                              >
                                <ArrowUpRight />
                              </Button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </SectionPanel>
            </>
          ) : ["settlements", "earnings", "reports"].includes(section) ? (
            <FinanceReports
              section={section}
              onDownload={() => setModal("Export demonstration report")}
            />
          ) : section === "availability" ? (
            <Availability />
          ) : section === "sessions" ? (
            <SectionPanel title="Completed demonstration sessions">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Session</th>
                      <th>Client</th>
                      <th>Psychologist</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.slice(0, 3).map((a, i) => (
                      <tr key={a.id}>
                        <td>
                          SES-{801 + i} · {a.type}
                        </td>
                        <td>{role === "client" ? "Demo Client 01" : a.client}</td>
                        <td>{a.therapist}</td>
                        <td>{i + 1} Dec 2026</td>
                        <td>
                          <Status value="Completed" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionPanel>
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
                      defaultValue={role === "psychologist" ? "Ayesha M." : "Demo account"}
                      required
                    />
                  </label>
                  <label>
                    <span className="field-label">Country</span>
                    <select className="field">
                      <option>Pakistan</option>
                      <option>United Kingdom</option>
                      <option>United States</option>
                      <option>United Arab Emirates</option>
                      <option>Saudi Arabia</option>
                    </select>
                  </label>
                  <label>
                    <span className="field-label">Fictional international phone</span>
                    <input className="field" placeholder="+92 — demonstration only" />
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
                <select className="field">
                  {appointments.map((a) => (
                    <option key={a.id}>{a.client}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="field-label">Psychologist</span>
                <select className="field">
                  {therapists.map((t) => (
                    <option key={t.id}>{t.name}</option>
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
          ) : modal === "Demonstration receipt" ? (
            <Receipt />
          ) : modal === "Appointment details" ? (
            <>
              <Status value="Confirmed" />
              <h3 className="text-lg mt-5 mb-3">Individual therapy · APT-1042</h3>
              <p className="text-sm text-muted-foreground leading-7">
                Demo Client 01 · Ayesha M.
                <br />7 December 2026 · {appointmentTime("2026-12-07T05:00:00Z", timezone)} (
                {timezone})<br />
                Online · 50 minutes
              </p>
              <p className="mt-5 text-xs text-muted-foreground">
                No live video meeting or clinical data is connected.
              </p>
            </>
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
                  Administrative profile: Demo Client 01 · Pakistan · Active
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
  const { currency } = useDemo();
  const admin = role === "admin";
  const metrics = admin
    ? [
        ["Total clients", "128", "12 new this month", Users],
        ["Active clients", "96", "75% of registered clients", Heart],
        ["Psychologists", "8", "6 available this week", Users],
        ["Upcoming appointments", "24", "8 scheduled today", CalendarDays],
      ]
    : role === "client"
      ? [
          ["Next appointment", "7 Dec", "10:00 AM · Asia/Karachi", CalendarDays],
          ["Sessions completed", "6", "A step forward, at your pace", CircleCheck],
          ["Payment status", "Pending", "Awaiting manual verification", CreditCard],
          ["Your psychologist", "Ayesha M.", "Fictional demonstration profile", Heart],
        ]
      : role === "psychologist"
        ? [
            ["Today’s appointments", "4", "Next session at 10:00 AM", CalendarDays],
            ["Assigned clients", "18", "2 new this month", Users],
            ["Completed sessions", "42", "This month", CircleCheck],
            ["Unsettled earnings", money(42000, currency), "Next settlement: 15 Dec", Wallet],
          ]
        : [
            ["New inquiries", "12", "4 received today", Mail],
            ["Onboarding clients", "7", "3 awaiting assistance", Users],
            ["Matching requests", "3", "Ready for allocation", Heart],
            ["Payment follow-ups", "8", "Manual verification needed", CreditCard],
          ];
  return (
    <>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {metrics.map(([label, value, hint, I]) => {
          const Icon = I as typeof Users;
          return (
            <div className="metric" key={String(label)}>
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground">{String(label)}</span>
                <Icon className="text-sage" size={17} strokeWidth={1.6} />
              </div>
              <p className={`metric-value ${String(value).length > 10 ? "text-xl" : ""}`}>
                {String(value)}
              </p>
              <p className="text-[10px] text-muted-foreground flex items-center gap-1.5">
                {admin && <ArrowUpRight size={11} className="text-sage" />}
                {String(hint)}
              </p>
            </div>
          );
        })}
      </div>
      <div className="grid xl:grid-cols-[1.65fr_1fr] gap-6 mb-6">
        {admin || role === "psychologist" ? (
          <RevenueChart />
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
                        Individual therapy · Online
                      </p>
                    </div>
                    <Status value="Confirmed" />
                  </div>
                  <h3 className="font-display text-2xl mb-2">Monday, 7 December</h3>
                  <p className="text-muted-foreground text-xs">
                    10:00 AM · Asia/Karachi · 50 minutes
                  </p>
                  <div className="mt-6">{link("appointments", "View appointment")}</div>
                </>
              ) : (
                <div className="space-y-5">
                  {[
                    ["3", "Psychologist matching requests", "allocation"],
                    ["8", "Payments awaiting attention", "verification"],
                    ["4", "Client support requests", "support"],
                  ].map(([n, t, s]) => (
                    <div key={t} className="flex justify-between items-center gap-3">
                      <span className="text-xs flex gap-3 items-center">
                        <span className="icon-tile w-8 h-8 font-medium">{n}</span>
                        {t}
                      </span>
                      {link(s ?? "overview", "Review")}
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
                : "Payment overview"
          }
          action={link(role === "operations" ? "verification" : "payments", "View all")}
        >
          <div className="p-5">
            <div className="flex gap-3 items-start p-4 bg-warning-light rounded-md mb-5">
              <span className="icon-tile w-8 h-8 bg-warning-light text-warning">
                <CreditCard size={17} />
              </span>
              <div>
                <p className="text-sm font-medium text-warning">
                  {role === "client" ? "Payment awaiting review" : "8 payments need your attention"}
                </p>
                <p className="text-[10px] text-warning mt-1">
                  Submitted bank transfers · manual review
                </p>
              </div>
            </div>
            {[
              ["Demo Client 02", "PKR 4,500", "Payment Submitted"],
              ["Demo Client 06", "USD 18.00", "Under Verification"],
              ["Demo Client 09", "PKR 5,000", "Payment Submitted"],
            ]
              .slice(0, role === "client" ? 1 : 3)
              .map(([name, amount, status]) => (
                <div
                  key={name}
                  className="flex justify-between items-center gap-3 py-3 border-b border-border last:border-0"
                >
                  <div>
                    <p className="text-xs font-medium">{name}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{status}</p>
                  </div>
                  <span className="text-xs">{amount}</span>
                </div>
              ))}
            <Button variant="outline" size="sm" className="w-full mt-4" onClick={onPayment}>
              Open {role === "client" ? "payment details" : "verification queue"} <ArrowRight />
            </Button>
          </div>
        </SectionPanel>
      </div>
      <div className="grid xl:grid-cols-[1.65fr_1fr] gap-6">
        <SectionPanel
          title={role === "client" ? "Your appointments" : "Today’s appointments"}
          action={link(role === "client" ? "appointments" : "bookings", "View all")}
        >
          <AppointmentTable role={role} compact />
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
          <MiniCalendar compact />
        </SectionPanel>
      </div>
      <div className="grid md:grid-cols-3 gap-5 mt-6">
        {[
          [CircleCheck, "Completed sessions", "186 this month"],
          [Wallet, "Psychologist settlements", money(168000, currency) + " pending"],
          [Users, "Client registrations", "12 new this month"],
        ].map(([I, t, v]) => {
          const Icon = I as typeof Users;
          return (
            <div key={String(t)} className="flex gap-4 items-center p-5 border-t border-border">
              <span className="icon-tile w-10 h-10">
                <Icon size={18} />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">{String(t)}</p>
                <p className="text-sm font-medium mt-1">{String(v)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
function RevenueChart() {
  const { currency } = useDemo();
  const [period, setPeriod] = useState("This month");
  return (
    <SectionPanel
      title="Revenue overview"
      action={
        <select
          className="text-[10px] text-muted-foreground bg-transparent outline-none"
          aria-label="Revenue period"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option>This month</option>
          <option>Last month</option>
        </select>
      }
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-2xl font-semibold">
              {money(period === "This month" ? 486000 : 432000, currency)}
            </p>
            <p className="text-[10px] text-muted-foreground mt-2">
              <span className="text-sage">↗ 12.5%</span> compared to previous period
            </p>
          </div>
          <div className="flex gap-3 text-[9px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="size-1.5 bg-primary rounded-full" />
              Revenue
            </span>
            <span className="flex items-center gap-1">
              <span className="size-1.5 bg-secondary rounded-full" />
              Psychologist fees
            </span>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <div className="text-[9px] text-muted-foreground flex flex-col justify-between h-[132px] pt-1">
            <span>150k</span>
            <span>100k</span>
            <span>50k</span>
            <span>0</span>
          </div>
          <div className="flex-1 min-w-0 chart-grid">
            <div className="flex justify-around">
              {[70, 95, 85, 125, 110, 140].map((n, i) => (
                <div key={i} className="text-center">
                  <div className="bar-track justify-center">
                    <div
                      className={`revenue-bar ${n > 120 ? "h-[120px]" : n > 100 ? "h-[100px]" : n > 80 ? "h-[80px]" : "h-[60px]"}`}
                    />
                    <div
                      className={`revenue-bar revenue-bar-secondary ${n > 120 ? "h-[85px]" : n > 100 ? "h-[65px]" : n > 80 ? "h-[50px]" : "h-[40px]"}`}
                    />
                  </div>
                  <p className="text-[9px] text-muted-foreground mt-3">
                    {["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-between border-t border-border pt-4 mt-5 text-[10px] text-muted-foreground">
          <span>Reporting currency: {currency}</span>
          <span>Demonstration amounts</span>
        </div>
      </div>
    </SectionPanel>
  );
}
function AppointmentTable({
  role,
  compact = false,
  onOpen,
}: {
  role: string;
  compact?: boolean;
  onOpen?: () => void;
}) {
  const { timezone, booked, paymentStatus } = useDemo();
  let rows =
    role === "client"
      ? appointments.slice(0, 1)
      : role === "psychologist"
        ? appointments.filter((a) => a.therapist === "Ayesha M.")
        : appointments;
  if (booked && role === "client")
    rows = [
      {
        id: "APT-DEMO",
        client: "Demo Client 05",
        initials: "D5",
        therapist: "Matching requested",
        date: "2026-12-07T05:00:00Z",
        type: "Initial consultation",
        status: bookingStatus(paymentStatus),
      },
      ...rows,
    ];
  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            <th>{role === "client" ? "Psychologist" : "Client"}</th>
            {!compact && <th>Appointment</th>}
            <th>{role === "client" ? "Date & time" : "Time"}</th>
            <th>Status</th>
            {!compact && <th />}
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td>
                <div className="flex gap-3 items-center">
                  <Avatar initials={role === "client" ? "AM" : a.initials} />
                  <div>
                    <p className="font-medium">{role === "client" ? a.therapist : a.client}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {role === "client" ? a.type : a.therapist}
                    </p>
                  </div>
                </div>
              </td>
              {!compact && (
                <td>
                  <p>{a.type}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{a.id} · Online</p>
                </td>
              )}
              <td>
                {role === "client" && (
                  <p className="text-[10px] text-muted-foreground mb-1">7 Dec 2026</p>
                )}
                {appointmentTime(a.date, timezone)}
                <p className="text-[9px] text-muted-foreground mt-1">
                  {timezone.split("/").at(-1)}
                </p>
              </td>
              <td>
                <Status value={a.status} />
              </td>
              {!compact && (
                <td>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`View appointment ${a.id}`}
                    onClick={onOpen}
                  >
                    <ArrowUpRight />
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function MiniCalendar({ compact = false }: { compact?: boolean }) {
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
            ? "4 appointments · 7 December"
            : "No demonstration appointments on this day"}
        </p>
      </div>
    </div>
  );
}
function Payments({ role, onReceipt }: { role: string; onReceipt: () => void }) {
  const { currency, paymentStatus, setPaymentStatus, reference, setReference } = useDemo();
  const [result, setResult] = useState("");
  const [status, setStatus] = useState(paymentStatus);
  const canVerify = role === "admin";
  return (
    <>
      <div className="grid sm:grid-cols-3 gap-5 mb-6">
        {[
          ["Submitted payments", "8"],
          ["Pending verification", money(38500, currency)],
          ["Confirmed this month", money(486000, currency)],
        ].map(([t, v]) => (
          <div className="metric" key={t}>
            <p className="text-xs text-muted-foreground">{t}</p>
            <p className="metric-value">{v}</p>
          </div>
        ))}
      </div>
      <div className="grid xl:grid-cols-[1.6fr_1fr] gap-6">
        <SectionPanel
          title="Bank transfer · DEMO-PAY-1043"
          action={<Status value={paymentStatus} />}
        >
          <div className="p-6">
            <div className="grid sm:grid-cols-2 gap-6 text-xs mb-6">
              {[
                ["Client", "Demo Client 02"],
                ["Appointment", "APT-1043"],
                ["Original amount", "PKR 4,500"],
                ["PKR equivalent", "PKR 4,500"],
                ["Exchange rate used", "1 PKR = 1 PKR"],
                ["Payment date", "6 December 2026"],
                ["Transaction reference", reference || "Not yet submitted"],
                [
                  "Verification",
                  paymentStatus === "Confirmed / Paid"
                    ? "Demo finance manager · 7 Dec 2026"
                    : "Not verified",
                ],
              ].map(([t, v]) => (
                <div key={t}>
                  <p className="text-muted-foreground text-[10px] mb-2">{t}</p>
                  <p>{v}</p>
                </div>
              ))}
            </div>
            <div className="bg-muted rounded-md p-4 mb-5">
              <p className="text-xs font-medium mb-2">
                Booking status: {bookingStatus(paymentStatus)}
              </p>
              <p className="text-[11px] text-muted-foreground leading-6">
                {paymentStatus === "Awaiting Payment"
                  ? "Payment instructions are available below."
                  : paymentStatus === "Payment Submitted"
                    ? "Demonstration notification queued for finance review."
                    : paymentStatus === "Under Verification"
                      ? "The appointment remains pending until authorised manual confirmation."
                      : paymentStatus === "Confirmed / Paid"
                        ? "Demonstration appointment confirmed. Confirmation notifications previewed for the client and psychologist."
                        : paymentStatus === "Rejected"
                          ? "The client must check the transaction reference and resubmit their demonstration payment details."
                          : "The demonstration financial record is refunded and the booking is cancelled."}
              </p>
            </div>
            {canVerify ? (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  setPaymentStatus(status);
                  setResult(
                    `Demonstration payment updated to ${status}. Booking: ${bookingStatus(status)}.`,
                  );
                }}
              >
                <label>
                  <span className="field-label">
                    Manual finance verification · demonstration only
                  </span>
                  <select
                    aria-label="Payment status"
                    className="field"
                    value={status}
                    onChange={(e) => {
                      const s = paymentStatuses.find((s) => s === e.target.value);
                      if (s) setStatus(s);
                    }}
                  >
                    {paymentStatuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <Button type="submit">
                  <Check />
                  Update demonstration status
                </Button>
                <p className="text-[10px] text-muted-foreground">
                  Admin simulation only. Real financial authorisation is not connected.
                </p>
              </form>
            ) : role === "client" ? (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  setPaymentStatus("Payment Submitted");
                  setResult(
                    "Demonstration reference submitted for finance review. No payment was verified.",
                  );
                }}
              >
                <label>
                  <span className="field-label">Demonstration transaction reference</span>
                  <input
                    className="field"
                    required
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                  />
                </label>
                <p className="text-[11px] text-muted-foreground">
                  Proof uploads will be available after secure storage is connected. Do not upload
                  real bank documents.
                </p>
                <Button
                  type="submit"
                  disabled={paymentStatus === "Confirmed / Paid" || paymentStatus === "Refunded"}
                >
                  Submit demonstration reference <ArrowRight />
                </Button>
              </form>
            ) : (
              <p className="text-xs text-muted-foreground">
                Operations can follow up and review the queue. Payment confirmation is reserved for
                authorised finance/admin users in the future live system.
              </p>
            )}
            {result && (
              <p role="status" className="text-primary text-xs mt-4 leading-6">
                {result}
              </p>
            )}
            <Button variant="outline" className="mt-6" size="sm" onClick={onReceipt}>
              <FileText />
              Preview receipt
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
                Bank and account details will be added after the centre confirms them. There is no
                payable account in this prototype.
              </p>
              <div className="border-y border-border py-4 text-xs">
                <p className="text-muted-foreground mb-2">Demonstration amount</p>
                <p className="font-medium">{money(4500, currency)}</p>
                <p className="text-[10px] text-muted-foreground mt-2">
                  Illustrative conversion only; not a live exchange rate.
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
    </>
  );
}
function Receipt() {
  const { paymentStatus, reference } = useDemo();
  return (
    <div>
      <p className="eyebrow mb-4">Not a valid receipt · Demonstration only</p>
      <h3 className="font-display text-2xl mb-6">Psychology for Soul</h3>
      <div className="space-y-4 text-xs">
        {[
          ["Reference", "DEMO-PAY-1043"],
          ["Client", "Demo Client 02"],
          ["Session fee", "PKR 4,500"],
          ["Payment method", "Bank transfer"],
          ["Transaction reference", reference],
          ["Status", paymentStatus],
        ].map(([t, v]) => (
          <p key={t} className="flex justify-between border-b border-border pb-3 gap-4">
            <span className="text-muted-foreground">{t}</span>
            <span>{v}</span>
          </p>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground mt-6">
        This preview does not acknowledge receipt of real funds.
      </p>
    </div>
  );
}
function FinanceReports({ section, onDownload }: { section: string; onDownload: () => void }) {
  const { currency } = useDemo();
  return (
    <>
      <div className="grid sm:grid-cols-3 gap-5 mb-6">
        {[
          ["Client payments", 486000],
          ["Psychologist fees", 340200],
          ["Centre commissions", 145800],
        ].map(([label, amount]) => (
          <div className="metric" key={String(label)}>
            <p className="text-xs text-muted-foreground">{String(label)}</p>
            <p className="metric-value text-2xl">{money(Number(amount), currency)}</p>
          </div>
        ))}
      </div>
      <div className="grid xl:grid-cols-2 gap-6 mb-6">
        <RevenueChart />
        <SectionPanel title="Separate financial records">
          <div className="p-6 space-y-5">
            {[
              ["Client payments", 486000],
              ["Psychologist fees", 340200],
              ["Centre commissions", 145800],
              ["Refunds", 5000],
              ["Settlements paid", 172200],
              ["Settlements pending", 168000],
            ].map(([t, v]) => (
              <p
                key={String(t)}
                className="flex justify-between text-xs border-b border-border pb-3"
              >
                <span className="text-muted-foreground">{String(t)}</span>
                <span>{money(Number(v), currency)}</span>
              </p>
            ))}
          </div>
        </SectionPanel>
      </div>
      <SectionPanel
        title={section === "reports" ? "Settlement report" : "Psychologist settlements"}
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
                <th>Psychologist</th>
                <th>Period</th>
                <th>Sessions</th>
                <th>Fees</th>
                <th>Settlement status</th>
              </tr>
            </thead>
            <tbody>
              {therapists.map((t, i) => (
                <tr key={t.id}>
                  <td>{t.name}</td>
                  <td>1–7 December 2026</td>
                  <td>{12 + i * 4}</td>
                  <td>{money(42000 + i * 14000, currency)}</td>
                  <td>
                    <Status value={i === 2 ? "Paid" : "Pending settlement"} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionPanel>
      <p className="mt-4 text-[11px] text-muted-foreground">
        Illustrative fees, commissions and exchange rates. No financial records or actual
        settlements are created.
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
          {[1, 2, 3].map((n) => (
            <div key={n} className="border-b border-border pb-5 last:border-0">
              <div className="flex justify-between gap-4 mb-3">
                <p className="text-xs font-medium">Demo Client 0{n}</p>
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
                {n} December 2026 · Fictional record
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
