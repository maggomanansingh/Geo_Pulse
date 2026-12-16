const mongoose = require('mongoose');

const TransmitterSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Receiver', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  deviceId: { type: String, required: true, trim: true },
  isActive: { type: Boolean, default: true },
  geofenceEnabled: { type: Boolean, default: true },
  geofenceRadiusKm: { type: Number, default: 5, min: 0.1, max: 500 },
  lastLatitude: { type: Number, min: -90, max: 90 },
  lastLongitude: { type: Number, min: -180, max: 180 },
  lastAltitude: { type: Number },
  lastAccelerationX: { type: Number },
  lastAccelerationY: { type: Number },
  lastAccelerationZ: { type: Number },
  lastSeen: { type: Date },
  outsideGeofence: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

TransmitterSchema.index({ userId: 1, deviceId: 1 }, { unique: true });
module.exports = mongoose.model('Transmitter', TransmitterSchema);
