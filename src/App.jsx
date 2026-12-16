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
    title: 'Margey Labs — Applied R&D Studio | AI, Robotics & Embedded Systems',
    description:
      'Margey Labs Pvt Limited is an applied R&D engineering studio in Bengaluru building AI, embedded hardware, energy systems, security, health tech, and robotics products that ship.',
    robots: 'index, follow',
  },
  '/about': {
    title: 'About Margey Labs — Applied R&D Studio in Bengaluru',
    description:
      'Learn about Margey Labs Pvt Limited, our milestones, engineering values, and Bengaluru applied R&D lab.',
    robots: 'index, follow',
  },
  '/projects': {
    title: 'Projects & Case Studies — Margey Labs',
    description:
      'Explore Margey Labs projects across Applied AI, Energy Systems, Robotics, Security, and Health Tech.',
    robots: 'index, follow',
  },
  '/careers': {
    title: 'Careers — Margey Labs',
    description:
      'Join Margey Labs in Bengaluru. Explore open engineering roles across Applied AI, Robotics, Power Electronics, Security, and Product Design.',
    robots: 'index, follow',
  },
  '/contact': {
    title: 'Contact Margey Labs — Start a Conversation',
    description:
      'Get in touch with Margey Labs Pvt Limited for applied R&D collaborations, licensing, or engineering enquiries.',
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
      if (e.key === 'ml_site_data_v2') {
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
