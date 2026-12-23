import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import image_campus from "../../imports/clg.jpg";
import { Bot, MapPin, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import api from "../../services/api";
import { departmentRouteId, getFacultyImageUrl, unwrapApiData } from "../../services/publicContent";


/* ---------- Tiny inline SVG icons ---------- */
const Icon = {
  Phone: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>),
  Mail: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>),
  Login: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>),
  Bot: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="3" y="8" width="18" height="12" rx="2" /><circle cx="8" cy="14" r="1.5" fill="currentColor" stroke="none" /><circle cx="16" cy="14" r="1.5" fill="currentColor" stroke="none" /><path d="M12 8V4M12 4h-1M12 4h1" /></svg>),
  ArrowRight: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>),
  ArrowLeft: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>),
  Calendar: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="16" y1="2" x2="16" y2="6" /></svg>),
  BookOpen: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>),
  Award: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" /></svg>),
  Users: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>),
  Briefcase: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>),
  Building: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M19 21V9a2 2 0 0 0-2-2M9 7h2M9 11h2M9 15h2" /></svg>),
  GradCap: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M22 10 12 5 2 10l10 5 10-5Z" /><path d="M6 12v5c0 1 2 3 6 3s6-2 6-3v-5" /></svg>),
  Megaphone: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m3 11 18-5v12L3 14v-3z" /><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" /></svg>),
  Bell: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>),
  MapPin: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>),
  Sparkles: (p) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>),
};

