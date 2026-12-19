"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import type { Booking } from "@/components/booking-dashboard";

export type Slot = { startMinute: number; endMinute: number };
export type DayAvailability = { weekday: number; slots: Slot[] };
export type AvailabilityData = { timezone: string; days: DayAvailability[] };
type Unavailable = { id: string; date: string; label?: string | null };
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const timeOptions = Array.from({ length: 48 }, (_, index) => index * 30);
const initialAvailability: AvailabilityData = {
  timezone: "Asia/Kolkata",
  days: [
    { weekday: 0, slots: [] },
    { weekday: 1, slots: [{ startMinute: 600, endMinute: 780 }, { startMinute: 900, endMinute: 1080 }] },
    { weekday: 2, slots: [{ startMinute: 600, endMinute: 780 }, { startMinute: 840, endMinute: 1080 }] },
    { weekday: 3, slots: [{ startMinute: 600, endMinute: 1080 }] },
    { weekday: 4, slots: [{ startMinute: 660, endMinute: 780 }, { startMinute: 840, endMinute: 1080 }] },
    { weekday: 5, slots: [{ startMinute: 600, endMinute: 960 }] },
    { weekday: 6, slots: [{ startMinute: 660, endMinute: 840 }] }
  ]
};

function clock(minute: number) {
  const hour = Math.floor(minute / 60);
  return (hour % 12 || 12) + ":" + String(minute % 60).padStart(2, "0") + (hour >= 12 ? " PM" : " AM");
}

