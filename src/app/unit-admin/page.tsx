"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, LogOut, ShieldCheck, UserRound, X } from "lucide-react";

type UnitAdminSession = { name: string; unitType: string; unitName: string; position: string };
type Application = { id: string; name: string; phone: string; email: string; institution: string; unitType: string; unitName: string; message: string; status: "pending" | "accepted" | "rejected"; createdAt: string };

function dateLabel(value: string) {
  return new Date(value).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" });
}

export default function UnitAdminPage() {
  const [account, setAccount] = useState<UnitAdminSession | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function loadInbox() {
    const sessionResponse = await fetch("/api/unit-admin/session", { cache: "no-store" });
    if (!sessionResponse.ok) {
      setAccount(null);
      return;
    }
    setAccount(await sessionResponse.json());
    const applicationResponse = await fetch("/api/unit-admin/applications", { cache: "no-store" });
    if (!applicationResponse.ok) {
      const result = await applicationResponse.json();
      throw new Error(result.error || "আবেদন লোড করা যায়নি।");
    }
    setApplications(await applicationResponse.json());
  }

  useEffect(() => {
    loadInbox().catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "আবেদন লোড করা যায়নি।"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!account) return;
    const timer = window.setInterval(() => {
      fetch("/api/unit-admin/applications", { cache: "no-store" })
        .then(async (response) => {
          if (response.status === 401) {
            setAccount(null);
            return;
          }
          if (!response.ok) throw new Error("নতুন আবেদন যাচাই করা যায়নি।");
          setApplications(await response.json());
          setError("");
        })
        .catch((pollError: unknown) => setError(pollError instanceof Error ? pollError.message : "নতুন আবেদন যাচাই করা যায়নি।"));
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [account]);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/unit-admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ loginId: form.get("loginId"), password: form.get("password") }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "লগইন করা যায়নি।");
      await loadInbox();
      setNotice("নিরাপদে লগইন হয়েছে।");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "লগইন করা যায়নি।");
    }
  }

  async function decide(application: Application, status: "accepted" | "rejected") {
    setBusyId(application.id);
    setError("");
    try {
      const response = await fetch("/api/unit-admin/applications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: application.id, status }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "সিদ্ধান্ত সংরক্ষণ করা যায়নি।");
      setApplications((items) => items.map((item) => item.id === application.id ? { ...item, status } : item));
      setNotice(status === "accepted" ? "সদস্য আবেদন গ্রহণ করা হয়েছে।" : "সদস্য আবেদন প্রত্যাখ্যান করা হয়েছে।");
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "সিদ্ধান্ত সংরক্ষণ করা যায়নি।");
    } finally {
      setBusyId("");
    }
  }

  async function logout() {
    const response = await fetch("/api/unit-admin/logout", { method: "POST" });
    if (!response.ok) {
      setError("লগআউট করা যায়নি। আবার চেষ্টা করুন।");
      return;
    }
    setAccount(null);
    setApplications([]);
    setNotice("");
  }

  if (loading) return <main className="membership-page"><div className="membership-card"><p role="status">লোড হচ্ছে…</p></div></main>;
  if (!account) return <main className="membership-page">
    <header className="membership-header"><Link href="/" className="membership-back">জাতীয় ছাত্রশক্তি</Link><span>ইউনিট অ্যাডমিন</span><Link href="/join" className="membership-admin-link">সদস্য আবেদন</Link></header>
    <section className="membership-card membership-login-card"><div className="membership-intro"><span className="membership-icon"><ShieldCheck size={23}/></span><span className="section-kicker">নিরাপদ অ্যাডমিন প্রবেশ</span><h1>ইউনিট অ্যাডমিন লগইন</h1><p>কেন্দ্রীয় অ্যাডমিনের দেওয়া লগইন আইডি ও পাসওয়ার্ড ব্যবহার করুন।</p></div><form className="membership-login-form" onSubmit={login}><label>লগইন আইডি<input name="loginId" autoComplete="username" required maxLength={40}/></label><label>পাসওয়ার্ড<input name="password" type="password" autoComplete="current-password" required maxLength={128}/></label>{error&&<p className="membership-error" role="alert">{error}</p>}<button type="submit" className="btn btn-primary">লগইন করুন <ShieldCheck size={16}/></button></form></section>
  </main>;

  const pendingCount = applications.filter((application) => application.status === "pending").length;
  return <main className="unit-inbox-page">
    <header className="unit-inbox-header"><Link href="/" className="membership-back">জাতীয় ছাত্রশক্তি</Link><div><span>{account.unitType}</span><strong>{account.unitName} · {account.position}</strong></div><button className="btn btn-outline" onClick={logout}><LogOut size={15}/> লগআউট</button></header>
    <section className="unit-inbox-content"><div className="unit-inbox-heading"><div><span className="section-kicker">ইউনিট অ্যাডমিন প্যানেল</span><h1>সদস্য আবেদন inbox</h1><p>শুধু {account.unitName} ইউনিটে পাঠানো আবেদন এখানে দেখা যাবে।</p></div><span className="unit-inbox-count">{pendingCount.toLocaleString("bn-BD")}টি অপেক্ষমাণ</span></div>
      {notice&&<p className="membership-notice" role="status"><CheckCircle2 size={16}/>{notice}</p>}{error&&<p className="membership-error" role="alert">{error}</p>}
      {!applications.length ? <div className="unit-inbox-empty"><UserRound size={28}/><strong>এখনো কোনো আবেদন নেই</strong><span>আপনার ইউনিটে নতুন আবেদন এলে এখানে দেখা যাবে।</span></div> : <div className="unit-application-list">{applications.map((application) => <article className="unit-application-card" key={application.id}><div className="unit-application-top"><div><span className={`unit-application-status status-${application.status}`}>{application.status==="pending"?"পর্যালোচনাধীন":application.status==="accepted"?"গৃহীত":"প্রত্যাখ্যাত"}</span><h2>{application.name}</h2></div><time>{dateLabel(application.createdAt)}</time></div><div className="unit-application-details"><span><b>মোবাইল</b><a href={`tel:${application.phone}`}>{application.phone}</a></span>{application.email&&<span><b>ইমেইল</b><a href={`mailto:${application.email}`}>{application.email}</a></span>}{application.institution&&<span><b>প্রতিষ্ঠান</b>{application.institution}</span>}</div>{application.message&&<p className="unit-application-message">{application.message}</p>}{application.status==="pending"&&<div className="unit-application-actions"><button className="btn btn-primary" disabled={busyId===application.id} onClick={()=>decide(application,"accepted")}><Check size={15}/> গ্রহণ করুন</button><button className="btn btn-outline" disabled={busyId===application.id} onClick={()=>decide(application,"rejected")}><X size={15}/> প্রত্যাখ্যান</button></div>}</article>)}</div>}
    </section>
  </main>;
}
