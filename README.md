# Sydney Events Aggregator

A comprehensive event aggregation platform that automatically scrapes events from multiple sources, displays them on a beautiful public website, and provides an admin dashboard for event management with Google OAuth authentication.

## 📚 Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - Get started in 5 minutes
- **[SETUP.md](SETUP.md)** - Detailed setup guide
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - System architecture
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Production deployment
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Contribution guidelines
- **[DOCS_INDEX.md](DOCS_INDEX.md)** - Complete documentation index

## Features

### Public Event Listing
- **Clean, Modern UI**: Beautiful, responsive design showcasing Sydney events
- **Smart Search & Filtering**: Search by keywords, filter by category
- **Event Cards**: Rich event cards with images, dates, venues, and descriptions
- **Email Capture**: Get user emails with consent before redirecting to ticket pages
- **Real-time Updates**: Events automatically update as sources change

### Admin Dashboard
- **Google OAuth Authentication**: Secure login with Google accounts
- **Advanced Filtering**: Filter by city, status, category, date range, and keywords
- **Table View**: Comprehensive event table with all key information
- **Preview Panel**: Click any event to see full details in side panel
- **Event Import System**: Import events to platform with optional notes
- **Status Tracking**: Track events as new, updated, inactive, or imported
- **Manual Scraping**: Trigger event scraping on-demand

### Automatic Event Scraping
- **Multi-Source Scraping**: Aggregates events from multiple websites
- **Change Detection**: Automatically detects new, updated, and removed events
- **Status Management**: Tracks event lifecycle with smart status updates
- **Scheduled Updates**: Can be configured to run automatically via cron

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Vite** for build tooling

### Backend
- **Supabase** for database and authentication
- **PostgreSQL** with Row Level Security (RLS)
- **Edge Functions** for serverless event scraping
- **Google OAuth** for admin authentication

## Database Schema

### Events Table
Stores all scraped events with comprehensive information:
- Event details (title, description, date/time, venue)
- Source tracking (source name, URL, event ID)
- Status tracking (new, updated, inactive, imported)
- Timestamps (first scraped, last scraped)

### Email Captures Table
Stores user emails collected via GET TICKETS flow:
- Email address
- Consent checkbox status
- Associated event
- Capture timestamp

### Imported Events Table
Tracks which events admins have imported:
- Event reference
- Admin who imported (via auth.users)
- Import timestamp
- Optional notes

## Getting Started

### Prerequisites
- Node.js 18+ installed
- Supabase account
- Google OAuth credentials (for admin login)

### Installation

1. **Clone the repository**
   git clone <your-repo-url>
   cd sydney-events-aggregator

2. **Install dependencies**
  
   npm install

3. **Set up environment variables**

   Create a `.env` file in the root directory:
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

4. **Configure Google OAuth in Supabase**
   - Go to your Supabase project dashboard
   - Navigate to Authentication > Providers
   - Enable Google provider
   - Add your Google OAuth credentials
   - Set redirect URL to: `http://localhost:5173/dashboard`

5. **Run database migrations**

   The database schema is already applied via Supabase MCP tools during development.

6. **Start the development server**
   npm run dev

7. **Access the application**
   - Public site: `http://localhost:5173/`
   - Admin login: `http://localhost:5173/login`
   - Dashboard: `http://localhost:5173/dashboard` (requires authentication)

### Initial Data Setup

1. **Trigger initial scrape**
   - Log in to the admin dashboard
   - Click "Scrape Events" button
   - This will populate the database with sample events

2. **Configure automatic scraping** (Optional)

   Set up a cron job or scheduled task to regularly call the scrape endpoint:
   curl -X POST \
     "https://your-project.supabase.co/functions/v1/scrape-events" \
     -H "Authorization: Bearer YOUR_SUPABASE_ANON_KEY" \
     -H "Content-Type: application/json"

## Project Structure

sydney-events-aggregator/
├── src/
│   ├── components/
│   │   ├── Dashboard/
│   │   │   ├── DashboardFilters.tsx    # Filter controls
│   │   │   ├── EventsTable.tsx         # Events table view
│   │   │   └── EventPreview.tsx        # Event detail panel
│   │   ├── EmailCaptureModal.tsx       # Email capture form
│   │   ├── EventCard.tsx               # Public event card
│   │   ├── LoginPage.tsx               # Google OAuth login
│   │   ├── ProtectedRoute.tsx          # Auth route wrapper
│   │   └── Router.tsx                  # Simple client-side router
│   ├── contexts/
│   │   └── AuthContext.tsx             # Authentication context
│   ├── lib/
│   │   └── supabase.ts                 # Supabase client & types
│   ├── pages/
│   │   ├── DashboardPage.tsx           # Admin dashboard
│   │   └── EventsPage.tsx              # Public events listing
│   ├── App.tsx                         # Main app component
│   ├── main.tsx                        # App entry point
│   └── index.css                       # Global styles
├── supabase/
│   └── functions/
│       └── scrape-events/              # Event scraping function
│           └── index.ts
├── .env.example                        # Environment variables template
├── package.json
├── README.md
└── vite.config.ts

## Event Scraping System

### How It Works

1. **Scraping Function**: Edge function fetches events from multiple sources
2. **Change Detection**: Compares scraped data with existing database records
3. **Status Updates**:
   - **New**: Event discovered for first time
   - **Updated**: Event details changed since last scrape
   - **Inactive**: Event no longer available at source (removed or past cutoff)
   - **Imported**: Event imported by admin to platform

4. **Database Sync**: Updates database with latest information

### Adding New Event Sources

To add a new event source, edit `supabase/functions/scrape-events/index.ts`:

async function scrapeNewSource(): Promise<ScrapedEvent[]> {
  // Implement scraping logic
  // Return array of events in standard format
}

// Add to main scraping function
const newSourceEvents = await scrapeNewSource();
const allEvents = [...existingEvents, ...newSourceEvents];

## Security

### Row Level Security (RLS)

All database tables have RLS enabled:

- **Events**: Public can view active events, authenticated users can manage all
- **Email Captures**: Public can insert, only authenticated users can view
- **Imported Events**: Only authenticated users can view and manage

### Authentication

- Google OAuth for admin access
- JWT-based session management via Supabase Auth
- Protected routes require authentication

### Data Privacy

- Email addresses stored securely with explicit consent tracking
- No personal data exposed to public API
- CORS properly configured for Edge Functions

## Deployment

### Frontend (Vercel/Netlify)

1. Build the application:
   npm run build

2. Deploy the `dist` folder to your hosting provider

3. Set environment variables in hosting dashboard

### Edge Functions

Edge functions are automatically deployed via Supabase CLI or MCP tools.

### Database

Database runs on Supabase cloud - no additional deployment needed.

## API Documentation

### Scrape Events Endpoint

**Endpoint**: `POST /functions/v1/scrape-events`

**Description**: Triggers event scraping from all configured sources

**Response**:
{
  "success": true,
  "stats": {
    "new": 5,
    "updated": 3,
    "inactive": 2,
    "total": 10
  },
  "timestamp": "2026-02-03T10:30:00Z"
}

## Future Enhancements

- [ ] Add more event sources (Eventbrite API, Meetup, etc.)
- [ ] Email notifications for new events matching user preferences
- [ ] Event recommendations based on user behavior
- [ ] Calendar export (iCal format)
- [ ] Social sharing features
- [ ] Multi-city support (Melbourne, Brisbane, etc.)
- [ ] Advanced analytics dashboard
- [ ] Bulk import/export functionality
- [ ] Event moderation and approval workflow

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or contributions, please open an issue on GitHub.
