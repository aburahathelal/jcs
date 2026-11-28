"use client";

import { useEffect, useState } from "react";

export function OrganizationMark({ className = "logo" }: { className?: string }) {
  const [markImage, setMarkImage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/home-branding", { cache: "no-store" })
      .then(async (response) => {
        const branding = await response.json();
        if (!response.ok) throw new Error(branding.error || "সংগঠনের লোগো পড়া যায়নি।");
        if (typeof branding.markImage !== "string" || typeof branding.logoImage !== "string") throw new Error("সংগঠনের লোগোর তথ্য সঠিক নয়।");
        if (active) setMarkImage(branding.markImage || branding.logoImage);
      })
      .catch((error) => console.error("Unable to load the organization mark.", error));
    return () => { active = false; };
  }, []);

  return <span className={`${className}${markImage ? " logo-mark-image" : ""}`}>
    {markImage ? <img src={markImage} alt="জাতীয় ছাত্রশক্তির লোগো"/> : "শ"}
  </span>;
}
