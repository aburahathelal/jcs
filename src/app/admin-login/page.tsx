"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";

export default function CentralAdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: email.trim(), password }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setMessage(result.error || "লগইন করা যায়নি। আবার চেষ্টা করুন।");
        setBusy(false);
        return;
      }
      window.location.assign("/");
    } catch {
      setMessage("সার্ভারের সঙ্গে যোগাযোগ করা যায়নি। আবার চেষ্টা করুন।");
      setBusy(false);
    }
  }

  return <main className="central-login-page">
    <Link href="/" className="central-login-back"><ArrowLeft size={16}/> হোমপেজে ফিরে যান</Link>
    <section className="central-login-card" aria-labelledby="central-login-title">
      <div className="central-login-icon"><ShieldCheck size={25}/></div>
      <span className="section-kicker">নিরাপদ প্রশাসনিক প্রবেশ</span>
      <h1 id="central-login-title">কেন্দ্রীয় অ্যাডমিন লগইন</h1>
      <p className="central-login-intro">হোমপেজ সম্পাদনার অনুমতি শুধু কেন্দ্রীয় অ্যাডমিন অ্যাকাউন্টের জন্য।</p>
      <form className="central-login-form" onSubmit={signIn}>
        <label>অ্যাডমিন ID<input type="text" autoComplete="username" required value={email} onChange={(event)=>setEmail(event.target.value)} placeholder="কেন্দ্রীয় অ্যাডমিন ID"/></label>
        <label>পাসওয়ার্ড<span className="central-password-field"><input type={showPassword?"text":"password"} autoComplete="current-password" required value={password} onChange={(event)=>setPassword(event.target.value)} placeholder="আপনার পাসওয়ার্ড"/><button type="button" onClick={()=>setShowPassword((value)=>!value)} aria-label={showPassword?"পাসওয়ার্ড লুকান":"পাসওয়ার্ড দেখান"}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></span></label>
        {message&&<p className="central-login-error" role="alert">{message}</p>}
        <button type="submit" className="btn btn-primary central-login-submit" disabled={busy}><LockKeyhole size={16}/>{busy?"যাচাই হচ্ছে…":"নিরাপদে প্রবেশ করুন"}</button>
      </form>
      <div className="central-login-footnote"><LockKeyhole size={14}/> এই login কেবল কেন্দ্রীয় অ্যাডমিনের জন্য সংরক্ষিত।</div>
    </section>
  </main>;
}
