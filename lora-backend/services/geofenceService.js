const Alert = require('../models/Alert');
const { haversineKm } = require('../utils/distance');

async function evaluateGeofence({ transmitter, receiver, telemetry, io }) {
  if (!transmitter.geofenceEnabled || receiver.latitude == null || receiver.longitude == null) {
    return { outside: false, distanceKm: null, alert: null };
  }

  const distanceKm = haversineKm(receiver.latitude, receiver.longitude, telemetry.latitude, telemetry.longitude);
  const thresholdKm = transmitter.geofenceRadiusKm || receiver.geofenceRadiusKm || 5;
  const outside = distanceKm > thresholdKm;
  let alert = null;

  if (outside && !transmitter.outsideGeofence) {
    alert = await Alert.create({
      userId: transmitter.userId,
      transmitterId: transmitter._id,
      receiverId: receiver._id,
      type: 'GEOFENCE_EXIT',
      message: `${transmitter.name} crossed the ${thresholdKm.toFixed(1)} km safe radius.`,
      distanceKm,
      thresholdKm,
      latitude: telemetry.latitude,
      longitude: telemetry.longitude
    });
    io.to(`user:${transmitter.userId}`).emit('alert:new', alert);
  }

  return { outside, distanceKm, alert };
}

module.exports = { evaluateGeofence };
