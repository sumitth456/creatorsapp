"use client";

import { useMemo, useState } from "react";
import { CalendarDays, MoreHorizontal, Phone, Video } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { callPhase, formatSlot, minutesUntil, respondByLabel } from "@/lib/booking-utils";

export type Creator = {
  id: string;
  email?: string | null;
  timezone?: string;
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
  avatarUrl?: string | null;
  bookingsReadyAt?: string | Date | null;
};
export type Booking = {
  id: string;
  fanName: string;
  source?: "FAN" | "BRAND";
  fanEmail?: string | null;
  fanHandle?: string | null;
  callType: "VIDEO" | "VOICE";
  durationMin: number;
  startsAt: string;
  priceInPaise: number;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED" | "COMPLETED" | "EXPIRED";
  paymentStatus?: "UNPAID" | "AUTHORIZED" | "PAID" | "REFUND_PENDING" | "REFUNDED";
  message?: string | null;
  createdAt?: string;
};

const reasons = ["I'm not available then", "Not something I offer", "Fully booked this week", "Other"];

export default function BookingDashboard({ creator, bookings, preview, setupNeeded, onOpenAvailability, onAction, onNotice, onJoin }: {
  creator: Creator | null;
  bookings: Booking[];
  preview: boolean;
  setupNeeded: boolean;
  onOpenAvailability: () => void;
  onAction: (action: "accept" | "decline" | "cancel" | "cancel-all", bookingId: string, reason?: string, message?: string) => Promise<void>;
  onNotice: (notice: { tone: "success" | "error" | "info"; text: string } | null) => void;
  onJoin: (booking: Booking) => void;
}) {
  const [tab, setTab] = useState<"FANS" | "BRANDS">("FANS");
  const [selected, setSelected] = useState<Booking | null>(null);
  const [dialog, setDialog] = useState<"decline" | "cancel" | "cancel-all" | null>(null);
  const [reason, setReason] = useState(reasons[0]);
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState(false);
  const timezone = creator?.timezone ?? "Asia/Kolkata";
  const activeBookings = bookings.filter((booking) => (booking.source ?? "FAN") === (tab === "FANS" ? "FAN" : "BRAND"));
  const requests = activeBookings.filter((booking) => booking.status === "PENDING");
  const upcoming = activeBookings.filter((booking) => booking.status === "ACCEPTED").sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const past = bookings.filter((booking) => ["DECLINED", "CANCELLED", "COMPLETED", "EXPIRED"].includes(booking.status));
  const next = upcoming.find((booking) => Date.parse(booking.startsAt) + booking.durationMin * 60_000 > Date.now()) ?? upcoming[0];
  const nextPhase = next ? callPhase(next.startsAt, next.durationMin) : null;
  const videoCount = bookings.filter((booking) => booking.callType === "VIDEO").length;
  const voiceCount = bookings.filter((booking) => booking.callType === "VOICE").length;
  const sameSlotCount = (booking: Booking) => requests.filter((item) => item.startsAt === booking.startsAt && item.id !== booking.id).length;

  const stats = useMemo(() => preview ? [
    ["Total live streams", "1,000"], ["Total video calls", "1,000"], ["Total audio calls", "1,000"], ["Total bookings", "1,000"]
  ] : [
    ["Total live streams", "0"], ["Total video calls", String(videoCount)], ["Total audio calls", String(voiceCount)], ["Total bookings", String(bookings.length)]
  ], [bookings, preview, videoCount, voiceCount]);

  if (history) {
    return (
      <>
        <header className="page-heading"><div><button className="back-link" onClick={() => setHistory(false)}>← Bookings</button><h1>Past calls</h1><p>Booking history for completed, declined, and cancelled calls.</p></div></header>
        <table className="history-table"><thead><tr><th>Fan</th><th>When</th><th>Status</th><th>Amount</th></tr></thead><tbody>
          {past.length ? past.map((booking) => <tr key={booking.id}><td>{booking.fanName}</td><td>{formatSlot(booking.startsAt, booking.durationMin, timezone)}</td><td>{booking.status}{booking.paymentStatus === "REFUNDED" ? " · Refunded" : booking.status === "DECLINED" ? " · Refund not confirmed" : ""}</td><td>{formatCurrency(booking.priceInPaise)}</td></tr>) : <tr><td colSpan={4}>No past calls yet.</td></tr>}
        </tbody></table>
      </>
    );
  }

  if (setupNeeded) {
    return (
      <section className="first-time">
        <header className="page-heading"><div><h1>Bookings</h1><p>Get booked for 1:1 calls by fans and brands.</p></div></header>
        <div className="setup-hero">
          <div>
            <span className="eyebrow">BOOKINGS · 1:1 CALLS</span>
            <h1>Get paid for your time,<br />and let brands come to you</h1>
            <p>Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p>
            <button className="button-white" onClick={onOpenAvailability}>Set up bookings ↗</button>
            <small>Takes about 3 minutes. Nothing goes live until you share your link.</small>
          </div>
          <div className="hero-request" aria-hidden="true"><strong>Priya Sharma</strong><span>Video · 30 min · Thu 4:00 PM · ₹1,500</span><div><button className="button-outline">Decline</button><button className="button-dark">Accept</button></div></div>
        </div>
        <div className="setup-steps">
          <header><span>GET STARTED · 2 STEPS + 2 OPTIONAL</span><span>0 of 2 done</span></header>
          <div>
            <article><b>1</b><h2>Set your hours & prices</h2><p>Pick when people can book you and what each call costs — all on one page.</p><button className="button-dark" onClick={onOpenAvailability}>Set hours & prices</button></article>
            <article><b>2</b><h2>Let AI take brand calls <small>Optional</small></h2><p>Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p></article>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <header className="page-heading booking-heading">
        <div><h1>Bookings</h1><p>Manage 1:1 call requests from fans and brands, and your upcoming calls.</p></div>
        <button className="button-outline" onClick={onOpenAvailability}><CalendarDays size={16} /> Manage availability & Pricing</button>
      </header>
      <div className="stats-grid">{stats.map(([label, value]) => <article className="stat-card" key={label}><span>{label}</span><strong>{value}</strong><small>{preview ? "↗ +12 from last week" : "Based on your bookings"}</small></article>)}</div>
      <div className="booking-layout">
        <section className="request-list">
          <div className="booking-tabs">
            <div className="segmented"><button className={tab === "BRANDS" ? "selected" : ""} onClick={() => setTab("BRANDS")}>Brands</button><button className={tab === "FANS" ? "selected" : ""} onClick={() => setTab("FANS")}>Fans</button></div>
            <button className="text-link" onClick={() => setHistory(true)}>Past calls ›</button>
          </div>
          <div className="section-label">NEEDS YOUR RESPONSE <span>{requests.length}</span><small>Unanswered requests expire after 48h, or 2h before the call.</small></div>
          {requests.length ? requests.map((booking) => (
            <article className="request-card" key={booking.id}>
              <div className="request-summary">
                <span className="avatar">{booking.fanName.slice(0, 1).toUpperCase()}</span>
                <div>
                  <strong>{booking.fanName} · {booking.callType === "VIDEO" ? "Video" : "Voice"} · {booking.durationMin} min</strong>
                  <small>{booking.fanHandle ?? booking.fanEmail ?? "Fan"} · {booking.message ?? "New booking"}</small>
                </div>
                <div className="price">{formatCurrency(booking.priceInPaise)}<small>{respondByLabel(booking.createdAt ?? new Date().toISOString(), booking.startsAt)}</small></div>
              </div>
              <p className="booking-date"><CalendarDays size={15} />{formatSlot(booking.startsAt, booking.durationMin, timezone)}</p>
              {sameSlotCount(booking) > 0 && <p className="slot-note">{sameSlotCount(booking)} other request for this time · the first one you accept gets the slot</p>}
              {booking.message && <p className="fan-note">&quot;{booking.message}&quot;</p>}
              <div className="request-actions">
                <button className="text-link" onClick={() => setSelected(booking)}>View details ›</button>
                <div>
                  <button className="button-outline" onClick={() => { setSelected(booking); setDialog("decline"); }}>Decline</button>
                  <button className="button-dark" onClick={() => void onAction("accept", booking.id)}>Accept</button>
                </div>
              </div>
            </article>
          )) : <div className="empty-state"><strong>You’re all caught up.</strong><span>New booking requests will appear here.</span></div>}
          <div className="section-label upcoming-label">UPCOMING <span>{upcoming.length}</span></div>
          <div className="upcoming-list">{upcoming.map((booking) => {
            const phase = callPhase(booking.startsAt, booking.durationMin);
            const start = new Date(booking.startsAt);
            return (
              <article className="upcoming-row" key={booking.id}>
                <span className={"date-tile " + (phase === "upcoming" ? "light" : "")}><small>{new Intl.DateTimeFormat("en", { weekday: "short", timeZone: timezone }).format(start)}</small><strong>{new Intl.DateTimeFormat("en", { day: "numeric", timeZone: timezone }).format(start)}</strong></span>
                <span className="avatar">{booking.fanName.slice(0, 1)}</span>
                <div>
                  <strong>{booking.fanName}</strong>
                  <small>{booking.callType === "VIDEO" ? <Video size={13} /> : <Phone size={13} />} {formatSlot(booking.startsAt, booking.durationMin, timezone)} · {formatCurrency(booking.priceInPaise)}</small>
                </div>
                {phase === "soon" && <span className="soon-pill">Starts in {Math.max(1, minutesUntil(booking.startsAt))} min</span>}
                {phase === "live" && <span className="live-pill">Live</span>}
                {phase === "soon" || phase === "live" ? <button className={"button-dark " + (phase === "live" ? "join-now" : "")} onClick={() => onJoin(booking)}>{phase === "live" ? "Join now" : "Join"}</button> : <button className="button-outline" onClick={() => setSelected(booking)}>Details</button>}
                <button className="icon-button" aria-label={"More options for " + booking.fanName} onClick={() => { setSelected(booking); setDialog("cancel"); }}><MoreHorizontal size={18} /></button>
              </article>
            );
          })}</div>
          {upcoming.length > 0 && <div className="cancel-all-wrap"><button className="button-danger" onClick={() => setDialog("cancel-all")}>Cancel all upcoming calls</button></div>}
        </section>
        <aside className="booking-aside">
          {next && <section className="next-call">
            <div className="next-meta"><span>{nextPhase === "live" ? "Live now" : "Next call"}</span><span>{nextPhase === "live" ? "Started" : "in " + Math.max(1, minutesUntil(next.startsAt)) + " min"}</span></div>
            <strong>{next.fanName}</strong>
            <p>{nextPhase === "live" ? next.fanName.split(" ")[0] + " is waiting for you." : "You can join 10 minutes before the call."}</p>
            <button className={"button-white button-wide " + (nextPhase === "live" ? "join-now" : "")} onClick={() => onJoin(next)}>{nextPhase === "live" ? "Join now" : "Join call"}</button>
          </section>}
          <section className="panel"><h2>Your booking link</h2><p>One link for everyone — bio, stories, emails, media kit.</p><div className="share-link">creators.app/{creator?.username ?? "yourname"}<button onClick={() => { void navigator.clipboard?.writeText(window.location.origin + "/" + (creator?.username ?? "yourname")); onNotice({ tone: "success", text: "Booking link copied." }); }}>Copy</button></div></section>
        </aside>
      </div>
      {selected && <div className="drawer-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
        <section className="drawer" role="dialog" aria-modal="true" aria-labelledby="booking-title">
          <button className="drawer-close" aria-label="Close details" onClick={() => setSelected(null)}>×</button>
          <span className="avatar">{selected.fanName.slice(0, 1)}</span>
          <h2 id="booking-title">{selected.fanName}</h2>
          <p>{selected.fanHandle ?? selected.fanEmail} · {selected.source === "BRAND" ? "Brand" : "Fan"}</p>
          <div className="detail-block"><small>Call</small><strong>{selected.callType === "VIDEO" ? "Video call" : "Voice call"} · {selected.durationMin} min</strong></div>
          <div className="detail-block"><small>When</small><strong>{formatSlot(selected.startsAt, selected.durationMin, timezone)}</strong>{sameSlotCount(selected) > 0 && <p>{sameSlotCount(selected)} other request for this time — the first one you accept gets the slot</p>}</div>
          <div className="detail-block"><small>Payment</small><strong>{selected.paymentStatus === "PAID" ? formatCurrency(selected.priceInPaise) + " paid" : "Payment provider not connected"}</strong><p>{selected.paymentStatus === "PAID" ? "Held until you accept. A refund is issued only after the payment provider confirms it." : "Do not treat this booking as paid or refunded until a payment provider is configured."}</p></div>
          {selected.message && <div className="detail-block"><small>Message from {selected.fanName.split(" ")[0]}</small><p>“{selected.message}”</p></div>}
          {selected.status === "PENDING" && <div className="drawer-actions"><button className="button-outline" onClick={() => setDialog("decline")}>Decline</button><button className="button-dark" onClick={() => void onAction("accept", selected.id).then(() => setSelected(null))}>Accept</button></div>}
        </section>
      </div>}
      {dialog && (selected || dialog === "cancel-all") && <div className="modal-backdrop" role="presentation">
        <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
          <button className="drawer-close" aria-label="Close dialog" onClick={() => setDialog(null)}>×</button>
          <h2 id="confirm-title">{dialog === "decline" ? "Decline " + selected?.fanName.split(" ")[0] + "’s request?" : dialog === "cancel-all" ? "Cancel all upcoming calls?" : "Cancel this booking?"}</h2>
          {selected && dialog !== "cancel-all" && <p>{formatSlot(selected.startsAt, selected.durationMin, timezone)} · {selected.callType === "VIDEO" ? "Video" : "Voice"} · {selected.durationMin} min · {formatCurrency(selected.priceInPaise)}</p>}
          {dialog === "decline" && <>
            <p>Reason</p>
            <div className="reason-pills">{reasons.map((item) => <button type="button" key={item} className={reason === item ? "active" : ""} onClick={() => setReason(item)}>{item}</button>)}</div>
            <label>Message for {selected?.fanName.split(" ")[0]} (optional)<textarea maxLength={300} value={message} onChange={(event) => setMessage(event.target.value)} placeholder={"e.g. “So sorry " + selected?.fanName.split(" ")[0] + ", I’m travelling that day.”"} /></label>
            <p>{selected?.fanName.split(" ")[0]} gets a refund only after the payment provider confirms it. The slot opens up for others.</p>
          </>}
          {dialog !== "decline" && <p>Cancelling does not mark a payment as refunded unless the payment provider confirms a successful refund.</p>}
          <div className="drawer-actions">
            <button className="button-outline" onClick={() => setDialog(null)}>Cancel</button>
            <button className="button-danger" onClick={async () => {
              if (dialog === "cancel-all") await onAction("cancel-all", "");
              else if (selected) await onAction(dialog, selected.id, reason, message);
              setDialog(null); setSelected(null);
            }}>{dialog === "decline" ? "Decline request" : dialog === "cancel-all" ? "Cancel all upcoming calls" : "Cancel booking"}</button>
          </div>
        </section>
      </div>}
    </>
  );
}
