import { useSelector } from 'react-redux';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Projects() {
  const { projects } = useSelector((state) => state.content);
  const [filter, setFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  const categories = ['All', ...new Set(projects?.map(p => p.category) || [])];
  const filteredProjects = filter === 'All' ? projects : projects?.filter(p => p.category === filter);

  return (
    <main id="projects" className="screen active">
      <section className="page-hero" style={{ paddingBottom: '12px' }}>
        <div className="wrap">
          <div className="eyebrow">Our work</div>
          <h1 style={{ fontSize: 'clamp(28px,4vw,44px)', maxWidth: '700px', marginBottom: '12px' }}>Software products, built end to end</h1>
          <p style={{ color: 'var(--slate)', fontSize: '16px', maxWidth: '620px', marginBottom: '18px' }}>From architecture and UI/UX design to production cloud deployment. Click into any project for full engineering details.</p>
          <div className="filters">
            {categories.map(cat => (
              <button 
                key={cat} 
                className={filter === cat ? 'is-active' : ''}
                onClick={() => setFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="section-content">
        <div className="wrap">
          <div className="grid3">
            {filteredProjects?.map(project => (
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
    </main>
  );
}
