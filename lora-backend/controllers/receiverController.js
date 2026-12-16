const Receiver = require('../models/Receiver');
const Transmitter = require('../models/Transmitter');
const { generateDeviceKey, hashDeviceKey } = require('../utils/deviceKey');

async function createReceiver(req, res) {
  const { name, deviceId, latitude, longitude, altitude, geofenceRadiusKm = 5 } = req.body;
  if (!name || !deviceId) return res.status(400).json({ success: false, message: 'Name and deviceId are required.' });
  const deviceKey = generateDeviceKey('rx');
  const receiver = await Receiver.create({ userId: req.session.userId, name, deviceId, deviceKeyHash: hashDeviceKey(deviceKey), latitude, longitude, altitude, geofenceRadiusKm });
  res.status(201).json({ success: true, receiver, deviceKey });
}

async function listReceivers(req, res) {
  const receivers = await Receiver.find({ userId: req.session.userId }).sort({ createdAt: -1 });
  res.json({ success: true, receivers });
}

async function updateReceiver(req, res) {
  const receiver = await Receiver.findOneAndUpdate({ _id: req.params.id, userId: req.session.userId }, req.body, { new: true, runValidators: true });
  if (!receiver) return res.status(404).json({ success: false, message: 'Receiver not found.' });
  res.json({ success: true, receiver });
}

async function deleteReceiver(req, res) {
  const transmitterCount = await Transmitter.countDocuments({ receiverId: req.params.id, userId: req.session.userId });
  if (transmitterCount) return res.status(400).json({ success: false, message: 'Remove or reassign transmitters before deleting this receiver.' });
  const receiver = await Receiver.findOneAndDelete({ _id: req.params.id, userId: req.session.userId });
  if (!receiver) return res.status(404).json({ success: false, message: 'Receiver not found.' });
  res.json({ success: true });
}

async function updateReceiverLocationByDevice(req, res) {
  const { latitude, longitude, altitude } = req.body;
  if (latitude == null || longitude == null) return res.status(400).json({ success: false, message: 'Latitude and longitude are required.' });
  const receiver = await Receiver.findByIdAndUpdate(req.receiverDevice._id, { latitude, longitude, altitude, isOnline: true, lastSeen: new Date() }, { new: true, runValidators: true });
  req.app.locals.io.to(`user:${receiver.userId}`).emit('receiver:update', receiver);
  res.json({ success: true, receiver });
}

module.exports = { createReceiver, listReceivers, updateReceiver, deleteReceiver, updateReceiverLocationByDevice };
