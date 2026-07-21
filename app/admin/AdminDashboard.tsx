"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { upload } from "@vercel/blob/client";
import styles from "./admin.module.css";

type SiteData = { content: Record<string, string>; media: Record<string, string> };

const contentGroups = [
  { title: "Home hero", fields: [
    ["hero.eyebrow", "Small heading", "Blue Water Film Productions International"],
    ["hero.title", "Main title", "We tell stories that travel the world."],
    ["hero.subtitle", "Subtitle", "Global vision. Cinematic craft. Meaningful impact."],
  ] },
  { title: "About", fields: [
    ["about.eyebrow", "Small heading", "Our purpose"],
    ["about.title", "Title", "Cinema is memory."],
    ["about.body", "Description", "We create stories that inspire, unite and remain with audiences long after the final frame—across cultures, generations and geographies."],
  ] },
  { title: "Featured films", fields: [
    ["prahari.title", "Prahari title", "Prahari"],
    ["prahari.subtitle", "Prahari subtitle", "This is my earth"],
    ["prahari.body", "Prahari description", "When science becomes humanity's greatest shield."],
    ["market.title", "Market title", "Market"],
    ["market.subtitle", "Market subtitle", "A story of value. Not price."],
    ["market.question", "Market closing question", "Who truly grows the wealth?"],
  ] },
  { title: "Talent initiative", fields: [
    ["talent.supportTitle", "Andhra Pradesh support heading", "Supporting Andhra Pradesh's creative vision"],
    ["talent.supportBody", "Support message", "BWFPI independently supports the vision of the Government of Andhra Pradesh by helping strengthen the state's film and creative ecosystem through technology, opportunity and collaboration. We invite new talent to step forward and experienced professionals to receive the recognition and limelight they deserve."],
  ] },
  { title: "Vision and contact", fields: [
    ["vision.title", "Vision title", "Stories without borders."],
    ["vision.body", "Vision description", "Connecting stories, cultures and audiences across the world."],
    ["contact.tagline", "Contact tagline", "Let's tell a story that travels."],
    ["contact.email", "Email", "bluewater.fu@gmail.com"],
    ["contact.phone", "Phone", "+91 89888 25777"],
    ["contact.address", "Office address", "Boppan Sairam Residency, Bypass Road, near KKR Gowtham School, Gudivada, Krishna District, Andhra Pradesh 521327, India"],
  ] },
] as const;

const defaultContent = Object.fromEntries(contentGroups.flatMap((group) => group.fields.map(([key, , fallback]) => [key, fallback]))) as Record<string, string>;

const mediaSlots = [
  ["hero", "Home background"], ["about", "About background"],
  ["prahari-background", "Prahari background"], ["prahari-poster", "Prahari poster"],
  ["market-seed", "Market — seed"], ["market-farmer", "Market — farmer"],
  ["market-harvest", "Market — harvest"], ["market-market", "Market — marketplace"],
  ["market-consumer", "Market — consumer / popcorn girl"], ["market-truth", "Market — final farmer"],
  ["vision", "Global vision background"], ["leader-male", "Chairman portrait"],
  ["leader-female", "Director portrait"], ["contact", "Contact background"],
] as const;

