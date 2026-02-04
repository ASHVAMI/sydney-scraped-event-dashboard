import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Event {
  id: string;
  title: string;
  date_time: string;
  venue_name?: string;
  venue_address?: string;
  city: string;
  description?: string;
  category?: string;
  image_url?: string;
  source_name: string;
  source_url: string;
  source_event_id: string;
  status: 'new' | 'updated' | 'inactive' | 'imported';
  last_scraped_at: string;
  first_scraped_at: string;
  created_at: string;
}

export interface EmailCapture {
  id: string;
  email: string;
  consent: boolean;
  event_id: string;
  captured_at: string;
  ip_address?: string;
}

export interface ImportedEvent {
  id: string;
  event_id: string;
  imported_by: string;
  imported_at: string;
  import_notes?: string;
}
