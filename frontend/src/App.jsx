import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

// Page d'accueil chargée immédiatement (route d'entrée la plus visitée)
import HomePage from './pages/HomePage'

// Autres pages publiques : chargées à la demande pour alléger le bundle initial
const ConcertsPage = lazy(() => import('./pages/ConcertsPage'))
const CoursesPage = lazy(() => import('./pages/CoursesPage'))
const BlogPage = lazy(() => import('./pages/BlogPage'))
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))

// Pages admin : jamais nécessaires pour les visiteurs du site, toujours chargées à la demande
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminConcerts = lazy(() => import('./pages/admin/AdminConcerts'))
const AdminCourses = lazy(() => import('./pages/admin/AdminCourses'))
const AdminNewsletter = lazy(() => import('./pages/admin/AdminNewsletter').then(m => ({ default: m.default })))
const AdminMessages = lazy(() => import('./pages/admin/AdminNewsletter').then(m => ({ default: m.AdminMessages })))
const AdminBlog = lazy(() => import('./pages/admin/AdminNewsletter').then(m => ({ default: m.AdminBlog })))

// CSS global
import './index.css'

function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={null}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/concerts" element={<ConcertsPage />} />
                <Route path="/cours-guitare" element={<CoursesPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPostPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/politique-de-confidentialite" element={<PrivacyPage />} />
                <Route path="*" element={<div style={{ padding: '4rem', textAlign: 'center' }}><h1>404 — Page introuvable</h1></div>} />
              </Route>

              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/concerts" element={<ProtectedRoute><AdminConcerts /></ProtectedRoute>} />
              <Route path="/admin/courses" element={<ProtectedRoute><AdminCourses /></ProtectedRoute>} />
              <Route path="/admin/blog" element={<ProtectedRoute><AdminBlog /></ProtectedRoute>} />
              <Route path="/admin/newsletter" element={<ProtectedRoute><AdminNewsletter /></ProtectedRoute>} />
              <Route path="/admin/messages" element={<ProtectedRoute><AdminMessages /></ProtectedRoute>} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </HelmetProvider>
  )
}

export default App
