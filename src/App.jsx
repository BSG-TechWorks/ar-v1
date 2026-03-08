import { useState } from 'react';
import HomeScreen from './components/HomeScreen.jsx';
import ARNavigation from './components/ARNavigation.jsx';
import MapFallback from './components/MapFallback.jsx';

function App() {
  const [screen, setScreen] = useState('home'); // home, ar, map
  const [routeData, setRouteData] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [destination, setDestination] = useState(null);

  const handleStartNavigation = (route, userLoc, dest) => {
    setRouteData(route);
    setUserLocation(userLoc);
    setDestination(dest);
    setScreen('ar');
  };

  const handleBackToHome = () => {
    setScreen('home');
    setRouteData(null);
  };

  const handleSwitchToMap = () => {
    setScreen('map');
  };

  return (
    <>
      {screen === 'home' && <HomeScreen onStartNavigation={handleStartNavigation} />}
      {screen === 'ar' && (
        <ARNavigation
          routeData={routeData}
          userLocation={userLocation}
          destination={destination}
          onExit={handleBackToHome}
          onSwitchToMap={handleSwitchToMap}
        />
      )}
      {screen === 'map' && (
        <MapFallback
          routeData={routeData}
          userLocation={userLocation}
          destination={destination}
          onExit={handleBackToHome}
        />
      )}
    </>
  );
}

export default App;
