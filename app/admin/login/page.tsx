"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "../admin.module.css";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: data.get("email"), password: data.get("password") }) });
    const result = await response.json() as { error?: string };
    if (!response.ok) { setError(result.error || "Sign in failed."); setBusy(false); return; }
    router.replace("/admin"); router.refresh();
  };

  return <main className={styles.loginPage}><form className={styles.loginCard} onSubmit={submit}>
    <img src="/brand/logo-horizontal.png" alt="BWFPI" />
    <p>Website Control Room</p><h1>Administrator sign in</h1>
    <label>Email<input name="email" type="email" autoComplete="username" required defaultValue="pratyush.manager@gmail.com" /></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
    <button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    {error && <div className={styles.loginError} role="alert">{error}</div>}
    <Link href="/">← Return to website</Link>
  </form></main>;
}