/* ---------- Reusable: notice status pill ---------- */
function StatusPill({ type }) {
  const map = {
    NEW: "bg-red-100 text-red-600",
    IMP: "bg-amber-100 text-amber-700",
    OLD: "bg-slate-100 text-slate-500",
  };
  return <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full tracking-wider ${map[type] || map.OLD}`}>{type}</span>;
}

const sampleSbteNotices = [
  { title: "Diploma Semester II/I, IV & VI Examination 2026 (Even) Re-Evaluation Results", date: "05 Aug 2026", tag: "IMP", link: "https://sbteonline.bihar.gov.in/outer/result" },
  { title: "TECHINNOVATIVE-2026", date: "27 Jun 2026", tag: "IMP", link: "https://sbte.bihar.gov.in/uploads/1785930469266TECHINNOVATIVE-2026_compressed.pdf" },
  { title: "Detail Notice for Choice of DECE[LE]-2026", date: "22 Jun 2026", tag: "IMP", link: "https://sbte.bihar.gov.in/uploads/1782103984019ADV_DLE26_05.pdf" },
  { title: "Detail Notice for Choice Filling of DCECE[PE]-2026", date: "21 Jun 2026", tag: "IMP", link: "https://sbte.bihar.gov.in/uploads/1782103338893ADV_DCECE26_07.pdf" },
];

function normalizeFacilityFeatures(features) {
  return (Array.isArray(features) ? features : [features])
    .flatMap((feature) => String(feature || "").split(/[\r\n•●▪◦]+/))
    .map((feature) => feature.trim())
    .filter(Boolean);
}

function ReadMoreText({ text, className = "", limit = 220, alignActionRight = false }) {
  const [expanded, setExpanded] = useState(false);
  const content = typeof text === "string" ? text : "";
  if (!content) return null;

  const needsToggle = content.length > limit;
  return (
    <div className={className}>
      <p style={needsToggle && !expanded ? { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 3, overflow: "hidden" } : undefined}>
        {content}
      </p>
      {needsToggle && <button type="button" onClick={(event) => { event.stopPropagation(); setExpanded((value) => !value); }} className={`mt-1 text-[13px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline ${alignActionRight ? "ml-auto block text-right" : ""}`}>
        {expanded ? "Read less" : "Read more"}
      </button>}
    </div>
  );
}

/* ---------- Main Component ---------- */
export default function HeroSection() {
  const navigate = useNavigate();
  const [databaseDepartments, setDatabaseDepartments] = useState([]);
  const [databaseFaculty, setDatabaseFaculty] = useState([]);
  const [databaseEvents, setDatabaseEvents] = useState([]);
  const [databaseFacilities, setDatabaseFacilities] = useState([]);
  const [databaseAbout, setDatabaseAbout] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.get("/department"),
      api.get("/faculty"),
      api.get("/events"),
      api.get("/facility"),
      api.get("/about"),
    ]).then(([departmentsResult, facultyResult, eventsResult, facilitiesResult, aboutResult]) => {
      if (!active) return;
      const departments = departmentsResult.status === "fulfilled" ? unwrapApiData(departmentsResult.value) : null;
      const faculty = facultyResult.status === "fulfilled" ? unwrapApiData(facultyResult.value) : null;
      const events = eventsResult.status === "fulfilled" ? unwrapApiData(eventsResult.value) : null;
      const facilities = facilitiesResult.status === "fulfilled" ? unwrapApiData(facilitiesResult.value) : null;
      const about = aboutResult.status === "fulfilled" ? unwrapApiData(aboutResult.value) : null;
      if (Array.isArray(departments)) setDatabaseDepartments(departments);
      if (Array.isArray(faculty)) setDatabaseFaculty(faculty);
      if (Array.isArray(events)) setDatabaseEvents(events);
      if (Array.isArray(facilities)) setDatabaseFacilities(facilities);
      if (about && typeof about === "object") setDatabaseAbout(about);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [databaseDepartments, databaseEvents, databaseFacilities, databaseAbout]);


  const displayDepartments = databaseDepartments.map((department) => ({
    name: department.name,
    path: departmentRouteId(department),
    img: image_campus,
    desc: department.description || "",
  }));

  const displayEvents = databaseEvents.length
    ? databaseEvents.map((event) => ({
      ...event,
      title: event.title,
      date: event.date ? new Date(event.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "",
      tag: event.date && new Date(event.date) >= new Date(new Date().setHours(0, 0, 0, 0)) ? "NEW" : "IMP",
      meta: [event.time, event.venue].filter(Boolean).join(" · "),
    }))
    : [];
  const homeNotices = displayEvents.length ? displayEvents : sampleSbteNotices;
  const aboutMissions = Array.isArray(databaseAbout?.mission)
    ? databaseAbout.mission.filter(Boolean)
    : [];
  const aboutParagraphs = databaseAbout
    ? [databaseAbout.history, databaseAbout.vision, ...aboutMissions].filter(Boolean)
    : [];

  return (
    <div className="bg-slate-50 text-[#0b1f5e] font-jakarta" style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}>
      
      {/* ===================== STATIC HERO SECTION ===================== */}
      <section className="relative min-h-8/12 flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={image_campus}
            alt="Government Polytechnic Muzaffarpur campus"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a1628]/90 via-[#0f2e5a]/75 to-[#0f2e5a]/40" />
        </div>

        {/* Floating Shapes */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="absolute top-32 right-20 w-32 h-32 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 rotate-12 hidden lg:block"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.7 }}
          className="absolute bottom-40 right-40 w-20 h-20 rounded-2xl bg-[#38b2f0]/20 backdrop-blur-sm border border-[#38b2f0]/30 -rotate-6 hidden lg:block"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.9 }}
          className="absolute top-1/2 right-16 w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hidden lg:block"
        />

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-5xl">
            {/* Badge */}
            <motion.div
              initial={{opacity:0,y:20}}
              animate={{opacity:1,y:0}}
              transition={{duration:0.6}}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white mb-6"
            >
              <MapPin size={14} className="text-[#38b2f0]" />
              Muzaffarpur, Bihar · Est. 1924
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{opacity:0,y:30}}
              animate={{opacity:1,y:0}}
              transition={{duration:0.8}}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6"
              style={{
                fontFamily:"Poppins, sans-serif"
              }}
            >
              Government
              &nbsp;
              <span className="text-[#38b2f0]">
                Polytechnic
              </span>
              <br />
              Muzaffarpur
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{opacity:0,y:20}}
              animate={{opacity:1,y:0}}
              transition={{duration:0.8,delay:0.2}}
              className="text-lg lg:text-2xl text-white/80 max-w-2xl mb-8"
            >
              Empowering Future Engineers Since 1924 through quality technical
              education, innovation, and industry-ready skills.
            </motion.p>

            {/* Buttons */}
            <motion.div
              initial={{opacity:0,y:20}}
              animate={{opacity:1,y:0}}
              transition={{duration:0.8,delay:0.4}}
              className="flex flex-wrap gap-4"
            >
              <button
                onClick={() =>
                  window.open(
                    "https://www.gpmuz.ac.in/department/",
                    "_blank"
                  )
                }
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#0f2e5a] font-semibold shadow-lg hover:bg-blue-50"
              >
                Explore Campus
                <ArrowRight size={16}/>
              </button>
              <button
                // onClick={handleNavigate}
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#38b2f0] to-[#1a6bc5] text-white font-semibold shadow-lg hover:scale-105 transition"
              >
                <Bot size={16}/>
                Talk to GP Buddy
              </button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{opacity:0,y:20}}
              animate={{opacity:1,y:0}}
              transition={{duration:0.8,delay:0.7}}
              className="mt-12 flex flex-wrap gap-8"
            >
              {
                [
                  {
                    value:"100+",
                    label:"Years of Excellence"
                  },
                  {
                    value: databaseDepartments.length ? String(databaseDepartments.length) : "6",
                    label:"Departments"
                  },
                  {
                    value:"5000+",
                    label:"Alumni Network"
                  },
                  {
                    value:"AICTE",
                    label:"Approved"
                  }
                ].map((item)=>(
                  <div key={item.label}>
                    <div
                      className="text-2xl font-bold text-white"
                    >
                      {item.value}
                    </div>
                    <div className="text-white/60 text-xs">
                      {item.label}
                    </div>
                  </div>
                ))
              }
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================== NOTICE MARQUEE ===================== */}
      <section className="reveal mb-12 mt-5">
        <div className="bg-white border-y border-slate-100 overflow-hidden">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 flex items-center">
            <div className="flex-shrink-0 bg-[#0b1f5e] text-white px-5 py-2.5 rounded-full text-[12px] font-bold uppercase tracking-wider flex items-center gap-2 -mr-4 z-10 relative shadow-lg">
              <span className="w-2 h-2 rounded-full bg-red-500 gpm-pulse"></span>
              Latest
            </div>
            <div className="flex-1 overflow-hidden py-3 pl-8">
              <div className="gpm-marquee whitespace-nowrap flex gap-12 text-[14px] text-slate-600 hover:[animation-play-state:paused]">
                {[...homeNotices, ...homeNotices].map((n, i) => (
                  <span key={i} className="inline-flex items-center gap-2">
                    <span className="text-[#FF9933]">●</span>
                    <span className="font-medium">{n.title}</span>
                    <span className="text-slate-300">|</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== MAIN CONTENT ===================== */}
      <main id="main" className="max-w-[1320px] mx-auto px-4 sm:px-6 pb-16">
        <div className="grid lg:grid-cols-[1fr_400px] gap-10">
          
          {/* Welcome / About */}
          <div className="reveal">
            <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-wider mb-4">
              <Icon.Sparkles className="w-3.5 h-3.5" /> Welcome to GPM
            </div>
            <h2 className="text-[32px] sm:text-[40px] font-extrabold text-[#0b1f5e] mb-4" style={{ letterSpacing: "-0.02em" }}>
              Building Bihar's technical backbone since 1949.
            </h2>
            {aboutParagraphs.map((paragraph, index) => (
              <ReadMoreText key={index} text={paragraph} limit={260} className={`text-slate-600 text-[16px] leading-relaxed ${index === aboutParagraphs.length - 1 ? "mb-8" : "mb-4"}`} />
            ))}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
              {[
                { icon: Icon.Building, v: "28 acres", l: "Campus area", bg: "bg-blue-50", text: "text-blue-600" },
                { icon: Icon.Users, v: databaseFaculty.length ? String(databaseFaculty.length) : "—", l: "Faculty & staff", bg: "bg-purple-50", text: "text-purple-600" },
                { icon: Icon.BookOpen, v: "35,000+", l: "Library volumes", bg: "bg-emerald-50", text: "text-emerald-600" },
                { icon: Icon.Award, v: "AICTE", l: "Approved", bg: "bg-rose-50", text: "text-rose-600" },
                { icon: Icon.GradCap, v: databaseDepartments.length ? String(databaseDepartments.length) : "—", l: "Diploma branches", bg: "bg-indigo-50", text: "text-indigo-600" },
              ].map((s) => (
                <div key={s.l} className="bg-white p-5 flex items-center gap-4 rounded-2xl shadow-sm shadow-slate-200/50 border border-slate-100">
                  <div className={`w-12 h-12 rounded-xl ${s.bg} ${s.text} flex items-center justify-center`}>
                     <s.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-[18px] font-extrabold text-[#0b1f5e] leading-tight">{s.v}</div>
                    <div className="text-[12px] text-slate-500 font-medium leading-tight">{s.l}</div>
                  </div>
                </div>
              ))}
            </div>

            {databaseAbout?.achievements?.length > 0 && <div className="mb-10 rounded-2xl border border-amber-100 bg-amber-50/70 p-5">
              <h3 className="mb-3 text-[14px] font-extrabold uppercase tracking-wide text-[#0b1f5e]">College achievements</h3>
              <ul className="space-y-3">
                {databaseAbout.achievements.map((achievement, index) => <li key={achievement._id || index}>
                  <div className="font-bold text-[#0b1f5e]">{achievement.title}{achievement.year ? ` · ${achievement.year}` : ""}</div>
                  {achievement.description && <ReadMoreText text={achievement.description} limit={180} className="mt-1 text-[13px] leading-relaxed text-slate-600" />}
                </li>)}
              </ul>
            </div>}

            {/* Principal's Message Card */}
            <div className="bg-gradient-to-br from-[#0b1f5e] to-[#1e3a8a] rounded-3xl p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF9933]/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
              <div className="relative flex items-start gap-6">
                <div className="w-20 h-24 bg-white/10 backdrop-blur-md rounded-2xl overflow-hidden flex-shrink-0 border border-white/20 grid place-items-center">
                  {databaseAbout?.principal && getFacultyImageUrl(databaseAbout.principal, api.defaults.baseURL)
                    ? <img src={getFacultyImageUrl(databaseAbout.principal, api.defaults.baseURL)} alt={databaseAbout.principal.name || "Principal"} className="w-full h-full object-cover" />
                    : <span className="text-3xl font-bold text-white/70">{databaseAbout?.principal?.name?.slice(0, 1) || ""}</span>}
                </div>
                <div>
                  <div className="text-[12px] font-bold uppercase tracking-wider text-[#FF9933] mb-3">Principal's Message</div>
                  <ReadMoreText text={databaseAbout?.principalMessage || "No principal message has been added yet."} limit={260} alignActionRight className="mb-4 text-[15px] italic leading-relaxed text-white/90" />
                  {databaseAbout?.principal?.name && <div className="text-[14px] font-bold text-white">— {databaseAbout.principal.name}</div>}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar: Notices & Circulars */}
          <aside className="reveal">
            <div className="bg-white border border-slate-100 rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden sticky top-4">
              <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-slate-100">
                <h3 className="text-[18px] font-extrabold text-[#0b1f5e] flex items-center gap-2">
                  <span className="bg-amber-50 p-2 rounded-xl text-amber-500"><Icon.Bell className="w-5 h-5" /></span> Notices &amp; Circulars
                </h3>
                <span className="text-[11px] bg-red-50 text-red-500 px-3 py-1 rounded-full font-bold">{homeNotices.filter(n => n.tag === "NEW").length} New</span>
              </div>
              <div className="p-4 space-y-3 max-h-[600px] overflow-y-auto custom-scroll">
                {homeNotices.map((n, i) => (
                  <a key={n._id || n.id || i} href={n.link || "/notices"} target={n.link ? "_blank" : undefined} rel={n.link ? "noreferrer" : undefined} className="group flex items-start gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-all duration-200 cursor-pointer">
                    <StatusPill type={n.tag} />
                    <div className="flex-1">
                      <div className="text-[14px] text-[#0b1f5e] font-semibold leading-snug group-hover:text-indigo-600 transition-colors">{n.title}</div>
                      {n.description && <ReadMoreText text={n.description} limit={150} className="mt-1 text-[12px] leading-relaxed text-slate-500" />}
                      <div className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1.5 font-medium">
                        <Icon.Calendar className="w-3.5 h-3.5" /> {n.date}
                      </div>
                      {n.meta && <div className="mt-1 text-[11px] font-medium text-slate-500">{n.meta}</div>}
                    </div>
                  </a>
                ))}
              </div>
              <div className="px-5 py-4 bg-slate-50 border-t border-slate-100">
                <button type="button" onClick={() => navigate("/notices")} className="w-full text-[14px] font-bold text-[#0b1f5e] hover:text-indigo-600 transition-colors flex items-center justify-center gap-2 bg-white rounded-full py-2 border border-slate-200 hover:border-indigo-200">
                  View All Notices <Icon.ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* ===================== ACADEMIC DEPARTMENTS ===================== */}
      <section className="py-16 bg-white reveal">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-wider mb-4">
              <Icon.GradCap className="w-3.5 h-3.5" /> Academic Departments
            </div>
            <h2 className="text-[32px] sm:text-[40px] font-extrabold text-[#0b1f5e]" style={{ letterSpacing: "-0.02em" }}>
              {databaseDepartments.length ? `${databaseDepartments.length} disciplines. One mission.` : "Nine disciplines. One mission."}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayDepartments.map((d) => (
              <article key={d.name} className="group bg-slate-50 rounded-3xl border border-slate-100 hover:border-indigo-200 hover:bg-white hover:shadow-2xl hover:shadow-indigo-100/50 transition-all duration-300 hover:-translate-y-2 overflow-hidden cursor-pointer" onClick={() => navigate(`/dept/${d.path}`)}>
                <div className="relative h-52 overflow-hidden rounded-t-3xl">
                  <img src={d.img} alt={d.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
                  <div className="absolute bottom-4 left-4 bg-white/20 backdrop-blur-md text-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full border border-white/30">Department</div>
                </div>
                <div className="p-6">
                  <h3 className="text-[20px] font-extrabold text-[#0b1f5e] mb-2 group-hover:text-indigo-600 transition-colors">{d.name}</h3>
                  {d.desc && <ReadMoreText text={d.desc} limit={190} alignActionRight className="text-[14px] text-slate-500 leading-relaxed mb-4" />}
                  <span className="inline-flex items-center gap-2 text-[14px] font-bold text-indigo-600 group-hover:gap-3 transition-all">
                    Know More <Icon.ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {databaseFacilities.length > 0 && <section className="reveal bg-[#f8fafc] py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="mb-10 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[12px] font-bold uppercase tracking-wider text-emerald-700"><Icon.Building className="h-3.5 w-3.5" /> Campus Facilities</div>
            <h2 className="text-[32px] font-extrabold text-[#0b1f5e] sm:text-[40px]" style={{ letterSpacing: "-0.02em" }}>Explore our campus resources.</h2>
          </div>
          <div className="grid auto-rows-fr gap-6 md:grid-cols-2 lg:grid-cols-3">
            {databaseFacilities.map((facility) => {
              const location = facility.location ? [facility.location.type, facility.location.place, facility.location.floor, facility.location.room].filter(Boolean).join(" · ") : "";
              const featureList = normalizeFacilityFeatures(facility.features);
              return <article key={facility._id || facility.name} className="flex h-full min-h-[240px] flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                <div className="flex flex-1 flex-col p-5">
                  {facility.category && <span className="mb-2 inline-flex w-fit rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">{facility.category}</span>}
                  <h3 className="min-h-14 text-[18px] font-extrabold leading-snug text-[#0b1f5e]">{facility.name}</h3>
                  {facility.description && <ReadMoreText text={facility.description} limit={200} className="mt-2 text-[13px] leading-6 text-slate-600" />}
                  {location && <p className="mt-3 text-[12px] font-medium text-slate-500">{location}</p>}
                  {facility.availability && <p className="mt-1 text-[11px] text-slate-500">{[facility.availability.status, facility.availability.days?.join(", "), facility.availability.openingTime && facility.availability.closingTime ? `${facility.availability.openingTime}–${facility.availability.closingTime}` : facility.availability.openingTime || facility.availability.closingTime].filter(Boolean).join(" · ")}</p>}
                  {featureList.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-[12px] text-slate-600">{featureList.map((feature, index) => <li key={index}>{feature}</li>)}</ul>}
                  {facility.inCharge?.name && <p className="mt-3 text-[12px] text-slate-600">In charge: {facility.inCharge.name}{facility.inCharge.designation ? ` · ${facility.inCharge.designation}` : ""}</p>}
                  {(facility.contact?.phone || facility.contact?.email || facility.contact?.additionalInfo) && <p className="mt-2 text-[12px] text-slate-500">{[facility.contact.phone, facility.contact.email, facility.contact.additionalInfo].filter(Boolean).join(" · ")}</p>}
                </div>
              </article>;
            })}
          </div>
        </div>
      </section>}

      {/* ============ STYLES (keyframes + reveal) ============ */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

        .reveal { opacity: 0; transform: translateY(30px); transition: opacity 0.7s ease, transform 0.7s ease; }
        .reveal.in { opacity: 1; transform: translateY(0); }

        @keyframes gpm-kenburns {
          0% { transform: scale(1.0) translate(0, 0); }
          100% { transform: scale(1.1) translate(-1%, -1%); }
        }
        .gpm-kenburns { animation: gpm-kenburns 15s ease-out forwards; }

        @keyframes gpm-fadeup {
          0% { opacity: 0; transform: translateY(28px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .gpm-fadeup { animation: gpm-fadeup 0.9s cubic-bezier(.2,.7,.2,1) both; }

        @keyframes gpm-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .gpm-marquee { animation: gpm-marquee 50s linear infinite; will-change: transform; }
        .gpm-marquee:hover { animation-play-state: paused; }

        @keyframes gpm-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.4); opacity: 0.6; }
        }
        .gpm-pulse { animation: gpm-pulse 1.2s ease-in-out infinite; }

        html { scroll-behavior: smooth; }
        
        .custom-scroll::-webkit-scrollbar { width: 6px; }
        .custom-scroll::-webkit-scrollbar-track { background: transparent; }
        .custom-scroll::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scroll::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
}
