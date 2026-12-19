"use client";

import { useState } from "react";

const colors = [
  { id: "purple", label: "Purple", value: "#6d3ef2" },
  { id: "charcoal", label: "Charcoal", value: "#1c1b20" },
  { id: "orange", label: "Orange", value: "#f97316" },
  { id: "red", label: "Red", value: "#ef4444" }
] as const;

const fonts = ["Geist", "Figtree", "DM Sans", "Urbanist"] as const;

export default function WebsiteSetup({ username, preview, onDone }: {
  username: string;
  preview: boolean;
  onDone: () => void;
}) {
  const [color, setColor] = useState<(typeof colors)[number]["id"]>("purple");
  const [font, setFont] = useState<(typeof fonts)[number]>("Geist");
  const [saving, setSaving] = useState(false);
  const accent = colors.find((item) => item.id === color)?.value ?? "#6d3ef2";
  const fontFamily = font === "Geist" ? "var(--font-geist), sans-serif" : font === "Figtree" ? "var(--font-figtree), sans-serif" : font === "DM Sans" ? "var(--font-dm), sans-serif" : "var(--font-urbanist), sans-serif";

  async function save(complete: boolean) {
    setSaving(true);
    try {
      if (!preview) {
        const response = await fetch("/api/website", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ themeColor: color, themeFont: font, complete }) });
        if (!response.ok) throw new Error("Website settings could not be saved.");
      }
      onDone();
    } finally { setSaving(false); }
  }

  return (
    <main className="website-page" style={{ fontFamily }}>
      <h1>Here&apos;s your website</h1>
      <p>Preview and customize the look — you can always change this later.</p>
      <div className="website-layout">
        <section className="site-preview" aria-label="Creator website preview">
          <div className="site-chrome"><span>●</span><span>●</span><span>●</span><span>creators.app/{username || "aanya"}</span></div>
          <div className="site-nav"><span>Home　Exclusive</span><span>Log In <button className="theme-btn" style={{ background: accent }}>Join</button></span></div>
          <div className="site-body">
            <div>
              <div className="site-hero-img" style={{ minHeight: 180 }}>IMAGE PLACEHOLDER</div>
              <div className="site-name">Maya Chen</div>
              <p className="site-bio">Yoga teacher & wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good.</p>
              <button className="theme-btn" style={{ background: accent }}>Send Enquiry</button>
              <button className="button-outline" style={{ marginLeft: 8 }}>Connect</button>
              <p className="site-bio">Highlights · Yoga Recipes Studio Q&A Travel Tips</p>
            </div>
            <div>
              <div className="ph" style={{ minHeight: 90, marginBottom: 10 }}>Pinned post</div>
              <div className="ph" style={{ minHeight: 90 }}>Recent posts</div>
            </div>
            <div>
              <div className="ph" style={{ minHeight: 110, background: accent, color: "#fff" }}>Live Q&A: Building a Slow Morning Routine</div>
              <p className="site-bio">Subscriptions<br />Community ₹199 /mo<br />Inner Circle ₹599 /mo</p>
            </div>
          </div>
        </section>
        <div>
          <section className="make-yours">
            <h2>Make it yours</h2>
            <p>Pick a look for your site. You can change this anytime.</p>
            <strong>Color</strong>
            <div className="color-row">{colors.map((item) => <button key={item.id} type="button" onClick={() => setColor(item.id)}><span className={"swatch " + (color === item.id ? "active" : "")} style={{ background: item.value }} />{item.label}</button>)}</div>
            <strong>Font</strong>
            <div className="font-list">{fonts.map((item) => <button key={item} type="button" className={font === item ? "active" : ""} onClick={() => setFont(item)}>Aa　{item}</button>)}</div>
          </section>
          <section className="site-perks" style={{ marginTop: 14 }}>
            <p>Post exclusive content for your subscribers</p>
            <p>Sell memberships & one-off unlocks</p>
            <p>Replace every other bio link with this one</p>
          </section>
        </div>
      </div>
      <div className="website-actions">
        <button className="theme-btn" style={{ background: accent, minHeight: 44, padding: "0 18px" }} disabled={saving} onClick={() => void save(true)}>Complete Building the Website</button>
        <button className="button-outline" disabled={saving} onClick={() => void save(false)}>Skip to Dashboard</button>
      </div>
    </main>
  );
}