export default function AvailabilityEditor({ preview, bookings, username, onBack, onSave, onNotice }: {
  preview: boolean;
  bookings: Booking[];
  username?: string | null;
  onBack: () => void;
  onSave: (data: AvailabilityData) => Promise<void>;
  onNotice: (notice: { tone: "success" | "error" | "info"; text: string } | null) => void;
}) {
  const [data, setData] = useState<AvailabilityData>(initialAvailability);
  const [saved, setSaved] = useState<AvailabilityData>(initialAvailability);
  const [unavailable, setUnavailable] = useState<Unavailable[]>([]);
  const [loading, setLoading] = useState(!preview);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"Availability" | "Pricing">("Availability");
  const [prices, setPrices] = useState({ video: "1500", voice: "800" });
  const [savedPrices, setSavedPrices] = useState({ video: "1500", voice: "800" });
  const [rules, setRules] = useState({ breakMinutes: 15, minimumNoticeHours: 24, maximumAdvanceDays: 30 });
  const [savedRules, setSavedRules] = useState({ breakMinutes: 15, minimumNoticeHours: 24, maximumAdvanceDays: 30 });
  const [showExitConfirmation, setShowExitConfirmation] = useState(false);
  const [pendingTab, setPendingTab] = useState<"Availability" | "Pricing" | null>(null);
  const [copyDay, setCopyDay] = useState<number | null>(null);
  const [copyTargets, setCopyTargets] = useState<number[]>([]);
  const [calendar, setCalendar] = useState({ year: 2026, month: 9 });
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [rangeAnchor, setRangeAnchor] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [savedNudge, setSavedNudge] = useState(false);
  const dirty = JSON.stringify(data) !== JSON.stringify(saved);
  const priceDirty = prices.video !== savedPrices.video || prices.voice !== savedPrices.voice;
  const rulesDirty = JSON.stringify(rules) !== JSON.stringify(savedRules);

  useEffect(() => {
    if (preview) { setUnavailable([{ id: "preview", date: "2026-10-15", label: "Travelling" }]); setLoading(false); return; }
    void Promise.all([fetch("/api/availability"), fetch("/api/availability/unavailable-days"), fetch("/api/pricing"), fetch("/api/booking-settings")]).then(async ([hoursResponse, unavailableResponse, priceResponse, rulesResponse]) => {
      if (hoursResponse.ok) {
        const result = await hoursResponse.json();
        if (result.availability) { setData(result.availability); setSaved(result.availability); }
      }
      if (unavailableResponse.ok) { const result = await unavailableResponse.json(); setUnavailable(result.days); }
      if (priceResponse.ok) {
        const result = await priceResponse.json();
        if (result.pricing) {
          const loaded = { video: String(result.pricing.videoPriceInPaise / 100), voice: String(result.pricing.voicePriceInPaise / 100) };
          setPrices(loaded); setSavedPrices(loaded);
        }
      }
      if (rulesResponse.ok) { const result = await rulesResponse.json(); setRules(result.settings); setSavedRules(result.settings); }
    }).catch(() => onNotice({ tone: "error", text: "Availability could not be loaded." })).finally(() => setLoading(false));
  }, [preview, onNotice]);

  function updateDay(weekday: number, update: (day: DayAvailability) => DayAvailability) {
    setData((current) => ({ ...current, days: current.days.map((day) => day.weekday === weekday ? update(day) : day) }));
  }

  async function save() {
    setSaving(true);
    try {
      if (tab === "Availability" && dirty) {
        if (preview) {
          setSaved(data);
          onNotice({ tone: "info", text: "Preview only. Availability was not saved." });
        } else {
          await onSave(data);
          setSaved(data);
        }
      }
      if (tab === "Availability" && rulesDirty) {
        if (preview) setSavedRules(rules);
        else {
          const response = await fetch("/api/booking-settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rules) });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error ?? "Booking rules could not be saved.");
          setSavedRules(rules);
        }
      }
      if (tab === "Pricing" && priceDirty) {
        if (!/^\d+$/.test(prices.video) || !/^\d+$/.test(prices.voice) || Number(prices.video) < 1 || Number(prices.voice) < 1) throw new Error("Enter whole-number prices greater than zero.");
        if (!preview) {
          const response = await fetch("/api/pricing", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ videoPriceInPaise: Number(prices.video) * 100, voicePriceInPaise: Number(prices.voice) * 100 }) });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error ?? "Prices could not be saved.");
        }
        setSavedPrices(prices);
      }
      setSavedNudge(true);
      onNotice({ tone: "success", text: "Availability saved · Your booked calls stay as they are" });
    } finally { setSaving(false); }
  }

  const conflicts = useMemo(() => bookings.filter((booking) => ["PENDING", "ACCEPTED"].includes(booking.status) && selectedDates.includes(booking.startsAt.slice(0, 10))), [bookings, selectedDates]);

  function toggleDate(date: string) {
    if (!rangeAnchor) {
      setRangeAnchor(date);
      setSelectedDates([date]);
      return;
    }
    const start = rangeAnchor < date ? rangeAnchor : date;
    const end = rangeAnchor < date ? date : rangeAnchor;
    const next: string[] = [];
    const cursor = new Date(start + "T00:00:00");
    const last = new Date(end + "T00:00:00");
    while (cursor <= last) {
      next.push(cursor.toISOString().slice(0, 10));
      cursor.setDate(cursor.getDate() + 1);
    }
    setSelectedDates(next);
    setRangeAnchor(null);
  }

  async function addUnavailable() {
    if (!selectedDates.length) return;
    const label = note.trim() || "Unavailable all day";
    if (preview) {
      setUnavailable((current) => [...current, ...selectedDates.map((date) => ({ id: "preview-" + date, date, label }))]);
      setCalendarOpen(false); setSelectedDates([]); setNote("");
      onNotice({ tone: "success", text: "Preview only. Existing booked calls stay booked." });
      return;
    }
    const response = await fetch("/api/availability/unavailable-days", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dates: selectedDates, label }) });
    const result = await response.json();
    if (!response.ok) { onNotice({ tone: "error", text: result.error ?? "Dates could not be saved." }); return; }
    setUnavailable(result.days); setCalendarOpen(false); setSelectedDates([]); setNote("");
    onNotice({ tone: "success", text: result.message ?? "Unavailable dates saved. Existing booked calls stay booked." });
  }

  async function removeUnavailable(entry: Unavailable) {
    if (preview) { setUnavailable((current) => current.filter((item) => item.id !== entry.id)); return; }
    const response = await fetch("/api/availability/unavailable-days", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: entry.id }) });
    if (!response.ok) { onNotice({ tone: "error", text: "Unavailable date could not be removed." }); return; }
    setUnavailable((current) => current.filter((item) => item.id !== entry.id));
  }

  function changeTab(next: "Availability" | "Pricing") {
    if (next === tab) return;
    if ((tab === "Availability" && (dirty || rulesDirty)) || (tab === "Pricing" && priceDirty)) { setPendingTab(next); return; }
    setTab(next);
  }

  const firstWeekday = new Date(calendar.year, calendar.month, 1).getDay();
  const monthLength = new Date(calendar.year, calendar.month + 1, 0).getDate();
  const monthLabel = new Intl.DateTimeFormat("en", { month: "long" }).format(new Date(calendar.year, calendar.month, 1));
  const mondayFirst = firstWeekday === 0 ? 6 : firstWeekday - 1;

  return (
    <div className="availability-page">
      <header className="page-heading availability-heading">
        <div>
          <button className="back-link" onClick={() => dirty || priceDirty || rulesDirty ? setShowExitConfirmation(true) : onBack()}><ArrowLeft size={15} /> Bookings</button>
          <h1>Availability & pricing</h1>
          <p>Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="heading-actions">
          <label className="timezone-select">◎ <select aria-label="Timezone" value={data.timezone} onChange={(event) => setData((current) => ({ ...current, timezone: event.target.value }))}><option>Asia/Kolkata</option><option>America/Los_Angeles</option><option>America/New_York</option><option>Europe/London</option></select> (IST)</label>
          <button className="button-dark" disabled={saving || (tab === "Availability" ? !dirty && !rulesDirty : !priceDirty)} onClick={() => void save()}>{saving ? "Saving…" : "Save availability"}</button>
        </div>
      </header>
      <div className="tab-pills" role="tablist" aria-label="Availability and pricing">
        <button role="tab" aria-selected={tab === "Availability"} className={tab === "Availability" ? "active" : ""} onClick={() => changeTab("Availability")}>Availability</button>
        <button role="tab" aria-selected={tab === "Pricing"} className={tab === "Pricing" ? "active" : ""} onClick={() => changeTab("Pricing")}>Pricing</button>
      </div>
      <div className="availability-layout">
        <section className="panel weekly-panel">
          <header className="panel-title"><h2>{tab === "Availability" ? "Weekly hours" : "Call prices"}</h2><p>{tab === "Availability" ? "Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on." : "Set the price fans see when they book a call with you."}</p></header>
          {loading ? <div className="empty-state">Loading availability…</div> : tab === "Availability" ? (
            <>
              <div className="week-list">{data.days.slice().sort((a, b) => (a.weekday + 6) % 7 - (b.weekday + 6) % 7).map((day) => <div className={"day-row " + (!day.slots.length ? "day-off" : "")} key={day.weekday}>
                <label className="day-check"><input type="checkbox" checked={day.slots.length > 0} onChange={(event) => updateDay(day.weekday, (current) => ({ ...current, slots: event.target.checked ? [{ startMinute: 600, endMinute: 780 }] : [] }))} /><span /></label><span className="day-name">{days[day.weekday]}</span>
                <div className="slot-list">{day.slots.length ? day.slots.map((slot, index) => <div className="slot" key={index}><select aria-label={days[day.weekday] + " slot " + (index + 1) + " start time"} value={slot.startMinute} onChange={(event) => updateDay(day.weekday, (current) => ({ ...current, slots: current.slots.map((item, slotIndex) => slotIndex === index ? { ...item, startMinute: Number(event.target.value) } : item) }))}>{timeOptions.map((minute) => <option key={minute} value={minute}>{clock(minute)}</option>)}</select><span>–</span><select aria-label={days[day.weekday] + " slot " + (index + 1) + " end time"} value={slot.endMinute} onChange={(event) => updateDay(day.weekday, (current) => ({ ...current, slots: current.slots.map((item, slotIndex) => slotIndex === index ? { ...item, endMinute: Number(event.target.value) } : item) }))}>{timeOptions.filter((minute) => minute > slot.startMinute).map((minute) => <option key={minute} value={minute}>{clock(minute)}</option>)}</select>{day.slots.length > 1 && <button className="icon-button" aria-label={"Remove " + days[day.weekday] + " time slot"} onClick={() => updateDay(day.weekday, (current) => ({ ...current, slots: current.slots.filter((_, slotIndex) => slotIndex !== index) }))}><Trash2 size={14} /></button>}</div>) : <span className="unavailable-label">Unavailable</span>}{day.slots.length > 0 && <button className="icon-button add-slot" aria-label={"Add time slot to " + days[day.weekday]} onClick={() => updateDay(day.weekday, (current) => ({ ...current, slots: [...current.slots, { startMinute: 1140, endMinute: 1260 }] }))}><Plus size={15} /></button>}</div>
                <button className="copy-link" onClick={() => { setCopyDay(day.weekday); setCopyTargets([]); }}>Copy</button>
              </div>)}</div>
              <div className="hint">Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</div>
              {savedNudge && <div className="saved-nudge">Availability saved · Your booked calls stay as they are</div>}
            </>
          ) : (
            <div className="pricing-editor"><label>Video call · 30 min <span>₹ <input aria-label="Video call price" inputMode="numeric" value={prices.video} onChange={(event) => setPrices((current) => ({ ...current, video: event.target.value }))} /></span></label><label>Voice call · 15 min <span>₹ <input aria-label="Voice call price" inputMode="numeric" value={prices.voice} onChange={(event) => setPrices((current) => ({ ...current, voice: event.target.value }))} /></span></label><div className="hint">Prices are shown before a call is requested. Changes apply to new bookings only.</div></div>
          )}
        </section>
        <aside className="availability-aside">
          <section className="panel side-panel"><h2>Unavailable days</h2><p>No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>{unavailable.map((entry) => <div className="unavailable-card" key={entry.id}><CalendarDays size={18} /><strong>{entry.label ?? entry.date}<small style={{ display: "block", color: "#888" }}>Unavailable all day</small></strong><button aria-label={"Remove " + (entry.label ?? entry.date)} onClick={() => void removeUnavailable(entry)}>×</button></div>)}<button className="button-outline button-wide" onClick={() => setCalendarOpen(true)}>Add unavailable days</button></section>
          <section className="panel side-panel"><h2>Booking rules</h2><p>Recommended settings — most creators keep these.</p><label className="rule-row">Break between calls<select value={rules.breakMinutes} onChange={(event) => setRules((current) => ({ ...current, breakMinutes: Number(event.target.value) }))}><option value="0">No break</option><option value="5">5 min</option><option value="10">10 min</option><option value="15">15 min</option><option value="30">30 min</option></select></label><label className="rule-row">Notice before a booking<select value={rules.minimumNoticeHours} onChange={(event) => setRules((current) => ({ ...current, minimumNoticeHours: Number(event.target.value) }))}><option value="1">1 hour</option><option value="6">6 hours</option><option value="12">12 hours</option><option value="24">24 hours</option><option value="48">48 hours</option></select></label><label className="rule-row">Book up to<select value={rules.maximumAdvanceDays} onChange={(event) => setRules((current) => ({ ...current, maximumAdvanceDays: Number(event.target.value) }))}><option value="7">7 days ahead</option><option value="14">14 days ahead</option><option value="30">30 days ahead</option><option value="60">60 days ahead</option></select></label><button className="text-link" onClick={() => setRules({ breakMinutes: 15, minimumNoticeHours: 24, maximumAdvanceDays: 30 })}>Reset to recommended</button></section>
          <section className="panel side-panel"><h2>Barter collaborations</h2><p>Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p><strong>Available to you — under 10,000 Instagram followers</strong><p>AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p></section>
        </aside>
      </div>
      <div className="booking-page-float"><span>Your booking page<br />creators.app/{username ?? "aanya"}</span><button className="button-outline" onClick={() => void navigator.clipboard?.writeText(window.location.origin + "/" + (username ?? "aanya"))}>Copy</button><button className="button-dark">Open</button></div>
      {copyDay !== null && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCopyDay(null); }}><section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="copy-title"><button className="drawer-close" onClick={() => setCopyDay(null)} aria-label="Close">×</button><h2 id="copy-title">Copy {days[copyDay]}’s hours to</h2><p>{data.days.find((day) => day.weekday === copyDay)?.slots.map((slot) => clock(slot.startMinute) + " – " + clock(slot.endMinute)).join(", ") || "Unavailable"}</p><div className="copy-targets">{days.map((name, weekday) => weekday !== copyDay && <label key={weekday}><input type="checkbox" checked={copyTargets.includes(weekday)} onChange={() => setCopyTargets((current) => current.includes(weekday) ? current.filter((item) => item !== weekday) : [...current, weekday])} />{name}</label>)}</div><p>Turns it on. Replaces the hours on the days you pick.</p><div className="dialog-actions"><button className="button-outline" onClick={() => setCopyDay(null)}>Cancel</button><button className="button-dark" disabled={!copyTargets.length} onClick={() => { const source = data.days.find((day) => day.weekday === copyDay); if (source) setData((current) => ({ ...current, days: current.days.map((day) => copyTargets.includes(day.weekday) ? { ...day, slots: source.slots.map((slot) => ({ ...slot })) } : day) })); setCopyDay(null); onNotice({ tone: "success", text: "Hours copied. Save availability to keep the changes." }); }}>Copy to {copyTargets.length || "…"} {copyTargets.length === 1 ? "day" : "days"}</button></div></section></div>}
      {calendarOpen && <div className="modal-backdrop" role="presentation"><section className="calendar-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-title"><button className="drawer-close" onClick={() => setCalendarOpen(false)} aria-label="Close">×</button><h2 id="calendar-title">Add unavailable days</h2><p>Pick the days you’re not available. No one can book you on these days.</p><div className="calendar-head"><button aria-label="Previous month" onClick={() => setCalendar((current) => current.month === 0 ? { year: current.year - 1, month: 11 } : { ...current, month: current.month - 1 })}><ChevronLeft size={18} /></button><strong>{monthLabel} {calendar.year}</strong><button aria-label="Next month" onClick={() => setCalendar((current) => current.month === 11 ? { year: current.year + 1, month: 0 } : { ...current, month: current.month + 1 })}><ChevronRight size={18} /></button></div><div className="calendar-grid">{["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((label) => <span className="weekday" key={label}>{label}</span>)}{Array.from({ length: mondayFirst }, (_, index) => <span key={"blank-" + index} />)}{Array.from({ length: monthLength }, (_, index) => { const date = String(calendar.year) + "-" + String(calendar.month + 1).padStart(2, "0") + "-" + String(index + 1).padStart(2, "0"); const selected = selectedDates.includes(date); return <button key={date} className={selected ? "date-selected" : ""} onClick={() => toggleDate(date)}>{index + 1}</button>; })}</div>{selectedDates.length > 0 && <p>{selectedDates[0]} – {selectedDates.at(-1)} · {selectedDates.length} days unavailable</p>}<label>Note for yourself (optional)<input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Goa shoot" /></label>{conflicts.length > 0 && <div className="conflict-box"><strong>{conflicts.length} booked calls fall on these days</strong>{conflicts.map((booking) => <p key={booking.id}>{booking.fanName}</p>)}<p>These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.</p></div>}<div className="dialog-actions"><button className="button-outline" onClick={() => setCalendarOpen(false)}>Cancel</button><button className="button-dark" disabled={!selectedDates.length} onClick={() => void addUnavailable()}>Add unavailable days</button></div></section></div>}
      {(pendingTab !== null || showExitConfirmation) && <div className="modal-backdrop" role="presentation"><section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="unsaved-title"><h2 id="unsaved-title">Save changes to availability?</h2><p>{showExitConfirmation ? "You changed your weekly hours. If you leave now, these changes won’t be saved." : "You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost."}</p><div className="dialog-actions"><button className="button-outline" onClick={() => { setData(saved); setPrices(savedPrices); setRules(savedRules); setPendingTab(null); if (showExitConfirmation) onBack(); else if (pendingTab) setTab(pendingTab); setShowExitConfirmation(false); }}>Discard</button><button className="button-dark" onClick={async () => { await save(); setPendingTab(null); if (showExitConfirmation) onBack(); else if (pendingTab) setTab(pendingTab); setShowExitConfirmation(false); }}>{showExitConfirmation ? "Save and leave" : "Save availability"}</button><button className="text-link" onClick={() => { setPendingTab(null); setShowExitConfirmation(false); }}>{showExitConfirmation ? "Keep editing" : "Stay on Availability"}</button></div></section></div>}
    </div>
  );
}
