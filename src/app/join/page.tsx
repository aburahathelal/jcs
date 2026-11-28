"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Send, Users } from "lucide-react";
import type { UnitCatalogEntry } from "@/lib/unit-catalog";

export default function MembershipApplicationPage() {
  const [catalog, setCatalog] = useState<UnitCatalogEntry[]>([]);
  const [unitType, setUnitType] = useState("");
  const [unitName, setUnitName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetch("/api/unit-catalog", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("ইউনিটের তালিকা লোড করা যায়নি।");
        const entries: UnitCatalogEntry[] = await response.json();
        setCatalog(entries);
      })
      .catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "ইউনিটের তালিকা লোড করা যায়নি।"));
  }, []);

  const selectedCategory = catalog.find((category) => category.label === unitType);

  async function submitApplication(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setSuccess("");
    setBusy(true);
    const form = new FormData(formElement);
    const payload = Object.fromEntries(["name", "phone", "email", "institution", "message"].map((key) => [key, String(form.get(key) ?? "")]));
    try {
      const response = await fetch("/api/membership-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, unitType, unitName }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "আবেদন পাঠানো যায়নি।");
      setSuccess(result.message);
      formElement.reset();
      setUnitType("");
      setUnitName("");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "আবেদন পাঠানো যায়নি।");
    } finally {
      setBusy(false);
    }
  }

  return <main className="membership-page">
    <header className="membership-header"><Link href="/" className="membership-back"><ArrowLeft size={17}/> হোমপেজে ফিরুন</Link><span>জাতীয় ছাত্রশক্তি · সদস্য আবেদন</span><Link href="/unit-admin" className="membership-admin-link">ইউনিট অ্যাডমিন লগইন</Link></header>
    <section className="membership-card">
      <div className="membership-intro"><span className="membership-icon"><Users size={23}/></span><span className="section-kicker">একসাথে এগিয়ে চলুন</span><h1>সদস্য হওয়ার আবেদন</h1><p>আপনার তথ্য ও পছন্দের ইউনিট নির্বাচন করুন। আবেদনটি সরাসরি সেই ইউনিটের অ্যাডমিনের inbox-এ যাবে।</p></div>
      {success ? <div className="membership-success" role="status"><CheckCircle2 size={24}/><strong>আবেদন পাঠানো হয়েছে</strong><p>{success}</p><button className="btn btn-outline" onClick={() => setSuccess("")}>আরেকটি আবেদন করুন</button></div> : <form className="membership-form" onSubmit={submitApplication}>
        <label>পূর্ণ নাম <input name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder="আপনার নাম"/></label>
        <label>মোবাইল নম্বর <input name="phone" required type="tel" maxLength={25} autoComplete="tel" placeholder="০১XXXXXXXXX"/></label>
        <label>ইমেইল <input name="email" type="email" maxLength={150} autoComplete="email" placeholder="ঐচ্ছিক"/></label>
        <label>শিক্ষাপ্রতিষ্ঠান <input name="institution" maxLength={150} placeholder="আপনার শিক্ষা প্রতিষ্ঠানের নাম"/></label>
        <label>ইউনিটের ধরন <select required value={unitType} onChange={(event) => { setUnitType(event.target.value); setUnitName(""); }}><option value="">ইউনিটের ধরন নির্বাচন করুন</option>{catalog.map((category) => <option key={category.id} value={category.label}>{category.label}</option>)}</select></label>
        <label>ইউনিট নির্বাচন করুন <select required value={unitName} onChange={(event) => setUnitName(event.target.value)} disabled={!selectedCategory}><option value="">ইউনিট নির্বাচন করুন</option>{selectedCategory?.units.map((unit) => <option key={unit} value={unit}>{unit}</option>)}</select></label>
        <label className="membership-wide">অতিরিক্ত বার্তা <textarea name="message" maxLength={1000} rows={4} placeholder="ঐচ্ছিক"/></label>
        {error&&<p className="membership-error" role="alert">{error}</p>}
        <div className="membership-submit-row"><p>আপনার তথ্য শুধু নির্বাচিত ইউনিটের আবেদন পর্যালোচনার জন্য ব্যবহার হবে।</p><button className="btn btn-primary" type="submit" disabled={busy||!catalog.length}>{busy?"পাঠানো হচ্ছে…":"আবেদন পাঠান"} <Send size={16}/></button></div>
      </form>}
    </section>
  </main>;
}
