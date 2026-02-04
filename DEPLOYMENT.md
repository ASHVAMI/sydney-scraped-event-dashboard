# Deployment Guide

Complete guide for deploying Sydney Events Aggregator to production.

## Pre-Deployment Checklist

- [ ] Database migrations completed
- [ ] Environment variables configured
- [ ] Google OAuth credentials set up
- [ ] Edge functions deployed
- [ ] Application builds successfully
- [ ] All features tested locally
- [ ] README and documentation updated

## Deployment Options

### Option 1: Vercel (Recommended)

Vercel provides seamless deployment with automatic builds and previews.

#### Step 1: Prepare Your Repository

git add .
git commit -m "Prepare for deployment"
git push origin main

#### Step 2: Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up or log in
3. Click "Add New Project"
4. Import your GitHub repository
5. Configure project:
   - Framework Preset: Vite
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `dist`

#### Step 3: Set Environment Variables

In Vercel project settings, add:

VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

#### Step 4: Deploy

1. Click "Deploy"
2. Wait for build to complete
3. Get your deployment URL

#### Step 5: Update Google OAuth

1. Go to Google Cloud Console
2. Add Vercel URL to authorized redirect URIs:
   - `https://your-app.vercel.app/dashboard`
3. Update in Supabase authentication settings

#### Custom Domain (Optional)

1. In Vercel, go to Settings > Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Update Google OAuth redirect URIs

### Option 2: Netlify

Alternative platform with similar features.

#### Deploy to Netlify

1. Push code to GitHub
2. Go to [netlify.com](https://netlify.com)
3. Click "Add new site" > "Import an existing project"
4. Connect to GitHub
5. Configure build:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Add environment variables
7. Deploy

### Option 3: Self-Hosted (Docker)

For those who prefer self-hosting.

#### Create Dockerfile

FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

#### Create nginx.conf

server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass https://your-project.supabase.co;
    }
}

#### Build and Run

docker build -t sydney-events .
docker run -p 80:80 sydney-events

## Supabase Configuration

### Production Settings

1. **Database**
   - Enable connection pooling
   - Set up backups
   - Configure performance settings

2. **Authentication**
   - Add production URLs to allowed redirect URLs
   - Configure email templates
   - Set session timeout

3. **Edge Functions**
   - Functions are already deployed
   - Verify they're running in production

4. **API Settings**
   - Configure rate limiting
   - Set CORS origins
   - Enable logs

### Verify Supabase Setup

# Test database connection
curl "https://your-project.supabase.co/rest/v1/events?select=*" \
  -H "apikey: YOUR_ANON_KEY"

# Test edge function
curl -X POST "https://your-project.supabase.co/functions/v1/scrape-events" \
  -H "Authorization: Bearer YOUR_ANON_KEY"

## Domain Configuration

### DNS Setup

Point your domain to hosting provider:

**For Vercel:**
A Record: 76.76.21.21
CNAME: cname.vercel-dns.com

**For Netlify:**
A Record: 75.2.60.5
CNAME: your-site.netlify.app

### SSL Certificate

Most platforms auto-provision SSL. If self-hosting:

# Using Let's Encrypt
certbot --nginx -d yourdomain.com

## Automated Scraping Setup

### Option 1: GitHub Actions

Create `.github/workflows/scrape.yml`:

name: Scrape Events
on:
  schedule:
    - cron: '0 2 * * *'  # Daily at 2 AM
  workflow_dispatch:  # Manual trigger

jobs:
  scrape:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Scraping
        run: |
          curl -X POST "${{ secrets.SUPABASE_URL }}/functions/v1/scrape-events" \
            -H "Authorization: Bearer ${{ secrets.SUPABASE_ANON_KEY }}"

Add secrets in GitHub repository settings.

### Option 2: Vercel Cron

Create `vercel.json`:

{
  "crons": [{
    "path": "/api/scrape",
    "schedule": "0 2 * * *"
  }]
}

