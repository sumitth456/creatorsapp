"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CalendarDays, LogOut, Menu, X } from "lucide-react";
import AuthForms from "@/components/auth-forms";
import AvailabilityEditor, { type AvailabilityData } from "@/components/availability-editor";
import BookingDashboard, { type Booking, type Creator } from "@/components/booking-dashboard";

type Screen = "landing" | "signup" | "login" | "verify" | "profile" | "reset" | "dashboard" | "availability";
type Notice = { tone: "success" | "error" | "info"; text: string } | null;

const sampleBookings: Booking[] = [
  { id: "preview-1", fanName: "Priya Sharma", fanEmail: "priya@example.com", callType: "VIDEO", durationMin: 30, startsAt: "2026-10-08T10:30:00.000Z", priceInPaise: 150000, status: "PENDING", message: "First-time booking" },
  { id: "preview-2", fanName: "Rohan Mehta", fanEmail: "rohan@example.com", callType: "VOICE", durationMin: 15, startsAt: "2026-10-09T05:30:00.000Z", priceInPaise: 80000, status: "PENDING", message: "Booked two calls before" },
  { id: "preview-3", fanName: "Kabir Singh", fanEmail: "kabir@example.com", callType: "VIDEO", durationMin: 30, startsAt: "2026-10-08T10:30:00.000Z", priceInPaise: 150000, status: "ACCEPTED", message: null }
];

export default function CreatorsApp() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [creator, setCreator] = useState<Creator | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    const isPreview = process.env.NODE_ENV !== "production" && new URLSearchParams(window.location.search).get("preview") === "1";
    setPreview(isPreview);
    if (isPreview) {
      setScreen("dashboard");
      setBookings(sampleBookings);
      return;
    }
    void fetch("/api/auth/me").then(async (response) => {
      if (!response.ok) return;
      const result = await response.json();
      setCreator(result.user);
      setScreen("dashboard");
      await loadBookings();
    }).catch(() => setNotice({ tone: "error", text: "Could not reach the account service." }));
  }, []);

  async function loadBookings() {
    const response = await fetch("/api/bookings");
    if (!response.ok) throw new Error("Bookings could not be loaded.");
    const result = await response.json();
    setBookings(result.bookings);
  }

  async function authenticate(action: "register" | "login" | "verify", payload: Record<string, string>) {
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch("/api/auth/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "The request could not be completed.");
      if (action === "register") {
        setScreen("verify");
        setNotice({ tone: "info", text: "A six-digit verification code was sent to your email." });
      } else if (action === "verify") {
        setCreator(result.user);
        setScreen("profile");
      } else {
        setCreator(result.user);
        setScreen("dashboard");
        await loadBookings();
      }
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "The request could not be completed." });
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(payload: { firstName: string; lastName: string; username: string; bio?: string; timezone: string }) {
    setBusy(true);
    try {
      const response = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Profile could not be saved.");
      setCreator(result.user);
      setScreen("dashboard");
      setNotice({ tone: "success", text: "Your profile is ready. Set your hours and prices to get started." });
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "Profile could not be saved." });
    } finally { setBusy(false); }
  }

  async function bookingAction(action: "accept" | "decline" | "cancel", bookingId: string, reason?: string, message?: string) {
    if (preview) {
      setBookings((current) => current.map((booking) => booking.id === bookingId ? { ...booking, status: action === "accept" ? "ACCEPTED" : action === "decline" ? "DECLINED" : "CANCELLED" } : booking));
      setNotice({ tone: "info", text: "Preview only. This did not change a real booking or process a payment." });
      return;
    }
    const response = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, bookingId, reason, message })
    });
    const result = await response.json();
    if (!response.ok) { setNotice({ tone: "error", text: result.error ?? "The booking could not be updated." }); return; }
    await loadBookings();
    setNotice({ tone: "success", text: result.refundRequiresProvider ? "Booking updated. Refund processing needs a payment provider." : "Booking updated." });
  }

  async function saveAvailability(data: AvailabilityData) {
    const response = await fetch("/api/availability", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Availability could not be saved.");
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    setCreator(null);
    setBookings([]);
    setScreen("landing");
  }

  const firstName = creator?.firstName ?? "Creator";
  const requestCount = useMemo(() => bookings.filter((booking) => booking.status === "PENDING").length, [bookings]);

  return (
    <div className="app-shell">
      {screen === "landing" && <Landing onSignup={() => { setNotice(null); setScreen("signup"); }} onLogin={() => { setNotice(null); setScreen("login"); }} />}
      {["signup", "login", "verify", "profile", "reset"].includes(screen) && (
        <AuthForms mode={screen as "signup" | "login" | "verify" | "profile" | "reset"} busy={busy} notice={notice} onNotice={setNotice} onNavigate={(next) => { setNotice(null); setScreen(next); }} onAuthenticate={authenticate} onSaveProfile={saveProfile} />
      )}
      {["dashboard", "availability"].includes(screen) && (
        <div className="dashboard">
          <aside className={"sidebar " + (mobileNav ? "sidebar-open" : "")}><button className="mobile-close" aria-label="Close navigation" onClick={() => setMobileNav(false)}><X size={18} /></button>
            <a className="sidebar-brand" href="#" onClick={(event) => { event.preventDefault(); setScreen("dashboard"); }}><span className="brand-mark" />Creators.app</a>
            <span className="rail-label">YOUR WEBSITE</span>
            <button className="website-link" onClick={() => setNotice({ tone: "info", text: "Website customization will be available when your creator site is configured." })}><span className="avatar avatar-dark">{firstName.slice(0, 1).toUpperCase()}</span><span>creators.app/{creator?.username ?? "yourname"}</span><ArrowUpRight size={16} /></button>
            <span className="rail-label">OVERVIEW</span>
            <nav className="rail-nav" aria-label="Main navigation">
              <button onClick={() => setScreen("dashboard")}>⌂ <span>Home</span></button>
              <button className={screen === "dashboard" ? "active" : ""} onClick={() => setScreen("dashboard")}><CalendarDays size={17} /><span>Bookings</span>{requestCount > 0 && <b>{requestCount}</b>}</button>
              <button onClick={() => setNotice({ tone: "info", text: "Messages are not connected to a messaging provider yet." })}>◷ <span>Messages</span></button>
              <button onClick={() => setNotice({ tone: "info", text: "Analytics will appear as bookings are recorded." })}>▥ <span>Analytics</span></button>
            </nav>
            <span className="rail-label">MAIN</span>
            <nav className="rail-nav" aria-label="Creator tools">
              <button onClick={() => setNotice({ tone: "info", text: "Brand calls need a connected scheduling provider." })}>♧ <span>Brands &amp; Work</span><b>3</b></button>
              <button onClick={() => setNotice({ tone: "info", text: "Automation is not configured." })}>ϟ <span>DM Automation</span></button>
              <button onClick={() => setNotice({ tone: "info", text: "Scheduling posts is not part of bookings setup." })}>▧ <span>Scheduling Posts</span></button>
            </nav>
            <span className="rail-label">MORE</span>
            <nav className="rail-nav">
              <button onClick={() => setNotice({ tone: "info", text: "Wallet and payouts require a payment provider." })}>▱ <span>Wallet &amp; Earnings</span></button>
              <button onClick={() => setNotice({ tone: "info", text: "Creator learning is not available in this assignment." })}>▣ <span>Learn &amp; Earn</span></button>
            </nav>
            <button className="user-pill" onClick={() => void signOut()}><span className="avatar avatar-dark">{firstName.slice(0, 1).toUpperCase()}</span><span>{creator ? [creator.firstName, creator.lastName].filter(Boolean).join(" ") : "Preview creator"}<small>{creator?.email ?? "preview data"}</small></span><LogOut size={16} /></button>
          </aside>
          <main className="dashboard-main">
            <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav((open) => !open)}><Menu size={20} /></button>
            {screen === "availability" ? (
              <AvailabilityEditor preview={preview} onBack={() => setScreen("dashboard")} onSave={async (data) => {
                try { await saveAvailability(data); setNotice({ tone: "success", text: "Availability saved. Existing bookings are unchanged." }); }
                catch (error) { setNotice({ tone: "error", text: error instanceof Error ? error.message : "Availability could not be saved." }); throw error; }
              }} onNotice={setNotice} />
            ) : (
              <BookingDashboard creator={creator} bookings={bookings} preview={preview} onOpenAvailability={() => setScreen("availability")} onAction={bookingAction} onNotice={setNotice} />
            )}
          </main>
          {notice && <div role="status" className={"toast toast-" + notice.tone}>{notice.text}<button onClick={() => setNotice(null)} aria-label="Dismiss">×</button></div>}
          {preview && <div className="preview-badge">Preview data · no real account or bookings</div>}
        </div>
      )}
    </div>
  );
}

