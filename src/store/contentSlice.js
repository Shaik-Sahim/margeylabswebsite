import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { db, isFirebaseConfigured } from '../services/firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'

const LOCAL_STORAGE_KEY = 'ml_site_data_v4';

export const defaultInitialData = {
  capabilities: [
    { 
      id: "cap-1",
      icon: "💻", 
      title: "Custom Software Development", 
      text: "End-to-end full-stack web applications, enterprise portals, and scalable backend systems tailored to your business workflows." 
    },
    { 
      id: "cap-2",
      icon: "📱", 
      title: "Web & Mobile App Development", 
      text: "Fast, responsive React, Next.js, and cross-platform mobile apps engineered for reliability and seamless user experience." 
    },
    { 
      id: "cap-3",
      icon: "🤖", 
      title: "AI & Automation Solutions", 
      text: "Custom LLM workflows, intelligent copilots, document automation, and data pipelines integrated directly into your products." 
    },
    { 
      id: "cap-4",
      icon: "☁️", 
      title: "Cloud & DevOps Engineering", 
      text: "Cloud-native architecture, CI/CD pipelines, containerization, and high-availability deployments across AWS, GCP, and Vercel." 
    },
    { 
      id: "cap-5",
      icon: "🎨", 
      title: "UI/UX & Product Design", 
      text: "Design systems, user journeys, and clean, conversion-focused interfaces built collaboratively with your product team." 
    },
    { 
      id: "cap-6",
      icon: "🛡️", 
      title: "API, Security & QA Engineering", 
      text: "Hardened REST/GraphQL APIs, third-party integrations, automated test suites, and production security reviews." 
    }
  ],
  projects: [
    {
      id: "cloudpulse",
      title: "CloudPulse SaaS",
      category: "Web Platforms",
      featured: true,
      summary: "A multi-tenant B2B operations and real-time analytics platform built for distributed service teams.",
      tags: ["React", "Node.js", "PostgreSQL"],
      year: "2024 – Present",
      client: "Enterprise SaaS Client",
      role: "Full-stack architecture, UI/UX & cloud deployment",
      status: "In production",
      challenge: "The client's legacy spreadsheets and siloed tools caused reporting delays and manual errors across regional operations teams.",
      approach: "We engineered a modular React and Node.js SaaS platform with role-based access control, real-time dashboards, and automated billing workflows.",
      outcome: "Reduced manual reporting effort by 70% and onboarded 40+ enterprise customer teams with 99.95% uptime."
    },
    {
      id: "finflow",
      title: "FinFlow API Gateway",
      category: "Enterprise Software",
      featured: true,
      summary: "A high-throughput payment orchestration and automated reconciliation backend for fintech partners.",
      tags: ["TypeScript", "Microservices", "Redis"],
      year: "2024",
      client: "Fintech Services Partner",
      role: "Backend engineering, API integrations & DevOps",
      status: "In production",
      challenge: "Growing transaction volumes created settlement bottlenecks and inconsistent webhook handling across multiple payment providers.",
      approach: "We designed an idempotent TypeScript API gateway backed by Redis queues and automated daily ledger reconciliation jobs.",
      outcome: "Cut settlement discrepancies to near zero and scaled cleanly to handle 5x peak daily transaction throughput."
    },
    {
      id: "careconnect",
      title: "CareConnect Portal",
      category: "Health Tech Software",
      featured: true,
      summary: "A digital patient intake, appointment scheduling, and teleconsultation web & mobile portal.",
      tags: ["React Native", "Firebase", "REST APIs"],
      year: "2023 – 2024",
      client: "Healthcare Network",
      role: "Web, mobile app & backend services",
      status: "Deployed",
      challenge: "Clinics struggled with fragmented appointment booking, paper intake forms, and missed follow-up notifications.",
      approach: "We delivered a unified web and mobile portal with encrypted patient records, automated SMS/email reminders, and doctor scheduling.",
      outcome: "Streamlined patient check-in time by 50% and reduced appointment no-shows across partner clinics."
    },
    {
      id: "nexa-ai",
      title: "NexaAI Copilot",
      category: "AI & Automation",
      featured: false,
      summary: "An enterprise knowledge assistant and automated support ticket triage platform.",
      tags: ["LLMs", "RAG", "Python"],
      year: "2024 – 2025",
      client: "B2B Support Operations",
      role: "AI integration, API development & web dashboard",
      status: "In production",
      challenge: "Support engineers spent hours searching scattered internal documentation and routing repetitive customer tickets manually.",
      approach: "We built a retrieval-augmented generation (RAG) service connected to internal docs and CRM webhooks with human-in-the-loop review.",
      outcome: "Automated 55% of Tier-1 ticket classification and cut average first-response time in half."
    },
    {
      id: "shopsphere",
      title: "ShopSphere Commerce",
      category: "Mobile & Web Apps",
      featured: false,
      summary: "A headless e-commerce storefront and real-time inventory management suite for retail brands.",
      tags: ["Next.js", "Tailwind CSS", "Stripe"],
      year: "2025",
      client: "D2C Retail Partner",
      role: "Frontend engineering, checkout & admin dashboard",
      status: "Live",
      challenge: "Slow monolithic storefront pages hurt mobile conversion rates during high-traffic promotional campaigns.",
      approach: "We migrated the storefront to Next.js with edge caching, optimized checkout flows, and a unified warehouse inventory dashboard.",
      outcome: "Improved mobile page speed scores above 95 and increased checkout conversion by 28%."
    },
    {
      id: "shieldaudit",
      title: "ShieldAudit Suite",
      category: "Cloud & Security",
      featured: false,
      summary: "An automated CI/CD release checklist, RBAC audit, and cloud posture monitoring portal.",
      tags: ["DevSecOps", "Docker", "GitHub Actions"],
      year: "2025 – Present",
      client: "Managed Services Clients",
      role: "Cloud architecture, automation & QA tooling",
      status: "In production",
      challenge: "Engineering teams lacked unified visibility into dependency vulnerabilities, environment secrets, and deployment approvals.",
      approach: "We built automated GitHub Actions workflows and a centralized compliance dashboard tracking release checks across environments.",
      outcome: "Standardized zero-downtime deployments across 15+ client repositories and accelerated release cycles."
    }
  ],
  roles: [],
  timeline: [
    { year: "2023", title: "Margey Labs Founded", text: "Started in Bengaluru as a software development and digital engineering company focused on shipping reliable web and backend systems." },
    { year: "2024", title: "Full-Stack & Cloud Services", text: "Expanded into end-to-end SaaS platforms, API integrations, mobile app development, and managed cloud deployments." },
    { year: "2025", title: "AI & Automation Practice", text: "Launched dedicated AI workflow integration, LLM copilot engineering, and automated QA/DevOps delivery pipelines." },
    { year: "2026", title: "End-to-End Software Partner", text: "Delivering custom software, UI/UX design, cloud architecture, and ongoing product engineering across six core service practices." }
  ],
  team: [
    { id: "team-1", name: "Arvind Varma", role: "Founder & CEO", bio: "15+ years in enterprise software architecture, SaaS delivery, and technology consulting.", avatar: "AV" },
    { id: "team-2", name: "Priya Sundaram", role: "Head of Engineering", bio: "Software delivery leader overseeing full-stack architecture, cloud infrastructure, and engineering quality.", avatar: "PS" },
    { id: "team-3", name: "Rahul Deshmukh", role: "Head of AI & Data", bio: "Specializes in LLM applications, enterprise automation pipelines, and scalable data backends.", avatar: "RD" },
    { id: "team-4", name: "Elena Chen", role: "Head of Product & Design", bio: "Focused on user-centered UI/UX design, design systems, and cohesive web and mobile experiences.", avatar: "EC" }
  ],
  values: [
    { id: "val-1", title: "Ship with clarity", text: "Working software and transparent milestones beat endless slide decks. We deliver testable increments every sprint." },
    { id: "val-2", title: "Own the outcome", text: "We stay with your product from architecture and build through cloud launch, monitoring, and iteration." },
    { id: "val-3", title: "Dedicated engineering squads", text: "Focused senior developers, designers, and DevOps engineers aligned directly with your business goals." },
    { id: "val-4", title: "Quality without compromise", text: "Clean, maintainable codebases, automated testing, and security-first practices built in from day one." }
  ],
  settings: {
    companyName: "Margey Labs Pvt Limited",
    tagline: "Software Development & IT Services · Engineering scalable products",
    heroEyebrow: "Margey Labs Pvt Limited · Software Development & Services",
    heroTitle: "We engineer reliable software that scales your business.",
    heroLead: "Margey Labs is a software development and IT services company building custom web, mobile, cloud, and AI solutions for teams that need dependable products shipped on time.",
    ctaTitle: "Have a software project in mind? Let's build it.",
    ctaText: "Tell us about your product goals or technical requirements — we'll help you scope and ship.",
    ctaBtnText: "Start a conversation →",
    
    // Contact & Office Information
    address: "4th Floor, GR Arcade, 92/9, PR Layout, Outer Ring Road, Marathahalli, Bengaluru, Karnataka 560037",
    email: "admin@margeylabs.in",
    partnersEmail: "admin@margeylabs.in",
    phone: "+91 40 4567 8900",
    hours: "Monday – Friday, 9:30am – 6:30pm IST",
    mapLocationName: "Marathahalli, Bengaluru",
    mapCoordinates: "12.9569° N, 77.7011° E • Outer Ring Road",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=4th+Floor,+GR+Arcade,+92%2F9,+PR+Layout,+Outer+Ring+Road,+Marathahalli,+Bengaluru,+Karnataka+560037",

    // Footer & Social Links
    footerDescription: "Margey Labs Pvt Limited is a software development and IT services company delivering custom web, mobile, cloud, and AI solutions.",
    footerCopyright: "© 2026 Margey Labs Pvt Limited. All rights reserved.",
    footerLocation: "Bengaluru, India",
    linkedinUrl: "https://linkedin.com",
    twitterUrl: "https://twitter.com",
    githubUrl: "https://github.com",

    // About Page Texts
    aboutEyebrow: "About Margey Labs",
    aboutTitle: "A software engineering partner built for reliable delivery.",
    aboutLead: "Founded in 2023, Margey Labs Pvt Limited is a full-service software development company helping startups and enterprises design, build, and scale modern digital products.",

    // Careers Page Texts
    careersEyebrow: "Careers & Culture",
    careersTitle: "Build scalable software with focused engineering teams",
    careersLead: "We value clean architecture, pragmatic problem-solving, and dependable delivery across web, mobile, cloud, and AI projects.",
    careersCtaTitle: "Interested in working with us?",
    careersCtaText: "We don't have open job postings right now, but you can reach out to admin@margeylabs.in anytime and we'll keep your profile in mind for future openings.",
    careersCtaBtnText: "Contact our team →",

    // Counters & Stats
    statFounded: "2023",
    statProjects: "12+",
    statLabs: "6",
    statSectors: "4"
  },
  inquiries: [],
  applications: []
};

