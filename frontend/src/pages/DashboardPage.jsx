import { useEffect, useState } from 'react'
import { Activity, ArrowUpRight, BriefcaseBusiness, CheckCircle2, FileUser, Target, Users } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link } from 'react-router-dom'
import api, { apiError } from '../api/client'
import LoadingState from '../components/LoadingState'
import MatchScore from '../components/MatchScore'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'

const statusColors = ['#64748b', '#38bdf8', '#8b5cf6', '#f5b85b', '#fb923c', '#fb7185', '#35d0ba']

function MetricCard({ label, value, helper, icon: Icon, accent = 'teal' }) {
  return (
    <div className="metric-card">
      <div className={`metric-icon metric-${accent}`}><Icon size={20} /></div>
      <div className="mt-5 text-3xl font-black tracking-tight text-ink">{value}</div>
      <div className="mt-1 text-sm font-bold text-slate-700">{label}</div>
      <div className="mt-1 text-xs text-slate-400">{helper}</div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/dashboard/summary').then(({ data: result }) => setData(result))
      .catch((err) => setError(apiError(err)))
  }, [])

  if (!data && !error) return <LoadingState />
  if (error) return <div className="alert-error">{error}</div>

  const metrics = data.metrics
  return (
    <>
      <PageHeader
        eyebrow={user.role === 'RECRUITER' ? 'Recruitment intelligence' : 'Your talent journey'}
        title={`Good to see you, ${user.fullName.split(' ')[0]}.`}
        description={user.role === 'RECRUITER'
          ? 'A clear view of jobs, candidate fit, and every step in your hiring pipeline.'
          : 'Keep your profile current, discover strong matches, and follow your applications.'}
        action={<Link className="btn-secondary" to={user.role === 'RECRUITER' ? '/recruiter/jobs' : '/jobs'}>{user.role === 'RECRUITER' ? 'Manage jobs' : 'Explore jobs'} <ArrowUpRight size={17} /></Link>}
      />
      {user.role === 'RECRUITER' ? <RecruiterDashboard metrics={metrics} /> : <CandidateDashboard metrics={metrics} />}
    </>
  )
}

function CandidateDashboard({ metrics }) {
  const applications = metrics.recentApplications || []
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Profile strength" value={`${metrics.profileCompletion}%`} helper="Structured profile completion" icon={FileUser} />
        <MetricCard label="Open opportunities" value={metrics.availableJobs} helper="Currently accepting applications" icon={BriefcaseBusiness} accent="blue" />
        <MetricCard label="Applications" value={metrics.applications} helper="Across your active journey" icon={Activity} accent="gold" />
        <MetricCard label="Average fit" value={`${Math.round(metrics.averageMatchScore)}%`} helper="Explainable match average" icon={Target} accent="violet" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_.6fr]">
        <section className="card overflow-hidden">
          <div className="card-header"><div><p className="card-eyebrow">Recent activity</p><h3 className="card-title">Application journey</h3></div><Link className="text-link" to="/applications">View all <ArrowUpRight size={15} /></Link></div>
          <div className="divide-y divide-slate-100">
            {applications.map((application) => (
              <div key={application.id} className="flex items-center gap-4 px-5 py-4 sm:px-6">
                <MatchScore score={application.matchScore} />
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-extrabold text-ink">{application.jobTitle}</div><div className="mt-1 text-xs text-slate-500">{application.companyName}</div></div>
                <StatusBadge status={application.status} />
              </div>
            ))}
            {!applications.length && <div className="px-6 py-12 text-center text-sm text-slate-400">Your applications will appear here.</div>}
          </div>
        </section>
        <section className="overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-card">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-teal">Next best step</p>
          <h3 className="mt-3 text-2xl font-black">Make your profile work harder.</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">CV-derived skills and assessment insights help recruiters understand your potential beyond job titles.</p>
          <div className="mt-7 space-y-3">
            <Link className="dark-action" to="/profile"><CheckCircle2 size={18} /> Complete talent profile</Link>
            <Link className="dark-action" to="/assessment"><CheckCircle2 size={18} /> Review assessment</Link>
          </div>
        </section>
      </div>
    </>
  )
}

function RecruiterDashboard({ metrics }) {
  const distribution = Object.entries(metrics.statusDistribution || {}).map(([name, value]) => ({ name: name.replace('_', ' '), value }))
  const applications = metrics.recentApplications || []
  const ranking = [...applications].sort((a, b) => b.matchScore - a.matchScore).slice(0, 5)
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Active jobs" value={metrics.activeJobs} helper="Published opportunities" icon={BriefcaseBusiness} />
        <MetricCard label="Candidates" value={metrics.totalApplications} helper="Applications in your pipeline" icon={Users} accent="blue" />
        <MetricCard label="Shortlisted" value={metrics.shortlisted} helper="Priority candidates" icon={CheckCircle2} accent="violet" />
        <MetricCard label="Average fit" value={`${Math.round(metrics.averageMatchScore)}%`} helper="Across all applicants" icon={Target} accent="gold" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_.75fr]">
        <section className="card p-5 sm:p-6">
          <div className="mb-6"><p className="card-eyebrow">Pipeline analytics</p><h3 className="card-title">Candidates by stage</h3></div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distribution} margin={{ left: -20, right: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8edf2" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#35d0ba" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="card p-5 sm:p-6">
          <div><p className="card-eyebrow">Stage mix</p><h3 className="card-title">Pipeline composition</h3></div>
          <div className="relative h-52">
            <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={distribution} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={3}>{distribution.map((entry, index) => <Cell key={entry.name} fill={statusColors[index % statusColors.length]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} /></PieChart></ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center"><div className="text-center"><div className="text-2xl font-black text-ink">{metrics.totalApplications}</div><div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total</div></div></div>
          </div>
          <div className="grid grid-cols-2 gap-2">{distribution.filter((item) => item.value > 0).map((item, index) => <div key={item.name} className="flex items-center gap-2 text-xs text-slate-500"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: statusColors[index % statusColors.length] }} />{item.name}: <b>{item.value}</b></div>)}</div>
        </section>
      </div>
      <section className="card mt-6 overflow-hidden">
        <div className="card-header"><div><p className="card-eyebrow">Talent ranking</p><h3 className="card-title">Top candidate matches</h3></div><Link className="text-link" to="/applications">Open pipeline <ArrowUpRight size={15} /></Link></div>
        <div className="overflow-x-auto"><table className="data-table"><thead><tr><th>Candidate</th><th>Role</th><th>Fit</th><th>Status</th><th>Insight</th></tr></thead><tbody>{ranking.map((application) => <tr key={application.id}><td><div className="font-bold text-ink">{application.candidateName}</div><div className="text-xs text-slate-400">{application.candidateEmail}</div></td><td>{application.jobTitle}</td><td><MatchScore score={application.matchScore} /></td><td><StatusBadge status={application.status} /></td><td className="max-w-xs text-xs leading-5 text-slate-500">{application.insight}</td></tr>)}</tbody></table></div>
      </section>
    </>
  )
}
