import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { saveRole, deleteRole, saveContent } from '../../store/contentSlice';
import { useToast } from '../../context/ToastContext';

export default function AdminRoles({ autoOpenModal, onClearIntent }) {
  const { roles } = useSelector(state => state.content);
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  useEffect(() => {
    if (autoOpenModal) {
      openModal();
      if (typeof onClearIntent === 'function') {
        onClearIntent();
      }
    }
  }, [autoOpenModal]);

  const openModal = (role = null) => {
    if (role) {
      setFormData(role);
    } else {
      setFormData({ title: '', team: '', location: '', type: 'Full-time', experience: '2 – 5 Years' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      dispatch(saveRole(formData));
      await dispatch(saveContent());
      showToast('Career role saved', 'success');
      closeModal();
    } catch (err) {
      showToast('Error saving career role', 'error');
    }
  };

  const confirmDelete = (id) => setDeleteConfirmId(id);

  const handleDelete = async () => {
    if (deleteConfirmId) {
      try {
        dispatch(deleteRole(deleteConfirmId));
        await dispatch(saveContent());
        showToast('Career role removed', 'info');
        setDeleteConfirmId(null);
      } catch (err) {
        showToast('Error deleting career role', 'error');
      }
    }
  };

  return (
    <section id="tab-careers" className="tab-content active">
      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h3>Careers & Open Positions</h3>
            <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: 'var(--admin-slate)' }}>Manage open software engineering and service roles</p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => openModal()}>+ Post New Role</button>
        </div>
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Team / Practice</th>
                <th>Location</th>
                <th>Type</th>
                <th>Experience</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody id="roles-table-body">
              {roles?.map(r => (
                <tr key={r.id}>
                  <td><b>{r.title}</b></td>
                  <td><span className="badge-standard">{r.team}</span></td>
                  <td>{r.location}</td>
                  <td>{r.type}</td>
                  <td><span className="badge-standard">{r.experience || '2 – 5 Years'}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button className="btn-action" onClick={() => openModal(r)}>Edit</button>
                      <button className="btn-action btn-danger-action" onClick={() => confirmDelete(r.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" id="role-modal" style={{ display: 'flex' }}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="role-modal-title">{formData.id ? 'Edit Career Role' : 'Post Career Role'}</h3>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form id="role-form" onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Job Title *</label>
                  <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Full-Stack Software Engineer" />
                </div>
                <div className="form-group">
                  <label>Team / Practice *</label>
                  <input type="text" name="team" value={formData.team} onChange={handleChange} required placeholder="e.g. Web & Cloud Engineering" />
                </div>
                <div className="form-group">
                  <label>Location *</label>
                  <input type="text" name="location" value={formData.location} onChange={handleChange} required placeholder="e.g. Bengaluru · On-site" />
                </div>
                <div className="form-group">
                  <label>Employment Type *</label>
                  <select name="type" value={formData.type} onChange={handleChange} required>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Experience Required *</label>
                  <select name="experience" value={formData.experience || '2 – 5 Years'} onChange={handleChange} required>
                    <option value="0 – 2 Years">0 – 2 Years (Entry / Junior)</option>
                    <option value="2 – 5 Years">2 – 5 Years (Mid-Level)</option>
                    <option value="3 – 6 Years">3 – 6 Years (Mid-Senior)</option>
                    <option value="5 – 8 Years">5 – 8 Years (Senior Engineer)</option>
                    <option value="8+ Years">8+ Years (Lead / Staff)</option>
                    <option value="0 – 1 Years">0 – 1 Years (Fresher / Graduate)</option>
                    <option value="Internship">Internship / Student</option>
                  </select>
                </div>
                <div className="form-group full">
                  <label>Role Overview</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Brief summary of responsibilities and scope..."></textarea>
                </div>
              </div>
              <div className="btnrow">
                <button type="submit" className="btn btn-primary">Save Role</button>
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
              Are you sure you want to permanently delete this open position? This action cannot be undone.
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
