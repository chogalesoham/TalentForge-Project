# 🔨 TalentForge

> **"From Application to AI-Shortlist — Effortless. Fair. Instant."**

TalentForge is a modern job portal and AI-powered team shortlisting application built with React Native (Expo), featuring a beautiful UI and intelligent candidate evaluation system.

![TalentForge](https://img.shields.io/badge/Version-1.0.0-blue)
![React Native](https://img.shields.io/badge/React%20Native-0.81.5-61dafb)
![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-3178c6)

## ✨ Features

### For Applicants

- 🔍 **Job Discovery** - Browse and search through available opportunities
- 📱 **Easy Application** - Submit applications with resume, portfolio, and links
- 📊 **Application Tracking** - Monitor application status and history
- 👤 **Profile Management** - Maintain professional profile with skills and experience
- 🎯 **Personalized Recommendations** - Get job suggestions based on your profile

### For Recruiters

- 📝 **Job Posting** - Create and manage job listings with ease
- 🤖 **AI-Powered Screening** - Automatic candidate evaluation and scoring
- 📈 **Dashboard Analytics** - Track applications, shortlists, and reviews
- 👥 **Applicant Management** - Review, filter, and manage candidates efficiently
- ⚡ **Smart Shortlisting** - AI-assisted decision making with detailed insights

### AI Evaluation System

- 📊 **Multi-Criteria Scoring** - Technical depth, innovation, feasibility, team fit
- 💡 **Intelligent Insights** - Strengths, concerns, and detailed reasoning
- 🎯 **Match Scoring** - Percentage-based compatibility assessment
- 📝 **Comprehensive Reports** - Detailed evaluation summaries

## 🎨 Design System

### Brand Colors

- **Primary Accent**: Electric Blue (`#3B9DFF`) - Trust, tech, energy
- **Secondary Accent**: Soft Indigo/Violet (`#6B5EFF`) - Depth and contrast
- **Neutral Palette**:
  - White background (`#FFFFFF`)
  - Light-gray cards/containers (`#F7F8FA`)
  - Dark-gray text (`#1E1E1E`)

### Typography

- **Font Family**: Clean sans-serif (Inter / Poppins / Roboto)
- **Responsive**: Optimized for mobile and web
- **Accessible**: Good contrast and readability

### UI Components

- **Button** - Primary, secondary, outline, and ghost variants
- **Card** - Elevated cards with shadows and borders
- **Input** - Text inputs with icons and validation
- **Tag** - Skill tags with multiple color variants
- **Avatar** - User avatars with initials fallback

## 📱 Screens Overview

### Authentication & Onboarding

1. **Splash Screen** - Branded intro with logo and tagline
2. **Role Selection** - Choose between Applicant or Recruiter
3. **Login** - Email/password or social authentication
4. **Signup** - Account creation with role-based flow

### Applicant Screens

5. **Home** - Job listings with search and filters
6. **Job Details** - Comprehensive job information
7. **Apply** - Application form with resume upload
8. **Profile** - User profile and application history

### Recruiter Screens

9. **Dashboard** - Overview with stats and quick actions
10. **Post Job** - Job creation form with rich details
11. **Applicants List** - Manage and review candidates
12. **AI Evaluation** - Detailed candidate assessment results

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Expo CLI (optional but recommended)
- iOS Simulator (for Mac) or Android Emulator

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd TalentForge
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm start
   ```

4. **Run on specific platform**

   ```bash
   # iOS (Mac only)
   npm run ios

   # Android
   npm run android

   # Web
   npm run web
   ```

## 📁 Project Structure

```
TalentForge/
├── app/                          # Main application screens
│   ├── (applicant)/              # Applicant-specific screens
│   │   ├── home.tsx              # Job listings
│   │   ├── job-details/[id].tsx  # Job details
│   │   ├── apply/[jobId].tsx     # Application form
│   │   └── profile.tsx           # User profile
│   ├── (recruiter)/              # Recruiter-specific screens
│   │   ├── dashboard.tsx         # Recruiter dashboard
│   │   ├── post-job.tsx          # Job posting form
│   │   ├── applicants/[jobId].tsx    # Applicants list
│   │   └── evaluation/[applicantId].tsx  # AI evaluation
│   ├── auth/                     # Authentication screens
│   │   ├── login.tsx             # Login screen
│   │   └── signup.tsx            # Signup screen
│   ├── index.tsx                 # Splash screen
│   ├── role-selection.tsx        # Role selection
│   └── _layout.tsx               # Root layout
├── components/                   # Reusable components
│   ├── ui/                       # UI component library
│   │   ├── button.tsx            # Button component
│   │   ├── card.tsx              # Card component
│   │   ├── input.tsx             # Input component
│   │   ├── tag.tsx               # Tag component
│   │   ├── avatar.tsx            # Avatar component
│   │   └── index.tsx             # Exports
│   └── ...
├── constants/                    # App constants
│   └── theme.ts                  # Theme and colors
├── assets/                       # Static assets
│   └── images/                   # Images and icons
├── hooks/                        # Custom React hooks
├── global.css                    # Global styles
├── tailwind.config.js            # Tailwind configuration
├── package.json                  # Dependencies
└── README.md                     # This file
```

## 🛠️ Tech Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **Navigation**: Expo Router (File-based routing)
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Icons**: Expo Vector Icons (Ionicons)
- **State Management**: React Hooks (useState, useEffect)
- **Type Safety**: Full TypeScript support

## 🎯 Key Features Implementation

### Navigation

- **File-based routing** with Expo Router
- **Nested routes** for applicant and recruiter flows
- **Type-safe navigation** with TypeScript
- **Deep linking** support

### Styling

- **Utility-first** CSS with NativeWind
- **Responsive design** with Tailwind breakpoints
- **Custom theme** with brand colors
- **Consistent spacing** and typography

### Forms & Validation

- **Controlled inputs** with React state
- **Validation feedback** with error messages
- **File upload** for resumes and documents
- **Multi-step forms** with progress indicators

### Mock Data

- **Realistic data** for demonstration
- **Easy to replace** with API calls
- **Type-safe** mock objects

## 🔄 State Management

Currently using React Hooks for local state management. For production, consider:

- **Redux Toolkit** - For complex global state
- **React Query** - For server state and caching
- **Zustand** - Lightweight alternative to Redux

## 🌐 API Integration (Future)

The app is structured to easily integrate with a backend API:

```typescript
// Example API structure
const API_BASE_URL = 'https://api.talentforge.com';

// Authentication
POST /api/auth/login
POST /api/auth/signup
POST /api/auth/logout

// Jobs
GET /api/jobs
GET /api/jobs/:id
POST /api/jobs (recruiter)

// Applications
POST /api/applications
GET /api/applications (applicant)
GET /api/jobs/:jobId/applications (recruiter)

// AI Evaluation
POST /api/evaluate/:applicationId
GET /api/evaluations/:id
```

## 🗺️ Roadmap

- [ ] Backend API integration
- [ ] Real AI evaluation service
- [ ] Push notifications
- [ ] In-app messaging between recruiters and applicants
- [ ] Video interview scheduling
- [ ] Analytics dashboard for recruiters
- [ ] Resume parsing with AI
- [ ] Multi-language support
- [ ] Dark mode support
- [ ] Accessibility improvements

## 📝 Development Guidelines

### Code Style

- Use **TypeScript** for type safety
- Follow **ESLint** rules (run `npm run lint`)
- Use **functional components** with hooks
- Keep components **small and focused**
- Add **comments** for complex logic

### Naming Conventions

- **Components**: PascalCase (`UserProfile.tsx`)
- **Files**: kebab-case (`user-profile.tsx`)
- **Variables**: camelCase (`userData`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)

### Git Commit Messages

- Use **conventional commits** format
- Examples:
  - `feat: add job search functionality`
  - `fix: resolve login error on iOS`
  - `docs: update README with API endpoints`
  - `style: format code with prettier`

## 🐛 Known Issues

- Some TypeScript route type warnings (cosmetic, doesn't affect functionality)
- Mock data needs to be replaced with real API calls

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Built with ❤️ using React Native, Expo, and TypeScript**
