# Setup Guide

## Quick Start Guide

Follow these steps to get your Sydney Events Aggregator up and running.

### 1. Supabase Setup

#### Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in project details:
   - Project name: `sydney-events`
   - Database password: (generate a strong password)
   - Region: Choose closest to Sydney

#### Get Your API Keys
1. Go to Project Settings > API
2. Copy your project URL and anon key
3. Save these for the next step

### 2. Google OAuth Setup

#### Create Google OAuth Credentials
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth client ID"
5. Configure OAuth consent screen:
   - User Type: External
   - App name: Sydney Events Aggregator
   - Support email: your-email@example.com
6. Create OAuth client ID:
   - Application type: Web application
   - Authorized redirect URIs:
     - `http://localhost:5173/dashboard` (development)
     - `https://your-production-domain.com/dashboard` (production)
7. Copy Client ID and Client Secret

#### Configure in Supabase
1. Go to Supabase Dashboard > Authentication > Providers
2. Enable Google provider
3. Paste your Google Client ID and Client Secret
4. Save configuration

### 3. Environment Variables

Create a `.env` file in project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Database Setup

The database migrations have been automatically applied. To verify:

1. Go to Supabase Dashboard > Database > Tables
2. You should see:
   - `events` table
   - `email_captures` table
   - `imported_events` table

### 6. Deploy Edge Functions

The scraping edge function has been deployed. To verify:

1. Go to Supabase Dashboard > Edge Functions
2. You should see `scrape-events` function

### 7. Run the Application

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 8. Initial Data Load

1. Open `http://localhost:5173/login`
2. Sign in with Google
3. Click "Scrape Events" button
4. Wait for scraping to complete
5. View events in dashboard
6. Visit `http://localhost:5173` to see public site

## Testing the Full Flow

### Public Site Flow
1. Visit homepage: `http://localhost:5173`
2. Browse events
3. Click "GET TICKETS" on any event
4. Enter email and consent
5. Verify redirect to source URL

### Admin Dashboard Flow
1. Login at: `http://localhost:5173/login`
2. Access dashboard
3. Use filters to search events
4. Click event row to see preview
5. Click "Import" to import event
6. Check status changes to "imported"

## Troubleshooting

### Issue: Authentication not working
- Verify Google OAuth redirect URIs match exactly
- Check Supabase authentication settings
- Clear browser cookies and try again

### Issue: Events not loading
- Check browser console for errors
- Verify Supabase URL and key in .env
- Ensure database tables exist

### Issue: Scraping fails
- Check Edge Function logs in Supabase Dashboard
- Verify function is deployed correctly
- Check network connectivity

### Issue: Can't access dashboard
- Ensure you're logged in
- Check protected route configuration
- Verify auth state in browser console

## Production Deployment

### Frontend Deployment (Vercel)

1. Push code to GitHub
2. Import project in Vercel
3. Set environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Update Google OAuth redirect URI
5. Deploy

### Automatic Scraping (Cron)

Set up a cron job to run scraping daily:

```bash
# Add to crontab (runs daily at 2 AM)
0 2 * * * curl -X POST "https://your-project.supabase.co/functions/v1/scrape-events" -H "Authorization: Bearer YOUR_ANON_KEY"
```

Or use a service like:
- GitHub Actions
- Vercel Cron
- Supabase Cron (coming soon)

## Security Checklist

- [ ] Changed default Supabase passwords
- [ ] Enabled RLS on all tables
- [ ] Configured CORS properly
- [ ] Using environment variables for secrets
- [ ] Google OAuth properly configured
- [ ] HTTPS enabled in production
- [ ] Regular database backups enabled

## Next Steps

1. Customize event sources in scraping function
2. Add more cities (Melbourne, Brisbane)
3. Configure email service for notifications
4. Set up analytics tracking
5. Add custom domain
6. Enable monitoring and alerts

## Support

Need help? Check:
- README.md for general documentation
- Supabase docs: [https://supabase.com/docs](https://supabase.com/docs)
- Open an issue on GitHub

---

Happy event aggregating!
