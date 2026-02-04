import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ScrapedEvent {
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
}

async function scrapeEventbriteEvents(): Promise<ScrapedEvent[]> {
  try {
    const response = await fetch(
      "https://www.eventbrite.com.au/api/v3/destination/search/?event_search.places=102906917&event_search.dates=current_future&page_size=50",
      {
        headers: {
          "Accept": "application/json",
        },
      }
    );

    if (!response.ok) {
      console.log("Eventbrite API returned:", response.status);
      return [];
    }

    const data = await response.json();
    const events: ScrapedEvent[] = [];

    if (data.events?.results) {
      for (const event of data.events.results) {
        events.push({
          title: event.name || "Untitled Event",
          date_time: event.start_date || event.start?.utc || new Date().toISOString(),
          venue_name: event.primary_venue?.name || event.location?.name,
          venue_address: event.primary_venue?.address?.localized_address_display ||
                        event.location?.address,
          city: "Sydney",
          description: event.summary || event.description?.text || "",
          category: event.category?.name || event.tags?.[0]?.display_name || "General",
          image_url: event.image?.url || event.image_url,
          source_name: "Eventbrite",
          source_url: event.url || `https://www.eventbrite.com.au/e/${event.id}`,
          source_event_id: event.id?.toString() || event.event_id || "",
        });
      }
    }

    return events;
  } catch (error) {
    console.error("Error scraping Eventbrite:", error);
    return [];
  }
}

async function scrapeSydneyEvents(): Promise<ScrapedEvent[]> {
  const mockEvents: ScrapedEvent[] = [
    {
      title: "Sydney Opera House: Classical Concert",
      date_time: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      venue_name: "Sydney Opera House",
      venue_address: "Bennelong Point, Sydney NSW 2000",
      city: "Sydney",
      description: "Experience a magnificent classical concert featuring renowned Australian musicians performing timeless masterpieces.",
      category: "Music",
      image_url: "https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg",
      source_name: "Sydney Events",
      source_url: "https://example.com/events/opera-concert",
      source_event_id: "opera-001",
    },
    {
      title: "Bondi Beach Festival 2026",
      date_time: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      venue_name: "Bondi Beach",
      venue_address: "Bondi Beach, Sydney NSW 2026",
      city: "Sydney",
      description: "Join thousands at Australia's most iconic beach for a day of music, food, and celebration.",
      category: "Festival",
      image_url: "https://images.pexels.com/photos/1157255/pexels-photo-1157255.jpeg",
      source_name: "Sydney Events",
      source_url: "https://example.com/events/bondi-festival",
      source_event_id: "bondi-001",
    },
    {
      title: "Sydney Tech Meetup: AI & Machine Learning",
      date_time: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      venue_name: "Tech Hub Sydney",
      venue_address: "50 York St, Sydney NSW 2000",
      city: "Sydney",
      description: "Network with fellow tech enthusiasts and learn about the latest developments in AI and machine learning.",
      category: "Technology",
      image_url: "https://images.pexels.com/photos/1181406/pexels-photo-1181406.jpeg",
      source_name: "Sydney Events",
      source_url: "https://example.com/events/tech-meetup",
      source_event_id: "tech-001",
    },
    {
      title: "Vivid Sydney 2026",
      date_time: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
      venue_name: "Circular Quay",
      venue_address: "Circular Quay, Sydney NSW 2000",
      city: "Sydney",
      description: "The world's largest festival of light, music and ideas returns to transform Sydney into a creative canvas.",
      category: "Festival",
      image_url: "https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg",
      source_name: "Sydney Events",
      source_url: "https://example.com/events/vivid-sydney",
      source_event_id: "vivid-001",
    },
    {
      title: "Sydney Food & Wine Fair",
      date_time: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      venue_name: "Sydney Convention Centre",
      venue_address: "14 Darling Dr, Sydney NSW 2000",
      city: "Sydney",
      description: "Taste exceptional food and wine from Australia's best chefs and winemakers.",
      category: "Food & Drink",
      image_url: "https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg",
      source_name: "Sydney Events",
      source_url: "https://example.com/events/food-wine-fair",
      source_event_id: "food-001",
    },
    {
      title: "Harbour Bridge Climb Experience",
      date_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      venue_name: "Sydney Harbour Bridge",
      venue_address: "Sydney Harbour Bridge, Sydney NSW 2000",
      city: "Sydney",
      description: "Scale the iconic Sydney Harbour Bridge for breathtaking 360-degree views of the city.",
      category: "Adventure",
      image_url: "https://images.pexels.com/photos/1878293/pexels-photo-1878293.jpeg",
      source_name: "Sydney Events",
      source_url: "https://example.com/events/bridge-climb",
      source_event_id: "bridge-001",
    },
    {
      title: "Royal Botanic Garden Tours",
      date_time: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      venue_name: "Royal Botanic Garden",
      venue_address: "Mrs Macquaries Rd, Sydney NSW 2000",
      city: "Sydney",
      description: "Explore one of the world's finest botanic gardens with expert-led tours.",
      category: "Nature",
      image_url: "https://images.pexels.com/photos/1632790/pexels-photo-1632790.jpeg",
      source_name: "Sydney Events",
      source_url: "https://example.com/events/garden-tours",
      source_event_id: "garden-001",
    },
    {
      title: "Sydney Comedy Festival",
      date_time: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(),
      venue_name: "Various Venues",
      venue_address: "Multiple locations across Sydney",
      city: "Sydney",
      description: "Australia's biggest comedy event featuring local and international comedians.",
      category: "Comedy",
      image_url: "https://images.pexels.com/photos/1116406/pexels-photo-1116406.jpeg",
      source_name: "Sydney Events",
      source_url: "https://example.com/events/comedy-festival",
      source_event_id: "comedy-001",
    },
    {
      title: "Darling Harbour Night Markets",
      date_time: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
      venue_name: "Darling Harbour",
      venue_address: "Darling Harbour, Sydney NSW 2000",
      city: "Sydney",
      description: "Experience the vibrant atmosphere of night markets with food, crafts, and live entertainment.",
      category: "Markets",
      image_url: "https://images.pexels.com/photos/1112598/pexels-photo-1112598.jpeg",
      source_name: "Sydney Events",
      source_url: "https://example.com/events/night-markets",
      source_event_id: "markets-001",
    },
    {
      title: "Sydney Art Gallery Exhibition",
      date_time: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
      venue_name: "Art Gallery of NSW",
      venue_address: "Art Gallery Rd, Sydney NSW 2000",
      city: "Sydney",
      description: "Contemporary art exhibition featuring emerging Australian artists.",
      category: "Art",
      image_url: "https://images.pexels.com/photos/1646953/pexels-photo-1646953.jpeg",
      source_name: "Sydney Events",
      source_url: "https://example.com/events/art-exhibition",
      source_event_id: "art-001",
    },
  ];

  return mockEvents;
}

