import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  GraduationCap,
  Users,
  FlaskConical,
  BookOpen,
  Target,
  Eye,
  Phone,
  Mail,
  ArrowRight,
  Cpu,
  Building2,
  Wrench,
  CircuitBoard,
  FlaskRound,
  Atom,
  BookMarked,
  Hand,
  FileText,
  UserRound,
} from "lucide-react";
import api from "../../services/api";
import { departmentRouteId, getFacultyImageUrl, unwrapApiData } from "../../services/publicContent";

function normalizeFacilityFeatures(features) {
  return (Array.isArray(features) ? features : [features])
    .flatMap((feature) => String(feature || "").split(/[\r\n•●▪◦]+/))
    .map((feature) => feature.trim())
    .filter(Boolean);
}

function FacultyPhoto({ src, name }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        role="img"
        aria-label={`${name || "Faculty member"} profile photo unavailable`}
        className="grid h-16 w-16 flex-shrink-0 place-items-center rounded-full border-2 border-white bg-slate-100 text-slate-400 shadow-sm"
      >
        <UserRound size={25} strokeWidth={1.5} aria-hidden="true" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={`${name || "Faculty member"} portrait`}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-16 w-16 flex-shrink-0 rounded-full border-2 border-white bg-slate-100 object-cover shadow-sm"
    />
  );
}

function ExpandableText({ text, lines = 3 }) {
  const [expanded, setExpanded] = useState(false);
  const content = typeof text === "string" ? text : "";
  const needsToggle = content.length > 150;

  if (!content) return null;

  return (
    <div>
      <p
        style={needsToggle && !expanded ? {
          display: "-webkit-box",
          WebkitBoxOrient: "vertical",
          WebkitLineClamp: lines,
          overflow: "hidden",
        } : undefined}
      >
        {content}
      </p>
      {needsToggle && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="mt-1 ml-auto block text-right text-[12px] font-semibold text-sky-700 hover:text-sky-900 hover:underline"
          aria-expanded={expanded}
        >
          {expanded ? "Read less" : "Read more"}
        </button>
      )}
    </div>
  );
}

function ExpandableList({ items, previewCount = 3 }) {
  const [expanded, setExpanded] = useState(false);
  const visibleItems = expanded ? items : items.slice(0, previewCount);
  return <div>
    <ul className="list-disc space-y-2 pl-5 text-[13px] leading-relaxed text-gray-600">{visibleItems.map((item, index) => <li key={index}>{item}</li>)}</ul>
    {items.length > previewCount && <button type="button" onClick={() => setExpanded((value) => !value)} className="mt-2 block w-full text-right text-[12px] font-semibold text-sky-700 hover:text-sky-900 hover:underline" aria-expanded={expanded}>{expanded ? "Read less" : "Read more"}</button>}
  </div>;
}

function facultyTitles(member) {
  const rawTitles = Array.isArray(member.designations) ? member.designations : [member.designation || ""];
  const joinedTitles = rawTitles.join(" ").toLowerCase();
  return [
    /\blecturer\b/.test(joinedTitles) && "Lecturer",
    /\bhod\b|head\s+of\s+department/.test(joinedTitles) && "HOD",
    /\bprincipal\b/.test(joinedTitles) && "Principal",
    /\bdean\b/.test(joinedTitles) && "Dean",
  ].filter(Boolean).join(", ");
}

