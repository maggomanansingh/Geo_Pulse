# LoRa Tracking Backend

Multi-user MERN backend for ESP32 + LoRa telemetry.

## Auth
Uses `express-session` with MongoDB session storage. No JWT is used.

## Hardware flow
Receiver ESP32 authenticates with `x-device-id` + `x-device-key` and POSTs telemetry to `/api/telemetry`.

Example JSON:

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

The receiver device is matched to the transmitter; the backend derives the owning user, stores telemetry, evaluates the configured geofence, creates an alert on the first exit, and emits Socket.io events only to that user's room.

## Setup

1. Copy `.env.example` to `.env`.
2. Fill in `MONGODB_URI` and a strong `SESSION_SECRET`.
3. Run `npm install`.
4. Run `npm run dev`.