### Option 3: External Cron Service

Use services like:
- Cron-job.org
- EasyCron
- AWS EventBridge

Configure to call scraping endpoint daily.

## Monitoring Setup

### Uptime Monitoring

Use services like:
- UptimeRobot (free)
- Pingdom
- StatusCake

Monitor these endpoints:
- `https://your-domain.com` (homepage)
- `https://your-domain.com/api/health` (if created)

### Error Tracking

#### Setup Sentry (Optional)

npm install @sentry/react

// src/main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: "production",
});

### Analytics

#### Google Analytics

Add to `index.html`:

<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>

## Performance Optimization

### Frontend Optimization

1. **Image Optimization**
   npm install vite-plugin-imagemin

2. **Code Splitting**
   - Already handled by Vite
   - Use dynamic imports for large components

3. **Compression**
   - Enable gzip/brotli on server
   - Vercel/Netlify do this automatically

### Database Optimization

1. **Indexes**
   - Already created in migrations
   - Monitor slow queries in Supabase

2. **Connection Pooling**
   - Enable in Supabase settings
   - Recommended for high traffic

3. **Query Optimization**
   - Use `select` to limit fields
   - Add pagination for large datasets

## Security Hardening

### Production Checklist

- [ ] HTTPS enforced
- [ ] Environment variables secured
- [ ] RLS policies tested
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] SQL injection prevented
- [ ] XSS protection enabled
- [ ] CSP headers configured

### Content Security Policy

Add to hosting configuration:


Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:

### Rate Limiting

Configure in Supabase or use Cloudflare:
- API: 100 requests/minute
- Auth: 10 requests/minute

## Backup Strategy

### Database Backups

1. Enable automatic backups in Supabase
2. Recommended: Daily backups
3. Retention: 30 days minimum

### Manual Backup

# Export database
pg_dump -h db.your-project.supabase.co -U postgres -d postgres > backup.sql

# Import if needed
psql -h db.your-project.supabase.co -U postgres -d postgres < backup.sql

## Rollback Procedures

### Frontend Rollback

**Vercel:**
1. Go to Deployments
2. Find previous working deployment
3. Click "Promote to Production"

**Manual:**
git revert HEAD
git push origin main

### Database Rollback

If migration fails:
1. Connect to Supabase SQL editor
2. Run rollback script
3. Restore from backup if necessary

## Testing in Production

### Smoke Tests

# Check homepage
curl -I https://your-domain.com

# Check API
curl "https://your-domain.com/api/events" \
  -H "apikey: YOUR_KEY"

# Check authentication
# Manual test: Log in through UI

### Load Testing (Optional)

# Using Apache Bench
ab -n 1000 -c 10 https://your-domain.com/

# Using k6
k6 run load-test.js

## Post-Deployment

### Immediate Actions

1. Verify all pages load
2. Test authentication flow
3. Trigger manual scrape
4. Check email capture works
5. Test admin dashboard
6. Monitor error logs

### First Week

1. Monitor uptime
2. Check scraping success rate
3. Review user feedback
4. Fix any issues
5. Optimize performance

### Ongoing

1. Weekly: Review metrics
2. Monthly: Security updates
3. Quarterly: Feature review
4. Yearly: Architecture review

## Troubleshooting

### Common Issues

**Build Fails:**
- Check Node version
- Verify environment variables
- Clear npm cache

**Database Connection Error:**
- Verify Supabase URL
- Check API key
- Test connection manually

**Authentication Not Working:**
- Verify Google OAuth setup
- Check redirect URIs
- Clear browser cookies

**Scraping Fails:**
- Check Edge Function logs
- Verify external API access
- Test manually in Supabase

## Support

For deployment issues:
1. Check Vercel/Netlify logs
2. Review Supabase logs
3. Consult platform documentation
4. Open GitHub issue

Congratulations on deploying Sydney Events Aggregator! 🎉
