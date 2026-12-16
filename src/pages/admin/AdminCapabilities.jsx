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
      showToast('Lab capability saved', 'success');
      closeModal();
    } catch (err) {
      showToast('Error saving lab capability', 'error');
    }
  };

  const confirmDelete = (id) => setDeleteConfirmId(id);

  const handleDelete = async () => {
    if (deleteConfirmId) {
      try {
        dispatch(deleteCapability(deleteConfirmId));
        await dispatch(saveContent());
        showToast('Lab capability removed', 'info');
        setDeleteConfirmId(null);
      } catch (err) {
        showToast('Error deleting lab capability', 'error');
      }
    }
  };

  return (
    <section id="tab-capabilities" className="tab-content active">
      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h3>Research Labs & Capabilities</h3>
            <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: 'var(--admin-slate)' }}>Manage the six research labs and their focus descriptions</p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => openModal()}>+ Add Lab</button>
        </div>
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Icon</th>
                <th>Lab Name</th>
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
              <h3 id="cap-modal-title">{formData.id ? 'Edit Lab' : 'Add Lab / Capability'}</h3>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form id="capability-form" onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Lab Title *</label>
                  <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Applied AI Lab" />
                </div>
                <div className="form-group">
                  <label>Lab Icon *</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--paper)', border: '1px solid var(--admin-line)', fontSize: '20px', flexShrink: 0 }}>
                      {formData.icon || '⚙️'}
                    </div>
                    <select 
                      name="icon" 
                      value={formData.icon || '⚙️'} 
                      onChange={handleChange} 
                      required
                      style={{ flex: 1 }}
                    >
                      <option value="🧠">🧠 Applied AI &amp; Neural Systems</option>
                      <option value="🤖">🤖 Robotics &amp; Autonomous Systems</option>
                      <option value="⚡">⚡ Energy Systems &amp; Power Electronics</option>
                      <option value="🛡️">🛡️ Embedded Security &amp; Firmware</option>
                      <option value="🩺">🩺 Health Tech &amp; Bio-Sensors</option>
                      <option value="📐">📐 Product Design &amp; CAD</option>
                      <option value="🔬">🔬 Quantum &amp; Applied Physics</option>
                      <option value="📡">📡 IoT &amp; Telecommunications</option>
                      <option value="🛰️">🛰️ Aerospace &amp; Spatial Systems</option>
                      <option value="👁️">👁️ Computer Vision &amp; Optics</option>
                      <option value="⚙️">⚙️ Hardware &amp; Embedded Systems</option>
                      <option value="🔋">🔋 Battery &amp; Energy Storage</option>
                      <option value="💡">💡 Frontier R&amp;D &amp; Innovation</option>
                      <option value="🌐">🌐 Distributed Cloud &amp; Edge</option>
                    </select>
                  </div>
                </div>
                <div className="form-group full">
                  <label>Description *</label>
                  <textarea name="text" value={formData.text} onChange={handleChange} required placeholder="What engineering capabilities does this lab offer?"></textarea>
                </div>
              </div>
              <div className="btnrow">
                <button type="submit" className="btn btn-primary">Save Lab</button>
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
              Are you sure you want to permanently delete this lab capability? This action cannot be undone.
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
