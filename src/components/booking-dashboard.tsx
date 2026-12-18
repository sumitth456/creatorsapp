"use client";

import { useState } from "react";
import { CalendarDays, MoreHorizontal, Video, Phone } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export type Creator = { id: string; email: string; timezone?: string; firstName?: string | null; lastName?: string | null; username?: string | null };
export type Booking = {
  id: string;
  fanName: string;
  source?: "FAN" | "BRAND";
  fanEmail?: string | null;
  callType: "VIDEO" | "VOICE";
  durationMin: number;
  startsAt: string;
  priceInPaise: number;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED" | "COMPLETED" | "EXPIRED";
  message?: string | null;
};

export default function BookingDashboard({ creator, bookings, preview, onOpenAvailability, onAction, onNotice }: {
  creator: Creator | null;
  bookings: Booking[];
  preview: boolean;
  onOpenAvailability: () => void;
  onAction: (action: "accept" | "decline" | "cancel", bookingId: string, reason?: string, message?: string) => Promise<void>;
  onNotice: (notice: { tone: "success" | "error" | "info"; text: string } | null) => void;
}) {
  const [tab, setTab] = useState<"FANS" | "BRANDS">("FANS");
  const [selected, setSelected] = useState<Booking | null>(null);
  const [dialog, setDialog] = useState<"decline" | "cancel" | null>(null);
  const activeBookings = bookings.filter((booking) => (booking.source ?? "FAN") === (tab === "FANS" ? "FAN" : "BRAND"));
  const requests = activeBookings.filter((booking) => booking.status === "PENDING");
  const upcoming = activeBookings.filter((booking) => booking.status === "ACCEPTED").sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const number = (term: string) => bookings.filter((booking) => booking.callType === term).length;

  return (
    <>
      {!bookings.length && !preview ? (
        <section className="first-time">
          <div className="setup-hero">
            <div><span className="eyebrow">BOOKINGS · 1:1 CALLS</span><h1>Get paid for your time,<br />and let brands come to you</h1><p>Fans book paid video or voice calls with you. You set your hours and prices, then approve every request.</p><button className="button-white" onClick={onOpenAvailability}>Set up bookings <CalendarDays size={16} /></button><small>Takes about 3 minutes. Nothing goes live until you share your link.</small></div>
            <div className="hero-request" aria-hidden="true"><strong>Priya Sharma</strong><span>Video · 30 min · Thu 4:00 PM</span><div>Decline　 Accept</div></div>
          </div>
          <div className="setup-steps"><span className="eyebrow">GET STARTED · TWO STEPS</span><div><article><b>01</b><h2>Set your hours and prices</h2><p>Pick when people can book you and what each call costs.</p><button className="button-dark" onClick={onOpenAvailability}>Set hours &amp; prices</button></article><article><b>02</b><h2>Let AI take brand calls <small>Optional</small></h2><p>Brand-call AI needs a separately configured service.</p></article></div></div>
        </section>
      ) : (
        <>
          <header className="page-heading booking-heading"><div><h1>Bookings</h1><p>Manage 1:1 call requests from fans and brands, and your upcoming calls.</p></div><button className="button-outline" onClick={onOpenAvailability}><CalendarDays size={16} /> Manage availability &amp; Pricing</button></header>
          <div className="stats-grid">
            {[["Total live streams", "0"], ["Total video calls", String(number("VIDEO"))], ["Total audio calls", String(number("VOICE"))], ["Total bookings", String(bookings.length)]].map(([label, value]) => <article className="stat-card" key={label}><span>{label}</span><strong>{preview ? "1,000" : value}</strong><small>{preview ? "↗ +12 from last week" : "Based on your bookings"}</small></article>)}
          </div>
          <div className="booking-layout">
            <section className="request-list">
              <div className="booking-tabs"><div className="segmented"><button className={tab === "BRANDS" ? "selected" : ""} onClick={() => setTab("BRANDS")}>Brands</button><button className={tab === "FANS" ? "selected" : ""} onClick={() => setTab("FANS")}>Fans</button></div><button className="text-link" onClick={() => onNotice({ tone: "info", text: "Past calls are shown below when completed or cancelled records exist." })}>Past calls ›</button></div>
              <div className="section-label">NEEDS YOUR RESPONSE <span>{requests.length}</span><small>Unanswered requests expire after 48h, or two hours before the call.</small></div>
              {requests.length ? requests.map((booking) => <article className="request-card" key={booking.id}>
                <div className="request-summary"><span className="avatar">{booking.fanName.slice(0, 1).toUpperCase()}</span><div><strong>{booking.fanName}</strong><small>{booking.fanEmail ?? "Fan"} · {booking.message ?? "New booking"}</small></div><div className="price">{formatCurrency(booking.priceInPaise)}<small>{booking.callType === "VIDEO" ? "Video" : "Voice"} · {booking.durationMin} min</small></div></div>
                <p className="booking-date"><CalendarDays size={15} />{new Intl.DateTimeFormat("en-IN", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: creator?.timezone ?? "Asia/Kolkata" }).format(new Date(booking.startsAt))}</p>
                <div className="request-actions"><button className="text-link" onClick={() => setSelected(booking)}>View details ›</button><div><button className="button-outline" onClick={() => { setSelected(booking); setDialog("decline"); }}>Decline</button><button className="button-dark" onClick={() => void onAction("accept", booking.id)}>Accept</button></div></div>
              </article>) : <div className="empty-state"><strong>You’re all caught up.</strong><span>New booking requests will appear here.</span></div>}
              <div className="section-label upcoming-label">UPCOMING <span>{upcoming.length}</span></div>
              <div className="upcoming-list">{upcoming.map((booking) => <article className="upcoming-row" key={booking.id}><span className="date-tile"><small>{new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date(booking.startsAt))}</small><strong>{new Intl.DateTimeFormat("en", { day: "numeric" }).format(new Date(booking.startsAt))}</strong></span><span className="avatar">{booking.fanName.slice(0, 1)}</span><div><strong>{booking.fanName}</strong><small>{booking.callType === "VIDEO" ? <Video size={13} /> : <Phone size={13} />} {booking.durationMin} min · {formatCurrency(booking.priceInPaise)}</small></div><button className="button-outline" onClick={() => setSelected(booking)}>Details</button><button className="icon-button" aria-label={"More options for " + booking.fanName} onClick={() => { setSelected(booking); setDialog("cancel"); }}><MoreHorizontal size={18} /></button></article>)}</div>
            </section>
            <aside className="booking-aside">
              {upcoming[0] && <section className="next-call"><div className="next-meta">Next call <span>{new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", timeZone: creator?.timezone ?? "Asia/Kolkata" }).format(new Date(upcoming[0].startsAt))}</span></div><strong>{upcoming[0].fanName}</strong><p>Check your camera and microphone before the call.</p><button className="button-white button-wide" onClick={() => onNotice({ tone: "info", text: "Video calling is not configured. No call was started." })}>Join call</button></section>}
              <section className="panel"><h2>Your booking link</h2><p>Share one link in your bio, stories, emails, or media kit.</p><div className="share-link">creators.app/{creator?.username ?? "yourname"}<button onClick={() => { void navigator.clipboard?.writeText(window.location.origin + "/" + (creator?.username ?? "yourname")); onNotice({ tone: "success", text: "Booking link copied." }); }}>Copy</button></div></section>
            </aside>
          </div>
        </>
      )}
      {selected && <div className="drawer-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="drawer" role="dialog" aria-modal="true" aria-labelledby="booking-title"><button className="drawer-close" aria-label="Close details" onClick={() => setSelected(null)}>×</button><span className="eyebrow">BOOKING DETAILS</span><h2 id="booking-title">{selected.fanName}</h2><p>{selected.fanEmail}</p><dl><dt>Call type</dt><dd>{selected.callType} · {selected.durationMin} min</dd><dt>Date and time</dt><dd>{new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeStyle: "short", timeZone: creator?.timezone ?? "Asia/Kolkata" }).format(new Date(selected.startsAt))}</dd><dt>Booking price</dt><dd>{formatCurrency(selected.priceInPaise)}</dd><dt>Status</dt><dd>{selected.status}</dd></dl>{selected.status === "PENDING" && <div className="drawer-actions"><button className="button-outline" onClick={() => setDialog("decline")}>Decline</button><button className="button-dark" onClick={() => void onAction("accept", selected.id).then(() => setSelected(null))}>Accept request</button></div>}</section></div>}
      {dialog && selected && <div className="modal-backdrop" role="presentation"><section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title"><button className="drawer-close" aria-label="Close dialog" onClick={() => setDialog(null)}>×</button><h2 id="confirm-title">{dialog === "decline" ? "Decline " + selected.fanName + "’s request?" : "Cancel this booking?"}</h2><p>{dialog === "decline" ? "The booking status will be updated. Payment refunds and email notifications require configured services." : "Cancelling an accepted paid call does not process a refund."}</p>{dialog === "decline" && <label>Reason<textarea id="decline-reason" maxLength={500} placeholder="Share a short reason" /></label>}<div className="drawer-actions"><button className="button-outline" onClick={() => setDialog(null)}>Keep booking</button><button className="button-danger" onClick={async () => { await onAction(dialog, selected.id, (document.querySelector("#decline-reason") as HTMLTextAreaElement | null)?.value, undefined); setDialog(null); setSelected(null); }}>Confirm</button></div></section></div>}
    </>
  );
}
