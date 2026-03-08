import { useEffect, useState, useRef } from 'react';
import { sampleRoute, calculateBearing, getDistance } from '../utils/geoUtils.js';
import './ARNavigation.css';

function ARNavigation({ routeData, userLocation, destination, onExit, onSwitchToMap }) {
  const [currentPos, setCurrentPos] = useState(userLocation);
  const [nextTurn, setNextTurn] = useState(null);
  const [distanceToTurn, setDistanceToTurn] = useState(0);
  const watchIdRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    // Watch user position
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setCurrentPos({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        });
      },
      (err) => console.error('GPS error:', err),
      { enableHighAccuracy: true, maximumAge: 1000 }
    );

    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!routeData || !currentPos) return;

    // Find next turn
    const steps = routeData.routes[0].legs[0].steps;
    let closestStep = null;
    let minDist = Infinity;

    steps.forEach((step) => {
      const dist = getDistance(
        currentPos.lat,
        currentPos.lon,
        step.maneuver.location[1],
        step.maneuver.location[0]
      );
      if (dist < minDist) {
        minDist = dist;
        closestStep = step;
      }
    });

    if (closestStep) {
      setNextTurn(closestStep.maneuver);
      setDistanceToTurn(Math.round(minDist));
    }
  }, [currentPos, routeData]);

  useEffect(() => {
    if (!routeData) return;

    // Sample route points every 15-20 meters
    const coords = routeData.routes[0].geometry.coordinates;
    const sampledPoints = sampleRoute(coords, 15);

    // Create A-Frame scene
    const scene = document.querySelector('a-scene');
    if (!scene) return;

    sceneRef.current = scene;

    // Clear existing entities
    const existingMarkers = scene.querySelectorAll('.ar-marker');
    existingMarkers.forEach((m) => m.remove());

    // Add arrow markers along route
    sampledPoints.forEach((point, idx) => {
      if (idx === 0) return; // Skip first point

      const prevPoint = sampledPoints[idx - 1];
      const bearing = calculateBearing(
        prevPoint[1],
        prevPoint[0],
        point[1],
        point[0]
      );

      // Create arrow (cone + cylinder)
      const arrowGroup = document.createElement('a-entity');
      arrowGroup.classList.add('ar-marker');
      arrowGroup.setAttribute('gps-entity-place', `latitude: ${point[1]}; longitude: ${point[0]}`);

      // Cone (arrow head)
      const cone = document.createElement('a-cone');
      cone.setAttribute('color', '#ff6b6b');
      cone.setAttribute('radius-bottom', '1.5');
      cone.setAttribute('radius-top', '0');
      cone.setAttribute('height', '3');
      cone.setAttribute('position', '0 3 0');
      cone.setAttribute('rotation', `0 ${bearing} 0`);

      // Cylinder (arrow shaft)
      const cylinder = document.createElement('a-cylinder');
      cylinder.setAttribute('color', '#ffa500');
      cylinder.setAttribute('radius', '0.5');
      cylinder.setAttribute('height', '2');
      cylinder.setAttribute('position', '0 1 0');

      arrowGroup.appendChild(cone);
      arrowGroup.appendChild(cylinder);
      scene.appendChild(arrowGroup);
    });

    // Add turn instruction signs
    const steps = routeData.routes[0].legs[0].steps;
    steps.forEach((step) => {
      const maneuver = step.maneuver;
      const type = maneuver.type;
      let instruction = 'Go Straight';

      if (type === 'turn') {
        const modifier = maneuver.modifier;
        if (modifier.includes('left')) instruction = 'Turn Left';
        else if (modifier.includes('right')) instruction = 'Turn Right';
      } else if (type === 'arrive') {
        instruction = 'Destination';
      }

      const textEntity = document.createElement('a-text');
      textEntity.classList.add('ar-marker');
      textEntity.setAttribute('gps-entity-place', `latitude: ${maneuver.location[1]}; longitude: ${maneuver.location[0]}`);
      textEntity.setAttribute('value', instruction);
      textEntity.setAttribute('scale', '8 8 8');
      textEntity.setAttribute('align', 'center');
      textEntity.setAttribute('color', '#fff');
      textEntity.setAttribute('background', '#000');
      textEntity.setAttribute('position', '0 5 0');

      scene.appendChild(textEntity);
    });
  }, [routeData]);

  return (
    <div className="ar-navigation">
      <a-scene
        vr-mode-ui="enabled: false"
        embedded
        arjs="sourceType: webcam; videoTexture: true; debugUIEnabled: false;"
        renderer="logarithmicDepthBuffer: true;"
      >
        <a-camera gps-camera rotation-reader></a-camera>
      </a-scene>

      <div className="ar-overlay">
        <button className="btn-exit" onClick={onExit}>
          Exit AR
        </button>

        {nextTurn && (
          <div className="turn-info">
            <div className="turn-instruction">{nextTurn.modifier || 'straight'}</div>
            <div className="turn-distance">{distanceToTurn}m</div>
          </div>
        )}

        <button className="btn-map" onClick={onSwitchToMap}>
          Map View
        </button>
      </div>
    </div>
  );
}

export default ARNavigation;
