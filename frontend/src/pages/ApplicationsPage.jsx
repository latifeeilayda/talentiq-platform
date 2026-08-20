import { useEffect, useMemo, useState } from 'react'
import { Filter, Mail, MapPin, Sparkles } from 'lucide-react'
import api, { apiError } from '../api/client'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import MatchScore from '../components/MatchScore'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'

const statuses = ['ALL', 'APPLIED', 'SCREENING', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'REJECTED', 'HIRED']

export default function ApplicationsPage() {
  const { user } = useAuth()
  const recruiter = user.role === 'RECRUITER'
  const [applications, setApplications] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)

  useEffect(() => {
    api.get(recruiter ? '/applications/recruiter' : '/applications/me')
      .then(({ data }) => setApplications(data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false))
  }, [recruiter])

  const filtered = useMemo(() => filter === 'ALL' ? applications : applications.filter((item) => item.status === filter), [applications, filter])

  async function updateStatus(id, status) {
    setBusy(id)
    try {
      const { data } = await api.patch(`/applications/${id}/status`, { status })
      setApplications((current) => current.map((item) => item.id === id ? data : item))
    } catch (err) { setError(apiError(err)) } finally { setBusy(null) }
  }

  if (loading) return <LoadingState label="Loading hiring journey…" />

  return (
    <>
      <PageHeader eyebrow={recruiter ? 'Applicant tracking' : 'Your hiring journey'} title={recruiter ? 'Hiring pipeline' : 'Applications'} description={recruiter ? 'Review candidate fit and update each application stage from one transparent pipeline.' : 'Follow every role from application to final decision.'} />
      {error && <div className="alert-error mb-5">{error}</div>}
      <div className="mb-5 flex flex-wrap items-center gap-2"><span className="mr-1 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400"><Filter size={14} />Filter</span>{statuses.map((status) => <button key={status} className={`filter-pill ${filter === status ? 'filter-pill-active' : ''}`} onClick={() => setFilter(status)}>{status.replace('_', ' ')}</button>)}</div>
      {!filtered.length ? <EmptyState title="No applications here" message={recruiter ? 'Applications will appear after candidates apply to your published jobs.' : 'Explore open jobs and submit your first application.'} /> : (
        <div className="space-y-4">
          {filtered.map((application) => (
            <article key={application.id} className="card p-5 sm:p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                <MatchScore score={application.matchScore} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3"><h3 className="text-lg font-black text-ink">{recruiter ? application.candidateName : application.jobTitle}</h3><StatusBadge status={application.status} /></div>
                  <p className="mt-1 text-sm font-semibold text-slate-500">{recruiter ? application.jobTitle : application.companyName}</p>
                  {recruiter && <div className="mt-2 flex items-center gap-2 text-xs text-slate-400"><Mail size={13} />{application.candidateEmail}</div>}
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs leading-5 text-slate-500"><Sparkles size={14} className="mt-0.5 shrink-0 text-gold" />{application.insight}</div>
                </div>
                <div className="min-w-44 lg:text-right">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Applied</div>
                  <div className="mt-1 text-sm font-semibold text-slate-600">{new Date(application.appliedAt).toLocaleDateString()}</div>
                  {recruiter && <select className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-teal" value={application.status} onChange={(e) => updateStatus(application.id, e.target.value)} disabled={busy === application.id}>{statuses.slice(1).map((status) => <option key={status}>{status}</option>)}</select>}
                </div>
              </div>
              {recruiter && <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">{application.candidateSkills.slice(0, 8).map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div>}
            </article>
          ))}
        </div>
      )}
      <div className="mt-6 flex items-center gap-2 text-xs text-slate-400"><MapPin size={13} />Dates are displayed in your local timezone.</div>
    </>
  )
}
