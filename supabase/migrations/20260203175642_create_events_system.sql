/*
  # Event Aggregation Platform Database Schema

  ## Overview
  Complete schema for Sydney events aggregation platform with scraping, public listings, and admin dashboard.

  ## New Tables

  ### 1. events
  Stores all scraped events from various sources with status tracking.
  - `id` (uuid, primary key)
  - `title` (text) - Event name
  - `date_time` (timestamptz) - When the event occurs
  - `venue_name` (text) - Venue name
  - `venue_address` (text) - Full venue address
  - `city` (text) - City (default: Sydney)
  - `description` (text) - Event description/summary
  - `category` (text) - Event category/tags
  - `image_url` (text) - Event poster/image URL
  - `source_name` (text) - Source website name
  - `source_url` (text) - Original event URL (unique per source)
  - `source_event_id` (text) - Original event ID from source
  - `status` (text) - Event status: new, updated, inactive, imported
  - `last_scraped_at` (timestamptz) - Last time this event was seen in scrape
  - `first_scraped_at` (timestamptz) - When first discovered
  - `created_at` (timestamptz) - Record creation time

  ### 2. email_captures
  Stores email addresses captured when users click GET TICKETS.
  - `id` (uuid, primary key)
  - `email` (text) - User email address
  - `consent` (boolean) - Whether user opted in for marketing
  - `event_id` (uuid) - Reference to events table
  - `captured_at` (timestamptz) - When email was captured
  - `ip_address` (text) - Optional: IP for analytics

  ### 3. imported_events
  Tracks events that admins have imported to the platform.
  - `id` (uuid, primary key)
  - `event_id` (uuid) - Reference to events table
  - `imported_by` (uuid) - Reference to auth.users
  - `imported_at` (timestamptz) - When imported
  - `import_notes` (text) - Optional notes from admin

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Public read access to active events
  - Authenticated write access for admin operations
  - Email captures only insertable by public, readable by admins

  ## Indexes
  - Performance indexes on frequently queried columns
  - Unique constraint on source_url + source_name combination
*/

-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  date_time timestamptz NOT NULL,
  venue_name text,
  venue_address text,
  city text NOT NULL DEFAULT 'Sydney',
  description text,
  category text,
  image_url text,
  source_name text NOT NULL,
  source_url text NOT NULL,
  source_event_id text,
  status text NOT NULL DEFAULT 'new',
  last_scraped_at timestamptz DEFAULT now(),
  first_scraped_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  CONSTRAINT unique_source_event UNIQUE (source_url, source_name)
);

-- Create email_captures table
CREATE TABLE IF NOT EXISTS email_captures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  consent boolean NOT NULL DEFAULT false,
  event_id uuid REFERENCES events(id) ON DELETE CASCADE,
  captured_at timestamptz DEFAULT now(),
  ip_address text
);

-- Create imported_events table
CREATE TABLE IF NOT EXISTS imported_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid REFERENCES events(id) ON DELETE CASCADE,
  imported_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  imported_at timestamptz DEFAULT now(),
  import_notes text,
  CONSTRAINT unique_imported_event UNIQUE (event_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_events_date_time ON events(date_time);
CREATE INDEX IF NOT EXISTS idx_events_city ON events(city);
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_source ON events(source_name);
CREATE INDEX IF NOT EXISTS idx_events_last_scraped ON events(last_scraped_at);
CREATE INDEX IF NOT EXISTS idx_email_captures_event ON email_captures(event_id);
CREATE INDEX IF NOT EXISTS idx_imported_events_event ON imported_events(event_id);

-- Enable Row Level Security
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_captures ENABLE ROW LEVEL SECURITY;
ALTER TABLE imported_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies for events table
-- Public can read active events (not inactive)
CREATE POLICY "Public can view active events"
  ON events FOR SELECT
  TO public
  USING (status != 'inactive' OR status IS NULL);

-- Authenticated users can view all events
CREATE POLICY "Authenticated users can view all events"
  ON events FOR SELECT
  TO authenticated
  USING (true);

-- Only authenticated users can insert events (for scraping)
CREATE POLICY "Authenticated users can insert events"
  ON events FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Only authenticated users can update events
CREATE POLICY "Authenticated users can update events"
  ON events FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for email_captures table
-- Anyone can insert email captures (public form)
CREATE POLICY "Anyone can capture emails"
  ON email_captures FOR INSERT
  TO public
  WITH CHECK (true);

-- Only authenticated users can view email captures
CREATE POLICY "Authenticated users can view email captures"
  ON email_captures FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for imported_events table
-- Only authenticated users can view imported events
CREATE POLICY "Authenticated users can view imported events"
  ON imported_events FOR SELECT
  TO authenticated
  USING (true);

-- Only authenticated users can import events
CREATE POLICY "Authenticated users can import events"
  ON imported_events FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = imported_by);

-- Only authenticated users can update their imports
CREATE POLICY "Authenticated users can update their imports"
  ON imported_events FOR UPDATE
  TO authenticated
  USING (auth.uid() = imported_by)
  WITH CHECK (auth.uid() = imported_by);

-- Create a view for events with import status
CREATE OR REPLACE VIEW events_with_import_status AS
SELECT 
  e.*,
  CASE 
    WHEN ie.id IS NOT NULL THEN true 
    ELSE false 
  END as is_imported,
  ie.imported_at,
  ie.imported_by,
  ie.import_notes
FROM events e
LEFT JOIN imported_events ie ON e.id = ie.event_id;