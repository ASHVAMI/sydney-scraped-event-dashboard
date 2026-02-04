#!/bin/bash

# Event Scraping Script
# This script triggers the event scraping edge function

echo "🔍 Starting event scraping..."

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

if [ -z "$VITE_SUPABASE_URL" ] || [ -z "$VITE_SUPABASE_ANON_KEY" ]; then
    echo "❌ Error: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set"
    echo "Please create a .env file with these variables"
    exit 1
fi

# Call the scraping function
response=$(curl -s -X POST \
    "${VITE_SUPABASE_URL}/functions/v1/scrape-events" \
    -H "Authorization: Bearer ${VITE_SUPABASE_ANON_KEY}" \
    -H "Content-Type: application/json")

# Parse and display results
echo "$response" | jq '.'

if echo "$response" | jq -e '.success' > /dev/null 2>&1; then
    echo "✅ Scraping completed successfully!"
    echo ""
    echo "📊 Stats:"
    echo "$response" | jq -r '"  New events: \(.stats.new)"'
    echo "$response" | jq -r '"  Updated events: \(.stats.updated)"'
    echo "$response" | jq -r '"  Inactive events: \(.stats.inactive)"'
    echo "$response" | jq -r '"  Total processed: \(.stats.total)"'
else
    echo "❌ Scraping failed"
    exit 1
fi
