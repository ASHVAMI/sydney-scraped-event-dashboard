import { Calendar, MapPin, Tag, ExternalLink, Clock } from 'lucide-react';
import { Event } from '../../lib/supabase';

interface EventPreviewProps {
  event: Event | null;
  onImportEvent: (event: Event, notes: string) => void;
  isImported: boolean;
}

export function EventPreview({ event, onImportEvent, isImported }: EventPreviewProps) {
  const [notes, setNotes] = React.useState('');

  if (!event) {
    return (
      <div className="bg-white rounded-lg shadow p-8 flex items-center justify-center h-full min-h-[400px]">
        <div className="text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Select an event to view details</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-AU', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(dateString));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-700';
      case 'updated':
        return 'bg-orange-100 text-orange-700';
      case 'inactive':
        return 'bg-gray-100 text-gray-700';
      case 'imported':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden h-full flex flex-col">
      <div className="relative h-64 bg-gray-200">
        {event.image_url ? (
          <img
            src={event.image_url}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <Calendar className="w-24 h-24 text-gray-400" />
          </div>
        )}
        <div className="absolute top-4 right-4">
          <span
            className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(
              isImported ? 'imported' : event.status
            )}`}
          >
            {isImported ? 'imported' : event.status}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{event.title}</h2>
          {event.category && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Tag className="w-4 h-4" />
              <span>{event.category}</span>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <div className="font-medium text-gray-900">Date & Time</div>
              <div className="text-gray-600">{formatDate(event.date_time)}</div>
            </div>
          </div>

          {event.venue_name && (
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <div className="font-medium text-gray-900">Venue</div>
                <div className="text-gray-600">{event.venue_name}</div>
                {event.venue_address && (
                  <div className="text-sm text-gray-500">{event.venue_address}</div>
                )}
              </div>
            </div>
          )}

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <div className="font-medium text-gray-900">Last Scraped</div>
              <div className="text-gray-600">
                {new Intl.DateTimeFormat('en-AU', {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                }).format(new Date(event.last_scraped_at))}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ExternalLink className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <div className="font-medium text-gray-900">Source</div>
              <a
                href={event.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 break-all"
              >
                {event.source_name}
              </a>
            </div>
          </div>
        </div>

        {event.description && (
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600 whitespace-pre-wrap">{event.description}</p>
          </div>
        )}

        {!isImported && (
          <div className="pt-4 border-t border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Import Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this import..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
              rows={3}
            />
            <button
              onClick={() => onImportEvent(event, notes)}
              className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Import to Platform
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

import React from 'react';
