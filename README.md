# LoRa Live Tracking — MERN + ESP32/LoRa

This project is now structured as a multi-user tracking application.

## Architecture

ESP32 transmitter (GPS + accelerometer) -> LoRa -> ESP32 receiver (Wi-Fi gateway) -> Express API -> MongoDB -> Socket.io -> React dashboard.

The browser uses **Express sessions**, not JWT. Sessions are stored in MongoDB through `connect-mongo`.

## Features implemented

- Signup/login/logout with Express sessions.
- User-owned receivers and transmitters.
- Receiver GPS coordinates can be entered from the dashboard or updated by the receiver ESP32.
- Receiver device key authentication for hardware endpoints.
- Telemetry: latitude, longitude, altitude, acceleration X/Y/Z and timestamp.
- User-specific Socket.io rooms.
- 5 km geofence support (configurable per transmitter/receiver model).
- One alert on each geofence exit transition instead of alert spam for every packet.
- Polished React dashboard with live Leaflet map, telemetry cards, device management and alerts.

## Run it

### Backend

```bash
cd lora-backend
copy .env.example .env
npm install
npm run dev
```

Fill `.env` first with a new MongoDB URI and a strong session secret.

### Frontend

```bash
cd lora-frontend
copy .env.example .env
npm install
npm run dev
```

## ESP32 receiver telemetry request

Headers:

```text
x-device-id: RX-001
x-device-key: <receiver-key-created-by-dashboard>
Content-Type: application/json
```

POST to:

```text
http://YOUR-PC-IP:5000/api/telemetry
```

JSON example:

```json
{
  "deviceId": "TX-001",
  "lat": 28.6139,
  "lng": 77.2090,
  "altitude": 231.4,
  "accelerationX": 0.21,
  "accelerationY": -0.04,
  "accelerationZ": 9.71
}
```

The `deviceId` in this payload identifies a transmitter registered to the same receiver. The backend derives the owning user from the database; ESP32 never sends a user id.

## Receiver GPS update

The receiver can update its own gateway position with:

```text
POST /api/receivers/device/location
```

using the same `x-device-id` and `x-device-key` headers and JSON such as:

```json
{
  "latitude": 28.6140,
  "longitude": 77.2092,
  "altitude": 228.2
}
```
