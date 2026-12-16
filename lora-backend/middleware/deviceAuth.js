const { hashDeviceKey } = require('../utils/deviceKey');
const Receiver = require('../models/Receiver');
const Transmitter = require('../models/Transmitter');

async function requireReceiverDevice(req, res, next) {
  const deviceId = req.get('x-device-id');
  const deviceKey = req.get('x-device-key');
  if (!deviceId || !deviceKey) return res.status(401).json({ success: false, message: 'Device credentials are required.' });

  const receiver = await Receiver.findOne({ deviceId }).select('+deviceKeyHash');
  if (!receiver || receiver.deviceKeyHash !== hashDeviceKey(deviceKey)) {
    return res.status(401).json({ success: false, message: 'Invalid receiver credentials.' });
  }
  req.receiverDevice = receiver;
  next();
}

async function resolveTransmitterForReceiver(req, res, next) {
  const transmitterId = req.body.transmitterId || req.body.deviceId;
  if (!transmitterId) return res.status(400).json({ success: false, message: 'transmitterId/deviceId is required.' });
  const transmitter = await Transmitter.findOne({
    receiverId: req.receiverDevice._id,
    $or: [{ _id: transmitterId.match?.(/^[0-9a-fA-F]{24}$/) ? transmitterId : null }, { deviceId: transmitterId }]
  });
  if (!transmitter) return res.status(404).json({ success: false, message: 'Transmitter not registered to this receiver.' });
  req.transmitterDevice = transmitter;
  next();
}

module.exports = { requireReceiverDevice, resolveTransmitterForReceiver };
