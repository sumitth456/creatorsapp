"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CalendarDays, Home, LogOut, Menu, MessageCircle, BarChart3, Briefcase, Zap, Image as ImageIcon, Wallet, BookOpen, X } from "lucide-react";
import AuthForms from "@/components/auth-forms";
import AvailabilityEditor, { type AvailabilityData } from "@/components/availability-editor";
import BookingDashboard, { type Booking, type Creator } from "@/components/booking-dashboard";
import ProfileSetup from "@/components/profile-setup";
import WebsiteSetup from "@/components/website-setup";
import { greetingFor, callPhase } from "@/lib/booking-utils";

type Screen = "landing" | "signup" | "login" | "verify" | "profile" | "website" | "reset" | "home" | "dashboard" | "availability";
type Notice = { tone: "success" | "error" | "info"; text: string } | null;

const sampleBookings: Booking[] = [
  { id: "preview-1", fanName: "Priya Sharma", fanEmail: "priya@example.com", fanHandle: "@priya.wellness", callType: "VIDEO", durationMin: 30, startsAt: new Date(Date.now() + 26 * 3_600_000).toISOString(), priceInPaise: 150000, status: "PENDING", paymentStatus: "PAID", message: "Excited to chat about my wellness routine — first time booking!", createdAt: new Date(Date.now() - 2 * 3_600_000).toISOString() },
  { id: "preview-1b", fanName: "Dev Patel", fanEmail: "dev@example.com", fanHandle: "@dev.patel", callType: "VIDEO", durationMin: 30, startsAt: new Date(Date.now() + 26 * 3_600_000).toISOString(), priceInPaise: 150000, status: "PENDING", paymentStatus: "PAID", message: "Would love a first session.", createdAt: new Date(Date.now() - 3 * 3_600_000).toISOString() },
  { id: "preview-2", fanName: "Rohan Mehta", fanEmail: "rohan@example.com", fanHandle: "@rohan.lifts", callType: "VOICE", durationMin: 15, startsAt: new Date(Date.now() + 46 * 3_600_000).toISOString(), priceInPaise: 80000, status: "PENDING", paymentStatus: "PAID", message: "Quick fitness Q&A, following up on your last reel.", createdAt: new Date(Date.now() - 4 * 3_600_000).toISOString() },
  { id: "preview-3", fanName: "Kabir Singh", fanEmail: "kabir@example.com", callType: "VIDEO", durationMin: 30, startsAt: new Date(Date.now() + 8 * 60_000).toISOString(), priceInPaise: 150000, status: "ACCEPTED", paymentStatus: "PAID", message: null },
  { id: "preview-4", fanName: "Ananya Rao", fanEmail: "ananya@example.com", callType: "VOICE", durationMin: 15, startsAt: new Date(Date.now() + 50 * 3_600_000).toISOString(), priceInPaise: 80000, status: "ACCEPTED", paymentStatus: "PAID" },
  { id: "preview-5", fanName: "Meera Iyer", fanEmail: "meera@example.com", callType: "VIDEO", durationMin: 30, startsAt: new Date(Date.now() + 74 * 3_600_000).toISOString(), priceInPaise: 150000, status: "ACCEPTED", paymentStatus: "PAID" }
];

