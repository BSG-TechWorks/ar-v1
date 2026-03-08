import { useState } from 'react';
import { geocodeAddress, getRoute } from '../utils/api.js';
import './HomeScreen.css';

function HomeScreen({ onStartNavigation }) {
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGo = async () => {
    if (!destination.trim()) {
      setError('Please enter a destination');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Step 1: Get user location
      const userPos = await new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error('Geolocation not supported'));
          return;
        }
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000
        });
      });

      const userLoc = {
        lat: userPos.coords.latitude,
        lon: userPos.coords.longitude
      };

      // Step 2: Geocode destination
      const destLoc = await geocodeAddress(destination);
      if (!destLoc) {
        throw new Error('Destination not found');
      }

      // Step 3: Get route
      const route = await getRoute(userLoc, destLoc);
      if (!route) {
        throw new Error('Route not found');
      }

      // Step 4: Start AR navigation
      onStartNavigation(route, userLoc, destLoc);
    } catch (err) {
      setError(err.message || 'Failed to start navigation');
      setLoading(false);
    }
  };

  const handleUseMyLocation = () => {
    setDestination('Current Location');
  };

  return (
    <div className="home-screen">
      <div className="home-content">
        <h1 className="app-title">AR Nav Free</h1>
        <p className="app-subtitle">GPS AR Navigation</p>

        <div className="input-group">
          <input
            type="text"
            className="destination-input"
            placeholder="Where to? (e.g., Chennai Central)"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            disabled={loading}
          />
          <button className="btn-secondary" onClick={handleUseMyLocation} disabled={loading}>
            Use My Location
          </button>
        </div>

        <button className="btn-primary" onClick={handleGo} disabled={loading || !destination.trim()}>
          {loading ? 'Loading...' : 'Start Navigation'}
        </button>

        {error && <div className="error-message">{error}</div>}

        <div className="info-box">
          <p>📍 Requires GPS + Camera permission</p>
          <p>🗺️ Uses free OpenStreetMap data</p>
        </div>
      </div>
    </div>
  );
}

export default HomeScreen;