function Landing({ onSignup, onLogin }: { onSignup: () => void; onLogin: () => void }) {
  return (
    <main className="landing">
      <header className="landing-nav">
        <a className="landing-brand" href="#"><span className="brand-mark" />Creators.app</a>
        <nav aria-label="Public navigation"><a href="#how-it-works">How it works</a><a href="#creators">For creators</a></nav>
        <div className="nav-actions"><button className="button-quiet" onClick={onLogin}>Log in</button><button className="button-dark" onClick={onSignup}>Join as a Creator <ArrowUpRight size={16} /></button></div>
      </header>
      <section className="landing-hero">
        <span className="eyebrow">YOUR TIME. YOUR TERMS.</span>
        <h1>A closer connection starts here</h1>
        <p>Fans book calls with you. Brands find you for the work you love.</p>
        <button className="button-dark" onClick={onSignup}>Join as a Creator <ArrowUpRight size={16} /></button>
        <div className="hero-media" aria-label="Creators sharing their work"><div className="hero-card"><span className="avatar">A</span><strong>Alex Morgan</strong><small>Creator · Mumbai</small><b>Book a 1:1 call</b></div></div>
      </section>
      <section id="how-it-works" className="landing-bottom"><span className="eyebrow">BUILT FOR CREATORS</span><h2>Make time for the conversations that matter.</h2><p>Set your hours, choose your call prices, and approve every request.</p></section>
      <footer><span>© Creators.app</span><button className="button-quiet" onClick={onLogin}>Log in</button></footer>
    </main>
  );
}
