# Architecture Documentation

## System Overview

Sydney Events Aggregator is a full-stack event aggregation platform built with modern web technologies. The system automatically scrapes events from multiple sources, stores them in a database, and presents them through both a public website and an authenticated admin dashboard.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  ┌────────────────┐  ┌──────────────┐  ┌─────────────────┐ │
│  │  Public Site   │  │ Admin Login  │  │ Admin Dashboard │ │
│  │  (EventsPage)  │  │ (LoginPage)  │  │ (DashboardPage) │ │
│  └────────────────┘  └──────────────┘  └─────────────────┘ │
│         │                    │                    │          │
│         └────────────────────┴────────────────────┘          │
│                              │                                │
│                    ┌─────────▼─────────┐                     │
│                    │  Supabase Client  │                     │
│                    └─────────┬─────────┘                     │
└──────────────────────────────┼───────────────────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │   Supabase Backend  │
                    │                     │
                    │  ┌───────────────┐  │
                    │  │  PostgreSQL   │  │
                    │  │   Database    │  │
                    │  └───────────────┘  │
                    │                     │
                    │  ┌───────────────┐  │
                    │  │  Auth System  │  │
                    │  │ (Google OAuth)│  │
                    │  └───────────────┘  │
                    │                     │
                    │  ┌───────────────┐  │
                    │  │ Edge Function │  │
                    │  │ (scrape-events│  │
                    │  └───────────────┘  │
                    └─────────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │  External Sources   │
                    │                     │
                    │  • Eventbrite       │
                    │  • Custom APIs      │
                    │  • Other sites      │
                    └─────────────────────┘
```

## Technology Stack

### Frontend
- **React 18**: UI library with hooks for state management
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

### Backend
- **Supabase**: Backend-as-a-Service platform
  - PostgreSQL database
  - Authentication (Google OAuth)
  - Row Level Security (RLS)
  - Edge Functions (Deno runtime)
  - Real-time subscriptions (optional)

## Component Architecture

### Public Site Components

```
src/pages/EventsPage.tsx
├── EventCard.tsx (multiple)
│   └── Displays individual event
├── EmailCaptureModal.tsx
│   └── Collects email before redirect
└── Header & Footer
    └── Navigation elements
```

**Flow**:
1. User visits homepage
2. Events loaded from Supabase
3. User searches/filters events
4. User clicks "GET TICKETS"
5. Email capture modal shown
6. Email saved to database
7. User redirected to source URL

### Admin Dashboard Components

```
src/pages/DashboardPage.tsx
├── DashboardFilters.tsx
│   └── Search, filter controls
├── EventsTable.tsx
│   └── Table view of all events
└── EventPreview.tsx
    └── Detail panel for selected event
```

**Flow**:
1. Admin logs in via Google OAuth
2. Dashboard loads all events
3. Admin applies filters
4. Admin selects event to view details
5. Admin imports event to platform
6. Event status updated in database

## Database Schema

### Tables

#### events
Primary storage for all scraped events.

```sql
CREATE TABLE events (
  id uuid PRIMARY KEY,
  title text NOT NULL,
  date_time timestamptz NOT NULL,
  venue_name text,
  venue_address text,
  city text DEFAULT 'Sydney',
  description text,
  category text,
  image_url text,
  source_name text NOT NULL,
  source_url text NOT NULL,
  source_event_id text,
  status text DEFAULT 'new', -- new|updated|inactive|imported
  last_scraped_at timestamptz,
  first_scraped_at timestamptz,
  created_at timestamptz,
  UNIQUE(source_url, source_name)
);
```

**Indexes**:
- `date_time` - For chronological queries
- `city` - For city filtering
- `status` - For status filtering
- `source_name` - For source tracking

#### email_captures
Stores emails collected from public site.

```sql
CREATE TABLE email_captures (
  id uuid PRIMARY KEY,
  email text NOT NULL,
  consent boolean DEFAULT false,
  event_id uuid REFERENCES events(id),
  captured_at timestamptz DEFAULT now(),
  ip_address text
);
```

#### imported_events
Tracks admin imports with metadata.

```sql
CREATE TABLE imported_events (
  id uuid PRIMARY KEY,
  event_id uuid REFERENCES events(id),
  imported_by uuid REFERENCES auth.users(id),
  imported_at timestamptz DEFAULT now(),
  import_notes text,
  UNIQUE(event_id)
);
```

### Row Level Security

All tables use RLS for security:

**events**:
- Public: Read access to non-inactive events
- Authenticated: Full CRUD access

**email_captures**:
- Public: Insert only (for form submission)
- Authenticated: Read access (for admin review)

**imported_events**:
- Authenticated only: Full CRUD access

## Data Flow

### Event Scraping Flow

```
1. Cron/Manual Trigger
   ↓
2. Edge Function Executes
   ↓
3. Fetch from Multiple Sources
   ↓
4. Transform to Standard Format
   ↓
5. Compare with Database
   ├─ New Event → Insert as "new"
   ├─ Changed Event → Update as "updated"
   └─ Missing Event → Mark as "inactive"
   ↓
6. Return Statistics
```

### Authentication Flow

```
1. User clicks "Sign in with Google"
   ↓
2. Redirect to Google OAuth
   ↓
3. User approves
   ↓
4. Callback to Supabase
   ↓
5. JWT token generated
   ↓
6. Redirect to /dashboard
   ↓
7. Protected route validates token
   ↓
8. Dashboard rendered
```

## Security Architecture

### Authentication
- Google OAuth 2.0 via Supabase Auth
- JWT tokens for session management
- Secure HTTP-only cookies
- Automatic token refresh

### Authorization
- Row Level Security (RLS) on all tables
- Policy-based access control
- No direct database access from client
- Service role key for Edge Functions only

### Data Protection
- HTTPS enforced in production
- Environment variables for secrets
- CORS properly configured
- SQL injection prevention via parameterized queries

## Scalability Considerations

### Current Architecture
- Suitable for: 1,000-10,000 events
- Expected load: 100-1,000 users/day
- Database: PostgreSQL (auto-scaling)
- Hosting: Serverless (Vercel + Supabase)

### Scaling Strategies

**Horizontal Scaling**:
- Add more event sources easily
- Multiple scraping workers
- CDN for static assets

**Vertical Scaling**:
- Database read replicas
- Caching layer (Redis)
- Search optimization (full-text)

**Performance Optimization**:
- Lazy loading images
- Pagination for large result sets
- Database query optimization
- Edge caching

## Deployment Architecture

### Development
```
Local Machine
├── Vite Dev Server (localhost:5173)
├── Supabase Project (cloud)
└── Edge Functions (cloud)
```

### Production
```
Vercel (Frontend)
├── Static assets on CDN
├── Serverless functions
└── Environment variables

Supabase (Backend)
├── Production database
├── Edge Functions
└── Authentication
```

## API Design

### REST Endpoints

**Public Endpoints**:
- `GET /api/events` - List public events (via Supabase client)
- `POST /api/email-captures` - Capture email

**Authenticated Endpoints**:
- `GET /api/events/all` - List all events (including inactive)
- `POST /api/imported-events` - Import event
- `POST /functions/v1/scrape-events` - Trigger scraping

### Real-time Subscriptions (Optional)

```typescript
supabase
  .channel('events')
  .on('postgres_changes',
    { event: 'INSERT', schema: 'public', table: 'events' },
    (payload) => console.log('New event:', payload)
  )
  .subscribe();
```

## Error Handling

### Frontend
- Try-catch blocks for API calls
- User-friendly error messages
- Loading states for async operations
- Fallback UI for errors

### Backend
- Edge Function error logging
- Database constraint validation
- RLS policy enforcement
- Transaction rollback on failure

## Monitoring & Logging

### Recommended Tools
- **Supabase Dashboard**: Database metrics
- **Vercel Analytics**: Frontend performance
- **Sentry**: Error tracking (optional)
- **LogTail**: Log aggregation (optional)

### Key Metrics
- Event scrape success rate
- API response times
- User authentication success
- Email capture conversion rate

## Future Improvements

### Short Term
- Add more event sources
- Implement pagination
- Add event search by date
- Email notifications

### Long Term
- Multi-city support
- Machine learning recommendations
- Mobile app
- Advanced analytics
- Event verification system

## Development Workflow

```
1. Local Development
   ├── npm run dev
   └── Make changes

2. Testing
   ├── npm run build
   ├── npm run typecheck
   └── Manual testing

3. Commit
   └── Git commit

4. Deploy
   ├── Push to GitHub
   ├── Vercel auto-deploy
   └── Supabase migrations (if any)

5. Verify
   └── Test production
```

## Maintenance

### Regular Tasks
- Monitor scraping success
- Review email captures
- Update dependencies
- Database backups
- Check error logs

### Quarterly Reviews
- Performance optimization
- Security audit
- Feature prioritization
- User feedback review

---

This architecture is designed to be simple, scalable, and maintainable while providing a robust foundation for future growth.
