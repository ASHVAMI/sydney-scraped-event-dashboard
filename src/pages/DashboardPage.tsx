import { useEffect, useState } from 'react';
import { Calendar, LogOut, RefreshCw } from 'lucide-react';
import { supabase, Event } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { EventsTable } from '../components/Dashboard/EventsTable';
import { EventPreview } from '../components/Dashboard/EventPreview';
import { DashboardFilters } from '../components/Dashboard/DashboardFilters';

export function DashboardPage() {
  const { user, signOut } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [importedEventIds, setImportedEventIds] = useState<Set<string>>(new Set());
  const [scraping, setScraping] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dateRange, setDateRange] = useState({
    start: '',
    end: '',
  });

  useEffect(() => {
    fetchEvents();
    fetchImportedEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('date_time', { ascending: true });

      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchImportedEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('imported_events')
        .select('event_id');

      if (error) throw error;
      setImportedEventIds(new Set(data.map(item => item.event_id)));
    } catch (error) {
      console.error('Error fetching imported events:', error);
    }
  };

  const handleImportEvent = async (event: Event, notes: string) => {
    if (!user) return;

    try {
      const { error } = await supabase.from('imported_events').insert({
        event_id: event.id,
        imported_by: user.id,
        import_notes: notes || null,
      });

      if (error) throw error;

      setImportedEventIds(prev => new Set(prev).add(event.id));
      alert('Event imported successfully!');
    } catch (error) {
      console.error('Error importing event:', error);
      alert('Failed to import event. It may already be imported.');
    }
  };

  const handleScrapeEvents = async () => {
    setScraping(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/scrape-events`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const result = await response.json();

      if (result.success) {
        alert(`Scraping completed! New: ${result.stats.new}, Updated: ${result.stats.updated}, Inactive: ${result.stats.inactive}`);
        fetchEvents();
      } else {
        alert('Scraping failed. Check console for details.');
      }
    } catch (error) {
      console.error('Error triggering scrape:', error);
      alert('Failed to trigger scraping.');
    } finally {
      setScraping(false);
    }
  };

  const categories = ['all', ...new Set(events.map(e => e.category).filter(Boolean))];

  const filteredEvents = events.filter(event => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.venue_name?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCity = selectedCity === 'all' || event.city === selectedCity;

    const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory;

    let matchesStatus = true;
    if (selectedStatus === 'imported') {
      matchesStatus = importedEventIds.has(event.id);
    } else if (selectedStatus !== 'all') {
      matchesStatus = event.status === selectedStatus;
    }

    const matchesDateRange =
      (!dateRange.start || new Date(event.date_time) >= new Date(dateRange.start)) &&
      (!dateRange.end || new Date(event.date_time) <= new Date(dateRange.end));

    return matchesSearch && matchesCity && matchesStatus && matchesDateRange && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Event Management</h1>
                <p className="text-sm text-gray-500">
                  Logged in as {user?.email}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleScrapeEvents}
                disabled={scraping}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                <RefreshCw className={`w-4 h-4 ${scraping ? 'animate-spin' : ''}`} />
                {scraping ? 'Scraping...' : 'Scrape Events'}
              </button>
              <a
                href="/"
                className="px-4 py-2 text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                View Public Site
              </a>
              <button
                onClick={signOut}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-3">
            <DashboardFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCity={selectedCity}
              onCityChange={setSelectedCity}
              selectedStatus={selectedStatus}
              onStatusChange={setSelectedStatus}
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />
          </div>

          <div className="col-span-12 lg:col-span-5">
            {loading ? (
              <div className="bg-white rounded-lg shadow p-12 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <>
                <div className="mb-4 text-sm text-gray-600">
                  Showing {filteredEvents.length} of {events.length} events
                </div>
                <EventsTable
                  events={filteredEvents}
                  selectedEvent={selectedEvent}
                  onSelectEvent={setSelectedEvent}
                  onImportEvent={(event) => handleImportEvent(event, '')}
                  importedEventIds={importedEventIds}
                />
              </>
            )}
          </div>

          <div className="col-span-12 lg:col-span-4">
            <div className="sticky top-24">
              <EventPreview
                event={selectedEvent}
                onImportEvent={handleImportEvent}
                isImported={selectedEvent ? importedEventIds.has(selectedEvent.id) : false}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