export default function CreatorsApp() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [creator, setCreator] = useState<Creator | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [setupNeeded, setSetupNeeded] = useState(false);
  const [lobby, setLobby] = useState<Booking | null>(null);
  const [callNotice, setCallNotice] = useState<"soon" | "live" | null>(null);
  const [snoozed, setSnoozed] = useState(false);

  useEffect(() => {
    const isPreview = process.env.NODE_ENV !== "production" && new URLSearchParams(window.location.search).get("preview") === "1";
    setPreview(isPreview);
    if (isPreview) {
      const view = new URLSearchParams(window.location.search).get("view");
      setCreator({ id: "preview", email: "karinadang.design@gmail.com", firstName: "Aanya", lastName: "Kapoor", username: "aanya", timezone: "Asia/Kolkata" });
      setBookings(view === "setup" ? [] : sampleBookings);
      setSetupNeeded(view === "setup");
      setScreen(view === "availability" ? "availability" : view === "home" ? "home" : view === "website" ? "website" : view === "auth" ? "signup" : "dashboard");
      setCallNotice(view === "setup" ? null : "soon");
      return;
    }
    void fetch("/api/auth/me").then(async (response) => {
      if (!response.ok) return;
      const result = await response.json();
      setCreator(result.user);
      if (!result.user.username) setScreen("profile");
      else if (!result.user.websiteCompletedAt) setScreen("website");
      else setScreen("dashboard");
      const bookingsResponse = await fetch("/api/bookings");
      if (bookingsResponse.ok) {
        const bookingsResult = await bookingsResponse.json();
        setBookings(bookingsResult.bookings);
        setSetupNeeded(bookingsResult.bookings.length === 0 && !result.user.bookingsReadyAt);
      }
    }).catch(() => setNotice({ tone: "error", text: "Could not reach the account service." }));
  }, []);

  const upcomingSoon = useMemo(() => bookings.find((booking) => booking.status === "ACCEPTED" && ["soon", "live"].includes(callPhase(booking.startsAt, booking.durationMin))), [bookings]);

  useEffect(() => {
    if (snoozed || !upcomingSoon || !["home", "dashboard", "availability"].includes(screen)) { setCallNotice(null); return; }
    setCallNotice(callPhase(upcomingSoon.startsAt, upcomingSoon.durationMin) === "live" ? "live" : "soon");
  }, [upcomingSoon, screen, snoozed]);

  async function loadBookings() {
    const response = await fetch("/api/bookings");
    if (!response.ok) throw new Error("Bookings could not be loaded.");
    const result = await response.json();
    setBookings(result.bookings);
    setSetupNeeded(result.bookings.length === 0);
  }

  async function saveProfile(payload: { firstName: string; lastName: string; username: string; timezone: string }) {
    setBusy(true);
    try {
      const response = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Profile could not be saved.");
      setCreator(result.user);
      setScreen("website");
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "Profile could not be saved." });
    } finally { setBusy(false); }
  }

  async function bookingAction(action: "accept" | "decline" | "cancel" | "cancel-all", bookingId: string, reason?: string, message?: string) {
    if (preview) {
      setBookings((current) => action === "cancel-all" ? current.map((booking) => ["PENDING", "ACCEPTED"].includes(booking.status) ? { ...booking, status: "CANCELLED" } : booking) : current.map((booking) => booking.id === bookingId ? { ...booking, status: action === "accept" ? "ACCEPTED" : action === "decline" ? "DECLINED" : "CANCELLED" } : booking));
      setNotice({ tone: "info", text: action === "decline" ? "Request declined. Refund is not marked complete without payment-provider confirmation. Preview only." : "Preview only. This did not change a real booking or process a payment." });
      return;
    }
    const response = await fetch("/api/bookings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, bookingId: bookingId || undefined, reason, message }) });
    const result = await response.json();
    if (!response.ok) { setNotice({ tone: "error", text: result.error ?? "The booking could not be updated." }); return; }
    await loadBookings();
    setNotice({ tone: "success", text: result.message ?? (result.refundRequiresProvider ? "Booking updated. A refund was not issued because no payment provider is configured." : "Booking updated.") });
  }

  async function saveAvailability(data: AvailabilityData) {
    const response = await fetch("/api/availability", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Availability could not be saved.");
    setSetupNeeded(false);
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    setCreator(null);
    setBookings([]);
    setScreen("landing");
  }

  async function joinCall(booking: Booking) {
    setLobby(booking);
    setCallNotice(null);
    if (!preview) {
      const response = await fetch("/api/calls/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId: booking.id }) });
      const result = await response.json();
      if (!response.ok) setNotice({ tone: "info", text: result.error ?? "A calling provider is required for a real call." });
    }
    try {
      const stream = await navigator.mediaDevices?.getUserMedia({ video: booking.callType === "VIDEO", audio: true });
      const video = document.getElementById("lobby-video") as HTMLVideoElement | null;
      if (video && stream) video.srcObject = stream;
    } catch {
      setNotice({ tone: "info", text: "Camera and microphone access is needed for the lobby. No live call was started." });
    }
  }

  const firstName = creator?.firstName ?? "Creator";
  const requestCount = useMemo(() => bookings.filter((booking) => booking.status === "PENDING").length, [bookings]);
  const inApp = ["home", "dashboard", "availability"].includes(screen);

  return (
    <div className="app-shell">
      {screen === "landing" && <Landing onSignup={() => { setNotice(null); setScreen("signup"); }} onLogin={() => { setNotice(null); setScreen("login"); }} />}
      {["signup", "login", "verify", "reset"].includes(screen) && (
        <AuthForms mode={screen as "signup" | "login" | "verify" | "reset"} busy={busy} notice={notice} onNotice={setNotice} onNavigate={(next) => { setNotice(null); setScreen(next === "landing" ? "landing" : next); }} onAuthenticated={(user, next) => { setCreator(user as Creator); setScreen(next); if (next === "dashboard") void loadBookings(); }} />
      )}
      {screen === "profile" && <ProfileSetup busy={busy} notice={notice} onNotice={setNotice} onSave={saveProfile} />}
      {screen === "website" && <WebsiteSetup username={creator?.username ?? "aanya"} preview={preview} onDone={() => { setScreen("dashboard"); setSetupNeeded(bookings.length === 0); }} />}
      {inApp && (
        <div className="dashboard">
          <aside className={"sidebar " + (mobileNav ? "sidebar-open" : "")}>
            <button className="mobile-close" aria-label="Close navigation" onClick={() => setMobileNav(false)}><X size={18} /></button>
            <a className="sidebar-brand" href="#" onClick={(event) => { event.preventDefault(); setScreen("home"); }}><span className="brand-mark" />Creators.app</a>
            <span className="rail-label">YOUR WEBSITE</span>
            <button className="website-link" onClick={() => setScreen("website")}><span className="avatar avatar-dark">{(creator?.firstName ?? "A").slice(0, 1)}{(creator?.lastName ?? "K").slice(0, 1)}</span><span>creators.app/{creator?.username ?? "yourname"}</span><ArrowUpRight size={16} /></button>
            <span className="rail-label">OVERVIEW</span>
            <nav className="rail-nav" aria-label="Main navigation">
              <button className={screen === "home" ? "active" : ""} onClick={() => setScreen("home")}><Home size={17} /><span>Home</span></button>
              <button className={screen === "dashboard" || screen === "availability" ? "active" : ""} onClick={() => setScreen("dashboard")}><CalendarDays size={17} /><span>Bookings</span>{requestCount > 0 && <b>{requestCount}</b>}</button>
              <button onClick={() => setNotice({ tone: "info", text: "Messages are not connected to a messaging provider yet." })}><MessageCircle size={17} /><span>Messages</span></button>
              <button onClick={() => setNotice({ tone: "info", text: "Analytics will appear as bookings are recorded." })}><BarChart3 size={17} /><span>Analytics</span></button>
            </nav>
            <span className="rail-label">MAIN</span>
            <nav className="rail-nav" aria-label="Creator tools">
              <button onClick={() => setNotice({ tone: "info", text: "Brand calls need a connected scheduling provider." })}><Briefcase size={17} /><span>Brands &amp; Work</span><b>3</b></button>
              <button onClick={() => setNotice({ tone: "info", text: "Automation is not configured." })}><Zap size={17} /><span>DM Automation</span></button>
              <button onClick={() => setNotice({ tone: "info", text: "Scheduling posts is not part of bookings setup." })}><ImageIcon size={17} /><span>Scheduling Posts</span></button>
            </nav>
            <span className="rail-label">MORE</span>
            <nav className="rail-nav">
              <button onClick={() => setNotice({ tone: "info", text: "Wallet and payouts require a payment provider." })}><Wallet size={17} /><span>Wallet &amp; Earnings</span></button>
              <button onClick={() => setNotice({ tone: "info", text: "Creator learning is not available in this assignment." })}><BookOpen size={17} /><span>Learn &amp; Earn</span></button>
            </nav>
            <button className="user-pill" onClick={() => void signOut()}><span className="avatar avatar-dark">{firstName.slice(0, 1).toUpperCase()}</span><span>{creator ? [creator.firstName, creator.lastName].filter(Boolean).join(" ") || "Creator" : "Preview creator"}<small>{creator?.email ?? "preview data"}</small></span><LogOut size={16} /></button>
          </aside>
          <main className="dashboard-main">
            <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav((open) => !open)}><Menu size={20} /></button>
            {screen === "home" && <section><header className="page-heading"><div><h1>{greetingFor(firstName)}</h1><p>Here&apos;s what&apos;s happening with your page today.</p></div></header><div className="home-grid"><div className="skel" /><div className="skel" /><div className="skel" /><div className="skel" /></div><div className="home-panels"><div className="skel wide" /><div className="skel wide" /></div></section>}
            {screen === "availability" ? (
              <AvailabilityEditor preview={preview} bookings={bookings} username={creator?.username} onBack={() => setScreen("dashboard")} onSave={async (data) => {
                try { await saveAvailability(data); setNotice({ tone: "success", text: "Availability saved · Your booked calls stay as they are" }); }
                catch (error) { setNotice({ tone: "error", text: error instanceof Error ? error.message : "Availability could not be saved." }); throw error; }
              }} onNotice={setNotice} />
            ) : screen === "dashboard" ? (
              <BookingDashboard creator={creator} bookings={bookings} preview={preview} setupNeeded={setupNeeded && !preview ? true : preview && bookings.length === 0} onOpenAvailability={() => setScreen("availability")} onAction={bookingAction} onNotice={setNotice} onJoin={joinCall} />
            ) : null}
          </main>
          {notice && <div role="status" className={"toast toast-" + notice.tone}>{notice.text}<button onClick={() => setNotice(null)} aria-label="Dismiss">×</button></div>}
          {preview && <div className="preview-badge">Preview data · no real account or bookings</div>}
          {callNotice && upcomingSoon && (
            <aside className={"call-toast " + (callNotice === "live" ? "live" : "")} role="status">
              <header><span>{callNotice === "live" ? "LIVE NOW" : "STARTS IN 10 MIN"}</span><button aria-label="Dismiss notification" onClick={() => setCallNotice(null)}>×</button></header>
              <strong>{callNotice === "live" ? upcomingSoon.fanName.split(" ")[0] + " is waiting — your call has started" : "Your call with " + upcomingSoon.fanName.split(" ")[0] + " is coming up"}</strong>
              <p>{upcomingSoon.fanName} · {upcomingSoon.callType === "VIDEO" ? "Video" : "Voice"} · {upcomingSoon.durationMin} min</p>
              <div className="row">
                {callNotice === "soon" && <button className="button-outline" onClick={() => { setSnoozed(true); setCallNotice(null); window.setTimeout(() => setSnoozed(false), 5 * 60_000); }}>Remind me in 5 min</button>}
                {callNotice === "live" && <button className="button-outline" onClick={() => setCallNotice(null)}>Dismiss</button>}
                <button className={"button-dark " + (callNotice === "live" ? "join-now" : "")} onClick={() => void joinCall(upcomingSoon)}>{callNotice === "live" ? "Join now" : "Open lobby"}</button>
              </div>
            </aside>
          )}
        </div>
      )}
      {lobby && <div className="modal-backdrop"><section className="lobby" role="dialog" aria-labelledby="lobby-title"><h2 id="lobby-title">Lobby · {lobby.fanName}</h2><p>Check your camera and microphone before the call. A real call starts only when a calling provider is configured.</p><video id="lobby-video" autoPlay muted playsInline /><div className="dialog-actions"><button className="button-outline" onClick={() => setLobby(null)}>Leave lobby</button></div></section></div>}
    </div>
  );
}

function Landing({ onSignup, onLogin }: { onSignup: () => void; onLogin: () => void }) {
  return (
    <main className="landing">
      <header className="landing-nav">
        <a className="landing-brand" href="#"><span className="brand-mark" />Creators.app</a>
        <nav aria-label="Public navigation"><a href="#nav1">Nav 1</a><a href="#nav2">Nav 2</a><a href="#nav3">Nav 3</a><a href="#nav4">Nav 4</a></nav>
        <div className="nav-actions"><button className="button-quiet" onClick={onLogin}>Sign In</button><button className="button-dark" onClick={onSignup}>Join as a Creator</button></div>
      </header>
      <section className="landing-hero">
        <span className="eyebrow">PLACEHOLDER EYEBROW TEXT</span>
        <h1>Lo-Fi Dummy Headline Goes Here</h1>
        <p>Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.</p>
        <div className="hero-actions"><button className="button-dark" onClick={onSignup}>Get Started</button><button className="button-outline">Learn More</button></div>
        <div className="hero-media" aria-label="Image placeholder">IMAGE PLACEHOLDER</div>
      </section>
    </main>
  );
}
