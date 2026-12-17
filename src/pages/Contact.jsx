import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addInquiry, saveContent } from '../store/contentSlice';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../services/firebase';
import { useToast } from '../context/ToastContext';
import { Building2, Mail, Briefcase, Phone, Send, ArrowRight } from 'lucide-react';
import GoogleMapEmbed from '../components/GoogleMapEmbed';

export default function Contact() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { settings } = useSelector((state) => state.content);
  const [formData, setFormData] = useState({ name: '', email: '', company: '', message: '' });
  const [status, setStatus] = useState('');

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      // Add to Redux and local storage
      dispatch(addInquiry(formData));
      await dispatch(saveContent());

      // If Firebase Firestore is active, save to cloud
      if (isFirebaseConfigured && db) {
        try {
          await addDoc(collection(db, 'inquiries'), {
            ...formData,
            date: serverTimestamp(),
            status: 'unread'
          });
        } catch (cloudErr) {
          console.warn('Firebase inquiry sync warning:', cloudErr);
        }
      }

      setStatus('success');
      showToast('Message submitted', 'success');
      setFormData({ name: '', email: '', company: '', message: '' });
      setTimeout(() => {
        setStatus('');
      }, 3000);
    } catch (err) {
      console.error(err);
      setStatus('error');
      showToast('Failed to send message', 'error');
      setTimeout(() => {
        setStatus('');
      }, 3000);
    }
  };

  const address = settings?.address || '4th Floor, GR Arcade, 92/9, PR Layout, Outer Ring Road, Marathahalli, Bengaluru, Karnataka 560037';
  const email = settings?.email || 'admin@margeylabs.in';
  const operationsEmail = settings?.operationsEmail || settings?.partnersEmail || 'operations@margeylabs.in';
  const phone = settings?.phone || '+91 40 4567 8900';
  const mapUrl = settings?.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <main id="contact" className="screen active">
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">Contact</div>
          <h1 style={{ fontSize: 'clamp(28px,4vw,44px)', maxWidth: '700px', marginBottom: '12px' }}>Let's talk about what you're building</h1>
          <p style={{ color: 'var(--slate)', fontSize: '16px', maxWidth: '620px', marginBottom: '20px' }}>Whether it's custom software development, web &amp; mobile apps, cloud engineering, or AI automation &mdash; send us a message below.</p>
        </div>
      </section>
      <section className="section-content">
        <div className="wrap contact-grid">
          <form id="contact-form" onSubmit={submitForm}>
            <div className="field">
              <label htmlFor="cf-name">Full name</label>
              <input id="cf-name" type="text" required placeholder="Jordan Rao" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="field">
              <label htmlFor="cf-email">Work Email</label>
              <input id="cf-email" type="email" required placeholder="you@company.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
            <div className="field">
              <label htmlFor="cf-company">Company / Organization</label>
              <input id="cf-company" type="text" placeholder="Company name (optional)" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
            </div>
            <div className="field">
              <label htmlFor="cf-message">Message</label>
              <textarea id="cf-message" required placeholder="Tell us about your challenge or engineering requirements..." value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})}></textarea>
            </div>
            <button className="btn btn-primary" type="submit" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
              <span>Send message</span>
              <Send size={15} strokeWidth={2.2} aria-hidden="true" />
            </button>
            {status === 'success' && (
              <div className="form-success show" style={{ marginTop: '16px' }}>
                <strong>Message received!</strong> Thank you &mdash; your message has been saved into our system. Our team will review and reply within 1 business day.
              </div>
            )}
          </form>
          <div className="contact-info-card">
            <h3 style={{ fontSize: '19px', marginBottom: '24px' }}>Direct contact</h3>
            <div className="loc-row"><div className="ic"><Building2 size={17} strokeWidth={1.8} aria-hidden="true" /></div><div><b>Head office</b><p>{address}</p></div></div>
            <div className="loc-row"><div className="ic"><Mail size={17} strokeWidth={1.8} aria-hidden="true" /></div><div><b>General &amp; Admin</b><p><a href={`mailto:${email}`}>{email}</a></p></div></div>
            <div className="loc-row"><div className="ic"><Briefcase size={17} strokeWidth={1.8} aria-hidden="true" /></div><div><b>Operations &amp; Delivery</b><p><a href={`mailto:${operationsEmail}`}>{operationsEmail}</a></p></div></div>
            <div className="loc-row"><div className="ic"><Phone size={17} strokeWidth={1.8} aria-hidden="true" /></div><div><b>Phone</b><p><a href={`tel:${phone.replace(/\s+/g, '')}`}>{phone}</a></p></div></div>
            <div style={{ height: '200px', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--line)', margin: '8px 0 14px', background: 'var(--paper)' }}>
              <GoogleMapEmbed address={address} title="Margey Labs Bengaluru Office - Google Maps" />
            </div>
            <a 
              href={mapUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn btn-dark" 
              style={{ width: '100%', justifyContent: 'center', marginTop: '8px', display: 'flex', textAlign: 'center', gap: '8px' }}
            >
              <span>View location on map</span>
              <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