export const fetchContent = createAsyncThunk(
  'content/fetchContent',
  async () => {
    // If Firebase is configured and live, try loading from Firestore
    if (isFirebaseConfigured && db) {
      try {
        const docRef = doc(db, 'site_content', 'main')
        const docSnap = await getDoc(docRef)
        if (docSnap.exists()) {
          const data = docSnap.data();
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
          return data;
        } else {
          // Seed default data if database is completely empty
          await setDoc(docRef, defaultInitialData);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultInitialData));
          return defaultInitialData;
        }
      } catch (err) {
        console.warn('Error fetching from Firestore, falling back to local cache:', err);
      }
    }

    // Local / Demo Store Fallback
    const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        return {
          ...defaultInitialData,
          ...parsed,
          projects: Array.isArray(parsed.projects) ? parsed.projects : defaultInitialData.projects,
          capabilities: Array.isArray(parsed.capabilities) ? parsed.capabilities : defaultInitialData.capabilities,
          roles: Array.isArray(parsed.roles) ? parsed.roles : defaultInitialData.roles,
          timeline: Array.isArray(parsed.timeline) ? parsed.timeline : defaultInitialData.timeline,
          team: Array.isArray(parsed.team) ? parsed.team : defaultInitialData.team,
          values: Array.isArray(parsed.values) ? parsed.values : defaultInitialData.values,
          settings: { ...defaultInitialData.settings, ...(parsed.settings || {}) },
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
          applications: Array.isArray(parsed.applications) ? parsed.applications : defaultInitialData.applications
        };
      } catch (e) {
        // use defaultInitialData
      }
    }

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultInitialData));
    return defaultInitialData;
  }
)

