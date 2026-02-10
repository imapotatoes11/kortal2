# Kortal2

**Kortal2** is a modern web application built with **Next.js 15** (App Router) and **Supabase**. It showcases a clean, component‑driven UI powered by **Tailwind CSS** and **shadcn/ui**, with a focus on protected routes, event scheduling, and a todo system.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Overview](#folder-overview)
- [Setup Locally](#setup-locally)
- [Running the Development Server](#running-the-development-server)
- [Available Scripts](#available-scripts)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **Protected routes** – server‑side authentication using Supabase cookies.
- **Todo management** – create, edit, and delete todos with real‑time UI.
- **Schedule exceptions** – custom scheduling components for calendar‑like functionality.
- **Announcements** – display and refresh announcements cards.
- **Theme switcher** – light/dark mode toggle with minimal UI.
- **Responsive design** – built with Tailwind’s utility‑first approach.
- **Component library** – reusable UI components (buttons, modals, headers, footers, etc.).
- **Utility hooks** – swipe, pull‑to‑refresh, keyboard shortcuts, etc.

---

## Tech Stack

| Category        | Technology                             |
| --------------- | -------------------------------------- |
| Framework       | **Next.js 15** (App Router)            |
| Authentication  | **Supabase Auth** (SSR cookies)        |
| UI Library      | **shadcn/ui**, custom React components |
| Styling         | **Tailwind CSS**                       |
| Language        | **TypeScript**                         |
| Package Manager | **pnpm**                               |
| Deployment      | Vercel (optional)                      |

---

## Folder Overview

```
├─ app/                     # Next.js pages, layouts, and server actions
│   ├─ protected/           # Auth‑protected routes (todo, announcements, etc.)
│   └─ layout.tsx          # Root layout with providers
├─ components/              # Reusable UI components
│   ├─ protected/           # Components used in protected pages
│   ├─ kui/                 # Minimal UI utilities (dot grid, line draw, etc.)
│   └─ theme-switcher.tsx  # Light/Dark mode toggle
├─ hooks/                   # Custom React hooks
├─ lib/                     # Business logic (todo, utils, etc.)
├─ utils/                  # Supabase client/middleware helpers
├─ public/                  # Static assets (icons, images)
└─ .env.example            # Example environment configuration
```

---

## Setup Locally

1. **Create a Supabase project** – sign up at the Supabase dashboard and obtain the project URL and anon key.
2. **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/kortal2.git
    cd kortal2
    ```
3. **Install dependencies**
    ```bash
    pnpm install
    ```
4. **Configure environment variables**
    ```bash
    cp .env.example .env.local
    # Edit .env.local and fill in the values:
    # NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
    # NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
    ```
5. **Run the development server** (see next section).

---

## Running the Development Server

```bash
pnpm dev
```

The app will be available at `http://localhost:3000`. Auth‑protected routes will redirect to Supabase's login flow if you are not signed in.

---

## Available Scripts

| Script   | Description                           |
| -------- | ------------------------------------- |
| `dev`    | Starts Next.js in development mode    |
| `build`  | Creates an optimized production build |
| `start`  | Runs the production build locally     |
| `lint`   | Runs ESLint across the codebase       |
| `format` | Formats files with Prettier           |

---

## Environment Variables

| Variable                                             | Description                                       |
| ---------------------------------------------------- | ------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`                           | Supabase project URL                              |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`                      | Supabase public anon key                          |
| `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` _(optional)_ | Service role key for server‑side privileged calls |
| `NEXT_PUBLIC_ANALYTICS_ID` _(optional)_              | Analytics provider ID                             |

Make sure to mirror the keys from your Supabase project's **API** settings.

---

## Deployment

The project can be deployed to **Vercel** with a single click. Vercel will automatically detect the Next.js framework and set up the build pipeline.

1. Click the **Deploy with Vercel** button below (or use the Vercel CLI).
2. Connect your GitHub repository.
3. Add the required environment variables in the Vercel dashboard.

```
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyourusername%2Fkortal2)
```

---

## Contributing

Contributions are not welcome! Please do not follow these steps:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/awesome-feature`).
3. Commit your changes with clear messages.
4. Open a pull request describing the changes.

Please ensure all linting and formatting passes:

```bash
pnpm lint && pnpm format
```

---

## License

Distributed under the MIT License. See `LICENSE` for more information.
