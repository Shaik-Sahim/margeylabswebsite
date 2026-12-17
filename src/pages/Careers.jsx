import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Building2, MapPin, Briefcase, Clock, Check, ArrowRight } from 'lucide-react';
import { addApplication, saveContent } from '../store/contentSlice';
import { useToast } from '../context/ToastContext';

export default function Careers() {
  const { roles, settings } = useSelector((state) => state.content);
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedRoleTitle, setSelectedRoleTitle] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    experience: '',
    currentRole: '',
    linkedin: '',
    github: '',
    coverNote: '',
    resumeName: '',
    resumeData: ''
  });

  const careersEyebrow = settings?.careersEyebrow || 'Careers & Culture';
  const careersTitle = settings?.careersTitle || 'Build scalable software with focused engineering teams';
  const careersLead = settings?.careersLead || "We value clean architecture, pragmatic problem-solving, and dependable delivery across web, mobile, cloud, and AI projects.";
  const careersCtaTitle = settings?.careersCtaTitle || "Interested in working with us?";
  const careersCtaText = settings?.careersCtaText || "We don't have open job postings right now, but you can reach out to admin@margeylabs.in or operations@margeylabs.in anytime.";
  const careersCtaBtnText = settings?.careersCtaBtnText || "Contact our team";

  const openApplyModal = (roleTitle = 'General Application') => {
    setSelectedRoleTitle(roleTitle);
    setSubmitted(false);
    setFormData({
      name: '',
      email: '',
      phone: '',
      experience: '',
      currentRole: '',
      linkedin: '',
      github: '',
      coverNote: '',
      resumeName: '',
      resumeData: ''
    });
    setApplyModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          resumeName: file.name,
          resumeData: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const applicationPayload = {
        ...formData,
        role: selectedRoleTitle
      };
      dispatch(addApplication(applicationPayload));
      await dispatch(saveContent());
      setSubmitted(true);
      showToast('Application submitted', 'success');
      setTimeout(() => {
        setApplyModalOpen(false);
        setSubmitted(false);
      }, 2000);
    } catch (err) {
      console.error(err);
      showToast('Failed to submit application', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main id="careers" className="screen active">
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">{careersEyebrow}</div>
          <h1 style={{ fontSize: 'clamp(28px,4vw,44px)', maxWidth: '700px', marginBottom: '12px' }}>{careersTitle}</h1>
          <p style={{ color: 'var(--slate)', fontSize: '16px', maxWidth: '620px', marginBottom: '20px' }}>{careersLead}</p>
        </div>
      </section>
      
      <section className="section-content">
        <div className="wrap">
          <div id="roles">
            {roles?.map(role => (
              <div key={role.id} className="role">
                <div className="role-info">
                  <h3>{role.title}</h3>
                  <p>{role.description}</p>
                  <div className="role-meta">
                    <span><Building2 size={14} strokeWidth={1.8} aria-hidden="true" /> {role.team}</span>
                    <span><MapPin size={14} strokeWidth={1.8} aria-hidden="true" /> {role.location}</span>
                    <span><Briefcase size={14} strokeWidth={1.8} aria-hidden="true" /> {role.type}</span>
                    <span><Clock size={14} strokeWidth={1.8} aria-hidden="true" /> {role.experience || '2 – 5 Years'}</span>
                  </div>
                </div>
                <div style={{ alignSelf: 'center', flexShrink: 0 }}>
                  <button 
                    type="button" 
                    className="btn btn-dark"
                    onClick={() => openApplyModal(role.title)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <span>Apply now</span>
                    <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
            {(!roles || roles.length === 0) && (
              <div className="card" style={{ cursor: 'default', textAlign: 'center', padding: '36px 24px' }}>
                <h3 style={{ marginBottom: '8px' }}>No open positions right now</h3>
                <p style={{ maxWidth: '520px', margin: '0 auto' }}>
                  We are not actively hiring at the moment. New engineering and service roles will be posted here as openings become available.
                </p>
              </div>
            )}
          </div>

          <div className="cta-band" style={{ marginTop: '40px' }}>
            <h2>{careersCtaTitle}</h2>
            <p>{careersCtaText}</p>
            <div className="btnrow" style={{ marginTop: '16px' }}>
              <Link to="/contact" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <span>{careersCtaBtnText}</span>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Candidate Job Application Modal */}
      {applyModalOpen && (
        <div className="modal-overlay active" onClick={() => setApplyModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <div>
                <span className="tech-tag" style={{ color: 'var(--cyan)', borderColor: 'rgba(53, 208, 240, 0.3)', marginBottom: '6px', display: 'inline-block' }}>
                  Application Form
                </span>
                <h3 style={{ margin: '4px 0 0', fontSize: '22px', color: 'var(--ink)' }}>
                  Apply for Position
                </h3>
              </div>
              <button type="button" className="modal-close" onClick={() => setApplyModalOpen(false)} aria-label="Close modal">&times;</button>
            </div>

            <div className="app-role-banner" style={{ margin: '0 0 20px' }}>
              <span>Position applied for:</span> <strong>{selectedRoleTitle}</strong>
            </div>

            {submitted ? (
              <div style={{ padding: '36px 20px', textAlign: 'center' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                </div>
                <h3 style={{ margin: '0 0 8px', fontSize: '20px', color: 'var(--ink)' }}>Application Received!</h3>
                <p style={{ color: 'var(--slate)', fontSize: '14.5px', maxWidth: '420px', margin: '0 auto 16px', lineHeight: '1.6' }}>
                  Thank you for applying. Your profile and submission have been sent directly to our engineering leadership team.
                </p>
                <span style={{ fontSize: '12.5px', color: 'var(--slate-2)' }}>Closing modal window...</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Full Name <span style={{ color: 'var(--admin-danger)' }}>*</span></label>
                    <input 
                      type="text" 
                      name="name" 
                      required 
                      value={formData.name} 
                      onChange={handleInputChange} 
                      placeholder="e.g. Maya Chen" 
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address <span style={{ color: 'var(--admin-danger)' }}>*</span></label>
                    <input 
                      type="email" 
                      name="email" 
                      required 
                      value={formData.email} 
                      onChange={handleInputChange} 
                      placeholder="maya@example.com" 
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number <span style={{ color: 'var(--admin-danger)' }}>*</span></label>
                    <input 
                      type="tel" 
                      name="phone" 
                      required 
                      value={formData.phone} 
                      onChange={handleInputChange} 
                      placeholder="+91 98765 43210" 
                    />
                  </div>

                  <div className="form-group">
                    <label>Total Experience</label>
                    <input 
                      type="text" 
                      name="experience" 
                      value={formData.experience} 
                      onChange={handleInputChange} 
                      placeholder="e.g. 3.5 years" 
                    />
                  </div>

                  <div className="form-group full">
                    <label>Current Role / Organization</label>
                    <input 
                      type="text" 
                      name="currentRole" 
                      value={formData.currentRole} 
                      onChange={handleInputChange} 
                      placeholder="e.g. Full-Stack Developer at TechCorp" 
                    />
                  </div>

                  <div className="form-group">
                    <label>LinkedIn Profile URL</label>
                    <input 
                      type="url" 
                      name="linkedin" 
                      value={formData.linkedin} 
                      onChange={handleInputChange} 
                      placeholder="https://linkedin.com/in/..." 
                    />
                  </div>

                  <div className="form-group">
                    <label>GitHub / Portfolio Link</label>
                    <input 
                      type="url" 
                      name="github" 
                      value={formData.github} 
                      onChange={handleInputChange} 
                      placeholder="https://github.com/..." 
                    />
                  </div>

                  <div className="form-group full">
                    <label>Attach Resume (PDF, DOC, DOCX)</label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="file" 
                        accept=".pdf,.doc,.docx" 
                        onChange={handleFileUpload}
                        style={{ padding: '8px 12px', background: '#F8FAFC' }}
                      />
                    </div>
                    {formData.resumeName && (
                      <span style={{ fontSize: '12.5px', color: '#059669', display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '6px', fontWeight: '500' }}>
                        <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                        <span>Selected file: {formData.resumeName}</span>
                      </span>
                    )}
                  </div>

                  <div className="form-group full">
                    <label>Why Margey Labs? / Brief Cover Note</label>
                    <textarea 
                      name="coverNote" 
                      rows="3" 
                      value={formData.coverNote} 
                      onChange={handleInputChange} 
                      placeholder="Tell us about the software projects or tech stack you enjoy building..." 
                    ></textarea>
                  </div>
                </div>

                <div className="btnrow" style={{ marginTop: '20px', justifyContent: 'flex-end', gap: '10px' }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setApplyModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