const getInitialState = () => {
  try {
    const cached = typeof window !== 'undefined' ? localStorage.getItem(LOCAL_STORAGE_KEY) : null;
    if (cached) {
      const parsed = JSON.parse(cached);
      return {
        projects: Array.isArray(parsed.projects) ? parsed.projects : defaultInitialData.projects,
        capabilities: Array.isArray(parsed.capabilities) ? parsed.capabilities : defaultInitialData.capabilities,
        roles: Array.isArray(parsed.roles) ? parsed.roles : defaultInitialData.roles,
        team: Array.isArray(parsed.team) ? parsed.team : defaultInitialData.team,
        timeline: Array.isArray(parsed.timeline) ? parsed.timeline : defaultInitialData.timeline,
        values: Array.isArray(parsed.values) ? parsed.values : defaultInitialData.values,
        settings: { ...defaultInitialData.settings, ...(parsed.settings || {}) },
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        applications: Array.isArray(parsed.applications) ? parsed.applications : defaultInitialData.applications,
        loading: false,
        error: null
      };
    }
  } catch (e) {
    console.warn('Initial storage load warning:', e);
  }
  return {
    ...defaultInitialData,
    loading: false,
    error: null
  };
};

const initialState = getInitialState();

const persistState = (state) => {
  try {
    const dataToSave = {
      projects: state.projects || [],
      capabilities: state.capabilities || [],
      roles: state.roles || [],
      team: state.team || [],
      timeline: state.timeline || [],
      values: state.values || [],
      settings: state.settings || {},
      inquiries: state.inquiries || [],
      applications: state.applications || []
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(dataToSave));
    }
  } catch (e) {
    console.error('LocalStorage write error:', e);
  }
};

