# MediQueue — Tutor Discovery & Session Booking Platform

**MediQueue** is a full-stack online learning marketplace where students discover experienced tutors by subject, language, pricing, and availability, and book personalized 1-on-1 sessions while tutors manage their own profiles and schedules.

![MediQueue Live Preview](./mediqueue-preview.png)

## 🔗 Live & Relevant Links

- **Live Website:** https://mediqora.vercel.app
- **Frontend Repository:** https://github.com/shahriarnayem/a-09-client
- **Backend Repository:** https://github.com/shahriarnayem/a-09-server
- **Live Backend API:** https://mediqora-api.vercel.app

## 🛠️ Main Technologies Used

- **Frontend:** React 19, Vite 8, React Router 8
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, Swiper
- **Authentication:** Firebase Authentication (Email/Password & Google Sign-In)
- **HTTP & Feedback:** Axios, SweetAlert2, React Hot Toast
- **Backend (`a-09-server`):** Node.js, Express 5, MongoDB, JWT (`jsonwebtoken`)
- **Deployment:** Vercel

## ✨ Main Features

- **Interactive Home & Hero Carousel:** Responsive landing page featuring a 3-slide Swiper carousel, 3-step onboarding guide, and featured tutors.
- **Tutor Search, Sort & Filter:** Browse `/tutors` with search by name/subject, sorting, and filtering options plus detailed tutor profiles (`/tutor/:id`).
- **Authentication & Protected Routes:** Email/password and Google authentication via Firebase with persistent sessions and private route guards.
- **1-on-1 Session Booking:** Book tutor sessions with instant confirmation alerts, automatic slot updates, and duplicate-booking prevention enforced with `a-09-server`.
- **Tutor & Booking Management:** Dedicated protected pages for `Add Tutor`, `My Tutors` (create/update/delete listings), and `My Booked Sessions`.
- **Theme Switching & Responsive Design:** Built-in light/dark theme toggle and mobile-friendly navigation.

## 📦 Dependencies Used

**Runtime Dependencies (`package.json`):**
- `react` (`^19.2.8`) & `react-dom` (`^19.2.8`) — Component UI architecture
- `react-router` (`^8.3.0`) — Client-side routing, nested layouts, and protected routes
- `axios` (`^1.19.0`) — API communication and request configuration
- `firebase` (`^12.17.1`) — Email/password and Google OAuth authentication
- `tailwindcss` (`^4.3.3`) & `@tailwindcss/vite` (`^4.3.3`) — Utility-first responsive styling
- `swiper` (`^14.1.0`) — Hero carousel slider
- `lucide-react` (`^1.32.0`) — Clean UI icons
- `sweetalert2` (`^11.26.25`) — Booking and delete confirmation modals
- `react-hot-toast` (`^2.6.0`) — Non-blocking status notifications

**Dev Dependencies:**
- `vite` (`^8.2.0`), `@vitejs/plugin-react` (`^6.0.1`), `eslint` (`^9.39.4`)

## 🤔 Why These Technologies Were Used

- **React 19 + Vite 8:** Provides near-instant hot module replacement during development and a fast, lightweight client bundle for interactive search, filtering, and booking states.
- **React Router 8:** Simplifies separating public catalog pages from authenticated tutor/student dashboards using layout and private-route wrappers.
- **Axios + Express/MongoDB Backend (`a-09-server`):** Centralizes token attachment and API error handling on the client while letting the backend enforce JWT verification, slot counts, and booking uniqueness.
- **Tailwind CSS v4 + SweetAlert2 + Swiper:** Speeds up responsive UI development while giving critical actions (like bookings and deletions) clear confirmation dialogs.

## 🧩 Challenges Faced & Problems Solved

- **Preventing Duplicate Bookings & Stale Slot Counts:** Coordinated booking requests with backend duplicate-booking validation and automatic available-slot decrements in `a-09-server` so users cannot double-book the same session.
- **Auth Persistence Across Protected Routes:** Handled Firebase auth initialization states in custom providers and hooks so refreshing protected pages (`/my-tutors`, `/my-booked-sessions`) does not prematurely redirect signed-in users.
- **Cohesive Theme & Filter State:** Managed dynamic tutor search/sort query parameters alongside a persistent light/dark theme toggle across routes.

## 💻 How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/shahriarnayem/a-09-client.git
   cd a-09-client
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and provide your Firebase config and `a-09-server` API URL:
   ```bash
   cp .env.example .env.local
   ```
4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open the local Vite URL printed in your terminal (typically `http://localhost:5173`).
5. **Production build / lint:**
   ```bash
   npm run build
   npm run lint
   ```
