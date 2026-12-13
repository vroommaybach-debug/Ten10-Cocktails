# Ten10 Cocktails

Brand-led web storefront, WhatsApp commerce engine, and event bar booking platform for **Ten10 Cocktails** (Lagos, Nigeria).

**Brand Promise:** A perfect 10 at every event.  
**Footer Tagline:** Imagined By Junestudios

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4
- **Motion:** GSAP (`@gsap/react`), Motion (`motion/react`), Lenis smooth scroll
- **State:** Zustand (persisted cart)
- **Backend & Storage:** Firebase (Auth, Cloud Firestore, Storage)
- **Messaging:** WhatsApp deep links (`https://wa.me/2348038408776`)
- **Analytics & Hosting:** Vercel Analytics, Speed Insights, GitHub -> Vercel auto-deploy

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env.local` and fill in your Firebase and site values:

   ```bash
   cp .env.example .env.local
   ```

   Ensure every variable listed in `.env.example` (except local-only overrides) is also registered in your **Vercel Project Settings -> Environment Variables** for both **Production** and **Preview** environments so GitHub-to-Vercel deployments never disconnect from local configuration.

3. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

4. **Build and lint:**

   ```bash
   npm run lint
   npm run build
   ```

## Brand Assets

- `/public/brand/logo.png`: Background-removed Ten10 Cocktails emblem.
- `/app/icon.png`, `/app/apple-icon.png`, `/public/favicon.ico`: Generated from the brand emblem.
