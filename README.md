---

# 🚛 Akıllı Rota - Smart Route Optimization System

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Online-brightgreen?style=for-the-badge)](https://akillirota.vercel.app)
[![Built with AI](https://img.shields.io/badge/Built%20with-Claude%20AI-purple?style=for-the-badge)](https://claude.ai/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

> **🤖 AI-Powered Development**  
> This project is the result of a human-AI collaboration that blends human creativity with Claude's technical capabilities. Every step of development—from planning to deployment—has been meticulously documented.

---

## 🌟 Overview

**Akıllı Rota** (Smart Route) is a full-stack, AI-assisted web application tailored for B2B furniture material suppliers in Ankara’s Siteler region. It streamlines delivery operations with intelligent route optimization, customer management, and mobile accessibility.

---

## 🎯 Key Features

- 🔐 **Secure Authentication** — Role-based login for businesses with NextAuth.js
- 🗺️ **Smart Route Planning** — Live traffic-aware multi-stop routing with Google Maps API
- 📥 **Bulk Customer Import** — Upload customer lists via CSV in seconds
- 👥 **Customer Prioritization** — Define categories with color-coded urgency levels (Low → Urgent)
- 📋 **Visit History Timeline** — Visualize delivery and payment history per customer
- 📱 **Installable PWA** — Mobile-first app that works offline and installs like a native app
- 📊 **Route Analytics** — Visual reports on distance, duration, and collection performance
- 🎨 **Modern UI/UX** — Fully responsive layout with elegant animations and toast feedback
- 🌐 **Multilingual** — Turkish interface + English technical documentation

---

## 🤖 AI-First Development Approach

This project adopted an **AI-First** workflow:

| Phase                        | Human Input | AI (Claude) Output                      |
|-----------------------------|-------------|-----------------------------------------|
| Product Planning            | ✅           | ✅ PRD & feature design                  |
| Database Architecture       | ✅           | ✅ Prisma schema & relationships         |
| Backend/API Development     | 🧠           | ✅ REST endpoints & validation           |
| Frontend Components         | 🧠           | ✅ React + Tailwind UI                   |
| Authentication              | ✅           | ✅ NextAuth.js session management        |
| Route Optimization Logic    | 🧠           | ✅ Waypoint & traffic-aware routing      |
| PWA Implementation          | 🧠           | ✅ Service workers, offline support      |

> 🤝 This methodology proved that AI can effectively co-develop complex, multi-layered systems from scratch.

---

## 🛠️ Tech Stack

| Area           | Technology |
|----------------|------------|
| **Frontend**   | Next.js 15, React 19, TypeScript |
| **Styling**    | Tailwind CSS |
| **Backend**    | Next.js API Routes, Prisma ORM |
| **Database**   | PostgreSQL (Railway or local) |
| **Auth**       | NextAuth.js, bcrypt.js |
| **Maps**       | Google Maps & Places API |
| **Deployment** | Vercel (preferred), Docker optional |
| **PWA**        | Service workers, manifest, install prompt |

---

## ⚡ Getting Started

### 🔧 Prerequisites

- Node.js 18+
- PostgreSQL instance
- Google Maps API Key
- [Vercel CLI (optional)](https://vercel.com/cli)

### 🧩 Installation

```bash
git clone https://github.com/cihanayindi/akilli-rota
cd akilli-rota
npm install
```

### 🔑 Environment Configuration

Create `.env.local`:

```env
DATABASE_URL="postgresql://user:pass@host:port/dbname"
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your_maps_key"
NEXTAUTH_SECRET="your_secure_secret"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 🗃️ Initialize Database

```bash
npx prisma generate
npx prisma db push
```

### 🚀 Start Development Server

```bash
npm run dev
```

---

## 📁 Project Structure

```
akilli-rota/
├── app/                # Next.js App Router
│   ├── api/            # API routes
│   ├── customers/      # Customer pages
│   ├── routes/         # Route views
├── components/         # UI components
├── lib/                # Hooks, services, utils
├── prisma/             # Prisma schema
├── public/             # PWA icons, manifest
└── docs/               # Project documentation
```

---

## 📝 Documentation

| Document                    | Purpose |
|----------------------------|---------|
| **PRD**                    | Business goals, feature scope |
| **Development Plan**       | Architecture, APIs, schema |
| **AI Collaboration Log**   | Summary of human-AI sessions |
| **Authentication Strategy**| Session flow, JWT, encryption |
| **Deployment Guide**       | Steps for Vercel or Docker |
| **UI Testing Guide**       | Components & behavioral tests |

> 📚 Documentation folder: `docs/`

---

## 📱 Feature Deep Dive

### 🧭 Route Optimization
- Live map & real-time traffic
- Multi-stop route builder
- Interactive visual tracking

### 🧑‍💼 Customer Management
- Import via CSV
- Searchable, filterable list
- Notes, tags, geocoding support

### 🧾 Visit History
- Timeline of past visits
- Payment tracking
- Delivery status logs

### 📲 Mobile PWA
- Offline mode
- Installable via browser
- Touch-friendly UI

---

## 📸 Screenshots

| Feature | Preview |
|--------|---------|
| **Dashboard** | ![Dashboard](docs/screenshots/desktop-dashboard.png) |
| **Route Planner** | ![Route](docs/screenshots/route-optimization.png) |
| **Mobile PWA** | ![Mobile](docs/screenshots/mobile-pwa.png) |
| **Customer View** | ![Customers](docs/screenshots/customer-management.png) |

---

## 🚀 Deployment

### With Vercel

```bash
npm run build
vercel --prod
```

### Production Env Example

```env
DATABASE_URL="postgres://..."
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="prod_key"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
```

---

## 📈 Performance

| Metric              | Value     |
|---------------------|-----------|
| Lighthouse Score    | 95+       |
| First Load          | < 2s      |
| Bundle Size         | < 250 KB  |
| Core Web Vitals     | Green ✅   |

---

## 🌍 Internationalization

| Language | Coverage |
|----------|----------|
| 🇹🇷 Turkish | App Interface |
| 🇺🇸 English | Documentation |

---

## 💼 Portfolio Highlights

✅ End-to-End Product Development  
✅ Mastery of Modern Web Stack  
✅ Secure Auth & Role Management  
✅ Real-Time Maps Integration  
✅ Mobile-First UX with PWA  
✅ AI-Assisted Fullstack Engineering  
✅ Clean Documentation & Architecture

> 🎯 *Ideal for showcasing to recruiters and hiring managers.*

---

## 📄 License

Licensed under the [MIT License](LICENSE).

---

## 🙏 Acknowledgements

- 🤖 **Claude AI** — Primary coding assistant
- 🧑‍💻 **Human-AI Workflow** — Concept to deployment collaboration
- 🗺️ **Google Maps** — Route & geolocation services
- 🎨 **Tailwind CSS** — Interface styling
- ⚡ **Vercel** — Cloud hosting

---

<p align="center">
  Built with ❤️ and 🤖 AI in Turkey  
  <br/>
  <em>A case study in future-forward software development.</em>
</p>

<p align="center">
  ⭐ <a href="https://github.com/cihanayindi/akilli-rota">Star this Repo</a> &nbsp;|&nbsp;
  🚀 <a href="https://akillirota.vercel.app">Live Demo</a>
</p>

---