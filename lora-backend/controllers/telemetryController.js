const Telemetry = require('../models/Telemetry');
const { evaluateGeofence } = require('../services/geofenceService');

function numberOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

async function ingestTelemetry(req, res) {
  const body = req.body;
  const latitude = Number(body.latitude ?? body.lat);
  const longitude = Number(body.longitude ?? body.lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return res.status(400).json({ success: false, message: 'Valid latitude and longitude are required.' });

  const transmitter = req.transmitterDevice;
  if (!transmitter.isActive) return res.status(403).json({ success: false, message: 'This transmitter is inactive.' });

  const receiver = req.receiverDevice;
  const telemetry = {
    userId: transmitter.userId,
    transmitterId: transmitter._id,
    receiverId: receiver._id,
    latitude,
    longitude,
    altitude: numberOrNull(body.altitude),
    accelerationX: numberOrNull(body.accelerationX ?? body.accelX),
    accelerationY: numberOrNull(body.accelerationY ?? body.accelY),
    accelerationZ: numberOrNull(body.accelerationZ ?? body.accelZ),
    timestamp: body.timestamp ? new Date(body.timestamp) : new Date()
  };

  const geofence = await evaluateGeofence({ transmitter, receiver, telemetry, io: req.app.locals.io });
  telemetry.distanceFromReceiverKm = geofence.distanceKm;

  const record = await Telemetry.create(telemetry);
  await require('../models/Transmitter').findByIdAndUpdate(transmitter._id, {
    lastLatitude: latitude,
    lastLongitude: longitude,
    lastAltitude: telemetry.altitude,
    lastAccelerationX: telemetry.accelerationX,
    lastAccelerationY: telemetry.accelerationY,
    lastAccelerationZ: telemetry.accelerationZ,
    lastSeen: new Date(),
    outsideGeofence: geofence.outside
  });
  await require('../models/Receiver').findByIdAndUpdate(receiver._id, { isOnline: true, lastSeen: new Date() });

  const payload = { ...record.toObject(), transmitterId: transmitter._id, receiverId: receiver._id, outsideGeofence: geofence.outside };
  req.app.locals.io.to(`user:${transmitter.userId}`).emit('telemetry:update', payload);
  if (geofence.alert) req.app.locals.io.to(`user:${transmitter.userId}`).emit('geofence:state', { transmitterId: transmitter._id, outside: true, distanceKm: geofence.distanceKm });

  res.status(201).json({ success: true, data: payload });
}

async function latestTelemetry(req, res) {
  const record = await Telemetry.findOne({ transmitterId: req.params.transmitterId, userId: req.session.userId }).sort({ timestamp: -1 });
  if (!record) return res.status(404).json({ success: false, message: 'No telemetry found.' });
  res.json({ success: true, data: record });
}

async function telemetryHistory(req, res) {
  const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 1000);
  const records = await Telemetry.find({ transmitterId: req.params.transmitterId, userId: req.session.userId }).sort({ timestamp: -1 }).limit(limit);
  res.json({ success: true, data: records.reverse() });
}

async function dashboardSummary(req, res) {
  const Transmitter = require('../models/Transmitter');
  const Receiver = require('../models/Receiver');
  const Alert = require('../models/Alert');
  const userId = req.session.userId;
  const [transmitters, receivers, unreadAlerts, latest] = await Promise.all([
    Transmitter.find({ userId }).populate('receiverId', 'name latitude longitude geofenceRadiusKm').sort({ createdAt: -1 }),
    Receiver.find({ userId }).sort({ createdAt: -1 }),
    Alert.countDocuments({ userId, acknowledged: false }),
    Telemetry.find({ userId }).sort({ timestamp: -1 }).limit(20).populate('transmitterId', 'name deviceId')
  ]);
  res.json({ success: true, summary: { transmitters, receivers, unreadAlerts, latestTelemetry: latest } });
}

module.exports = { ingestTelemetry, latestTelemetry, telemetryHistory, dashboardSummary };
