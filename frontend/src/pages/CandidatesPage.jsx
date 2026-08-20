import { useEffect, useMemo, useState } from 'react'
import { BookOpen, FileCheck2, MapPin, Search, Sparkles } from 'lucide-react'
import api, { apiError } from '../api/client'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import PageHeader from '../components/PageHeader'

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => { api.get('/candidates').then(({ data }) => setCandidates(data)).catch((err) => setError(apiError(err))).finally(() => setLoading(false)) }, [])
  const filtered = useMemo(() => candidates.filter((candidate) => `${candidate.fullName} ${candidate.headline} ${candidate.location} ${candidate.skills.join(' ')}`.toLowerCase().includes(query.toLowerCase())), [candidates, query])
  if (loading) return <LoadingState label="Loading talent pool…" />

  return (
    <>
      <PageHeader eyebrow="Candidate intelligence" title="Talent pool" description="Structured profiles combine candidate-entered information, CV-derived skills, and behavioral dimensions." />
      {error && <div className="alert-error mb-5">{error}</div>}
      <div className="relative mb-6"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input className="field-input bg-white pl-11" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search candidates, locations, or skills…" /></div>
      {!filtered.length ? <EmptyState title="No candidate profiles" message="Candidate profiles will appear after registration." /> : <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">{filtered.map((candidate) => <article className="card p-6" key={candidate.id}><div className="flex items-start gap-4"><div className="avatar avatar-light">{candidate.fullName.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div><div className="min-w-0 flex-1"><h3 className="truncate text-lg font-black text-ink">{candidate.fullName}</h3><p className="mt-1 line-clamp-1 text-sm font-semibold text-slate-500">{candidate.headline || 'Candidate profile'}</p></div><div className="text-right"><div className="text-xl font-black text-teal-dark">{candidate.profileCompletion}%</div><div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Profile</div></div></div><div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-500"><span className="meta-pill"><MapPin size={13} />{candidate.location || 'Not specified'}</span><span className="meta-pill"><BookOpen size={13} />{candidate.yearsExperience} yrs</span>{candidate.cvUploaded && <span className="meta-pill text-emerald-700"><FileCheck2 size={13} />CV parsed</span>}</div><div className="mt-5 flex flex-wrap gap-1.5">{candidate.skills.slice(0, 8).map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div>{candidate.assessment && <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs"><span className="flex items-center gap-2 font-bold text-slate-600"><Sparkles size={14} className="text-gold" />Behavioral profile</span><span className="font-black text-ink">{Math.round(candidate.assessment.overallScore)}/100</span></div>}</article>)}</div>}
    </>
  )
}
