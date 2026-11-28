"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, Crown, ImagePlus, LoaderCircle, Phone, Search, UserRound, X, Pencil, Save, Plus, Trash2 } from "lucide-react";
import { AdminModuleShell } from "@/components/admin-module-shell";
import { documentPositionOrder, normalizedCouncilPosition, normalizedCouncilSearch } from "@/lib/central-council-positions";

const priorityPositions = ["সভাপতি", "সাধারণ সম্পাদক", "সাংগঠনিক সম্পাদক"];
type Leader = {
  id: number;
  position: string;
  name: string;
  committeeName: string;
  phone: string;
  responsibility: string;
  photo: string;
};

function isPriorityLeader(leader: Leader) {
  return priorityPositions.some((position) => normalizedCouncilPosition(position) === normalizedCouncilPosition(leader.position));
}

function phoneHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

function LeaderPhoto({ leader, featured = false }: { leader: Leader; featured?: boolean }) {
  return <div className={`council-photo${featured ? " council-photo-featured" : ""}`}>
    {leader.photo
      ? <img src={leader.photo} alt={`${leader.name} এর ছবি`} />
      : <span className="council-photo-placeholder" aria-label="ছবি যোগ করা হয়নি"><UserRound size={featured ? 42 : 30}/></span>}
  </div>;
}

