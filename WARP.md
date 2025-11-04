# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a React application built with Vite, TypeScript, and shadcn/ui components. The project appears to be a beauty/salon booking website with multiple pages for services, booking, dashboard, and contact functionality.

**Tech Stack:**
- Vite (development server and build tool)
- TypeScript
- React 18
- shadcn/ui component library
- Tailwind CSS for styling
- React Router for navigation
- TanStack Query for data fetching
- Zod for form validation
- React Hook Form for form handling

## Development Commands

### Essential Commands
```bash
# Install dependencies
npm install

# Start development server (runs on http://[::]:8080)
npm run dev

# Build for production
npm run build

# Build for development mode
npm run build:dev

# Preview production build
npm run preview

# Run linting
npm run lint
```

### Running the Development Server
The Vite dev server is configured to run on port 8080 and bind to all interfaces (`::`) for network access.

## Code Architecture

### Directory Structure
```
src/
├── components/
│   ├── ui/           # shadcn/ui components (auto-generated)
│   └── Header.tsx    # Main navigation component
├── pages/            # Route components
│   ├── Home.tsx
│   ├── Services.tsx
│   ├── BookingPage.tsx
│   ├── Dashboard.tsx
│   ├── Contact.tsx
│   └── NotFound.tsx
├── lib/              # Utility functions
├── hooks/            # Custom React hooks
└── assets/           # Static assets
```

### Key Architectural Patterns

**Routing System:**
- Uses React Router with BrowserRouter
- All routes defined in `App.tsx`
- Catch-all route (`*`) must be placed last
- Current routes: `/`, `/services`, `/book`, `/dashboard`, `/contact`

**Component Architecture:**
- shadcn/ui components in `src/components/ui/`
- Custom components in `src/components/`
- Page components in `src/pages/`
- Path aliasing configured: `@/*` maps to `src/*`

**State Management:**
- TanStack Query for server state
- React Hook Form for form state
- Global providers wrapped in App.tsx (QueryClient, TooltipProvider, Toaster)

**Styling System:**
- Tailwind CSS with custom configuration
- CSS variables for theming (supports dark mode)
- Multiple font families configured (Inter, Playfair Display, Dancing Script, etc.)
- shadcn/ui design tokens and components

### Important Configuration Files

**components.json:**
- shadcn/ui configuration
- Defines component aliases and paths
- Uses slate as base color, CSS variables enabled

**tsconfig.json:**
- Path mapping configured for `@/*` imports
- Relaxed TypeScript rules (allows implicit any, unused parameters)
- References to separate app and node configs

**tailwind.config.ts:**
- Extended theme with custom fonts and colors
- Sidebar-specific color tokens
- Animation keyframes for accordion components

## Development Guidelines

### Adding New Routes
1. Create page component in `src/pages/`
2. Add route to `App.tsx` BEFORE the catch-all (`*`) route
3. Update navigation in `Header.tsx` if needed

### Working with shadcn/ui
- Components are auto-generated in `src/components/ui/`
- Use the shadcn CLI to add new components: `npx shadcn@latest add [component]`
- Customize through the `components.json` config
- Import using the configured aliases (e.g., `@/components/ui/button`)

### Form Handling
- Use React Hook Form with Zod validation
- Import resolvers from `@hookform/resolvers/zod`
- Follow established patterns in existing booking/contact forms

### Styling Approach
- Utility-first with Tailwind CSS
- Use design tokens from shadcn/ui theme
- Leverage custom font families defined in config
- CSS variables for consistent theming

### Package Management
- Uses npm (package-lock.json present)
- bun.lockb file suggests Bun was also used previously
- Prefer npm for consistency with existing setup