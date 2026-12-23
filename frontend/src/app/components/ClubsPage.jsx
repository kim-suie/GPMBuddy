import { useEffect, useState } from "react";
import { Users, RefreshCw } from "lucide-react";
import api from "../../services/api";
import { unwrapApiData } from "../../services/publicContent";

export default function ClubsPage() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadClubs = () => { 
    setLoading(true);
    setError("");
    api.get("/club").then((response) => {
      const data = unwrapApiData(response);
      if (!Array.isArray(data)) throw new Error("The clubs API returned an unexpected response.");
      setClubs(data.filter((club) => club.isActive !== false));
    }).catch((requestError) => {
      setClubs([]);
      setError(requestError.response?.status === 404
        ? "The clubs API is not available on the server. No club records can be loaded."
        : requestError.response?.data?.message || requestError.message || "Could not load clubs.");
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadClubs(); }, []);

  return <section className="min-h-[65vh] bg-slate-50 px-4 py-12 text-slate-900 sm:px-6">
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div><p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">Campus life</p><h1 className="mt-2 text-3xl font-extrabold">Student Clubs</h1><p className="mt-2 max-w-2xl text-slate-600">Explore active clubs, their activities and achievements.</p></div>
        <button type="button" onClick={loadClubs} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 disabled:opacity-60"><RefreshCw size={16} /> Refresh</button>
      </div>
      {loading ? <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">Loading clubs…</p>
        : error ? <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950"><h2 className="font-bold">Clubs are unavailable</h2><p className="mt-2 text-sm">{error}</p></div>
          : clubs.length === 0 ? <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">No active clubs have been added yet.</p>
            : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{clubs.map((club) => <article key={club._id || club.code} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {club.logo && <img src={club.logo} alt={`${club.name} logo`} className="h-40 w-full object-cover" />}
              <div className="p-5"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Users size={20} /></span><div><h2 className="font-bold">{club.name}</h2><p className="text-xs text-slate-500">{club.category}{club.code ? ` · ${club.code}` : ""}</p></div></div>
                {club.description && <p className="mt-4 text-sm leading-relaxed text-slate-600">{club.description}</p>}
                {club.vision && <p className="mt-3 text-sm text-slate-600"><b>Vision:</b> {club.vision}</p>}
                {club.activities?.length > 0 && <div className="mt-4"><h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Activities</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">{club.activities.map((activity, index) => <li key={index}>{activity}</li>)}</ul></div>}
                {club.achievements?.length > 0 && <div className="mt-4"><h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Achievements</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">{club.achievements.map((achievement, index) => <li key={index}>{achievement}</li>)}</ul></div>}
              </div>
            </article>)}</div>}
    </div>
  </section>;
}
