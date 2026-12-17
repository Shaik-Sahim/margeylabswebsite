import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateApplicationStatus, deleteApplication, saveContent } from '../../store/contentSlice';
import { useToast } from '../../context/ToastContext';
import { FileText, Mail } from 'lucide-react';

export default function AdminApplications({ selectedAppId, onClearIntent }) {
  const { applications } = useSelector(state => state.content);
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  useEffect(() => {
    if (selectedAppId && applications) {
      const found = applications.find(a => a.id === selectedAppId);
      if (found) {
        setSelectedApp(found);
      }
      if (typeof onClearIntent === 'function') {
        onClearIntent();
      }
    }
  }, [selectedAppId, applications]);

  const filteredApps = (applications || []).filter(app => {
    const matchesFilter = filter === 'all' || app.status === filter;
    const matchesSearch = !search || 
      app.name?.toLowerCase().includes(search.toLowerCase()) ||
      app.role?.toLowerCase().includes(search.toLowerCase()) ||
      app.email?.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleStatusChange = async (id, newStatus) => {
    try {
      dispatch(updateApplicationStatus({ id, status: newStatus }));
      await dispatch(saveContent());
      if (selectedApp && selectedApp.id === id) {
        setSelectedApp(prev => ({ ...prev, status: newStatus }));
      }
      showToast(`Status updated to ${newStatus}`, 'success');
    } catch (err) {
      showToast('Error updating status', 'error');
    }
  };

  const confirmDelete = (id) => setDeleteConfirmId(id);

  const handleDelete = async () => {
    if (deleteConfirmId) {
      try {
        dispatch(deleteApplication(deleteConfirmId));
        await dispatch(saveContent());
        setDeleteConfirmId(null);
        if (selectedApp?.id === deleteConfirmId) {
          setSelectedApp(null);
        }
        showToast('Application removed', 'info');
      } catch (err) {
        showToast('Error deleting application', 'error');
      }
    }
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'new':
        return { background: 'rgba(53, 208, 240, 0.15)', color: '#0284C7', border: '1px solid #38BDF8' };
      case 'reviewing':
        return { background: '#FEF3C7', color: '#B45309', border: '1px solid #FCD34D' };
      case 'shortlisted':
        return { background: 'rgba(16, 185, 129, 0.15)', color: '#059669', border: '1px solid #34D399' };
      case 'interview':
        return { background: 'rgba(99, 102, 241, 0.15)', color: '#4F46E5', border: '1px solid #818CF8' };
      case 'rejected':
        return { background: '#FEE2E2', color: '#DC2626', border: '1px solid #FCA5A5' };
      case 'hired':
        return { background: '#DCFCE7', color: '#15803D', border: '1px solid #86EFAC' };
      default:
        return { background: '#F1F5F9', color: '#475569' };
    }
  };

  return (
    <section id="tab-applications" className="tab-content active">
      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h3 style={{ margin: 0 }}>Job Applications & Candidate Submissions</h3>
            <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: 'var(--admin-slate)' }}>
              Review resumes, experience, links, and candidate profiles submitted through the Careers page
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input 
              type="text" 
              placeholder="Search candidate or role..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ padding: '7px 14px', border: '1px solid var(--admin-line)', borderRadius: '8px', fontSize: '13px', width: '220px' }} 
            />
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--admin-line)' }}>
          {[
            { id: 'all', label: 'All Applications' },
            { id: 'new', label: 'New / Unread' },
            { id: 'reviewing', label: 'In Review' },
            { id: 'interview', label: 'Interviewing' },
            { id: 'shortlisted', label: 'Shortlisted' },
            { id: 'rejected', label: 'Archived' },
          ].map(tab => {
            const count = tab.id === 'all' 
              ? (applications?.length || 0) 
              : (applications?.filter(a => a.status === tab.id).length || 0);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: filter === tab.id ? '1px solid var(--admin-blue)' : '1px solid transparent',
                  background: filter === tab.id ? 'rgba(30, 111, 224, 0.1)' : '#F8FAFC',
                  color: filter === tab.id ? 'var(--admin-blue)' : 'var(--admin-slate)',
                  fontWeight: filter === tab.id ? '600' : '500',
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>{tab.label}</span>
                <span style={{ 
                  background: filter === tab.id ? 'var(--admin-blue)' : '#E2E8F0', 
                  color: filter === tab.id ? '#FFF' : '#64748B', 
                  padding: '1px 6px', 
                  borderRadius: '99px', 
                  fontSize: '11px' 
                }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Role Applied</th>
                <th>Experience</th>
                <th>Contact</th>
                <th>Links & Resume</th>
                <th>Status</th>
                <th>Applied At</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.length > 0 ? filteredApps.map(app => (
                <tr key={app.id} style={app.status === 'new' ? { background: 'rgba(53,208,240,0.04)' } : {}}>
                  <td>
                    <b style={{ color: 'var(--admin-ink)', display: 'block' }}>{app.name}</b>
                    {app.currentRole && (
                      <span style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>{app.currentRole}</span>
                    )}
                  </td>
                  <td>
                    <span style={{ 
                      display: 'inline-block', 
                      background: '#F1F5F9', 
                      color: 'var(--admin-ink)', 
                      padding: '3px 8px', 
                      borderRadius: '4px', 
                      fontSize: '12.5px',
                      fontWeight: '500'
                    }}>
                      {app.role}
                    </span>
                  </td>
                  <td style={{ fontSize: '13px' }}>{app.experience || '—'}</td>
                  <td>
                    <div style={{ fontSize: '13px' }}>
                      <a href={`mailto:${app.email}`} style={{ color: 'var(--admin-blue)', display: 'block', textDecoration: 'underline' }}>{app.email}</a>
                      {app.phone && <span style={{ color: 'var(--admin-slate)', fontSize: '12px' }}>{app.phone}</span>}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      {app.linkedin && (
                        <a href={app.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: '#0A66C2', fontSize: '12px', fontWeight: '600', textDecoration: 'underline' }}>LinkedIn ↗</a>
                      )}
                      {app.github && (
                        <a href={app.github} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--admin-ink)', fontSize: '12px', fontWeight: '600', textDecoration: 'underline' }}>GitHub ↗</a>
                      )}
                      {app.resumeName && (
                        <button 
                          type="button" 
                          onClick={() => setSelectedApp(app)}
                          style={{
                            background: 'rgba(16, 185, 129, 0.1)',
                            border: '1px solid #10B981',
                            color: '#059669',
                            fontSize: '11px',
                            fontWeight: '600',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          <FileText size={12} strokeWidth={2} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} />
                          {app.resumeName}
                        </button>
                      )}
                    </div>
                  </td>
                  <td>
                    <select 
                      value={app.status || 'new'} 
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      style={{
                        ...getStatusBadgeStyle(app.status),
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        outline: 'none'
                      }}
                    >
                      <option value="new">New</option>
                      <option value="reviewing">In Review</option>
                      <option value="interview">Interview</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="hired">Hired</option>
                      <option value="rejected">Archived</option>
                    </select>
                  </td>
                  <td style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>{app.createdAt}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button className="btn-action" onClick={() => setSelectedApp(app)}>View Details</button>
                      <button className="btn-action btn-danger-action" onClick={() => confirmDelete(app.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: 'var(--admin-slate-2)', padding: '28px' }}>
                    No applications found for this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Candidate Full Profile & Resume View Modal */}
      {selectedApp && (
        <div className="modal-overlay" style={{ display: 'flex' }} onClick={() => setSelectedApp(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <div>
                <span style={{ 
                  ...getStatusBadgeStyle(selectedApp.status), 
                  padding: '3px 8px', 
                  borderRadius: '4px', 
                  fontSize: '11px', 
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  display: 'inline-block',
                  marginBottom: '6px'
                }}>
                  {selectedApp.status}
                </span>
                <h3 style={{ margin: 0, fontSize: '20px' }}>{selectedApp.name}</h3>
                <p style={{ margin: '4px 0 0', color: 'var(--admin-slate)', fontSize: '13px' }}>
                  Applied for: <strong>{selectedApp.role}</strong>
                </p>
              </div>
              <button type="button" className="modal-close" onClick={() => setSelectedApp(null)}>&times;</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid var(--admin-line)' }}>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>Email</span>
                  <div style={{ fontWeight: '600', fontSize: '13.5px' }}>
                    <a href={`mailto:${selectedApp.email}`} style={{ color: 'var(--admin-blue)' }}>{selectedApp.email}</a>
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>Phone</span>
                  <div style={{ fontWeight: '600', fontSize: '13.5px' }}>{selectedApp.phone || '—'}</div>
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>Experience</span>
                  <div style={{ fontWeight: '600', fontSize: '13.5px' }}>{selectedApp.experience || '—'}</div>
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>Current Position</span>
                  <div style={{ fontWeight: '600', fontSize: '13.5px' }}>{selectedApp.currentRole || '—'}</div>
                </div>
              </div>

              {/* Profiles */}
              <div>
                <h4 style={{ margin: '0 0 8px', fontSize: '13.5px' }}>Online Profiles & Links</h4>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {selectedApp.linkedin && (
                    <a href={selectedApp.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" style={{ gap: '6px' }}>
                      <span>LinkedIn Profile ↗</span>
                    </a>
                  )}
                  {selectedApp.github && (
                    <a href={selectedApp.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" style={{ gap: '6px' }}>
                      <span>GitHub / Portfolio ↗</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Cover Note */}
              {selectedApp.coverNote && (
                <div>
                  <h4 style={{ margin: '0 0 6px', fontSize: '13.5px' }}>Candidate Statement / Note</h4>
                  <div style={{ background: '#FFF', border: '1px solid var(--admin-line)', padding: '12px 14px', borderRadius: '8px', fontSize: '13.5px', lineHeight: '1.6', color: 'var(--admin-ink)', whiteSpace: 'pre-wrap' }}>
                    {selectedApp.coverNote}
                  </div>
                </div>
              )}

              {/* Resume File */}
              {selectedApp.resumeName && (
                <div>
                  <h4 style={{ margin: '0 0 6px', fontSize: '13.5px' }}>Uploaded Resume Document</h4>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '8px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#166534', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <FileText size={14} strokeWidth={2} />
                      {selectedApp.resumeName}
                    </span>
                    {selectedApp.resumeData ? (
                      <a href={selectedApp.resumeData} download={selectedApp.resumeName} className="btn btn-primary btn-sm">Download Resume</a>
                    ) : (
                      <span style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>Document attached</span>
                    )}
                  </div>
                </div>
              )}

              {/* Update Status Actions */}
              <div style={{ borderTop: '1px solid var(--admin-line)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '600' }}>Update Pipeline:</span>
                  <select 
                    value={selectedApp.status || 'new'} 
                    onChange={(e) => handleStatusChange(selectedApp.id, e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--admin-line)', fontSize: '13px' }}
                  >
                    <option value="new">New</option>
                    <option value="reviewing">In Review</option>
                    <option value="interview">Schedule Interview</option>
                    <option value="shortlisted">Shortlist</option>
                    <option value="hired">Hired</option>
                    <option value="rejected">Archive / Reject</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <a href={`mailto:${selectedApp.email}?subject=Margey Labs Application: ${selectedApp.role}`} className="btn btn-primary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={14} strokeWidth={2} />
                    <span>Reply via Email</span>
                  </a>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedApp(null)}>Close</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="modal-overlay" style={{ display: 'flex' }} onClick={() => setDeleteConfirmId(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3>Delete Application</h3>
              <button className="modal-close" onClick={() => setDeleteConfirmId(null)}>&times;</button>
            </div>
            <p style={{ fontSize: '14px', color: 'var(--admin-slate)', lineHeight: '1.5', margin: '0 0 20px' }}>
              Are you sure you want to permanently remove this candidate application?
            </p>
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