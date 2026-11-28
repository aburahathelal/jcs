"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Clock3, Download, FileText, LayoutDashboard, Lock, LogOut, Mail, MapPin, Menu, MoreVertical, Phone, Play, RotateCcw, RotateCw, User, X, Pencil, Plus, Trash2, Save } from "lucide-react";

const news = [
  { tag: "সাংগঠনিক", date: "১৫ অক্টোবর, ২০২৬", title: "দেশজুড়ে সাংগঠনিক কার্যক্রম আরও গতিশীল করতে নতুন কর্মপরিকল্পনা", image: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=900&q=80" },
  { tag: "শিক্ষা", date: "১২ অক্টোবর, ২০২৬", title: "শিক্ষার্থীদের অধিকার ও মানসম্মত শিক্ষার দাবিতে মতবিনিময় সভা", image: "https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=700&q=80" },
  { tag: "সমাজসেবা", date: "০৮ অক্টোবর, ২০২৬", title: "বন্যার্ত মানুষের পাশে দাঁড়ালেন জাতীয় ছাত্রশক্তির স্বেচ্ছাসেবীরা", image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=700&q=80" },
];

const programs = [
  { day: "২২", month: "অক্টোবর", category: "সাংগঠনিক", title: "নতুন সদস্য পরিচিতি ও সংবর্ধনা", description: "নতুন সদস্যদের সঙ্গে পরিচিতি, সংগঠনের কাজ ও আগামী দিনের পরিকল্পনা নিয়ে আলোচনা।", time: "বিকেল ৩:০০টা", place: "কেন্দ্রীয় কার্যালয়, ঢাকা", type: "সশরীরে" },
  { day: "২৮", month: "অক্টোবর", category: "শিক্ষা", title: "শিক্ষার্থীদের অধিকার বিষয়ক সেমিনার", description: "ক্যাম্পাসে শিক্ষার্থীদের অধিকার, নিরাপত্তা ও মানসম্মত শিক্ষার পরিবেশ নিয়ে মতবিনিময়।", time: "সকাল ১০:০০টা", place: "টিএসসি মিলনায়তন, চট্টগ্রাম", type: "সশরীরে" },
  { day: "০৫", month: "নভেম্বর", category: "সমাজসেবা", title: "জাতীয় স্বেচ্ছাসেবী সম্মেলন ২০২৬", description: "দেশের বিভিন্ন অঞ্চলের স্বেচ্ছাসেবীদের অভিজ্ঞতা বিনিময় ও নতুন উদ্যোগ পরিকল্পনা।", time: "বিকেল ৪:০০টা", place: "অনলাইন · নিবন্ধনের পর লিংক", type: "অনলাইন" },
  { day: "১২", month: "নভেম্বর", category: "সাংগঠনিক", title: "ক্যাম্পাস নেতৃত্ব উন্নয়ন কর্মশালা", description: "দলগত কাজ, যোগাযোগ ও দায়িত্বশীল নেতৃত্ব বিষয়ে হাতে-কলমে প্রশিক্ষণ।", time: "সকাল ৯:৩০টা", place: "রাজশাহী বিশ্ববিদ্যালয়", type: "সশরীরে" },
];

const mediaItems = [
  { type: "ছবি", title: "তারুণ্যের মিলনমেলা ২০২৬", meta: "ছবি · ২৪টি", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=850&q=80" },
  { type: "ভিডিও", title: "আমাদের অঙ্গীকার ও পথচলা", meta: "ভিডিও · ০৩:২৪ মিনিট", image: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=850&q=80" },
  { type: "ছবি", title: "স্বেচ্ছাসেবায় শিক্ষার্থীরা", meta: "ছবি · ১৮টি", image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=850&q=80" },
  { type: "প্রকাশনা", title: "শিক্ষার্থী ভাবনা · অক্টোবর ২০২৬", meta: "প্রকাশনা · PDF · ১২ পৃষ্ঠা", image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=850&q=80" },
];

const defaultBrandLogo = "/brand/jcs-brand.png";

function homeEditKey(element: Element, group: string, groupRoot: HTMLElement) {
  const path: number[] = [];
  let cursor: Node = element;
  while (cursor !== groupRoot && cursor.parentNode) {
    const siblings: Node[] = Array.from(cursor.parentNode.childNodes).filter(
      (node) => !(node instanceof HTMLImageElement && node.classList.contains("home-custom-icon-image")),
    );
    path.unshift(siblings.indexOf(cursor));
    cursor = cursor.parentNode;
  }
  return `${group}:${path.join(".")}`;
}

function HomeImageEditor({title,initialSrc,aspectRatio,onClose,onSave,preserveTransparency=false}:{title:string;initialSrc:string;aspectRatio:number;onClose:()=>void;onSave:(src:string)=>void|Promise<void>;preserveTransparency?:boolean}) {
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const [src,setSrc]=useState(initialSrc);
  const [rotation,setRotation]=useState(0);
  const [zoom,setZoom]=useState(1);
  const [activeAspect,setActiveAspect]=useState(aspectRatio);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>()=>{if(src.startsWith("blob:"))URL.revokeObjectURL(src)},[src]);
  useEffect(()=>{
    const canvas=canvasRef.current;if(!canvas||!src)return;
    const image=new Image();image.crossOrigin="anonymous";
    image.onload=()=>{const quarterTurn=Math.abs(Math.round(rotation/90))%2===1;const imageAspect=preserveTransparency?(quarterTurn?image.naturalHeight/image.naturalWidth:image.naturalWidth/image.naturalHeight):aspectRatio;if(preserveTransparency&&Math.abs(imageAspect-activeAspect)>.001)setActiveAspect(imageAspect);const width=720,height=Math.round(width/imageAspect);canvas.width=width;canvas.height=height;const context=canvas.getContext("2d");if(!context)return;if(!preserveTransparency){context.fillStyle="#edf3ed";context.fillRect(0,0,width,height)}const radians=rotation*Math.PI/180;const cosine=Math.abs(Math.cos(radians)),sine=Math.abs(Math.sin(radians));const rotatedWidth=image.naturalWidth*cosine+image.naturalHeight*sine;const rotatedHeight=image.naturalWidth*sine+image.naturalHeight*cosine;const scale=Math.max(width/rotatedWidth,height/rotatedHeight)*zoom;context.save();context.translate(width/2,height/2);context.rotate(radians);context.scale(scale,scale);context.drawImage(image,-image.naturalWidth/2,-image.naturalHeight/2);context.restore();setError("")};
    image.onerror=()=>setError("এই ছবিটি crop করতে পারা যায়নি। ছবি upload করে আবার চেষ্টা করুন।");image.src=src;
  },[src,rotation,zoom,aspectRatio,preserveTransparency,activeAspect]);
  async function chooseImage(event:React.ChangeEvent<HTMLInputElement>){const file=event.target.files?.[0];if(!file)return;if(!["image/jpeg","image/png"].includes(file.type)){setError("শুধু JPG বা PNG ছবির ফাইল দিন।");event.target.value="";return}if(file.size>10*1024*1024){setError("ছবির সর্বোচ্চ সাইজ ১০ MB।");event.target.value="";return}setSrc(URL.createObjectURL(file));setRotation(0);setZoom(1);setError("")}
  async function saveImage(){if(!src)return;setBusy(true);setError("");try{if(src.startsWith("http")&&rotation===0&&zoom===1){await onSave(src);onClose();return}const image=new Image();image.crossOrigin="anonymous";await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("image load failed"));image.src=src});const width=1200,quarterTurn=Math.abs(Math.round(rotation/90))%2===1,height=Math.round(width*(preserveTransparency?(quarterTurn?image.naturalWidth/image.naturalHeight:image.naturalHeight/image.naturalWidth):1/aspectRatio));const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;const context=canvas.getContext("2d");if(!context)throw new Error("canvas unavailable");if(!preserveTransparency){context.fillStyle="#edf3ed";context.fillRect(0,0,width,height)}const radians=rotation*Math.PI/180;const cosine=Math.abs(Math.cos(radians)),sine=Math.abs(Math.sin(radians));const rotatedWidth=image.naturalWidth*cosine+image.naturalHeight*sine;const rotatedHeight=image.naturalWidth*sine+image.naturalHeight*cosine;const scale=Math.max(width/rotatedWidth,height/rotatedHeight)*zoom;context.translate(width/2,height/2);context.rotate(radians);context.scale(scale,scale);context.drawImage(image,-image.naturalWidth/2,-image.naturalHeight/2);const blob=await new Promise<Blob|null>((resolve)=>canvas.toBlob(resolve,preserveTransparency?"image/png":"image/jpeg",0.72));if(!blob||blob.size>(preserveTransparency?700:500)*1024)throw new Error("ছবির ফাইল সাইজ বেশি। ছোট বা কম রেজোলিউশনের ছবি দিন।");const dataUrl=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>typeof reader.result==="string"?resolve(reader.result):reject(new Error("read failed"));reader.onerror=()=>reject(new Error("read failed"));reader.readAsDataURL(blob)});await onSave(dataUrl);onClose()}catch(error){setError(error instanceof Error&&error.message?error.message:"ছবিটি সংরক্ষণ করা যায়নি। ছোট বা কম রেজোলিউশনের ছবি দিন, অথবা URL ব্যবহার করুন।")}finally{setBusy(false)}}
  return <div className="unit-modal-backdrop" onMouseDown={(event)=>{if(event.target===event.currentTarget)onClose()}}><section className={`unit-form-modal home-image-editor${preserveTransparency?" home-image-editor-transparent":""}`} role="dialog" aria-modal="true" aria-labelledby="home-image-editor-title"><div className="unit-modal-heading"><div><span className="section-kicker">ছবি সম্পাদনা</span><h2 id="home-image-editor-title">{title}</h2><p>JPG বা PNG upload করুন, crop/zoom ঠিক করুন, ঘুরিয়ে সংরক্ষণ করুন।</p></div><button type="button" className="unit-modal-close" onClick={onClose} aria-label="বন্ধ করুন"><X size={19}/></button></div><canvas ref={canvasRef} className="home-image-preview" aria-label="ছবির crop preview"/><label className="unit-form-field home-image-file-field">ছবি upload (সর্বোচ্চ ১০ MB)<input type="file" accept="image/jpeg,image/png" onChange={chooseImage}/></label><div className="home-image-tools"><button type="button" className="btn btn-outline" onClick={()=>setRotation((value)=>value-90)}><RotateCcw size={15}/> বামে ঘোরান</button><button type="button" className="btn btn-outline" onClick={()=>setRotation((value)=>value+90)}><RotateCw size={15}/> ডানে ঘোরান</button><label>Crop zoom <input type="range" min="1" max="2.5" step="0.05" value={zoom} onChange={(event)=>setZoom(Number(event.target.value))}/></label></div>{error&&<p className="home-image-error" role="alert">{error}</p>}<div className="unit-form-actions"><button type="button" className="btn btn-outline" onClick={onClose}>বাতিল</button><button type="button" className="btn btn-primary" onClick={saveImage} disabled={busy}>{busy?"সংরক্ষণ হচ্ছে…":<><Save size={15}/> crop করে সংরক্ষণ</>}</button></div></section></div>
}

