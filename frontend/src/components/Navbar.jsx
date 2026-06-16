import { useState, useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import './Navbar.css'

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const navbarRef = useRef(null) 

  useEffect(() => {
    const handleClickOutside = (event) => {

      if (menuOpen && navbarRef.current && !navbarRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    
    return () => {

      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [menuOpen])

  return (
    <header className="navbar" ref={navbarRef}>
      <div className="container navbar__inner">
        <NavLink to="/" className="navbar__logo" onClick={() => setMenuOpen(false)}>
          MATCHA
        </NavLink>

        {/* Burger mobile */}
        <button
          className={`navbar__burger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span /><span /><span />
        </button>

        <nav className={`navbar__links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" onClick={() => setMenuOpen(false)} end>Accueil</NavLink>
          <NavLink to="/concerts" onClick={() => setMenuOpen(false)}>Concerts</NavLink>
          <NavLink to="/cours-guitare" onClick={() => setMenuOpen(false)}>Cours</NavLink>
          <NavLink to="/blog" onClick={() => setMenuOpen(false)}>Blog</NavLink>
          <NavLink to="/contact" onClick={() => setMenuOpen(false)}>Contact</NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Navbar