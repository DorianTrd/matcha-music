import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

// Pages publiques
import HomePage from './pages/HomePage'
import ConcertsPage from './pages/ConcertsPage'
import CoursesPage from './pages/CoursesPage'
import BlogPage from './pages/BlogPage'
import BlogPostPage from './pages/BlogPostPage'
import ContactPage from './pages/ContactPage'

// Pages admin
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminConcerts from './pages/admin/AdminConcerts'
import AdminCourses from './pages/admin/AdminCourses'
import AdminNewsletter, { AdminMessages, AdminBlog } from './pages/admin/AdminNewsletter'

// Layout
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// CSS global
import './index.css'

function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<><Navbar /><HomePage /><Footer /></>} />
            <Route path="/concerts" element={<><Navbar /><ConcertsPage /><Footer /></>} />
            <Route path="/cours-guitare" element={<><Navbar /><CoursesPage /><Footer /></>} />
            <Route path="/blog" element={<><Navbar /><BlogPage /><Footer /></>} />
            <Route path="/blog/:slug" element={<><Navbar /><BlogPostPage /><Footer /></>} />
            <Route path="/contact" element={<><Navbar /><ContactPage /><Footer /></>} />

            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/concerts" element={<ProtectedRoute><AdminConcerts /></ProtectedRoute>} />
            <Route path="/admin/courses" element={<ProtectedRoute><AdminCourses /></ProtectedRoute>} />
            <Route path="/admin/blog" element={<ProtectedRoute><AdminBlog /></ProtectedRoute>} />
            <Route path="/admin/newsletter" element={<ProtectedRoute><AdminNewsletter /></ProtectedRoute>} />
            <Route path="/admin/messages" element={<ProtectedRoute><AdminMessages /></ProtectedRoute>} />

            <Route path="*" element={<><Navbar /><div style={{padding:'4rem',textAlign:'center'}}><h1>404 — Page introuvable</h1></div><Footer /></>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </HelmetProvider>
  )
}

export default App