export default function AdminDashboard({ userName, signOutPath }: { userName: string; signOutPath: string }) {
  const [data, setData] = useState<SiteData>({ content: {}, media: {} });
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [busySlot, setBusySlot] = useState("");

  useEffect(() => {
    fetch("/api/admin/content", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("The dashboard could not load. Please sign in again.");
        return response.json() as Promise<SiteData>;
      })
      .then((result) => setData({ ...result, content: { ...defaultContent, ...result.content } }))
      .catch((error: Error) => setStatus(error.message))
      .finally(() => setLoading(false));
  }, []);

  const valueFor = (key: string, fallback: string) => data.content[key] === undefined ? fallback : data.content[key];

  const saveContent = async () => {
    setStatus("Saving information…");
    const response = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: data.content }) });
    setStatus(response.ok ? "Information saved. The website now uses these details." : "Information could not be saved.");
  };

  const uploadImage = async (slot: string, file: File | undefined) => {
    if (!file) return;
    setBusySlot(slot);
    setStatus(`Uploading ${file.name}…`);
    try {
      if (file.size > 12 * 1024 * 1024) throw new Error("Image must be smaller than 12 MB.");
      const blob = await upload(`site-media/${slot}/${file.name}`, file, {
        access: "public",
        handleUploadUrl: "/api/blob/upload",
        clientPayload: JSON.stringify({ kind: "site-media", slot }),
      });
      const response = await fetch("/api/admin/media", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slot, url: blob.url, pathname: blob.pathname, filename: file.name, contentType: file.type }),
      });
      const result = await response.json() as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error ?? "Photo upload failed.");
      setData((current) => ({ ...current, media: { ...current.media, [slot]: result.url! } }));
      setStatus("Photo uploaded and published.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Photo upload failed.");
    } finally {
      setBusySlot("");
    }
  };

  const removeImage = async (slot: string) => {
    if (!window.confirm("Remove this uploaded photo and return to the original website photo?")) return;
    setBusySlot(slot);
    const response = await fetch(`/api/admin/media?slot=${encodeURIComponent(slot)}`, { method: "DELETE" });
    if (response.ok) {
      setData((current) => { const media = { ...current.media }; delete media[slot]; return { ...current, media }; });
      setStatus("Photo removed. The original website photo is active again.");
    } else setStatus("The photo could not be removed.");
    setBusySlot("");
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div><span className={styles.brand}>BWFPI</span><small>Website Control Room</small></div>
        <nav><a href="/" target="_blank">View website ↗</a><span>{userName}</span><a href={signOutPath}>Sign out</a></nav>
      </header>

      <div className={styles.shell}>
        <section className={styles.intro}>
          <div><p>Content management</p><h1>Control every frame.</h1><span>Edit website information, replace photographs, and restore original images without touching the code.</span></div>
          <button onClick={() => void saveContent()} disabled={loading}>Save all information</button>
        </section>

        {status && <div className={styles.status} role="status">{status}<button onClick={() => setStatus("")} aria-label="Dismiss message">×</button></div>}

        <section className={styles.section}>
          <div className={styles.sectionTitle}><span>01</span><div><h2>Website information</h2><p>Clear a field and save if you want that information removed from the public page.</p></div></div>
          {loading ? <div className={styles.loading}>Loading website information…</div> : <div className={styles.groups}>
            {contentGroups.map((group) => <fieldset key={group.title}><legend>{group.title}</legend>{group.fields.map(([key, label, fallback]) => <label key={key}>{label}{key.endsWith("body") || key.endsWith("address") ? <textarea value={valueFor(key, fallback)} onChange={(event) => setData((current) => ({ ...current, content: { ...current.content, [key]: event.target.value } }))} /> : <input value={valueFor(key, fallback)} onChange={(event) => setData((current) => ({ ...current, content: { ...current.content, [key]: event.target.value } }))} />}<button type="button" onClick={() => setData((current) => ({ ...current, content: { ...current.content, [key]: "" } }))}>Clear</button></label>)}</fieldset>)}
          </div>}
          <div className={styles.saveRow}><button onClick={() => void saveContent()} disabled={loading}>Save information</button></div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionTitle}><span>02</span><div><h2>Photo library</h2><p>Upload JPG, PNG or WEBP files up to 12 MB. New photos replace the current image immediately.</p></div></div>
          <div className={styles.mediaGrid}>{mediaSlots.map(([slot, label]) => <article key={slot} className={styles.mediaCard}>
            <div className={styles.preview}>{data.media[slot] ? <img src={data.media[slot]} alt={`${label} preview`} /> : <div><b>Original image</b><span>The designed website photo is currently active.</span></div>}</div>
            <div className={styles.mediaInfo}><h3>{label}</h3><small>{data.media[slot] ? "Custom photo active" : "Original photo active"}</small></div>
            <label className={styles.upload}>{busySlot === slot ? "Working…" : "Upload / replace"}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(busySlot)} onChange={(event) => void uploadImage(slot, event.target.files?.[0])} /></label>
            <button className={styles.remove} disabled={!data.media[slot] || Boolean(busySlot)} onClick={() => void removeImage(slot)}>Remove custom photo</button>
          </article>)}</div>
        </section>
      </div>
    </main>
  );
}
