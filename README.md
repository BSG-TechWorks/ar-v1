# AR Nav Free

Free AR GPS Navigation PWA using OpenStreetMap, A-Frame, and LocAR.js.

## Features

- 🗺️ Free OpenStreetMap routing (OSRM)
- 📍 GPS-based AR navigation with A-Frame primitives
- 📱 Full PWA - installable on Android home screen
- 🎯 Markerless AR using LocAR.js
- 🔄 Fallback 2D map view with Leaflet
- 🌐 Works offline after first load

## Setup

```bash
npm install
npm run dev
```

Open on your phone at `http://YOUR_IP:5173`

## Build for Production

```bash
npm run build
npm run preview
```

## Self-Hosted OSRM

To use your own OSRM instance:

1. Edit `src/utils/api.js`
2. Change `OSRM_BASE` to your server URL (e.g., `http://localhost:5000`)

## Usage

1. Open in Chrome on Android
2. Grant camera + GPS permissions
3. Enter destination (e.g., "Chennai Central")
4. Tap "Start Navigation"
5. See AR arrows in real world!

## Tech Stack

- Vite + React 19
- A-Frame 1.6.0
- LocAR.js 1.0.0
- Leaflet (fallback map)
- Nominatim (geocoding)
- OSRM (routing)

## License

MIT
