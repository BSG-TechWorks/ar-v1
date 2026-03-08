// CHANGE THIS TO YOUR SELF-HOSTED OSRM INSTANCE (e.g., 'http://localhost:5000')
const OSRM_BASE = 'https://routing.openstreetmap.de/routed-car';

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';
const USER_AGENT = 'AR-Nav-Free-PWA/1.0 (your-email@example.com)';

export async function geocodeAddress(address) {
  try {
    const response = await fetch(
      `${NOMINATIM_BASE}/search?q=${encodeURIComponent(address)}&format=json&limit=1`,
      {
        headers: {
          'User-Agent': USER_AGENT
        }
      }
    );

    if (!response.ok) throw new Error('Geocoding failed');

    const data = await response.json();
    if (data.length === 0) return null;

    return {
      lat: parseFloat(data[0].lat),
      lon: parseFloat(data[0].lon)
    };
  } catch (err) {
    console.error('Geocoding error:', err);
    return null;
  }
}

export async function getRoute(start, end) {
  try {
    // OSRM format: lon,lat (not lat,lon!)
    const url = `${OSRM_BASE}/route/v1/driving/${start.lon},${start.lat};${end.lon},${end.lat}?overview=full&geometries=geojson&steps=true`;

    const response = await fetch(url);
    if (!response.ok) throw new Error('Routing failed');

    const data = await response.json();
    if (data.code !== 'Ok') throw new Error('No route found');

    return data;
  } catch (err) {
    console.error('Routing error:', err);
    return null;
  }
}
