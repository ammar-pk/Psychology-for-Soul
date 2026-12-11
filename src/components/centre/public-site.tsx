import { useState, type ReactNode } from "react";
import { SignInCard } from "@lovable.dev/lovable-auth-js";
import { lovable } from "@/integrations/lovable-client";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Leaf,
  Globe2,
  ShieldCheck,
  Video,
  Users,
  Sun,
  Menu,
  X,
  Check,
  Mail,
  Clock,
  MapPin,
  Flower2,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-context";
import { currencies, therapists, services, money } from "@/lib/demo-data";
import room from "@/assets/centre-room.png.asset.json";
export function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="brand-icon">
        <Flower2 size={24} strokeWidth={1.4} />
      </span>
      <span className="font-display text-lg leading-tight">
        Psychology <span className="italic">for Soul</span>
        <span className="block font-sans text-[9px] uppercase tracking-[2px] text-muted-foreground mt-1">
          A space to feel. A path to heal.
        </span>
      </span>
    </Link>
  );
}
export function DemoRibbon() {
  return (
    <div className="demo-ribbon">
      <div className="container-wide flex items-center justify-between gap-3 py-2">
        <span className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-primary" />
          Demonstration · Fictional data only
        </span>
        <Link
          to="/portal/$role/$section"
          params={{ role: "admin", section: "overview" }}
          className="flex items-center gap-1.5 font-medium"
        >
          Explore the portals <ArrowUpRight size={12} />
        </Link>
      </div>
    </div>
  );
}
export function PublicLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <DemoRibbon />
      <header className="public-header relative z-30">
        <div className="container-wide flex h-24 items-center justify-between gap-5">
          <Brand />
          <nav
            className={`public-nav flex items-center gap-7 ${open ? "nav-open" : ""}`}
            onClick={() => setOpen(false)}
          >
            <Link to="/about">About us</Link>
            <Link to="/services">Our services</Link>
            <Link to="/psychologists">Our psychologists</Link>
            <Link to="/how-it-works">How it works</Link>
            <Link to="/contact">Contact</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="hidden lg:block text-xs text-muted-foreground mr-2">
              Log in
            </Link>
            <Button asChild className="hidden sm:inline-flex h-10 px-4 text-xs">
              <Link to="/book">
                Book a session <ArrowUpRight size={14} />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </header>
      {children}
      <footer className="border-t border-border bg-card">
        <div className="container-wide py-10 grid gap-8 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Brand />
            <p className="mt-5 text-xs leading-6 text-muted-foreground max-w-sm">
              Thoughtful psychological support, rooted in Pakistan.
              <br />A welcoming space, wherever you are in the world.
            </p>
          </div>
          <div className="flex flex-col gap-3 text-xs text-muted-foreground">
            <h3 className="text-foreground font-medium mb-1">Find your way</h3>
            <Link to="/services">Our services</Link>
            <Link to="/psychologists">Our psychologists</Link>
            <Link to="/how-it-works">How it works</Link>
          </div>
          <div className="flex flex-col gap-3 text-xs text-muted-foreground">
            <h3 className="text-foreground font-medium mb-1">Get in touch</h3>
            <Link to="/contact">Contact the centre</Link>
            <Link to="/book">Book an appointment</Link>
            <span>Pakistan · Online worldwide</span>
          </div>
        </div>
        <div className="container-wide border-t border-border py-5 flex flex-wrap justify-between gap-3 text-[10px] text-muted-foreground">
          <span>© 2026 Psychology for Soul. All rights reserved.</span>
          <span>Prototype only · Not a live clinical service · Not for emergencies</span>
        </div>
      </footer>
    </>
  );
}
export const serviceIcons = [Heart, Users, Leaf, Sun];
export function HomePage() {
  return (
    <PublicLayout>
      <main className="fade-in">
        <section className="hero">
          <img
            className="hero-photo"
            src={room.url}
            alt="A sunlit counselling room with a sage armchair and leafy plants"
          />
          <div className="hero-overlay" />
          <div className="container-wide hero-content">
            <p className="eyebrow flex items-center gap-2 mb-6">
              <span className="w-7 h-px bg-primary" />
              Care that meets you where you are
            </p>
            <h1 className="display-title">
              Psychology <em className="text-primary">for Soul.</em>
              <br />A space to be yourself.
            </h1>
            <p className="hero-copy mt-6">
              You don’t have to figure it all out alone. Find thoughtful, compassionate support for
              your wellbeing, from the comfort of your own space.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Button size="lg" asChild className="h-12 text-xs">
                <Link to="/book">
                  Find your psychologist <ArrowUpRight />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="h-12 text-xs bg-background/70">
                <Link to="/how-it-works">
                  How it works <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="flex items-center gap-2 mt-8 text-[11px] text-muted-foreground">
              <Globe2 size={14} />
              <span>Based in Pakistan. Here for you, worldwide.</span>
            </div>
          </div>
        </section>
        <section className="trust-band">
          <div className="container-wide grid grid-cols-2 md:grid-cols-4 py-6 gap-5">
            {[
              [ShieldCheck, "Private & confidential"],
              [Video, "Online, wherever you are"],
              [Heart, "Care at your own pace"],
              [Globe2, "Local roots. Global reach."],
            ].map(([Icon, text]) => {
              const I = Icon as typeof Heart;
              return (
                <div
                  key={String(text)}
                  className="flex items-center gap-3 justify-center text-primary text-xs"
                >
                  <I size={19} strokeWidth={1.5} />
                  <span>{String(text)}</span>
                </div>
              );
            })}
          </div>
        </section>
        <section className="container-wide py-16">
          <div className="flex items-end justify-between gap-6 mb-9">
            <div>
              <p className="eyebrow mb-3">Support for every chapter</p>
              <h2 className="display-title section-heading">
                Your wellbeing, at the heart of our care.
              </h2>
            </div>
            <Link
              to="/services"
              className="hidden md:flex gap-2 items-center text-primary text-xs pb-2"
            >
              Explore our services <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((service, i) => {
              const Icon = serviceIcons[i] ?? Heart;
              return (
                <Link key={service.name} to="/services" className="service-card">
                  <span className="icon-tile mb-6">
                    <Icon strokeWidth={1.4} size={23} />
                  </span>
                  <h3 className="font-display text-lg mb-3">{service.name}</h3>
                  <p className="text-xs text-muted-foreground leading-6">{service.description}</p>
                  <span className="text-primary flex items-center gap-2 mt-5 text-xs">
                    Find out more <ArrowRight size={14} />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
        <section className="bg-muted border-y border-border">
          <div className="container-wide py-16 grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="eyebrow mb-3">A little support. A meaningful step.</p>
              <h2 className="display-title section-heading">
                Start where you are.
                <br />
                We’ll meet you there.
              </h2>
              <p className="text-muted-foreground text-sm leading-7 mt-5 max-w-md">
                Whether you know what you need or simply need someone to listen, finding support can
                begin with one conversation.
              </p>
              <Button asChild className="mt-7">
                <Link to="/book">
                  Take the first step <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="space-y-7">
              {[
                [
                  "01",
                  "Find your person",
                  "Browse our psychologists, or let us help you find a suitable match.",
                ],
                [
                  "02",
                  "Choose your moment",
                  "Pick an online appointment that fits into your life and timezone.",
                ],
                [
                  "03",
                  "Make space for yourself",
                  "Meet your psychologist online and begin at your own pace.",
                ],
              ].map(([number, title, copy]) => (
                <div className="flex gap-5" key={number}>
                  <span className="font-display text-2xl text-sage">{number}</span>
                  <div>
                    <h3 className="font-medium mb-2">{title}</h3>
                    <p className="text-xs text-muted-foreground leading-6">{copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="pt-14 pb-10 max-w-2xl">
      <p className="eyebrow mb-4">{eyebrow}</p>
      <h1 className="display-title text-4xl md:text-5xl leading-tight">{title}</h1>
      <p className="text-muted-foreground leading-7 mt-5">{description}</p>
    </div>
  );
}
export function AboutPage() {
  return (
    <PublicLayout>
      <main className="container-wide pb-16">
        <PageHeading
          eyebrow="About Psychology for Soul"
          title="Human connection. Thoughtful care."
          description="We’re building a welcoming centre for psychological support, connecting people in Pakistan and around the world with independent psychologists online."
        />
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <img
            src={room.url}
            alt="A calm, welcoming counselling space"
            className="rounded-lg w-full aspect-[4/3] object-cover"
          />
          <div>
            <h2 className="display-title text-3xl mb-5">
              You are more than what you’re going through.
            </h2>
            <p className="text-muted-foreground leading-7 mb-6">
              Our approach begins with listening. We believe support should feel respectful,
              personal, and grounded in your experience—not in labels or assumptions.
            </p>
            {[
              "A collaborative approach to your wellbeing",
              "Respect for your culture, context, and individuality",
              "Accessible online appointments across timezones",
            ].map((t) => (
              <p key={t} className="flex gap-3 mb-4 text-sm">
                <Check className="text-primary shrink-0" size={17} />
                {t}
              </p>
            ))}
            <Button asChild className="mt-5">
              <Link to="/psychologists">
                Meet our psychologists <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
export function ServicesPage() {
  return (
    <PublicLayout>
      <main className="container-wide pb-16">
        <PageHeading
          eyebrow="Our services"
          title="Support that makes room for you."
          description="Explore a range of supportive conversations for the challenges, relationships, and transitions that matter in your life."
        />
        <div className="grid md:grid-cols-2 gap-6">
          {services.map((s, i) => {
            const Icon = serviceIcons[i] ?? Heart;
            return (
              <article className="service-card" key={s.name}>
                <span className="icon-tile mb-5">
                  <Icon />
                </span>
                <h2 className="font-display text-2xl mb-3">{s.name}</h2>
                <p className="text-muted-foreground leading-7">{s.description}</p>
                <div className="flex justify-between items-center mt-7">
                  <span className="text-xs text-muted-foreground">
                    Online · 50-minute demonstration session
                  </span>
                  <Button asChild variant="outline">
                    <Link to="/book">
                      Find support <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </PublicLayout>
  );
}
export function PsychologistsPage({ profile }: { profile?: string }) {
  const { currency } = useDemo();
  const [query, setQuery] = useState("");
  const person = therapists.find((t) => t.id === profile);
  return (
    <PublicLayout>
      <main className="container-wide pb-16">
        <PageHeading
          eyebrow="Our psychologists"
          title={person ? person.name : "Find a connection that feels right."}
          description={
            person
              ? person.style
              : "Different people. Different approaches. The same thoughtful commitment to your wellbeing."
          }
        />
        <p className="text-xs text-muted-foreground bg-secondary px-4 py-3 rounded-md mb-8">
          Fictional demonstration profiles. Names and areas of support are illustrative; no
          professional credentials are represented.
        </p>
        {profile && !person ? (
          <p>This demonstration profile is not available.</p>
        ) : person ? (
          <div className="grid md:grid-cols-[1fr_2fr] gap-10">
            <div className="service-card">
              <div className="avatar-demo w-20 h-20 text-2xl mb-5">{person.initials}</div>
              <h2 className="font-display text-2xl">{person.name}</h2>
              <p className="text-xs text-muted-foreground my-4">Demonstration psychologist</p>
              <p className="text-sm mb-5">{person.languages}</p>
              <p className="font-medium mb-5">
                {money(person.fee, currency)}{" "}
                <span className="text-xs text-muted-foreground">/ session</span>
              </p>
              <Button asChild className="w-full">
                <Link to="/book">
                  Request an appointment <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="py-3">
              <h2 className="font-display text-2xl mb-4">
                A space for {person.area.toLowerCase()}
              </h2>
              <p className="text-muted-foreground leading-8 max-w-xl">
                {person.style} This example profile shows how you’ll be able to explore a
                psychologist’s approach and choose someone who feels like a suitable fit.
              </p>
              <h3 className="font-medium mt-8 mb-4">Professional information</h3>
              <p className="text-muted-foreground text-sm">
                Qualifications, registration and experience will be added only after verification in
                a later milestone.
              </p>
              <h3 className="font-medium mt-8 mb-3">Session details</h3>
              <p className="text-muted-foreground text-sm">
                Online · 50 minutes · Centre timezone: Asia/Karachi
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-4 mb-6 items-center justify-between">
              <input
                className="field max-w-sm"
                aria-label="Search psychologists"
                placeholder="Search by name or area of support"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <CurrencyControl />
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {therapists
                .filter((t) => `${t.name} ${t.area}`.toLowerCase().includes(query.toLowerCase()))
                .map((t) => (
                  <article className="service-card" key={t.id}>
                    <div className="avatar-demo h-16 w-16 text-xl mb-6">{t.initials}</div>
                    <span className="status mb-3">Demonstration profile</span>
                    <h2 className="font-display text-2xl mb-2">{t.name}</h2>
                    <p className="text-primary text-xs mb-4">{t.area}</p>
                    <p className="text-muted-foreground text-xs leading-6 mb-5">{t.style}</p>
                    <div className="text-xs text-muted-foreground flex items-center gap-2 mb-5">
                      <Globe2 size={14} />
                      {t.languages}
                    </div>
                    <div className="border-t border-border pt-5 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">
                        {money(t.fee, currency)}{" "}
                        <span className="font-normal text-muted-foreground">/ session</span>
                      </span>
                      <Button size="sm" variant="outline" asChild>
                        <Link to="/psychologists/$id" params={{ id: t.id }}>
                          View profile <ArrowUpRight />
                        </Link>
                      </Button>
                    </div>
                  </article>
                ))}
            </div>
            <div className="bg-secondary mt-8 p-7 flex flex-wrap justify-between items-center gap-5">
              <div>
                <h3 className="font-display text-xl">Not sure who to choose?</h3>
                <p className="text-xs text-muted-foreground mt-2">
                  Let the centre help you find a suitable match.
                </p>
              </div>
              <Button asChild>
                <Link to="/book">
                  Help me find a match <ArrowRight />
                </Link>
              </Button>
            </div>
          </>
        )}
      </main>
    </PublicLayout>
  );
}
export function CurrencyControl() {
  const { currency, setCurrency } = useDemo();
  return (
    <label className="flex items-center gap-2 text-xs text-muted-foreground">
      <Globe2 size={14} />
      <select
        aria-label="Display currency"
        className="bg-transparent text-foreground outline-none py-2"
        value={currency}
        onChange={(e) => {
          const value = currencies.find((c) => c === e.target.value);
          if (value) setCurrency(value);
        }}
      >
        {currencies.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <ChevronDown size={12} />
    </label>
  );
}
export function HowItWorksPage() {
  return (
    <PublicLayout>
      <main className="container-wide pb-16">
        <PageHeading
          eyebrow="How it works"
          title="Your first step, made a little easier."
          description="From finding a psychologist to joining your first conversation, we’re here to help make the process feel clear and comfortable."
        />
        <div className="grid md:grid-cols-3 gap-6">
          {[
            [
              "01",
              "Choose your psychologist",
              "Browse demonstration profiles or ask the centre to help find a suitable match.",
            ],
            [
              "02",
              "Request a time & arrange payment",
              "Choose a time in your timezone. Bank transfer details appear with your appointment request; the finance team manually verifies payment.",
            ],
            [
              "03",
              "Receive confirmation & connect",
              "Once payment is verified, your appointment is confirmed. Online session details are shared before your appointment.",
            ],
          ].map(([n, title, text]) => (
            <div className="service-card" key={n}>
              <span className="font-display text-4xl text-sage">{n}</span>
              <h2 className="font-display text-xl mt-6 mb-4">{title}</h2>
              <p className="text-muted-foreground leading-7 text-sm">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Button asChild size="lg">
            <Link to="/book">
              Request your first appointment <ArrowRight />
            </Link>
          </Button>
        </div>
      </main>
    </PublicLayout>
  );
}
export function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <PublicLayout>
      <main className="container-wide pb-16">
        <PageHeading
          eyebrow="Get in touch"
          title="There’s room for your questions, too."
          description="Ask about appointments, finding a psychologist, or how the centre can support you."
        />
        <div className="grid md:grid-cols-2 gap-14">
          <div className="space-y-7">
            {[
              [
                MapPin,
                "Based in Pakistan",
                "Online appointments for local and international clients.",
              ],
              [Clock, "Centre timezone", "Asia/Karachi (UTC+5)"],
              [Mail, "Contact the centre", "Use the demonstration inquiry form."],
            ].map(([I, title, text]) => {
              const Icon = I as typeof Mail;
              return (
                <div className="flex gap-4" key={String(title)}>
                  <span className="icon-tile">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h3 className="font-medium mb-2">{String(title)}</h3>
                    <p className="text-sm text-muted-foreground">{String(text)}</p>
                  </div>
                </div>
              );
            })}
            <p className="text-xs text-muted-foreground leading-6 border-t border-border pt-6">
              This prototype is not monitored and does not provide emergency support. If you are in
              immediate danger, contact your local emergency services.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="space-y-5"
          >
            {sent ? (
              <div className="bg-secondary p-7 rounded-md" role="status">
                <Check className="text-primary mb-4" />
                <h2 className="font-display text-2xl mb-3">Your demonstration inquiry is ready.</h2>
                <p className="text-muted-foreground text-sm">
                  No message was sent or saved. The live contact service will be connected in a
                  later milestone.
                </p>
                <Button variant="outline" className="mt-5" onClick={() => setSent(false)}>
                  Start another inquiry
                </Button>
              </div>
            ) : (
              <>
                <label className="block">
                  <span className="field-label">Demonstration name</span>
                  <input className="field" required placeholder="Use a fictional name" />
                </label>
                <label className="block">
                  <span className="field-label">Demonstration email</span>
                  <input className="field" type="email" required placeholder="client@example.com" />
                </label>
                <label className="block">
                  <span className="field-label">Your inquiry</span>
                  <textarea
                    className="field"
                    required
                    rows={4}
                    placeholder="Please do not enter personal or clinical information."
                  />
                </label>
                <Button type="submit">
                  Preview inquiry <ArrowRight />
                </Button>
              </>
            )}
          </form>
        </div>
      </main>
    </PublicLayout>
  );
}
export function BookingPage() {
  const { currency, timezone, setTimezone, setBooked, setPaymentStatus } = useDemo();
  const [submitted, setSubmitted] = useState(false);
  const [selected, setSelected] = useState("match");
  return (
    <PublicLayout>
      <main className="container-wide pb-16">
        <PageHeading
          eyebrow="Book an appointment"
          title="A small step toward feeling supported."
          description="Choose a psychologist and a convenient time, or ask us to help you find a suitable match."
        />
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-12">
          {submitted ? (
            <div className="bg-secondary p-9 rounded-lg" role="status">
              <span className="icon-tile mb-5">
                <Check />
              </span>
              <h2 className="font-display text-3xl mb-4">Your demonstration request is ready.</h2>
              <p className="text-muted-foreground leading-7">
                Your appointment is pending payment. No actual appointment has been booked. Preview
                payment instructions and appointment status in the client portal.
              </p>
              <Button asChild className="mt-7">
                <Link
                  to="/portal/$role/$section"
                  params={{ role: "client", section: "appointments" }}
                >
                  View my demonstration appointment <ArrowRight />
                </Link>
              </Button>
            </div>
          ) : (
            <form
              className="grid sm:grid-cols-2 gap-5"
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
                setBooked(true);
                setPaymentStatus("Awaiting Payment");
              }}
            >
              <label>
                <span className="field-label">Demonstration name</span>
                <input className="field" required placeholder="Demo Client 05" />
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
              <label className="sm:col-span-2">
                <span className="field-label">Your psychologist</span>
                <select
                  className="field"
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                >
                  <option value="match">Help me find a suitable psychologist</option>
                  {therapists.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} · {t.area}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="field-label">Appointment date</span>
                <select className="field">
                  <option>Monday, 7 December 2026</option>
                  <option>Tuesday, 8 December 2026</option>
                </select>
              </label>
              <label>
                <span className="field-label">Preferred time</span>
                <select className="field">
                  <option>10:00 AM</option>
                  <option>11:00 AM</option>
                  <option>2:00 PM</option>
                </select>
              </label>
              <label>
                <span className="field-label">Your timezone</span>
                <TimezoneSelect timezone={timezone} setTimezone={setTimezone} />
              </label>
              <div>
                <span className="field-label">Preferred currency</span>
                <CurrencyControl />
              </div>
              <label className="sm:col-span-2 text-xs text-muted-foreground flex gap-2 items-start">
                <input required type="checkbox" className="mt-0.5 accent-primary" />I understand
                this is a demonstration and will not enter personal or clinical information.
              </label>
              <Button type="submit" className="sm:col-span-2 h-11">
                Preview appointment request <ArrowRight />
              </Button>
            </form>
          )}
          <aside className="bg-muted p-8 self-start">
            <span className="icon-tile mb-5">
              <Heart />
            </span>
            <h2 className="font-display text-2xl mb-4">Care, at your own pace.</h2>
            <p className="text-sm text-muted-foreground leading-7">
              Online · 50-minute session
              <br />
              {money(therapists.find((t) => t.id === selected)?.fee ?? 5000, currency)}{" "}
              demonstration fee
            </p>
            <div className="border-t border-border mt-6 pt-6 space-y-4 text-xs">
              {[
                "Choose your psychologist, or request assistance",
                "Bank transfer, verified by the finance team",
                "Confirmation after payment verification",
              ].map((t) => (
                <p key={t} className="flex gap-3">
                  <Check size={15} className="text-primary shrink-0" />
                  {t}
                </p>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground mt-6 leading-6">
              Rates and fees are illustrative. Do not transfer money through this prototype.
            </p>
          </aside>
        </div>
      </main>
    </PublicLayout>
  );
}
export function TimezoneSelect({
  timezone,
  setTimezone,
}: {
  timezone: string;
  setTimezone: (value: string) => void;
}) {
  return (
    <select
      className="field"
      value={timezone}
      aria-label="Appointment timezone"
      onChange={(e) => setTimezone(e.target.value)}
    >
      <option value="Asia/Karachi">Karachi (UTC+5)</option>
      <option value="Europe/London">London</option>
      <option value="America/New_York">New York</option>
      <option value="Asia/Dubai">Dubai</option>
      <option value="Asia/Riyadh">Riyadh</option>
    </select>
  );
}
export function LoginPage() {
  const [flow, setFlow] = useState<"sign-in" | "sign-up">("sign-in");
  return (
    <PublicLayout>
      <main className="container-wide py-16 max-w-xl">
        <PageHeading
          eyebrow="Your private workspace"
          title={flow === "sign-in" ? "Welcome back." : "Create your account."}
          description="Sign in securely to access your personal workspace. New registrations receive client access by default; staff access is invitation-only."
        />
        <div className="panel p-6 sm:p-8">
          <SignInCard
            client={lovable.auth}
            methods={["email"]}
            callbackURL="/portal/client/overview"
            flow={flow}
          />
          <div className="border-t border-border mt-6 pt-5 text-center text-xs text-muted-foreground">
            {flow === "sign-in" ? "New to Psychology for Soul?" : "Already have an account?"}
            <button
              type="button"
              className="ml-2 text-primary font-medium hover:underline"
              onClick={() => setFlow(flow === "sign-in" ? "sign-up" : "sign-in")}
            >
              {flow === "sign-in" ? "Create an account" : "Sign in"}
            </button>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground text-center leading-6 mt-5">
          Your password and verification steps are handled by the secure sign-in provider. Please do not share your password with the centre.
        </p>
      </main>
    </PublicLayout>
  );
}