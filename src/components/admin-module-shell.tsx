"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Activity, ArrowRight, Bell, CalendarDays, ChartNoAxesCombined, ChevronDown, CircleDollarSign, Image, LayoutDashboard, Map, Menu, MoreHorizontal, Search, Settings, ShieldCheck, Users, UsersRound, HandCoins, X } from "lucide-react";
import { OrganizationMark } from "@/components/organization-mark";

const groups = [
  { title: "মূল মেনু", items: [{ label: "ড্যাশবোর্ড", href: "/dashboard", icon: LayoutDashboard }] },
  { title: "সংগঠন ব্যবস্থাপনা", items: [{ label: "কেন্দ্রীয় সংসদ", href: "/central-council", icon: UsersRound }, { label: "সদস্য ব্যবস্থাপনা", href: "/dashboard/members", icon: Users, badge: "১১২" }, { label: "সাংগঠনিক ইউনিট", href: "/dashboard/units", icon: Map }, { label: "অ্যাডমিন ও অ্যাক্সেস", href: "/dashboard/admins", icon: ShieldCheck }] },
  { title: "কার্যক্রম ও সম্পদ", items: [{ label: "কার্যক্রম ও ইভেন্ট", href: "/dashboard/activities", icon: CalendarDays }, { label: "মিডিয়া সেন্টার", href: "/dashboard/media", icon: Image }, { label: "অনুদান ও হিসাব", href: "/dashboard/donations", icon: HandCoins }, { label: "রিপোর্ট ও বিশ্লেষণ", href: "/dashboard/reports", icon: ChartNoAxesCombined }] },
];

const routeLabels: Record<string, string> = { dashboard: "ড্যাশবোর্ড", "central-council": "কেন্দ্রীয় সংসদ", members: "সদস্য ব্যবস্থাপনা", units: "সাংগঠনিক ইউনিট", admins: "অ্যাডমিন ও অ্যাক্সেস", activities: "কার্যক্রম ও ইভেন্ট", media: "মিডিয়া সেন্টার", donations: "অনুদান ও হিসাব", reports: "রিপোর্ট ও বিশ্লেষণ", notifications: "নোটিফিকেশন", settings: "সেটিংস" };

export function AdminModuleShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname.split("/").filter(Boolean).at(-1) || "dashboard";
  const activeLabel = routeLabels[active] || "ড্যাশবোর্ড";
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return <div className="dashboard-shell admin-module-shell">
    <aside className={`dashboard-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
      <div className="dashboard-brand-row"><Link className="brand" href="/"><OrganizationMark/><span><span className="brand-title">জাতীয় ছাত্রশক্তি</span><span className="brand-sub dash-brand-sub">ADMIN CONSOLE</span></span></Link><button className="sidebar-close" onClick={()=>setSidebarOpen(false)} aria-label="সাইডবার বন্ধ করুন"><X size={20}/></button></div>
      {groups.map((group)=><div className="admin-nav-group" key={group.title}><div className="sidebar-label">{group.title}</div><nav className="dashboard-nav" aria-label={group.title}>{group.items.map(({label,href,icon:Icon,badge})=><Link href={href} key={label} onClick={()=>setSidebarOpen(false)} className={pathname===href?"dashboard-nav-item selected":"dashboard-nav-item"}><Icon size={18}/><span>{label}</span>{badge&&<small>{badge}</small>}</Link>)}</nav></div>)}
      <div className="sidebar-label sidebar-tools-label">সেটিংস</div><nav className="dashboard-nav"><Link href="/dashboard/notifications" className={active==="notifications"?"dashboard-nav-item selected":"dashboard-nav-item"}><Bell size={18}/><span>নোটিফিকেশন</span><i className="notification-dot"/></Link><Link href="/dashboard/settings" className={active==="settings"?"dashboard-nav-item selected":"dashboard-nav-item"}><Settings size={18}/><span>সেটিংস</span></Link></nav>
      <div className="sidebar-spacer"/><div className="sidebar-help"><div className="help-icon"><ShieldCheck size={19}/></div><strong>সহায়তা প্রয়োজন?</strong><span>অ্যাডমিন সহায়তা কেন্দ্রে যোগাযোগ করুন।</span><Link href="/dashboard/settings">সহায়তা দেখুন <ArrowRight size={13}/></Link></div>
      <div className="sidebar-profile"><div className="admin-avatar">আ</div><div className="admin-ident"><strong>অ্যাডমিন</strong><span>কেন্দ্রীয় প্রশাসন</span></div><button aria-label="অ্যাকাউন্ট মেনু"><MoreHorizontal size={19}/></button></div>
    </aside>
    {sidebarOpen&&<button className="sidebar-backdrop" onClick={()=>setSidebarOpen(false)} aria-label="মেনু বন্ধ করুন"/>}
    <section className="dashboard-main"><header className="dashboard-topbar"><button className="sidebar-toggle" aria-label="সাইডবার খুলুন" onClick={()=>setSidebarOpen(true)}><Menu size={21}/></button><div className="dash-breadcrumb"><Link href="/dashboard">কেন্দ্রীয় প্রশাসন</Link><span>/</span><strong>{activeLabel}</strong></div><div className="topbar-tools"><label className="dash-global-search"><Search size={16}/><input placeholder="মডিউল খুঁজুন..." aria-label="মডিউল খুঁজুন"/><kbd>⌘ K</kbd></label><Link className="topbar-icon" href="/dashboard/notifications" aria-label="নোটিফিকেশন"><Bell size={18}/><i/></Link><span className="topbar-divider"/><button className="topbar-user"><span className="admin-avatar small-avatar">আ</span><span>অ্যাডমিন</span><ChevronDown size={14}/></button></div></header><div className="dashboard-content admin-module-content">{children}</div></section>
  </div>;
}