export default function DepartmentPage() {
  // FIXED: Get deptId directly from the URL parameter using React Router
  const { deptId } = useParams();
  const navigate = useNavigate();
  const [databaseDepartment, setDatabaseDepartment] = useState(null);
  const [databaseFaculty, setDatabaseFaculty] = useState([]);
  const [databaseFacilities, setDatabaseFacilities] = useState([]);
  const [databaseSubjects, setDatabaseSubjects] = useState([]);
  const [loadedCollections, setLoadedCollections] = useState({ departments: false, faculty: false, facilities: false, subjects: false });

  useEffect(() => {
    let active = true;
    const departmentInput = deptId.replace(/^dept-/, "").replace(/-/g, " ");
    Promise.allSettled([api.get(`/department/find/${encodeURIComponent(departmentInput)}`), api.get("/faculty"), api.get("/subject")]).then(async (results) => {
      if (!active) return;
      let departments = results[0].status === "fulfilled" ? unwrapApiData(results[0].value) : null;
      if (!departments) {
        try {
          departments = unwrapApiData(await api.get("/department"));
        } catch {
          departments = null;
        }
      }
      const faculty = results[1].status === "fulfilled" ? unwrapApiData(results[1].value) : null;
      const subjects = results[2].status === "fulfilled" ? unwrapApiData(results[2].value) : null;
      setLoadedCollections({
        departments: Array.isArray(departments),
        faculty: Array.isArray(faculty),
        facilities: false,
        subjects: Array.isArray(subjects),
      });
      if (!Array.isArray(departments)) return;

      const match = Array.isArray(departments)
        ? departments.find((department) => departmentRouteId(department) === deptId)
        : departmentRouteId(departments) === deptId ? departments : null;
      if (!match) {
        setDatabaseDepartment(null);
        setDatabaseFaculty([]);
        setDatabaseFacilities([]);
        setDatabaseSubjects([]);
        return;
      }
      setDatabaseDepartment(match);

      const departmentId = String(match._id || match.id || "");
      const matchesDepartment = (entry) => {
        const linked = entry?.department;
        return String(linked?._id || linked?.id || linked || "") === departmentId ||
          (typeof linked === "object" && linked?.name?.trim().toLowerCase() === match.name?.trim().toLowerCase()) ||
          (typeof linked === "string" && linked.trim().toLowerCase() === match.name?.trim().toLowerCase());
      };
      if (Array.isArray(faculty)) setDatabaseFaculty(faculty.filter(matchesDepartment));
      try {
        const facilitiesResponse = await api.get(`/facility/department/${encodeURIComponent(departmentId)}`);
        const facilities = unwrapApiData(facilitiesResponse);
        if (active && Array.isArray(facilities)) {
          setDatabaseFacilities(facilities);
          setLoadedCollections((previous) => ({ ...previous, facilities: true }));
        }
      } catch {
        if (active) setDatabaseFacilities([]);
      }
      if (Array.isArray(subjects)) {
        const matchNames = [match.name, match.code, deptId.replace(/^dept-/, "")].filter(Boolean).map((value) => String(value).trim().toLowerCase());
        setDatabaseSubjects(subjects.filter((subject) => !subject.departments?.length || subject.departments.some((name) => matchNames.includes(String(name).trim().toLowerCase()))));
      }
    });
    return () => { active = false; };
  }, [deptId]);

  const missing = "----";
  const textValue = (value) => value === undefined || value === null || String(value).trim() === "" ? missing : String(value);
  const data = {
    name: textValue(databaseDepartment?.name),
    hindiName: missing,
    icon: Building2,
    established: textValue(databaseDepartment?.established),
    intake: databaseDepartment?.intake === undefined || databaseDepartment?.intake === null ? missing : String(databaseDepartment.intake),
    desc: textValue(databaseDepartment?.description),
    vision: textValue(databaseDepartment?.vision),
    mission: Array.isArray(databaseDepartment?.mission) && databaseDepartment.mission.length
      ? databaseDepartment.mission.filter(Boolean)
      : databaseDepartment?.mission ? [String(databaseDepartment.mission)] : [missing],
    faculty: databaseFaculty.map((member) => ({
      name: member.name,
      role: facultyTitles(member),
      image: getFacultyImageUrl(member, api.defaults.baseURL),
      qualification: member.qualification || [],
      specialization: member.specialization || [],
      phone: member.phone || missing,
      office: member.office || missing,
      bio: member.bio || "",
    })),
    labs: databaseFacilities.map((facility) => ({
      name: facility.name,
      category: facility.category || missing,
      desc: facility.description || missing,
      image: facility.images?.[0] || "",
      location: facility.location ? [facility.location.type, facility.location.place, facility.location.floor, facility.location.room].filter(Boolean).join(" · ") || missing : missing,
      availability: facility.availability || null,
      contact: facility.contact || null,
      features: normalizeFacilityFeatures(facility.features),
      inCharge: facility.inCharge || null,
    })),
    peo: Array.isArray(databaseDepartment?.peo) && databaseDepartment.peo.length ? databaseDepartment.peo.filter(Boolean) : [missing],
    po: Array.isArray(databaseDepartment?.po) && databaseDepartment.po.length ? databaseDepartment.po.filter(Boolean) : [missing],
    pso: Array.isArray(databaseDepartment?.pso) && databaseDepartment.pso.length ? databaseDepartment.pso.filter(Boolean) : [missing],
  };
  const DeptIcon = data.icon || Building2;

  // Helper for routing
  const onNavigate = (path) => {
    if (path === "home") {
      navigate("/");
    } else if (path.startsWith("dept-")) {
      navigate(`/dept/${path}`);
    } else {
      navigate(`/${path}`);
    }
  };

  return (
    <div className="bg-[#f6f3ea] text-[#0b1f5e] font-roboto min-h-screen" style={{ fontFamily: "'Roboto', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&family=Tiro+Devanagari+Hindi&display=swap');
        html { scroll-behavior: smooth; }
      `}</style>

      {/* ===================== HEADER ===================== */}
      <section className="bg-[#0f172b] text-white border-b-4 border-[#FF9933]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-center gap-2 text-[12px] text-white/60 mb-6">
            <button onClick={() => onNavigate("home")} className="hover:text-[#FF9933] transition-colors">Home</button>
            <span>›</span>
            <button onClick={() => onNavigate("academics")} className="hover:text-[#FF9933] transition-colors">Academics</button>
            <span>›</span>
            <span className="text-[#FF9933] font-medium">{data.name}</span>
          </div>
          
          <div className="flex items-center gap-5 border-l-4 border-[#FF9933] pl-5">
            <div className="w-16 h-16 flex items-center justify-center text-[#FF9933] border border-[#FF9933]/30 bg-white/5">
              <DeptIcon className="w-9 h-9" />
            </div>
            <div>
              <h1 className="text-[26px] sm:text-[32px] font-bold leading-tight uppercase tracking-wide">
                {data.name}
              </h1>
              <p className="text-[16px] text-white/80 mt-1" style={{ fontFamily: "'Tiro Devanagari Hindi', sans-serif" }}>
                {data.hindiName}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== STATS STRIP ===================== */}
      <div className="bg-white border-b border-gray-300">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4">
          {[
            { icon: GraduationCap, label: "Established", val: data.established },
            { icon: Users, label: "Intake Capacity", val: String(data.intake).includes("N/A") ? "Core Branch" : data.intake + " Seats" },
            { icon: FlaskConical, label: databaseFacilities.length ? "Facilities" : "Laboratories", val: loadedCollections.facilities ? `${databaseFacilities.length} Items` : missing },
            { icon: BookOpen, label: "Program", val: missing },
          ].map((s, i) => (
            <div
              key={i}
              className={`p-4 flex items-center gap-3 ${i !== 3 ? "md:border-r border-gray-200" : ""} ${i % 2 === 0 ? "border-r border-gray-200" : ""} ${i < 2 ? "border-b md:border-b-0" : ""}`}
            >
              <s.icon className="w-6 h-6 text-[#0b1f5e] flex-shrink-0" />
              <div>
                <div className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">{s.label}</div>
                <div className="text-[16px] font-bold text-[#0b1f5e] leading-none mt-1">{s.val}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===================== MAIN LAYOUT ===================== */}
      <div className="mx-auto grid w-full max-w-[1320px] min-w-0 grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        
        {/* ----------- LEFT MAIN CONTENT ----------- */}
        <main className="contents">
          
          {/* About Section */}
          <section className="order-1 self-start border border-gray-200 bg-white lg:col-start-1 lg:row-start-1">
            <div className="bg-[#0f172b] text-white px-5 py-3 border-b border-gray-200 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#FF9933]" />
              <h2 className="text-[15px] font-bold uppercase tracking-wider">About the Department</h2>
            </div>
            <div className="space-y-4 p-5 sm:p-6">
              <article className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                <h3 className="mb-2 text-[12px] font-bold uppercase tracking-wider text-slate-500">Department overview</h3>
                <p className="text-justify text-[14px] leading-relaxed text-gray-700">{data.desc}</p>
              </article>
              <div className="grid gap-4 md:grid-cols-2">
                <article className="h-full rounded-xl border border-gray-200 p-5">
                  <div className="mb-3 flex items-center gap-2 border-b border-gray-200 pb-2">
                    <Eye className="h-5 w-5 text-[#138808]" />
                    <h3 className="text-[14px] font-bold uppercase text-[#0b1f5e]">Vision</h3>
                  </div>
                  <p className="text-justify text-[13px] leading-relaxed text-gray-600">{data.vision}</p>
                </article>
                <article className="h-full rounded-xl border border-gray-200 p-5">
                  <div className="mb-3 flex items-center gap-2 border-b border-gray-200 pb-2">
                    <Target className="h-5 w-5 text-[#FF9933]" />
                    <h3 className="text-[14px] font-bold uppercase text-[#0b1f5e]">Mission</h3>
                  </div>
                  {Array.isArray(data.mission) ? <ExpandableList items={data.mission} /> : <ExpandableText text={data.mission} lines={4} />}
                </article>
              </div>
            </div>
          </section>

          <section className="order-3 grid gap-5 md:grid-cols-2 lg:col-span-2">
            {[["Program Educational Objectives", data.peo], ["Program Outcomes", data.po], ["Program Specific Outcomes", data.pso]].filter(([, items]) => items.length > 0).map(([title, items]) => <article key={title} className={title === "Program Specific Outcomes" ? "border border-gray-200 bg-white p-5 md:col-span-2" : "border border-gray-200 bg-white p-5"}>
              <h2 className="mb-3 text-[14px] font-bold uppercase tracking-wider text-[#0b1f5e]">{title}</h2>
              <ul className={`list-disc pl-5 text-[13px] leading-relaxed text-gray-600 ${title === "Program Specific Outcomes" ? "grid gap-x-8 gap-y-2 md:grid-cols-2" : "space-y-2"}`}>{items.map((item, index) => <li key={index}>{item}</li>)}</ul>
            </article>)}
          </section>

          <section className="order-4 overflow-hidden border border-gray-200 bg-white lg:col-span-2">
            <div className="flex items-center gap-2 border-b border-gray-200 bg-[#0f172b] px-5 py-3 text-white"><BookMarked className="h-4 w-4 text-[#FF9933]" /><h2 className="text-[15px] font-bold uppercase tracking-wider">Subjects &amp; syllabus</h2></div>
            <div className="grid auto-rows-fr gap-4 p-5 sm:grid-cols-2">
              {databaseSubjects.length ? databaseSubjects.map((subject, index) => {
                const syllabus = (subject.syllabus || []).filter((unit) => String(unit || "").trim() && !/^[-–—]+$/.test(String(unit).trim()));
                const description = String(subject.description || "").trim();
                const types = (subject.type || []).filter((type) => String(type || "").trim() && !/^[-–—]+$/.test(String(type).trim()));
                return <article key={subject._id || index} className="flex h-full flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3">
                    <h3 className="text-[15px] font-bold leading-snug text-[#0b1f5e]">{subject.name || "Subject"}</h3>
                    {types.length > 0 && <span className="rounded-full bg-white px-2.5 py-1 text-right text-[10px] font-semibold text-slate-600">{types.join(" · ")}</span>}
                  </div>
                  {description && !/^[-–—]+$/.test(description) && <p className="mt-3 text-[13px] leading-relaxed text-gray-600">{description}</p>}
                  {syllabus.length > 0 && <div className="mt-4 border-t border-slate-200 pt-3 text-[13px] text-gray-600"><span className="font-semibold text-[#0b1f5e]">Syllabus</span><ul className="mt-2 list-disc space-y-1 pl-5">{syllabus.map((unit, unitIndex) => <li key={unitIndex}>{unit}</li>)}</ul></div>}
                </article>;
              }) : <p className="text-[13px] text-gray-500">No subjects are available for this department.</p>}
            </div>
          </section>

          {/* Labs Section */}
          <section className="order-5 bg-white border border-gray-200 lg:col-span-2">
            <div className="bg-[#0f172b] text-white px-5 py-3 border-b border-gray-200 flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#FF9933]" />
              <h2 className="text-[15px] font-bold uppercase tracking-wider">Laboratories & Facilities</h2>
            </div>
            <div className="grid auto-rows-fr md:grid-cols-2">
              {data.labs.map((lab, i) => (
                <article key={i} className={`flex h-full min-h-[320px] flex-col border-b border-gray-200 p-5 ${i % 2 === 0 ? "md:border-r" : ""}`}>
                  {lab.category && lab.category !== missing && <span className="mb-2 inline-flex w-fit rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">{lab.category}</span>}
                  <h3 className="mb-1.5 min-h-10 text-[14px] font-bold leading-snug text-[#0b1f5e]">{lab.name}</h3>
                  <div className="text-[13px] text-gray-600 leading-relaxed"><ExpandableText text={lab.desc} lines={4} /></div>
                  <p className="mt-2 text-[12px] text-gray-500">Location: {lab.location || missing}</p>
                  <div className="mt-2 text-[12px] text-gray-500">Availability: {lab.availability ? [lab.availability.status, lab.availability.days?.join(", "), [lab.availability.openingTime, lab.availability.closingTime].filter(Boolean).join("–")].filter(Boolean).join(" · ") || missing : missing}</div>
                  <div className="mt-2 text-[12px] text-gray-600"><span className="font-semibold">Features: </span>{lab.features?.length ? <ul className="mt-1 list-disc space-y-1 pl-5">{lab.features.map((feature, featureIndex) => <li key={featureIndex}>{feature}</li>)}</ul> : missing}</div>
                  <p className="mt-2 text-[12px] text-gray-600">In charge: {lab.inCharge?.name || missing}{lab.inCharge?.designation ? ` · ${lab.inCharge.designation}` : ""}{lab.inCharge?.contact ? ` · ${lab.inCharge.contact}` : ""}</p>
                  <p className="mt-2 text-[12px] text-gray-600">Contact: {[lab.contact?.phone, lab.contact?.email, lab.contact?.additionalInfo].filter(Boolean).join(" · ") || missing}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Faculty Section (Table) */}
          <section className="order-6 bg-white border border-gray-200 overflow-hidden lg:col-span-2">
            <div className="bg-[#0f172b] text-white px-5 py-3 border-b border-gray-200 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#FF9933]" />
              <h2 className="text-[15px] font-bold uppercase tracking-wider">Faculty Members</h2>
            </div>
            <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead className="bg-[#f6f3ea] text-[#0b1f5e] border-b border-gray-200">
                <tr>
                  <th className="text-left p-3 font-semibold border-r border-gray-200 w-12">S.No.</th>
                  <th className="text-left p-3 font-semibold border-r border-gray-200">Name</th>
                  <th className="text-left p-3 font-semibold border-r border-gray-200">Designation</th>
                  <th className="text-left p-3 font-semibold">Office No.</th>
                </tr>
              </thead>
              <tbody>
                {data.faculty.map((f, i) => (
                  <tr key={i} className="border-b border-gray-200 last:border-0 hover:bg-gray-50 transition-colors">
                    <td className="p-3 border-r border-gray-200 text-gray-500 font-medium">{i + 1}.</td>
                    <td className="p-3 border-r border-gray-200 font-medium text-[#0b1f5e]"><span className="flex items-center gap-3"><FacultyPhoto src={f.image} name={f.name} />{f.name}</span></td>
                    <td className="p-3 border-r border-gray-200 text-gray-700">{f.role || missing}</td>
                  <td className="p-3 text-gray-700">{f.office || missing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </section>
        </main>

        {/* ----------- RIGHT SIDEBAR ----------- */}
        <aside className="order-2 space-y-6 lg:col-start-2 lg:row-start-1">
          
          {/* Contact Box */}
          <div className="bg-white border border-gray-200">
            <div className="bg-[#0f172b] text-white px-4 py-3 border-b border-gray-200 flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#FF9933]" />
              <h3 className="text-[14px] font-bold uppercase tracking-wider">Contact Info</h3>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div className="flex items-start gap-3 text-gray-700">
                <Building2 className="w-4 h-4 text-[#FF9933] flex-shrink-0 mt-0.5" />
                <span>{missing}</span>
              </div>
              <div className="flex items-start gap-3 text-gray-700">
                <Mail className="w-4 h-4 text-[#FF9933] flex-shrink-0 mt-0.5" />
                <span>{missing}</span>
              </div>
            </div>
            <div className="border-t border-gray-200 p-4">
              <button onClick={() => onNavigate("home")} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0f172b] text-white text-[13px] font-semibold hover:bg-[#FF9933] hover:text-[#0b1f5e] transition-colors uppercase tracking-wider">
                Back to Home <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </aside>
      </div>
    </div>
  );
}
