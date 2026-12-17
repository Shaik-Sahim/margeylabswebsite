import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { saveProject, deleteProject, saveContent } from '../../store/contentSlice';
import { useToast } from '../../context/ToastContext';

export default function AdminProjects({ autoOpenModal, onClearIntent }) {
  const { projects } = useSelector(state => state.content);
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (autoOpenModal) {
      openModal();
      if (typeof onClearIntent === 'function') {
        onClearIntent();
      }
    }
  }, [autoOpenModal]);

  const filteredProjects = (projects || []).filter(p => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      p.title?.toLowerCase().includes(s) ||
      p.category?.toLowerCase().includes(s) ||
      p.summary?.toLowerCase().includes(s) ||
      (Array.isArray(p.tags) ? p.tags.join(' ') : p.tags || '').toLowerCase().includes(s)
    );
  });

  const openModal = (project = null) => {
    if (project) {
      setFormData(project);
    } else {
      setFormData({
        title: '',
        category: 'Web Platforms',
        status: 'In production',
        year: '',
        client: '',
        role: '',
        tags: '',
        summary: '',
        challenge: '',
        approach: '',
        featured: false
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTagsChange = (e) => {
    setFormData(prev => ({ ...prev, tags: e.target.value }));
  };

  const handleCheckChange = (e) => {
    setFormData(prev => ({ ...prev, featured: e.target.checked }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      let parsedTags = formData.tags;
      if (typeof parsedTags === 'string') {
        parsedTags = parsedTags.split(',').map(t => t.trim()).filter(Boolean);
      }
      dispatch(saveProject({ ...formData, tags: parsedTags }));
      await dispatch(saveContent());
      showToast('Project saved', 'success');
      closeModal();
    } catch (err) {
      showToast('Error saving project', 'error');
    }
  };

  const confirmDelete = (id) => setDeleteConfirmId(id);

  const handleDelete = async () => {
    if (deleteConfirmId) {
      try {
        dispatch(deleteProject(deleteConfirmId));
        await dispatch(saveContent());
        showToast('Project deleted', 'info');
        setDeleteConfirmId(null);
      } catch (err) {
        showToast('Error deleting project', 'error');
      }
    }
  };

  return (
    <section id="tab-projects" className="tab-content active">
      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h3>All Software Projects</h3>
            <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: 'var(--admin-slate)' }}>Manage project titles, technology tags, case studies, and featured flags</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input 
              type="text" 
              placeholder="Search projects..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              style={{ padding: '8px 14px', border: '1px solid var(--admin-line)', borderRadius: '8px', fontSize: '13.5px' }} 
            />
            <button className="btn btn-primary btn-sm" onClick={() => openModal()}>+ Add Project</button>
          </div>
        </div>
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Project Name</th>
                <th>Category</th>
                <th>Tech Stack</th>
                <th>Featured</th>
                <th>Status</th>
                <th>Timeline</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody id="projects-table-body">
              {filteredProjects?.map(p => (
                <tr key={p.id}>
                  <td>
                    <b>{p.title}</b>
                    <div style={{ fontSize: '12.5px', color: 'var(--admin-slate-2)', marginTop: '4px', lineHeight: '1.4', maxWidth: '200px' }}>{p.summary?.substring(0, 80)}...</div>
                  </td>
                  <td><span className="badge-standard">{p.category}</span></td>
                  <td>
                    <div className="tag-group" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '180px' }}>
                      {(Array.isArray(p.tags) ? p.tags : (p.tags?.split(', ') || [])).map(t => <span key={t} className="badge-standard">{t}</span>)}
                    </div>
                  </td>
                  <td>
                    {p.featured && (
                      <span className="badge-featured" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#FEF3C7', color: '#D97706', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 600 }}>
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        Featured
                      </span>
                    )}
                  </td>
                  <td>{p.status}</td>
                  <td>{p.year}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button className="btn-action" onClick={() => openModal(p)}>Edit</button>
                      <button className="btn-action btn-danger-action" onClick={() => confirmDelete(p.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" id="project-modal" style={{ display: 'flex' }}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="project-modal-title">{formData.id ? 'Edit Project' : 'Add Project'}</h3>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form id="project-form" onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Project Title *</label>
                  <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Aether" />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select name="category" value={formData.category} onChange={handleChange} required>
                    <option value="Web Platforms">Web Platforms</option>
                    <option value="Enterprise Software">Enterprise Software</option>
                    <option value="Mobile & Web Apps">Mobile &amp; Web Apps</option>
                    <option value="AI & Automation">AI &amp; Automation</option>
                    <option value="Cloud & Security">Cloud &amp; Security</option>
                    <option value="Health Tech Software">Health Tech Software</option>
                    <option value="UI/UX & Product Design">UI/UX &amp; Product Design</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Timeline / Year *</label>
                  <input type="text" name="year" value={formData.year} onChange={handleChange} required placeholder="e.g. 2024 – Present" />
                </div>
                <div className="form-group">
                  <label>Status *</label>
                  <select name="status" value={formData.status} onChange={handleChange} required>
                    <option value="In production">In production</option>
                    <option value="Deployed, 40+ sites">Deployed</option>
                    <option value="Clinical pilot">Clinical pilot</option>
                    <option value="In development">In development</option>
                    <option value="Licensed">Licensed</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Client / Scope</label>
                  <input type="text" name="client" value={formData.client} onChange={handleChange} placeholder="e.g. Internal product or Partner" />
                </div>
                <div className="form-group">
                  <label>Our Engineering Role</label>
                  <input type="text" name="role" value={formData.role} onChange={handleChange} placeholder="e.g. Full-stack architecture, UI/UX & cloud deployment" />
                </div>
                <div className="form-group full">
                  <label>Technology Tags (comma separated)</label>
                  <input type="text" name="tags" value={Array.isArray(formData.tags) ? formData.tags.join(', ') : formData.tags} onChange={handleTagsChange} placeholder="e.g. React, Next.js, Node.js, PostgreSQL, AWS, AI" />
                </div>
                <div className="form-group full">
                  <label>Summary *</label>
                  <textarea name="summary" value={formData.summary} onChange={handleChange} required placeholder="Brief 1-2 sentence overview..."></textarea>
                </div>
                <div className="form-group full">
                  <label>The Challenge</label>
                  <textarea name="challenge" value={formData.challenge} onChange={handleChange} placeholder="What specific problem or constraint needed solving?"></textarea>
                </div>
                <div className="form-group full">
                  <label>Our Technical Approach</label>
                  <textarea name="approach" value={formData.approach || ''} onChange={handleChange} placeholder="Architecture, APIs, cloud stack, and implementation details..."></textarea>
                </div>
                <div className="form-group full">
                  <label>Outcome &amp; Field Results</label>
                  <textarea name="outcome" value={formData.outcome || ''} onChange={handleChange} placeholder="Measured impact, energy savings, latency drops, or deployment metrics..."></textarea>
                </div>
                <div className="form-group full" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexDirection: 'row' }}>
                  <input type="checkbox" name="featured" checked={formData.featured} onChange={handleCheckChange} style={{ width: 'auto', cursor: 'pointer' }} />
                  <label style={{ margin: 0, cursor: 'pointer' }}>Feature this project on the Homepage</label>
                </div>
              </div>
              <div className="btnrow">
                <button type="submit" className="btn btn-primary">Save Project</button>
                <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="modal-overlay" style={{ display: 'flex', zIndex: 200 }}>
          <div className="modal-card" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Confirm Deletion</h3>
              <button className="modal-close" onClick={() => setDeleteConfirmId(null)}>&times;</button>
            </div>
            <div style={{ marginBottom: '24px', fontSize: '14px', color: 'var(--admin-slate)' }}>
              Are you sure you want to permanently delete this project? This action cannot be undone.
            </div>
            <div className="btnrow">
              <button className="btn btn-danger" onClick={handleDelete}>Yes, Delete</button>
              <button className="btn btn-ghost" onClick={() => setDeleteConfirmId(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
