import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AppLayout from './components/AppLayout'
import LoadingState from './components/LoadingState'
import ProtectedRoute from './components/ProtectedRoute'

const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const JobsPage = lazy(() => import('./pages/JobsPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const ApplicationsPage = lazy(() => import('./pages/ApplicationsPage'))
const AssessmentPage = lazy(() => import('./pages/AssessmentPage'))
const RecruiterJobsPage = lazy(() => import('./pages/RecruiterJobsPage'))
const JobApplicantsPage = lazy(() => import('./pages/JobApplicantsPage'))
const CandidatesPage = lazy(() => import('./pages/CandidatesPage'))

export default function App() {
  const { user } = useAuth()

  return (
    <Suspense fallback={<LoadingState />}><Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/jobs" element={<ProtectedRoute roles={['CANDIDATE']}><JobsPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute roles={['CANDIDATE']}><ProfilePage /></ProtectedRoute>} />
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/assessment" element={<ProtectedRoute roles={['CANDIDATE']}><AssessmentPage /></ProtectedRoute>} />
        <Route path="/recruiter/jobs" element={<ProtectedRoute roles={['RECRUITER']}><RecruiterJobsPage /></ProtectedRoute>} />
        <Route path="/recruiter/jobs/:jobId/applicants" element={<ProtectedRoute roles={['RECRUITER']}><JobApplicantsPage /></ProtectedRoute>} />
        <Route path="/recruiter/candidates" element={<ProtectedRoute roles={['RECRUITER']}><CandidatesPage /></ProtectedRoute>} />
      </Route>
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
    </Routes></Suspense>
  )
}
