import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { LayoutGrid, Linkedin, Twitter, Github } from 'lucide-react';
import logo from '../assets/images/logo.png';

export default function Footer() {
  const { settings } = useSelector((state) => state.content);

  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <div className="foot-brand">
              <img src={logo} alt="Margey Labs Logo" />
            </div>
            <p>{settings?.footerDescription || 'Margey Labs Pvt Limited is a software development and IT services company delivering custom web, mobile, cloud, and AI solutions.'}</p>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/careers">Careers</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4>Services</h4>
            <ul>
              <li><Link to="/projects">All projects</Link></li>
              <li><Link to="/projects">Web &amp; SaaS Platforms</Link></li>
              <li><Link to="/projects">Enterprise &amp; Cloud</Link></li>
              <li><Link to="/projects">AI &amp; Automation</Link></li>
            </ul>
          </div>
          <div>
            <h4>Portal &amp; Connect</h4>
            <ul style={{ marginBottom: '16px' }}>
              <li>
                <Link to="/admin" style={{ color: 'var(--cyan)', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <LayoutGrid size={14} strokeWidth={2} aria-hidden="true" />
                  Admin Portal
                </Link>
              </li>
            </ul>
            <div className="social">
              <a href={settings?.linkedinUrl || "https://linkedin.com"} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <Linkedin size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a href={settings?.twitterUrl || "https://twitter.com"} target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                <Twitter size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a href={settings?.githubUrl || "https://github.com"} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <Github size={15} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <div className="foot-bottom">
          <span>{settings?.footerCopyright || '© 2026 Margey Labs Pvt Limited. All rights reserved.'}</span>
          <div className="foot-bottom-links">
            <Link to="/admin">Admin Login</Link>
            <span className="mono">{settings?.footerLocation || 'Bengaluru, India'}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
