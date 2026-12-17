import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { saveCapability, deleteCapability, saveContent } from '../../store/contentSlice';
import { useToast } from '../../context/ToastContext';

export default function AdminCapabilities({ autoOpenModal, onClearIntent }) {
  const { capabilities } = useSelector(state => state.content);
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

  const openModal = (cap = null) => {
    if (cap) {
      setFormData(cap);
    } else {
      setFormData({ title: '', icon: '⚙️', text: '' });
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
      dispatch(saveCapability(formData));
      await dispatch(saveContent());
      showToast('Service capability saved', 'success');
      closeModal();
    } catch (err) {
      showToast('Error saving service capability', 'error');
    }
  };

  const confirmDelete = (id) => setDeleteConfirmId(id);

  const handleDelete = async () => {
    if (deleteConfirmId) {
      try {
        dispatch(deleteCapability(deleteConfirmId));
        await dispatch(saveContent());
        showToast('Service capability removed', 'info');
        setDeleteConfirmId(null);
      } catch (err) {
        showToast('Error deleting service capability', 'error');
      }
    }
  };

  return (
    <section id="tab-capabilities" className="tab-content active">
      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h3>Services &amp; Capabilities</h3>
            <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: 'var(--admin-slate)' }}>Manage software development services and their descriptions</p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => openModal()}>+ Add Service</button>
        </div>
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Icon</th>
                <th>Service Name</th>
                <th>Description</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody id="capabilities-table-body">
              {capabilities?.map(c => (
                <tr key={c.id}>
                  <td>
                    <div className="cap-icon" style={{ width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--paper)', border: '1px solid var(--admin-line)' }}>{c.icon}</div>
                  </td>
                  <td><b>{c.title}</b></td>
                  <td style={{ maxWidth: '340px', fontSize: '13.5px', color: 'var(--admin-slate)' }}>{c.text}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button className="btn-action" onClick={() => openModal(c)}>Edit</button>
                      <button className="btn-action btn-danger-action" onClick={() => confirmDelete(c.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" id="capability-modal" style={{ display: 'flex' }}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="cap-modal-title">{formData.id ? 'Edit Service' : 'Add Service / Capability'}</h3>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form id="capability-form" onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Service Title *</label>
                  <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Custom Software Development" />
                </div>
                <div className="form-group">
                  <label>Service Icon *</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--paper)', border: '1px solid var(--admin-line)', fontSize: '20px', flexShrink: 0 }}>
                      {formData.icon || '💻'}
                    </div>
                    <select 
                      name="icon" 
                      value={formData.icon || '💻'} 
                      onChange={handleChange} 
                      required
                      style={{ flex: 1 }}
                    >
                      <option value="💻">💻 Custom Software Development</option>
                      <option value="📱">📱 Web &amp; Mobile Apps</option>
                      <option value="🤖">🤖 AI &amp; Automation</option>
                      <option value="☁️">☁️ Cloud &amp; DevOps</option>
                      <option value="🎨">🎨 UI/UX &amp; Product Design</option>
                      <option value="🛡️">🛡️ API, Security &amp; QA</option>
                      <option value="🧠">🧠 Data &amp; Machine Learning</option>
                      <option value="⚡">⚡ High-Performance APIs</option>
                      <option value="⚙️">⚙️ System Integrations</option>
                      <option value="🌐">🌐 SaaS &amp; Web Platforms</option>
                      <option value="💡">💡 Technology Consulting</option>
                    </select>
                  </div>
                </div>
                <div className="form-group full">
                  <label>Description *</label>
                  <textarea name="text" value={formData.text} onChange={handleChange} required placeholder="What engineering services does this practice deliver?"></textarea>
                </div>
              </div>
              <div className="btnrow">
                <button type="submit" className="btn btn-primary">Save Service</button>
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
              Are you sure you want to permanently delete this service capability? This action cannot be undone.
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
