import { useEffect, useMemo, useState } from 'react'
import { BriefcaseBusiness, Building2, CheckCircle2, Clock3, MapPin, Search, Sparkles, Wifi } from 'lucide-react'
import api, { apiError } from '../api/client'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import MatchScore from '../components/MatchScore'
import PageHeader from '../components/PageHeader'

export default function JobsPage() {
  const [jobs, setJobs] = useState([])
  const [matches, setMatches] = useState({})
  const [applied, setApplied] = useState(new Set())
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)

  useEffect(() => {
    Promise.all([api.get('/jobs'), api.get('/applications/me')])
      .then(([jobsResponse, applicationsResponse]) => {
        setJobs(jobsResponse.data)
        setApplied(new Set(applicationsResponse.data.map((item) => item.jobId)))
        jobsResponse.data.forEach((job) => {
          api.get(`/matching/jobs/${job.id}/me`).then(({ data }) => setMatches((current) => ({ ...current, [job.id]: data }))).catch(() => {})
        })
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => jobs.filter((job) => {
    const haystack = `${job.title} ${job.companyName} ${job.location} ${job.requiredSkills.join(' ')}`.toLowerCase()
    return haystack.includes(query.toLowerCase())
  }), [jobs, query])

  async function apply(jobId) {
    setBusy(jobId)
    setError('')
    try {
      await api.post(`/applications/jobs/${jobId}`)
      setApplied((current) => new Set([...current, jobId]))
    } catch (err) {
      setError(apiError(err))
    } finally {
      setBusy(null)
    }
  }

  if (loading) return <LoadingState label="Finding relevant roles…" />

  return (
    <>
      <PageHeader eyebrow="Opportunity intelligence" title="Explore roles" description="Every score is calculated from visible skills, experience, education, language, and work preference factors." />
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input className="w-full rounded-xl border-0 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none ring-teal/30 focus:ring-2" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title, company, location, or skill…" /></div>
        <div className="rounded-xl bg-teal/10 px-4 py-3 text-xs font-bold text-teal-dark">{filtered.length} open roles</div>
      </div>
      {error && <div className="alert-error mb-5">{error}</div>}
      {!filtered.length ? <EmptyState title="No matching roles" message="Try another search term or check again after new opportunities are published." /> : (
        <div className="grid gap-5 xl:grid-cols-2">
          {filtered.map((job) => {
            const match = matches[job.id]
            const isApplied = applied.has(job.id)
            return (
              <article key={job.id} className="job-card">
                <div className="flex gap-4">
                  <div className="company-mark"><Building2 size={22} /></div>
                  <div className="min-w-0 flex-1"><h3 className="text-lg font-black text-ink">{job.title}</h3><p className="mt-1 text-sm font-semibold text-slate-500">{job.companyName}</p></div>
                  {match ? <MatchScore score={match.score} size="lg" /> : <div className="h-[84px] w-[84px] animate-pulse rounded-full bg-slate-100" />}
                </div>
                <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-slate-500">
                  <span className="meta-pill"><MapPin size={14} />{job.location || 'Flexible'}</span>
                  <span className="meta-pill"><Clock3 size={14} />{job.employmentType.replace('_', ' ')}</span>
                  {job.remoteAllowed && <span className="meta-pill"><Wifi size={14} />Remote option</span>}
                </div>
                <p className="mt-5 line-clamp-2 text-sm leading-6 text-slate-600">{job.description}</p>
                <div className="mt-5"><div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Required skills</div><div className="flex flex-wrap gap-2">{job.requiredSkills.map((skill) => <span key={skill} className={`skill-chip ${match?.matchedSkills.includes(skill) ? 'skill-match' : ''}`}>{match?.matchedSkills.includes(skill) && <CheckCircle2 size={12} />}{skill}</span>)}</div></div>
                {match && <div className="mt-5 rounded-2xl bg-slate-50 p-4"><div className="mb-1 flex items-center gap-2 text-xs font-bold text-ink"><Sparkles className="text-teal-dark" size={15} />TalentIQ insight</div><p className="text-xs leading-5 text-slate-500">{match.insight}</p></div>}
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-5"><div className="text-xs text-slate-400"><BriefcaseBusiness className="mr-1 inline" size={14} />{job.minYearsExperience}+ years</div><button className={isApplied ? 'btn-applied' : 'btn-primary'} onClick={() => apply(job.id)} disabled={isApplied || busy === job.id}>{isApplied ? <><CheckCircle2 size={17} /> Applied</> : busy === job.id ? 'Applying…' : 'Apply now'}</button></div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
