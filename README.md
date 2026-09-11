<div align="center">

# 🏥 MedPulse

### Smart Hospital Operations Dashboard

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?logo=firebase)](https://firebase.google.com)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

A production-grade, enterprise hospital operations dashboard built with Next.js 16, React 19, Firebase, and Tailwind CSS. Features real-time data, multi-role access, 5-language i18n with RTL support, AI-powered assistant, and comprehensive analytics.

[Live Demo](#-getting-started) • [Features](#-features) • [Architecture](#-architecture) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started)

---

![Dashboard Preview](https://via.placeholder.com/1200x600/1e293b/3b82f6?text=MedPulse+Dashboard)

</div>

---

## ✨ Features

### 🔐 Authentication & Roles
- **Firebase Authentication** — Sign up / Sign in / Forgot Password
- **Role-based access** — Admin, Doctor, and Patient dashboards
- **Session timeout** — Auto-logout after 30 minutes of inactivity
- **Audit logging** — Every sign-in, sign-out, and CRUD operation tracked

### 📊 Real-Time Analytics
- **Interactive charts** — Line, Bar, Pie, and Revenue charts with drill-down
- **Date range picker** — Filter analytics by week, month, or quarter
- **Period comparison** — Compare this week vs. last week with sparklines
- **Export** — PDF and CSV export for all reports and data tables

### 🏥 Hospital Operations
- **Drag-and-drop appointment board** — Kanban-style scheduling
- **Patient management** — Sortable, searchable, virtualized patient table
- **Department analytics** — Bed occupancy, staff allocation, revenue per department
- **Queue management** — Real-time patient queue with status tracking

### 🤖 AI Assistant
- **OpenAI-powered** — Context-aware answers about hospital data (with API key)
- **Smart fallback** — Rule-based engine works without OpenAI key
- **Dashboard context** — Understands beds, revenue, patients, staff, and scheduling

### 🌍 Internationalization (i18n)
- **5 languages** — English, Spanish, French, Arabic, Hebrew
- **RTL support** — Full right-to-left layout for Arabic and Hebrew
- **Browser auto-detection** — Detects user's browser language on first visit
- **140+ translation keys** — Every UI string translated

### 🎨 Design System
- **Dark mode** — Full light/dark theme with CSS variables
- **oklch color tokens** — Modern color space for consistent theming
- **Glassmorphism cards** — Professional frosted-glass UI elements
- **Animated transitions** — Framer Motion page transitions and micro-interactions
- **Mobile-responsive** — Optimized charts and layouts for all screen sizes

### 🏢 Enterprise Features
- **Multi-tenant support** — Hospital branding, custom colors, Firestore-scoped data
- **Scheduled reports** — Daily, weekly, monthly email reports via SMTP
- **Offline-first** — IndexedDB cache with Firestore → Cache → Mock priority cascade
- **Service worker** — PWA support with offline caching
- **Sentry integration** — Error monitoring and tracking
- **Web Vitals** — Core Web Vitals performance monitoring

---

## 🏗️ Architecture

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/login/             # Login page
│   ├── admin/                    # Admin dashboard routes
│   │   ├── analytics/
│   │   ├── appointments/
│   │   ├── patients/
│   │   └── settings/
│   ├── doctor/                   # Doctor dashboard routes
│   ├── patient/                  # Patient dashboard routes
│   └── api/                      # API routes
│       ├── ai/                   # AI assistant endpoint
│       └── reports/              # Scheduled reports endpoint
├── components/
│   ├── cards/                    # Feature components (24)
│   │   ├── AppointmentBoard.tsx  # Drag-and-drop kanban
│   │   ├── AssistantPanel.tsx    # AI assistant
│   │   ├── Charts.tsx            # All chart components
│   │   ├── WelcomeHeader.tsx     # Dashboard header
│   │   └── ...
│   ├── charts/                   # Chart components (4)
│   ├── layout/                   # Layout components (5)
│   ├── sections/                 # Page sections (9)
│   ├── tables/                   # Data tables (2)
│   └── ui/                       # Shared UI components (21)
├── lib/
│   ├── audit-log.ts              # Audit trail logging
│   ├── firebase.ts               # Firebase config
│   ├── firestore-hooks.ts        # CRUD hooks with fallback cascade
│   ├── i18n.tsx                  # 5-language i18n system
│   ├── offline-cache.ts          # IndexedDB cache
│   ├── pdf-export.ts             # PDF generation
│   ├── sentry.ts                 # Error monitoring
│   ├── utils.ts                  # Utility functions
│   └── web-vitals.ts             # Performance monitoring
├── providers/                    # React context providers (3)
│   ├── AppDataProvider.tsx       # Data layer (Firestore + cache + mock)
│   ├── AuthProvider.tsx          # Authentication state
│   └── TenantProvider.tsx        # Multi-tenant branding
├── store/
│   └── appStore.ts               # Zustand (UI-only state)
├── types/
│   └── index.ts                  # TypeScript type definitions
└── data/
    └── mock.ts                   # Mock data (fallback only)
```

### Data Flow Priority
```
Firestore (real-time) → IndexedDB Cache → Mock Data (fallback)
```

All 14 Firestore collections are wired with `onSnapshot` real-time listeners, IndexedDB caching, and graceful mock data fallback when offline.

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org) (App Router, Turbopack) |
| **UI Library** | [React 19](https://react.dev) |
| **Language** | [TypeScript 5](https://www.typescriptlang.org) |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com) + oklch tokens |
| **State** | [Zustand](https://zustand-demo.pmnd.rs) (UI) + React Context (data) |
| **Charts** | [Recharts 3](https://recharts.org) |
| **Animation** | [Framer Motion 12](https://www.framer.com/motion) |
| **Forms** | [React Hook Form](https://react-hook-form.com) + [Zod](https://zod.dev) |
| **UI Components** | [Radix UI](https://www.radix-ui.com) + [shadcn/ui](https://ui.shadcn.com) |
| **Icons** | [Lucide React](https://lucide.dev) |
| **Backend** | [Firebase](https://firebase.google.com) (Auth, Firestore) |
| **Testing** | [Vitest](https://vitest.dev) + [Playwright](https://playwright.dev) |
| **Monitoring** | [Sentry](https://sentry.io) + [Web Vitals](https://github.com/GoogleChrome/web-vitals) |
| **CI/CD** | [GitHub Actions](https://github.com/features/actions) + [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js 18+](https://nodejs.org)
- [Firebase project](https://console.firebase.google.com) (with Auth and Firestore enabled)
- (Optional) [OpenAI API key](https://platform.openai.com) for AI assistant
- (Optional) SMTP credentials for scheduled report emails

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/medpulse.git
cd medpulse

# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local

# Edit .env.local with your Firebase config
# (minimum required: Firebase API key, auth domain, project ID)
```

### Environment Variables

```env
# Required — Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Optional — AI Assistant (works without it using rule engine)
OPENAI_API_KEY=sk-...

# Optional — Email (for scheduled reports)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@email.com
SMTP_PASS=your_app_password
SMTP_FROM="MedPulse Reports <reports@medpulse.com>"

# Optional — Error Monitoring
NEXT_PUBLIC_SENTRY_DSN=https://...

# Optional — Lighthouse CI
LHCI_GITHUB_APP_TOKEN=your_token
```

### Development

```bash
npm run dev        # Start dev server (http://localhost:3000)
npm run build      # Production build
npm run start      # Start production server
npm run lint       # Run ESLint
```

### Testing

```bash
npm test           # Run unit tests (Vitest)
npm run test:watch # Run tests in watch mode
npm run test:e2e   # Run E2E tests (Playwright)
```

### Firebase Setup

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Authentication** → Email/Password provider
3. Enable **Cloud Firestore** → Start in production mode
4. Copy your Firebase config into `.env.local`
5. Deploy the security rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

---

## 📦 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Or connect your GitHub repo at vercel.com/new
```

### Docker

```bash
docker build -t medpulse .
docker run -p 3000:3000 medpulse
```

### Other Platforms

MedPulse works on any platform that supports Next.js:
- [Netlify](https://www.netlify.com)
- [Railway](https://railway.app)
- [Render](https://render.com)
- [AWS Amplify](https://aws.amazon.com/amplify)

---

## 🧪 Testing

| Test Type | Framework | Coverage |
|---|---|---|
| Unit Tests | Vitest + Testing Library | Utilities, i18n, components |
| E2E Tests | Playwright | Login, navigation, role switching |
| Type Checking | TypeScript (`tsc --noEmit`) | 0 errors |
| Lighthouse | Lighthouse CI | Performance, Accessibility, SEO |

```bash
# Run all tests
npm test && npm run test:e2e

# Check types
npx tsc --noEmit
```

---

## 🌐 Supported Languages

| Language | Code | RTL |
|---|---|---|
| English | `en` | ❌ |
| Spanish | `es` | ❌ |
| French | `fr` | ❌ |
| Arabic | `ar` | ✅ |
| Hebrew | `he` | ✅ |

Browser language is auto-detected on first visit. Users can switch via the language selector in the sidebar.

---

## 📁 Firestore Collections

| Collection | Description |
|---|---|
| `patients` | Patient records with medical info |
| `doctors` | Doctor profiles and specializations |
| `appointments` | Scheduled appointments |
| `notifications` | Alert notifications |
| `analyticsData` | Dashboard analytics |
| `departmentAnalytics` | Per-department metrics |
| `activityLog` | User activity audit trail |
| `medicalTimeline` | Patient medical history |
| `reports` | Generated reports |
| `departments` | Department information |
| `users` | User profiles and roles |
| `settings` | Application settings |
| `audit_logs` | Security audit trail |
| `__health_check__` | Firestore connectivity check |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org) — The React framework
- [Firebase](https://firebase.google.com) — Backend services
- [shadcn/ui](https://ui.shadcn.com) — UI component library
- [Recharts](https://recharts.org) — Chart library
- [Framer Motion](https://www.framer.com/motion) — Animation library
- [Lucide](https://lucide.dev) — Icon library

---

<div align="center">

**Built with ❤️ for healthcare professionals**

*MedPulse — Streamlining hospital operations, one dashboard at a time.*

</div>
