import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { store } from './store/index.js'
import { ToastProvider } from './context/ToastContext.jsx'

// Universal click feedback for all buttons & interactive elements
if (typeof window !== 'undefined') {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button, .btn, .btn-action, .meta-link, .sidebar-menu button, .filters button, .auth-submit-btn, .google-auth-btn, .nav-cta, a.btn');
    if (btn) {
      btn.classList.add('btn-clicked');
      setTimeout(() => {
        btn.classList.remove('btn-clicked');
      }, 450);
    }
  }, true);
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <ToastProvider>
          <App />
        </ToastProvider>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
)