export default function CentralCouncilPage({ canEdit }: { canEdit: boolean }) {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [query, setQuery] = useState("");
  const [selectedPosition, setSelectedPosition] = useState("সকল পদ");
  const [filterOpen, setFilterOpen] = useState(false);
  const [editing, setEditing] = useState<Leader | null>(null);
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const reloadLeaders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/central-council", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "কেন্দ্রীয় সংসদের তথ্য পড়া যায়নি।");
      if (!Array.isArray(data)) throw new Error("কেন্দ্রীয় সংসদের তথ্য সঠিক নয়।");
      setLeaders(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "কেন্দ্রীয় সংসদের তথ্য পড়া যায়নি।");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadLeaders();
  }, [reloadLeaders]);

  const positions = useMemo(() => {
    const extras = Array.from(new Set(leaders.map((leader) => leader.position.trim()).filter(Boolean)))
      .filter((position) => !documentPositionOrder.some((listed) => normalizedCouncilPosition(listed) === normalizedCouncilPosition(position)));
    return ["সকল পদ", ...documentPositionOrder, ...extras];
  }, [leaders]);
  const positionOrder = useMemo(() => new Map<string, number>(documentPositionOrder.map((position, index) => [normalizedCouncilPosition(position), index])), []);
  const filtered = useMemo(() => leaders.filter((leader) => {
    const queryText = normalizedCouncilSearch(query.trim());
    const searchableText = normalizedCouncilSearch(`${leader.name} ${leader.position} ${leader.phone} ${leader.committeeName} ${leader.responsibility}`);
    const matchesQuery = !queryText || searchableText.includes(queryText);
    const matchesPosition = selectedPosition === "সকল পদ" || normalizedCouncilPosition(leader.position) === normalizedCouncilPosition(selectedPosition);
    return matchesQuery && matchesPosition;
  }).sort((left, right) => {
    const leftPosition = positionOrder.get(normalizedCouncilPosition(left.position)) ?? documentPositionOrder.length;
    const rightPosition = positionOrder.get(normalizedCouncilPosition(right.position)) ?? documentPositionOrder.length;
    return leftPosition - rightPosition || left.id - right.id;
  }), [leaders, query, selectedPosition, positionOrder]);
  const showFeatured = selectedPosition === "সকল পদ" && !query.trim();
  const featuredLeaders = showFeatured ? priorityPositions.map((position) => leaders.find((leader) => isPriorityLeader(leader) && normalizedCouncilPosition(leader.position) === normalizedCouncilPosition(position))).filter((leader): leader is Leader => Boolean(leader)) : [];
  const directoryLeaders = showFeatured ? filtered.filter((leader) => !isPriorityLeader(leader)) : filtered;

  async function preparePhoto(file: File) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("JPG, PNG অথবা WEBP ছবি দিন।");
    if (file.size > 10 * 1024 * 1024) throw new Error("ছবির সর্বোচ্চ সাইজ ১০ MB।");
    const source = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = source;
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("ছবিটি খোলা যায়নি। অন্য ছবি দিয়ে চেষ্টা করুন।"));
      });
      const scale = Math.min(1, 900 / image.naturalWidth, 1100 / image.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("ছবি প্রস্তুত করা যায়নি।");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const result = canvas.toDataURL("image/jpeg", 0.82);
      if (result.length > 1_200_000) throw new Error("ছবিটি খুব বড়। ছোট বা কম resolution-এর ছবি দিন।");
      return result;
    } finally {
      URL.revokeObjectURL(source);
    }
  }

  async function selectPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !editing) return;
    setError("");
    try {
      const photo = await preparePhoto(file);
      setEditing((current) => current ? { ...current, photo } : current);
    } catch (photoError) {
      setError(photoError instanceof Error ? photoError.message : "ছবি প্রস্তুত করা যায়নি।");
    } finally {
      event.target.value = "";
    }
  }

  function openEditor(leader?: Leader) {
    if (!canEdit) return;
    setError("");
    setCreating(!leader);
    setEditing(leader || { id: 0, position: "", name: "", committeeName: "", phone: "", responsibility: "", photo: "" });
  }

  async function saveLeader(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canEdit || !editing) return;
    const form = new FormData(event.currentTarget);
    const record = {
      position: String(form.get("position") || "").trim(),
      name: String(form.get("name") || "").trim(),
      committeeName: String(form.get("committeeName") || "").trim(),
      phone: String(form.get("phone") || "").trim(),
      responsibility: String(form.get("responsibility") || "").trim(),
      photo: editing.photo,
    };
    if (!record.position && !record.name && !record.committeeName && !record.phone && !record.responsibility && !record.photo) {
      setError("অন্তত একটি তথ্য পূরণ করুন অথবা এন্ট্রিটি মুছে ফেলুন।");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/central-council", {
        method: creating ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(creating ? record : { id: editing.id, ...record }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "কেন্দ্রীয় সংসদের তথ্য সংরক্ষণ করা যায়নি।");
      setLeaders((current) => creating ? [...current, result as Leader] : current.map((leader) => leader.id === editing.id ? { ...leader, ...record } : leader).filter((leader) => leader.position || leader.name || leader.phone || leader.committeeName || leader.responsibility || leader.photo));
      setEditing(null);
      setCreating(false);
      setNotice(creating ? "কেন্দ্রীয় সংসদের তথ্য যোগ হয়েছে।" : "কেন্দ্রীয় সংসদের তথ্য আপডেট হয়েছে।");
      window.setTimeout(() => setNotice(""), 3500);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "কেন্দ্রীয় সংসদের তথ্য সংরক্ষণ করা যায়নি।");
    } finally {
      setSaving(false);
    }
  }

  async function deleteLeader() {
    if (!editing || creating || !window.confirm("এই সদস্যের তথ্য মুছে ফেলবেন?")) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/central-council", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editing.id }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "তথ্য মুছে ফেলা যায়নি।");
      setLeaders((current) => current.filter((leader) => leader.id !== editing.id));
      setEditing(null);
      setNotice("সংসদ সদস্যের তথ্য মুছে ফেলা হয়েছে।");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "তথ্য মুছে ফেলা যায়নি।");
    } finally {
      setSaving(false);
    }
  }

  function renderFields(leader: Leader) {
    return <>
      {leader.committeeName&&<div className="council-record-field"><span>কমিটির নাম</span><strong>{leader.committeeName}</strong></div>}
      {leader.responsibility&&<div className="council-record-field"><span>দায়িত্ব</span><strong>{leader.responsibility}</strong></div>}
      {leader.phone&&<a className="council-phone-link" href={phoneHref(leader.phone)}><Phone size={15}/><span>{leader.phone}</span></a>}
    </>;
  }

  return <AdminModuleShell><main className="council-page">
    <header className="council-header"><div className="container council-nav"><Link className="brand" href="/"><span className="logo">শ</span><span><span className="brand-title">জাতীয় ছাত্রশক্তি</span><span className="brand-sub council-brand-sub">JATIYA CHATRA SHAKTI</span></span></Link><nav><Link href="/#about">আমাদের সম্পর্কে</Link><Link className="council-current" href="/central-council">কেন্দ্রীয় সংসদ</Link><Link href="/#news">সংবাদ</Link><Link href="/#contact">যোগাযোগ</Link></nav><Link className="btn btn-primary council-join" href="/join">সদস্য হোন <ArrowRight size={15}/></Link></div></header>
    <section className="council-hero"><div className="container"><div className="council-breadcrumb"><Link href="/">হোম</Link><span>/</span><span>কেন্দ্রীয় সংসদ</span></div><div className="council-hero-row"><div><span className="eyebrow"><i/> আমাদের নেতৃত্ব</span><h1>কেন্দ্রীয় সংসদ</h1><p>সভাপতি, সাধারণ সম্পাদক ও সাংগঠনিক সম্পাদকের নেতৃত্বে কেন্দ্রীয় কমিটি।</p></div><div className="council-hero-mark"><div className="council-mark-inner"><Crown size={37}/><span>ঐক্য · নেতৃত্ব · দায়িত্ব</span></div></div></div><div className="council-stat-row"><div><UserRound size={17}/><strong>{leaders.length.toLocaleString("bn-BD")}</strong> জন দায়িত্বশীল</div><div><Crown size={17}/> নির্বাচিত কেন্দ্রীয় নেতৃত্ব</div></div></div></section>
    <section className="council-directory"><div className="container"><div className="council-section-head"><div><div className="section-kicker">দায়িত্বশীলদের তালিকা</div><h2 className="section-title">কেন্দ্রীয় সংসদ পরিচিতি</h2><p className="section-desc">নেতৃত্বের ছবি, নাম ও নম্বর—কেন্দ্রীয় অ্যাডমিনের মাধ্যমে হালনাগাদ</p></div>{canEdit&&<button className="btn btn-primary" onClick={()=>openEditor()}><Plus size={16}/> তথ্য যোগ করুন</button>}</div>
      {error&&!editing&&<div className="council-error" role="alert">{error}<button onClick={reloadLeaders}>আবার চেষ্টা করুন</button></div>}
      {loading?<div className="council-loading"><LoaderCircle size={19}/> তথ্য লোড হচ্ছে…</div>:<>
      {showFeatured&&<section className="council-featured" aria-labelledby="council-featured-title"><div className="council-featured-heading"><h2 id="council-featured-title">নির্বাচিত নেতৃত্ব</h2><span>কেন্দ্রীয় কমিটি</span></div><div className="council-featured-grid">{priorityPositions.map((position)=>{const leader=featuredLeaders.find((item)=>normalizedCouncilPosition(item.position)===normalizedCouncilPosition(position));return <article className={`council-featured-card council-featured-${normalizedCouncilPosition(position)}`} key={position}>{leader?<><div className="council-featured-photo-wrap"><LeaderPhoto leader={leader} featured/>{canEdit&&<button className="council-photo-edit" type="button" onClick={()=>openEditor(leader)} aria-label={`${leader.position} এর ছবি ও তথ্য সম্পাদনা`}><Pencil size={14}/><span>ছবি/তথ্য সম্পাদনা</span></button>}<span className="council-featured-badge"><Crown size={13}/>{leader.position}</span></div><div className="council-featured-content"><h3>{leader.name||"নাম যোগ করা হয়নি"}</h3>{renderFields(leader)}{canEdit&&<button className="council-text-edit" onClick={()=>openEditor(leader)}><Pencil size={13}/> তথ্য সম্পাদনা</button>}</div></>:<div className="council-featured-empty"><UserRound size={34}/><strong>{position}</strong><span>তথ্য এখনো যোগ করা হয়নি</span>{canEdit&&<button className="btn btn-outline" onClick={()=>openEditor()}><Plus size={14}/> তথ্য যোগ করুন</button>}</div>}</article>})}</div></section>}
      <div className="council-controls"><label className="council-search"><Search size={18}/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="নাম, পদবি, দায়িত্ব বা নম্বর দিয়ে খুঁজুন" aria-label="সদস্য খুঁজুন"/>{query&&<button aria-label="অনুসন্ধান মুছুন" onClick={()=>setQuery("")}><X size={16}/></button>}</label><div className="position-filter"><button className="position-filter-button" onClick={()=>setFilterOpen(!filterOpen)} aria-expanded={filterOpen}><Crown size={16}/>{selectedPosition}<ChevronDown size={16}/></button>{filterOpen&&<div className="position-menu">{positions.map((position)=><button key={position} className={position===selectedPosition?"selected":""} onClick={()=>{setSelectedPosition(position);setFilterOpen(false)}}>{position}</button>)}</div>}</div></div>
      {directoryLeaders.length?<div className="council-record-grid">{directoryLeaders.map((leader)=><article className="council-record-card" key={leader.id}><LeaderPhoto leader={leader}/><div className="council-record-content">{leader.position&&<span className="council-record-position">{leader.position}</span>}{leader.name&&<h3>{leader.name}</h3>}{renderFields(leader)}{canEdit&&<button className="btn btn-outline council-edit-button" onClick={()=>openEditor(leader)}><Pencil size={14}/> সম্পাদনা</button>}</div></article>)}</div>:!showFeatured?<div className="council-empty"><span><UserRound size={25}/></span><h3>{leaders.length?"কোনো সদস্য পাওয়া যায়নি":"সংসদ সদস্যের তথ্য যোগ করা হয়নি"}</h3><p>{leaders.length?"অন্য নাম, পদবি বা নম্বর দিয়ে খুঁজে দেখুন।":"তথ্য যোগ হলে এখানে দেখা যাবে।"}</p>{query||selectedPosition!=="সকল পদ"?<button className="btn btn-outline" onClick={()=>{setQuery("");setSelectedPosition("সকল পদ")}}>সব সদস্য দেখুন</button>:null}</div>:null}
      </>}
    </div></section>
    <footer className="council-footer"><div className="container"><Link className="back-home" href="/"><ArrowLeft size={15}/> মূল ওয়েবসাইটে ফিরুন</Link><span>© ২০২৬ জাতীয় ছাত্রশক্তি</span></div></footer>
    {notice&&<div className="unit-toast council-toast" role="status">{notice}</div>}
    {canEdit&&editing&&<div className="unit-modal-backdrop" onMouseDown={(event)=>{if(event.target===event.currentTarget&&!saving){setEditing(null);setCreating(false);setError("")}}}><section className="unit-form-modal council-edit-modal" role="dialog" aria-modal="true" aria-labelledby="council-edit-title"><div className="unit-modal-heading"><div><span className="section-kicker">কেন্দ্রীয় সংসদ · কেন্দ্রীয় অ্যাডমিন</span><h2 id="council-edit-title">{creating?"সংসদ সদস্যের তথ্য যোগ করুন":"সংসদ সদস্যের তথ্য সম্পাদনা"}</h2></div><button type="button" className="unit-modal-close" disabled={saving} onClick={()=>{setEditing(null);setCreating(false);setError("")}} aria-label="বন্ধ করুন"><X size={19}/></button></div><form className="unit-leader-form council-edit-form" onSubmit={saveLeader}><div className="council-photo-upload-row"><LeaderPhoto leader={editing} featured/><label className="btn btn-outline council-upload-button"><ImagePlus size={15}/>{editing.photo?"ছবি পরিবর্তন":"ছবি আপলোড"}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={saving} onChange={selectPhoto}/></label>{editing.photo&&<button type="button" className="btn btn-outline" disabled={saving} onClick={()=>setEditing({...editing,photo:""})}><Trash2 size={14}/> ছবি সরান</button>}<small>JPG, PNG বা WEBP · সর্বোচ্চ ১০ MB</small></div><label className="unit-form-field">পদবি<select name="position" defaultValue={editing.position}><option value="">পদবি নির্বাচন করুন</option>{Array.from(new Set([...documentPositionOrder,...leaders.map((leader)=>leader.position)])).filter(Boolean).map((position)=><option key={position} value={position}>{position}</option>)}</select></label><label className="unit-form-field">নাম<input name="name" defaultValue={editing.name} maxLength={120}/></label><label className="unit-form-field">কমিটির নাম<input name="committeeName" defaultValue={editing.committeeName} maxLength={120}/></label><label className="unit-form-field">মোবাইল নম্বর<input name="phone" type="tel" defaultValue={editing.phone} maxLength={40}/></label><label className="unit-form-field unit-form-wide">দায়িত্ব<input name="responsibility" defaultValue={editing.responsibility} maxLength={200}/></label>{error&&<p className="membership-error unit-form-wide" role="alert">{error}</p>}<div className="unit-form-actions unit-form-wide"><button type="button" className="btn btn-outline council-delete-button" disabled={saving||creating} onClick={deleteLeader}><Trash2 size={14}/> মুছুন</button><button type="button" className="btn btn-outline" disabled={saving} onClick={()=>{setEditing(null);setCreating(false);setError("")}}>বাতিল</button><button type="submit" className="btn btn-primary" disabled={saving}><Save size={15}/>{saving?"সংরক্ষণ হচ্ছে…":"তথ্য সংরক্ষণ"}</button></div></form></section></div>}
  </main></AdminModuleShell>;
}
