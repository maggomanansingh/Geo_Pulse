const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  transmitterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transmitter', required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Receiver', required: true },
  type: { type: String, enum: ['GEOFENCE_EXIT'], required: true },
  message: { type: String, required: true },
  distanceKm: { type: Number, required: true },
  thresholdKm: { type: Number, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  acknowledged: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now, index: true }
});

AlertSchema.index({ userId: 1, timestamp: -1 });
module.exports = mongoose.model('Alert', AlertSchema);
