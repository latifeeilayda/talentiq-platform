const styles = {
  APPLIED: 'bg-slate-100 text-slate-700',
  SCREENING: 'bg-sky-100 text-sky-700',
  SHORTLISTED: 'bg-violet-100 text-violet-700',
  INTERVIEW: 'bg-amber-100 text-amber-800',
  OFFER: 'bg-orange-100 text-orange-700',
  REJECTED: 'bg-rose-100 text-rose-700',
  HIRED: 'bg-emerald-100 text-emerald-700',
}

export default function StatusBadge({ status }) {
  return <span className={`status-badge ${styles[status] || styles.APPLIED}`}>{status?.replace('_', ' ')}</span>
}
