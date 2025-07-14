# 🚀 Deployment Guide

## Overview

This guide covers deployment options for the Akıllı Rota application, from development to production.

## Prerequisites

- Node.js 18+
- PostgreSQL database
- Google Maps API key
- Domain name (for production)

## Environment Variables

### Development (.env.local)
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/akilli_rota_dev"

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your_development_maps_api_key"

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXTAUTH_SECRET="your_development_secret"
NEXTAUTH_URL="http://localhost:3000"
```

### Production (.env.production)
```env
# Database (Railway/Vercel Postgres)
DATABASE_URL="postgresql://username:password@host:port/database"

# Google Maps (Production API Key)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your_production_maps_api_key"

# App Configuration
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
NEXTAUTH_SECRET="your_secure_production_secret"
NEXTAUTH_URL="https://yourdomain.com"
```

## Deployment Options

### 1. Vercel (Recommended)

#### Automatic Deployment
1. **Connect Repository**
   ```bash
   git push origin main
   # Auto-deploys to Vercel
   ```

2. **Manual Deployment**
   ```bash
   npm install -g vercel
   vercel --prod
   ```

3. **Environment Variables**
   - Add in Vercel dashboard
   - Or use Vercel CLI:
   ```bash
   vercel env add DATABASE_URL
   vercel env add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
   ```

#### Vercel Configuration
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/next"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/"
    }
  ]
}
```

### 2. Netlify

#### Build Settings
```toml
[build]
  publish = ".next"
  command = "npm run build"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### 3. Railway

#### Railway Deployment
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway link
railway up
```

#### Railway Configuration
```yaml
build:
  builder: nixpacks
services:
  - name: akilli-rota
    source: .
    variables:
      NODE_ENV: production
```

### 4. Docker

#### Dockerfile
```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

#### Docker Compose
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=${NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}
    depends_on:
      - postgres

  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: akilli_rota
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

## Database Setup

### Railway PostgreSQL
1. **Create Database**
   ```bash
   railway add postgresql
   railway variables
   # Copy DATABASE_URL
   ```

2. **Run Migrations**
   ```bash
   npx prisma db push
   npx prisma generate
   ```

### Vercel Postgres
1. **Add Integration**
   - Go to Vercel dashboard
   - Add Postgres integration
   - Copy connection string

2. **Setup Database**
   ```bash
   vercel env pull .env.local
   npx prisma db push
   ```

## Google Maps API Setup

### 1. Create API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Enable Maps JavaScript API, Places API, Directions API
3. Create API key with restrictions

### 2. API Restrictions
```javascript
// Allowed referrers for production
https://yourdomain.com/*
https://www.yourdomain.com/*

// Allowed APIs
- Maps JavaScript API
- Places API
- Directions API
- Geocoding API
```

## Build Optimization

### Next.js Configuration
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ['@heroicons/react'],
  },
  
  images: {
    formats: ['image/webp', 'image/avif'],
  },
  
  async headers() {
    return [
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
```

### Bundle Analysis
```bash
npm install --save-dev @next/bundle-analyzer

# Analyze bundle
ANALYZE=true npm run build
```

## Performance Monitoring

### Lighthouse CI
```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI
on: [push]
jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Audit URLs using Lighthouse CI
        uses: treosh/lighthouse-ci-action@v9
        with:
          configPath: './lighthouserc.json'
```

### Monitoring Setup
```javascript
// lib/monitoring.js
export function trackPerformance() {
  if (typeof window !== 'undefined') {
    // Track Core Web Vitals
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(console.log);
      getFID(console.log);
      getFCP(console.log);
      getLCP(console.log);
      getTTFB(console.log);
    });
  }
}
```

## Security Considerations

### Environment Variables
- Never commit sensitive variables
- Use different keys for development/production
- Rotate API keys regularly

### HTTPS Setup
- Always use HTTPS in production
- Configure security headers
- Use Content Security Policy

### Database Security
- Use connection pooling
- Enable SSL connections
- Regular backups

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] API keys configured with restrictions
- [ ] Bundle size optimized
- [ ] Lighthouse scores > 90

### Post-Deployment
- [ ] Health check endpoints working
- [ ] Database connectivity verified
- [ ] Google Maps integration tested
- [ ] PWA installation tested
- [ ] Mobile responsiveness verified
- [ ] Performance monitoring active

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   ```bash
   # Check connection string
   npx prisma db push --accept-data-loss
   ```

2. **Google Maps Not Loading**
   - Verify API key restrictions
   - Check billing account
   - Ensure APIs are enabled

3. **Build Failures**
   ```bash
   # Clear cache and rebuild
   rm -rf .next
   npm run build
   ```

4. **PWA Not Installing**
   - Check manifest.json
   - Verify service worker
   - Test on HTTPS

### Logs and Debugging
```bash
# Vercel logs
vercel logs

# Railway logs
railway logs

# Local debugging
npm run build && npm start
```

## Backup and Recovery

### Database Backups
```bash
# Export database
pg_dump $DATABASE_URL > backup.sql

# Import database
psql $DATABASE_URL < backup.sql
```

### Code Backups
- Use Git with multiple remotes
- Regular automated backups
- Version tagging for releases

---

This deployment guide ensures a smooth transition from development to production with optimal performance and security.