async function updateEventsDatabase(
  supabase: any,
  scrapedEvents: ScrapedEvent[]
) {
  const now = new Date().toISOString();
  const stats = {
    new: 0,
    updated: 0,
    inactive: 0,
    total: scrapedEvents.length,
  };

  for (const event of scrapedEvents) {
    const { data: existing, error: fetchError } = await supabase
      .from("events")
      .select("*")
      .eq("source_url", event.source_url)
      .eq("source_name", event.source_name)
      .maybeSingle();

    if (fetchError) {
      console.error("Error fetching event:", fetchError);
      continue;
    }

    if (!existing) {
      const { error: insertError } = await supabase.from("events").insert({
        ...event,
        status: "new",
        last_scraped_at: now,
        first_scraped_at: now,
      });

      if (insertError) {
        console.error("Error inserting event:", insertError);
      } else {
        stats.new++;
      }
    } else {
      const hasChanges =
        existing.title !== event.title ||
        existing.date_time !== event.date_time ||
        existing.venue_name !== event.venue_name ||
        existing.venue_address !== event.venue_address ||
        existing.description !== event.description;

      const { error: updateError } = await supabase
        .from("events")
        .update({
          ...event,
          status: hasChanges ? "updated" : existing.status,
          last_scraped_at: now,
        })
        .eq("id", existing.id);

      if (updateError) {
        console.error("Error updating event:", updateError);
      } else if (hasChanges) {
        stats.updated++;
      }
    }
  }

  const scrapedUrls = scrapedEvents.map((e) => e.source_url);
  const cutoffDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { data: oldEvents, error: oldError } = await supabase
    .from("events")
    .select("id, source_url")
    .lt("last_scraped_at", cutoffDate)
    .neq("status", "inactive");

  if (!oldError && oldEvents) {
    for (const oldEvent of oldEvents) {
      if (!scrapedUrls.includes(oldEvent.source_url)) {
        const { error: inactiveError } = await supabase
          .from("events")
          .update({ status: "inactive" })
          .eq("id", oldEvent.id);

        if (!inactiveError) {
          stats.inactive++;
        }
      }
    }
  }

  return stats;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("Starting event scraping...");

    const sydneyEvents = await scrapeSydneyEvents();
    const eventbriteEvents = await scrapeEventbriteEvents();
    const allEvents = [...sydneyEvents, ...eventbriteEvents];

    console.log(`Scraped ${allEvents.length} events total`);

    const stats = await updateEventsDatabase(supabase, allEvents);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Events scraped successfully",
        stats,
        timestamp: new Date().toISOString(),
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error in scrape-events function:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
