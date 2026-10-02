import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppLayout from './components/AppLayout'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Feed from './pages/Feed'
import PrayerWall from './pages/PrayerWall'
import Devotional from './pages/Devotional'
import Profile from './pages/Profile'
import Testimonies from './pages/Testimonies'
import Messages from './pages/Messages'
import Media from './pages/Media'
import Giving from './pages/Giving'
import LiveDiscovery from './pages/LiveDiscovery.jsx'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <FullScreenLoader />
  if (!user) return <Navigate to="/login" replace />
  return children
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <FullScreenLoader />
  if (user) return <Navigate to="/" replace />
  return children
}

function FullScreenLoader() {
  return (
    <div className="full-screen-center">
      <div className="spinner" />
    </div>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicOnlyRoute>
            <SignUp />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Feed />} />
        <Route path="prayer-wall" element={<PrayerWall />} />
        <Route path="devotional" element={<Devotional />} />
        <Route path="testimonies" element={<Testimonies />} />
        <Route path="messages" element={<Messages />} />
        <Route path="messages/:conversationId" element={<Messages />} />
        <Route path="media" element={<Media />} />
        <Route path="giving" element={<Giving />} />
        <Route path="live" element={<LiveDiscovery />} />
        <Route path="live/:sessionId" element={<LiveDiscovery />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}