const mongoose = require('mongoose');

const TelemetrySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  transmitterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transmitter', required: true, index: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Receiver', required: true },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  altitude: { type: Number, default: null },
  accelerationX: { type: Number, default: null },
  accelerationY: { type: Number, default: null },
  accelerationZ: { type: Number, default: null },
  distanceFromReceiverKm: { type: Number, default: null },
  timestamp: { type: Date, default: Date.now, index: true }
});

TelemetrySchema.index({ transmitterId: 1, timestamp: -1 });
module.exports = mongoose.model('Telemetry', TelemetrySchema);
