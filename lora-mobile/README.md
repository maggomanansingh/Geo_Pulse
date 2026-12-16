# GeoPulse Mobile - LoRa GPS Tracking App

React Native (Expo) mobile application for the GeoPulse LoRa GPS tracking system. Works with the same backend as the web frontend.

## Features

- **Authentication**: Secure session-based login/signup with secure storage
- **Dashboard**: Live stats, real-time map with transmitter/receiver locations, telemetry data
- **Devices**: Register and manage receivers (gateways) and transmitters (trackers)
- **Alerts**: Real-time geofence breach alerts with acknowledgment
- **Real-time Updates**: Socket.io integration for live telemetry and alerts
- **Cross-platform**: Runs on iOS, Android, and Web

## Tech Stack

- **Framework**: Expo (React Native)
- **Navigation**: Expo Router / React Navigation
- **State**: React Context + Hooks
- **Real-time**: Socket.io Client
- **Maps**: React Native Maps
- **Storage**: Expo SecureStore
- **UI**: Custom components with Linear Gradients, Lucide Icons

## Project Structure

```
lora-mobile/
├── App.js                    # Entry point
├── app.json                  # Expo config
├── metro.config.js           # Metro bundler config (SVG support)
├── package.json
├── .env                      # Environment variables
├── assets/
│   ├── logo.svg              # App logo (from web favicon)
│   └── fonts/                # Inter font family
└── src/
    ├── services/
    │   ├── api.js            # API client
    │   └── socket.js         # Socket.io client
    ├── context/
    │   └── AuthContext.js    # Authentication state
    ├── navigation/
    │   └── AppNavigator.js   # Navigation setup
    ├── screens/
    │   ├── auth/
    │   │   ├── LoginScreen.js
    │   │   └── SignupScreen.js
    │   └── main/
    │       ├── DashboardScreen.js
    │       ├── DevicesScreen.js
    │       └── AlertsScreen.js
    └── components/           # Reusable components
```

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Backend running (see lora-backend)

### Installation

```bash
cd lora-mobile
npm install
```

### Configuration

Update `.env` with your backend URLs:

```env
EXPO_PUBLIC_API_URL=http://your-backend:5000/api
EXPO_PUBLIC_SOCKET_URL=http://your-backend:5000
```

For Android emulator, use `10.0.2.2` instead of `localhost`:
```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api
EXPO_PUBLIC_SOCKET_URL=http://10.0.2.2:5000
```

For physical device, use your computer's LAN IP:
```env
EXPO_PUBLIC_API_URL=http://192.168.x.x:5000/api
EXPO_PUBLIC_SOCKET_URL=http://192.168.x.x:5000
```

### Running

```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS (macOS only)
npm run ios

# Run on Web
npm run web
```

## Backend Compatibility

This mobile app works with the exact same backend as the web frontend (`lora-backend`):

- **API Endpoints**: `/api/auth/*`, `/api/receivers`, `/api/transmitters`, `/api/telemetry`, `/api/alerts`
- **Authentication**: Session-based with cookies (credentials: include)
- **Real-time**: Socket.io with session authentication
- **CORS**: Backend must allow mobile app origin

### Backend CORS Configuration

Update `lora-backend/server.js` to allow mobile origins:

```javascript
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
const mobileUrl = process.env.MOBILE_URL || 'http://localhost:8081'; // Expo default

app.use(cors({ 
  origin: [frontendUrl, mobileUrl], 
  credentials: true 
}));

const io = new Server(server, { 
  cors: { origin: [frontendUrl, mobileUrl], credentials: true } 
});
```

Add to `lora-backend/.env`:
```env
MOBILE_URL=http://localhost:8081
# Or for LAN testing:
# MOBILE_URL=http://192.168.x.x:8081
```

## Screens

### Dashboard
- Live statistics cards (Transmitters, Receivers, Alerts, Telemetry)
- Interactive map with receiver geofences and transmitter locations
- Real-time telemetry for selected transmitter
- Transmitter list with geofence status

### Devices
- **Receivers Tab**: Add LoRa gateway receivers with coordinates and geofence radius
- **Transmitters Tab**: Register trackers, assign to receivers
- Device key display (shown once for receivers)

### Alerts
- Real-time geofence breach notifications
- Acknowledge individual or all alerts
- Distance and threshold information

## Logo

The app uses a custom logo derived from the web frontend's favicon.svg - a stylized "GP" with gradient background representing GeoPulse.

## Building for Production

```bash
# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios

# Or classic builds
expo build:android
expo build:ios
```

## License

Part of the GeoPulse LoRa GPS Tracking System.