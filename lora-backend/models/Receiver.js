const mongoose = require('mongoose');

const ReceiverSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  deviceId: { type: String, required: true, trim: true },
  deviceKeyHash: { type: String, required: true, select: false },
  latitude: { type: Number, min: -90, max: 90 },
  longitude: { type: Number, min: -180, max: 180 },
  altitude: { type: Number },
  geofenceRadiusKm: { type: Number, default: 5, min: 0.1, max: 500 },
  isOnline: { type: Boolean, default: false },
  lastSeen: { type: Date },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

ReceiverSchema.index({ userId: 1, deviceId: 1 }, { unique: true });
module.exports = mongoose.model('Receiver', ReceiverSchema);

