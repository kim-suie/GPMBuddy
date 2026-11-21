import { useEffect, useState } from "react";
import api from "../../../services/api";
import { unwrapApiData } from "../../../services/publicContent";
import {
  BookOpen,
  GraduationCap,
  Clock,
  Download,
  CalendarDays,
  ClipboardList,
  Award,
  FileText,
  PenTool,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function AcademicsPage({ onNavigate }) {
  const [databaseAcademic, setDatabaseAcademic] = useState(null);
  const [databaseSubjects, setDatabaseSubjects] = useState([]);
  const [subjectTypes, setSubjectTypes] = useState([]);
  const [subjectDepartments, setSubjectDepartments] = useState([]);
  const [subjectSearch, setSubjectSearch] = useState("");
  const [subjectType, setSubjectType] = useState("");
  const [subjectDepartment, setSubjectDepartment] = useState("");

  useEffect(() => {
    let active = true;
    Promise.allSettled([api.get("/academics"), api.get("/subject"), api.get("/subject/getSubjectTypes"), api.get("/subject/getDepartmentNames")]).then(([academicResult, subjectsResult, typesResult, departmentsResult]) => {
      if (!active) return;
      if (academicResult.status === "fulfilled") {
        const data = unwrapApiData(academicResult.value);
        if (data && typeof data === "object") setDatabaseAcademic(data);
      }
      if (subjectsResult.status === "fulfilled") {
        const data = unwrapApiData(subjectsResult.value);
        if (Array.isArray(data)) setDatabaseSubjects(data);
      }
      if (typesResult.status === "fulfilled") {
        const data = unwrapApiData(typesResult.value);
        if (Array.isArray(data)) setSubjectTypes(data);
      }
      if (departmentsResult.status === "fulfilled") {
        const data = unwrapApiData(departmentsResult.value);
        if (Array.isArray(data)) setSubjectDepartments(data);
      }
    });
    return () => { active = false; };
  }, []);

  const filteredSubjects = databaseSubjects.filter((subject) => {
    const query = subjectSearch.trim().toLowerCase();
    const matchesSearch = !query || [subject.name, subject.description, ...(subject.syllabus || [])].some((value) => String(value || "").toLowerCase().includes(query));
    const matchesType = !subjectType || subject.type?.some((type) => type.toLowerCase() === subjectType.toLowerCase());
    const matchesDepartment = !subjectDepartment || !subject.departments?.length || subject.departments.some((department) => (typeof department === "string" ? department : department?.name)?.toLowerCase() === subjectDepartment.toLowerCase());
    return matchesSearch && matchesType && matchesDepartment;
  });

  const admission = databaseAcademic?.admission;
  const databaseEligibility = Array.isArray(admission?.eligibility) ? admission.eligibility.filter((item) => item?.title || item?.description) : [];
  const databaseExamination = databaseAcademic?.examination;
  const examItems = [
    ...(Array.isArray(databaseExamination?.rules) ? databaseExamination.rules : []),
    ...(Array.isArray(databaseExamination?.guidelines) ? databaseExamination.guidelines : []),
  ].filter((item, index, all) => item?.title || item?.description ? all.findIndex((other) => other?.title === item.title && other?.description === item.description) === index : false);
  const evaluationMethods = Array.isArray(databaseExamination?.evaluationMethods) ? databaseExamination.evaluationMethods.filter((item) => item?.title || item?.description) : [];
  const curriculumUrl = databaseAcademic?.curriculum;

  return (
    <div className="bg-[#f6f3ea] text-[#0b1f5e] font-roboto min-h-screen" style={{ fontFamily: "'Roboto', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&family=Tiro+Devanagari+Hindi&display=swap');
        html { scroll-behavior: smooth; }
      `}</style>

      {/* ===================== HERO HEADER ===================== */}
      <section className="bg-slate-900 text-white border-b-4 border-[#FF9933]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-center gap-2 text-[12px] text-white/60 mb-6">
            <button onClick={() => onNavigate("home")} className="hover:text-[#FF9933] transition-colors">Home</button>
            <span>›</span>
            <span className="text-[#FF9933] font-medium">Academics</span>
          </div>
          
          <div className="flex items-center gap-5 border-l-4 border-[#FF9933] pl-5">
            <div className="w-16 h-16 flex items-center justify-center text-[#FF9933] border border-[#FF9933]/30 bg-white/5">
              <BookOpen className="w-9 h-9" />
            </div>
            <div>
              <h1 className="text-[26px] sm:text-[32px] font-bold leading-tight uppercase tracking-wide">
                Academics & Curriculum
              </h1>
              <p className="text-[16px] text-white/80 mt-1" style={{ fontFamily: "'Tiro Devanagari Hindi', sans-serif" }}>
                शैक्षणिक विभाग और पाठ्यक्रम
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== QUICK STATS ===================== */}
      <div className="bg-white border-b border-gray-300">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4">
          {[
            { icon: Clock, label: "Program Duration", val: "3 Years" },
            { icon: GraduationCap, label: "Semester System", val: "6 Semesters" },
            { icon: Award, label: "Affiliated To", val: "SBTE Bihar" },
            { icon: CheckCircle2, label: "Approvals", val: "AICTE & Govt." },
          ].map((s, i) => (
            <div
              key={i}
              className={`p-4 flex items-center gap-3 ${i !== 3 ? "md:border-r border-gray-200" : ""} ${i % 2 === 0 ? "border-r border-gray-200" : ""} ${i < 2 ? "border-b md:border-b-0" : ""}`}
            >
              <s.icon className="w-6 h-6 text-[#0b1f5e] flex-shrink-0" />
              <div>
                <div className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">{s.label}</div>
                <div className="text-[15px] font-bold text-[#0b1f5e] leading-none mt-1">{s.val}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===================== MAIN LAYOUT ===================== */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 grid lg:grid-cols-[1fr_320px] gap-8">
        
        {/* ----------- LEFT MAIN CONTENT ----------- */}
        <main className="space-y-8">
          
          {/* Admission & Eligibility */}
          <section className="bg-white border border-gray-200">
            <div className="bg-[#0f172b] text-white px-5 py-3 border-b border-gray-200 flex items-center gap-2">
              <PenTool className="w-4 h-4 text-[#FF9933]" />
              <h2 className="text-[15px] font-bold uppercase tracking-wider">{admission?.title || "Admission Process & Eligibility"}</h2>
            </div>
            <div className="p-6 grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-[16px] font-bold text-[#0b1f5e] mb-3 border-b border-gray-200 pb-2">Eligibility Criteria</h3>
                {admission?.description && <p className="mb-3 text-[14px] leading-relaxed text-gray-600">{admission.description}</p>}
                <ul className="space-y-2 text-[14px] text-gray-700 text-justify">
                  {databaseEligibility.length ? databaseEligibility.map((item, index) => <li key={index} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-[#138808] flex-shrink-0 mt-1" /><span>{item.title}{item.description ? `: ${item.description}` : ""}</span></li>) : <>
                    <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-[#138808] flex-shrink-0 mt-1" /> Passed 10th (Matriculation) from a recognized board.</li>
                    <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-[#138808] flex-shrink-0 mt-1" /> Minimum 35% marks in 10th board examination.</li>
                    <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-[#138808] flex-shrink-0 mt-1" /> Medical fitness certificate as per norms.</li>
                    <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-[#138808] flex-shrink-0 mt-1" /> Must qualify the Diploma Certificate Entrance Competitive Examination (DCECE) conducted by BCECEB.</li>
                  </>}
                </ul>
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-[#0b1f5e] mb-3 border-b border-gray-200 pb-2">Reservation Policy</h3>
                <p className="text-[14px] text-gray-700 text-justify mb-4">
                  Reservations are strictly followed as per the Government of Bihar norms:
                </p>
                <div className="space-y-1.5 text-[13px] font-medium text-gray-700">
                  <div className="flex justify-between bg-[#f6f3ea] px-3 py-1.5"><span>EWS (Economically Weaker Section)</span><span className="text-[#0b1f5e]">10%</span></div>
                  <div className="flex justify-between bg-[#f6f3ea] px-3 py-1.5"><span>SC (Scheduled Castes)</span><span className="text-[#0b1f5e]">16%</span></div>
                  <div className="flex justify-between bg-[#f6f3ea] px-3 py-1.5"><span>ST (Scheduled Tribes)</span><span className="text-[#0b1f5e]">1%</span></div>
                  <div className="flex justify-between bg-[#f6f3ea] px-3 py-1.5"><span>OBC (Backward Classes)</span><span className="text-[#0b1f5e]">12%</span></div>
                  <div className="flex justify-between bg-[#f6f3ea] px-3 py-1.5"><span>BC (Extremely Backward)</span><span className="text-[#0b1f5e]">18%</span></div>
                  <div className="flex justify-between bg-[#f6f3ea] px-3 py-1.5"><span>Women (Horizontal)</span><span className="text-[#0b1f5e]">3%</span></div>
                  <div className="flex justify-between bg-[#f6f3ea] px-3 py-1.5"><span>Disabled Quota</span><span className="text-[#0b1f5e]">3%</span></div>
                </div>
              </div>
              {(admission?.steps?.length || admission?.requiredDocuments?.length || admission?.fees?.length || admission?.officialLink) && <div className="md:col-span-2 grid gap-6 border-t border-gray-200 pt-5 md:grid-cols-2">
                {admission?.steps?.length > 0 && <div><h3 className="mb-3 border-b border-gray-200 pb-2 text-[16px] font-bold text-[#0b1f5e]">Admission steps</h3><ol className="list-decimal space-y-2 pl-5 text-[14px] text-gray-700">{admission.steps.map((step, index) => <li key={index}><b>{step.title}</b>{step.description ? ` — ${step.description}` : ""}</li>)}</ol></div>}
                <div className="space-y-5">
                  {admission.requiredDocuments?.length > 0 && <div><h3 className="mb-2 text-[14px] font-bold text-[#0b1f5e]">Required documents</h3><ul className="list-disc space-y-1 pl-5 text-[13px] text-gray-700">{admission.requiredDocuments.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
                  {admission.fees?.length > 0 && <div><h3 className="mb-2 text-[14px] font-bold text-[#0b1f5e]">Fees</h3><ul className="space-y-1 text-[13px] text-gray-700">{admission.fees.map((item, index) => <li key={index}>{item.description}{item.amount ? ` — ${item.amount}` : ""}{item.mode ? ` (${item.mode})` : ""}</li>)}</ul></div>}
                  {admission.officialLink && <a href={admission.officialLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[13px] font-bold text-blue-700 underline">Official admission information</a>}
                </div>
              </div>}
            </div>
          </section>

          {["registration", "enrollment"].map((key) => {
            const process = databaseAcademic?.[key];
            if (!process || !(process.description || process.steps?.description || process.fees?.amount || process.officialLink || process.steps?.officialLink)) return null;
            return <section key={key} className="border border-gray-200 bg-white">
              <div className="flex items-center gap-2 border-b border-gray-200 bg-[#0f172b] px-5 py-3 text-white"><FileText className="h-4 w-4 text-[#FF9933]" /><h2 className="text-[15px] font-bold uppercase tracking-wider">{process.title || `${key} Process`}</h2></div>
              <div className="space-y-3 p-5 text-[14px] text-gray-700">
                {process.description && <p>{process.description}</p>}
                {process.steps?.description && <p>{process.steps.description}</p>}
                {process.fees?.amount && <p><b>Fee:</b> {process.fees.amount}{process.fees.mode ? ` (${process.fees.mode})` : ""}</p>}
                {(process.officialLink || process.steps?.officialLink) && <a href={process.officialLink || process.steps.officialLink} target="_blank" rel="noreferrer" className="inline-block font-bold text-blue-700 underline">Official details</a>}
              </div>
            </section>;
          })}

          {/* Syllabus Table */}
          <section className="bg-white border border-gray-200 overflow-hidden">
            <div className="bg-[#0f172b] text-white px-5 py-3 border-b border-gray-200 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#FF9933]" />
              <h2 className="text-[15px] font-bold uppercase tracking-wider">{databaseSubjects.length ? "Subjects & Syllabus" : "Syllabus & Curriculum Structure"}</h2>
            </div>
            {databaseSubjects.length ? <div>
              <div className="grid gap-3 border-b border-gray-100 p-4 sm:grid-cols-3">
                <input value={subjectSearch} onChange={(event) => setSubjectSearch(event.target.value)} placeholder="Search subjects and syllabus" className="rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                <select value={subjectDepartment} onChange={(event) => setSubjectDepartment(event.target.value)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"><option value="">All departments</option>{subjectDepartments.map((department) => <option key={department} value={department}>{department}</option>)}</select>
                <select value={subjectType} onChange={(event) => setSubjectType(event.target.value)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"><option value="">All subject types</option>{subjectTypes.map((type) => <option key={type} value={type}>{type}</option>)}</select>
              </div>
              <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-[13px]">
                <thead className="border-b border-gray-200 bg-[#f6f3ea] text-[#0b1f5e]"><tr><th className="p-3 text-left">Subject</th><th className="p-3 text-left">Departments</th><th className="p-3 text-left">Type</th><th className="p-3 text-left">Description / Syllabus</th></tr></thead>
                <tbody>{filteredSubjects.map((subject, index) => { const syllabus = (subject.syllabus || []).filter((unit) => String(unit || "").trim() && !/^[-–—]+$/.test(String(unit).trim())); const description = String(subject.description || "").trim(); return <tr key={subject._id || index} className="border-b border-gray-200 align-top hover:bg-gray-50"><td className="p-3 font-bold text-[#0b1f5e]">{subject.name}</td><td className="p-3 text-gray-700">{subject.departments?.length ? subject.departments.map((department) => typeof department === "string" ? department : department?.name || department?.code).filter(Boolean).join(", ") : "All departments"}</td><td className="p-3 text-gray-700">{subject.type?.join(", ") || "—"}</td><td className="p-3 text-gray-700">{description && !/^[-–—]+$/.test(description) && <p>{description}</p>}{syllabus.length > 0 && <ul className="mt-1 list-disc space-y-1 pl-5">{syllabus.map((unit, unitIndex) => <li key={unitIndex}>{unit}</li>)}</ul>}</td></tr>; })}</tbody>
              </table>
              </div>
              {curriculumUrl && <div className="border-t border-gray-100 p-5 text-[14px] leading-7 text-gray-700">{/^https?:\/\//i.test(curriculumUrl) ? <a href={curriculumUrl} target="_blank" rel="noreferrer" className="font-bold text-blue-700 underline">Open curriculum and syllabus</a> : <p className="whitespace-pre-line">{curriculumUrl}</p>}</div>}
            </div> : curriculumUrl ? <div className="p-6 text-[14px] leading-7 text-gray-700">{/^https?:\/\//i.test(curriculumUrl) ? <a href={curriculumUrl} target="_blank" rel="noreferrer" className="font-bold text-blue-700 underline">Open curriculum and syllabus</a> : <p className="whitespace-pre-line">{curriculumUrl}</p>}</div> : <p className="p-6 text-sm text-gray-500">No subject or curriculum records are available yet.</p>}
          </section>

          {/* Academic Calendar */}
          <section className="bg-white border border-gray-200">
            <div className="bg-[#0f172b] text-white px-5 py-3 border-b border-gray-200 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[#FF9933]" />
              <h2 className="text-[15px] font-bold uppercase tracking-wider">Academic Calendar</h2>
            </div>
            {databaseAcademic?.academicCalendar ? <div className="whitespace-pre-line p-5 text-[14px] leading-7 text-gray-700">{/^https?:\/\//i.test(databaseAcademic.academicCalendar) ? <a href={databaseAcademic.academicCalendar} target="_blank" rel="noreferrer" className="font-bold text-blue-700 underline">Open academic calendar</a> : databaseAcademic.academicCalendar}</div> : <p className="p-5 text-sm text-gray-500">No academic calendar has been added yet.</p>}
          </section>

        </main>

        {/* ----------- RIGHT SIDEBAR ----------- */}
        <aside className="space-y-6">
          
          {/* Examination Rules Box */}
          <div className="bg-white border border-gray-200">
            <div className="bg-[#0f172b] text-white px-4 py-3 border-b border-gray-200 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#FF9933]" />
              <h3 className="text-[14px] font-bold uppercase tracking-wider">{databaseExamination?.title || "Examination Rules"}</h3>
            </div>
            <div className="p-5 text-[13px] text-gray-700 space-y-3">
              {databaseExamination?.description && <p>{databaseExamination.description}</p>}
              {examItems.length ? examItems.map((item, index) => <p key={index} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-[#138808] flex-shrink-0 mt-0.5" /><span><b>{item.title}</b>{item.description ? ` — ${item.description}` : ""}</span></p>) : <>
                <p className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-[#138808] flex-shrink-0 mt-0.5" /> Minimum 75% attendance required to appear in SBTE exams.</p>
                <p className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-[#138808] flex-shrink-0 mt-0.5" /> Internal assessment carries 20% marks; External exam carries 80%.</p>
                <p className="flex gap-2"><AlertCircle className="w-4 h-4 text-[#FF9933] flex-shrink-0 mt-0.5" /> Use of unfair means in exams leads to disqualification as per SBTE norms.</p>
              </>}
              {evaluationMethods.length > 0 && <div className="border-t border-gray-100 pt-3">
                <h4 className="mb-2 font-bold text-[#0b1f5e]">Evaluation methods</h4>
                {evaluationMethods.map((item, index) => <p key={index} className="mb-2">{item.title && <b>{item.title}{item.description ? ": " : ""}</b>}{item.description}</p>)}
              </div>}
              {databaseExamination?.officialLink && <a href={databaseExamination.officialLink} target="_blank" rel="noreferrer" className="inline-block pt-1 font-bold text-blue-700 underline">Official examination information</a>}
            </div>
          </div>

          {databaseAcademic?.disciplinaryRules && <div className="border border-gray-200 bg-white">
            <div className="flex items-center gap-2 border-b border-gray-200 bg-[#0f172b] px-4 py-3 text-white"><AlertCircle className="h-4 w-4 text-[#FF9933]" /><h3 className="text-[14px] font-bold uppercase tracking-wider">Disciplinary Rules</h3></div>
            <div className="whitespace-pre-line p-5 text-[13px] leading-relaxed text-gray-700">{databaseAcademic.disciplinaryRules}</div>
          </div>}

          {/* Academic Resources Box */}
          <div className="bg-white border border-gray-200">
            <div className="bg-[#0f172b] text-white px-4 py-3 border-b border-gray-200 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#FF9933]" />
              <h3 className="text-[14px] font-bold uppercase tracking-wider">Resources</h3>
            </div>
            <ul className="divide-y divide-gray-100">
              {["SBTE Bihar Official Portal", "AICTE Approvals", "Previous Year Papers", "E-Library & Journals", "Anti-Ragging Undertaking", "Scholarship Schemes"].map((l) => (
                <li key={l}>
                  <a href="#" className="flex items-center gap-2 p-3 text-[13px] text-gray-700 hover:bg-gray-50 hover:text-[#0b1f5e] transition-colors">
                    <span className="text-[#FF9933]">›</span> {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Box */}
          <div className="bg-white border border-gray-200">
            <div className="bg-[#0f172b] text-white px-4 py-3 border-b border-gray-200 flex items-center gap-2">
              <PenTool className="w-4 h-4 text-[#FF9933]" />
              <h3 className="text-[14px] font-bold uppercase tracking-wider">Academic Cell</h3>
            </div>
            <div className="p-5 space-y-3 text-[13px] text-gray-700">
              <p className="font-bold text-[#0b1f5e]">Office of the Academic Registrar</p>
              <p>Government Polytechnic, Muzaffarpur</p>
              <p>Phone: +91 6212 280 042</p>
              <p>Email: academics@gpmuzaffarpur.ac.in</p>
            </div>
            <div className="border-t border-gray-200 p-4">
              <button onClick={() => onNavigate("home")} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0f172b] text-white text-[13px] font-semibold hover:bg-[#FF9933] hover:text-[#0b1f5e] transition-colors uppercase tracking-wider">
                Back to Home
              </button>
            </div>
          </div>

        </aside>
      </div>
    </div>
  );
}
