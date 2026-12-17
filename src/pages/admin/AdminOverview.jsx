import { useSelector } from 'react-redux';

export default function AdminOverview({ onNavigate }) {
  const { projects, capabilities, roles, inquiries, applications } = useSelector(state => state.content);

  const handleNav = (tabId, intent = null) => {
    if (typeof onNavigate === 'function') {
      onNavigate(tabId, intent);
    }
  };

  return (
    <section id="tab-overview" className="tab-content active">
      {/* Metrics Row */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => handleNav('projects')}>
          <div className="stat-card-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
          </div>
          <div className="stat-card-info">
            <h4>Total Projects</h4>
            <b>{projects?.length || 0}</b>
          </div>
        </div>

        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => handleNav('capabilities')}>
          <div className="stat-card-icon" style={{ color: 'var(--admin-cyan)' }}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></svg>
          </div>
          <div className="stat-card-info">
            <h4>Core Services</h4>
            <b>{capabilities?.length || 0}</b>
          </div>
        </div>

        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => handleNav('careers')}>
          <div className="stat-card-icon" style={{ color: 'var(--admin-warning)' }}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
          </div>
          <div className="stat-card-info">
            <h4>Open Roles</h4>
            <b>{roles?.length || 0}</b>
          </div>
        </div>

        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => handleNav('applications')}>
          <div className="stat-card-icon" style={{ color: 'var(--admin-success)' }}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
          </div>
          <div className="stat-card-info">
            <h4>Job Applications</h4>
            <b>{applications?.length || 0}</b>
          </div>
        </div>

        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => handleNav('inquiries')}>
          <div className="stat-card-icon" style={{ color: 'var(--admin-danger)' }}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          </div>
          <div className="stat-card-info">
            <h4>Inquiries</h4>
            <b>{inquiries?.length || 0}</b>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Buttons */}
      <div className="admin-card">
        <div className="admin-card-head" style={{ marginBottom: '14px' }}>
          <div>
            <h3 style={{ margin: 0 }}>Quick Actions</h3>
            <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--admin-slate)' }}>Direct shortcuts to add projects, post positions, and manage submissions</p>
          </div>
        </div>
        <div className="btnrow" style={{ marginTop: 0, gap: '10px' }}>
          <button 
            type="button" 
            className="btn btn-primary" 
            onClick={() => handleNav('projects', { openModal: true })}
          >
            + Add New Project
          </button>
          <button 
            type="button" 
            className="btn btn-dark" 
            onClick={() => handleNav('careers', { openModal: true })}
          >
            + Post New Role
          </button>
          <button 
            type="button" 
            className="btn btn-ghost" 
            onClick={() => handleNav('applications')}
          >
            View Job Applications ({applications?.filter(a => a.status === 'new').length || 0} New)
          </button>
          <button 
            type="button" 
            className="btn btn-ghost" 
            onClick={() => handleNav('inquiries')}
          >
            View Contact Messages ({inquiries?.filter(i => i.status === 'unread').length || 0} Unread)
          </button>
          <button 
            type="button" 
            className="btn btn-ghost" 
            onClick={() => handleNav('settings')}
          >
            Edit Site Content &amp; Footer
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '16px' }}>
        {/* Recent Job Applications Card */}
        <div className="admin-card" style={{ marginBottom: 0 }}>
          <div className="admin-card-head">
            <div>
              <h3 style={{ margin: 0 }}>Recent Job Applications</h3>
              <span style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>Candidate submissions from Careers page</span>
            </div>
            <button type="button" className="btn-action" onClick={() => handleNav('applications')}>View all &rarr;</button>
          </div>
          <div>
            {applications?.slice(0, 3).map(app => (
              <div key={app.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--admin-line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <b style={{ display: 'block', fontSize: '14px', color: 'var(--admin-ink)' }}>{app.name}</b>
                  <div style={{ fontSize: '12.5px', color: 'var(--admin-slate)' }}>{app.role} · {app.experience || 'Applicant'}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge-standard" style={app.status === 'new' ? { background: '#E0F2FE', color: '#0369A1', fontWeight: 600 } : {}}>
                    {app.status?.toUpperCase()}
                  </span>
                  <button type="button" className="btn-action" onClick={() => handleNav('applications', { selectedAppId: app.id })}>Review</button>
                </div>
              </div>
            ))}
            {(!applications || applications.length === 0) && (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--admin-slate-2)' }}>No candidate applications yet.</div>
            )}
          </div>
        </div>

        {/* Recent Inquiries Card */}
        <div className="admin-card" style={{ marginBottom: 0 }}>
          <div className="admin-card-head">
            <div>
              <h3 style={{ margin: 0 }}>Recent Contact Messages</h3>
              <span style={{ fontSize: '12px', color: 'var(--admin-slate)' }}>Direct client messages from Contact page</span>
            </div>
            <button type="button" className="btn-action" onClick={() => handleNav('inquiries')}>View all &rarr;</button>
          </div>
          <div>
            {inquiries?.slice(0, 3).map(inq => (
              <div key={inq.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--admin-line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <b style={{ display: 'block', fontSize: '14px', color: 'var(--admin-ink)' }}>{inq.name}</b>
                  <div style={{ fontSize: '12.5px', color: 'var(--admin-slate)' }}>{inq.message?.substring(0, 65)}...</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge-standard" style={inq.status === 'unread' ? { background: '#FEF3C7', color: '#B45309', fontWeight: 600 } : {}}>
                    {inq.status?.toUpperCase()}
                  </span>
                  <button type="button" className="btn-action" onClick={() => handleNav('inquiries', { selectedInqId: inq.id })}>Open</button>
                </div>
              </div>
            ))}
            {(!inquiries || inquiries.length === 0) && (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--admin-slate-2)' }}>No recent inquiries.</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
