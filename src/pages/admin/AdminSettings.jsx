import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { saveSettings, saveValue, deleteValue, saveContent } from '../../store/contentSlice';
import { useToast } from '../../context/ToastContext';
import { Building2, Globe, Layout, FileText, Heart, Cloud } from 'lucide-react';

export default function AdminSettings() {
  const { settings, values } = useSelector(state => state.content);
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({});
  const [activeSection, setActiveSection] = useState('contact');
  const [savedNotice, setSavedNotice] = useState('');
  
  // Value modal / form
  const [editingValue, setEditingValue] = useState(null);
  const [valueForm, setValueForm] = useState({ title: '', text: '' });
  const [showValueModal, setShowValueModal] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        partnersEmail: formData.operationsEmail || formData.partnersEmail
      };
      dispatch(saveSettings(payload));
      await dispatch(saveContent());
      showToast('Settings saved', 'success');
      setSavedNotice('Changes saved successfully & live across the site!');
      setTimeout(() => setSavedNotice(''), 3500);
    } catch (err) {
      showToast('Error saving settings', 'error');
    }
  };

  // Value Handlers
  const openNewValue = () => {
    setEditingValue(null);
    setValueForm({ title: '', text: '' });
    setShowValueModal(true);
  };

  const openEditValue = (val) => {
    setEditingValue(val);
    setValueForm({ title: val.title, text: val.text });
    setShowValueModal(true);
  };

  const handleSaveValue = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        id: editingValue ? editingValue.id : 'val_' + Date.now(),
        title: valueForm.title,
        text: valueForm.text
      };
      dispatch(saveValue(payload));
      await dispatch(saveContent());
      setShowValueModal(false);
      showToast('Value saved', 'success');
      setSavedNotice('Value saved successfully!');
      setTimeout(() => setSavedNotice(''), 3500);
    } catch (err) {
      showToast('Error saving value', 'error');
    }
  };

  const handleDeleteValue = async (id) => {
    if (window.confirm('Are you sure you want to delete this value?')) {
      try {
        dispatch(deleteValue(id));
        await dispatch(saveContent());
        showToast('Value removed', 'info');
        setSavedNotice('Value removed.');
        setTimeout(() => setSavedNotice(''), 3500);
      } catch (err) {
        showToast('Error deleting value', 'error');
      }
    }
  };

  return (
    <section id="tab-settings" className="tab-content active">
      {savedNotice && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid #10B981',
          color: '#10B981',
          padding: '12px 18px',
          borderRadius: '10px',
          marginBottom: '20px',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Sub navigation bar */}
      <div style={{ 
        display: 'flex', 
        gap: '8px', 
        flexWrap: 'wrap', 
        marginBottom: '22px', 
        paddingBottom: '14px',
        borderBottom: '1px solid var(--admin-line)' 
      }}>
        {[
          { id: 'contact', label: 'Contact & Office', Icon: Building2 },
          { id: 'footer', label: 'Footer & Socials', Icon: Globe },
          { id: 'hero', label: 'Hero & Home', Icon: Layout },
          { id: 'about_careers', label: 'About & Careers', Icon: FileText },
          { id: 'values', label: 'Values & Culture', Icon: Heart },
          { id: 'firebase', label: 'Firebase & Cloud', Icon: Cloud },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveSection(id)}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: activeSection === id ? '1.5px solid var(--admin-blue)' : '1px solid var(--admin-line)',
              background: activeSection === id ? 'rgba(30, 111, 224, 0.1)' : '#FFFFFF',
              color: activeSection === id ? 'var(--admin-blue)' : 'var(--admin-ink)',
              fontWeight: activeSection === id ? '700' : '500',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '13.5px',
              transition: 'all 0.15s ease'
            }}
          >
            <Icon size={15} strokeWidth={2} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSave}>
        {/* SECTION 1: Contact & Office */}
        {activeSection === 'contact' && (
          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h3 style={{ margin: 0 }}>Contact Page & Office Details</h3>
                <p style={{ margin: '4px 0 0', color: 'var(--admin-slate)', fontSize: '13px' }}>
                  Manage the "Other ways to reach us" card, contact channels, and office location pins.
                </p>
              </div>
            </div>
            <div className="form-grid" style={{ marginTop: '16px' }}>
              <div className="form-group full">
                <label>Head Office Address</label>
                <input 
                  type="text" 
                  name="address" 
                  value={formData.address || ''} 
                  onChange={handleChange} 
                  placeholder="e.g. 4th Floor, GR Arcade, 92/9, PR Layout, Outer Ring Road, Marathahalli, Bengaluru, Karnataka 560037" 
                />
              </div>
              <div className="form-group">
                <label>General &amp; Admin Email</label>
                <input 
                  type="email" 
                  name="email" 
                  value={formData.email || ''} 
                  onChange={handleChange} 
                  placeholder="admin@margeylabs.in" 
                />
              </div>
              <div className="form-group">
                <label>Operations &amp; Delivery Email</label>
                <input 
                  type="email" 
                  name="operationsEmail" 
                  value={formData.operationsEmail ?? formData.partnersEmail ?? ''} 
                  onChange={handleChange} 
                  placeholder="operations@margeylabs.in" 
                />
              </div>
              <div className="form-group">
                <label>Primary Phone Number</label>
                <input 
                  type="text" 
                  name="phone" 
                  value={formData.phone || ''} 
                  onChange={handleChange} 
                  placeholder="+91 40 4567 8900" 
                />
              </div>
              <div className="form-group">
                <label>Working / Operating Hours</label>
                <input 
                  type="text" 
                  name="hours" 
                  value={formData.hours || ''} 
                  onChange={handleChange} 
                  placeholder="Monday – Friday, 9:30am – 6:30pm IST" 
                />
              </div>
              <div className="form-group">
                <label>Map Location Title</label>
                <input 
                  type="text" 
                  name="mapLocationName" 
                  value={formData.mapLocationName || ''} 
                  onChange={handleChange} 
                  placeholder="Marathahalli, Bengaluru" 
                />
              </div>
              <div className="form-group">
                <label>Map GPS Coordinates & Label</label>
                <input 
                  type="text" 
                  name="mapCoordinates" 
                  value={formData.mapCoordinates || ''} 
                  onChange={handleChange} 
                  placeholder="12.9569° N, 77.7011° E • Outer Ring Road" 
                />
              </div>
              <div className="form-group full">
                <label>Google Maps Link / URL (for "View location on map" button)</label>
                <input 
                  type="url" 
                  name="mapUrl" 
                  value={formData.mapUrl || ''} 
                  onChange={handleChange} 
                  placeholder="https://maps.google.com/?q=... or https://goo.gl/maps/..." 
                />
                <span style={{ fontSize: '12px', color: 'var(--admin-slate)', display: 'block', marginTop: '4px' }}>
                  When visitors click "View location on map →" on the Contact page, it will open this exact map URL.
                </span>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: '24px' }}>Save Contact Settings</button>
          </div>
        )}

        {/* SECTION 2: Footer & Social Links */}
        {activeSection === 'footer' && (
          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h3 style={{ margin: 0 }}>Global Footer & Social Media Links</h3>
                <p style={{ margin: '4px 0 0', color: 'var(--admin-slate)', fontSize: '13px' }}>
                  Edit the description text, copyright statement, location tags, and external social URLs in the site footer.
                </p>
              </div>
            </div>
            <div className="form-grid" style={{ marginTop: '16px' }}>
              <div className="form-group full">
                <label>Footer Brand Description Paragraph</label>
                <textarea 
                  name="footerDescription" 
                  value={formData.footerDescription || ''} 
                  onChange={handleChange} 
                  rows="3"
                  placeholder="Margey Labs Pvt Limited is a software development and IT services company delivering custom web, mobile, cloud, and AI solutions."
                ></textarea>
              </div>
              <div className="form-group">
                <label>Footer Copyright Statement</label>
                <input 
                  type="text" 
                  name="footerCopyright" 
                  value={formData.footerCopyright || ''} 
                  onChange={handleChange} 
                  placeholder="© 2026 Margey Labs Pvt Limited. All rights reserved." 
                />
              </div>
              <div className="form-group">
                <label>Footer Location Tag</label>
                <input 
                  type="text" 
                  name="footerLocation" 
                  value={formData.footerLocation || ''} 
                  onChange={handleChange} 
                  placeholder="Bengaluru, India" 
                />
              </div>
              <div className="form-group">
                <label>LinkedIn URL</label>
                <input 
                  type="url" 
                  name="linkedinUrl" 
                  value={formData.linkedinUrl || ''} 
                  onChange={handleChange} 
                  placeholder="https://linkedin.com/company/margeylabs" 
                />
              </div>
              <div className="form-group">
                <label>Twitter / X URL</label>
                <input 
                  type="url" 
                  name="twitterUrl" 
                  value={formData.twitterUrl || ''} 
                  onChange={handleChange} 
                  placeholder="https://twitter.com/margeylabs" 
                />
              </div>
              <div className="form-group">
                <label>GitHub URL</label>
                <input 
                  type="url" 
                  name="githubUrl" 
                  value={formData.githubUrl || ''} 
                  onChange={handleChange} 
                  placeholder="https://github.com/margeylabs" 
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: '24px' }}>Save Footer Settings</button>
          </div>
        )}

        {/* SECTION 3: Hero & Home */}
        {activeSection === 'hero' && (
          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h3 style={{ margin: 0 }}>Home Hero & Call-To-Action Band</h3>
                <p style={{ margin: '4px 0 0', color: 'var(--admin-slate)', fontSize: '13px' }}>
                  Customize the main landing hero section, headline, paragraph, bottom CTA banner, and key metrics.
                </p>
              </div>
            </div>
            <div className="form-grid" style={{ marginTop: '16px' }}>
              <div className="form-group">
                <label>Company Legal Name</label>
                <input 
                  type="text" 
                  name="companyName" 
                  value={formData.companyName || ''} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Company Tagline</label>
                <input 
                  type="text" 
                  name="tagline" 
                  value={formData.tagline || ''} 
                  onChange={handleChange} 
                />
              </div>
              <div className="form-group full">
                <label>Hero Eyebrow Label</label>
                <input 
                  type="text" 
                  name="heroEyebrow" 
                  value={formData.heroEyebrow || ''} 
                  onChange={handleChange} 
                  placeholder="Margey Labs Pvt Limited · Software Development & Services" 
                />
              </div>
              <div className="form-group full">
                <label>Hero Main Headline</label>
                <input 
                  type="text" 
                  name="heroTitle" 
                  value={formData.heroTitle || ''} 
                  onChange={handleChange} 
                  placeholder="We turn hard problems into working systems." 
                />
              </div>
              <div className="form-group full">
                <label>Hero Lead Paragraph</label>
                <textarea 
                  name="heroLead" 
                  value={formData.heroLead || ''} 
                  onChange={handleChange} 
                  rows="3"
                ></textarea>
              </div>

              <div className="form-group full" style={{ borderTop: '1px solid var(--admin-line)', paddingTop: '16px', marginTop: '12px' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '15px' }}>Bottom Call-To-Action (CTA) Band</h4>
              </div>
              <div className="form-group">
                <label>CTA Band Headline</label>
                <input 
                  type="text" 
                  name="ctaTitle" 
                  value={formData.ctaTitle || ''} 
                  onChange={handleChange} 
                  placeholder="Have a hard problem? We like those." 
                />
              </div>
              <div className="form-group">
                <label>CTA Button Text</label>
                <input 
                  type="text" 
                  name="ctaBtnText" 
                  value={formData.ctaBtnText || ''} 
                  onChange={handleChange} 
                  placeholder="Start a conversation" 
                />
              </div>
              <div className="form-group full">
                <label>CTA Band Supporting Text</label>
                <input 
                  type="text" 
                  name="ctaText" 
                  value={formData.ctaText || ''} 
                  onChange={handleChange} 
                  placeholder="Tell us what you're stuck on — we'll tell you if we can help." 
                />
              </div>

              <div className="form-group full" style={{ borderTop: '1px solid var(--admin-line)', paddingTop: '16px', marginTop: '12px' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '15px' }}>Site Stat Counters</h4>
              </div>
              <div className="form-group">
                <label>Founded Year</label>
                <input type="text" name="statFounded" value={formData.statFounded || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Projects Shipped Counter</label>
                <input type="text" name="statProjects" value={formData.statProjects || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Service Practices Counter</label>
                <input type="text" name="statLabs" value={formData.statLabs || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Sectors Served Counter</label>
                <input type="text" name="statSectors" value={formData.statSectors || ''} onChange={handleChange} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: '24px' }}>Save Home Settings</button>
          </div>
        )}

        {/* SECTION 4: About & Careers Text */}
        {activeSection === 'about_careers' && (
          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h3 style={{ margin: 0 }}>About & Careers Page Copy</h3>
                <p style={{ margin: '4px 0 0', color: 'var(--admin-slate)', fontSize: '13px' }}>
                  Manage the page hero headlines, subtitles, and speculative application banners.
                </p>
              </div>
            </div>
            <div className="form-grid" style={{ marginTop: '16px' }}>
              <div className="form-group full">
                <h4 style={{ margin: '0 0 10px', fontSize: '15px', color: 'var(--admin-blue)' }}>About Page Hero</h4>
              </div>
              <div className="form-group">
                <label>About Eyebrow</label>
                <input type="text" name="aboutEyebrow" value={formData.aboutEyebrow || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>About Page Headline</label>
                <input type="text" name="aboutTitle" value={formData.aboutTitle || ''} onChange={handleChange} />
              </div>
              <div className="form-group full">
                <label>About Lead Paragraph</label>
                <textarea name="aboutLead" value={formData.aboutLead || ''} onChange={handleChange} rows="3"></textarea>
              </div>

              <div className="form-group full" style={{ borderTop: '1px solid var(--admin-line)', paddingTop: '16px', marginTop: '12px' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: '15px', color: 'var(--admin-blue)' }}>Careers Page Hero & CTA</h4>
              </div>
              <div className="form-group">
                <label>Careers Eyebrow</label>
                <input type="text" name="careersEyebrow" value={formData.careersEyebrow || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Careers Page Headline</label>
                <input type="text" name="careersTitle" value={formData.careersTitle || ''} onChange={handleChange} />
              </div>
              <div className="form-group full">
                <label>Careers Lead Paragraph</label>
                <textarea name="careersLead" value={formData.careersLead || ''} onChange={handleChange} rows="3"></textarea>
              </div>
              <div className="form-group">
                <label>Careers Speculative CTA Headline</label>
                <input type="text" name="careersCtaTitle" value={formData.careersCtaTitle || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Careers Speculative CTA Button Text</label>
                <input type="text" name="careersCtaBtnText" value={formData.careersCtaBtnText || ''} onChange={handleChange} />
              </div>
              <div className="form-group full">
                <label>Careers Speculative CTA Supporting Text</label>
                <input type="text" name="careersCtaText" value={formData.careersCtaText || ''} onChange={handleChange} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: '24px' }}>Save Page Copy</button>
          </div>
        )}
      </form>

      {/* SECTION 5: Values & Culture CRUD */}
      {activeSection === 'values' && (
        <div className="admin-card">
          <div className="admin-card-head">
            <div>
              <h3 style={{ margin: 0 }}>Values & Principles</h3>
              <p style={{ margin: '4px 0 0', color: 'var(--admin-slate)', fontSize: '13px' }}>
                Manage the core belief cards displayed on the About page.
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={openNewValue}>+ Add Value Card</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px', marginTop: '20px' }}>
            {values?.map((val, idx) => (
              <div 
                key={val.id || idx}
                style={{
                  background: '#F8FAFC',
                  border: '1px solid var(--admin-line)',
                  borderRadius: '12px',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <h4 style={{ margin: '0 0 8px', fontSize: '16px', color: 'var(--admin-ink)' }}>{val.title}</h4>
                  <p style={{ margin: 0, color: 'var(--admin-slate)', fontSize: '13.5px', lineHeight: '1.5' }}>{val.text}</p>
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '12px', borderTop: '1px dashed var(--admin-line)' }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEditValue(val)}>Edit</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteValue(val.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 6: Firebase Connection */}
      {activeSection === 'firebase' && (
        <div className="admin-card">
          <div className="admin-card-head">
            <div>
              <h3 style={{ margin: 0 }}>Firebase Cloud Synchronization & Backup</h3>
              <p style={{ margin: '4px 0 0', color: 'var(--admin-slate)', fontSize: '13px' }}>
                Real-time Firestore and Auth configuration status.
              </p>
            </div>
          </div>
          <div style={{ marginTop: '16px' }}>
            <p style={{ fontSize: '14px', lineHeight: '1.6', color: 'var(--admin-slate)' }}>
              All edits in this portal automatically update the live client state and synchronize with your Firestore cloud collection (<code>site_content/main</code>) when connected.
            </p>
            <pre style={{ background: '#0F1E42', color: '#35D0F0', padding: '16px', borderRadius: '10px', fontFamily: 'var(--font-mono)', fontSize: '13px', overflowX: 'auto', marginTop: '16px' }}>
{`// Firebase configuration active in src/services/firebase.js
const FIREBASE_CONFIG = {
  apiKey: "...",
  authDomain: "margey-labs.firebaseapp.com",
  projectId: "margey-labs",
  storageBucket: "margey-labs.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};`}</pre>
          </div>
        </div>
      )}

      {/* Value Edit / Add Modal */}
      {showValueModal && (
        <div className="modal-overlay active" onClick={() => setShowValueModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3>{editingValue ? 'Edit Value Card' : 'Add New Value Card'}</h3>
              <button type="button" className="modal-close" onClick={() => setShowValueModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSaveValue}>
              <div className="form-group">
                <label>Value Headline</label>
                <input 
                  type="text" 
                  required 
                  value={valueForm.title} 
                  onChange={e => setValueForm({ ...valueForm, title: e.target.value })} 
                  placeholder="e.g. Prototype early" 
                />
              </div>
              <div className="form-group">
                <label>Value Description</label>
                <textarea 
                  required 
                  rows="4" 
                  value={valueForm.text} 
                  onChange={e => setValueForm({ ...valueForm, text: e.target.value })} 
                  placeholder="Working software and clear milestones beat endless slide decks..." 
                ></textarea>
              </div>
              <div className="btnrow" style={{ justifyContent: 'flex-end', marginTop: '16px' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowValueModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingValue ? 'Save Changes' : 'Create Value'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