export const saveContent = createAsyncThunk(
  'content/saveContent',
  async (_, { getState }) => {
    const { content } = getState();
    const dataToSave = {
      projects: content.projects || [],
      capabilities: content.capabilities || [],
      roles: content.roles || [],
      team: content.team || [],
      timeline: content.timeline || [],
      values: content.values || [],
      settings: content.settings || {},
      inquiries: content.inquiries || [],
      applications: content.applications || []
    };

    // Save to local storage cache
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(dataToSave));
    }

    // If Firebase is active, sync to Firestore
    if (isFirebaseConfigured && db) {
      try {
        const docRef = doc(db, 'site_content', 'main');
        await setDoc(docRef, dataToSave);
      } catch (err) {
        console.warn('Firestore sync error:', err);
      }
    }

    return dataToSave;
  }
);

export const contentSlice = createSlice({
  name: 'content',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setContent: (state, action) => {
      const newState = { ...state, ...action.payload, loading: false };
      persistState(newState);
      return newState;
    },
    saveProject: (state, action) => {
      const p = action.payload;
      const idx = state.projects.findIndex(x => x.id === p.id);
      if (idx >= 0) state.projects[idx] = p;
      else state.projects.unshift({ ...p, id: p.id || 'proj_' + Date.now() });
      persistState(state);
    },
    deleteProject: (state, action) => {
      state.projects = state.projects.filter(x => x.id !== action.payload);
      persistState(state);
    },
    saveCapability: (state, action) => {
      const c = action.payload;
      const idx = state.capabilities.findIndex(x => x.id === c.id);
      if (idx >= 0) state.capabilities[idx] = c;
      else state.capabilities.push({ ...c, id: c.id || 'cap_' + Date.now() });
      persistState(state);
    },
    deleteCapability: (state, action) => {
      state.capabilities = state.capabilities.filter(x => x.id !== action.payload);
      persistState(state);
    },
    saveRole: (state, action) => {
      const r = action.payload;
      const idx = state.roles.findIndex(x => x.id === r.id);
      if (idx >= 0) state.roles[idx] = r;
      else state.roles.push({ ...r, id: r.id || 'role_' + Date.now() });
      persistState(state);
    },
    deleteRole: (state, action) => {
      state.roles = state.roles.filter(x => x.id !== action.payload);
      persistState(state);
    },
    addInquiry: (state, action) => {
      const inquiry = {
        id: 'inq_' + Date.now(),
        name: action.payload.name || '',
        email: action.payload.email || '',
        company: action.payload.company || '',
        message: action.payload.message || '',
        createdAt: new Date().toLocaleString(),
        status: 'unread'
      };
      state.inquiries.unshift(inquiry);
      persistState(state);
    },
    markInquiryRead: (state, action) => {
      const inq = state.inquiries.find(x => x.id === action.payload);
      if (inq) inq.status = 'read';
      persistState(state);
    },
    deleteInquiry: (state, action) => {
      state.inquiries = state.inquiries.filter(x => x.id !== action.payload);
      persistState(state);
    },
    addApplication: (state, action) => {
      const app = {
        id: 'app_' + Date.now(),
        name: action.payload.name || '',
        email: action.payload.email || '',
        phone: action.payload.phone || '',
        role: action.payload.role || 'General Application',
        experience: action.payload.experience || '',
        currentRole: action.payload.currentRole || '',
        linkedin: action.payload.linkedin || '',
        github: action.payload.github || '',
        coverNote: action.payload.coverNote || '',
        resumeName: action.payload.resumeName || '',
        resumeData: action.payload.resumeData || '',
        createdAt: new Date().toLocaleString(),
        status: 'new'
      };
      state.applications.unshift(app);
      persistState(state);
    },
    updateApplicationStatus: (state, action) => {
      const { id, status } = action.payload;
      const app = state.applications.find(x => x.id === id);
      if (app) app.status = status;
      persistState(state);
    },
    deleteApplication: (state, action) => {
      state.applications = state.applications.filter(x => x.id !== action.payload);
      persistState(state);
    },
    saveTimelineItem: (state, action) => {
      const item = action.payload;
      const idx = state.timeline.findIndex(x => x.id === item.id);
      if (idx >= 0) state.timeline[idx] = item;
      else state.timeline.push({ ...item, id: item.id || 'tl_' + Date.now() });
      state.timeline.sort((a, b) => parseInt(b.year) - parseInt(a.year));
      persistState(state);
    },
    deleteTimelineItem: (state, action) => {
      state.timeline = state.timeline.filter(x => x.id !== action.payload && x.title !== action.payload);
      persistState(state);
    },
    saveValue: (state, action) => {
      const v = action.payload;
      const idx = state.values.findIndex(x => x.id === v.id);
      if (idx >= 0) state.values[idx] = v;
      else state.values.push({ ...v, id: v.id || 'val_' + Date.now() });
      persistState(state);
    },
    deleteValue: (state, action) => {
      state.values = state.values.filter(x => x.id !== action.payload);
      persistState(state);
    },
    saveSettings: (state, action) => {
      state.settings = { ...state.settings, ...action.payload };
      persistState(state);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchContent.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchContent.fulfilled, (state, action) => {
        state.loading = false
        Object.assign(state, action.payload)
      })
      .addCase(fetchContent.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
  }
})

export const { 
  setLoading, setContent, 
  saveProject, deleteProject, 
  saveCapability, deleteCapability, 
  saveRole, deleteRole, 
  addInquiry, markInquiryRead, deleteInquiry,
  addApplication, updateApplicationStatus, deleteApplication,
  saveTimelineItem, deleteTimelineItem,
  saveValue, deleteValue,
  saveSettings
} = contentSlice.actions
export default contentSlice.reducer
