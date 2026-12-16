import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import logo from '../assets/images/logo.png';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'is-active' : '';

  return (
    <nav className="topnav">
      <div className="wrap">
        <Link to="/" className="brand" aria-label="Margey Labs Home">
          <img src={logo} alt="Margey Labs Logo" />
        </Link>
        <div className={`navlinks ${mobileOpen ? 'open' : ''}`}>
          <Link to="/" onClick={() => setMobileOpen(false)} className={isActive('/')}>Home</Link>
          <Link to="/about" onClick={() => setMobileOpen(false)} className={isActive('/about')}>About</Link>
          <Link to="/projects" onClick={() => setMobileOpen(false)} className={isActive('/projects')}>Projects</Link>
          <Link to="/careers" onClick={() => setMobileOpen(false)} className={isActive('/careers')}>Careers</Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)} className={isActive('/contact')}>Contact</Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)} className="nav-cta btn">Get in touch</Link>
        </div>
        <button className="burger" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Open menu" aria-expanded={mobileOpen}>
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  );
}
