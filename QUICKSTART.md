# Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Supabase account (free tier works)
- Google account (for OAuth)

## Step-by-Step Setup

### 1. Get Supabase Credentials (2 minutes)

1. Go to [supabase.com](https://supabase.com) and create account
2. Create new project
3. Go to Settings > API
4. Copy:
   - Project URL
   - Anon public key

### 2. Setup Google OAuth (3 minutes)

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add redirect URI: `http://localhost:5173/dashboard`
6. Copy Client ID and Secret

### 3. Configure Supabase Auth (1 minute)

1. In Supabase Dashboard: Authentication > Providers
2. Enable Google
3. Paste Client ID and Secret
4. Save

### 4. Install and Run (1 minute)

# Clone repository
git clone <your-repo-url>
cd sydney-events-aggregator

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your credentials
# VITE_SUPABASE_URL=your-url
# VITE_SUPABASE_ANON_KEY=your-key

# Start development server
npm run dev

### 5. Load Initial Data (30 seconds)

1. Open `http://localhost:5173/login`
2. Sign in with Google
3. Click "Scrape Events" button
4. Wait for completion

### 6. Explore

- **Public site**: `http://localhost:5173`
- **Admin dashboard**: `http://localhost:5173/dashboard`

## Next Steps

- Read [README.md](README.md) for full documentation
- Check [SETUP.md](SETUP.md) for detailed setup
- See [ARCHITECTURE.md](ARCHITECTURE.md) to understand system design
- Review [DEPLOYMENT.md](DEPLOYMENT.md) when ready to deploy

## Common Issues

### "Missing environment variables"
→ Make sure `.env` file exists with correct values

### "Authentication failed"
→ Check Google OAuth redirect URI matches exactly

### "No events showing"
→ Click "Scrape Events" in dashboard first

### "Build fails"
→ Run `npm install` again and check Node version

## Get Help

- Check existing documentation
- Open issue on GitHub
- Review Supabase and Vercel docs
