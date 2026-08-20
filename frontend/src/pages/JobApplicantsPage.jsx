import { useEffect, useState } from 'react'
import { ArrowLeft, Award, Mail, Sparkles } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import api, { apiError } from '../api/client'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import MatchScore from '../components/MatchScore'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'

const statuses = ['APPLIED', 'SCREENING', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'REJECTED', 'HIRED']

export default function JobApplicantsPage() {
  const { jobId } = useParams()
  const [job, setJob] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get(`/jobs/${jobId}`), api.get(`/matching/jobs/${jobId}/ranked-candidates`)])
      .then(([jobResponse, applicationResponse]) => { setJob(jobResponse.data); setApplications(applicationResponse.data) })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false))
  }, [jobId])

  async function update(applicationId, status) {
    try {
      const { data } = await api.patch(`/applications/${applicationId}/status`, { status })
      setApplications((current) => current.map((item) => item.id === applicationId ? data : item))
    } catch (err) { setError(apiError(err)) }
  }

  if (loading) return <LoadingState label="Ranking candidates…" />
  return (
    <>
      <Link className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-ink" to="/recruiter/jobs"><ArrowLeft size={16} />Back to jobs</Link>
      <PageHeader eyebrow="Ranked talent" title={job?.title || 'Applicants'} description={`${job?.companyName || ''} · candidates are ordered by transparent compatibility score.`} />
      {error && <div className="alert-error mb-5">{error}</div>}
      {!applications.length ? <EmptyState title="No applicants yet" message="Candidates will be ranked here as soon as they apply." /> : <div className="space-y-4">{applications.map((application, index) => <article className="card p-5 sm:p-6" key={application.id}><div className="flex flex-col gap-5 lg:flex-row lg:items-center"><div className="flex items-center gap-4"><div className={`rank-number ${index < 3 ? 'rank-top' : ''}`}>{index + 1}</div><MatchScore score={application.matchScore} size="lg" /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-black text-ink">{application.candidateName}</h3>{index === 0 && <Award size={18} className="text-gold" />}<StatusBadge status={application.status} /></div><div className="mt-1 flex items-center gap-2 text-xs text-slate-400"><Mail size={13} />{application.candidateEmail}</div><div className="mt-3 flex flex-wrap gap-1.5">{application.candidateSkills.slice(0, 10).map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div><div className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500"><Sparkles size={14} className="mt-0.5 shrink-0 text-gold" />{application.insight}</div></div><div><select className="field-input min-w-40 text-xs font-bold" value={application.status} onChange={(e) => update(application.id, e.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></div></div></article>)}</div>}
    </>
  )
}
