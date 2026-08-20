import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  BarChart3,
  BriefcaseBusiness,
  ClipboardCheck,
  FileUser,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Brand from './Brand'

const candidateItems = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/jobs', label: 'Explore jobs', icon: BriefcaseBusiness },
  { to: '/applications', label: 'My applications', icon: BarChart3 },
  { to: '/profile', label: 'Talent profile', icon: FileUser },
  { to: '/assessment', label: 'Assessment', icon: ClipboardCheck },
]

const recruiterItems = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/recruiter/jobs', label: 'Job posts', icon: BriefcaseBusiness },
  { to: '/applications', label: 'Hiring pipeline', icon: BarChart3 },
  { to: '/recruiter/candidates', label: 'Talent pool', icon: Users },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const items = user.role === 'RECRUITER' ? recruiterItems : candidateItems
  const activeLabel = items.find((item) => location.pathname.startsWith(item.to))?.label || 'TalentIQ'

  return (
    <div className="min-h-screen bg-canvas text-slate-900">
      {open && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-ink/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex h-20 items-center justify-between px-6">
          <Brand />
          <button className="text-slate-400 lg:hidden" onClick={() => setOpen(false)}><X size={22} /></button>
        </div>
        <nav className="mt-7 flex-1 space-y-1 px-3">
          <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">Workspace</div>
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="m-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-3">
            <div className="avatar">{user.fullName.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-white">{user.fullName}</div>
              <div className="text-xs capitalize text-slate-400">{user.role.toLowerCase()}</div>
            </div>
            <button className="text-slate-400 transition hover:text-white" title="Log out" onClick={logout}><LogOut size={18} /></button>
          </div>
        </div>
      </aside>
      <div className="lg:pl-64">
        <header className="topbar">
          <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)}><Menu size={22} /></button>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.15em] text-slate-400">Talent workspace</p>
            <h1 className="text-lg font-extrabold text-ink">{activeLabel}</h1>
          </div>
          <div className="ml-auto hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Live demo data
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
