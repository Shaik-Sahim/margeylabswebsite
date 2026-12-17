import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ServiceIcon from '../components/ServiceIcon';

function HeroSignal() {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, isHovered: false });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    // Elegant 3D tilt tracking cursor
    const rotateX = -((y / (rect.height / 2)) * 14).toFixed(2);
    const rotateY = ((x / (rect.width / 2)) * 18).toFixed(2);
    setTilt({ rotateX, rotateY, isHovered: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, isHovered: false });
  };

  return (
    <div 
      className={`signal-wrap ${tilt.isHovered ? 'is-active-hover' : 'is-static'}`} 
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true" 
    >
      {/* Soft Ambient Background Glow */}
      <div className="signal-ambient-glow"></div>
      
      {/* 3D Tilting Monogram Stage */}
      <div 
        className="signal-stage-3d"
        style={{
          transform: tilt.isHovered 
            ? `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale3d(1.05, 1.05, 1.05)`
            : 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
          transition: tilt.isHovered ? 'transform 0.08s ease-out' : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        <svg viewBox="0 0 460 340" fill="none" className="hero-logo-svg">
          <defs>
            {/* Core Margey Labs Brand Gradient */}
            <linearGradient id="margeyLogoGrad" x1="0%" y1="100%" x2="90%" y2="0%">
              <stop offset="0%" stopColor="#00E5FF"/>
              <stop offset="50%" stopColor="#0088FF"/>
              <stop offset="100%" stopColor="#0044EE"/>
            </linearGradient>

            {/* Laser Pulse Leading Head Gradient */}
            <linearGradient id="laserHeadGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(0, 229, 255, 0)"/>
              <stop offset="70%" stopColor="#00E5FF"/>
              <stop offset="100%" stopColor="#FFFFFF"/>
            </linearGradient>

            {/* Premium Soft Glow Filter */}
            <filter id="margeyGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Intense Photonic Bloom Filter (Active on hover) */}
            <filter id="margeyBloom" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="b1" />
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b2" />
              <feMerge>
                <feMergeNode in="b1" />
                <feMergeNode in="b2" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          
          {/* Monogram Layer (Visible by default, dissolves on hover) */}
          <g className="logo-monogram-layer">
            {/* Base Monogram Track */}
            <g stroke="url(#margeyLogoGrad)" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" filter="url(#margeyGlow)">
              <path d="M 45 285 L 185 45" />
              <path d="M 110 285 L 250 45" />
              <path d="M 315 45 L 175 285 L 405 285" />
            </g>
            {/* White Photon Core Highlight */}
            <g stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.8">
              <path d="M 45 285 L 185 45" />
              <path d="M 110 285 L 250 45" />
              <path d="M 315 45 L 175 285 L 405 285" />
            </g>
          </g>

          {/* Morphing Wordmark Layer: "MARGEY LABS" (Reveals & Glows on Hover) */}
          <g className="logo-wordmark-layer" filter="url(#margeyGlow)">
            {/* Mini Brand Monogram Icon above name */}
            <g transform="translate(195, 30) scale(0.16)" stroke="url(#margeyLogoGrad)" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 45 285 L 185 45" />
              <path d="M 110 285 L 250 45" />
              <path d="M 315 45 L 175 285 L 405 285" />
            </g>

            {/* Main Wordmark: MARGEY */}
            <text 
              x="230" 
              y="145" 
              textAnchor="middle" 
              className="wordmark-text wordmark-main"
              fill="url(#margeyLogoGrad)"
              filter="url(#margeyBloom)"
            >
              MARGEY
            </text>
            <text 
              x="230" 
              y="145" 
              textAnchor="middle" 
              className="wordmark-text wordmark-main-core"
              fill="#FFFFFF"
            >
              MARGEY
            </text>

            {/* Sub Wordmark: LABS */}
            <text 
              x="230" 
              y="215" 
              textAnchor="middle" 
              className="wordmark-text wordmark-sub"
              fill="#00F5FF"
              letterSpacing="0.42em"
            >
              LABS
            </text>

            {/* Laser Underline Scanline */}
            <line x1="50" y1="245" x2="410" y2="245" stroke="url(#margeyLogoGrad)" strokeWidth="2.5" strokeLinecap="round" className="wordmark-scanline" />
            
            {/* Short & Classy Tech Vibe Tagline */}
            <text 
              x="230" 
              y="282" 
              textAnchor="middle" 
              className="wordmark-tagline"
              fill="rgba(0, 229, 255, 0.95)"
              letterSpacing="0.32em"
            >
              BUILDING THE UNBUILT
            </text>
            <text 
              x="230" 
              y="304" 
              textAnchor="middle" 
              className="wordmark-sub-tagline"
              fill="rgba(255, 255, 255, 0.65)"
              letterSpacing="0.26em"
            >
              INNOVATING BEYOND BOUNDARIES
            </text>

            {/* Telemetry Bracket Accents */}
            <circle cx="50" cy="245" r="3.5" fill="#00F5FF" className="wordmark-node" />
            <circle cx="410" cy="245" r="3.5" fill="#0088FF" className="wordmark-node" />
          </g>
        </svg>
      </div>
    </div>
  );
}

export default function Home() {
  const { projects, capabilities, settings } = useSelector((state) => state.content);
  const [selectedProject, setSelectedProject] = useState(null);

  const heroEyebrow = settings?.heroEyebrow || 'Margey Labs Pvt Limited · Software Development & Services';
  const heroTitle = settings?.heroTitle || 'We build reliable software that scales with your business.';
  const heroLead = settings?.heroLead || "Margey Labs is a Bengaluru-based software development and IT services company delivering custom web, mobile, cloud, and AI products.";
  const ctaTitle = settings?.ctaTitle || 'Have a software project in mind?';
  const ctaText = settings?.ctaText || 'Share your product goals or technical requirements and our team will get back to you.';
  const ctaBtnText = settings?.ctaBtnText || 'Start a conversation';

  return (
    <main id="home" className="screen active">
      <section className="hero">
        <div className="hero-noise"></div>
        <div className="wrap">
          <div>
            <div className="eyebrow" id="hero-eyebrow">{heroEyebrow}</div>
            <h1 id="hero-title">{heroTitle}</h1>
            <p className="lead" id="hero-lead">{heroLead}</p>
            <div className="btnrow">
              <Link to="/projects" className="btn btn-primary">
                View our projects
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </Link>
              <Link to="/contact" className="btn btn-ghost">Talk to our engineers</Link>
            </div>
          </div>
          <HeroSignal />
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="head-row section-head">
            <div>
              <div className="eyebrow">Featured work</div>
              <h2>A few things we've built recently</h2>
            </div>
            <Link to="/projects" className="btn btn-dark" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              All projects
              <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid3" id="featured-projects">
            {projects?.filter(p => p.featured).slice(0, 3).map(project => (
              <div 
                key={project.id} 
                className="card" 
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column' }}
                onClick={() => setSelectedProject(project)}
              >
                <div className="tag">{project.category}</div>
                <h3>{project.title}</h3>
                <p style={{ flexGrow: 1 }}>{project.summary}</p>
                <div className="tag-list" style={{ marginTop: 'auto' }}>
                  {(Array.isArray(project.tags) ? project.tags : project.tags?.split(',') || []).map((t, i) => (
                    <span key={i} className="tech-tag">{typeof t === 'string' ? t.trim() : t}</span>
                  ))}
                </div>
                <div className="meta" style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--line)' }}>
                  <span>{project.year}</span>
                  <button 
                    type="button" 
                    className="meta-link"
                    style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', color: 'var(--blue)', fontWeight: 600, cursor: 'pointer' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedProject(project);
                    }}
                  >
                    <span>View case study</span>
                    <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Case Study Details Modal */}
      {selectedProject && (
        <div className="modal-overlay active" onClick={() => setSelectedProject(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '720px' }}>
            <div className="modal-header">
              <div>
                <span className="tech-tag" style={{ color: 'var(--cyan)', borderColor: 'rgba(53, 208, 240, 0.3)', marginBottom: '6px', display: 'inline-block' }}>
                  {selectedProject.category} · {selectedProject.year}
                </span>
                <h2 style={{ fontSize: '24px', margin: '4px 0 0', color: 'var(--ink)' }}>{selectedProject.title}</h2>
              </div>
              <button type="button" className="modal-close" onClick={() => setSelectedProject(null)} aria-label="Close modal">&times;</button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <p style={{ fontSize: '15.5px', lineHeight: '1.65', color: 'var(--ink)', margin: 0 }}>
                {selectedProject.summary}
              </p>

              {/* Project Meta Highlights Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', background: 'var(--paper-2)', padding: '14px 16px', borderRadius: '10px', border: '1px solid var(--line)' }}>
                <div>
                  <span style={{ fontSize: '11.5px', color: 'var(--slate-2)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Category</span>
                  <div style={{ fontWeight: '600', fontSize: '13.5px', color: 'var(--ink)', marginTop: '2px' }}>{selectedProject.category}</div>
                </div>
                <div>
                  <span style={{ fontSize: '11.5px', color: 'var(--slate-2)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Timeline</span>
                  <div style={{ fontWeight: '600', fontSize: '13.5px', color: 'var(--ink)', marginTop: '2px' }}>{selectedProject.year}</div>
                </div>
                {selectedProject.client && (
                  <div>
                    <span style={{ fontSize: '11.5px', color: 'var(--slate-2)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Client / Partner</span>
                    <div style={{ fontWeight: '600', fontSize: '13.5px', color: 'var(--ink)', marginTop: '2px' }}>{selectedProject.client}</div>
                  </div>
                )}
                {selectedProject.status && (
                  <div>
                    <span style={{ fontSize: '11.5px', color: 'var(--slate-2)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Status</span>
                    <div style={{ fontWeight: '600', fontSize: '13.5px', color: 'var(--blue)', marginTop: '2px' }}>{selectedProject.status}</div>
                  </div>
                )}
              </div>

              {selectedProject.challenge && (
                <div style={{ borderLeft: '3px solid var(--cyan)', paddingLeft: '16px' }}>
                  <h4 style={{ fontSize: '13.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue)', margin: '0 0 6px', fontFamily: 'var(--font-mono)' }}>The Challenge</h4>
                  <p style={{ fontSize: '14.5px', lineHeight: '1.6', margin: 0, color: 'var(--slate)' }}>{selectedProject.challenge}</p>
                </div>
              )}

              {selectedProject.approach && (
                <div style={{ borderLeft: '3px solid var(--blue)', paddingLeft: '16px' }}>
                  <h4 style={{ fontSize: '13.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue)', margin: '0 0 6px', fontFamily: 'var(--font-mono)' }}>Our Engineering Approach</h4>
                  <p style={{ fontSize: '14.5px', lineHeight: '1.6', margin: 0, color: 'var(--slate)' }}>{selectedProject.approach}</p>
                </div>
              )}

              {selectedProject.outcome && (
                <div style={{ borderLeft: '3px solid var(--admin-success)', paddingLeft: '16px' }}>
                  <h4 style={{ fontSize: '13.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--admin-success)', margin: '0 0 6px', fontFamily: 'var(--font-mono)' }}>Outcome &amp; Results</h4>
                  <p style={{ fontSize: '14.5px', lineHeight: '1.6', margin: 0, color: 'var(--slate)' }}>{selectedProject.outcome}</p>
                </div>
              )}

              <div>
                <h4 style={{ fontSize: '12.5px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--slate-2)', margin: '0 0 8px', fontFamily: 'var(--font-mono)' }}>Technologies &amp; Architecture</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {(Array.isArray(selectedProject.tags) ? selectedProject.tags : selectedProject.tags?.split(',') || []).map((t, i) => (
                    <span key={i} className="tech-tag">{typeof t === 'string' ? t.trim() : t}</span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '18px', borderTop: '1px solid var(--line)', flexWrap: 'wrap', gap: '12px' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setSelectedProject(null)}>
                  Close Case Study
                </button>
                <Link to="/contact" className="btn btn-primary" onClick={() => setSelectedProject(null)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span>Discuss a similar build</span>
                  <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <section style={{paddingTop:0}}>
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow">Our services</div>
            <h2>Full-cycle software development &amp; delivery</h2>
            <p>Dedicated product engineers, cloud architects, and UI/UX designers. We build maintainable web, mobile, cloud, and AI applications tailored to real business outcomes.</p>
          </div>
          <div className="grid3" id="capabilities">
             {capabilities?.map(cap => (
               <div key={cap.id} className="card">
                 <div className="cap-icon"><ServiceIcon name={cap.icon} size={22} /></div>
                 <h3>{cap.title}</h3>
                 <p>{cap.text}</p>
               </div>
             ))}
          </div>
        </div>
      </section>

      <section className="section-content">
        <div className="wrap">
          <div className="cta-band">
            <h2>{ctaTitle}</h2>
            <p>{ctaText}</p>
            <div className="btnrow">
              <Link to="/contact" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <span>{ctaBtnText}</span>
                <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
