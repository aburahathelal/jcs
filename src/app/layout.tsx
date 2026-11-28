import type { Metadata } from "next";
import "./globals.css";
import "./membership.css";

export const metadata: Metadata = {
  title: "জাতীয় ছাত্রশক্তি | তারুণ্যের শক্তি, আগামীর বাংলাদেশ",
  description: "জাতীয় ছাত্রশক্তির সঙ্গে গড়ি ন্যায়, জ্ঞান ও মানবিকতার বাংলাদেশ। সদস্য হোন, দেশের আগামীর পথে যুক্ত হোন।",
  keywords: ["জাতীয় ছাত্রশক্তি", "ছাত্র সংগঠন", "বাংলাদেশ", "সদস্য নিবন্ধন"],
  openGraph: { title: "জাতীয় ছাত্রশক্তি", description: "তারুণ্যের শক্তি, আগামীর বাংলাদেশ", locale: "bn_BD", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="bn"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap" rel="stylesheet"/></head><body>{children}</body></html>;
}
