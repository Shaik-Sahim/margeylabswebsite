import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { saveTimelineItem, deleteTimelineItem, saveContent } from '../../store/contentSlice';
import { useToast } from '../../context/ToastContext';

export default function AdminTimeline() {
  const { timeline } = useSelector(state => state.content);
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const openModal = (item = null) => {
    if (item) {
      setFormData(item);
    } else {
      setFormData({ year: '', title: '', text: '' });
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
      dispatch(saveTimelineItem(formData));
      await dispatch(saveContent());
      showToast('Milestone saved', 'success');
      closeModal();
    } catch (err) {
      showToast('Error saving milestone', 'error');
    }
  };

  const confirmDelete = (item) => {
    setItemToDelete(item);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (itemToDelete) {
      try {
        const identifier = itemToDelete.id || itemToDelete.title;
        dispatch(deleteTimelineItem(identifier));
        await dispatch(saveContent());
        showToast('Milestone removed', 'info');
        setIsDeleteModalOpen(false);
        setItemToDelete(null);
      } catch (err) {
        showToast('Error deleting milestone', 'error');
      }
    }
  };

  return (
    <section id="tab-timeline" className="tab-content active">
      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h3>Company Milestones & Journey</h3>
            <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: 'var(--admin-slate)' }}>Manage history milestones on the About page</p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => openModal()}>+ Add Milestone</button>
        </div>
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Title</th>
                <th>Details</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody id="timeline-table-body">
              {timeline?.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td><b style={{ color: 'var(--admin-blue)', fontFamily: 'var(--font-mono)' }}>{item.year}</b></td>
                  <td><b>{item.title}</b></td>
                  <td style={{ maxWidth: '400px', fontSize: '13.5px', color: 'var(--admin-slate)' }}>{item.text}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button className="btn-action" onClick={() => openModal(item)}>Edit</button>
                      <button className="btn-action btn-danger-action" onClick={() => confirmDelete(item)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" id="timeline-modal" style={{ display: 'flex' }}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="tl-modal-title">{formData.id ? 'Edit Milestone' : 'Add Milestone'}</h3>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form id="timeline-form" onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Year *</label>
                  <input type="text" name="year" value={formData.year} onChange={handleChange} required placeholder="e.g. 2026" />
                </div>
                <div className="form-group">
                  <label>Milestone Title *</label>
                  <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Cloud & AI Services Expansion" />
                </div>
                <div className="form-group full">
                  <label>Description *</label>
                  <textarea name="text" value={formData.text} onChange={handleChange} required placeholder="Key accomplishment details..."></textarea>
                </div>
              </div>
              <div className="btnrow">
                <button type="submit" className="btn btn-primary">Save Milestone</button>
                <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="modal-overlay" style={{ display: 'flex', zIndex: 200 }}>
          <div className="modal-card" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Confirm Deletion</h3>
              <button className="modal-close" onClick={() => setIsDeleteModalOpen(false)}>&times;</button>
            </div>
            <div style={{ marginBottom: '24px', fontSize: '14px', color: 'var(--admin-slate)' }}>
              Are you sure you want to permanently delete <b>{itemToDelete?.title}</b>? This action cannot be undone.
            </div>
            <div className="btnrow">
              <button className="btn btn-danger" onClick={handleDelete}>Yes, Delete</button>
              <button className="btn btn-ghost" onClick={() => setIsDeleteModalOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
