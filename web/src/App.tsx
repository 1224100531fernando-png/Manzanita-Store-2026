import { ThemeProvider } from './theme/ThemeContext'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { MotionConfig } from 'motion/react'
import { AuthProvider } from './auth/AuthContext'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { ToastProvider } from './components/Toast'
import { Layout } from './components/Layout'
import Login from './pages/Login'
import Welcome from './pages/Welcome'
import UsersPage from './pages/Users'
import Profile from './pages/Profile'

export default function App() {
  return (
    <ThemeProvider>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              <Route path="/login" element={<Login />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>

                  <Route index element={<Welcome />} />

                  <Route path="perfil" element={<Profile />} />

                  <Route element={<ProtectedRoute adminOnly />}>
                    <Route path="usuarios" element={<UsersPage />} />
                  </Route>

                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
    </ThemeProvider>
  )
}

