"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, KeyRound, LockKeyhole, MapPin, Plus, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import type { UnitCatalogEntry } from "@/lib/unit-catalog";

type AdminAccount = { id: string; name: string; loginId: string; position: string; unitType: string; unitName: string; status: "active" | "suspended"; lastActive: string };

export function UnitAdminAccess() {
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [catalog, setCatalog] = useState<UnitCatalogEntry[]>([]);
  const [unitType, setUnitType] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [passwordShown, setPasswordShown] = useState("");

  async function refresh() {
    const [adminsResponse, catalogResponse] = await Promise.all([
      fetch("/api/unit-admins", { cache: "no-store" }),
      fetch("/api/unit-catalog", { cache: "no-store" }),
    ]);
    if (!adminsResponse.ok) {
      const result = await adminsResponse.json();
      throw new Error(result.error || "অ্যাডমিন তালিকা লোড করা যায়নি।");
    }
    if (!catalogResponse.ok) throw new Error("ইউনিটের তালিকা লোড করা যায়নি।");
    setAccounts(await adminsResponse.json());
    setCatalog(await catalogResponse.json());
  }

  useEffect(() => {
    refresh().catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "অ্যাডমিন তালিকা লোড করা যায়নি।"))
      .finally(() => setLoading(false));
  }, []);

  const category = catalog.find((item) => item.label === unitType);
  const activeCount = useMemo(() => accounts.filter((account) => account.status === "active").length, [accounts]);

  async function createAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setError("");
    setNotice("");
    const data = new FormData(formElement);
    const payload = Object.fromEntries(["name", "loginId", "position", "unitName", "password"].map((key) => [key, String(data.get(key) || "")]));
    try {
      const response = await fetch("/api/unit-admins", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, unitType }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "অ্যাকাউন্ট তৈরি করা যায়নি।");
      setPasswordShown(payload.password);
      setNotice("ইউনিট অ্যাডমিন অ্যাকাউন্ট তৈরি হয়েছে। login ID ও পাসওয়ার্ড নিরাপদে অ্যাডমিনকে দিন।");
      setShowForm(false);
      setUnitType("");
      await refresh();
      formElement.reset();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "অ্যাকাউন্ট তৈরি করা যায়নি।");
    } finally {
      setBusy(false);
    }
  }

  async function changeAccount(account: AdminAccount, action: "suspend" | "restore" | "remove") {
    if (action === "remove" && !window.confirm(`${account.loginId} অ্যাকাউন্ট মুছে ফেলবেন?`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/unit-admins/${account.id}`, action === "remove"
        ? { method: "DELETE" }
        : { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: action === "suspend" ? "suspended" : "active" }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "অ্যাকাউন্ট পরিবর্তন করা যায়নি।");
      setNotice(action === "remove" ? "অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা হয়েছে।" : action === "suspend" ? "অ্যাডমিন অ্যাকাউন্ট স্থগিত হয়েছে।" : "অ্যাডমিন অ্যাকাউন্ট পুনরায় সক্রিয় হয়েছে।");
      await refresh();
    } catch (changeError) {
      setError(changeError instanceof Error ? changeError.message : "অ্যাকাউন্ট পরিবর্তন করা যায়নি।");
    }
  }

  return <div className="access-page">
    <div className="access-heading"><div><span className="section-kicker">কেন্দ্রীয় প্রশাসন · নিরাপত্তা ও নিয়ন্ত্রণ</span><h1>ইউনিট অ্যাডমিন অ্যাকাউন্ট</h1><p>প্রতিটি অ্যাডমিনকে নির্দিষ্ট ইউনিটে সীমাবদ্ধ login দিন। আবেদন inbox-এ প্রবেশাধিকারও এই অ্যাকাউন্টের সঙ্গে যুক্ত।</p></div><button className="btn btn-primary" onClick={() => { setError(""); setShowForm(true); }}><UserPlus size={16}/> নতুন অ্যাডমিন</button></div>
    <div className="access-policy-card"><div className="access-policy-icon"><ShieldCheck size={21}/></div><div className="access-policy-copy"><strong>বাস্তব server-side প্রবেশাধিকার</strong><p>অ্যাকাউন্ট ও আবেদন সার্ভারে সংরক্ষিত হয়। unit admin শুধু তার নির্ধারিত ইউনিটের আবেদন দেখতে ও সিদ্ধান্ত নিতে পারে।</p></div><span className="access-policy-tag"><LockKeyhole size={13}/> নিরাপদ</span></div>
    {notice&&<div className="access-notice" role="status"><Check size={15}/>{notice}{passwordShown&&<strong> অস্থায়ী পাসওয়ার্ড: <code>{passwordShown}</code></strong>}<button onClick={() => { setNotice(""); setPasswordShown(""); }} aria-label="বার্তা বন্ধ করুন">×</button></div>}
    {error&&<p className="membership-error" role="alert">{error} {error.includes("কেন্দ্রীয় অ্যাডমিন")&&<a href="/admin-login">কেন্দ্রীয় অ্যাডমিন লগইন</a>}</p>}
    <div className="access-stat-grid"><article><span className="access-stat-icon"><UserPlus size={18}/></span><small>মোট ইউনিট অ্যাডমিন</small><strong>{accounts.length.toLocaleString("bn-BD")}</strong><span>server account</span></article><article><span className="access-stat-icon access-green"><ShieldCheck size={18}/></span><small>সক্রিয় অ্যাকাউন্ট</small><strong>{activeCount.toLocaleString("bn-BD")}</strong><span>ইউনিট inbox access</span></article><article><span className="access-stat-icon access-purple"><KeyRound size={18}/></span><small>নিরাপত্তা</small><strong>unit-scoped</strong><span>সার্ভার যাচাইকৃত</span></article></div>
    <section className="access-table-panel"><div className="access-table-heading"><div><h2>অ্যাডমিন তালিকা</h2><p>ইউনিট ও লগইন আইডি অনুযায়ী প্রবেশাধিকার</p></div></div>{loading?<p>লোড হচ্ছে…</p>:accounts.length===0?<div className="access-empty"><UserPlus size={20}/><strong>এখনো কোনো unit admin account নেই</strong><span>আবেদন পরিচালনার আগে প্রতিটি ইউনিটের জন্য account তৈরি করুন।</span></div>:<div className="access-table-wrap"><table className="access-table"><thead><tr><th>অ্যাডমিন</th><th>ইউনিট</th><th>ভূমিকা</th><th>লগইন আইডি</th><th>অবস্থা</th><th>সর্বশেষ লগইন</th><th>অ্যাকশন</th></tr></thead><tbody>{accounts.map((account)=><tr key={account.id}><td><strong>{account.name}</strong></td><td><span className="access-unit-type">{account.unitType}</span><strong className="access-unit-name">{account.unitName}</strong></td><td>{account.position}</td><td><code>{account.loginId}</code></td><td>{account.status==="active"?"সক্রিয়":"স্থগিত"}</td><td>{account.lastActive?new Date(account.lastActive).toLocaleString("bn-BD"):"এখনো লগইন করেননি"}</td><td><div className="unit-admin-row-actions"><button className="btn btn-outline" onClick={()=>changeAccount(account,account.status==="active"?"suspend":"restore")}>{account.status==="active"?"স্থগিত":"সক্রিয় করুন"}</button><button className="btn btn-outline" aria-label={`${account.loginId} মুছুন`} onClick={()=>changeAccount(account,"remove")}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table></div>}</section>
    {showForm&&<div className="unit-modal-backdrop" onMouseDown={(event)=>{if(event.target===event.currentTarget)setShowForm(false);}}><section className="unit-form-modal" role="dialog" aria-modal="true" aria-labelledby="unit-admin-create-title"><div className="unit-modal-heading"><div><span className="section-kicker">কেন্দ্রীয় অ্যাডমিন</span><h2 id="unit-admin-create-title">ইউনিট অ্যাডমিন তৈরি</h2><p>অ্যাকাউন্টটি শুধু একটি নির্বাচিত ইউনিটের আবেদন পরিচালনা করবে।</p></div><button type="button" className="unit-modal-close" onClick={()=>setShowForm(false)} aria-label="ফর্ম বন্ধ করুন">×</button></div><form className="unit-leader-form" onSubmit={createAccount}><label className="unit-form-field unit-form-wide">অ্যাডমিনের নাম<input name="name" required minLength={2} maxLength={100}/></label><label className="unit-form-field">লগইন আইডি<input name="loginId" required minLength={3} maxLength={40} pattern="[A-Za-z0-9._-]+" autoComplete="off"/><small>ইংরেজি অক্ষর, সংখ্যা, dot, underscore বা hyphen</small></label><label className="unit-form-field">পদবি<input name="position" required maxLength={60} placeholder="আহ্বায়ক / সদস্য সচিব"/></label><label className="unit-form-field">ইউনিটের ধরন<select required value={unitType} onChange={(event)=>setUnitType(event.target.value)}><option value="">ইউনিটের ধরন নির্বাচন করুন</option>{catalog.map((item)=><option key={item.id} value={item.label}>{item.label}</option>)}</select></label><label className="unit-form-field">ইউনিট নির্বাচন করুন<select name="unitName" required disabled={!category}><option value="">ইউনিট নির্বাচন করুন</option>{category?.units.map((unit)=><option key={unit} value={unit}>{unit}</option>)}</select></label><label className="unit-form-field unit-form-wide">প্রাথমিক পাসওয়ার্ড<input name="password" type="password" required minLength={10} maxLength={128} autoComplete="new-password"/><small>কমপক্ষে ১০ অক্ষর; account তৈরির পর আর দেখানো হবে না</small></label><div className="unit-form-actions"><button type="button" className="btn btn-outline" onClick={()=>setShowForm(false)}>বাতিল</button><button type="submit" className="btn btn-primary" disabled={busy}><Plus size={15}/>{busy?"তৈরি হচ্ছে…":"অ্যাকাউন্ট তৈরি করুন"}</button></div></form></section></div>}
  </div>;
}
