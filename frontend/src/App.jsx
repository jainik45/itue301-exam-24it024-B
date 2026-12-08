import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import BookParcelPage from './pages/BookParcelPage'
import LoginPage from './pages/LoginPage'
import MyParcelsPage from './pages/MyParcelsPage'

const AgentPanel = lazy(() => import('./pages/AgentPanel'))

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <main className="page">
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route
              path="/book"
              element={
                <ProtectedRoute>
                  <BookParcelPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-parcels"
              element={
                <ProtectedRoute>
                  <MyParcelsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent"
              element={
                <ProtectedRoute agentOnly>
                  <Suspense fallback={<p className="panel">Loading agent tools…</p>}>
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  )
}
