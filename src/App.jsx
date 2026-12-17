import { useEffect } from 'react';
import { Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchContent } from './store/contentSlice';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import About from './pages/About';
import Projects from './pages/Projects';
import Careers from './pages/Careers';
import Contact from './pages/Contact';
import Admin from './pages/Admin';

const SITE_URL = 'https://margeylabs.in';

const ROUTE_META = {
  '/': {
    title: 'Margey Labs — Software Development & IT Services Company',
    description:
      'Margey Labs Pvt Limited is a software development and IT services company in Bengaluru delivering custom web applications, mobile apps, cloud engineering, UI/UX design, and AI solutions.',
    robots: 'index, follow',
  },
  '/about': {
    title: 'About Margey Labs — Software Development & Services in Bengaluru',
    description:
      'Learn about Margey Labs Pvt Limited, founded in 2023 in Bengaluru, our engineering values, milestones, and software delivery approach.',
    robots: 'index, follow',
  },
  '/projects': {
    title: 'Projects & Case Studies — Margey Labs',
    description:
      'Explore software development case studies by Margey Labs across Web Platforms, Enterprise Software, Mobile Apps, AI & Automation, and Cloud Engineering.',
    robots: 'index, follow',
  },
  '/careers': {
    title: 'Careers — Margey Labs',
    description:
      'Explore software engineering opportunities and team culture at Margey Labs Pvt Limited in Bengaluru.',
    robots: 'index, follow',
  },
  '/contact': {
    title: 'Contact Margey Labs — Start a Project',
    description:
      'Get in touch with Margey Labs Pvt Limited at admin@margeylabs.in for custom software development, cloud engineering, or IT consulting services.',
    robots: 'index, follow',
  },
  '/admin': {
    title: 'Admin Portal — Margey Labs',
    description: 'Margey Labs internal content management portal.',
    robots: 'noindex, nofollow',
  },
};

function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_META[pathname] || ROUTE_META['/'];
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const robotsEl = document.querySelector('meta[name="robots"]');
    if (robotsEl) robotsEl.setAttribute('content', meta.robots);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', `${SITE_URL}${pathname === '/' ? '/' : pathname}`);
    }
  }, [pathname]);

  return null;
}

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchContent());

    // Instant cross-tab real-time sync when admin changes anything
    const handleStorageChange = (e) => {
      if (e.key === 'ml_site_data_v4') {
        dispatch(fetchContent());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [dispatch]);

  return (
    <div className="app-container">
      <RouteMeta />
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/contact" element={<Contact />} />
        </Route>
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
