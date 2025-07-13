# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Akilli Rota** (Smart Route) is a B2B furniture material sales route optimization application designed for Ankara's Siteler region. The goal is to reduce operational costs by optimizing delivery and payment collection routes.

## Tech Stack

- **Next.js 15.3.5** with App Router architecture
- **React 19.0.0** with TypeScript 5.x
- **Tailwind CSS 4.x** for styling
- **Turbopack** for fast development builds

## Development Commands

```bash
# Development server with Turbopack
npm run dev

# Production build
npm run build

# Start production server
npm run start

# Lint code
npm run lint
```

## Code Architecture

### App Router Structure
- Uses Next.js App Router pattern with `src/app/` directory
- TypeScript configuration with path aliases (`@/*` maps to `src/*`)
- Component-based architecture with modern React patterns

### Key Directories
- `src/app/` - App Router pages and layouts
- `src/components/` - Reusable UI components
- `public/` - Static assets
- `docs/` - Project documentation including detailed PRD

### Styling
- Tailwind CSS 4.x with custom configuration
- CSS custom properties for theming
- Dark mode support configured

## Business Context

The application serves B2B furniture businesses in Ankara's Siteler region with:
- Customer management (CRUD operations)
- Route optimization using Google Maps API
- Real-time navigation and tracking
- Analytics and reporting features

Refer to `docs/prd.md` for detailed product requirements and feature specifications.

## Development Notes

- Fresh Next.js project ready for feature development
- All modern tooling configured (ESLint, PostCSS, TypeScript)
- Uses React 19 concurrent features and modern patterns
- Turbopack enabled for faster development builds