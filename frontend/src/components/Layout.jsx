import { Outlet } from 'react-router-dom'
import MenuButton from './MenuButton'
import Footer from './Footer'
import ScrollToTop from './ScrollToTop'

const Layout = () => (
  <>
    <ScrollToTop />
    <MenuButton />
    <Outlet />
    <Footer />
  </>
)

export default Layout
