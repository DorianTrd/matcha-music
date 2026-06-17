import { Outlet } from 'react-router-dom'
import MenuButton from './MenuButton'
import Footer from './Footer'
import ScrollToTop from './ScrollToTop'

const Layout = () => (
  <div className="app-shell">
    <ScrollToTop />
    <MenuButton />
    <main className="app-shell__main">
      <Outlet />
    </main>
    <Footer />
  </div>
)

export default Layout
