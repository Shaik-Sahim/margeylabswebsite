import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { markInquiryRead, deleteInquiry, saveContent } from '../../store/contentSlice';
import { useToast } from '../../context/ToastContext';
import { Mail } from 'lucide-react';

export default function AdminInquiries({ selectedInqId, onClearIntent }) {
  const { inquiries } = useSelector(state => state.content);
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const [selectedInq, setSelectedInq] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  useEffect(() => {
    if (selectedInqId && inquiries) {
      const found = inquiries.find(i => i.id === selectedInqId);
      if (found) {
        setSelectedInq(found);
        if (found.status === 'unread') {
          handleMarkRead(found.id);
        }
      }
      if (typeof onClearIntent === 'function') {
        onClearIntent();
      }
    }
  }, [selectedInqId, inquiries]);

  const handleMarkRead = async (id) => {
    dispatch(markInquiryRead(id));
    await dispatch(saveContent());
    if (selectedInq && selectedInq.id === id) {
      setSelectedInq(prev => ({ ...prev, status: 'read' }));
    }
  };

  const openInquiry = (inq) => {
    setSelectedInq(inq);
    if (inq.status === 'unread') {
      handleMarkRead(inq.id);
    }
  };

  const confirmDelete = (id) => setDeleteConfirmId(id);

  const handleDelete = async () => {
    if (deleteConfirmId) {
      try {
        dispatch(deleteInquiry(deleteConfirmId));
        await dispatch(saveContent());
        if (selectedInq?.id === deleteConfirmId) {
          setSelectedInq(null);
        }
        showToast('Inquiry removed', 'info');
        setDeleteConfirmId(null);
      } catch (err) {
        showToast('Error deleting inquiry', 'error');
      }
    }
  };

  return (
    <section id="tab-inquiries" className="tab-content active">
      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h3 style={{ margin: 0 }}>Inquiries &amp; Messages</h3>
            <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: 'var(--admin-slate)' }}>Client and partner form submissions received from the public Contact page</p>
          </div>
        </div>
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Sender Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Message Excerpt</th>
                <th>Received At</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody id="inquiries-table-body">
              {inquiries?.length > 0 ? inquiries.map(inq => (
                <tr key={inq.id} style={inq.status === 'unread' ? { background: 'rgba(53,208,240,0.04)', fontWeight: 500 } : {}}>
                  <td><b>{inq.name}</b></td>
                  <td><a href={`mailto:${inq.email}`} style={{ color: 'var(--admin-blue)', textDecoration: 'underline' }}>{inq.email}</a></td>
                  <td>{inq.company || '—'}</td>
                  <td style={{ maxWidth: '300px', fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{inq.message}</td>
                  <td style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>{inq.createdAt}</td>
                  <td>
                    <span className="badge-standard" style={inq.status === 'unread' ? { background: '#FEF3C7', color: '#B45309', fontWeight: 600, border: '1px solid #FCD34D' } : {}}>
                      {inq.status?.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button className="btn-action" onClick={() => openInquiry(inq)}>View Message</button>
                      <button className="btn-action btn-danger-action" onClick={() => confirmDelete(inq.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--admin-slate-2)', padding: '24px' }}>No inquiries received yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Message Review Modal */}
      {selectedInq && (
        <div className="modal-overlay" style={{ display: 'flex' }} onClick={() => setSelectedInq(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px' }}>
            <div className="modal-header">
              <div>
                <span className="badge-standard" style={{ marginBottom: '6px', display: 'inline-block' }}>
                  {selectedInq.status === 'unread' ? 'UNREAD MESSAGE' : 'READ MESSAGE'}
                </span>
                <h3 style={{ margin: 0, fontSize: '20px' }}>Message from {selectedInq.name}</h3>
                <span style={{ fontSize: '12.5px', color: 'var(--admin-slate)' }}>Received on {selectedInq.createdAt}</span>
              </div>
              <button type="button" className="modal-close" onClick={() => setSelectedInq(null)}>&times;</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid var(--admin-line)' }}>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>Sender Email</span>
                  <div style={{ fontWeight: '600', fontSize: '13.5px' }}>
                    <a href={`mailto:${selectedInq.email}`} style={{ color: 'var(--admin-blue)' }}>{selectedInq.email}</a>
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>Company / Org</span>
                  <div style={{ fontWeight: '600', fontSize: '13.5px' }}>{selectedInq.company || '—'}</div>
                </div>
              </div>

              <div>
                <h4 style={{ margin: '0 0 6px', fontSize: '13.5px' }}>Message</h4>
                <div style={{ background: '#FFF', border: '1px solid var(--admin-line)', padding: '14px', borderRadius: '8px', fontSize: '14px', lineHeight: '1.6', color: 'var(--admin-ink)', whiteSpace: 'pre-wrap' }}>
                  {selectedInq.message}
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--admin-line)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <a href={`mailto:${selectedInq.email}?subject=Re: Inquiry from ${selectedInq.name}`} className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Mail size={15} strokeWidth={2} />
                  <span>Reply via Email</span>
                </a>
                <button type="button" className="btn btn-ghost" onClick={() => setSelectedInq(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="modal-overlay" style={{ display: 'flex', zIndex: 200 }} onClick={() => setDeleteConfirmId(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Confirm Deletion</h3>
              <button className="modal-close" onClick={() => setDeleteConfirmId(null)}>&times;</button>
            </div>
            <div style={{ marginBottom: '20px', fontSize: '14px', color: 'var(--admin-slate)' }}>
              Are you sure you want to permanently delete this inquiry message? This action cannot be undone.
            </div>
            <div className="btnrow" style={{ marginTop: 0, justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteConfirmId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
