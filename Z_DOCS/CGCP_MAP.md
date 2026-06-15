# CGCP Map Feature

Interactive map for visualizing citizen reports, nearby hospitals, police stations, and fire stations across Bangladesh.

---

## Pages

| Route      | File                            | Description                    |
| ---------- | ------------------------------- | ------------------------------ |
| `/` (home) | `components/layout/CgcpMap.tsx` | Embedded map section           |
| `/map`     | `app/map/page.tsx`              | Full-screen dedicated map page |

**Usage:**

```tsx
<CGCPMap />              // home page embed
<CGCPMap fullScreen />   // /map page (full viewport)
```

---

## Features

### Search

- Single search box with autocomplete
- Powered by **Nominatim (OpenStreetMap)** — free, no API key
- Searches Bangladesh only (`countrycodes=bd`)
- 400ms debounce to avoid excessive requests
- "My location" button uses browser Geolocation API

### Destination & Route

- "গন্তব্য যোগ করুন" expands a second input
- Route drawn using **OSRM** (free public routing server)
- Map auto-fits bounds to show full route

### Nearby Reports

- On location select or "My location", fetches reports within **5km radius**
- Calls Supabase RPC `nearby_reports(lat, lng, radius_meters)`
- Markers colored by status:
  - 🔴 Red — Emergency
  - 🔵 Blue — Active/Pending
  - 🟢 Green — Resolved/Closed
- Emergency markers have a **pulse animation**
- Markers **cluster** when zoomed out (react-leaflet-cluster)

### POI Layers (Hospital / Police / Fire)

- Data fetched live from **Overpass API (OpenStreetMap)** — free, no API key
- Only loads when zoom ≥ 12 (prevents overload)
- 800ms debounce on map pan/zoom
- Toggle each layer with pills at the bottom of the map
- Icons: 🏥 Hospital (red), 🚔 Police (dark blue), 🚒 Fire (orange)

### Crime Heatmap

- Toggle with 🔥 button (right side)
- Shows concentration of crime-category reports
- Uses **leaflet.heat**
- Gradient: blue → orange → red (low → high intensity)
- Emergency reports get higher intensity weight (1.0 vs 0.5)

### Mobile Bottom Sheet

- On mobile, tapping a report marker opens a slide-up bottom sheet
- Shows: title, status badge, address, category, upvote count
- On desktop, a styled popup card appears instead

---

## Tech Stack

| Purpose            | Library                                          |
| ------------------ | ------------------------------------------------ |
| Map rendering      | `react-leaflet` + `leaflet`                      |
| Map tiles          | CartoDB Voyager (free, cleaner than OSM default) |
| Geocoding (search) | Nominatim / OpenStreetMap                        |
| Routing            | OSRM public demo server                          |
| POI data           | Overpass API (OpenStreetMap)                     |
| Marker clustering  | `react-leaflet-cluster`                          |
| Heatmap            | `leaflet.heat`                                   |
| Report data        | Supabase RPC (`nearby_reports`)                  |

---

## Database

### Trigger — auto-fill `location` column

Runs on every `INSERT` or `UPDATE` on the `reports` table.
Converts `latitude` + `longitude` into a PostGIS geometry point.

```sql
create or replace function sync_report_location()
returns trigger as $$
begin
  if new.latitude is not null and new.longitude is not null then
    new.location = st_setsrid(st_makepoint(new.longitude, new.latitude), 4326);
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_sync_report_location
before insert or update on reports
for each row execute function sync_report_location();
```

> No code change needed in `createReportAction` — trigger handles it automatically.

### RPC — `nearby_reports`

Called by the map to fetch reports within a radius of a given location.

```sql
create or replace function nearby_reports(lat float, lng float, radius_meters int)
returns setof reports as $$
  select * from reports
  where st_dwithin(
    location,
    st_setsrid(st_makepoint(lng, lat), 4326)::geography,
    radius_meters
  )
  and status not in ('ai_rejected')
  order by created_at desc
  limit 200
$$ language sql stable;
```

---

## Installation

```bash
npm install leaflet react-leaflet react-leaflet-cluster leaflet.markercluster leaflet.heat
npm install -D @types/leaflet.markercluster @types/leaflet.heat
```

Add to `globals.css` or `layout.tsx` if not already imported via component:

```css
.leaflet-container img {
  max-width: none !important;
}
```

---

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## Known Limitations

- **Nominatim & OSRM** are public demo servers — not suitable for high traffic production. Replace with a paid provider (LocationIQ, Mapbox) before launch.
- **Overpass API** has rate limits — the 800ms debounce reduces load but heavy usage may still get throttled.
- Heatmap only shows crime-category reports (murder, robbery, theft, assault, etc.).
- POI data quality depends on OpenStreetMap contributors — some areas in Bangladesh may have incomplete data.
