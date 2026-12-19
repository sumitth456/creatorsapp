"use client";

import { useEffect, useRef, useState } from "react";

type Notice = { tone: "success" | "error" | "info"; text: string } | null;

export default function ProfileSetup({ busy, notice, onNotice, onSave }: {
  busy: boolean;
  notice: Notice;
  onNotice: (notice: Notice) => void;
  onSave: (payload: { firstName: string; lastName: string; username: string; timezone: string }) => Promise<void>;
}) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [photo, setPhoto] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [uploadError, setUploadError] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!username || username.length < 3) { setSuggestions([]); return; }
    const handle = window.setTimeout(() => {
      void fetch("/api/profile?username=" + encodeURIComponent(username)).then(async (response) => {
        if (!response.ok) return;
        const result = await response.json();
        setSuggestions(result.available ? [] : result.suggestions ?? []);
        if (!result.available) onNotice({ tone: "error", text: "This username is already taken." });
      }).catch(() => undefined);
    }, 250);
    return () => window.clearTimeout(handle);
  }, [username, onNotice]);

  function onFile(file?: File) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024 || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      onNotice({ tone: "error", text: "This file is too large. Please use a PNG or JPG under 5MB." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => { setRawImage(String(reader.result)); setCropOpen(true); setZoom(1); setOffset({ x: 0, y: 0 }); };
    reader.readAsDataURL(file);
  }

  async function saveCrop() {
    if (!rawImage) return;
    const image = new Image();
    image.src = rawImage;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 400;
    const context = canvas.getContext("2d");
    if (!context) return;
    const size = Math.min(image.width, image.height) / zoom;
    const sx = (image.width - size) / 2 - offset.x;
    const sy = (image.height - size) / 2 - offset.y;
    context.drawImage(image, sx, sy, size, size, 0, 0, 400, 400);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    try {
      const response = await fetch("/api/profile/photo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mimeType: "image/jpeg", data: dataUrl.split(",")[1] }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Upload failed");
      setPhoto(result.avatarUrl);
      setCropOpen(false);
      setUploadError(false);
      onNotice({ tone: "success", text: "Photo saved." });
    } catch {
      setUploadError(true);
    }
  }

  async function submit() {
    if (!photo) { onNotice({ tone: "error", text: "A profile photo is required" }); return; }
    await onSave({ firstName, lastName, username, timezone: "Asia/Kolkata" });
  }

  const ready = Boolean(firstName && lastName && username && photo);

  return (
    <main className="auth-page">
      <div className="auth-backdrop" />
      <section className="auth-card" aria-labelledby="profile-title">
        <h1 id="profile-title">Complete your profile</h1>
        <p className="auth-sub">This is how fans will see you.</p>
        {photo ? (
          <>
            <img className="photo-preview" src={photo} alt="Profile preview" style={{ margin: "0 auto" }} />
            <button className="replace-photo" type="button" onClick={() => fileRef.current?.click()}>Replace Photo</button>
          </>
        ) : (
          <label className="photo-picker">
            <span aria-hidden="true">☺</span>
            <span className="photo-plus">+</span>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => onFile(event.currentTarget.files?.[0])} />
          </label>
        )}
        <input ref={photo ? fileRef : undefined} type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(event) => onFile(event.currentTarget.files?.[0])} />
        {notice?.text === "A profile photo is required" || notice?.text.includes("too large") ? <p className="form-notice notice-error">{notice.text}</p> : null}
        <div className="field-grid">
          <label>First Name<input value={firstName} onChange={(event) => setFirstName(event.target.value)} placeholder="First name" autoComplete="given-name" /></label>
          <label>Last Name<input value={lastName} onChange={(event) => setLastName(event.target.value)} placeholder="Last name" autoComplete="family-name" /></label>
        </div>
        <label>Username<input value={username} onChange={(event) => { setUsername(event.target.value); onNotice(null); }} placeholder="Choose a username" autoComplete="username" /></label>
        {suggestions.length > 0 && <><p className="form-notice notice-error">This username is already taken.</p><p className="hint-text">Try:</p><div className="suggest-row">{suggestions.map((item) => <button type="button" key={item} onClick={() => setUsername(item)}>{item}</button>)}</div></>}
        <p className="username-url">creators.app/{username || "username"}</p>
        {notice && notice.text !== "A profile photo is required" && !notice.text.includes("too large") && notice.text !== "This username is already taken." && <p role={notice.tone === "error" ? "alert" : "status"} className={"form-notice notice-" + notice.tone}>{notice.text}</p>}
        <button className={"button-wide " + (ready ? "button-dark" : "button-dark button-muted")} disabled={busy || !ready} onClick={() => void submit()}>{busy ? "Please wait…" : "Continue"}</button>
      </section>
      {cropOpen && rawImage && (
        <div className="modal-backdrop">
          <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="crop-title">
            <h2 id="crop-title">Crop your photo</h2>
            <p>For best results, use a PNG or JPG image at least 300 × 300px.</p>
            <div className="crop-stage" onPointerDown={(event) => { drag.current = { x: event.clientX - offset.x, y: event.clientY - offset.y }; }} onPointerMove={(event) => { if (!drag.current) return; setOffset({ x: event.clientX - drag.current.x, y: event.clientY - drag.current.y }); }} onPointerUp={() => { drag.current = null; }}>
              <img src={rawImage} alt="Crop preview" style={{ transform: "translate(" + offset.x + "px," + offset.y + "px) scale(" + zoom + ")" }} />
              <div className="crop-circle" />
            </div>
            <div className="crop-zoom"><span>▣</span><input type="range" min={1} max={2.4} step={0.05} value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /><span>▣</span></div>
            <div className="dialog-actions"><button className="button-outline" onClick={() => setCropOpen(false)}>Cancel</button><button className="button-dark" onClick={() => void saveCrop()}>Save Photo</button></div>
          </section>
        </div>
      )}
      {uploadError && (
        <div className="modal-backdrop">
          <section className="confirm-dialog" role="dialog" aria-modal="true">
            <h2>Upload failed</h2>
            <p>Check your connection and try again.</p>
            <div className="dialog-actions"><button className="button-outline" onClick={() => setUploadError(false)}>Cancel</button><button className="button-dark" onClick={() => { setUploadError(false); void saveCrop(); }}>Try Again</button></div>
          </section>
        </div>
      )}
    </main>
  );
}
