import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  loginWithEmail,
  signUpWithEmail,
  loginWithGoogle,
  logoutUser,
  subscribeAuthState,
  isFirebaseConfigured,
  sendPasswordReset,
  getStoredTokenObj,
  getStoredSession,
  getAuthToken,
  saveFirebaseRuntimeConfig,
  clearFirebaseRuntimeConfig
} from '../services/firebase';
import { Link } from 'react-router-dom';
import '../admin.css';
import logo from '../assets/images/logo.png';
import { useToast } from '../context/ToastContext';

import AdminOverview from './admin/AdminOverview';
import AdminProjects from './admin/AdminProjects';
import AdminCapabilities from './admin/AdminCapabilities';
import AdminRoles from './admin/AdminRoles';
import AdminApplications from './admin/AdminApplications';
import AdminInquiries from './admin/AdminInquiries';
import AdminTimeline from './admin/AdminTimeline';
import AdminSettings from './admin/AdminSettings';

export default function Admin() {
  const [user, setUser] = useState(null);
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [tokenCopied, setTokenCopied] = useState(false);
  const [storedTokenInfo, setStoredTokenInfo] = useState(null);

  // Firebase Config Modal State
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [fbApiKey, setFbApiKey] = useState('');
  const [fbAuthDomain, setFbAuthDomain] = useState('');
  const [fbProjectId, setFbProjectId] = useState('');
  const [fbStorageBucket, setFbStorageBucket] = useState('');
  const [fbSenderId, setFbSenderId] = useState('');
  const [fbAppId, setFbAppId] = useState('');

  const [actionIntent, setActionIntent] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(() => {
    return typeof window !== 'undefined' ? (localStorage.getItem('ml_admin_active_tab') || 'overview') : 'overview';
  });

  const { projects, inquiries, applications } = useSelector(state => state.content);

  const handleTabChange = (tabId, intent = null) => {
    setActiveTab(tabId);
    setActionIntent(intent);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ml_admin_active_tab', tabId);
    }
    setSidebarOpen(false);
  };

  const clearActionIntent = () => {
    setActionIntent(null);
  };

  useEffect(() => {
    const unsubscribe = subscribeAuthState((currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setStoredTokenInfo(getStoredTokenObj());
      } else {
        setStoredTokenInfo(null);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [showRegisterOption, setShowRegisterOption] = useState(false);

  const formatAuthError = (err) => {
    console.error("🔒 Firebase Auth Error Details:", { code: err?.code, message: err?.message, err });
    const code = err?.code || '';
    const msg = err?.message || '';

    if (code === 'auth/operation-not-allowed' || msg.includes('OPERATION_NOT_ALLOWED')) {
      return '⚠️ Email/Password sign-in is disabled in your Firebase Console! Enable it at: Firebase Console -> Authentication -> Sign-in method -> Email/Password -> Enable.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found' || msg.includes('INVALID_LOGIN_CREDENTIALS') || msg.includes('EMAIL_NOT_FOUND')) {
      return 'Invalid email/password, or account does not exist yet in project margey-labs.';
    }
    if (code === 'auth/weak-password') {
      return 'Password must be at least 6 characters long.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists in Firebase. Please check your password.';
    }
    if (code === 'auth/invalid-email') {
      return 'Please enter a valid email address.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Access temporarily disabled due to too many failed attempts. Try resetting your password.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Google sign-in popup was closed before completing.';
    }
    if (code === 'auth/user-disabled') {
      return 'This admin account has been disabled in Firebase Console.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network connection error. Check your internet connection or Firebase setup.';
    }
    return err.message || 'An error occurred during authentication.';
  };

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setShowRegisterOption(false);
    setIsSubmitting(true);
    try {
      await loginWithEmail(email, password, rememberMe);
      showToast('Signed in successfully!', 'success');
    } catch (err) {
      console.error("Firebase Login Handler Error:", err);
      const code = err?.code || '';
      const msg = err?.message || '';
      if (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || msg.includes('INVALID_LOGIN_CREDENTIALS') || msg.includes('EMAIL_NOT_FOUND')) {
        setShowRegisterOption(true);
      }
      setError(formatAuthError(err));
      showToast('Login failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAutoRegister = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await signUpWithEmail(email, password, rememberMe);
      showToast('Account created in Firebase & signed in successfully!', 'success');
      setShowRegisterOption(false);
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setError('⚠️ This email already exists in Firebase Auth! The password entered is incorrect. Click "Forgot password?" to reset your password or re-enter your password.');
        setShowRegisterOption(false);
      } else {
        setError(formatAuthError(err));
      }
      showToast('Registration failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (authMode === 'register') {
      handleAutoRegister(e);
    } else {
      handleLogin(e);
    }
  };


  const handleGoogleLogin = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      await loginWithGoogle(rememberMe);
      showToast(isFirebaseConfigured ? '⚡ Signed in with Google (Firebase Live)!' : 'Signed in with Google', 'success');
    } catch (err) {
      setError(formatAuthError(err));
      showToast('Google sign-in failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveFirebaseConfig = (e) => {
    e.preventDefault();
    if (!fbApiKey || !fbProjectId) {
      showToast('API Key and Project ID are required', 'error');
      return;
    }
    const newConfig = {
      apiKey: fbApiKey.trim(),
      authDomain: fbAuthDomain.trim() || `${fbProjectId.trim()}.firebaseapp.com`,
      projectId: fbProjectId.trim(),
      storageBucket: fbStorageBucket.trim() || `${fbProjectId.trim()}.appspot.com`,
      messagingSenderId: fbSenderId.trim(),
      appId: fbAppId.trim()
    };
    saveFirebaseRuntimeConfig(newConfig);
    showToast('Firebase Live connected! Reloading page...', 'success');
  };

  const handlePasswordResetSubmit = async (e) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetLoading(true);
    try {
      await sendPasswordReset(resetEmail);
      showToast(`Password reset link sent to ${resetEmail}`, 'success');
      setShowResetModal(false);
      setResetEmail('');
    } catch (err) {
      showToast(err.message || 'Failed to send reset email', 'error');
    } finally {
      setResetLoading(false);
    }
  };

  const handleCopyToken = async () => {
    try {
      const activeToken = await getAuthToken();
      if (activeToken) {
        await navigator.clipboard.writeText(activeToken);
        setTokenCopied(true);
        showToast('Auth JWT Token copied to clipboard!', 'success');
        setTimeout(() => setTokenCopied(false), 3000);
      }
    } catch (e) {
      showToast('Failed to copy token', 'error');
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    showToast('Signed out successfully', 'info');
  };

  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-bg-glow-1"></div>
        <div className="auth-bg-glow-2"></div>

        <div className="auth-card">
          <div className="auth-brand">
            <img src={logo} alt="Margey Labs" className="auth-clean-logo" />
            <div className="auth-badge-pill">Internal Portal</div>
            <h1 className="auth-title">{authMode === 'login' ? 'Welcome back' : 'Create Admin Account'}</h1>
            <p className="auth-subtitle">{authMode === 'login' ? 'Sign in to manage projects, site content, and applications' : 'Register your admin credentials for project margey-labs'}</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', background: '#F1F5F9', padding: '4px', borderRadius: '10px', margin: '16px 0 20px 0' }}>
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setError(''); setShowRegisterOption(false); }}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: authMode === 'login' ? '#FFFFFF' : 'transparent',
                color: authMode === 'login' ? '#0F172A' : '#64748B',
                fontWeight: authMode === 'login' ? '600' : '500',
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: authMode === 'login' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('register'); setError(''); setShowRegisterOption(false); }}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: authMode === 'register' ? '#FFFFFF' : 'transparent',
                color: authMode === 'register' ? '#0F172A' : '#64748B',
                fontWeight: authMode === 'register' ? '600' : '500',
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: authMode === 'register' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              Register Account
            </button>
          </div>

          {error && (
            <div className="auth-error" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                <span style={{ flex: 1 }}>{error}</span>
              </div>
              {showRegisterOption && authMode === 'login' && (
                <div style={{ marginTop: '4px', paddingTop: '8px', borderTop: '1px dashed rgba(220, 38, 38, 0.3)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '11.5px', color: '#991B1B' }}>
                    First time signing in with this email in project <strong>margey-labs</strong>?
                  </span>
                  <button
                    type="button"
                    onClick={handleAutoRegister}
                    disabled={isSubmitting}
                    style={{
                      background: '#10B981',
                      color: '#ffffff',
                      border: 'none',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justify: 'center',
                      gap: '6px',
                      transition: 'background 0.2s ease'
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" /></svg>
                    <span>Register &amp; Create Account in Firebase</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="auth-form">
            <div className="auth-field">
              <label>Work Email</label>
              <div className="auth-input-box">
                <svg className="auth-input-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@margeylabs.in"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="auth-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>Password</label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => { setResetEmail(email); setShowResetModal(true); }}
                    style={{ background: 'none', border: 'none', color: 'var(--admin-cyan)', fontSize: '11px', cursor: 'pointer', padding: 0 }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="auth-input-box">
                <svg className="auth-input-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="auth-pw-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                  )}
                </button>
              </div>
            </div>

            <div className="auth-options-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '4px 0 16px 0', fontSize: '12px', color: '#94a3b8' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', userSelect: 'none' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ accentColor: 'var(--admin-cyan)' }}
                />
                <span>Remember session token</span>
              </label>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={isSubmitting}>
              {isSubmitting ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <svg className="spinner" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" /></svg>
                  {authMode === 'register' ? 'Creating Account...' : 'Signing in...'}
                </span>
              ) : (
                <>{authMode === 'register' ? '⚡ Create Account & Sign In →' : 'Sign In to Dashboard →'}</>
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <button type="button" className="google-auth-btn" onClick={handleGoogleLogin} disabled={isSubmitting}>
            <svg viewBox="0 0 24 24" width="18" height="18"><path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.4 8.9 5 12 5z" /><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" /><path fill="#FBBC05" d="M5.3 14.7c-.2-.7-.4-1.6-.4-2.7s.1-1.9.4-2.7L1.6 6.4C.6 8.3 0 10.1 0 12s.6 3.7 1.6 5.6l3.7-2.9z" /><path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.4-6.7-5.3L1.6 16C3.5 19.8 7.4 23 12 23z" /></svg>
            <span>Sign in with Google</span>
          </button>


          <div className="auth-footer-nav" style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
            {!isFirebaseConfigured && (
              <button
                type="button"
                onClick={() => setShowConfigModal(true)}
                style={{ background: 'none', border: 'none', color: '#64748B', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}
              >
                ⚡ Configure Firebase Connection
              </button>
            )}
            <Link to="/">&larr; Back to public website</Link>
          </div>
        </div>

        {/* Firebase Config Modal */}
        {showConfigModal && (
          <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="modal-card" style={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', padding: '24px', width: '90%', maxWidth: '480px', color: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', color: '#fff' }}>⚡ Connect Firebase Project</h3>
                <button type="button" onClick={() => setShowConfigModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '20px', cursor: 'pointer' }}>&times;</button>
              </div>
              <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 16px 0', lineHeight: '1.4' }}>
                Paste your Firebase Web App credentials below from your <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer" style={{ color: '#38bdf8' }}>Firebase Console</a> (Project Settings &rarr; Web App Config).
              </p>
              <form onSubmit={handleSaveFirebaseConfig}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#cbd5e1', marginBottom: '4px' }}>API Key *</label>
                    <input type="text" required value={fbApiKey} onChange={e => setFbApiKey(e.target.value)} placeholder="AIzaSy..." style={{ width: '100%', padding: '8px 10px', background: '#1E293B', border: '1px solid #334155', borderRadius: '6px', color: '#fff', fontSize: '12px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#cbd5e1', marginBottom: '4px' }}>Project ID *</label>
                    <input type="text" required value={fbProjectId} onChange={e => setFbProjectId(e.target.value)} placeholder="my-margey-project" style={{ width: '100%', padding: '8px 10px', background: '#1E293B', border: '1px solid #334155', borderRadius: '6px', color: '#fff', fontSize: '12px' }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', color: '#cbd5e1', marginBottom: '4px' }}>Auth Domain</label>
                      <input type="text" value={fbAuthDomain} onChange={e => setFbAuthDomain(e.target.value)} placeholder="my-project.firebaseapp.com" style={{ width: '100%', padding: '8px 10px', background: '#1E293B', border: '1px solid #334155', borderRadius: '6px', color: '#fff', fontSize: '12px' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', color: '#cbd5e1', marginBottom: '4px' }}>Storage Bucket</label>
                      <input type="text" value={fbStorageBucket} onChange={e => setFbStorageBucket(e.target.value)} placeholder="my-project.appspot.com" style={{ width: '100%', padding: '8px 10px', background: '#1E293B', border: '1px solid #334155', borderRadius: '6px', color: '#fff', fontSize: '12px' }} />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', justifyContent: 'space-between', alignItems: 'center' }}>
                  {localStorage.getItem("ml_firebase_custom_config") ? (
                    <button type="button" onClick={clearFirebaseRuntimeConfig} style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid #ef4444', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Disconnect</button>
                  ) : <div></div>}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" onClick={() => setShowConfigModal(false)} className="btn btn-ghost btn-sm">Cancel</button>
                    <button type="submit" className="btn btn-primary btn-sm">Save &amp; Connect Live</button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Reset Password Modal */}
        {showResetModal && (
          <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="modal-card" style={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '24px', width: '90%', maxWidth: '400px' }}>
              <h3 style={{ margin: '0 0 8px 0', color: '#fff' }}>Reset Password</h3>
              <p style={{ fontSize: '13px', color: '#94a3b8', margin: '0 0 16px 0' }}>Enter your email address to receive a Firebase password reset link.</p>
              <form onSubmit={handlePasswordResetSubmit}>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={e => setResetEmail(e.target.value)}
                  placeholder="admin@margeylabs.in"
                  style={{ width: '100%', padding: '10px 12px', background: '#1E293B', border: '1px solid #334155', borderRadius: '6px', color: '#fff', fontSize: '13px', marginBottom: '16px' }}
                />
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setShowResetModal(false)} className="btn btn-ghost btn-sm">Cancel</button>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={resetLoading}>
                    {resetLoading ? 'Sending...' : 'Send Reset Link'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }


  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverview onNavigate={handleTabChange} />;
      case 'projects':
        return <AdminProjects autoOpenModal={actionIntent?.openModal} onClearIntent={clearActionIntent} />;
      case 'capabilities':
        return <AdminCapabilities autoOpenModal={actionIntent?.openModal} onClearIntent={clearActionIntent} />;
      case 'careers':
        return <AdminRoles autoOpenModal={actionIntent?.openModal} onClearIntent={clearActionIntent} />;
      case 'applications':
        return <AdminApplications selectedAppId={actionIntent?.selectedAppId} onClearIntent={clearActionIntent} />;
      case 'timeline':
        return <AdminTimeline />;
      case 'inquiries':
        return <AdminInquiries selectedInqId={actionIntent?.selectedInqId} onClearIntent={clearActionIntent} />;
      case 'settings':
        return <AdminSettings initialSection={actionIntent?.section} onClearIntent={clearActionIntent} />;
      default:
        return <AdminOverview onNavigate={handleTabChange} />;
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'overview': return 'Overview';
      case 'projects': return 'Projects Management (CRUD)';
      case 'capabilities': return 'Services & Capabilities';
      case 'careers': return 'Careers & Open Positions';
      case 'applications': return 'Job Applications & Candidates';
      case 'timeline': return 'Company Milestones & Journey';
      case 'inquiries': return 'Inquiries & Messages';
      case 'settings': return 'Site Content & Footer';
      default: return 'Admin';
    }
  };

  const storedSession = getStoredSession();

  return (
    <div className="admin-layout active" id="admin-dashboard">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      ></div>

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} id="admin-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <img src={logo} alt="Margey Labs" />
          </div>
          <button
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            &times;
          </button>
        </div>
        <ul className="sidebar-menu">
          <li>
            <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => handleTabChange('overview')}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
              <span>Overview</span>
            </button>
          </li>
          <li>
            <button className={activeTab === 'projects' ? 'active' : ''} onClick={() => handleTabChange('projects')}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>
              <span>Projects (CRUD)</span>
              <span className="sidebar-badge" style={{ background: 'var(--admin-cyan)' }}>{projects?.length || 0}</span>
            </button>
          </li>
          <li>
            <button className={activeTab === 'capabilities' ? 'active' : ''} onClick={() => handleTabChange('capabilities')}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3" /></svg>
              <span>Services &amp; Capabilities</span>
            </button>
          </li>
          <li>
            <button className={activeTab === 'careers' ? 'active' : ''} onClick={() => handleTabChange('careers')}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
              <span>Careers & Roles</span>
            </button>
          </li>
          <li>
            <button className={activeTab === 'applications' ? 'active' : ''} onClick={() => handleTabChange('applications')}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
              <span>Job Applications</span>
              <span className="sidebar-badge" style={{ background: '#10B981', color: '#fff' }}>
                {applications?.filter(a => a.status === 'new').length || 0}
              </span>
            </button>
          </li>
          <li>
            <button className={activeTab === 'timeline' ? 'active' : ''} onClick={() => handleTabChange('timeline')}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
              <span>Timeline</span>
            </button>
          </li>
          <li>
            <button className={activeTab === 'inquiries' ? 'active' : ''} onClick={() => handleTabChange('inquiries')}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
              <span>Inquiries</span>
              <span className="sidebar-badge" style={{ background: '#EF4444', color: '#fff' }}>{inquiries?.filter(i => i.status === 'unread').length || 0}</span>
            </button>
          </li>
          <li>
            <button className={activeTab === 'settings' ? 'active' : ''} onClick={() => handleTabChange('settings')}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
              <span>Site Content &amp; Footer</span>
            </button>
          </li>
        </ul>
        <div className="sidebar-footer">
          <span id="admin-user-email" title={user?.email}>{user?.email}</span>
          <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer' }} title="Log out">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar navigation"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
            </button>
            <h2 className="topbar-title" id="topbar-title">{getTabTitle()}</h2>
          </div>
          <div className="topbar-right" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              className="token-pill"
              onClick={handleCopyToken}
              title={`Stored in: ${storedSession?.storageType || 'localStorage'}. Click to copy Auth JWT Token.`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: '20px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                fontSize: '11px',
                color: '#cbd5e1',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
              <span>{tokenCopied ? 'Token Copied!' : storedSession?.storageType === 'sessionStorage' ? 'Session Token' : 'Auth Token'}</span>
            </button>
            <Link to="/" className="btn btn-ghost btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span>View Site</span>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
            </Link>
          </div>
        </header>

        <main className="content-body">
          {renderTabContent()}
        </main>
      </div>
    </div>
  );
}

