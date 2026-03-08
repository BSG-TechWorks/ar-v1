import { useEffect, useRef } from 'react';
import L from 'leaflet';
import './MapFallback.css';

function MapFallback({ routeData, userLocation, destination, onExit }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map
    const map = L.map(mapRef.current).setView([userLocation.lat, userLocation.lon], 15);
    mapInstanceRef.current = map;

    // Add OSM tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    // Add user marker
    L.marker([userLocation.lat, userLocation.lon])
      .addTo(map)
      .bindPopup('You are here');

    // Add destination marker
    if (destination) {
      L.marker([destination.lat, destination.lon])
        .addTo(map)
        .bindPopup('Destination');
    }

    // Draw route
    if (routeData) {
      const coords = routeData.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]);
      L.polyline(coords, { color: '#ff6b6b', weight: 5 }).addTo(map);

      // Fit bounds
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [50, 50] });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [routeData, userLocation, destination]);

  return (
    <div className="map-fallback">
      <div ref={mapRef} className="map-container"></div>
      <button className="btn-exit-map" onClick={onExit}>
        Exit Map
      </button>
    </div>
  );
}

export default MapFallback;
