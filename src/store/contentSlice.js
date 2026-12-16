import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { db, isFirebaseConfigured } from '../services/firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'

const LOCAL_STORAGE_KEY = 'ml_site_data_v3';

export const defaultInitialData = {
  capabilities: [
    { 
      id: "cap-1",
      icon: "🧠", 
      title: "Applied AI Lab", 
      text: "Edge and cloud inference systems, from model quantization and pruning through deployment on sub-5W constrained hardware." 
    },
    { 
      id: "cap-2",
      icon: "🤖", 
      title: "Robotics Lab", 
      text: "Perception, motion planning, and adaptive grasping stacks for mobile and industrial robotic platforms." 
    },
    { 
      id: "cap-3",
      icon: "⚡", 
      title: "Energy Systems Lab", 
      text: "Power electronics, battery management systems (BMS), and grid-edge hardware for distributed energy storage." 
    },
    { 
      id: "cap-4",
      icon: "🛡️", 
      title: "Security Lab", 
      text: "Embedded security audits, hardware trust anchors, secure boot chains, and hardened cryptographic firmware." 
    },
    { 
      id: "cap-5",
      icon: "🩺", 
      title: "Health Tech Lab", 
      text: "Sensor-driven diagnostic and continuous vitals monitoring devices, engineered alongside clinical researchers." 
    },
    { 
      id: "cap-6",
      icon: "📐", 
      title: "Product Design", 
      text: "Industrial design, thermal modeling, and rugged enclosure engineering that brings prototypes to mass manufacturing." 
    }
  ],
  projects: [
    {
      id: "aether",
      title: "Aether",
      category: "Applied AI",
      featured: true,
      summary: "An edge-AI inference stack that runs vision models on sub-5W embedded hardware.",
      tags: ["Edge AI", "Embedded", "Computer Vision"],
      year: "2023 – Present",
      client: "Internal product",
      role: "Full-stack: model, firmware, hardware",
      status: "In production",
      challenge: "Teams building battery-powered devices needed real-time object detection but couldn't spare the power or memory budget that typical inference runtimes demand.",
      approach: "We built a quantization and pruning pipeline tuned for ARM Cortex-M and RISC-V targets, paired with a minimal runtime with no dynamic allocation, so a full detection model fits in under 400KB of RAM.",
      outcome: "Aether now runs in three shipping products across two customers, sustaining 18fps detection at under 5W, with zero cloud dependency."
    },
    {
      id: "voltra",
      title: "Voltra",
      category: "Energy Systems",
      featured: true,
      summary: "A modular battery management system for distributed solar-plus-storage installations.",
      tags: ["Power Electronics", "IoT", "Firmware"],
      year: "2024",
      client: "Energy sector partner",
      role: "Hardware design, firmware, cloud telemetry",
      status: "Deployed, 40+ sites",
      challenge: "The client's existing BMS couldn't scale past a handful of battery racks without losing per-cell visibility, making fault diagnosis slow and expensive.",
      approach: "We designed a daisy-chained cell-monitoring board with isolated CAN communication, and a firmware layer that reports cell-level health to a lightweight telemetry service in near real time.",
      outcome: "Sites using Voltra report faults 6x faster on average, and the design has since scaled to installations with over 200 battery racks."
    },
    {
      id: "lumen",
      title: "Lumen Grid",
      category: "Robotics",
      featured: true,
      summary: "A smart-lighting platform with occupancy-aware, mesh-networked fixtures for industrial floors.",
      tags: ["Mesh Networking", "Embedded", "Product Design"],
      year: "2023 – 2024",
      client: "Internal product, later licensed",
      role: "End-to-end product development",
      status: "Licensed to manufacturing partner",
      challenge: "Warehouse operators wanted lighting that responded to actual foot traffic and forklift movement, without running new control wiring through existing facilities.",
      approach: "Lumen Grid fixtures form a self-healing wireless mesh, using low-power radar to sense occupancy and coordinate dimming zones without a central controller.",
      outcome: "Pilot installations cut lighting energy use by 47%. The platform was later licensed to a lighting manufacturer for commercial production."
    },
    {
      id: "sentry",
      title: "Sentry",
      category: "Security",
      featured: false,
      summary: "A firmware security audit toolkit for consumer IoT manufacturers.",
      tags: ["Security", "Embedded", "Tooling"],
      year: "2024 – 2025",
      client: "Confidential (NDA)",
      role: "Security research and tooling",
      status: "Internal tool, client engagements ongoing",
      challenge: "IoT manufacturers were shipping devices with known-vulnerable boot chains because manual firmware review didn't scale across product lines.",
      approach: "Sentry automates static analysis of firmware images, flags weak or missing secure-boot configurations, and generates a prioritized remediation report.",
      outcome: "Used across four client engagements to date, catching critical boot-chain issues before certification in every case."
    },
    {
      id: "pulse",
      title: "Pulse",
      category: "Health Tech",
      featured: false,
      summary: "A wearable vitals monitor built for continuous use in low-resource clinical settings.",
      tags: ["Wearables", "Signal Processing", "Health Tech"],
      year: "2025",
      client: "Clinical research partner",
      role: "Hardware, signal processing, mobile app",
      status: "Clinical pilot",
      challenge: "Existing continuous monitors were too expensive or too fragile for extended use in field clinics with intermittent power and connectivity.",
      approach: "We built a low-cost PPG and motion sensor board with on-device signal cleaning, syncing to a phone app that works fully offline and batches uploads when connectivity returns.",
      outcome: "Currently in a 120-patient clinical pilot, with early data showing signal quality on par with clinical-grade monitors at a fraction of the cost."
    },
    {
      id: "forge",
      title: "Forge",
      category: "Robotics",
      featured: false,
      summary: "A perception and grasping stack for bin-picking in small-batch manufacturing.",
      tags: ["Robotics", "Computer Vision", "Manipulation"],
      year: "2025 – Present",
      client: "Manufacturing partner",
      role: "Perception and motion planning",
      status: "In development",
      challenge: "Small manufacturers can't justify the cost of custom robotic cells built for a single part, but off-the-shelf bin-picking systems struggle with mixed, irregular parts.",
      approach: "Forge combines a depth-camera perception pipeline with a grasp-planning model trained across varied part geometries, so a single cell can be redeployed across product runs.",
      outcome: "Early trials show reliable grasp success across six distinct part types without per-part reprogramming; a factory pilot is scheduled for later this year."
    }
  ],
  roles: [
    { id: "role-1", title: "Embedded Software Engineer", team: "Applied AI Lab", location: "Bengaluru · On-site", type: "Full-time", experience: "2 – 5 Years", description: "Design low-latency embedded firmware, driver architectures, and hardware-accelerated ML inference kernels." },
    { id: "role-2", title: "Robotics Perception Engineer", team: "Robotics Lab", location: "Bengaluru · On-site", type: "Full-time", experience: "3 – 6 Years", description: "Develop 3D vision, point cloud segmentation, and real-time motion trajectory generation for robotic manipulators." },
    { id: "role-3", title: "Power Electronics Engineer", team: "Energy Systems Lab", location: "Bengaluru · On-site", type: "Full-time", experience: "2 – 5 Years", description: "Design high-efficiency DC-DC converters, isolated BMS battery monitoring hardware, and thermal solutions." },
    { id: "role-4", title: "Firmware Security Researcher", team: "Security Lab", location: "Remote · India", type: "Full-time", experience: "4 – 8 Years", description: "Audit embedded platforms, research hardware trust roots, and build automated binary vulnerability scanners." },
    { id: "role-5", title: "Product Designer, Hardware", team: "Product Design", location: "Bengaluru · On-site", type: "Full-time", experience: "3 – 6 Years", description: "Lead industrial design, DFM optimization, rapid 3D prototyping, and rugged IP-rated enclosure development." }
  ],
  timeline: [
    { year: "2023", title: "Margey Labs Founded", text: "Started as an embedded systems R&D lab in Bengaluru, prototyping custom hardware and bare-metal firmware." },
    { year: "2024", title: "First In-House Products & Energy Systems", text: "Expanded from client R&D to proprietary platforms, launching the Lumen Grid wireless mesh lighting system and Voltra BMS." },
    { year: "2025", title: "Applied AI Lab Launch", text: "Formed a dedicated edge machine learning group and shipped Aether, our sub-5W computer vision runtime." },
    { year: "2026", title: "Six Interdisciplinary Labs", text: "Grew to six specialized labs across AI, robotics, energy, security, health, and design under one agile studio." }
  ],
  team: [
    { id: "team-1", name: "Dr. Arvind Varma", role: "Founder & CEO", bio: "15+ years in embedded systems, power architecture, and deep-tech commercialization.", avatar: "AV" },
    { id: "team-2", name: "Priya Sundaram", role: "Head of Engineering", bio: "Ex-aerospace hardware architect leading systems engineering, firmware, and quality pipelines.", avatar: "PS" },
    { id: "team-3", name: "Rahul Deshmukh", role: "Head of AI Research", bio: "Specializes in tinyML quantization, real-time vision algorithms, and neuromorphic edge compute.", avatar: "RD" },
    { id: "team-4", name: "Elena Chen", role: "Head of Product & Design", bio: "Passionate about bridging ergonomics, industrial design, and mass manufacturing readiness.", avatar: "EC" }
  ],
  values: [
    { id: "val-1", title: "Prototype early", text: "Working hardware or code beats a spec document. We build the smallest real thing first." },
    { id: "val-2", title: "Own the outcome", text: "We stay with a project through field deployment and telemetry, not just the demo." },
    { id: "val-3", title: "Small teams, full scope", text: "Two or three senior engineers per lab, with the direct authority to make real decisions." },
    { id: "val-4", title: "Rigor over hype", text: "We publish what we measure on real hardware, including when an approach doesn't work." }
  ],
  settings: {
    companyName: "Margey Labs Pvt Limited",
    tagline: "Innovation Studio · Engineering what's next",
    heroEyebrow: "Margey Labs Pvt Limited · Applied R&D Studio",
    heroTitle: "We turn hard problems into working systems.",
    heroLead: "Margey Labs is an applied R&D studio building AI, embedded, and robotics systems for teams who need something that hasn't been built before — and need it to actually ship.",
    ctaTitle: "Have a hard problem? We like those.",
    ctaText: "Tell us what you're stuck on — we'll tell you if we can help.",
    ctaBtnText: "Start a conversation →",
    
    // Contact & Office Information
    address: "4th Floor, GR Arcade, 92/9, PR Layout, Outer Ring Road, Marathahalli, Bengaluru, Karnataka 560037",
    email: "hello@margeylabs.in",
    partnersEmail: "partners@margeylabs.in",
    phone: "+91 40 4567 8900",
    hours: "Monday – Friday, 9:30am – 6:30pm IST",
    mapLocationName: "Marathahalli, Bengaluru",
    mapCoordinates: "12.9569° N, 77.7011° E • Outer Ring Road",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=4th+Floor,+GR+Arcade,+92%2F9,+PR+Layout,+Outer+Ring+Road,+Marathahalli,+Bengaluru,+Karnataka+560037",

    // Footer & Social Links
    footerDescription: "Margey Labs Pvt Limited is an applied R&D studio designing AI, embedded, and robotics systems that ship.",
    footerCopyright: "© 2026 Margey Labs Pvt Limited. All rights reserved.",
    footerLocation: "Bengaluru, India",
    linkedinUrl: "https://linkedin.com",
    twitterUrl: "https://twitter.com",
    githubUrl: "https://github.com",

    // About Page Texts
    aboutEyebrow: "About Margey Labs",
    aboutTitle: "An R&D studio, not an agency. We keep what we build.",
    aboutLead: "Margey Labs Pvt Limited was started by engineers who were tired of prototypes that never left the lab. We work on a small number of projects at a time, in-house, until they're something a real customer can rely on.",

    // Careers Page Texts
    careersEyebrow: "Careers & Culture",
    careersTitle: "Build real things with small, autonomous teams",
    careersLead: "We don't do client pitch decks or sprint theater. We engineer real systems — from custom silicon and motor drivers up to edge neural net runtimes.",
    careersCtaTitle: "Don't see the right role?",
    careersCtaText: "We're always excited to hear from exceptional engineers, hardware researchers, and builders.",
    careersCtaBtnText: "Send us a speculative note →",

    // Counters & Stats
    statFounded: "2023",
    statProjects: "12+",
    statLabs: "6",
    statSectors: "4"
  },
  inquiries: [],
  applications: [
    {
      id: "app-1",
      name: "Aditya Nair",
      email: "aditya.nair@example.com",
      phone: "+91 98765 43210",
      role: "Embedded Software Engineer",
      experience: "4 years",
      currentRole: "Firmware Engineer at EdgeTech Labs",
      linkedin: "https://linkedin.com/in/aditya-nair-embed",
      github: "https://github.com/adityanair-rtos",
      coverNote: "I have built bare-metal ARM Cortex-M firmware, RTOS pipelines, and optimized tinyML quantized models on microcontrollers. I'm excited about Margey Labs' hands-on hardware R&D approach.",
      resumeName: "Aditya_Nair_Resume.pdf",
      resumeData: "",
      createdAt: "9/2/2026, 11:30:15 AM",
      status: "new"
    },
    {
      id: "app-2",
      name: "Sneha Mukherjee",
      email: "sneha.m@example.com",
      phone: "+91 98123 76540",
      role: "Robotics Perception Engineer",
      experience: "3.5 years",
      currentRole: "Computer Vision Researcher at AutoBotics",
      linkedin: "https://linkedin.com/in/sneha-mukherjee-cv",
      github: "https://github.com/sneha-pointcloud",
      coverNote: "Experienced in ROS2, stereo vision pipelines, 3D LiDAR point-cloud segmentation, and real-time robotic trajectory planning. Looking to ship physical robots that solve hard industry problems.",
      resumeName: "Sneha_Mukherjee_CV.pdf",
      resumeData: "",
      createdAt: "9/1/2026, 3:15:42 PM",
      status: "reviewing"
    }
  ]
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
