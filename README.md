# Margey Labs — Software Development & IT Services Website

> **Margey Labs Pvt Limited** is a software development and IT services company in Bengaluru delivering custom web applications, mobile apps, cloud engineering, UI/UX design, and AI solutions.

## Key Features

- **Public Website (`/` , `/about`, `/projects`, `/careers`, `/contact`)**:
  - Software development services & capabilities showcase
  - Interactive project case studies with category filtering
  - Company timeline (since 2023), engineering values, and Bengaluru office location (`4th Floor, GR Arcade, 92/9, PR Layout, Outer Ring Road, Marathahalli, Bengaluru, Karnataka 560037`)
  - Contact form & inquiries inbox (`admin@margeylabs.in`)
  - Careers portal (ready for posting open roles via `/admin`)
- **Admin Portal (`/admin`)**:
  - Manage projects, services, open roles, job applications, inquiries, company milestones, values, and site settings with localStorage fallback and optional Firebase Auth / Firestore sync.

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Deployment

```bash
npm run build
```

Configured for Vercel SPA deployment via `vercel.json`.

---

© 2026 Margey Labs Pvt Limited. All rights reserved.
