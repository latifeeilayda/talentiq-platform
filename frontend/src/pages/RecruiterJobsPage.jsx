import { useEffect, useState } from 'react'
import { BriefcaseBusiness, ChevronDown, ChevronUp, ExternalLink, Plus, Power, Save, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import api, { apiError } from '../api/client'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import PageHeader from '../components/PageHeader'

const emptyForm = {
  title: '', companyName: 'Nova People Labs', description: '', location: '',
  employmentType: 'FULL_TIME', remoteAllowed: true, minYearsExperience: 0,
  minimumEducation: "Bachelor's Degree", requiredLanguage: 'English', active: true,
  requiredSkills: '', preferredSkills: '',
}
const toArray = (value) => value.split(',').map((item) => item.trim()).filter(Boolean)

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => { load() }, [])
  async function load() {
    try { const { data } = await api.get('/jobs/mine'); setJobs(data) }
    catch (err) { setError(apiError(err)) } finally { setLoading(false) }
  }

  async function create(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('')
    try {
      const payload = { ...form, minYearsExperience: Number(form.minYearsExperience), requiredSkills: toArray(form.requiredSkills), preferredSkills: toArray(form.preferredSkills) }
      const { data } = await api.post('/jobs', payload)
      setJobs((current) => [data, ...current]); setForm(emptyForm); setOpen(false); setMessage('The job post is live and accepting applications.')
    } catch (err) { setError(apiError(err)) } finally { setBusy(false) }
  }

  async function toggle(job) {
    try {
      const { data } = await api.put(`/jobs/${job.id}/active?value=${!job.active}`)
      setJobs((current) => current.map((item) => item.id === job.id ? data : item))
    } catch (err) { setError(apiError(err)) }
  }

  if (loading) return <LoadingState label="Loading job portfolio…" />

  return (
    <>
      <PageHeader eyebrow="Opportunity management" title="Job posts" description="Publish structured requirements so every candidate match stays transparent and explainable." action={<button className="btn-primary" onClick={() => setOpen(!open)}><Plus size={17} />Create job {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</button>} />
      {error && <div className="alert-error mb-5">{error}</div>}
      {message && <div className="alert-success mb-5">{message}</div>}
      {open && <form className="card mb-6 p-6 sm:p-8" onSubmit={create}><div className="mb-6"><p className="card-eyebrow">New opportunity</p><h3 className="card-title">Job requirements</h3></div><div className="grid gap-5 sm:grid-cols-2">
        <label className="field-label">Job title<input className="field-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
        <label className="field-label">Company<input className="field-input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required /></label>
        <label className="field-label sm:col-span-2">Description<textarea className="field-input min-h-28" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
        <label className="field-label">Location<input className="field-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
        <label className="field-label">Employment type<select className="field-input" value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })}><option>FULL_TIME</option><option>PART_TIME</option><option>CONTRACT</option><option>INTERNSHIP</option></select></label>
        <label className="field-label">Minimum experience<input className="field-input" type="number" min="0" max="60" value={form.minYearsExperience} onChange={(e) => setForm({ ...form, minYearsExperience: e.target.value })} /></label>
        <label className="field-label">Minimum education<select className="field-input" value={form.minimumEducation} onChange={(e) => setForm({ ...form, minimumEducation: e.target.value })}><option value="">No minimum</option><option>High School</option><option>Associate Degree</option><option>Bachelor&apos;s Degree</option><option>Master&apos;s Degree</option><option>PhD</option></select></label>
        <label className="field-label">Required language<input className="field-input" value={form.requiredLanguage} onChange={(e) => setForm({ ...form, requiredLanguage: e.target.value })} /></label>
        <label className="field-label">Required skills <span className="field-hint">comma-separated</span><input className="field-input" value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} placeholder="java, spring boot, postgresql" /></label>
        <label className="field-label sm:col-span-2">Preferred skills <span className="field-hint">comma-separated</span><input className="field-input" value={form.preferredSkills} onChange={(e) => setForm({ ...form, preferredSkills: e.target.value })} placeholder="react, docker, redis" /></label>
        <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm font-semibold text-slate-700"><input type="checkbox" checked={form.remoteAllowed} onChange={(e) => setForm({ ...form, remoteAllowed: e.target.checked })} className="accent-teal-dark" />Remote work available</label>
        <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm font-semibold text-slate-700"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-teal-dark" />Publish immediately</label>
      </div><div className="mt-7 flex justify-end"><button className="btn-primary" disabled={busy}><Save size={17} />{busy ? 'Publishing…' : 'Publish job'}</button></div></form>}
      {!jobs.length ? <EmptyState title="No jobs yet" message="Create your first structured opportunity to start receiving candidate matches." /> : <div className="grid gap-5 lg:grid-cols-2">{jobs.map((job) => <article className={`card p-6 ${!job.active ? 'opacity-70' : ''}`} key={job.id}><div className="flex items-start gap-4"><div className="company-mark"><BriefcaseBusiness size={21} /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-black text-ink">{job.title}</h3><span className={job.active ? 'status-badge bg-emerald-100 text-emerald-700' : 'status-badge bg-slate-100 text-slate-600'}>{job.active ? 'ACTIVE' : 'CLOSED'}</span></div><p className="mt-1 text-sm text-slate-500">{job.companyName} · {job.location || 'Flexible'}</p></div></div><p className="mt-5 line-clamp-2 text-sm leading-6 text-slate-600">{job.description}</p><div className="mt-4 flex flex-wrap gap-2">{job.requiredSkills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div><div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5"><button className="btn-ghost" onClick={() => toggle(job)}><Power size={15} />{job.active ? 'Close job' : 'Reopen job'}</button><Link className="btn-secondary" to={`/recruiter/jobs/${job.id}/applicants`}><Users size={16} />View applicants <ExternalLink size={14} /></Link></div></article>)}</div>}
    </>
  )
}