export default function Home({canEdit=false}:{canEdit?:boolean}) {
  type HomeItem = Record<string,string>;
  const [newsItems,setNewsItems]=useState<HomeItem[]>(news as HomeItem[]);
  const [programItems,setProgramItems]=useState<HomeItem[]>(programs as HomeItem[]);
  const [mediaRecords,setMediaRecords]=useState<HomeItem[]>(mediaItems as HomeItem[]);
  const [editingItem,setEditingItem]=useState<{kind:"news"|"program"|"media";index:number|null;value:HomeItem}|null>(null);
  const [imageEditor,setImageEditor]=useState<{title:string;src:string;aspect:number;onSave:(src:string)=>void|Promise<void>;preserveTransparency?:boolean}|null>(null);
  const [iconImages,setIconImages]=useState<Record<string,string>>({});
  const defaultHomeCopy={heroTitle:"তারুণ্যের শক্তি, আগামীর বাংলাদেশ",heroSubtitle:"শিক্ষা, ঐক্য ও মানবিকতার বন্ধনে—একটি ন্যায়ভিত্তিক, জ্ঞানসমৃদ্ধ ও সমৃদ্ধ বাংলাদেশ গড়ার প্রত্যয়ে আমরা একসাথে।",announcement:"জাতীয় ছাত্রশক্তির নতুন সদস্য সংগ্রহ কার্যক্রম শুরু হয়েছে — আজই নিবন্ধন করুন",aboutIntro:"জাতীয় ছাত্রশক্তি একটি শিক্ষার্থী-কেন্দ্রিক, স্বেচ্ছাসেবী ও প্রগতিশীল সংগঠন। শিক্ষা, গণতান্ত্রিক মূল্যবোধ, পারস্পরিক শ্রদ্ধা এবং জনকল্যাণকে সঙ্গে নিয়ে আমরা তরুণদের নেতৃত্ব ও ইতিবাচক উদ্যোগে যুক্ত করি।"};
  const [homeCopy,setHomeCopy]=useState(defaultHomeCopy);
  const [logoImage,setLogoImage]=useState("");
  const [markImage,setMarkImage]=useState("");
  const [copyEditorOpen,setCopyEditorOpen]=useState(false);
  const [pageEditMode,setPageEditMode]=useState(false);
  const [homeNotice,setHomeNotice]=useState("");
  useEffect(()=>{
    const root=document.querySelector("main");
    if(!root)return;
    const storedText=JSON.parse(localStorage.getItem("jcs.home.inline-copy.v1")||"{}") as Record<string,string>;
    const storedLinks=JSON.parse(localStorage.getItem("jcs.home.inline-links.v1")||"{}") as Record<string,string>;
    const skipped=".home-copy-edit-trigger,.home-edit-toolbar,.home-item-actions,.news-grid,.program-grid,.media-grid,.unit-modal-backdrop";
    const leaves=Array.from(root.querySelectorAll<HTMLElement>("h1,h2,h3,h4,p,span,strong,small,a,div,button,label,time,em,b,li"))
      .filter((element)=>element.childElementCount===0&&element.textContent?.trim()&&!element.closest(skipped));
    const groupRoots=new Map<string,HTMLElement>();
    for(const element of leaves){
      const section=element.closest<HTMLElement>("section[id]");
      const group=section?.id||element.closest("footer")?.tagName.toLowerCase()||element.closest("header")?.tagName.toLowerCase()||"topline";
      const groupRoot=section||element.closest<HTMLElement>("footer,header,.topline")||root;
      groupRoots.set(group,groupRoot);
      const key=homeEditKey(element,group,groupRoot);
      element.dataset.homeEditKey=key;
      if(storedText[key]!==undefined)element.textContent=storedText[key];
      if(element instanceof HTMLAnchorElement&&storedLinks[key])element.href=storedLinks[key];
      element.contentEditable=canEdit&&pageEditMode?"true":"false";
      element.spellcheck=canEdit&&pageEditMode;
    }
    const icons=Array.from(root.querySelectorAll<SVGElement>("svg")).filter((icon)=>!icon.closest(".home-edit-toolbar,.home-item-actions,.unit-modal-backdrop,.home-image-edit-button,.brand-logo-edit"));
    const keyedIcons=icons.map((icon)=>{
      const section=icon.closest<HTMLElement>("section[id]");
      const group=section?.id||icon.closest("footer")?.tagName.toLowerCase()||icon.closest("header")?.tagName.toLowerCase()||"topline";
      const groupRoot=section||icon.closest<HTMLElement>("footer,header,.topline")||root;
      const key=homeEditKey(icon,group,groupRoot);
      icon.dataset.homeIconKey=key;
      icon.classList.toggle("home-icon-editable",canEdit&&pageEditMode);
      return {icon,key};
    });
    const iconElements=new Map<SVGElement,HTMLImageElement>();
    for(const {icon,key} of keyedIcons){
      if(iconImages[key]){
        const image=document.createElement("img");
        const bounds=icon.getBoundingClientRect();
        image.src=iconImages[key];
        image.alt="";
        image.className="home-custom-icon-image";
        image.dataset.homeIconKey=key;
        image.style.width=`${bounds.width||24}px`;
        image.style.height=`${bounds.height||24}px`;
        image.title=canEdit&&pageEditMode?"আইকন/ছবি সম্পাদনা করতে ক্লিক করুন":"";
        icon.insertAdjacentElement("afterend",image);
        icon.style.display="none";
        iconElements.set(icon,image);
      }
    }
    const links=Array.from(root.querySelectorAll<HTMLAnchorElement>("a"));
    for(const anchor of links){
      const section=anchor.closest<HTMLElement>("section[id]");
      const group=section?.id||anchor.closest("footer")?.tagName.toLowerCase()||anchor.closest("header")?.tagName.toLowerCase()||"topline";
      const groupRoot=section||anchor.closest<HTMLElement>("footer,header,.topline")||root;
      const key=homeEditKey(anchor,group,groupRoot);anchor.dataset.homeLinkKey=key;
      if(storedLinks[key])anchor.href=storedLinks[key];
    }
    const images=Array.from(root.querySelectorAll<HTMLElement>(".hero-image,.about-photo,.media-feature-image"));
    for(const image of images){
      const key=`image:${image.classList.contains("hero-image")?"hero":image.classList.contains("about-photo")?"about":"media-feature"}`;
      image.dataset.homeImageKey=key;
      const saved=localStorage.getItem(`jcs.home.${key}`);
      if(saved)image.style.backgroundImage=image.classList.contains("hero-image")?`linear-gradient(180deg,#9ac69f00 45%,#153e2b88),url("${saved}")`:image.classList.contains("about-photo")?`linear-gradient(0deg,#103d2bd9 0%,#103d2b00 58%),url("${saved}")`:`linear-gradient(0deg,#103e2b55,#103e2b11),url("${saved}")`;
      image.classList.toggle("home-image-editable",canEdit&&pageEditMode);
      image.title=canEdit&&pageEditMode?"ছবি সম্পাদনা করতে উপরের বাটনে চাপ দিন":"";
    }
    const onInput=(event:Event)=>{const target=event.target;if(target instanceof HTMLElement&&target.dataset.homeEditKey){storedText[target.dataset.homeEditKey]=target.innerText;try{localStorage.setItem("jcs.home.inline-copy.v1",JSON.stringify(storedText));setHomeNotice("লেখা সংরক্ষিত হয়েছে।")}catch{setHomeNotice("লেখা সংরক্ষণ করা যায়নি। ব্রাউজারের storage খালি করে আবার চেষ্টা করুন।")}}};
    const onClick=(event:MouseEvent)=>{const target=event.target;if(!(target instanceof Element))return;const icon=target.closest<SVGElement|HTMLImageElement>("[data-home-icon-key]");if(icon&&canEdit&&pageEditMode){event.preventDefault();event.stopPropagation();const key=icon.dataset.homeIconKey;if(key){const bounds=icon.getBoundingClientRect();setImageEditor({title:"আইকন বা ছবি পরিবর্তন",src:iconImages[key]||"",aspect:Math.max(.5,Math.min(2,bounds.width/(bounds.height||24))),onSave:async(src)=>{await saveBranding({logoImage,markImage,iconImages:{...iconImages,[key]:src}})}});}return;}const anchor=target.closest<HTMLAnchorElement>("a[data-home-link-key]");if(anchor&&canEdit&&pageEditMode)event.preventDefault();};
    const onContext=(event:MouseEvent)=>{const target=event.target;if(!canEdit||!pageEditMode||!(target instanceof Element))return;const anchor=target.closest<HTMLAnchorElement>("a[data-home-link-key]");if(!anchor)return;event.preventDefault();const next=window.prompt("এই লিংকের ঠিকানা দিন",anchor.href);if(next===null)return;const key=anchor.dataset.homeLinkKey;if(key){try{storedLinks[key]=next;localStorage.setItem("jcs.home.inline-links.v1",JSON.stringify(storedLinks));anchor.href=next;setHomeNotice("লিংক সংরক্ষিত হয়েছে।")}catch{setHomeNotice("লিংক সংরক্ষণ করা যায়নি।")}}};
    root.addEventListener("input",onInput);root.addEventListener("click",onClick);root.addEventListener("contextmenu",onContext);
    return()=>{root.removeEventListener("input",onInput);root.removeEventListener("click",onClick);root.removeEventListener("contextmenu",onContext);for(const [icon,image] of iconElements){icon.style.display="";image.remove();}};
  },[canEdit,pageEditMode,homeCopy,newsItems,programItems,mediaRecords,iconImages,logoImage,markImage]);
  useEffect(()=>{try{const saved=localStorage.getItem("jcs.home.collections.v1");if(saved){const parsed=JSON.parse(saved);if(Array.isArray(parsed.news))setNewsItems(parsed.news);if(Array.isArray(parsed.programs))setProgramItems(parsed.programs);if(Array.isArray(parsed.media))setMediaRecords(parsed.media)}const copy=localStorage.getItem("jcs.home.copy.v1");if(copy)setHomeCopy({...defaultHomeCopy,...JSON.parse(copy)})}catch{setHomeNotice("সংরক্ষিত হোমপেজ তথ্য পড়া যায়নি।")}fetch("/api/home-branding",{cache:"no-store"}).then(async(response)=>{const data=await response.json();if(!response.ok)throw new Error(data.error||"লোগো ও আইকনের তথ্য পড়া যায়নি।");if(typeof data.logoImage!=="string"||typeof data.markImage!=="string"||!data.iconImages||typeof data.iconImages!=="object")throw new Error("লোগো ও আইকনের সংরক্ষিত তথ্য সঠিক নয়।");setLogoImage(data.logoImage);setMarkImage(data.markImage);setIconImages(data.iconImages);if(canEdit&&!data.logoImage&&!data.markImage&&!Object.keys(data.iconImages).length){const legacyLogo=localStorage.getItem("jcs.home.logo.v1")||"";let legacyIcons:Record<string,string>={};try{legacyIcons=JSON.parse(localStorage.getItem("jcs.home.icons.v1")||"{}")}catch{}if(legacyLogo||Object.keys(legacyIcons).length){const migrated={logoImage:legacyLogo,markImage:"",iconImages:legacyIcons};const saveResponse=await fetch("/api/home-branding",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(migrated)});if(!saveResponse.ok){const failure=await saveResponse.json();throw new Error(failure.error||"পুরোনো লোগো ও আইকন সার্ভারে নেওয়া যায়নি।")}setLogoImage(legacyLogo);setIconImages(legacyIcons);setHomeNotice("আগের লোগো ও আইকন সার্ভারে সংরক্ষণ হয়েছে।")}}}).catch((error)=>setHomeNotice(error instanceof Error?error.message:"লোগো ও আইকনের তথ্য পড়া যায়নি।"))},[canEdit]);
  function saveHomeCopy(event:React.FormEvent<HTMLFormElement>){event.preventDefault();if(!canEdit)return;const form=new FormData(event.currentTarget);const next={heroTitle:String(form.get("heroTitle")||""),heroSubtitle:String(form.get("heroSubtitle")||""),announcement:String(form.get("announcement")||""),aboutIntro:String(form.get("aboutIntro")||"")};try{localStorage.setItem("jcs.home.copy.v1",JSON.stringify(next));setHomeCopy(next);setCopyEditorOpen(false);setHomeNotice("হোমপেজের লেখা সংরক্ষিত হয়েছে।");window.setTimeout(()=>setHomeNotice(""),3000)}catch{setHomeNotice("তথ্য সংরক্ষণ করা যায়নি। ব্রাউজারের storage খালি করে আবার চেষ্টা করুন।")}}
  function saveHomeItem(event:React.FormEvent<HTMLFormElement>){event.preventDefault();if(!canEdit||!editingItem)return;const data=new FormData(event.currentTarget);const value=Object.fromEntries([...data.entries()].map(([key,item])=>[key,String(item)])) as HomeItem;const setter=editingItem.kind==="news"?setNewsItems:editingItem.kind==="program"?setProgramItems:setMediaRecords;const current=editingItem.kind==="news"?newsItems:editingItem.kind==="program"?programItems:mediaRecords;const next=editingItem.index===null?[value,...current]:current.map((item,index)=>index===editingItem.index?value:item);const payload={news:editingItem.kind==="news"?next:newsItems,programs:editingItem.kind==="program"?next:programItems,media:editingItem.kind==="media"?next:mediaRecords};try{localStorage.setItem("jcs.home.collections.v1",JSON.stringify(payload));setter(next);setHomeNotice("হোমপেজের তথ্য সংরক্ষিত হয়েছে।");setEditingItem(null);window.setTimeout(()=>setHomeNotice(""),3500)}catch{setHomeNotice("তথ্য সংরক্ষণ করা যায়নি। ব্রাউজারের storage খালি করে আবার চেষ্টা করুন।")}}
  function removeHomeItem(kind:"news"|"program"|"media",index:number){if(!canEdit||!window.confirm("এই তথ্যটি মুছে ফেলতে চান?"))return;const setter=kind==="news"?setNewsItems:kind==="program"?setProgramItems:setMediaRecords;const current=kind==="news"?newsItems:kind==="program"?programItems:mediaRecords;const next=current.filter((_,itemIndex)=>itemIndex!==index);const payload={news:kind==="news"?next:newsItems,programs:kind==="program"?next:programItems,media:kind==="media"?next:mediaRecords};try{localStorage.setItem("jcs.home.collections.v1",JSON.stringify(payload));setter(next);setHomeNotice("তথ্য মুছে ফেলা হয়েছে。")}catch{setHomeNotice("তথ্য মুছে ফেলা যায়নি। ব্রাউজারের storage খালি করে আবার চেষ্টা করুন।")}}
  function openBackgroundImageEditor(key:"hero"|"about"|"media-feature"){const defaults={hero:"https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=85",about:"https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1100&q=85","media-feature":"https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=85"};const aspect=key==="about"?0.95:1.45;setImageEditor({title:key==="hero"?"প্রধান ব্যানার ছবি":key==="about"?"আমাদের সম্পর্কে ছবি":"নির্বাচিত মিডিয়া ছবি",src:localStorage.getItem(`jcs.home.image:${key}`)||defaults[key],aspect,onSave:(src)=>{localStorage.setItem(`jcs.home.image:${key}`,src);const selector=key==="hero"?".hero-image":key==="about"?".about-photo":".media-feature-image";const image=document.querySelector<HTMLElement>(selector);if(image)image.style.backgroundImage=key==="hero"?`linear-gradient(180deg,#9ac69f00 45%,#153e2b88),url("${src}")`:key==="about"?`linear-gradient(0deg,#103d2bd9 0%,#103d2b00 58%),url("${src}")`:`linear-gradient(0deg,#103e2b55,#103e2b11),url("${src}")`;setHomeNotice("ছবি crop করে আপডেট করা হয়েছে।")}})}
  function openItemImageEditor(){const field=document.querySelector<HTMLInputElement>('.home-edit-form input[name="image"]');const current=field?.value||editingItem?.value.image||"";const aspect=editingItem?.kind==="news"?1.5:1.5;setImageEditor({title:editingItem?.kind==="news"?"সংবাদ ছবি":editingItem?.kind==="media"?"মিডিয়া ছবি":"ছবি",src:current,aspect,onSave:(src)=>{const target=document.querySelector<HTMLInputElement>('.home-edit-form input[name="image"]');if(target)target.value=src;setHomeNotice("ছবি crop করে ফর্মে যুক্ত হয়েছে; মূল তথ্য save করলে পেজেও আপডেট হবে।")}})}
  async function saveBranding(next:{logoImage:string;markImage:string;iconImages:Record<string,string>}){const response=await fetch("/api/home-branding",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(next)});const result=await response.json();if(!response.ok)throw new Error(result.error||"সার্ভারে লোগো ও আইকন সংরক্ষণ করা যায়নি।");setLogoImage(next.logoImage);setMarkImage(next.markImage);setIconImages(next.iconImages);setHomeNotice("লোগো/আইকন সার্ভারে সংরক্ষণ হয়েছে।")}
  function openBrandImageEditor(){openBrandMarkEditor()}
  function openBrandMarkEditor(){if(!canEdit)return;setImageEditor({title:"বৃত্তাকার সংগঠন লোগো",src:markImage,aspect:1,preserveTransparency:true,onSave:async(src)=>{await saveBranding({logoImage,markImage:src,iconImages})}})}
  async function signOutCentralAdmin(){await fetch("/api/admin/logout",{method:"POST"});window.location.reload()}
  const [menuOpen, setMenuOpen] = useState(false);
  const [programFilter, setProgramFilter] = useState("সব আয়োজন");
  const [contactSent, setContactSent] = useState(false);
  const visiblePrograms = programFilter === "সব আয়োজন" ? programItems : programItems.filter((program) => program.category === programFilter);
  const [featuredProgram, ...laterPrograms] = visiblePrograms;
  const heroTitleParts = homeCopy.heroTitle.split(",");
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    const revealables = Array.from(root.querySelectorAll<HTMLElement>(".reveal"));
    if (!("IntersectionObserver" in window)) { revealables.forEach((element) => element.classList.add("is-in")); return; }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) { if (entry.isIntersecting) { entry.target.classList.add("is-in"); observer.unobserve(entry.target); } }
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.02 });
    revealables.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [canEdit, homeCopy, newsItems, programItems, mediaRecords, programFilter, contactSent]);
  return <main ref={mainRef} className={canEdit?"home-admin-edit":"home-readonly"}><div className={"home-edit-toolbar"} hidden={!canEdit}><button type="button" className="home-copy-edit-trigger secondary" onClick={signOutCentralAdmin} aria-label="Sign out"><LogOut size={14}/></button><button type="button" className="home-copy-edit-trigger" onClick={()=>setPageEditMode((active)=>!active)}><Pencil size={14}/> {pageEditMode?"সম্পাদনা শেষ":"পেজ সম্পাদনা"}</button><button type="button" className="home-copy-edit-trigger secondary" onClick={()=>setCopyEditorOpen(true)}><Save size={14}/> প্রধান লেখা</button><button type="button" className="home-copy-edit-trigger secondary" onClick={()=>setEditingItem({kind:"news",index:null,value:{tag:"সংগঠন",date:"তারিখ",title:"নতুন সংবাদ শিরোনাম",image:""}})}><Plus size={14}/> সংবাদ যোগ</button><button type="button" className="home-copy-edit-trigger secondary" onClick={()=>setEditingItem({kind:"program",index:null,value:{day:"দিন",month:"মাস",category:"ধরন",title:"নতুন আয়োজনের শিরোনাম",description:"বিবরণ",time:"সময়",place:"স্থান",type:"সশরীরে"}})}><Plus size={14}/> আয়োজন যোগ</button><button type="button" className="home-copy-edit-trigger secondary" onClick={()=>setEditingItem({kind:"media",index:null,value:{type:"ছবি",title:"নতুন মিডিয়ার শিরোনাম",meta:"বিস্তারিত",image:""}})}><Plus size={14}/> মিডিয়া যোগ</button>{pageEditMode&&<span className="home-edit-hint">পেজের লেখা সম্পাদনা করতে ক্লিক করুন · আইকনে ক্লিক করে ছবি upload করুন · ছবির বাটনে crop/upload · লিংকে right-click করে ঠিকানা বদলান</span>}</div>
    <div className="topline"><div className="container topline-inner"><div className="top-left"><span>তারুণ্যের শক্তি, আগামীর বাংলাদেশ</span><a href="mailto:info@chatroshakti.org"><Mail size={13}/> info@chatroshakti.org</a></div><div className="top-right"><span>শিক্ষা · ঐক্য · মানবিকতা</span></div></div></div>
    <header className="header"><div className="container navrow">
      <div className="brand-wrap"><a className="brand brand-header-lockup" href="#home" aria-label="জাতীয় ছাত্রশক্তি হোম"><span className={`logo brand-header-mark${markImage?" logo-mark-image":logoImage?" logo-mark-fallback":""}`}>{markImage||logoImage?<img src={markImage||logoImage} alt=""/>:"শ"}</span><span className="brand-heading"><span className="brand-title">জাতীয় ছাত্রশক্তি</span><span className="brand-sub">JATIYA CHATRA SHAKTI</span><span className="brand-motto"><span>* শিক্ষা</span><span>* ঐক্য</span><span>* মুক্তি</span></span></span></a>{canEdit&&pageEditMode&&<button type="button" className="brand-logo-edit" onClick={openBrandImageEditor} aria-label="লোগো upload বা সম্পাদনা" title="লোগো upload বা সম্পাদনা"><Pencil size={13}/><span>লোগো বদলান</span></button>}</div>
      <nav className={`navlinks ${menuOpen ? "open" : ""}`} aria-label="প্রধান নেভিগেশন" onClick={() => setMenuOpen(false)}><a href="#about">আমাদের সম্পর্কে</a><a href="/central-council">কেন্দ্রীয় সংসদ</a><a href="#events">কার্যক্রম</a><a href="#media">মিডিয়া</a><a href="#contact">যোগাযোগ</a><Link className="nav-dashboard-link" href="/dashboard"><LayoutDashboard size={18}/> DASHBOARD <ArrowRight size={15}/></Link><a className="nav-mobile-cta" href="#join">সদস্য হোন&nbsp; →</a></nav>
      <div className="actions"><Link className="home-dashboard-cta" href="/dashboard"><span>Dashboard</span></Link><a className="btn btn-primary" href="#join">সদস্য হোন <ArrowRight size={16}/></a><details className="dashboard-menu"><summary aria-label="অ্যাডমিন লগইন মেনু" title="অ্যাডমিন লগইন"><MoreVertical size={20}/></summary><div className="dashboard-menu-popover"><Link href="/admin-login"><Save size={16}/>কেন্দ্রীয় অ্যাডমিন লগইন</Link></div></details><button className="menu-button" aria-label={menuOpen?"মেনু বন্ধ করুন":"মেনু খুলুন"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen?<X/>:<Menu/>}</button></div>
    </div></header>
    <section className="hero masthead reveal" id="home"><div className="container masthead-grid">
      <h1>{heroTitleParts[0]}{heroTitleParts.length > 1 ? <>,<span>{heroTitleParts.slice(1).join(",")}</span></> : null}</h1>
      <div className="masthead-lead"><p className="hero-copy">{homeCopy.heroSubtitle}</p>
        <div className="hero-actions"><a className="btn btn-primary" href="#join">সদস্য হোন <ArrowRight size={16}/></a><a className="btn btn-outline" href="#about">আমাদের সম্পর্কে</a></div>
      </div>
    </div></section>
    <section className="photo-band reveal"><div className="container">
      <div className="hero-image" role="img" aria-label="একসাথে দাঁড়ানো তরুণ শিক্ষার্থীরা">{canEdit&&pageEditMode&&<button type="button" className="home-image-edit-button" onClick={()=>openBackgroundImageEditor("hero")}><Pencil size={14}/> ছবি সম্পাদনা</button>}</div>
      <p className="band-caption">একসাথে দাঁড়ানো তরুণ শিক্ষার্থীরা</p>
    </div></section>
    <div className="ticker reveal"><div className="container ticker-inner"><span className="ticker-label">ঘোষণা</span><span className="ticker-text">{homeCopy.announcement}</span><span className="ticker-date">১৭ অক্টোবর, ২০২৬</span><a href="#news" aria-label="ঘোষণা পড়ুন" className="text-link">বিস্তারিত</a></div></div>
    <section className="decision reveal"><div className="container decision-grid">
      <div className="decision-claim"><h2>একটি সুন্দর ভবিষ্যৎ গড়তে আপনার অংশগ্রহণই আমাদের শক্তি</h2><a className="decision-join" href="#join">সদস্য হোন <ArrowRight size={16}/></a></div>
      <div className="decision-proof">
        <div className="decision-stats">
          <div className="decision-stat"><strong>৬৪</strong><span>জেলায় সাংগঠনিক উপস্থিতি</span></div>
          <div className="decision-stat"><strong>৫০০+</strong><span>সক্রিয় ইউনিট</span></div>
          <div className="decision-stat"><strong>২৫,০০০+</strong><span>সদস্য ও স্বেচ্ছাসেবী</span></div>
          <div className="decision-stat"><strong>সারা দেশ</strong><span>একসাথে, এক লক্ষ্যে</span></div>
        </div>
        <div className="decision-links"><a href="/central-council">কেন্দ্রীয় সংসদ <ArrowUpRight size={15}/></a><a href="#media">গঠনতন্ত্র ও প্রকাশনা <ArrowUpRight size={15}/></a></div>
      </div>
    </div></section>
    <section className="section about-section" id="about"><div className="container">
      <div className="section-head about-heading"><h2 className="section-title">শিক্ষার্থীর শক্তিতে<br/>সম্ভাবনাময় বাংলাদেশ</h2><p className="about-intro">{homeCopy.aboutIntro}</p></div>
      <div className="about-story"><figure className="about-figure"><div className="about-photo">{canEdit&&pageEditMode&&<button type="button" className="home-image-edit-button" onClick={()=>openBackgroundImageEditor("about")}><Pencil size={14}/> ছবি সম্পাদনা</button>}</div><figcaption className="about-caption"><span>একসাথে শিখি, একসাথে গড়ি</span><span>আগামীর বাংলাদেশ</span></figcaption></figure><div className="about-copy"><h3>তরুণদের ভাবনা থেকে,<br/><span>সমাজের ইতিবাচক পরিবর্তনে</span></h3><p>আমরা বিশ্বাস করি—শিক্ষার্থীরা কেবল আগামী দিনের নাগরিক নয়; আজকের সমাজ গড়ারও সক্রিয় অংশীদার। তাই ক্যাম্পাস, কমিউনিটি ও দেশজুড়ে তরুণদের কথা শোনা, তাদের সংগঠিত করা এবং গঠনমূলক কাজের সুযোগ তৈরি করাই আমাদের পথচলার মূল কথা।</p><p>বিভিন্ন শিক্ষা প্রতিষ্ঠানের শিক্ষার্থী ও স্থানীয় স্বেচ্ছাসেবীদের নিয়ে আমরা গড়ে তুলি অংশগ্রহণমূলক, জবাবদিহিমূলক এবং মানুষের পাশে থাকা একটি সংগঠন।</p><a className="text-link about-link" href="#join">আমাদের সাথে পথচলা শুরু করুন <ArrowRight size={16}/></a></div></div>
      <div className="about-values">
        <div className="values-col">
          <div className="values-head"><h2 className="section-title">যে আদর্শে আমরা এক</h2><p className="section-desc">কথায় ও কাজে যে মূল্যবোধগুলো আমাদের পথ দেখায়</p></div>
          <ul className="values-list">
            <li className="value-row"><span className="value-label">মানসম্মত শিক্ষা</span><p>জ্ঞানভিত্তিক সমাজ ও শিক্ষার্থীবান্ধব শিক্ষাব্যবস্থার প্রত্যয়।</p></li>
            <li className="value-row"><span className="value-label">ঐক্য ও নেতৃত্ব</span><p>দায়িত্বশীল নেতৃত্বে তরুণদের সম্ভাবনা বিকশিত করার অঙ্গীকার।</p></li>
            <li className="value-row"><span className="value-label">ন্যায় ও অধিকার</span><p>সবার জন্য ন্যায্যতা, মর্যাদা এবং অধিকার প্রতিষ্ঠায় অটল।</p></li>
            <li className="value-row"><span className="value-label">মানবিক বাংলাদেশ</span><p>মানবিক মূল্যবোধ ও সামাজিক দায়বদ্ধতায় এগিয়ে চলা।</p></li>
          </ul>
        </div>
        <aside className="values-aside">
          <div className="aside-block"><h3>আমাদের লক্ষ্য</h3><p>শিক্ষার্থীদের জন্য নিরাপদ, মর্যাদাপূর্ণ ও সুযোগ-সমৃদ্ধ পরিবেশ গড়তে সংগঠিত উদ্যোগ নেওয়া।</p></div>
          <div className="aside-block"><h3>আমাদের প্রত্যয়</h3><p>জ্ঞান, সহমর্মিতা ও দায়িত্বশীল অংশগ্রহণের মাধ্যমে দেশ ও মানুষের কল্যাণে কাজ করা।</p></div>
          <blockquote className="about-quote"><p>“পরিবর্তনের শুরু হয় যখন তরুণেরা একসাথে ভাবতে, শিখতে ও কাজ করতে এগিয়ে আসে।”</p><footer>— জাতীয় ছাত্রশক্তির অঙ্গীকার</footer></blockquote>
        </aside>
      </div>
    </div></section>
    <section className="section structure-section reveal" id="structure"><div className="container structure-grid">
      <div className="structure-col">
        <h2 className="section-title">গঠন ও শাসন</h2>
        <p className="section-desc">তিন পর্যায়ে সাজানো সংগঠনের কাঠামো ও কেন্দ্রীয় কার্যালয়।</p>
        <ul className="structure-list">
          <li className="structure-row"><a className="structure-name" href="/central-council">কেন্দ্রীয় সংসদ <ArrowUpRight size={16}/></a><span className="structure-meta">কেন্দ্রীয় পর্যায়</span></li>
          <li className="structure-row"><span className="structure-name">জেলা পর্যায়</span><span className="structure-meta">জেলা জুড়ে সাংগঠনিক উপস্থিতি</span></li>
          <li className="structure-row"><span className="structure-name">ইউনিট পর্যায়</span><span className="structure-meta">শিক্ষা প্রতিষ্ঠান ও স্থানীয় স্বেচ্ছাসেবী</span></li>
          <li className="structure-row"><a className="structure-name" href="#media">গঠনতন্ত্র ও নীতিমালা <ArrowUpRight size={16}/></a><span className="structure-meta">প্রকাশিত দলিল</span></li>
        </ul>
      </div>
      <aside className="office-card">
        <h3>কেন্দ্রীয় কার্যালয়</h3>
        <div className="office-row"><MapPin size={17}/><div><div className="office-value">ঢাকা, বাংলাদেশ</div><div className="office-label">কেন্দ্রীয় কার্যালয়</div></div></div>
        <div className="office-row"><Phone size={17}/><a className="office-value" href="tel:">ফোন নম্বর যোগ করুন</a></div>
        <div className="office-row"><Mail size={17}/><a className="office-value" href="mailto:info@chatroshakti.org">info@chatroshakti.org</a></div>
        <div className="office-row"><Clock3 size={17}/><span className="office-label">অফিস সময়: রবি–বৃহস্পতি, সকাল ১০টা–বিকেল ৫টা</span></div>
      </aside>
    </div></section>
    <section className="section program-section reveal" id="events"><div className="container">
      <div className="program-toolbar"><div><h2 className="section-title">আসন্ন আয়োজন</h2><p className="section-desc">আপনার পছন্দের কার্যক্রম খুঁজে নিন এবং যোগ দিন</p></div><div className="program-filters" role="group" aria-label="কার্যক্রমের ধরন বাছাই">{["সব আয়োজন", "সাংগঠনিক", "শিক্ষা", "সমাজসেবা"].map((filter) => <button key={filter} className={programFilter === filter ? "filter-chip active" : "filter-chip"} onClick={() => setProgramFilter(filter)}>{filter}</button>)}</div></div>
      {featuredProgram && <article className="program-feature"><div className="feature-date"><strong>{featuredProgram.day}</strong><span>{featuredProgram.month}</span></div><div className="feature-body"><span className="feature-category">{featuredProgram.category}</span><h3>{featuredProgram.title}</h3><p>{featuredProgram.description}</p><div className="feature-meta"><span><Clock3 size={15}/>{featuredProgram.time}</span><span><MapPin size={15}/>{featuredProgram.place}</span><span><User size={15}/>{featuredProgram.type}</span></div><div className="home-item-actions" hidden={!canEdit}><button onClick={()=>setEditingItem({kind:"program",index:programItems.indexOf(featuredProgram),value:featuredProgram})}><Pencil size={13}/> সম্পাদনা</button><button onClick={()=>removeHomeItem("program",programItems.indexOf(featuredProgram))}><Trash2 size={13}/> মুছুন</button></div></div><div className="feature-action"><a href="#join" className="btn btn-outline">অংশ নিন <ArrowRight size={15}/></a></div></article>}
      <ul className="program-rows">{laterPrograms.map((program) => {const index=programItems.indexOf(program);return <li className="program-row" key={program.title+index}><div className="row-date"><strong>{program.day}</strong><span>{program.month}</span></div><div className="row-body"><h3>{program.title}</h3><div className="row-meta"><span className="row-category">{program.category}</span><span>{program.time}</span><span>{program.place}</span><span>{program.type}</span></div><div className="home-item-actions" hidden={!canEdit}><button onClick={()=>setEditingItem({kind:"program",index,value:program})}><Pencil size={13}/> সম্পাদনা</button><button onClick={()=>removeHomeItem("program",index)}><Trash2 size={13}/> মুছুন</button></div></div><div className="row-action"><a href="#join" className="row-join">অংশ নিন <ArrowRight size={14}/></a></div></li>})}</ul>
      {visiblePrograms.length === 0 && <p className="program-empty">এই ধরনে এখন কোনো আসন্ন আয়োজন নেই।</p>}
      <div className="program-callout"><div><strong>আপনার এলাকায় একটি উদ্যোগ নিতে চান?</strong><span>স্থানীয় ইউনিটের সঙ্গে যুক্ত হয়ে নতুন কার্যক্রম প্রস্তাব করুন।</span></div><a href="#join" className="btn btn-outline">সদস্য হোন <ArrowRight size={15}/></a></div>
    </div></section>
    <section className="section news-section reveal" id="news"><div className="container">
      <div className="section-head news-head"><div><h2 className="section-title">সংবাদ ও কার্যক্রম</h2><p className="section-desc">আমাদের সর্বশেষ উদ্যোগ ও সাংগঠনিক খবর</p></div><a className="text-link" href="#news">সকল সংবাদ <ArrowRight size={15}/></a></div>
      <div className="news-layout">
        {newsItems[0] && <article className="news-lead"><div className="news-lead-image"><img src={newsItems[0].image} alt={newsItems[0].title} width={760} height={252} loading="lazy" decoding="async"/></div><div className="news-byline"><span className="news-category">{newsItems[0].tag}</span><span>{newsItems[0].date}</span></div><h3><a href="#news">{newsItems[0].title}</a></h3><a className="text-link news-more" href="#news">পড়ুন <ArrowRight size={15}/></a><div className="home-item-actions" hidden={!canEdit}><button onClick={()=>setEditingItem({kind:"news",index:0,value:newsItems[0]})}><Pencil size={13}/> সম্পাদনা</button><button onClick={()=>removeHomeItem("news",0)}><Trash2 size={13}/> মুছুন</button></div></article>}
        {newsItems.length > 1 && <div className="news-list">{newsItems.slice(1).map((item, position) => {const index = position + 1;return <div className="news-item" key={item.title+index}><a className="news-item-link" href="#news"><div className="news-thumb"><img src={item.image} alt={item.title} width={104} height={76} loading="lazy" decoding="async"/></div><div className="news-item-body"><div className="news-item-meta"><span className="news-category">{item.tag}</span> · {item.date}</div><h4>{item.title}</h4></div></a><div className="home-item-actions" hidden={!canEdit}><button onClick={()=>setEditingItem({kind:"news",index,value:item})}><Pencil size={13}/> সম্পাদনা</button><button onClick={()=>removeHomeItem("news",index)}><Trash2 size={13}/> মুছুন</button></div></div>})}</div>}
        {newsItems.length === 0 && <p className="program-empty">এখন কোনো সংবাদ প্রকাশিত হয়নি।</p>}
      </div>
    </div></section>
    <section className="section media-section reveal" id="media"><div className="container">
      <div className="section-head news-head"><div><h2 className="section-title">মিডিয়া সেন্টার</h2><p className="section-desc">আমাদের কাজ, ভাবনা ও প্রকাশনার নির্বাচিত সংগ্রহ</p></div><a className="text-link" href="#media-library">সম্পূর্ণ আর্কাইভ <ArrowRight size={15}/></a></div>
      <div className="media-layout">
        <div className="media-main">
          <article className="media-feature"><div className="media-feature-image" role="img" aria-label="তারুণ্যের হাত ধরে সম্ভাবনাময় বাংলাদেশের পথে">{canEdit&&pageEditMode&&<button type="button" className="home-image-edit-button" onClick={()=>openBackgroundImageEditor("media-feature")}><Pencil size={14}/> ছবি সম্পাদনা</button>}<span className="feature-play"><Play size={20} fill="currentColor"/></span><span className="feature-duration">০৩:২৪</span></div><div className="media-feature-copy"><h3>তারুণ্যের হাত ধরে<br/>সম্ভাবনাময় বাংলাদেশের পথে</h3><p>শিক্ষা, ঐক্য ও মানবিকতার প্রত্যয়ে আমাদের পথচলা ও তরুণদের অংশগ্রহণের গল্প।</p><div className="feature-credit">জাতীয় ছাত্রশক্তি · ১২ অক্টোবর, ২০২৬</div><a href="#media-library" className="media-watch">ভিডিওটি দেখুন <ArrowRight size={15}/></a></div></article>
          <h3 className="library-title" id="media-library">সাম্প্রতিক সংগ্রহ</h3>
          <div className="media-grid">{mediaRecords.map((item,index)=><article className="media-card" key={item.title+index}><div className="media-thumb"><img src={item.image} alt={item.title} width={280} height={112} loading="lazy" decoding="async"/>{item.type==="ভিডিও"&&<span className="thumb-play"><Play size={14} fill="currentColor"/></span>}</div><div className="media-card-copy"><span className="media-type">{item.type}</span><h4>{item.title}</h4><small>{item.meta}</small><div className="home-item-actions" hidden={!canEdit}><button onClick={()=>setEditingItem({kind:"media",index,value:item})}><Pencil size={13}/> সম্পাদনা</button><button onClick={()=>removeHomeItem("media",index)}><Trash2 size={13}/> মুছুন</button></div></div></article>)}</div>
        </div>
        <aside className="doc-aside">
          <h3>গুরুত্বপূর্ণ নথি</h3>
          <p>সংগঠনের নীতিমালা ও প্রকাশিত দলিল</p>
          <a className="document-link" href="#media-library"><FileText size={19}/><span className="document-text"><strong>গঠনতন্ত্র</strong><small>সংগঠনের কাঠামো ও নীতিমালা</small></span><span className="pdf-icon">PDF</span><Download size={17}/></a>
          <a className="document-link" href="#media-library"><FileText size={19}/><span className="document-text"><strong>আমাদের ইশতেহার</strong><small>লক্ষ্য, অঙ্গীকার ও কর্মপরিকল্পনা</small></span><span className="pdf-icon">PDF</span><Download size={17}/></a>
          <a className="document-link" href="#media-library"><FileText size={19}/><span className="document-text"><strong>সদস্য পরিচিতি</strong><small>নতুন সদস্যদের জন্য নির্দেশিকা</small></span><span className="pdf-icon">PDF</span><Download size={17}/></a>
        </aside>
      </div>
    </div></section>
    <section className="join reveal" id="join"><div className="container join-inner"><div><h2>আপনিও হোন পরিবর্তনের অংশ</h2><p>আপনার ভাবনা, আপনার উদ্যোগ—একসাথে গড়ি আগামীর বাংলাদেশ।</p></div><Link className="btn btn-primary" href="/join">সদস্য হোন <ArrowRight size={16}/></Link></div></section>
    <section className="section contact-section reveal" id="contact"><div className="container">
      <div className="contact-head"><h2 className="section-title">যোগাযোগ করুন</h2><p className="section-desc">জিজ্ঞাসা, পরামর্শ বা একসাথে কাজ করার আগ্রহ—যেকোনো বিষয়ে আমাদের লিখুন।</p></div>
      <div className="contact-layout">
        <div className="contact-info">
          <div className="info-row"><Phone size={17}/><div><span className="info-label">ফোন করুন</span><a className="info-value" href="tel:">ফোন নম্বর যোগ করুন</a></div></div>
          <div className="info-row"><Mail size={17}/><div><span className="info-label">ইমেইল করুন</span><a className="info-value" href="mailto:info@chatroshakti.org">info@chatroshakti.org</a></div></div>
          <div className="info-row"><MapPin size={17}/><div><span className="info-label">কেন্দ্রীয় কার্যালয়</span><span className="info-value">ঢাকা, বাংলাদেশ</span></div></div>
          <div className="info-row"><Clock3 size={17}/><div><span className="info-label">অফিস সময়</span><span className="info-note">রবি–বৃহস্পতি, সকাল ১০টা–বিকেল ৫টা</span></div></div>
        </div>
        <div className="contact-form-card">{contactSent?<div className="form-success" role="status"><CheckCircle2 size={42}/><h4>ফর্মটি পূরণ হয়েছে</h4><p>ধন্যবাদ। অনলাইন বার্তা পাঠানোর ব্যবস্থা যুক্ত হলে আপনার বার্তাটি আমাদের কাছে পৌঁছাবে।</p><button className="btn btn-outline" onClick={()=>setContactSent(false)}>আরেকটি বার্তা লিখুন</button></div>:<form className="contact-form" onSubmit={(event)=>{event.preventDefault();setContactSent(true);}}><div className="form-grid"><label>আপনার নাম <span>*</span><input required name="name" placeholder="পূর্ণ নাম লিখুন" autoComplete="name"/></label><label>ইমেইল ঠিকানা <span>*</span><input required name="email" type="email" placeholder="আপনার ইমেইল" autoComplete="email"/></label><label>মোবাইল নম্বর<input name="phone" type="tel" placeholder="০১XXXXXXXXX" autoComplete="tel"/></label><label>বিষয়ের ধরন<select name="subject" defaultValue=""><option value="" disabled>একটি বিষয় বাছাই করুন</option><option>সাধারণ জিজ্ঞাসা</option><option>সদস্যপদ</option><option>কার্যক্রম ও আয়োজন</option><option>গণমাধ্যম</option><option>অন্যান্য</option></select></label><label className="form-wide">আপনার বার্তা <span>*</span><textarea required name="message" rows={5} placeholder="আপনার কথা এখানে লিখুন…"/></label></div><div className="form-submit-row"><span><Lock size={14}/> আপনার তথ্য গোপন রাখা হবে</span><button type="submit" className="btn btn-primary">বার্তা পাঠান <ArrowRight size={16}/></button></div></form>}</div>
      </div>
    </div></section>
    <footer className="footer"><div className="container"><div className="footer-grid"><div><div className="footer-mark-wrap"><a className="brand footer-brand" href="#home"><div className={`logo ${markImage?"logo-mark-image":""}`}>{markImage?<img src={markImage} alt="জাতীয় ছাত্রশক্তির লোগো"/>:"শ"}</div><div><div className="brand-title" style={{color:"white"}}>জাতীয় ছাত্রশক্তি</div><div className="brand-sub" style={{color:"#b5c9ba"}}>JATIYA CHATRA SHAKTI</div></div></a>{canEdit&&pageEditMode&&<button type="button" className="brand-logo-edit footer-mark-edit" onClick={openBrandMarkEditor} aria-label="বৃত্তাকার লোগো upload বা সম্পাদনা"><Pencil size={13}/><span>চিহ্ন বদলান</span></button>}</div><p>শিক্ষা, ঐক্য ও মানবিকতার বন্ধনে সমৃদ্ধ বাংলাদেশ গড়ার প্রত্যয়ে শিক্ষার্থীদের একটি প্রগতিশীল সংগঠন।</p></div><div><h3>দ্রুত লিংক</h3><div className="footer-links"><a href="#about">আমাদের সম্পর্কে</a><a href="#news">সংবাদ ও আপডেট</a><a href="#events">আসন্ন আয়োজন</a><a href="#join">সদস্য নিবন্ধন</a></div></div><div><h3>গুরুত্বপূর্ণ</h3><div className="footer-links"><a href="/central-council">কেন্দ্রীয় সংসদ</a><a href="#media">গঠনতন্ত্র</a><a href="#media">প্রকাশনা</a><a href="#media">ছবি ও ভিডিও</a></div></div><div><h3>যোগাযোগ</h3><div className="footer-links"><span>ঢাকা, বাংলাদেশ</span><a href="mailto:info@chatroshakti.org">info@chatroshakti.org</a><a href="tel:">ফোন নম্বর যোগ করুন</a><Link href="/dashboard">ড্যাশবোর্ড</Link></div></div></div><div className="footer-bottom"><span>© ২০২৬ জাতীয় ছাত্রশক্তি। সর্বস্বত্ব সংরক্ষিত।</span><span>গোপনীয়তা &nbsp;·&nbsp; ব্যবহারের শর্ত</span></div></div></footer>
    {homeNotice&&<div className="unit-toast" role="status">{homeNotice}</div>}
    {canEdit&&editingItem&&<div className="unit-modal-backdrop" onMouseDown={(event)=>{if(event.target===event.currentTarget)setEditingItem(null)}}><section className="unit-form-modal home-edit-modal" role="dialog" aria-modal="true" aria-labelledby="home-edit-title"><div className="unit-modal-heading"><div><span className="section-kicker">হোমপেজ কনটেন্ট</span><h2 id="home-edit-title">তথ্য সম্পাদনা করুন</h2><p>সংরক্ষণ করলে পরিবর্তন হোমপেজে দেখা যাবে।</p></div><button type="button" className="unit-modal-close" onClick={()=>setEditingItem(null)} aria-label="ফর্ম বন্ধ করুন"><X size={19}/></button></div><form className="unit-leader-form home-edit-form" onSubmit={saveHomeItem}>{Object.entries(editingItem.value).map(([key,value])=><label className="unit-form-field" key={key}>{({tag:"বিভাগ",date:"তারিখ",title:"শিরোনাম",image:"ছবির URL",day:"দিন",month:"মাস",category:"ধরন",description:"বিবরণ",time:"সময়",place:"স্থান",type:"কনটেন্টের ধরন",meta:"বিস্তারিত"} as Record<string,string>)[key]||key}<input name={key} defaultValue={value} required={key!=="image"}/>{key==="image"&&<button type="button" className="home-image-edit-form-button" onClick={openItemImageEditor}><Pencil size={14}/> upload, crop ও rotate করে ছবি বদলান</button>}</label>)}<div className="unit-form-actions"><button type="button" className="btn btn-outline" onClick={()=>setEditingItem(null)}>বাতিল</button><button type="submit" className="btn btn-primary"><Save size={15}/> সংরক্ষণ করুন</button></div></form></section></div>}
    {canEdit&&imageEditor&&<HomeImageEditor title={imageEditor.title} initialSrc={imageEditor.src} aspectRatio={imageEditor.aspect} preserveTransparency={imageEditor.preserveTransparency} onClose={()=>setImageEditor(null)} onSave={imageEditor.onSave}/>}
    {canEdit&&copyEditorOpen&&<div className="unit-modal-backdrop" onMouseDown={(event)=>{if(event.target===event.currentTarget)setCopyEditorOpen(false)}}><section className="unit-form-modal home-edit-modal" role="dialog" aria-modal="true" aria-labelledby="home-copy-title"><div className="unit-modal-heading"><div><span className="section-kicker">হোমপেজ</span><h2 id="home-copy-title">প্রধান লেখা সম্পাদনা</h2><p>সংরক্ষণ করলে ভিজিটরদের হোমপেজে পরিবর্তন দেখা যাবে।</p></div><button type="button" className="unit-modal-close" onClick={()=>setCopyEditorOpen(false)} aria-label="বন্ধ করুন"><X size={19}/></button></div><form className="unit-leader-form home-copy-form" onSubmit={saveHomeCopy}><label className="unit-form-field unit-form-wide">প্রধান শিরোনাম<textarea name="heroTitle" defaultValue={homeCopy.heroTitle} required rows={2}/></label><label className="unit-form-field unit-form-wide">শিরোনামের বিবরণ<textarea name="heroSubtitle" defaultValue={homeCopy.heroSubtitle} required rows={3}/></label><label className="unit-form-field unit-form-wide">ঘোষণা বার্তা<textarea name="announcement" defaultValue={homeCopy.announcement} required rows={2}/></label><label className="unit-form-field unit-form-wide">আমাদের সম্পর্কে — পরিচিতি<textarea name="aboutIntro" defaultValue={homeCopy.aboutIntro} required rows={4}/></label><div className="unit-form-actions"><button type="button" className="btn btn-outline" onClick={()=>setCopyEditorOpen(false)}>বাতিল</button><button type="submit" className="btn btn-primary"><Save size={15}/> সংরক্ষণ</button></div></form></section></div>}
  </main>;
}


